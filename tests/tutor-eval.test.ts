// Narzędzie `npm run tutor:eval` (scripts/tutor-eval): analiza zapisu wzorów w odpowiedzi, „pismo odręczne” do zdjęć
// brudnopisu i poprawność zestawu przypadków – bez zapytań do modelu.
import { describe, expect, it } from "vitest";
import { scratchBounds } from "@/components/scratch/scratch-export";
import { nestedFractionCount } from "@/lib/tex-tidy";
import { chatRequest } from "../supabase/functions/_shared/chat";
import { analyzeAnswer, extractFormulas, normalizeForMatch, violations } from "../scripts/tutor-eval/analyze";
import { ALL_CASES, SCRATCH_CASES, TEXT_CASES } from "../scripts/tutor-eval/cases";
import { handwrite } from "../scripts/tutor-eval/handwriting";

describe("analiza odpowiedzi", () => {
  it("odpowiedź zgodna z zasadami: rachunek w bloku, krótkie wzory w zdaniu", () => {
    const report = analyzeAnswer("1. Liczymy deltę:\n$$\\Delta = 25 - 16 = 9$$\n2. Pierwiastki: $x_1 = 1$, $x_2 = 4$.");
    expect(report).toMatchObject({ displayFormulas: 1, inlineFormulas: 2, nestedFractions: 0, katexErrorsRaw: 0, katexErrorsShown: 0, unclosedMath: false });
    expect(violations(report, true)).toEqual([]);
  });

  it("łapie ułamki piętrowe, \\dfrac, \\( \\), rachunek w zdaniu i brak bloku", () => {
    const report = analyzeAnswer("Liczymy: $\\frac{\\dfrac{1}{2}}{\\dfrac{3}{4}} = \\frac{2}{3}$ oraz \\(x = 2\\), a $\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9$.");
    expect(report.nestedFractions).toBe(1);
    expect(report.forcedStyles).toBe(2);
    expect(report.forbiddenDelimiters).toBe(1);
    expect(report.inlineCalculations).toBe(1);
    expect(violations(report, true)).toEqual([
      "ułamki piętrowe: 1",
      "\\dfrac/\\displaystyle: 2",
      "\\( \\[ zamiast dolarów: 1",
      "rachunek w zdaniu zamiast w bloku: 1",
      "brak rachunku w bloku $$…$$",
    ]);
  });

  it("błąd KaTeX-a w zapisie modelu, niedomknięty wzór; filtr naprawia procent", () => {
    expect(analyzeAnswer("Wynik: $\\frac{1}{2$.").katexErrorsRaw).toBe(1);
    expect(analyzeAnswer("Wynik to $x = 2 i koniec.").unclosedMath).toBe(true);
    // „%” w LaTeX-u to komentarz (zjada resztę wzoru) – w zapisie modelu ułamek się sypie, po filtrze już nie
    const percent = analyzeAnswer("Wzrost o $\\frac{20%}{100}$ ceny.");
    expect(percent.katexErrorsRaw).toBe(1);
    expect(percent.katexErrorsShown).toBe(0);
  });

  it("wzory z \\[ \\] liczą się jak bloki, z \\( \\) – jak wzory w zdaniu", () => {
    expect(extractFormulas("A \\[x^2\\] i \\(y\\) oraz $z$.")).toMatchObject({ display: ["x^2"], inline: ["z", "y"] });
  });

  it("ułamki piętrowe liczone na każdej głębokości; minus z klawiatury i bez spacji przy porównaniu", () => {
    expect(nestedFractionCount("\\frac{\\frac{\\frac{a}{b}}{c}}{d} + \\frac{1}{2}")).toBe(2);
    expect(nestedFractionCount("\\frac{a}{b} \\cdot \\frac{c}{d}")).toBe(0);
    expect(normalizeForMatch("x = −2")).toBe("x=-2");
  });
});

describe("„pismo odręczne” do zdjęć", () => {
  it("kreski w kolejnych znakach, za każdym razem takie same (to samo zdjęcie przy każdym pomiarze)", () => {
    const strokes = handwrite("Δ = 25 - 16 = 9", [0.1, 0.1], 0.05, 7);
    expect(strokes.length).toBeGreaterThan(10);
    expect(handwrite("Δ = 25 - 16 = 9", [0.1, 0.1], 0.05, 7)).toEqual(strokes);
    const xs = strokes.flatMap((s) => s.points.map((p) => p[0]));
    expect(Math.min(...xs)).toBeGreaterThan(0.09);
    expect(Math.max(...xs)).toBeLessThan(0.6);
  });

  it("znak spoza czcionki – błąd zamiast cichego pominięcia treści", () => {
    expect(() => handwrite("x = ą", [0, 0], 0.05)).toThrow(/brak znaku/);
  });
});

describe("zestaw przypadków", () => {
  it("ok. 20 zadań tekstowych i zdjęcia brudnopisu; identyfikatory bez powtórzeń", () => {
    expect(TEXT_CASES.length).toBeGreaterThanOrEqual(20);
    expect(SCRATCH_CASES.length).toBeGreaterThanOrEqual(4);
    expect(new Set(ALL_CASES.map((c) => c.id)).size).toBe(ALL_CASES.length);
  });

  it("każde zapytanie przechodzi przez chatRequest – to samo, co sprawdza serwer", () => {
    for (const c of TEXT_CASES) {
      const request = c.kind === "explain" ? chatRequest("explain", { question: c.question }) : chatRequest("tutor", { style: c.style, messages: [{ role: "user", content: c.text }] });
      expect(request, c.id).not.toBeNull();
    }
  });

  it("zdjęcie brudnopisu ma co pokazać, a wykres na osiach obejmuje początek układu", () => {
    for (const c of SCRATCH_CASES) expect(scratchBounds(c.items, c.field), c.id).not.toBeNull();
    const graph = SCRATCH_CASES.find((c) => c.id === "brudnopis-wykres")!;
    const bounds = scratchBounds(graph.items, graph.field)!;
    expect(bounds.minX).toBeLessThan(0.512);
    expect(bounds.maxY).toBeGreaterThan(0.768);
  });
});
