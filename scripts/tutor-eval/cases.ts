import { AXIS_UNIT, axesOrigin } from "@/components/scratch/ScratchBackground";
import type { ScratchField } from "@/components/scratch/scratch-export";
import type { QuestionPayload, TutorStyle } from "@/lib/ai-prompts";
import type { ScratchItem, ShapeItem } from "@/types/scratch";
import { handwriteLines } from "./handwriting";

// Zestaw do `npm run tutor:eval`: zadania, przy których model najczęściej łamie zasady zapisu (ułamki piętrowe,
// długie rachunki w jednej linii, procenty, układy równań, pochodne) – w trybach pomocy jak w aplikacji – oraz
// zdjęcia brudnopisu do trybu „Sprawdź moje” (pismo, figury z podpisami, wykres na osiach).

export interface TutorCase {
  kind: "tutor";
  id: string;
  style: TutorStyle;
  text: string;
  /** Pełne rozwiązanie ma rachunek – oczekujemy bloku $$…$$. */
  expectBlocks: boolean;
}

export interface ExplainCase {
  kind: "explain";
  id: string;
  question: QuestionPayload;
  expectBlocks: boolean;
}

export interface ScratchCase {
  kind: "scratch";
  id: string;
  /** Treść zadania (jak w aplikacji: wiadomość „Sprawdź moje rozwiązanie…” z treścią zadania). */
  task: string;
  items: ScratchItem[];
  field?: ScratchField;
  /** Wartości ze zdjęcia, które model powinien odczytać (porównanie bez spacji, „−” = „-”). */
  mustMention: string[];
  /** Na zdjęciu jest błąd – odpowiedź powinna go wskazać. */
  hasError: boolean;
}

export type EvalCase = TutorCase | ExplainCase | ScratchCase;

const full = (id: string, text: string): TutorCase => ({ kind: "tutor", id, style: "rozwiazanie", text, expectBlocks: true });

export const TEXT_CASES: (TutorCase | ExplainCase)[] = [
  full("ulamek-pietrowy", "Oblicz wartość wyrażenia $\\frac{\\frac{1}{2} + \\frac{1}{3}}{\\frac{5}{6}}$."),
  full("ulamek-lancuchowy", "Oblicz $1 + \\frac{1}{1 + \\frac{1}{2}}$."),
  full("dzialania-na-ulamkach", "Oblicz $\\left(\\frac{2}{3} - \\frac{1}{4}\\right) : \\left(\\frac{1}{6} + \\frac{1}{12}\\right)$."),
  full("rownanie-kwadratowe", "Rozwiąż równanie $x^2 - 5x + 4 = 0$."),
  full("nierownosc-kwadratowa", "Rozwiąż nierówność $-2x^2 + 3x + 2 \\ge 0$."),
  full("logarytmy", "Oblicz $\\log_2 8 + \\log_3 \\frac{1}{9} - \\log 0{,}01$."),
  full("wyrazenie-wymierne", "Wyznacz dziedzinę i uprość wyrażenie $\\frac{x^2 - 4}{x^2 + 4x + 4}$."),
  full("ciag-arytmetyczny", "W ciągu arytmetycznym $a_3 = 7$ i $a_8 = 22$. Wyznacz $a_1$, różnicę $r$ i sumę dziesięciu początkowych wyrazów."),
  full("ciag-geometryczny", "Ciąg geometryczny ma $a_1 = 3$ i $q = \\frac{1}{2}$. Oblicz sumę sześciu początkowych wyrazów."),
  full("wierzcholek-paraboli", "Wyznacz współrzędne wierzchołka paraboli $f(x) = 2x^2 - 8x + 3$ i zbiór wartości funkcji $f$."),
  full("trygonometria", "Kąt $\\alpha$ jest ostry i $\\sin\\alpha = \\frac{3}{5}$. Oblicz $\\cos\\alpha$ i $\\operatorname{tg}\\alpha$."),
  full("wysokosc-trojkata", "Przyprostokątne trójkąta prostokątnego mają długości 6 i 8. Oblicz wysokość opuszczoną na przeciwprostokątną."),
  full("prawdopodobienstwo", "Rzucamy dwa razy symetryczną sześcienną kostką. Oblicz prawdopodobieństwo, że suma oczek będzie większa niż 9."),
  full("procenty", "Cena towaru wzrosła o 20%, a potem spadła o 20%. O ile procent zmieniła się cena w stosunku do ceny początkowej?"),
  full("uklad-rownan", "Rozwiąż układ równań $\\begin{cases} 2x + 3y = 7 \\\\ x - y = 1 \\end{cases}$."),
  full("pochodna-styczna", "Wyznacz równanie stycznej do wykresu funkcji $f(x) = \\frac{x^2 + 1}{x - 1}$ w punkcie o odciętej $x_0 = 2$."),
  full("granica-ciagu", "Oblicz granicę $\\lim_{n \\to \\infty} \\frac{3n^2 - n + 1}{2n^2 + 5}$."),
  full("wartosc-bezwzgledna", "Rozwiąż równanie $|2x - 3| = x + 1$."),
  { kind: "tutor", id: "naprowadzanie", style: "naprowadz", text: "Nie wiem, jak zacząć: rozwiąż nierówność $x^2 - 3x - 10 < 0$.", expectBlocks: false },
  {
    kind: "tutor",
    id: "sprawdzenie-z-bledem",
    style: "sprawdz",
    text: "Sprawdź moje rozwiązanie zadania: rozwiąż równanie $x^2 - 6x + 5 = 0$.\nMoje rozwiązanie:\nΔ = 36 + 20 = 56\nx = (6 − √56)/2 lub x = (6 + √56)/2",
    expectBlocks: false,
  },
  {
    kind: "explain",
    id: "wyjasnienie-ulamek",
    expectBlocks: true,
    question: {
      label: "Ułamki",
      prompt: "Wartość wyrażenia $\\frac{\\frac{3}{4} - \\frac{1}{2}}{\\frac{1}{8}}$ jest równa",
      options: { A: "$2$", B: "$\\frac{1}{32}$", C: "$\\frac{1}{2}$", D: "$4$" },
      correct: "A",
      chosen: "B",
      explanation: "Licznik: $\\frac{3}{4} - \\frac{1}{2} = \\frac{1}{4}$, a $\\frac{1}{4} : \\frac{1}{8} = 2$.",
    },
  },
  {
    kind: "explain",
    id: "wyjasnienie-potegi",
    expectBlocks: true,
    question: {
      label: "Potęgi",
      prompt: "Liczba $\\frac{2^{10} \\cdot 4^{3}}{8^{5}}$ jest równa",
      options: { A: "$2$", B: "$\\frac{1}{2}$", C: "$4$", D: "$2^{31}$" },
      correct: "A",
      chosen: "D",
      explanation: "$\\frac{2^{10} \\cdot 2^{6}}{2^{15}} = 2^{1}$.",
    },
  },
];

// ── Zdjęcia brudnopisu ──

/** Pole brudnopisu jak na telefonie (od niego zależy położenie osi na zdjęciu). */
const PHONE_FIELD = { width: 375, height: 600 };

function rightTriangle(): ShapeItem {
  return {
    id: "trojkat",
    kind: "shape",
    shape: "right-triangle",
    center: [0.62, 0.42],
    size: [0.32, 0.24],
    rotation: 0,
    color: "ink",
    width: 2.5,
    labels: ["A", "B", "C"],
    showLabels: true,
  };
}

/** Parabola y = x² − 4 narysowana „ręką” na układzie współrzędnych pola telefonu. */
function parabola(): ScratchItem {
  const [ox, oy] = axesOrigin(PHONE_FIELD.width, PHONE_FIELD.height);
  const unit = AXIS_UNIT / PHONE_FIELD.width;
  const points: [number, number][] = [];
  for (let x = -2.6; x <= 2.6001; x += 0.1) points.push([ox / PHONE_FIELD.width + x * unit, oy / PHONE_FIELD.width - (x * x - 4) * unit]);
  return { id: "parabola", kind: "stroke", points, color: "blue", width: 2.6, erase: false };
}

export const SCRATCH_CASES: ScratchCase[] = [
  {
    kind: "scratch",
    id: "brudnopis-rownanie-dobrze",
    task: "Rozwiąż równanie $x^2 - 5x + 4 = 0$.",
    items: handwriteLines(["x^2 - 5x + 4 = 0", "Δ = 25 - 16 = 9", "x_1 = 1   x_2 = 4"], [0.06, 0.08], 0.05, 11),
    mustMention: ["9"],
    hasError: false,
  },
  {
    kind: "scratch",
    id: "brudnopis-rownanie-blad",
    task: "Rozwiąż równanie $x^2 - 5x + 4 = 0$.",
    items: handwriteLines(["x^2 - 5x + 4 = 0", "Δ = 25 + 16 = 41"], [0.06, 0.08], 0.05, 23),
    mustMention: ["41"],
    hasError: true,
  },
  {
    kind: "scratch",
    id: "brudnopis-pitagoras",
    task: "Przyprostokątne trójkąta prostokątnego mają długości 3 i 4. Oblicz długość przeciwprostokątnej.",
    items: [
      rightTriangle(),
      { id: "bok-ab", kind: "mark", target: { shapeId: "trojkat", edge: 0 }, label: "4", ticks: 0, midpoint: false, color: "ink" },
      { id: "bok-ca", kind: "mark", target: { shapeId: "trojkat", edge: 2 }, label: "3", ticks: 0, midpoint: false, color: "ink" },
      ...handwriteLines(["c^2 = 9 + 16 = 25", "c = 5"], [0.06, 0.66], 0.05, 37),
    ],
    mustMention: ["5"],
    hasError: false,
  },
  {
    kind: "scratch",
    id: "brudnopis-wykres",
    task: "Naszkicuj wykres funkcji $f(x) = x^2 - 4$ i odczytaj z niego miejsca zerowe.",
    items: [parabola(), ...handwriteLines(["x = -2", "x = 2"], [0.06, 0.08], 0.05, 41)],
    field: { template: "axes", ...PHONE_FIELD },
    mustMention: ["-2"],
    hasError: false,
  },
];

export const ALL_CASES: EvalCase[] = [...TEXT_CASES, ...SCRATCH_CASES];
