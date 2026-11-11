// „Sprawdź mój brudnopis” (src/components/scratch/scratch-export.ts): kadr zdjęcia, zapis wzorów dla modelu
// i wiadomość do korepetytora. Samo rysowanie na canvasie sprawdza e2e/scratch-check.spec.ts.
import { describe, expect, it } from "vitest";
import { checkMessage, hasScratchContent, scratchBounds, scratchNote, texToPlain } from "@/components/scratch/scratch-export";
import type { ScratchItem } from "@/types/scratch";

const stroke = (points: [number, number][], erase = false): ScratchItem => ({ id: `s${points[0][0]}`, kind: "stroke", points, color: "ink", width: 3, erase });
const triangle: ScratchItem = {
  id: "t1",
  kind: "shape",
  shape: "triangle",
  center: [0.5, 0.5],
  size: [0.3, 0.2],
  rotation: 0,
  color: "ink",
  width: 2,
  labels: ["A", "B", "C"],
  showLabels: true,
};

describe("kadr zdjęcia", () => {
  it("pusta kartka albo sama gumka – nie ma czego wysyłać", () => {
    expect(hasScratchContent([])).toBe(false);
    expect(hasScratchContent([stroke([[0.1, 0.1]], true)])).toBe(false);
    expect(scratchBounds([stroke([[0.1, 0.1], [0.2, 0.2]], true)])).toBeNull();
    expect(hasScratchContent([stroke([[0.1, 0.1]])])).toBe(true);
  });

  it("obejmuje pismo i figury z marginesem, bez śladów gumki", () => {
    const bounds = scratchBounds([stroke([[0.1, 0.2], [0.6, 0.25]]), triangle, stroke([[0.9, 0.9], [0.95, 0.95]], true)])!;
    expect(bounds.minX).toBeCloseTo(0.05, 5);
    expect(bounds.minY).toBeCloseTo(0.15, 5);
    expect(bounds.maxX).toBeCloseTo(0.7, 5); // trójkąt kończy się na 0,65
    expect(bounds.maxY).toBeCloseTo(0.65, 5); // a na dole na 0,6 – ślad gumki niżej się nie liczy
  });

  it("kropka – kadr nie mniejszy niż kawałek kartki", () => {
    const bounds = scratchBounds([stroke([[0.5, 0.5]])])!;
    expect(bounds.maxX - bounds.minX).toBeCloseTo(0.3, 5);
    expect(bounds.maxY - bounds.minY).toBeCloseTo(0.2, 5);
  });

  it("na układzie współrzędnych kadr obejmuje początek układu – wykres nie traci osi", () => {
    // pole 400×600 px: osie przez środek (200, 288) → w jednostkach kartki (0,5; 0,72)
    const far = [stroke([[0.05, 0.05], [0.15, 0.1]])];
    const plain = scratchBounds(far, { template: "grid", width: 400, height: 600 })!;
    const axes = scratchBounds(far, { template: "axes", width: 400, height: 600 })!;
    expect(plain.maxY).toBeLessThan(0.3);
    expect(axes.maxX).toBeGreaterThan(0.5);
    expect(axes.maxY).toBeGreaterThan(0.72);
  });
});

describe("wzory i podpisy", () => {
  it.each([
    ["\\frac{a}{b}", "a/b"],
    ["\\frac{a+b}{2}", "(a+b)/2"],
    ["\\Delta = b^2 - 4ac", "Δ = b² - 4ac"],
    ["x_{1} = \\frac{-b - \\sqrt{\\Delta}}{2a}", "x₁ = (-b - √Δ)/(2a)"],
    ["a^{n+1} \\cdot 3{,}5", "a^(n+1) · 3,5"],
    ["\\sqrt[3]{8} = 2", "3√8 = 2"],
  ])("%s → %s", (tex, plain) => {
    expect(texToPlain(tex)).toBe(plain);
  });

  it("notka dla modelu: skąd zdjęcie, dokładny zapis wzorów i podpisy boków", () => {
    const items: ScratchItem[] = [
      triangle,
      { id: "f1", kind: "formula", tex: "P = \\frac{a h}{2}", at: [0.1, 0.1] },
      { id: "m1", kind: "mark", target: { shapeId: "t1", edge: 0 }, label: "2√3", ticks: 0, midpoint: false, color: "ink" },
    ];
    const note = scratchNote(items);
    expect(note).toContain("brudnopis z aplikacji");
    expect(note).toContain("$P = \\frac{a h}{2}$");
    expect(note).toContain("Podpisy długości boków na rysunku: 2√3");
    expect(scratchNote([stroke([[0.1, 0.1]])])).not.toContain("Wzory");
  });

  it("wiadomość: prośba o sprawdzenie, treść zadania, uwaga ucznia (gdy jest)", () => {
    expect(checkMessage("Oblicz $\\log_2 8$.", "")).toBe("Sprawdź moje rozwiązanie – jest na zdjęciu z brudnopisu.\n\nZadanie:\nOblicz $\\log_2 8$.");
    expect(checkMessage(undefined, "  Czy dziedzina jest dobrze?  ")).toBe("Sprawdź moje rozwiązanie – jest na zdjęciu z brudnopisu.\n\nCzy dziedzina jest dobrze?");
  });
});
