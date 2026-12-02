// Wyzwanie na ten sam arkusz i karta wyniku (src/lib/challenge.ts): link z kodem arkusza i wynikiem do pobicia,
// odczyt wyniku z adresu, treść wiadomości i dane karty. Bez serwera – wszystko wynika z kodu arkusza i adresu.
import { describe, expect, it } from "vitest";
import { getExam } from "@/data/exams";
import { challengeLink, challengeOutcome, examName, examPath, parseChallenge, publicOrigin, resultCard, shareText } from "@/lib/challenge";
import { parseExamCode } from "@/lib/exam-generator";
import type { ExamAttempt, ExamSheet } from "@/types/exam";

const random = getExam("los-26k3f9a")!;
const cke = getExam("cke-2025-maj")!;
const SITE = "https://matma.example";

function attempt(exam: ExamSheet, points: number, maxPoints = 50): ExamAttempt {
  return {
    id: "a1",
    examId: exam.id,
    startedAt: "2026-11-10T09:00:00.000Z",
    finishedAt: "2026-11-10T11:14:00.000Z",
    durationSec: 2 * 3600 + 14 * 60,
    points,
    maxPoints,
    percent: Math.round((points / maxPoints) * 100),
    results: [
      { taskId: "t1", number: 1, kind: "closed", status: "correct", points: 1, maxPoints: 1 },
      { taskId: "t2", number: 2, kind: "closed", status: "wrong", points: 0, maxPoints: 1 },
      { taskId: "t3", number: 3, kind: "open", status: "partial", points: 1, maxPoints: 2 },
    ],
  };
}

describe("link do arkusza", () => {
  it("arkusz losowy – z kodem, pozostałe – stały adres", () => {
    expect(random.kind).toBe("losowy");
    expect(examPath(random)).toBe("/arkusz/losowy/?kod=26K3F9A");
    expect(examPath(cke)).toBe("/arkusz/cke-2025-maj/");
  });

  it("wynik do pobicia dokleja się do adresu i wraca z niego ten sam", () => {
    const link = challengeLink(random, 62, SITE)!;
    expect(link).toBe("https://matma.example/arkusz/losowy/?kod=26K3F9A&wyzwanie=62");
    const url = new URL(link);
    expect(parseChallenge(url.search)).toBe(62);
    // kod z linku (wielkimi literami, jak na karcie) otwiera ten sam arkusz
    expect(parseExamCode(url.searchParams.get("kod")!)).not.toBeNull();

    expect(challengeLink(cke, 62, SITE)).toBe("https://matma.example/arkusz/cke-2025-maj/?wyzwanie=62");
    expect(challengeLink(cke, undefined, SITE)).toBe("https://matma.example/arkusz/cke-2025-maj/");
    expect(challengeLink(cke, 140.6, SITE)).toContain("wyzwanie=100");
  });

  it("bez publicznego adresu aplikacji linku nie ma – zostaje kod arkusza", () => {
    expect(challengeLink(random, 62, null)).toBeNull();
    // aplikacja na telefonie działa pod https://localhost – taki adres nikomu się nie przyda
    expect(publicOrigin({ native: true, origin: "https://localhost" })).toBeNull();
    expect(publicOrigin({ native: true, origin: "https://localhost", configured: SITE })).toBe(SITE);
    expect(publicOrigin({ native: false, origin: "https://app.example" })).toBe("https://app.example");
    expect(publicOrigin({ native: false, origin: "capacitor://localhost" })).toBeNull();
  });
});

describe("wynik do pobicia z adresu", () => {
  it.each([
    ["?wyzwanie=62", 62],
    ["?kod=26K3F9A&wyzwanie=100", 100],
    ["?wyzwanie=0", 0],
    ["?wyzwanie=101", null],
    ["?wyzwanie=-5", null],
    ["?wyzwanie=6.5", null],
    ["?wyzwanie=abc", null],
    ["?wyzwanie=", null],
    ["?kod=26K3F9A", null],
    ["", null],
  ])("„%s” → %s", (search, expected) => {
    expect(parseChallenge(search)).toBe(expected);
  });

  it("porównanie z wynikiem znajomego: wygrana, remis, przegrana", () => {
    expect(challengeOutcome(70, 62)).toEqual({ won: true, text: "Wyzwanie wygrane: 70% wobec 62% znajomego." });
    expect(challengeOutcome(62, 62)).toMatchObject({ won: false, text: expect.stringContaining("Remis") });
    expect(challengeOutcome(50, 62)).toMatchObject({ won: false, text: expect.stringContaining("zabrakło 12 pkt proc.") });
  });
});

describe("treść wiadomości", () => {
  it("z wynikiem: procenty, kod arkusza i link z wynikiem do pobicia", () => {
    const text = shareText(random, attempt(random, 31), challengeLink(random, 62, SITE));
    expect(text).toContain("Mam 62%");
    expect(text).toContain("kod arkusza: 26K3F9A");
    expect(text.split("\n").at(-1)).toBe("https://matma.example/arkusz/losowy/?kod=26K3F9A&wyzwanie=62");
  });

  it("bez linku: sam kod; arkusz CKE – po nazwie", () => {
    expect(shareText(random, undefined, null)).toBe("Rozwiąż ze mną arkusz maturalny z matematyki w aplikacji matEZmatyka – kod arkusza: 26K3F9A.");
    expect(shareText(cke, attempt(cke, 31), null)).toContain(`arkusz: ${cke.title}`);
    expect(examName(cke)).toBe(`${cke.title} · poziom podstawowy`);
  });
});

describe("karta wyniku", () => {
  it("arkusz losowy: wynik, próg zdany, kod arkusza i adres bez „https://”", () => {
    const card = resultCard(random, attempt(random, 31), SITE);
    expect(card).toMatchObject({
      kicker: `Arkusz losowy · układ matury ${random.layoutYear}`,
      level: "Poziom podstawowy",
      percent: 62,
      points: "31/50 pkt",
      pass: { passed: true, text: "Próg 30% zdany" },
      find: { label: "Kod arkusza", value: "26K3F9A", code: true },
      site: "matma.example",
      disclaimer: "",
    });
    expect(card.stats).toEqual([
      { label: "Czas", value: "2 h 14 min" },
      { label: "Dobrze", value: "1" },
      { label: "Zadań", value: "3" },
    ]);
  });

  it("pod progiem: ile punktów brakuje; arkusz CKE: nazwa zamiast kodu i zastrzeżenie o CKE", () => {
    const card = resultCard(cke, attempt(cke, 12), null);
    expect(card.pass).toEqual({ passed: false, text: "Do progu 30% brakuje 3 pkt" });
    expect(card.kicker).toBe("Matura CKE · maj 2025");
    expect(card.find).toEqual({ label: "Ten sam arkusz", value: cke.title, code: false });
    expect(card.site).toBeNull();
    expect(resultCard(cke, attempt(cke, 12), "http://localhost:3000").site).toBeNull(); // adres lokalny nic nie mówi znajomemu
    expect(card.disclaimer).toContain("niepowiązana z CKE");
  });

  it("matura rozszerzona nie ma progu zdania", () => {
    const extended = getExam("los-r26k3f9a")!;
    expect(extended.level).toBe("rozszerzony");
    const card = resultCard(extended, attempt(extended, 10), null);
    expect(card.pass).toBeNull();
    expect(card.level).toBe("Poziom rozszerzony");
    expect(card.find.value).toBe("R26K3F9A");
  });
});
