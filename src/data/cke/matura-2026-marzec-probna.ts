import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Próbny egzamin maturalny z matematyki, poziom podstawowy, 5 marca 2026 (formuła 2023, 50 pkt, 180 min) –
// arkusz MMAP-P0-100-2601, wersja A. Treść przepisana z PDF CKE, klucz i schematy punktowania z „Zasad oceniania”.
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: 11.2 i 11.3 (po dwie luki) – każda luka osobno za 1 pkt (tak punktuje CKE); zad. 24 –
// do sprawdzenia wpisuje się współrzędne środka i kwadrat promienia; w zad. 31 dane z diagramu kołowego podane
// w treści (procenty jak na diagramie); rysunki odtworzone z danych zadania (rysunek drwala – uproszczony, te same
// obszary i sąsiedztwa).

const LABEL = "CKE · próbna matura marzec 2026";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2026-marzec-probna-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string, extra: { figure?: Plot; truefalse?: boolean } = {}): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "sredni",
    points: 1,
    question: {
      id: id(n),
      label: LABEL,
      prompt,
      options: { A: options[0], B: options[1], C: options[2], D: options[3] },
      correct,
      explanation,
      ...(extra.figure ? { figure: extra.figure } : {}),
      ...(extra.truefalse ? { format: "truefalse" as const } : {}),
    },
  };
}

const truefalse = (n: string, intro: string, s1: string, s2: string, correct: OptionKey, explanation: string, figure?: Plot) =>
  closed(n, `${intro}${intro ? "\n\n" : ""}${TF_PROMPT}\n\n1. ${s1}\n\n2. ${s2}`, TF_OPTIONS, correct, explanation, { figure, truefalse: true });

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "sredni", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const rad = (deg: number) => (deg * Math.PI) / 180;
const onCircle = (deg: number, r = 1, c: Point = [0, 0]): Point => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));

// ── Rysunki ──

// 11: f(x) = x + 5 na [−4, −2), x + 3 na [−2, 1], −2x + 5 na (1, 3]
const F11: Plot = {
  x: [-5.5, 5.5],
  y: [-5.5, 5.5],
  lines: [
    [
      [-4, 1],
      [-2, 3],
    ],
    [
      [-2, 1],
      [1, 4],
    ],
    [
      [1, 3],
      [3, -1],
    ],
  ],
  dots: [{ at: [-4, 1] }, { at: [-2, 3], open: true }, { at: [-2, 1] }, { at: [1, 4] }, { at: [1, 3], open: true }, { at: [3, -1] }],
  labels: [label([-3, 4.4], "y = f(x)")],
};

// 20: okrąg o środku O, średnica BD pionowa, OC ⟂ OB, K = AC ∩ BD, kąt AKD = 78°
const K20: Point = [0, Math.tan(rad(12))];
const T20 = 2 / (1 + K20[1] ** 2);
const A20: Point = [1 - T20, K20[1] * T20];
const F20: Plot = {
  axes: false,
  x: [-1.35, 1.4],
  y: [-1.25, 1.25],
  lines: [
    arc(0, 360, 1, [0, 0], 72),
    [
      [0, 1],
      [0, -1],
    ],
    [A20, [1, 0]],
    [[0, 0], [1, 0]],
    [A20, [0, 1]],
    [
      [0, -0.12],
      [0.12, -0.12],
      [0.12, 0],
    ],
  ],
  dots: [{ at: [0, 0] }],
  labels: [
    label([A20[0] - 0.12, A20[1] + 0.02], "A"),
    label([0, -1.18], "B"),
    label([1.1, 0.02], "C"),
    label([0, 1.1], "D"),
    label([-0.12, -0.03], "O"),
    label([0.1, K20[1] + 0.06], "K"),
    label([-0.16, K20[1] + 0.18], "78°"),
  ],
};

// 22: sześciokąt foremny wpisany w koło o promieniu 1, zacienione odcinki koła
const HEX: Point[] = Array.from({ length: 7 }, (_, i) => onCircle(i * 60));
const F22: Plot = {
  axes: false,
  x: [-1.2, 1.2],
  y: [-1.15, 1.15],
  fills: Array.from({ length: 6 }, (_, i) => arc(i * 60, i * 60 + 60, 1, [0, 0], 12)),
  lines: [arc(0, 360, 1, [0, 0], 72), HEX],
};

// 25: sześcian ABCDEFGH w rzucie ukośnym, trójkąt ACH
const C25: Record<string, Point> = {
  A: [0, 0],
  B: [2, 0],
  C: [2.8, 0.8],
  D: [0.8, 0.8],
  E: [0, 2],
  F: [2, 2],
  G: [2.8, 2.8],
  H: [0.8, 2.8],
};
const P = (names: string) => names.split("").map((n) => C25[n]);
const F25: Plot = {
  axes: false,
  x: [-0.4, 3.2],
  y: [-0.4, 3.2],
  fills: [P("ACH")],
  lines: [P("ABCGHEA"), P("EF"), P("FB"), P("FG"), P("AC"), P("CH"), P("AH")],
  guides: [P("AD"), P("DC"), P("DH")],
  labels: [
    label([-0.15, -0.25], "A"),
    label([2.05, -0.25], "B"),
    label([3, 0.75], "C"),
    label([0.6, 0.95], "D"),
    label([-0.2, 2.05], "E"),
    label([2.15, 1.85], "F"),
    label([2.9, 3], "G"),
    label([0.75, 3.05], "H"),
  ],
};

// 28: rysunek drwala – sześć obszarów (1 kapelusz, 2 głowa, 3 tułów z rękami, 4 nogi, 5 trzonek, 6 ostrze siekiery)
const F28: Plot = {
  axes: false,
  x: [-4.8, 3.4],
  y: [-0.4, 10.8],
  lines: [
    // 1 – kapelusz
    [
      [-2.1, 9],
      [2.1, 9],
      [1.1, 9],
      [1, 10.3],
      [0.45, 9.85],
      [0, 10.4],
      [-0.45, 9.85],
      [-1, 10.3],
      [-1.1, 9],
    ],
    // 2 – głowa (pod rondem)
    [onCircle(170, 0.9, [0, 8.2]), ...arc(170, 370, 0.9, [0, 8.2], 30)],
    // 3 – tułów z rękami
    [
      [-0.6, 7.35],
      [-1.4, 7.1],
      [-2.7, 3.6],
      [-2.2, 3.4],
      [-1.3, 5.6],
      [-1.3, 4],
      [1.3, 4],
      [1.3, 5.6],
      [2.2, 3.4],
      [2.7, 3.6],
      [1.4, 7.1],
      [0.6, 7.35],
    ],
    // 4 – nogi
    [
      [-1.3, 4],
      [-1.4, 0.6],
      [-2.6, 0.5],
      [-2.6, 0],
      [-0.6, 0],
      [0, 3],
      [0.6, 0],
      [2.6, 0],
      [2.6, 0.5],
      [1.4, 0.6],
      [1.3, 4],
    ],
    // 5 – trzonek
    [
      [-2.7, 3.6],
      [-3.6, 1.3],
      [-3.2, 1.1],
      [-2.2, 3.4],
    ],
    // 6 – ostrze
    [
      [-3.6, 1.3],
      [-4.4, 1.6],
      [-4.5, 0.5],
      [-3.0, 0.4],
      [-3.2, 1.1],
    ],
  ],
  labels: [label([0, 9.3], "1"), label([0, 7.95], "2"), label([0, 5.6], "3"), label([0, 3.1], "4"), label([-2.85, 2.3], "5"), label([-3.9, 0.75], "6")],
};

// ── Zadania ──

const T11 =
  "Funkcja $f$ jest określona następująco:\n\n$$f(x) = \\begin{cases} x + 5 & \\text{dla } x \\in [-4, -2) \\\\ x + 3 & \\text{dla } x \\in [-2, 1] \\\\ -2x + 5 & \\text{dla } x \\in (1, 3] \\end{cases}$$\n\nWykres funkcji $y = f(x)$ przedstawiono w kartezjańskim układzie współrzędnych $(x, y)$ na rysunku.";
const FILL_NUMBERS = "Uzupełnij zdanie. Wpisz odpowiednią liczbę, aby zdanie było prawdziwe.";
const FILL_INTERVAL = "Uzupełnij zdanie. Wpisz odpowiedni przedział, aby zdanie było prawdziwe.";
const T32 = "Funkcja kwadratowa $f$ jest określona wzorem $f(x) = -5(x - \\pi)^2 + \\sqrt{2}$.";

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      `Liczby $x$ oraz $y$ są całkowite i dodatnie. W wyniku dzielenia liczby $x$ przez liczbę $y$ otrzymano iloraz $20$ i resztę $26$.\n\n${FINISH}\n\nLiczba $\\frac{x}{y}$ jest równa`,
      ["$26 + \\frac{20}{x}$", "$26 + \\frac{20}{y}$", "$20 + \\frac{26}{x}$", "$20 + \\frac{26}{y}$"],
      "D",
      "$x = 20y + 26$, więc $\\frac{x}{y} = 20 + \\frac{26}{y}$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      `${FINISH}\n\nLiczba $\\frac{\\sqrt[3]{50} \\cdot \\sqrt[3]{-15}}{\\sqrt[3]{2} \\cdot \\sqrt[3]{3}}$ jest równa`,
      ["$5$", "$(-5)$", "$5\\sqrt[3]{5}$", "$\\left(-5\\sqrt[3]{5}\\right)$"],
      "B",
      "$\\sqrt[3]{\\frac{50 \\cdot (-15)}{6}} = \\sqrt[3]{-125} = -5$.",
    ),
  ],
  ["3", closed("3", `${FINISH}\n\nLiczba $\\frac{3^{10} \\cdot 9^{20}}{27^{15}}$ jest równa`, ["$1$", "$3^5$", "$3^{15}$", "$3^{45}$"], "B", "$\\frac{3^{10} \\cdot 3^{40}}{3^{45}} = 3^{5}$.")],
  [
    "4",
    closed("4", `${FINISH}\n\nLiczba $\\log_8 \\sqrt[5]{2}$ jest równa`, ["$\\frac{1}{15}$", "$(-15)$", "$\\frac{3}{5}$", "$\\frac{5}{3}$"], "A", "$8^{x} = 2^{\\frac{1}{5}}$, czyli $2^{3x} = 2^{\\frac{1}{5}}$, więc $x = \\frac{1}{15}$."),
  ],
  [
    "5",
    open(
      "5",
      "Wykaż, że liczba $2501^4 - 2499^4$ jest podzielna przez $10\\,000$.",
      [],
      [
        "Wzór na różnicę kwadratów: $2501^4 - 2499^4 = (2501^2 - 2499^2)(2501^2 + 2499^2)$.",
        "$2501^2 - 2499^2 = (2501 - 2499)(2501 + 2499) = 2 \\cdot 5000 = 10\\,000$, a $2501^2 + 2499^2$ jest liczbą całkowitą – liczba dzieli się przez $10\\,000$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "6",
    closed(
      "6",
      `${FINISH}\n\nDla każdej liczby rzeczywistej $x$ różnej od $(-10)$ oraz różnej od $0$ wartość wyrażenia $\\frac{x^2 + 20x + 100}{x^3} \\cdot \\frac{x^2}{x + 10}$ jest równa wartości wyrażenia`,
      ["$20x + 10$", "$\\frac{1}{x}$", "$\\frac{x + 10}{x}$", "$\\frac{x^2 + 30}{x}$"],
      "C",
      "$\\frac{(x + 10)^2}{x^3} \\cdot \\frac{x^2}{x + 10} = \\frac{x + 10}{x}$.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      `${FINISH}\n\nRównanie $2x(x^2 - 3)(x^2 + 2x + 3) = 0$ w zbiorze liczb rzeczywistych ma dokładnie`,
      ["jedno rozwiązanie.", "dwa rozwiązania.", "trzy rozwiązania.", "pięć rozwiązań."],
      "C",
      "$x = 0$, $x = \\pm\\sqrt{3}$, a $x^2 + 2x + 3$ ma $\\Delta = -8 < 0$ – razem trzy rozwiązania.",
    ),
  ],
  [
    "8",
    open(
      "8",
      "Rozwiąż nierówność\n\n$$(x - 3)(x + 5) > 9$$\n\nZapisz obliczenia.",
      ["(-∞, -6) ∪ (4, +∞)"],
      ["$x^2 + 2x - 24 > 0$, pierwiastki trójmianu: $x_1 = -6$, $x_2 = 4$.", "Ramiona paraboli w górę: $x \\in (-\\infty, -6) \\cup (4, +\\infty)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "9",
    truefalse(
      "9",
      "Rozwiązaniem układu równań $\\begin{cases} 20x + 20y = 1 \\\\ 26x - 26y = 1 \\end{cases}$ jest para liczb: $x = x_0$, $y = y_0$.",
      "Suma $x_0 + y_0$ jest liczbą dodatnią.",
      "Iloczyn $x_0 \\cdot y_0$ jest liczbą dodatnią.",
      "A",
      "$x_0 + y_0 = \\frac{1}{20} > 0$ (P), $x_0 - y_0 = \\frac{1}{26}$, więc $x_0 = \\frac{23}{520}$, $y_0 = \\frac{3}{520}$ – obie dodatnie (P).",
    ),
  ],
  [
    "10",
    truefalse(
      "10",
      "Funkcja liniowa $f$ jest określona wzorem $f(x) = (k + 2)x + (k - 3)$, gdzie $k$ jest liczbą rzeczywistą.",
      "Funkcja $f$ jest malejąca dla każdej liczby $k$ należącej do przedziału $(-\\infty, 2)$.",
      "W kartezjańskim układzie współrzędnych $(x, y)$ wykres funkcji $f$ przechodzi przez punkt $(0, 1)$ dla $k = 4$.",
      "C",
      "Malejąca tylko dla $k + 2 < 0$, czyli $k < -2$ – np. dla $k = 0$ rośnie (F); dla $k = 4$: $f(0) = 4 - 3 = 1$ (P).",
    ),
  ],
  [
    "11.1",
    truefalse(
      "11.1",
      T11,
      "Funkcja $f$ jest rosnąca w przedziale $[-4, -2]$.",
      "Funkcja $f$ jest malejąca w przedziale $[1, 3]$.",
      "C",
      "$f(-2) = 1 < f(-3) = 2$ – na $[-4, -2]$ nie rośnie (F); $f(1) = 4$, a dalej wartości maleją od $3$ do $-1$ (P).",
      F11,
    ),
  ],
  ["11.2.1", open("11.2.1", `${T11}\n\n${FILL_NUMBERS}\n\nNajwiększa wartość funkcji $f$ jest równa …`, ["4"], ["Najwyższy punkt wykresu: $f(1) = 4$."], { figure: F11 })],
  [
    "11.2.2",
    open(
      "11.2.2",
      `${T11}\n\n${FILL_NUMBERS}\n\nRównanie $f(x) = \\sqrt{5}$ ma … rozwiązania.`,
      ["3"],
      ["$\\sqrt{5} \\approx 2{,}24$: prosta $y = \\sqrt{5}$ przecina każdy z trzech kawałków wykresu – $3$ rozwiązania."],
      { figure: F11 },
    ),
  ],
  ["11.3.1", open("11.3.1", `${T11}\n\n${FILL_INTERVAL}\n\nDziedziną funkcji $f$ jest przedział …`, ["[-4, 3]"], ["Wykres zaczyna się w $x = -4$ i kończy w $x = 3$ (oba końce pełne)."], { figure: F11 })],
  [
    "11.3.2",
    open(
      "11.3.2",
      `${T11}\n\n${FILL_INTERVAL}\n\nZbiorem wszystkich rozwiązań nierówności $f(x) < 1$ jest przedział …`,
      ["(2, 3]"],
      ["Poniżej prostej $y = 1$ leży tylko część wykresu $-2x + 5 < 1$, czyli $x > 2$ – przedział $(2, 3]$."],
      { figure: F11 },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Funkcja kwadratowa $f$ jest określona wzorem $f(x) = -16x^2 + 40x + 11$. W kartezjańskim układzie współrzędnych $(x, y)$ wykresem funkcji $f$ jest parabola o wierzchołku w punkcie $C$. Ta parabola przecina oś $Ox$ w punktach $A$ oraz $B$.\n\nOblicz pole trójkąta $ABC$. Zapisz obliczenia.",
      ["54"],
      [
        "Rzędna wierzchołka: $p = \\frac{-40}{-32} = \\frac{5}{4}$, $q = f\\left(\\frac{5}{4}\\right) = 36$.",
        "Miejsca zerowe: $\\Delta = 2304$, $x_1 = -\\frac{1}{4}$, $x_2 = \\frac{11}{4}$, więc $|AB| = 3$.",
        "$P = \\frac{1}{2} \\cdot 3 \\cdot 36 = 54$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "13",
    closed(
      "13",
      `Wielkości $x$ oraz $y$ zestawione w tabeli poniżej są **odwrotnie** proporcjonalne.\n\n$$\\begin{array}{|c|c|c|} \\hline x & 18 & 24 \\\\ \\hline y & 9 & a \\\\ \\hline \\end{array}$$\n\n${FINISH}\n\nLiczba $a$ jest równa`,
      ["$3$", "$6{,}75$", "$12$", "$15$"],
      "B",
      "Iloczyn stały: $18 \\cdot 9 = 24a$, więc $a = \\frac{162}{24} = 6{,}75$.",
    ),
  ],
  [
    "14",
    open(
      "14",
      "Ciąg $(a_n)$ jest określony wzorem $a_n = \\frac{3n + 9}{n + 1}$ dla każdej liczby naturalnej $n \\ge 1$.\n\nWyznacz wszystkie wartości $x$, dla których trzywyrazowy ciąg $(a_5,\\ 2x^2,\\ 3x^2 + 5)$ jest arytmetyczny. Zapisz obliczenia.",
      ["-3; 3"],
      [
        "Piąty wyraz ciągu: $a_5 = \\frac{24}{6} = 4$.",
        "Warunek ciągu arytmetycznego: $2 \\cdot 2x^2 = 4 + 3x^2 + 5$.",
        "$x^2 = 9$, więc $x = -3$ lub $x = 3$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "15",
    closed(
      "15",
      `Ciąg $(a_n)$ jest określony następująco:\n\n$$\\begin{cases} a_1 = 5 \\\\ a_{n+1} = a_n + 2 \\end{cases}$$\n\ndla każdej liczby naturalnej $n \\ge 1$.\n\n${FINISH}\n\nSuma stu początkowych kolejnych wyrazów ciągu $(a_n)$ jest równa`,
      ["$203$", "$205$", "$10\\,400$", "$10\\,500$"],
      "C",
      "Ciąg arytmetyczny, $a_1 = 5$, $r = 2$: $S_{100} = \\frac{2 \\cdot 5 + 99 \\cdot 2}{2} \\cdot 100 = 10\\,400$.",
    ),
  ],
  [
    "16",
    closed(
      "16",
      `Ciąg geometryczny $(a_n)$, określony dla każdej liczby naturalnej $n \\ge 1$, jest **malejący**. Wyrazy tego ciągu spełniają warunek $a_6 = 25 \\cdot a_8$.\n\n${FINISH}\n\nIloraz ciągu $(a_n)$ jest równy`,
      ["$\\frac{1}{5}$", "$\\left(-\\frac{1}{5}\\right)$", "$5$", "$(-5)$"],
      "A",
      "$a_8 = a_6 q^2$, więc $q^2 = \\frac{1}{25}$; ciąg o ilorazie ujemnym nie jest monotoniczny – $q = \\frac{1}{5}$.",
    ),
  ],
  [
    "17",
    open(
      "17",
      "Kąt o mierze $\\alpha$ jest **rozwarty** oraz $\\sin\\alpha = \\frac{1}{\\sqrt{3}}$.\n\nOblicz wartość wyrażenia $\\frac{3\\sin\\alpha}{\\operatorname{tg}\\alpha}$. Zapisz obliczenia.",
      ["-√6"],
      ["$\\frac{3\\sin\\alpha}{\\operatorname{tg}\\alpha} = 3\\cos\\alpha$, a dla kąta rozwartego $\\cos\\alpha = -\\sqrt{1 - \\frac{1}{3}} = -\\frac{\\sqrt{6}}{3}$.", "$3\\cos\\alpha = -\\sqrt{6}$."],
    ),
  ],
  [
    "18",
    closed(
      "18",
      `Dany jest trójkąt prostokątny $ABC$, w którym bok $BC$ jest przeciwprostokątną oraz $|AC| = 6$. Tangens kąta $BCA$ jest równy $\\frac{3}{2}$.\n\n${FINISH}\n\nOdcinek $AB$ ma długość`,
      ["$3$", "$4$", "$9$", "$\\sqrt{117}$"],
      "C",
      "Kąt prosty przy $A$: $\\operatorname{tg}\\angle BCA = \\frac{|AB|}{|AC|} = \\frac{3}{2}$, więc $|AB| = 9$.",
    ),
  ],
  [
    "19",
    closed(
      "19",
      `${FINISH}\n\nW każdym trójkącie środek okręgu wpisanego w ten trójkąt leży w punkcie przecięcia się`,
      ["dwusiecznych kątów tego trójkąta.", "symetralnych boków tego trójkąta.", "środkowych tego trójkąta.", "wysokości tego trójkąta."],
      "A",
      "Środek okręgu wpisanego jest jednakowo odległy od boków – leży na dwusiecznych kątów.",
    ),
  ],
  [
    "20",
    closed(
      "20",
      `Punkty $A$, $B$, $C$ oraz $D$ leżą na okręgu o środku w punkcie $O$. Punkt $K$ jest punktem przecięcia cięciwy $AC$ i średnicy $BD$. Kąt $COB$ jest prosty, a kąt $AKD$ ma miarę $78°$ (zobacz rysunek).\n\n${FINISH}\n\nMiara kąta ostrego $BDA$ jest równa`,
      ["$45°$", "$51°$", "$57°$", "$78°$"],
      "C",
      "$\\angle OKC = 78°$, więc w trójkącie $OKC$: $\\angle OCK = 12°$, a $\\angle OCB = 45°$. Kąty $BDA$ i $BCA$ są oparte na tym samym łuku: $45° + 12° = 57°$.",
      { figure: F20 },
    ),
  ],
  [
    "21",
    open(
      "21",
      "Dany jest trapez równoramienny $ABCD$ o podstawach $AB$ i $CD$, w którym $|AB| = 2 \\cdot |CD|$. Przekątna $AC$ tego trapezu jest zawarta w dwusiecznej kąta $DAB$.\n\nWykaż, że w tym trapezie miara kąta $DAB$ jest równa $60°$.",
      [],
      [
        "$\\angle DCA = \\angle CAB = \\angle DAC$ (kąty naprzemianległe i dwusieczna), więc trójkąt $ACD$ jest równoramienny: $|AD| = |CD|$.",
        "Oznacz $|CD| = a$: $|AD| = |BC| = a$, $|AB| = 2a$; rzut ramienia na dłuższą podstawę ma długość $\\frac{2a - a}{2} = \\frac{a}{2}$.",
        "$\\cos\\angle DAB = \\frac{a/2}{a} = \\frac{1}{2}$, więc $\\angle DAB = 60°$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "22",
    closed(
      "22",
      `Sześciokąt foremny wpisano w koło o promieniu $1$ (zobacz rysunek).\n\n${FINISH}\n\nPole zacienionej figury jest równe`,
      ["$\\pi - \\frac{\\sqrt{3}}{4}$", "$\\pi - \\frac{3\\sqrt{3}}{2}$", "$\\frac{\\pi - \\sqrt{3}}{4}$", "$\\frac{\\pi - 3\\sqrt{3}}{2}$"],
      "B",
      "Pole koła $\\pi$ minus pole sześciokąta $6 \\cdot \\frac{\\sqrt{3}}{4} = \\frac{3\\sqrt{3}}{2}$.",
      { figure: F22 },
    ),
  ],
  [
    "23",
    closed(
      "23",
      `W kartezjańskim układzie współrzędnych $(x, y)$ proste $k$ oraz $l$ są określone równaniami\n\n$k\\colon\\ (m - 1)x + 3y + 5 = 0$\n\n$l\\colon\\ 6x + y + 7 = 0$\n\n${FINISH}\n\nProste $k$ oraz $l$ są równoległe, gdy liczba $m$ jest równa`,
      ["$6$", "$7$", "$18$", "$19$"],
      "D",
      "Współczynniki kierunkowe: $-\\frac{m - 1}{3} = -6$, więc $m = 19$.",
    ),
  ],
  [
    "24",
    open(
      "24",
      "W kartezjańskim układzie współrzędnych $(x, y)$ punkty $A = (-3, 0)$ oraz $C = (5, 6)$ są końcami przekątnej kwadratu $ABCD$. Kwadrat $A'B'C'D'$ jest obrazem kwadratu $ABCD$ w symetrii osiowej względem osi $Oy$.\n\nWyznacz równanie okręgu opisanego na kwadracie $A'B'C'D'$. Zapisz obliczenia.\n\n(W aplikacji wpisz $a$, $b$ i $r^2$ z równania $(x - a)^2 + (y - b)^2 = r^2$, oddzielone średnikiem.)",
      ["-1; 3; 25"],
      [
        "Obrazy końców przekątnej: $A' = (3, 0)$, $C' = (-5, 6)$.",
        "Środek okręgu – środek przekątnej $A'C'$: $S = (-1, 3)$.",
        "Promień – połowa przekątnej: $r = \\frac{1}{2}\\sqrt{8^2 + 6^2} = 5$.",
        "$(x + 1)^2 + (y - 3)^2 = 25$.",
      ],
      { answerLabel: "a;\\ b;\\ r^2 =" },
    ),
  ],
  [
    "25",
    closed(
      "25",
      `Dany jest sześcian $ABCDEFGH$ (zobacz rysunek). Pole trójkąta $ACH$ jest równe $4\\sqrt{3}$.\n\n${FINISH}\n\nDługość krawędzi tego sześcianu jest równa`,
      ["$2$", "$2\\sqrt{2}$", "$4$", "$4\\sqrt{2}$"],
      "B",
      "Trójkąt $ACH$ jest równoboczny o boku $a\\sqrt{2}$: $\\frac{(a\\sqrt{2})^2\\sqrt{3}}{4} = 4\\sqrt{3}$, więc $a^2 = 8$, $a = 2\\sqrt{2}$.",
      { figure: F25 },
    ),
  ],
  [
    "26",
    open(
      "26",
      "Dany jest ostrosłup prawidłowy czworokątny, w którym krawędź podstawy ma długość $12$. Ściana boczna tego ostrosłupa tworzy z płaszczyzną podstawy kąt o mierze $30°$.\n\nOblicz objętość tego ostrosłupa. Zapisz obliczenia.",
      ["96√3"],
      ["Wysokość: $H = 6 \\cdot \\operatorname{tg} 30° = 2\\sqrt{3}$.", "$V = \\frac{1}{3} \\cdot 12^2 \\cdot 2\\sqrt{3} = 96\\sqrt{3}$."],
      { answerLabel: "V =" },
    ),
  ],
  [
    "27",
    truefalse(
      "27",
      "Pole powierzchni całkowitej walca $\\mathcal{C}_1$ jest równe $12\\pi$, a objętość tego walca jest równa $4\\pi$. Walec $\\mathcal{C}_2$ jest podobny do walca $\\mathcal{C}_1$ w skali $k = 2$.",
      "Pole powierzchni całkowitej walca $\\mathcal{C}_2$ jest równe $48\\pi$.",
      "Objętość walca $\\mathcal{C}_2$ jest równa $32\\pi$.",
      "A",
      "Pola zmieniają się $k^2 = 4$ razy: $48\\pi$ (P), objętości $k^3 = 8$ razy: $32\\pi$ (P).",
    ),
  ],
  [
    "28",
    closed(
      "28",
      `Rysunek drwala składa się z sześciu obszarów ponumerowanych liczbami od $1$ do $6$ (zobacz rysunek). Każdy z tych obszarów należy pokolorować jednym z siedmiu kolorów w taki sposób, aby każde dwa obszary graniczące ze sobą miały różny kolor.\n\n${FINISH}\n\nWszystkich takich sposobów pokolorowania drwala jest`,
      ["$7 \\cdot 6^5$", "$7^3 \\cdot 6^3$", "$7 \\cdot 6$", "$7 \\cdot 6 \\cdot 5 \\cdot 4 \\cdot 3 \\cdot 2$"],
      "A",
      "Obszar $1$ – $7$ kolorów; każdy kolejny ($2$ przy $1$, $3$ przy $2$, $4$ i $5$ przy $3$, $6$ przy $5$) graniczy z jednym już pokolorowanym – po $6$ możliwości: $7 \\cdot 6^5$.",
      { figure: F28 },
    ),
  ],
  [
    "29",
    closed(
      "29",
      `Ze zbioru wszystkich liczb naturalnych dwucyfrowych losujemy jedną liczbę. Zdarzenie $A$ polega na tym, że wylosujemy liczbę, która jest wielokrotnością liczby $34$.\n\n${FINISH}\n\nPrawdopodobieństwo zdarzenia $A$ jest równe`,
      ["$\\frac{1}{89}$", "$\\frac{2}{89}$", "$\\frac{1}{90}$", "$\\frac{2}{90}$"],
      "D",
      "Liczb dwucyfrowych jest $90$, wielokrotności $34$: $34$ i $68$ – $P(A) = \\frac{2}{90}$.",
    ),
  ],
  [
    "30",
    closed(
      "30",
      `Wykładowca akademicki, aby ustalić oceny semestralne, oblicza średnie ważone ocen otrzymanych przez studentów. Ocenom przypisano następujące wagi:\n\n• ocena z kartkówki – waga $2$\n• ocena z projektu – waga $3$\n• ocena za aktywność – waga $4$.\n\nKarolina w trakcie semestru otrzymała następujące oceny:\n\n$$\\begin{array}{|c|c|c|} \\hline \\text{Kartkówki} & \\text{Projekty} & \\text{Aktywność} \\\\ \\hline 4,\\ 4,\\ 3 & 2,\\ 5 & 5,\\ 4 \\\\ \\hline \\end{array}$$\n\n${FINISH}\n\nŚrednia ważona ocen uzyskanych przez Karolinę jest równa`,
      ["$3{,}85$", "$3{,}9$", "$3{,}95$", "$4$"],
      "C",
      "$\\frac{2 \\cdot 11 + 3 \\cdot 7 + 4 \\cdot 9}{2 \\cdot 3 + 3 \\cdot 2 + 4 \\cdot 2} = \\frac{79}{20} = 3{,}95$.",
    ),
  ],
  [
    "31",
    closed(
      "31",
      `Podczas pewnego turnieju piłkarskiego rozegrano $50$ meczów. Na diagramie kołowym przedstawiono informacje o liczbie goli strzelonych w tych meczach:\n\n• mecze, w których strzelono $0$ goli – $8\\%$\n• mecze, w których strzelono $1$ gola – $42\\%$\n• mecze, w których strzelono $2$ gole – $32\\%$\n• mecze, w których strzelono $3$ gole – $12\\%$\n• mecze, w których strzelono $4$ gole – $6\\%$\n\n${FINISH}\n\nMediana liczb goli strzelonych w meczach tego turnieju jest równa`,
      ["$1$", "$1{,}5$", "$2$", "$2{,}5$"],
      "B",
      "Liczby meczów: $4, 21, 16, 6, 3$. Wyrazy $25.$ i $26.$ uporządkowanego zestawu to $1$ i $2$ – mediana $1{,}5$.",
    ),
  ],
  ["32.1", closed("32.1", `${T32}\n\n${FINISH}\n\nFunkcja $f$ przyjmuje wartość **największą** w przedziale $[0, 6]$ dla argumentu`, ["$0$", "$3$", "$\\pi$", "$6$"], "C", "Ramiona paraboli w dół, wierzchołek $x = \\pi \\in [0, 6]$.")],
  [
    "32.2",
    closed(
      "32.2",
      `${T32}\n\n${FINISH}\n\nFunkcja $f$ przyjmuje wartość **najmniejszą** w przedziale $[0, 6]$ dla argumentu`,
      ["$0$", "$3$", "$\\pi$", "$6$"],
      "A",
      "Najmniejsza wartość w końcu przedziału najdalej od wierzchołka: $\\pi - 0 > 6 - \\pi$, więc $x = 0$.",
    ),
  ],
];

export const CKE_2026_MARZEC_PROBNA: ExamSheet = {
  id: "cke-2026-marzec-probna",
  kind: "cke",
  series: "probna",
  year: 2026,
  session: "marzec",
  formula: "2023",
  title: "Próbna matura marzec 2026",
  subtitle: "Próbny egzamin CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/probny_egzamin/2026_marzec/Matematyka/MMAP-P0-100-A-2601-arkusz.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/probny_egzamin/2026_marzec/Matematyka/MMAP-P0-100-2601-zasady.pdf",
  },
};

/** Działy zadań (numer → id działu) – do zakładki „Zadania”. */
export const TOPICS_2026_MARZEC_PROBNA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "potegi-i-pierwiastki", "3": "potegi-i-pierwiastki", "4": "logarytmy",
  "5": "wzory-skroconego-mnozenia", "6": "rownania-wymierne", "7": "rownania-wymierne", "8": "nierownosci-kwadratowe",
  "9": "uklady-rownan", "10": "funkcja-liniowa", "11.1": "wykres-funkcji", "11.2.1": "wykres-funkcji", "11.2.2": "wykres-funkcji",
  "11.3.1": "wykres-funkcji", "11.3.2": "wykres-funkcji", "12": "funkcja-kwadratowa", "13": "funkcja-liniowa", "14": "ciagi",
  "15": "ciagi", "16": "ciagi", "17": "trygonometria", "18": "trygonometria", "19": "trojkaty-i-czworokaty", "20": "okrag-i-kolo",
  "21": "trojkaty-i-czworokaty", "22": "okrag-i-kolo", "23": "punkty-i-proste", "24": "rownanie-okregu",
  "25": "geometria-przestrzenna", "26": "geometria-przestrzenna", "27": "geometria-przestrzenna", "28": "kombinatoryka",
  "29": "prawdopodobienstwo", "30": "statystyka", "31": "statystyka", "32.1": "funkcja-kwadratowa", "32.2": "funkcja-kwadratowa",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

/** Podpowiedzi (bez wyniku) i pułapki – tylko w zakładce „Zadania”. */
export const HELP_2026_MARZEC_PROBNA: Record<string, CkeHelp> = {
  [id("1")]: h(["Dzielenie z resztą: $x = 20y + 26$.", "Podziel obie strony równości przez $y$."], "Iloraz stoi przy $y$, a reszta jest dzielona przez dzielnik $y$ – nie przez $x$."),
  [id("2")]: h(["Iloczyn i iloraz pierwiastków trzeciego stopnia to pierwiastek z iloczynu i ilorazu.", "Pod jednym pierwiastkiem: $\\frac{50 \\cdot (-15)}{2 \\cdot 3}$."], "Pierwiastek trzeciego stopnia z liczby ujemnej istnieje i jest ujemny."),
  [id("3")]: h(["Zapisz $9$ i $27$ jako potęgi trójki.", "$9^{20} = 3^{40}$, $27^{15} = 3^{45}$ – dodaj i odejmij wykładniki."], "Potęgę potęgi liczysz, mnożąc wykładniki: $(3^3)^{15} = 3^{45}$."),
  [id("4")]: h(["Zapisz $8$ i $\\sqrt[5]{2}$ jako potęgi dwójki.", "Szukasz $x$, dla którego $2^{3x} = 2^{\\frac{1}{5}}$."], "Pierwiastek piątego stopnia to potęga $\\frac{1}{5}$, a nie $5$."),
  [id("6")]: h(["Licznik pierwszego ułamka to wzór skróconego mnożenia.", "$x^2 + 20x + 100 = (x + 10)^2$ – skróć z $x + 10$ i $x^2$ z $x^3$."]),
  [id("7")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem – sprawdź każdy.", "Ile rozwiązań ma $x^2 - 3 = 0$, a ile $x^2 + 2x + 3 = 0$ (policz $\\Delta$)?"], "Czynnik $2x$ też daje rozwiązanie: $x = 0$."),
  [id("8")]: h(["Wymnóż nawiasy i przenieś $9$ na lewą stronę.", "$x^2 + 2x - 24 > 0$ – pierwiastki trójmianu i szkic paraboli."]),
  [id("9")]: h(["Podziel równania: $x + y = \\frac{1}{20}$ oraz $x - y = \\frac{1}{26}$.", "Dodaj i odejmij stronami – policz $x_0$ i $y_0$ albo tylko ich znaki."]),
  [id("10")]: h(["Funkcja liniowa maleje, gdy współczynnik przy $x$ jest ujemny: $k + 2 < 0$.", "Punkt $(0, 1)$ – sprawdź $f(0) = k - 3$ dla $k = 4$."], "Malejąca jest tylko dla $k < -2$ – przedział $(-\\infty, 2)$ zawiera też $k$, dla których rośnie."),
  [id("11.1")]: h(["Porównaj wartość w $x = -2$ z wartościami tuż przed $-2$.", "W $x = 1$ jest pełny punkt na wysokości $4$, a dalej wykres opada."], "Pełna kropka w $x = -2$ jest na dole ($f(-2) = 1$), nie na górze."),
  [id("11.2.1")]: h(["Szukaj najwyżej położonego punktu wykresu.", "Pusta kropka nie należy do wykresu – liczy się pełna."]),
  [id("11.2.2")]: h(["$\\sqrt{5} \\approx 2{,}24$ – narysuj prostą $y = \\sqrt{5}$.", "Policz, ile kawałków wykresu przecina ta prosta."]),
  [id("11.3.1")]: h(["Dziedzina to zbiór pierwszych współrzędnych punktów wykresu.", "Od najbardziej lewego do najbardziej prawego punktu – sprawdź, czy końce są pełne."]),
  [id("11.3.2")]: h(["Gdzie wykres leży poniżej prostej $y = 1$?", "Sprawdź kawałek $-2x + 5 < 1$ i jego przedział $(1, 3]$."]),
  [id("12")]: h(["Wierzchołek $C = (p, q)$, gdzie $p = \\frac{-b}{2a}$.", "Podstawa trójkąta to odległość między miejscami zerowymi, wysokość to $q$."]),
  [id("13")]: h(["Odwrotna proporcjonalność: iloczyn $x \\cdot y$ jest stały.", "$18 \\cdot 9 = 24 \\cdot a$."], "Przy odwrotnej proporcjonalności nie liczysz ilorazu $\\frac{y}{x}$ – tylko iloczyn."),
  [id("14")]: h(["Policz $a_5$ ze wzoru ciągu.", "Środkowy wyraz ciągu arytmetycznego to średnia sąsiednich: $2 \\cdot 2x^2 = a_5 + 3x^2 + 5$."]),
  [id("15")]: h(["Każdy wyraz jest o $2$ większy od poprzedniego – ciąg arytmetyczny.", "$S_n = \\frac{2a_1 + (n - 1)r}{2} \\cdot n$ dla $a_1 = 5$, $r = 2$, $n = 100$."], "Między $a_1$ a $a_{100}$ jest $99$ różnic, nie $100$."),
  [id("16")]: h(["$a_8 = a_6 \\cdot q^2$ – wyznacz $q^2$.", "Który z dwóch ilorazów daje ciąg malejący?"], "Ciąg geometryczny o ilorazie ujemnym ma wyrazy na zmianę dodatnie i ujemne – nie jest malejący."),
  [id("17")]: h(["$\\operatorname{tg}\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}$ – uprość wyrażenie.", "Z jedynki trygonometrycznej policz $\\cos\\alpha$; kąt rozwarty, więc cosinus jest ujemny."]),
  [id("18")]: h(["Przeciwprostokątna to $BC$, więc kąt prosty jest przy wierzchołku $A$.", "Tangens kąta $BCA$ to przyprostokątna naprzeciw przez przyprostokątną przy kącie: $\\frac{|AB|}{|AC|}$."], "Tangens to stosunek przyprostokątnych – nie licz go przez przeciwprostokątną."),
  [id("19")]: h(["Środek okręgu wpisanego jest w tej samej odległości od wszystkich boków.", "Zbiór punktów jednakowo odległych od dwóch ramion kąta to…"], "Symetralne boków przecinają się w środku okręgu opisanego, nie wpisanego."),
  [id("20")]: h(["W trójkącie prostokątnym $OKC$ znasz kąt przy $K$ – policz kąt przy $C$.", "Kąty wpisane $BDA$ i $BCA$ są oparte na tym samym łuku; $\\angle OCB = 45°$."]),
  [id("22")]: h(["Zacieniowane pole = pole koła − pole sześciokąta.", "Sześciokąt foremny wpisany w koło o promieniu $1$ to $6$ trójkątów równobocznych o boku $1$."]),
  [id("23")]: h(["Zapisz obie proste w postaci $y = ax + b$.", "Proste równoległe mają równe współczynniki kierunkowe: $-\\frac{m - 1}{3} = -6$."]),
  [id("24")]: h(["Symetria względem osi $Oy$ zmienia znak pierwszej współrzędnej.", "Środek okręgu opisanego na kwadracie to środek przekątnej, promień – połowa jej długości."]),
  [id("25")]: h(["Boki trójkąta $ACH$ to przekątne ścian sześcianu – trójkąt jest równoboczny.", "Bok $a\\sqrt{2}$, pole $\\frac{(a\\sqrt{2})^2\\sqrt{3}}{4}$."], "Bok trójkąta $ACH$ to przekątna ściany $a\\sqrt{2}$, a nie krawędź $a$."),
  [id("26")]: h(["Kąt między ścianą a podstawą leży w trójkącie: wysokość ostrosłupa, połowa krawędzi podstawy, wysokość ściany.", "$\\operatorname{tg} 30° = \\frac{H}{6}$."]),
  [id("27")]: h(["W podobieństwie w skali $k$ pola mnożą się przez $k^2$.", "Objętości mnożą się przez $k^3$."], "Objętość nie rośnie $k^2$ razy – rośnie $k^3$ razy."),
  [id("28")]: h(["Koloruj po kolei: najpierw obszar $1$, potem obszary graniczące z już pokolorowanymi.", "Każdy kolejny obszar graniczy z dokładnie jednym wcześniejszym – ile ma kolorów do wyboru?"], "Obszary, które się nie stykają, mogą mieć ten sam kolor – nie trzeba sześciu różnych kolorów."),
  [id("29")]: h(["Ile jest liczb dwucyfrowych? Od $10$ do $99$.", "Wypisz dwucyfrowe wielokrotności $34$."], "Liczb dwucyfrowych jest $90$, nie $89$."),
  [id("30")]: h(["Każdą ocenę mnożysz przez jej wagę i dodajesz wszystko.", "Dzielisz przez sumę wag wszystkich ocen: $3 \\cdot 2 + 2 \\cdot 3 + 2 \\cdot 4$."], "Dzielisz przez sumę wag, a nie przez liczbę ocen."),
  [id("31")]: h(["Zamień procenty na liczby meczów: $8\\%$ z $50$ to $4$.", "Mediana z $50$ wartości to średnia $25.$ i $26.$ wyrazu uporządkowanego zestawu."]),
  [id("32.1")]: h(["Parabola ma ramiona w dół – gdzie jest jej wierzchołek?", "Sprawdź, czy $x = \\pi$ należy do $[0, 6]$."]),
  [id("32.2")]: h(["Najmniejszą wartość na przedziale ramiona w dół przyjmują na jego końcu.", "Który koniec, $0$ czy $6$, leży dalej od $\\pi$?"]),
};
