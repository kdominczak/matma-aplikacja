// Wszystkie arkusze CKE: punktacja jak w arkuszu, numery bez powtórzeń, wynik z klucza zaliczany, dowód bez wyniku.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allExams, examCode, examMaxPoints, isFormula2015 } from "@/data/exams";
import { matchesAnswer } from "@/lib/calc";
import { scoreTask, taskNumber } from "@/lib/exam";

const CKE = allExams().filter((e) => e.kind === "cke");
/**
 * Matura podstawowa: formuła 2015 do 2020 – 50 pkt, w 2021–2022 – 45 pkt (okrojone wymagania), 46 pkt w latach 2023–2024,
 * od 2025 – 50; rozszerzona – 50.
 */
const maxPoints = (exam: (typeof CKE)[number]) => {
  const year = exam.year!;
  if (exam.level !== "podstawowy") return 50;
  // formuła 2015: 2021–2022 – 45 pkt (okrojone wymagania), maj 2023 dla starszej podstawy – 46, wcześniej 50
  if (isFormula2015(exam)) return year === 2023 ? 46 : year === 2021 || year === 2022 ? 45 : 50;
  // formuła 2023: arkusze z lat 2023–2024 (także pokazowe i diagnostyczne z 2022) – 46 pkt, od 2025 – 50
  // (test diagnostyczny z grudnia 2024 ma już układ matury 2025)
  return year >= 2025 || (year === 2024 && exam.session === "grudzień") ? 50 : 46;
};
/** Formuła 2015: 170 min na poziomie podstawowym; formuła 2023 – 180. */
const duration = (exam: (typeof CKE)[number]) => (exam.level === "podstawowy" && isFormula2015(exam) ? 170 : 180);

describe.each(CKE.map((e) => [e.id, e] as const))("arkusz CKE %s", (_, exam) => {
  it("punkty, czas, numery i id jak w arkuszu", () => {
    expect(examMaxPoints(exam)).toBe(maxPoints(exam));
    expect(exam.durationMin).toBe(duration(exam));
    const numbers = exam.tasks.map((_, i) => taskNumber(exam, i));
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(exam.numbers).toHaveLength(exam.tasks.length);
    expect(exam.tasks.every((t) => t.id.startsWith(`${exam.id}-`))).toBe(true);
  });

  it("zadania otwarte: kroki = punkty, wynik z klucza zaliczany, dowód bez wyniku", () => {
    for (const [i, t] of exam.tasks.entries()) {
      if (t.kind !== "open") continue;
      const n = taskNumber(exam, i);
      expect(t.task.solution.reduce((s, x) => s + x.points, 0), n).toBe(t.points);
      if (t.task.format === "proof" || t.task.format === "symbolic") {
        expect(t.task.answers, n).toEqual([]);
        continue;
      }
      expect(scoreTask(t, { kind: "open", input: t.task.answers[0] }, i + 1).status, n).toBe("correct");
    }
  });
});

describe("matura rozszerzona maj 2024 – zapisy ucznia", () => {
  const exam = allExams().find((e) => e.id === "cke-2024-maj-r")!;
  const answers = (n: string) => {
    const t = exam.tasks[exam.numbers!.indexOf(n)];
    if (t.kind !== "open") throw new Error(n);
    return t.task.answers;
  };

  it("granica, zaokrąglenie, kilka wartości, przedział", () => {
    expect(exam.tasks.map((t) => t.points)).toEqual([2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6, 2, 4]);
    expect(matchesAnswer("−∞", answers("2"))).toBe(true);
    expect(matchesAnswer("+∞", answers("2"))).toBe(false);
    expect(matchesAnswer("59 °C", answers("1"))).toBe(true);
    expect(matchesAnswer("0,996", answers("3"))).toBe(true);
    expect(matchesAnswer("3,5; -5", answers("4"))).toBe(true);
    expect(matchesAnswer("11 040", answers("6"))).toBe(true);
    expect(matchesAnswer("x ∈ (-∞; -3)", answers("12"))).toBe(true);
    expect(matchesAnswer("(-∞; 1/3]", answers("12"))).toBe(false);
    expect(matchesAnswer("8√3; 1728+96√3", answers("13.2"))).toBe(true);
  });
});

describe("matura podstawowa maj 2024 – klucz i zadania „wybór”", () => {
  const exam = allExams().find((e) => e.id === "cke-2024-maj")!;
  const byNumber = (n: string) => exam.tasks[exam.numbers!.indexOf(n)];

  it("klucz wersji A (zamknięte i P/F)", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "B", "4": "C", "5": "B", "6": "D", "7": "B", "8": "B", "10": "A", "11": "A", "12": "D", "13": "D",
      "14.2": "B", "14.3": "A", "15": "B", "19": "B", "20": "B", "21": "D", "22": "C", "23": "A", "25.1": "C", "27": "C",
      "28": "A", "29": "C",
    });
  });

  it("„wybór”: 14.4 (g → A, h → E), 16 (B i 2 – za komplet), 18 (B, F), 25.2 (D, rysunki z PDF)", () => {
    const answers = (n: string) => {
      const t = byNumber(n);
      if (t.kind !== "choice") throw new Error(n);
      return { t, key: t.choice.blanks.map((b) => b.answer) };
    };
    for (const n of ["14.4", "16", "18", "25.2"]) {
      const { t, key } = answers(n);
      expect(scoreTask(t, { kind: "choice", picks: key }, 1).points, n).toBe(t.points);
    }
    expect(answers("14.4").key).toEqual([["A"], ["E"]]);
    expect(answers("16").key).toEqual([["B"], ["2"]]);
    expect(answers("18").key).toEqual([["B", "F"]]);
    expect(answers("25.2").key).toEqual([["D"]]);
    const { t } = answers("25.2");
    expect(t.kind === "choice" && t.choice.options.every((o) => o.image?.startsWith("/cke/2024-maj/") && existsSync(`public${o.image}`))).toBe(true);
  });
});

describe("matura podstawowa maj 2023 – klucz wersji A", () => {
  const exam = allExams().find((e) => e.id === "cke-2023-maj")!;

  it("zamknięte, P/F i „wybór” (11: C, E; 23: A i 2; 29: C, A)", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "A", "4": "D", "5": "A", "6": "C", "7": "D", "8": "A", "10": "D", "12.1": "A", "12.2": "C", "12.3": "D",
      "13": "C", "14": "A", "15": "D", "16": "C", "18": "D", "19": "A", "20": "B", "21": "B", "24": "D", "25": "B", "27": "B",
      "28": "C", "31.1": "C",
    });
    const choices = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "choice" ? [[taskNumber(exam, i), t.choice.blanks.map((b) => b.answer.join(""))]] : [])));
    expect(choices).toEqual({ "11": ["CE"], "23": ["A", "2"], "29": ["C", "A"] });
  });
});

describe("matura podstawowa maj 2026 – klucz wersji A", () => {
  const exam = allExams().find((e) => e.id === "cke-2026-maj")!;

  it("zamknięte i P/F", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "C", "2": "B", "3": "C", "4": "B", "5": "A", "6": "A", "8": "C", "9": "D", "13.1": "D", "13.2": "A", "16": "B",
      "18": "C", "19": "C", "20": "B", "23": "D", "24.1": "B", "24.2": "D", "25": "B", "26": "D", "28": "D", "29": "A",
      "31": "A", "32": "C", "33.1": "D", "33.2": "A",
    });
  });
});

describe("matura podstawowa maj 2022 (formuła 2015) – klucz wersji A", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-maj")!;

  it("zadania zamknięte 1–28 i wyniki otwartych", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "A", "2": "B", "3": "C", "4": "B", "5": "A", "6": "B", "7": "C", "8": "C", "9": "B", "10": "D", "11": "D", "12": "B",
      "13": "D", "14": "A", "15": "A", "16": "D", "17": "B", "18": "D", "19": "D", "20": "A", "21": "B", "22": "C", "23": "A",
      "24": "A", "25": "B", "26": "D", "27": "B", "28": "C",
    });
    const open = (n: string) => exam.tasks[exam.numbers!.indexOf(n)];
    const accepts = (n: string, input: string) => scoreTask(open(n), { kind: "open", input }, exam.numbers!.indexOf(n) + 1).status;
    expect(accepts("29", "(-inf; -2> u <8/3; inf)")).toBe("correct");
    expect(accepts("30", "14750")).toBe("correct");
    expect(accepts("32", "0,8")).toBe("correct");
    expect(accepts("33", "72")).toBe("correct");
    expect(accepts("34", "4/81")).toBe("correct");
    expect(accepts("35", "-0,375; -0,75; 5,625")).toBe("correct");
  });
});

describe("matura podstawowa maj 2021 (formuła 2015) – klucz wersji A", () => {
  const exam = allExams().find((e) => e.id === "cke-2021-maj")!;

  it("zadania zamknięte 1–28 i wyniki otwartych", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "B", "3": "A", "4": "C", "5": "D", "6": "B", "7": "A", "8": "A", "9": "D", "10": "B", "11": "C", "12": "A",
      "13": "D", "14": "D", "15": "B", "16": "B", "17": "C", "18": "D", "19": "A", "20": "A", "21": "D", "22": "B", "23": "B",
      "24": "C", "25": "B", "26": "A", "27": "B", "28": "C",
    });
    const open = (n: string) => exam.tasks[exam.numbers!.indexOf(n)];
    const accepts = (n: string, input: string) => scoreTask(open(n), { kind: "open", input }, exam.numbers!.indexOf(n) + 1).status;
    expect(accepts("29", "<-2; 7>")).toBe("correct");
    expect(accepts("29", "-2 <= x <= 7")).toBe("correct");
    expect(accepts("31", "3; 2")).toBe("correct");
    expect(accepts("32", "2; 5/3")).toBe("correct");
    expect(accepts("33", "4")).toBe("correct");
    expect(accepts("34", "12/36")).toBe("correct");
    expect(accepts("35", "27; 9√10+50")).toBe("correct");
    expect(accepts("35", "27; 50")).not.toBe("correct");
  });
});

describe("matura podstawowa czerwiec 2020 (formuła 2015) – klucz wersji X", () => {
  const exam = allExams().find((e) => e.id === "cke-2020-czerwiec")!;

  it("zadania zamknięte 1–25 i wyniki otwartych", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "C", "3": "D", "4": "A", "5": "A", "6": "B", "7": "D", "8": "C", "9": "B", "10": "B", "11": "D", "12": "B",
      "13": "C", "14": "D", "15": "C", "16": "D", "17": "D", "18": "A", "19": "B", "20": "A", "21": "C", "22": "C", "23": "A",
      "24": "A", "25": "B",
    });
    const open = (n: string) => exam.tasks[exam.numbers!.indexOf(n)];
    const accepts = (n: string, input: string) => scoreTask(open(n), { kind: "open", input }, exam.numbers!.indexOf(n) + 1).status;
    expect(accepts("26", "x < -2,5 lub x > 1")).toBe("correct");
    expect(accepts("27", "0; 2; -1; 1")).toBe("correct");
    expect(accepts("30", "11/36")).toBe("correct");
    expect(accepts("31", "0,5")).toBe("correct");
    expect(accepts("32", "1; 4/3; 50")).toBe("correct");
    expect(accepts("33", "3")).toBe("correct");
    expect(accepts("34", "32√7/3")).toBe("correct");
  });

  it("kod z nazwy PDF", () => {
    expect(examCode(exam)).toBe("MMA-P1_1P-202");
  });
});

describe("kod arkusza CKE na karcie", () => {
  it("z nazwy PDF, bez dopisku „-arkusz”; arkusze aplikacji bez kodu", () => {
    const code = (id: string) => examCode(allExams().find((e) => e.id === id)!);
    expect(code("cke-2022-maj")).toBe("EMAP-P0-100-2205");
    expect(code("cke-2025-maj")).toBe("MMAP-P0-100-A-2505");
    expect(code("cke-2026-maj-r")).toBe("MMAP-R0-100-A-2605");
    for (const exam of allExams().filter((e) => e.kind !== "cke")) expect(examCode(exam)).toBeNull();
  });
});

describe("próbna matura CKE marzec 2026 – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2026-marzec-probna")!;

  it("zamknięte i P/F, wyniki otwartych, oznaczenie źródła", () => {
    expect(exam.series).toBe("probna");
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "D", "2": "B", "3": "B", "4": "A", "6": "C", "7": "C", "9": "A", "10": "C", "11.1": "C", "13": "B", "15": "C",
      "16": "A", "18": "C", "19": "A", "20": "C", "22": "B", "23": "D", "25": "B", "27": "A", "28": "A", "29": "D", "30": "C",
      "31": "B", "32.1": "C", "32.2": "A",
    });
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("8", "x < -6 lub x > 4")).toBe("correct");
    expect(accepts("11.3.2", "(2; 3>")).toBe("correct");
    expect(accepts("12", "54")).toBe("correct");
    expect(accepts("14", "3; -3")).toBe("correct");
    expect(accepts("17", "-√6")).toBe("correct");
    expect(accepts("24", "-1; 3; 25")).toBe("correct");
    expect(accepts("26", "96√3")).toBe("correct");
  });
});

describe("test diagnostyczny CKE grudzień 2024 (formuła 2023, 50 pkt) – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2024-grudzien-diagnostyczna")!;

  it("zamknięte i P/F, wybór, wyniki otwartych", () => {
    expect(exam.series).toBe("diagnostyczna");
    expect(exam.tasks.reduce((s, t) => s + t.points, 0)).toBe(50);
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "A", "4": "D", "5": "B", "6": "B", "7": "A", "11": "B", "12.1": "D", "12.3": "C", "13": "C", "14": "C",
      "15": "D", "16": "C", "17.1": "D", "17.2": "A", "18": "A", "20": "B", "21": "A", "22": "B", "23": "C", "24": "B",
      "25": "D", "27": "B",
    });
    const c = exam.tasks[exam.numbers!.indexOf("12.2")];
    expect(c.kind === "choice" && c.choice.blanks[0].answer).toEqual(["B", "D"]);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("8", "-6")).toBe("correct");
    expect(accepts("9", "<-1; 7>")).toBe("correct");
    expect(accepts("10.1", "(-4; 4>")).toBe("correct");
    expect(accepts("10.2", "[-1, 3]")).toBe("correct");
    expect(accepts("10.3", "(1, 3)")).toBe("correct");
    expect(accepts("10.4", "(-4, -2]")).toBe("correct");
    expect(accepts("19", "22,14")).toBe("correct");
    expect(accepts("19", "22.14")).toBe("correct");
    expect(accepts("26", "120")).toBe("correct");
    expect(accepts("28", "11/24")).toBe("correct");
    expect(accepts("29.1", "6,38")).toBe("correct");
    expect(accepts("29.2", "6,5")).toBe("correct");
    expect(accepts("30", "24/13")).toBe("correct");
  });
});

describe("test diagnostyczny CKE grudzień 2022 (formuła 2023, 46 pkt) – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-grudzien-diagnostyczna")!;

  it("zamknięte i P/F, wybór, wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(false);
    expect(exam.tasks.reduce((s, t) => s + t.points, 0)).toBe(46);
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "C", "2": "A", "3": "C", "4": "C", "5": "B", "6": "B", "8": "B", "11": "B", "12": "A", "13": "A", "15": "C", "16": "A",
      "18": "B", "19": "A", "21": "A", "22": "A", "25.1": "C", "25.2": "B", "26": "C", "27": "A", "28": "B", "29": "B", "30.1": "A",
      "31": "D", "32": "C",
    });
    const blanks = (n: string) => {
      const t = exam.tasks[exam.numbers!.indexOf(n)];
      return t.kind === "choice" ? t.choice.blanks.map((b) => b.answer.join("")) : null;
    };
    expect(blanks("9")).toEqual(["B", "1"]);
    expect(blanks("10")).toEqual(["A"]);
    expect(blanks("17")).toEqual(["AE"]);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("7.1", "<-3; ∞)")).toBe("correct");
    expect(accepts("7.2", "3")).toBe("correct");
    expect(accepts("20", "50; 100")).toBe("correct");
    expect(accepts("23", "48/7")).toBe("correct");
    expect(accepts("24", "3,6")).toBe("correct");
    expect(accepts("30.2", "1/√3")).toBe("correct");
    expect(accepts("33", "1; 2; 4")).toBe("correct");
  });
});

describe("test diagnostyczny CKE grudzień 2022 – poziom rozszerzony – wyniki z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-grudzien-diagnostyczna-r")!;

  it("wyniki zadań otwartych", () => {
    expect(isFormula2015(exam)).toBe(false);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("1", "4,5")).toBe("correct");
    expect(accepts("2.1", "<0; 9/4>")).toBe("correct");
    expect(accepts("2.2", "(-5, -4) ∪ {0} ∪ (4, 5)")).toBe("correct");
    expect(accepts("2.2", "(-5, -4) ∪ (4, 5)")).not.toBe("correct");
    expect(accepts("4", "0,68")).toBe("correct");
    expect(accepts("5", "5π/6; 2π/3; 11π/6; 4π/3")).toBe("correct");
    expect(accepts("7", "495; 38,50")).toBe("correct");
    expect(accepts("8", "<-3; -2) ∪ (2; 2,5>")).toBe("correct");
    expect(accepts("9", "(20/7; 4)")).toBe("correct");
    expect(accepts("10", "27√10/100")).toBe("correct");
    expect(accepts("11", "44,2368; 27,36")).toBe("correct");
    expect(accepts("12", "9/√2; 54")).toBe("correct");
  });
});

describe("test diagnostyczny CKE grudzień 2023 (formuła 2023, 46 pkt) – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2023-grudzien-diagnostyczna")!;

  it("zamknięte i P/F, wybór, wyniki otwartych", () => {
    expect(exam.tasks.reduce((s, t) => s + t.points, 0)).toBe(46);
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "C", "2": "D", "3": "B", "4": "A", "6": "C", "7": "C", "8": "D", "10": "B", "11.1": "C", "12": "D", "13": "A", "14": "B",
      "15": "A", "17": "A", "18": "D", "19": "B", "20": "A", "21": "D", "22": "B", "23": "C", "25": "A", "28": "C", "29.1": "C",
    });
    const blanks = (n: string) => {
      const t = exam.tasks[exam.numbers!.indexOf(n)];
      return t.kind === "choice" ? t.choice.blanks.map((b) => b.answer.join("")) : null;
    };
    expect(blanks("11.3")).toEqual(["AB"]);
    expect(blanks("11.4")).toEqual(["B"]);
    expect(blanks("16")).toEqual(["B", "D"]);
    expect(blanks("29.2")).toEqual(["A", "3"]);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("9", "√5; -√5; -1,5")).toBe("correct");
    expect(accepts("11.2", "(2; 6)")).toBe("correct");
    expect(accepts("24", "7")).toBe("correct");
    expect(accepts("26", "10")).toBe("correct");
    expect(accepts("27", "840")).toBe("correct");
    expect(accepts("30", "3; 112,5")).toBe("correct");
  });
});

describe("test diagnostyczny CKE grudzień 2024 – poziom rozszerzony – wyniki z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2024-grudzien-diagnostyczna-r")!;

  it("wyniki zadań otwartych", () => {
    expect(isFormula2015(exam)).toBe(false);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("1", "6")).toBe("correct");
    expect(accepts("3", "18π√2")).toBe("correct");
    expect(accepts("5", "0,49")).toBe("correct");
    expect(accepts("6", "14/3; 2/5")).toBe("correct");
    expect(accepts("7", "√5-1; 3√5+3; -√5-1; 3-3√5")).toBe("correct");
    expect(accepts("8", "2")).toBe("correct");
    expect(accepts("9", "π/4; 5π/4; -3π/4")).toBe("correct");
    expect(accepts("10", "32; 4; 0,5")).toBe("correct");
    expect(accepts("11", "<1/2-√5; -1/2) u (3/2; 1/2+√5>")).toBe("correct");
    expect(accepts("11", "(1/2-√5; -1/2) u (3/2; 1/2+√5)")).not.toBe("correct");
    expect(accepts("12", "2")).toBe("correct");
    expect(accepts("13.2", "8-2√2; 12-3√2")).toBe("correct");
  });
});

describe("arkusz pokazowy CKE marzec 2022 (formuła 2023, 46 pkt) – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-marzec-pokazowa")!;

  it("zamknięte, P/F, „wybór” i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(false);
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "B", "3": "C", "4": "C", "6": "B", "7": "A", "11": "B", "12": "B", "14": "D", "15": "B", "16": "A",
      "17": "A", "20": "B", "21": "A", "22": "A", "24": "D", "25": "D", "26": "C", "30.1": "A", "30.2": "B",
    });
    const choices = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "choice" ? [[taskNumber(exam, i), t.choice.blanks.map((b) => b.answer.join(""))]] : [])));
    expect(choices).toEqual({ "5": ["BE"], "8": ["A"], "10.1": ["D"], "13.1": ["A"], "19": ["B", "E"], "23": ["A", "2"], "27": ["A"] });
    const t27 = exam.tasks[exam.numbers!.indexOf("27")];
    expect(t27.kind === "choice" && t27.choice.options.every((o) => o.image && existsSync(`public${o.image}`))).toBe(true);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("10.2", "x ≤ -1 lub x ≥ 3")).toBe("correct");
    expect(accepts("10.3", "-2; 1; 8")).toBe("correct");
    expect(accepts("13.2", "99,9")).toBe("correct");
    expect(accepts("18", "6")).toBe("correct");
    expect(accepts("28", "1/900")).toBe("correct");
    expect(accepts("29", "50; 50; 1250")).toBe("correct");
  });
});

describe("arkusz diagnostyczny CKE wrzesień 2022 (formuła 2023, 46 pkt) – klucz z „Zasad oceniania”", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-wrzesien-diagnostyczna")!;

  it("zamknięte, P/F, „wybór” i wyniki otwartych", () => {
    const key = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : [])));
    expect(key).toEqual({
      "1": "B", "2": "A", "3": "B", "4": "B", "7": "B", "8": "C", "9": "A", "10.2": "C", "10.3": "C", "11": "B", "12.1": "B",
      "13.1": "A", "13.2": "A", "14.1": "A", "14.2": "B", "15": "B", "16.2": "B", "16.3": "A", "17": "C", "18": "B", "19": "A",
      "20": "B", "22": "D", "24.1": "A", "24.2": "B", "24.3": "A",
    });
    const choices = Object.fromEntries(exam.tasks.flatMap((t, i) => (t.kind === "choice" ? [[taskNumber(exam, i), t.choice.blanks.map((b) => b.answer.join(""))]] : [])));
    expect(choices).toEqual({ "5": ["DF"], "16.1": ["A", "3"] });
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("6", "2; -3; 3")).toBe("correct");
    expect(accepts("10.1", "<-4; 4>")).toBe("correct");
    expect(accepts("12.2", "0,04; 1,2")).toBe("correct");
    expect(accepts("21", "0,25")).toBe("correct");
    expect(accepts("23", "115; 13055")).toBe("correct");
    expect(accepts("25", "5√5")).toBe("correct");
  });
});

describe("arkusz pokazowy CKE marzec 2022 – rozszerzenie (50 pkt)", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-marzec-pokazowa-r")!;

  it("punkty zadań jak w arkuszu, wyniki z „Zasad oceniania”", () => {
    expect(exam.tasks.map((t) => t.points)).toEqual([3, 3, 4, 5, 3, 2, 6, 4, 4, 6, 6, 4]);
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("2", "0,75; -0,75")).toBe("correct");
    expect(accepts("3", "n > 9")).toBe("correct");
    expect(accepts("3", "n ≥ 10")).toBe("correct");
    expect(accepts("4", "(-∞; -19/3) ∪ (2; 11) ∪ (11; ∞)")).toBe("correct");
    expect(accepts("6.2", "1,5; 3,5; 5√2/2")).toBe("correct");
    expect(accepts("7", "0; π/6; 5π/6; π")).toBe("correct");
    expect(accepts("9", "8; 0")).toBe("correct");
    expect(accepts("10", "√2/36")).toBe("correct");
    expect(accepts("11", "123841/4^15")).toBe("correct");
  });
});

describe("matura podstawowa maj 2019 (formuła 2015) – klucz wersji I", () => {
  const exam = allExams().find((e) => e.id === "cke-2019-maj")!;

  it("zadania zamknięte 1–25 i wyniki otwartych", () => {
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("ABBDBCCCDDAADACADBCCBDBCA");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "5; -1; 2")).toBe("correct");
    expect(accepts("27", "x < 4/3 lub x > 4")).toBe("correct");
    expect(accepts("30", "0,36")).toBe("correct");
    expect(accepts("31", "√68")).toBe("correct");
    expect(accepts("32", "26; 27")).toBe("correct");
    expect(accepts("33", "20,4; -2,8")).toBe("correct");
    expect(accepts("34", "1/√5")).toBe("correct");
  });
});

describe("matura podstawowa maj 2018 (formuła 2015) – klucz wersji I", () => {
  const exam = allExams().find((e) => e.id === "cke-2018-maj")!;

  it("zadania zamknięte 1–25 i wyniki otwartych", () => {
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("BCCCACDDCDAABCAABBBDAABDD");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "x < -1 lub x > 2,5")).toBe("correct");
    expect(accepts("27", "-5; 8; -8")).toBe("correct");
    expect(accepts("30", "(-2; ∞)")).toBe("correct");
    expect(accepts("31", "-3")).toBe("correct");
    expect(accepts("32", "6,4; 15,8")).toBe("correct");
    expect(accepts("33", "16/49")).toBe("correct");
    expect(accepts("34", "40,5")).toBe("correct");
  });
});

describe("matura podstawowa maj 2017 (formuła 2015) – klucz wersji I", () => {
  const exam = allExams().find((e) => e.id === "cke-2017-maj")!;

  it("zadania zamknięte 1–25 (7 – rysunek osi) i wyniki otwartych", () => {
    const key = exam.tasks.map((t) => (t.kind === "closed" ? t.question.correct : t.kind === "choice" ? t.choice.blanks[0].answer[0] : "")).join("");
    expect(key).toBe("ACAACDDCCCDBABCBCBDAABDDB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "<0; 9>")).toBe("correct");
    expect(accepts("29", "-0,5")).toBe("correct");
    expect(accepts("30", "60")).toBe("correct");
    expect(accepts("31", "9")).toBe("correct");
    expect(accepts("32", "243/7")).toBe("correct");
    expect(accepts("33", "1/9")).toBe("correct");
    expect(accepts("34", "√209/12")).toBe("correct");
  });
});

describe("matura podstawowa maj 2016 (formuła 2015) – klucz wersji I", () => {
  const exam = allExams().find((e) => e.id === "cke-2016-maj")!;

  it("zadania zamknięte 1–25 i wyniki otwartych", () => {
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("ADAACCDDADBBAADBCDBCBCDBC");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "8; 4")).toBe("correct");
    expect(accepts("27", "0 < x < 2")).toBe("correct");
    expect(accepts("28", "4; 3; -5")).toBe("correct");
    expect(accepts("31", "10^2,2")).toBe("correct");
    expect(accepts("32", "78; 76; 26")).toBe("correct");
    expect(accepts("33", "9√30; 1/√10")).toBe("correct");
    expect(accepts("34", "1/801")).toBe("correct");
  });
});

describe("matura podstawowa maj 2015 (formuła 2015) – klucz wersji I", () => {
  const exam = allExams().find((e) => e.id === "cke-2015-maj")!;

  it("zadania zamknięte 1–25 (1 – rysunek osi) i wyniki otwartych", () => {
    const key = exam.tasks.map((t) => (t.kind === "closed" ? t.question.correct : t.kind === "choice" ? t.choice.blanks[0].answer[0] : "")).join("");
    expect(key).toBe("CBCBBCDDBCAACDACAAADABDDB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "x < 2 lub x > 3")).toBe("correct");
    expect(accepts("29", "-6; 3")).toBe("correct");
    expect(accepts("30", "-7")).toBe("correct");
    expect(accepts("31", "8/17")).toBe("correct");
    expect(accepts("32", "144+384√2")).toBe("correct");
    expect(accepts("33", "5/23")).toBe("correct");
    expect(accepts("34", "11")).toBe("correct");
  });
});

describe("próbna matura rozszerzona kwiecień 2020 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2020-kwiecien-probna-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("DCAB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "096")).toBe("correct");
    expect(accepts("5", "0,96")).toBe("correct");
    expect(accepts("9", "22/1399680")).toBe("correct");
    expect(accepts("10", "3")).toBe("correct");
    expect(accepts("11", "2048π/3")).toBe("correct");
    expect(accepts("12", "72")).toBe("correct");
    expect(accepts("13", "12; 9")).toBe("correct");
    expect(accepts("14", "<-0,25; 0) u (2; ∞)")).toBe("correct");
    expect(accepts("15", "22/9; 42592/243")).toBe("correct");
  });
});

describe("test diagnostyczny rozszerzony marzec 2021 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2021-marzec-diagnostyczna-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    expect(exam.tasks.reduce((s, t) => s + t.points, 0)).toBe(50);
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("CCCB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "220")).toBe("correct");
    expect(accepts("7", "7π/8; π/8")).toBe("correct");
    expect(accepts("9", "45; 120; 135; 60")).toBe("correct");
    expect(accepts("10", "0")).toBe("correct");
    expect(accepts("11", "4√3/13")).toBe("correct");
    expect(accepts("12", "-36; 144; 324; 504")).toBe("correct");
    expect(accepts("13", "1+√2; 1; 1-√2")).toBe("correct");
    expect(accepts("14", "(√2; 2)")).toBe("correct");
    expect(accepts("15", "3; 1/9; 4/3")).toBe("correct");
    expect(accepts("15", "3; 1/9; 1")).not.toBe("correct");
  });
});

describe("matura rozszerzona maj 2022 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2022-maj-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("ACAA");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "411")).toBe("correct");
    expect(accepts("7", "-8/3")).toBe("correct");
    expect(accepts("9", "<-1; -0,5> u <3; ∞)")).toBe("correct");
    expect(accepts("10", "129")).toBe("correct");
    expect(accepts("11", "π; 2π/3; π/2; 0")).toBe("correct");
    expect(accepts("12", "0,5; -1")).toBe("correct");
    expect(accepts("13", "√22")).toBe("correct");
    expect(accepts("14", "9; -1; -9; 1")).toBe("correct");
    expect(accepts("15", "6; 6")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2021 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2021-maj-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("DCCB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "125")).toBe("correct");
    expect(accepts("7", "(-∞; -0,25> u (0; 2/3> u (1; ∞)")).toBe("correct");
    expect(accepts("9", "0,2")).toBe("correct");
    expect(accepts("10", "√50; 7; 1")).toBe("correct");
    expect(accepts("11", "(-∞; -1> u (0; 1) u (1; 4>")).toBe("correct");
    expect(accepts("12", "π/4; 7π/12")).toBe("correct");
    expect(accepts("13", "0,8")).toBe("correct");
    expect(accepts("14", "((-1-√17)/2; -2) u (1; (-1+√17)/2)")).toBe("correct");
    expect(accepts("15", "6; 4")).toBe("correct");
  });
});

describe("matura rozszerzona czerwiec 2020 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2020-czerwiec-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("BCAB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "955")).toBe("correct");
    expect(accepts("6", "(-2; -1) u (3; 4)")).toBe("correct");
    expect(accepts("9", "5π/6; π/6")).toBe("correct");
    expect(accepts("10", "3")).toBe("correct");
    expect(accepts("11", "0,25; -1,8")).toBe("correct");
    expect(accepts("12", "10; 9; 153")).toBe("correct");
    expect(accepts("13", "12960")).toBe("correct");
    expect(accepts("14", "624")).toBe("correct");
    expect(accepts("15", "6; 10")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2015 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2015-maj-r")!;

  it("zamknięte 1–5, kodowane 6 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("DACAB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("6", "143")).toBe("correct");
    expect(accepts("7", "7/39")).toBe("correct");
    expect(accepts("10", "√3289/13")).toBe("correct");
    expect(accepts("11", "5/11")).toBe("correct");
    expect(accepts("12", "67/27; -7")).toBe("correct");
    expect(accepts("13", "(12+√109)/5")).toBe("correct");
    expect(accepts("14", "2√6/5")).toBe("correct");
    expect(accepts("15", "6; -3; -12")).toBe("correct");
    expect(accepts("16", "4; 2√5; 32√5π/3")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2016 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2016-maj-r")!;

  it("zamknięte 1–5, kodowane 6 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("CDBAD");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("6", "753")).toBe("correct");
    expect(accepts("7", "187")).toBe("correct");
    expect(accepts("10", "-1 < a < 2,5")).toBe("correct");
    expect(accepts("11", "(π/6; π/2) u (π/2; 3π/2) u (3π/2; 11π/6)")).toBe("correct");
    expect(accepts("12", "(-1/6; 0) u (4; 4,5)")).toBe("correct");
    expect(accepts("13", "8/3; 14/3; 6; 2")).toBe("correct");
    expect(accepts("15", "500/3")).toBe("correct");
    expect(accepts("16", "2/3; 16/9")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2017 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2017-maj-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("ADCB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "125")).toBe("correct");
    expect(accepts("6", "0,5; -0,5")).toBe("correct");
    expect(accepts("9", "1/√6")).toBe("correct");
    expect(accepts("10", "π; 2π/3; 4π/3")).toBe("correct");
    expect(accepts("11", "352/512")).toBe("correct");
    expect(accepts("12", "(-6,5; -6) u (-6; -5,5)")).toBe("correct");
    expect(accepts("13", "0; 1/3; 289/9")).toBe("correct");
    expect(accepts("14", "15,5; 5")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2018 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2018-maj-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    expect(exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("")).toBe("ABCD");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "166")).toBe("correct");
    expect(accepts("6", "1/6; √3/36-1")).toBe("correct");
    expect(accepts("9", "5/14")).toBe("correct");
    expect(accepts("10", "9√106/106")).toBe("correct");
    expect(accepts("11", "2π/3; 0; 11π/18; 7π/18")).toBe("correct");
    expect(accepts("12", "(-∞; -3) u (0,6; 0,75)")).toBe("correct");
    expect(accepts("13", "15")).toBe("correct");
    expect(accepts("14", "-3,4; 6,2; -3; -13/3")).toBe("correct");
    expect(accepts("15", "1")).toBe("correct");
  });
});

describe("matura rozszerzona maj 2019 (formuła 2015) – klucz i wyniki", () => {
  const exam = allExams().find((e) => e.id === "cke-2019-maj-r")!;

  it("zamknięte 1–4, kodowane 5 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("DABC");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("5", "952")).toBe("correct");
    expect(accepts("5", "20/21")).toBe("correct");
    expect(accepts("6", "6666600")).toBe("correct");
    expect(accepts("7", "2019")).toBe("correct");
    expect(accepts("10", "120")).toBe("correct");
    expect(accepts("11", "6; 6+6√3; 6-6√3")).toBe("correct");
    expect(accepts("12", "1/3")).toBe("correct");
    expect(accepts("13", "x ≤ -3 lub -1/2 ≤ x ≤ 2")).toBe("correct");
    expect(accepts("13", "(-∞; -3> u <-0,5; 2>")).toBe("correct");
    expect(accepts("14", "π; 0; 5π/3; π/3")).toBe("correct");
    expect(accepts("15", "2; 2/√3; 6√3")).toBe("correct");
  });
});

describe("próbna matura kwiecień 2020 (formuła 2015, 50 pkt) – klucz", () => {
  const exam = allExams().find((e) => e.id === "cke-2020-kwiecien-probna")!;

  it("formuła 2015, zadania zamknięte 1–25 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    const key = Object.fromEntries(
      exam.tasks.flatMap((t, i) => (t.kind === "closed" ? [[taskNumber(exam, i), t.question.correct]] : t.kind === "choice" ? [[taskNumber(exam, i), t.choice.blanks[0].answer.join("")]] : [])),
    );
    expect(Object.values(key).join("")).toBe("CCBDADADAACBBDCCCABAABBDD");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("26", "<-2; 1,5>")).toBe("correct");
    expect(accepts("27", "-2/3; √6; -√6")).toBe("correct");
    expect(accepts("30", "0,48")).toBe("correct");
    expect(accepts("31", "50")).toBe("correct");
    expect(accepts("32", "-16/3")).toBe("correct");
    expect(accepts("33", "25/3; 25/4; 125/12")).toBe("correct");
    expect(accepts("34", "192")).toBe("correct");
  });
});

describe("test diagnostyczny marzec 2021 (formuła 2015, 45 pkt) – klucz", () => {
  const exam = allExams().find((e) => e.id === "cke-2021-marzec-diagnostyczna")!;

  it("formuła 2015, zadania zamknięte 1–28 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("ABCBBBDCDBCCABDDABDABCBACADA");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("29", "x < -4 lub x > 3")).toBe("correct");
    expect(accepts("30", "1; -1/3")).toBe("correct");
    expect(accepts("32", "0,96")).toBe("correct");
    expect(accepts("33", "125")).toBe("correct");
  });
});

describe("matura podstawowa maj 2023 w formule 2015 (46 pkt) – klucz wersji A", () => {
  const exam = allExams().find((e) => e.id === "cke-2023-maj-f2015")!;

  it("formuła 2015, zadania zamknięte 1–29 i wyniki otwartych", () => {
    expect(isFormula2015(exam)).toBe(true);
    const key = exam.tasks.flatMap((t) => (t.kind === "closed" ? [t.question.correct] : [])).join("");
    expect(key).toBe("DAAADCDABCADCADCDABBCADBABCCB");
    const accepts = (n: string, input: string) => scoreTask(exam.tasks[exam.numbers!.indexOf(n)], { kind: "open", input }, 1).status;
    expect(accepts("30", "-3 < x < 1")).toBe("correct");
    expect(accepts("31", "750")).toBe("correct");
    expect(accepts("33", "120")).toBe("correct");
    expect(accepts("34", "-4/3; -13/3")).toBe("correct");
    expect(accepts("35", "6/64")).toBe("correct");
    expect(accepts("36", "24+90√3; 60√3")).toBe("correct");
  });
});
