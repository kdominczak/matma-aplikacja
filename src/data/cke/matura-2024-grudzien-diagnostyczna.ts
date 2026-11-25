import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom podstawowy, grudzień 2024 (formuła 2023, 50 pkt, 180 min) – arkusz
// MMAP-P0-100-A-2412. Treść przepisana z PDF CKE, klucz i schematy punktowania z „Zasad oceniania” – każdy próg
// schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 10 (cztery luki) i 29 (dwie luki) – każda luka osobno za 1 pkt (tak punktuje CKE);
// w zad. 30 do sprawdzenia wpisuje się długość krawędzi; rysunki odtworzone z danych zadania.

const LABEL = "CKE · arkusz diagnostyczny grudzień 2024";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2024-grudzien-diagnostyczna-${n}`;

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

function choice(n: string, points: number, q: Omit<ChoiceQuestion, "id" | "label">): ExamTask {
  return { kind: "choice", id: id(n), difficulty: "sredni", points, choice: { id: id(n), label: LABEL, ...q } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const rad = (deg: number) => (deg * Math.PI) / 180;
const onCircle = (deg: number, r = 1): Point => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
const arc = (from: number, to: number, r = 1, steps = 72): Point[] => Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r));

// ── Rysunki ──

// 10: f(x) = 3 na (−4, −2], −x + 1 na (−2, 2], x − 3 na (2, 4]
const F10: Plot = {
  x: [-5.5, 5.5],
  y: [-5.5, 5.5],
  lines: [
    [
      [-4, 3],
      [-2, 3],
      [2, -1],
      [4, 1],
    ],
  ],
  dots: [{ at: [-4, 3], open: true }, { at: [4, 1] }],
  labels: [label([1.4, 2.4], "y = f(x)", "start")],
};

// 11: prosta przez (0, 4) i (2, 0)
const F11: Plot = {
  x: [-5.5, 5.5],
  y: [-5.5, 5.5],
  lines: [
    [
      [-0.6, 5.2],
      [4.7, -5.4],
    ],
  ],
  dots: [{ at: [0, 4] }, { at: [2, 0] }],
  labels: [label([1.5, 2.6], "y = f(x)", "start")],
};

// 17: trójkąt prostokątny ABC (kąt prosty przy A), |AC| = √15, |BC| = 8, D na AB, |BD| = 6
const S15 = Math.sqrt(15);
const F17: Plot = {
  axes: false,
  x: [-1.2, 7.8],
  y: [-0.9, 4.5],
  lines: [
    [
      [0, 0],
      [7, 0],
      [0, S15],
      [0, 0],
    ],
    [
      [0, S15],
      [1, 0],
    ],
    [
      [0, 0.4],
      [0.4, 0.4],
      [0.4, 0],
    ],
  ],
  labels: [
    label([-0.15, -0.45], "A", "end"),
    label([1, -0.45], "D"),
    label([7.1, -0.45], "B", "start"),
    label([0, S15 + 0.25], "C"),
    label([-0.2, S15 / 2], "√15", "end"),
    label([3.8, 2.3], "8", "start"),
    label([4, -0.45], "6"),
  ],
};

// 19: trapez prostokątny ABCD, |AB| = 7,5, |AC| = 6, kąty prost przy D i C (w trójkącie ACB)
const F19: Plot = {
  axes: false,
  x: [-1, 8.5],
  y: [-0.9, 4.4],
  lines: [
    [
      [0, 0],
      [7.5, 0],
      [4.8, 3.6],
      [0, 3.6],
      [0, 0],
    ],
    [
      [0, 0],
      [4.8, 3.6],
    ],
    [
      [0, 3.2],
      [0.4, 3.2],
      [0.4, 3.6],
    ],
    [
      [4.48, 3.36],
      [4.72, 3.04],
      [5.04, 3.28],
    ],
  ],
  labels: [
    label([-0.15, -0.45], "A", "end"),
    label([7.6, -0.45], "B", "start"),
    label([4.8, 3.85], "C"),
    label([-0.15, 3.75], "D", "end"),
    label([2.2, 2.05], "6", "end"),
    label([3.75, -0.5], "7,5"),
  ],
};

// 20: okrąg o środku S i promieniu 6, kąt wpisany ACB = 60° (łuk AB bez C – 120°)
const A20 = onCircle(-130, 6);
const B20 = onCircle(-10, 6);
const C20 = onCircle(95, 6);
const F20: Plot = {
  axes: false,
  x: [-7.4, 7.4],
  y: [-7.2, 7.4],
  lines: [arc(0, 360, 6), [A20, C20, B20]],
  dots: [{ at: [0, 0] }],
  labels: [
    label([A20[0] - 0.3, A20[1] - 0.6], "A", "end"),
    label([B20[0] + 0.3, B20[1] - 0.2], "B", "start"),
    label([C20[0], C20[1] + 0.35], "C"),
    label([0.3, -0.1], "S", "start"),
    label([C20[0] + 0.1, C20[1] - 1.5], "60°"),
  ],
};

// 30: prostopadłościan ABCDEFGH, |AB| = x, |AE| = 3x
const P30 = {
  A: [0, 0] as Point,
  B: [1.6, 0] as Point,
  C: [2.2, 0.55] as Point,
  D: [0.6, 0.55] as Point,
  E: [0, 4.8] as Point,
  F: [1.6, 4.8] as Point,
  G: [2.2, 5.35] as Point,
  H: [0.6, 5.35] as Point,
};
const F30: Plot = {
  axes: false,
  x: [-0.8, 3],
  y: [-0.6, 5.8],
  lines: [
    [P30.A, P30.B, P30.F, P30.E, P30.A],
    [P30.B, P30.C, P30.G, P30.F],
    [P30.E, P30.H, P30.G],
  ],
  guides: [
    [P30.A, P30.D, P30.C],
    [P30.D, P30.H],
  ],
  labels: [
    label([-0.1, -0.3], "A", "end"),
    label([1.7, -0.3], "B", "start"),
    label([2.3, 0.55], "C", "start"),
    label([0.5, 0.75], "D", "end"),
    label([-0.1, 4.8], "E", "end"),
    label([1.7, 4.65], "F", "start"),
    label([2.3, 5.45], "G", "start"),
    label([0.6, 5.55], "H"),
    label([0.8, -0.35], "x"),
  ],
};

// ── Wspólne wstępy ──

const T10 =
  "Funkcja $f$ jest określona następująco:\n\n$$f(x) = \\begin{cases} 3 & \\text{dla } x \\in (-4, -2] \\\\ -x + 1 & \\text{dla } x \\in (-2, 2] \\\\ x - 3 & \\text{dla } x \\in (2, 4] \\end{cases}$$\n\nWykres funkcji $y = f(x)$ przedstawiono w kartezjańskim układzie współrzędnych $(x, y)$ na rysunku.";
const FILL_INTERVAL = "Uzupełnij zdanie. Wpisz odpowiedni przedział, aby zdanie było prawdziwe.";
const T12 =
  "W kartezjańskim układzie współrzędnych $(x, y)$ wykresem funkcji kwadratowej $f$ jest parabola, której wierzchołkiem jest punkt $(3, 0)$. Ta parabola przechodzi przez punkt o współrzędnych $(0, -9)$.";
const T17 = "Dany jest trójkąt prostokątny $ABC$, w którym $|AC| = \\sqrt{15}$ i $|BC| = 8$. Na przyprostokątnej $AB$ leży taki punkt $D$, że $|BD| = 6$ (zobacz rysunek).";
const T29 =
  "Do szkolnego koła czytelniczego należy $50$ uczniów. Opiekun koła zebrał dane dotyczące liczby książek przeczytanych przez tych uczniów w listopadzie 2024 roku. W tabeli przedstawiono wyniki zebrane przez opiekuna.\n\n$$\\begin{array}{|l|c|c|c|c|c|} \\hline \\text{Liczba przeczytanych książek} & 4 & 5 & 6 & 7 & 8 \\\\ \\hline \\text{Liczba uczniów} & 5 & 8 & 12 & 13 & 12 \\\\ \\hline \\end{array}$$\n\nUzupełnij zdanie. Wpisz odpowiednią liczbę, aby zdanie było prawdziwe.";

const TASKS: [string, ExamTask][] = [
  [
    "1",
    closed(
      "1",
      `Liczby $x_1$ i $x_2$ są różnymi rozwiązaniami równania $|x + 4| = 7$.\n\n${FINISH}\n\nSuma $x_1 + x_2$ jest równa`,
      ["$(-14)$", "$(-8)$", "$3$", "$8$"],
      "B",
      "$x + 4 = 7$ lub $x + 4 = -7$, czyli $x = 3$ lub $x = -11$; suma $-8$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      `${FINISH}\n\nLiczba $\\left(\\sqrt[5]{5} \\cdot \\frac{1}{5}\\right)^{-5}$ jest równa`,
      ["$5^4$", "$5^{-4}$", "$5^{0{,}25}$", "$5^{-0{,}25}$"],
      "A",
      "$\\sqrt[5]{5} \\cdot \\frac{1}{5} = 5^{\\frac{1}{5} - 1} = 5^{-\\frac{4}{5}}$, a $\\left(5^{-\\frac{4}{5}}\\right)^{-5} = 5^4$.",
    ),
  ],
  [
    "3",
    open(
      "3",
      "Wykaż, że liczba $2^{100} + 4^{49} + 16^{24}$ jest podzielna przez $21$.",
      [],
      [
        "Wszystko jako potęgi dwójki: $2^{100} + 4^{49} + 16^{24} = 2^{100} + 2^{98} + 2^{96}$.",
        "$2^{96}(2^4 + 2^2 + 1) = 2^{96} \\cdot 21 = 21 \\cdot n$, gdzie $n = 2^{96}$ jest liczbą całkowitą – liczba dzieli się przez $21$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "4",
    closed(
      "4",
      `${FINISH}\n\nDla każdej dodatniej liczby rzeczywistej $x$ i dla każdej dodatniej liczby rzeczywistej $y$ wartość wyrażenia $\\log_7 x + 6\\log_7 y$ jest równa wartości wyrażenia`,
      ["$\\log_7\\left(\\frac{x}{y^6}\\right)$", "$\\log_7 (xy)^6$", "$\\log_7 (6xy)$", "$\\log_7 (xy^6)$"],
      "D",
      "$6\\log_7 y = \\log_7 y^6$, a suma logarytmów to logarytm iloczynu: $\\log_7 (xy^6)$.",
    ),
  ],
  [
    "5",
    closed(
      "5",
      `Pani Aniela wpłaciła do banku kwotę $60\\,000$ zł na lokatę dwuletnią. Po każdym rocznym okresie oszczędzania bank doliczał odsetki w wysokości $p\\%$ w skali roku od kwoty bieżącego kapitału znajdującego się na lokacie – zgodnie z procentem składanym. Na koniec okresu oszczędzania kwota na tej lokacie była równa $67\\,925{,}76$ zł wraz z odsetkami (bez uwzględniania podatków).\n\n${FINISH}\n\nOprocentowanie lokaty w skali roku było równe`,
      ["$6\\%$", "$6{,}4\\%$", "$6{,}5\\%$", "$7\\%$"],
      "B",
      "$60\\,000\\left(1 + \\frac{p}{100}\\right)^2 = 67\\,925{,}76$, więc $\\left(1 + \\frac{p}{100}\\right)^2 = 1{,}132096 = 1{,}064^2$ – $p = 6{,}4$.",
    ),
  ],
  [
    "6",
    closed(
      "6",
      `${FINISH}\n\nDla każdej liczby rzeczywistej $x$ różnej od $(-1)$, $0$ oraz $1$ wartość wyrażenia $\\frac{x}{x^2 - 1} : \\frac{3x^2}{x + 1}$ jest równa wartości wyrażenia`,
      ["$\\frac{x}{x - 1}$", "$\\frac{1}{3x^2 - 3x}$", "$-3x$", "$-\\frac{1}{3x}$"],
      "B",
      "$\\frac{x}{(x - 1)(x + 1)} \\cdot \\frac{x + 1}{3x^2} = \\frac{1}{3x(x - 1)} = \\frac{1}{3x^2 - 3x}$.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      `Para liczb $x = -1$ i $y = 6$ jest rozwiązaniem układu równań\n\n$$\\begin{cases} ax + 3y = 20 \\\\ x + by = 5 \\end{cases}$$\n\ngdzie $a$ oraz $b$ są liczbami rzeczywistymi.\n\n${FINISH}\n\nWartość wyrażenia $a \\cdot b$ jest równa`,
      ["$(-2)$", "$(-0{,}5)$", "$0{,}5$", "$2$"],
      "A",
      "$-a + 18 = 20$, więc $a = -2$; $-1 + 6b = 5$, więc $b = 1$; $a \\cdot b = -2$.",
    ),
  ],
  [
    "8",
    open(
      "8",
      "Rozwiąż równanie\n\n$$\\frac{x + 3}{x - 1} = \\frac{x}{2x - 2}$$\n\nZapisz konieczne założenie i obliczenia.",
      ["-6"],
      [
        "Przekształcenie do równania liniowego: $2x - 2 = 2(x - 1)$, więc $2(x + 3) = x$.",
        "Rozwiązanie tego równania: $x = -6$.",
        "Założenie $x \\ne 1$ – jedynym rozwiązaniem jest $x = -6$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Rozwiąż nierówność\n\n$$x(x - 6) \\le 7$$\n\nZapisz obliczenia.",
      ["[-1, 7]"],
      ["$x^2 - 6x - 7 \\le 0$, pierwiastki trójmianu: $x_1 = -1$, $x_2 = 7$.", "Ramiona paraboli w górę: $x \\in [-1, 7]$."],
      { answerLabel: "x \\in" },
    ),
  ],
  ["10.1", open("10.1", `${T10}\n\n${FILL_INTERVAL}\n\nDziedziną funkcji $f$ jest przedział …`, ["(-4, 4]"], ["Wykres zaczyna się pustym punktem w $x = -4$ i kończy pełnym w $x = 4$."], { figure: F10 })],
  ["10.2", open("10.2", `${T10}\n\n${FILL_INTERVAL}\n\nZbiorem wartości funkcji $f$ jest przedział …`, ["[-1, 3]"], ["Najniżej wykres schodzi do $f(2) = -1$, najwyżej – do $3$."], { figure: F10 })],
  [
    "10.3",
    open(
      "10.3",
      `${T10}\n\n${FILL_INTERVAL}\n\nZbiorem wszystkich argumentów, dla których funkcja $f$ przyjmuje wartości ujemne, jest przedział …`,
      ["(1, 3)"],
      ["Wykres leży pod osią $Ox$ między miejscami zerowymi $x = 1$ i $x = 3$."],
      { figure: F10 },
    ),
  ],
  [
    "10.4",
    open(
      "10.4",
      `${T10}\n\n${FILL_INTERVAL}\n\nZbiorem wszystkich argumentów, dla których funkcja $f$ przyjmuje największą wartość, jest przedział …`,
      ["(-4, -2]"],
      ["Największa wartość to $3$ – na całym poziomym odcinku $(-4, -2]$."],
      { figure: F10 },
    ),
  ],
  [
    "11",
    truefalse(
      "11",
      "Miejscem zerowym funkcji liniowej $f$ jest liczba $2$, a punkt przecięcia wykresu funkcji $f$ z osią $Oy$ kartezjańskiego układu współrzędnych $(x, y)$ ma współrzędne $(0, 4)$ (zobacz rysunek).",
      "Współczynnik kierunkowy prostej, która jest wykresem funkcji $f$, jest równy $(-2)$.",
      "Pole trójkąta ograniczonego osiami kartezjańskiego układu współrzędnych $(x, y)$ oraz wykresem funkcji $f$ jest równe $8$.",
      "B",
      "$a = \\frac{0 - 4}{2 - 0} = -2$ (P); pole: $\\frac{1}{2} \\cdot 2 \\cdot 4 = 4$, nie $8$ (F).",
      F11,
    ),
  ],
  ["12.1", closed("12.1", `${T12}\n\n${FINISH}\n\nFunkcja $f$ jest malejąca w przedziale`, ["$(-\\infty, 0]$", "$(-\\infty, 3]$", "$[0, +\\infty)$", "$[3, +\\infty)$"], "D", "$f(0) = -9 < 0 = f(3)$ – ramiona w dół, więc $f$ maleje od wierzchołka: na $[3, +\\infty)$.")],
  [
    "12.2",
    choice("12.2", 2, {
      prompt: `${T12}\n\nUzupełnij zdanie. Wybierz dwie właściwe odpowiedzi spośród oznaczonych literami A–F.\n\nWzór funkcji $f$ zapisano w odpowiedziach oznaczonych literami: … oraz …`,
      options: [
        { key: "A", text: "$f(x) = -x^2 - 9$" },
        { key: "B", text: "$f(x) = -(x - 3)^2$" },
        { key: "C", text: "$f(x) = -(x + 3)^2$" },
        { key: "D", text: "$f(x) = -x^2 + 6x - 9$" },
        { key: "E", text: "$f(x) = -x^2 - 6x + 9$" },
        { key: "F", text: "$f(x) = -x^2 - 6x - 9$" },
      ],
      blanks: [{ label: "Wzory", answer: ["B", "D"] }],
      explanation: "Postać kanoniczna: $f(x) = a(x - 3)^2$, a $f(0) = 9a = -9$ daje $a = -1$: $f(x) = -(x - 3)^2 = -x^2 + 6x - 9$ – wzory B i D.",
    }),
  ],
  [
    "12.3",
    truefalse(
      "12.3",
      `${T12}\n\nFunkcja kwadratowa $g$ jest określona za pomocą funkcji $f$ następująco: $g(x) = f(x) - 1$.`,
      "Funkcja $g$ ma jedno miejsce zerowe.",
      "W kartezjańskim układzie współrzędnych $(x, y)$ osią symetrii wykresu funkcji $g$ jest prosta o równaniu $x = 3$.",
      "C",
      "$g(x) = -(x - 3)^2 - 1 < 0$ – brak miejsc zerowych (F); przesunięcie w dół nie zmienia osi symetrii $x = 3$ (P).",
    ),
  ],
  [
    "13",
    truefalse(
      "13",
      "Funkcja logarytmiczna $f$ jest określona wzorem $f(x) = \\log_6 x$ dla każdej dodatniej liczby rzeczywistej $x$.",
      "Wartość funkcji $f$ dla argumentu $36$ jest równa $6$.",
      "Funkcja $f$ jest rosnąca.",
      "C",
      "$\\log_6 36 = 2$, nie $6$ (F); podstawa $6 > 1$, więc funkcja rośnie (P).",
    ),
  ],
  [
    "14",
    truefalse(
      "14",
      "Ciąg $(a_n)$ jest określony wzorem $a_n = 3 \\cdot (-1)^n + 10$ dla każdej liczby naturalnej $n \\ge 1$.",
      "Ciąg $(a_n)$ jest geometryczny.",
      "Suma ośmiu początkowych kolejnych wyrazów ciągu $(a_n)$ jest równa $80$.",
      "C",
      "Wyrazy: $7, 13, 7, 13, \\ldots$ – $\\frac{13}{7} \\ne \\frac{7}{13}$, ciąg nie jest geometryczny (F); suma ośmiu: $4 \\cdot (7 + 13) = 80$ (P).",
    ),
  ],
  [
    "15",
    closed(
      "15",
      `${FINISH}\n\nTrzywyrazowy ciąg $(5m, 4 + 2m, m)$ jest arytmetyczny, gdy liczba $m$ jest równa`,
      ["$(-4)$", "$(-1)$", "$1$", "$4$"],
      "D",
      "Środkowy wyraz to średnia sąsiednich: $2(4 + 2m) = 5m + m$, czyli $8 + 4m = 6m$, $m = 4$.",
    ),
  ],
  [
    "16",
    closed(
      "16",
      `Dany jest ciąg geometryczny $(a_n)$ określony dla każdej liczby naturalnej $n \\ge 1$, w którym $a_2 = \\frac{1}{6}$ oraz $a_3 = \\frac{1}{9}$.\n\n${FINISH}\n\nPiąty wyraz ciągu $(a_n)$ jest równy`,
      ["$\\frac{1}{15}$", "$\\frac{2}{27}$", "$\\frac{4}{81}$", "$\\frac{8}{243}$"],
      "C",
      "$q = \\frac{a_3}{a_2} = \\frac{6}{9} = \\frac{2}{3}$, więc $a_5 = a_3 q^2 = \\frac{1}{9} \\cdot \\frac{4}{9} = \\frac{4}{81}$.",
    ),
  ],
  [
    "17.1",
    closed(
      "17.1",
      `${T17}\n\n${FINISH}\n\nSinus kąta ostrego $ABC$ jest równy`,
      ["$\\frac{1}{2}$", "$\\frac{7}{8}$", "$\\frac{\\sqrt{15}}{4}$", "$\\frac{\\sqrt{15}}{8}$"],
      "D",
      "Naprzeciw kąta $ABC$ leży $AC$, a przeciwprostokątna to $BC$: $\\sin\\angle ABC = \\frac{\\sqrt{15}}{8}$.",
      { figure: F17 },
    ),
  ],
  [
    "17.2",
    closed(
      "17.2",
      `${T17}\n\n${FINISH}\n\nTangens kąta ostrego $ADC$ jest równy`,
      ["$\\sqrt{15}$", "$\\frac{1}{2}$", "$\\frac{7}{8}$", "$\\frac{\\sqrt{15}}{8}$"],
      "A",
      "$|AB| = \\sqrt{64 - 15} = 7$, więc $|AD| = 7 - 6 = 1$ i $\\operatorname{tg}\\angle ADC = \\frac{|AC|}{|AD|} = \\sqrt{15}$.",
      { figure: F17 },
    ),
  ],
  [
    "18",
    closed(
      "18",
      `Kąt o mierze $\\alpha$ jest **rozwarty** oraz $\\sin\\alpha = \\frac{\\sqrt{3}}{4}$.\n\n${FINISH}\n\nCosinus kąta o mierze $\\alpha$ jest równy`,
      ["$\\left(-\\frac{\\sqrt{13}}{4}\\right)$", "$\\left(-\\frac{1}{2}\\right)$", "$\\frac{1}{2}$", "$\\frac{\\sqrt{13}}{4}$"],
      "A",
      "$\\cos^2\\alpha = 1 - \\frac{3}{16} = \\frac{13}{16}$, a dla kąta rozwartego cosinus jest ujemny: $-\\frac{\\sqrt{13}}{4}$.",
    ),
  ],
  [
    "19",
    open(
      "19",
      "W trapezie prostokątnym $ABCD$ dłuższa podstawa $AB$ ma długość $7{,}5$. Krótsza przekątna $AC$ ma długość równą $6$ i dzieli trapez na dwa trójkąty prostokątne (zobacz rysunek).\n\nOblicz pole trapezu $ABCD$. Zapisz obliczenia.",
      ["22,14"],
      [
        "Trójkąt $ACB$ jest prostokątny (kąt prosty przy $C$): $|BC| = \\sqrt{7{,}5^2 - 6^2} = 4{,}5$.",
        "Trójkąty $ADC$ i $BCA$ są podobne ($\\angle DCA = \\angle CAB$): $\\frac{|AD|}{|AC|} = \\frac{|BC|}{|AB|}$, więc $|AD| = \\frac{6 \\cdot 4{,}5}{7{,}5} = 3{,}6$.",
        "$|CD| = \\sqrt{6^2 - 3{,}6^2} = 4{,}8$.",
        "$P = \\frac{7{,}5 + 4{,}8}{2} \\cdot 3{,}6 = 22{,}14$.",
      ],
      { answerLabel: "P =", figure: F19 },
    ),
  ],
  [
    "20",
    closed(
      "20",
      `Dany jest okrąg o środku w punkcie $S$ i promieniu $6$. Miara kąta wpisanego $ACB$ jest równa $60^\\circ$ (zobacz rysunek).\n\n${FINISH}\n\nDługość łuku $AB$, na którym oparty jest kąt wpisany $ACB$, jest równa`,
      ["$2\\pi$", "$4\\pi$", "$6\\pi$", "$12\\pi$"],
      "B",
      "Kąt środkowy oparty na tym łuku ma $120^\\circ$, czyli $\\frac{1}{3}$ pełnego kąta: $\\frac{1}{3} \\cdot 2\\pi \\cdot 6 = 4\\pi$.",
      { figure: F20 },
    ),
  ],
  [
    "21",
    closed(
      "21",
      `W kartezjańskim układzie współrzędnych $(x, y)$ punkty $A = (-2, -1)$ oraz $C = (3, 4)$ są przeciwległymi wierzchołkami kwadratu $ABCD$.\n\n${FINISH}\n\nDługość boku kwadratu $ABCD$ jest równa`,
      ["$5$", "$10$", "$5\\sqrt{2}$", "$\\sqrt{10}$"],
      "A",
      "Przekątna: $|AC| = \\sqrt{5^2 + 5^2} = 5\\sqrt{2}$, a bok to przekątna podzielona przez $\\sqrt{2}$: $5$.",
    ),
  ],
  [
    "22",
    closed(
      "22",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dana jest prosta $k$ o równaniu $y = -7x + 3$. Prosta $l$ jest równoległa do prostej $k$ i przecina oś $Oy$ w punkcie $(0, 6)$. Punkt o współrzędnych $(1, p)$ należy do prostej $l$.\n\n${FINISH}\n\nLiczba $p$ jest równa`,
      ["$(-4)$", "$(-1)$", "$\\frac{5}{7}$", "$7$"],
      "B",
      "Prosta $l$: $y = -7x + 6$, więc $p = -7 + 6 = -1$.",
    ),
  ],
  [
    "23",
    closed(
      "23",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dane są cztery okręgi: $o_1$, $o_2$, $o_3$, $o_4$, o równaniach:\n\n$$o_1\\colon\\ (x - 1)^2 + (y - 2)^2 = 1$$\n\n$$o_2\\colon\\ (x + 1)^2 + (y + 2)^2 = 9$$\n\n$$o_3\\colon\\ (x - 3)^2 + (y - 4)^2 = 4$$\n\n$$o_4\\colon\\ (x + 3)^2 + (y + 4)^2 = 16$$\n\n${FINISH}\n\nOkręgiem, który **nie ma żadnego** punktu wspólnego z osiami układu współrzędnych $(x, y)$, jest`,
      ["$o_1$", "$o_2$", "$o_3$", "$o_4$"],
      "C",
      "Okrąg omija osie, gdy promień jest mniejszy od obu odległości środka od osi: dla $o_3$ środek $(3, 4)$ i $r = 2 < 3$. $o_1$ i $o_4$ są styczne do osi, $o_2$ je przecina.",
    ),
  ],
  [
    "24",
    closed(
      "24",
      `Podstawą ostrosłupa prawidłowego czworokątnego jest kwadrat o boku długości $4$. Ściana boczna tego ostrosłupa jest nachylona do płaszczyzny podstawy pod takim kątem $\\alpha$, że $\\operatorname{tg}\\alpha = 3$.\n\n${FINISH}\n\nWysokość tego ostrosłupa jest równa`,
      ["$3$", "$6$", "$6\\sqrt{2}$", "$12$"],
      "B",
      "Kąt między ścianą a podstawą leży w trójkącie z połową boku ($2$) i wysokością: $H = 2 \\cdot \\operatorname{tg}\\alpha = 6$.",
    ),
  ],
  [
    "25",
    closed(
      "25",
      `Długości trzech krawędzi wychodzących z jednego wierzchołka prostopadłościanu są trzema kolejnymi parzystymi liczbami naturalnymi. Najdłuższa krawędź tego prostopadłościanu ma długość $p$.\n\n${FINISH}\n\nObjętość tego prostopadłościanu jest równa`,
      ["$p^3 - 3p^2 + 2p$", "$p^3 + 3p^2 + 2p$", "$p^3 - 6p^2 - 8p$", "$p^3 - 6p^2 + 8p$"],
      "D",
      "Krawędzie: $p - 4$, $p - 2$, $p$; $V = p(p - 2)(p - 4) = p^3 - 6p^2 + 8p$.",
    ),
  ],
  [
    "26",
    open(
      "26",
      "Objętość stożka o wysokości $2$ jest równa $8\\pi$.\n\nOblicz miarę kąta rozwarcia tego stożka. Zapisz obliczenia.",
      ["120"],
      [
        "$\\frac{1}{3}\\pi r^2 \\cdot 2 = 8\\pi$, więc $r^2 = 12$, $r = 2\\sqrt{3}$.",
        "Połowa kąta rozwarcia $\\beta$: $\\operatorname{tg}\\beta = \\frac{r}{h} = \\sqrt{3}$, więc $\\beta = 60^\\circ$ i kąt rozwarcia to $120^\\circ$.",
      ],
      { answerLabel: "2\\beta =" },
    ),
  ],
  [
    "27",
    closed(
      "27",
      `${FINISH}\n\nWszystkich liczb naturalnych pięciocyfrowych **nieparzystych**, w których zapisie dziesiętnym występują wyłącznie cyfry $0$, $1$, $2$, $3$ (np. $12\\,303$, $11\\,111$), jest`,
      ["$32$", "$384$", "$512$", "$576$"],
      "B",
      "Pierwsza cyfra: $3$ możliwości (bez zera), trzy środkowe: $4^3 = 64$, ostatnia nieparzysta: $2$ – razem $3 \\cdot 64 \\cdot 2 = 384$.",
    ),
  ],
  [
    "28",
    open(
      "28",
      "Dane są dwa zbiory: $C = \\{1, 2, 3, 4, 5, 6\\}$ oraz $D = \\{7, 8, 9, 10\\}$. Losujemy jedną liczbę ze zbioru $C$, a następnie losujemy jedną liczbę ze zbioru $D$.\n\nOblicz prawdopodobieństwo zdarzenia $A$ polegającego na tym, że wylosujemy liczby, których iloczyn będzie podzielny przez $4$. Zapisz obliczenia.",
      ["11/24"],
      [
        "$|\\Omega| = 6 \\cdot 4 = 24$.",
        "Z $8$ – każda z $6$ liczb; z $7$ i $9$ – tylko $4$ (po $1$); z $10$ – liczby parzyste $2, 4, 6$: $|A| = 6 + 1 + 1 + 3 = 11$, więc $P(A) = \\frac{11}{24}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  ["29.1", open("29.1", `${T29}\n\nŚrednia arytmetyczna liczby przeczytanych książek w tej grupie uczniów jest równa …`, ["6,38"], ["$\\frac{4 \\cdot 5 + 5 \\cdot 8 + 6 \\cdot 12 + 7 \\cdot 13 + 8 \\cdot 12}{50} = \\frac{319}{50} = 6{,}38$."])],
  ["29.2", open("29.2", `${T29}\n\nMediana liczby przeczytanych książek w tej grupie uczniów jest równa …`, ["6,5"], ["$50$ wyników – mediana to średnia $25.$ i $26.$ wyniku po uporządkowaniu: $\\frac{6 + 7}{2} = 6{,}5$."])],
  [
    "30",
    open(
      "30",
      "Rozważamy wszystkie prostopadłościany $ABCDEFGH$, w których krawędź $AE$ jest $3$ razy dłuższa od krawędzi $AB$, a suma długości wszystkich dwunastu krawędzi prostopadłościanu jest równa $48$ (zobacz rysunek).\n\nNiech $P(x)$ oznacza funkcję pola powierzchni całkowitej takiego prostopadłościanu w zależności od długości $x$ krawędzi $AB$.\n\nWyznacz wzór i dziedzinę funkcji $P$. Oblicz długość $x$ krawędzi $AB$ tego z rozważanych prostopadłościanów, którego pole powierzchni całkowitej jest największe. Zapisz obliczenia.",
      ["24/13"],
      [
        "Zależność między krawędziami: $4x + 4|AD| + 4 \\cdot 3x = 48$, czyli $|AD| = 12 - 4x$.",
        "$P(x) = 2\\left(x \\cdot 3x + x(12 - 4x) + 3x(12 - 4x)\\right) = -26x^2 + 96x$.",
        "Dziedzina: $x > 0$ i $12 - 4x > 0$, czyli $D = (0, 3)$.",
        "Ramiona paraboli w dół, wierzchołek $x = \\frac{-96}{-52} = \\frac{24}{13} \\in (0, 3)$ – największe pole dla $x = \\frac{24}{13}$.",
      ],
      { answerLabel: "x =", figure: F30 },
    ),
  ],
];

export const CKE_2024_GRUDZIEN_DIAGNOSTYCZNA: ExamSheet = {
  id: "cke-2024-grudzien-diagnostyczna",
  kind: "cke",
  series: "diagnostyczna",
  year: 2024,
  session: "grudzień",
  formula: "2023",
  title: "Arkusz diagnostyczny grudzień 2024",
  subtitle: "Test diagnostyczny CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Matematyka/poziom_podstawowy/MMAP-P0-100-A-2412-arkusz.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Matematyka/poziom_podstawowy/MMAP-P0-100-200-300-400-700-Q00-K00-MMAU-2412-zasady.pdf",
  },
};

/** Działy zadań (numer → id działu) – do zakładki „Zadania”. */
export const TOPICS_2024_GRUDZIEN_DIAGNOSTYCZNA: Record<string, string> = {
  "1": "wartosc-bezwzgledna", "2": "potegi-i-pierwiastki", "3": "potegi-i-pierwiastki", "4": "logarytmy", "5": "ciagi",
  "6": "rownania-wymierne", "7": "uklady-rownan", "8": "rownania-wymierne", "9": "nierownosci-kwadratowe",
  "10.1": "wykres-funkcji", "10.2": "wykres-funkcji", "10.3": "wykres-funkcji", "10.4": "wykres-funkcji", "11": "funkcja-liniowa",
  "12.1": "funkcja-kwadratowa", "12.2": "funkcja-kwadratowa", "12.3": "funkcja-kwadratowa", "13": "funkcja-wykladnicza-i-logarytmiczna",
  "14": "ciagi", "15": "ciagi", "16": "ciagi", "17.1": "trygonometria", "17.2": "trygonometria", "18": "trygonometria",
  "19": "trojkaty-i-czworokaty", "20": "okrag-i-kolo", "21": "punkty-i-proste", "22": "punkty-i-proste", "23": "rownanie-okregu",
  "24": "geometria-przestrzenna", "25": "geometria-przestrzenna", "26": "geometria-przestrzenna", "27": "kombinatoryka",
  "28": "prawdopodobienstwo", "29.1": "statystyka", "29.2": "statystyka", "30": "optymalizacja",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

/** Podpowiedzi (bez wyniku) i pułapki – tylko w zakładce „Zadania”. */
export const HELP_2024_GRUDZIEN_DIAGNOSTYCZNA: Record<string, CkeHelp> = {
  [id("1")]: h(["$|x + 4| = 7$ oznacza $x + 4 = 7$ albo $x + 4 = -7$.", "Wyznacz oba rozwiązania i dodaj."]),
  [id("2")]: h(["Zapisz $\\sqrt[5]{5}$ i $\\frac{1}{5}$ jako potęgi piątki.", "Potęgę potęgi liczysz, mnożąc wykładniki."]),
  [id("4")]: h(["$n\\log_a y = \\log_a y^n$.", "Suma logarytmów o tej samej podstawie to logarytm iloczynu."], "Wykładnik $6$ dotyczy tylko $y$, nie całego iloczynu $xy$."),
  [id("5")]: h(["Procent składany przez $2$ lata: $K = K_0\\left(1 + \\frac{p}{100}\\right)^2$.", "Podziel $67\\,925{,}76$ przez $60\\,000$ i wyciągnij pierwiastek."]),
  [id("6")]: h(["Dzielenie przez ułamek to mnożenie przez odwrotność.", "$x^2 - 1 = (x - 1)(x + 1)$ – skróć."]),
  [id("7")]: h(["Wstaw $x = -1$ i $y = 6$ do obu równań.", "Z pierwszego wyznaczysz $a$, z drugiego $b$."]),
  [id("8")]: h(["$2x - 2 = 2(x - 1)$ – oba mianowniki mają czynnik $x - 1$.", "Zapisz założenie $x \\ne 1$ i pomnóż przez $2(x - 1)$."]),
  [id("9")]: h(["Przenieś $7$ na lewą stronę i wymnóż.", "Znajdź pierwiastki trójmianu i odczytaj, gdzie parabola jest pod osią."], "Nierówność nieostra – końce przedziału należą do rozwiązania."),
  [id("10.1")]: h(["Dziedzina to wszystkie $x$, dla których jest wykres.", "Zwróć uwagę, który koniec jest pustym kółkiem."]),
  [id("10.2")]: h(["Zbiór wartości odczytujesz na osi $Oy$.", "Znajdź najniższy i najwyższy punkt wykresu."]),
  [id("10.3")]: h(["Wartości ujemne – wykres pod osią $Ox$.", "Miejsca zerowe nie należą do tego zbioru."]),
  [id("10.4")]: h(["Najpierw znajdź największą wartość funkcji.", "Dla jakich $x$ wykres jest na tej wysokości?"]),
  [id("11")]: h(["Współczynnik kierunkowy z dwóch punktów: $(0, 4)$ i $(2, 0)$.", "Trójkąt ma przyprostokątne na osiach – policz ich długości."]),
  [id("12.1")]: h(["Ramiona paraboli: porównaj $f(0)$ z wartością w wierzchołku.", "Funkcja z ramionami w dół maleje od wierzchołka w prawo."]),
  [id("12.3")]: h(["$g$ to wykres $f$ przesunięty o $1$ w dół.", "Przesunięcie pionowe nie zmienia osi symetrii."]),
  [id("13")]: h(["$\\log_6 36$ – do jakiej potęgi podnieść $6$, by dostać $36$?", "Monotoniczność logarytmu zależy od podstawy."]),
  [id("14")]: h(["Wypisz kilka pierwszych wyrazów.", "Wyrazy powtarzają się parami – policz sumę jednej pary."]),
  [id("15")]: h(["W ciągu arytmetycznym środkowy wyraz to średnia sąsiednich.", "Równanie: $2(4 + 2m) = 5m + m$."]),
  [id("16")]: h(["Iloraz: $q = \\frac{a_3}{a_2}$.", "$a_5 = a_3 \\cdot q^2$."]),
  [id("17.1")]: h(["Sinus: przyprostokątna naprzeciw kąta przez przeciwprostokątną.", "Przeciwprostokątną jest $BC$."]),
  [id("17.2")]: h(["Policz $|AB|$ z twierdzenia Pitagorasa, a potem $|AD|$.", "Tangens kąta $ADC$ w trójkącie prostokątnym $ADC$."]),
  [id("18")]: h(["Jedynka trygonometryczna daje $\\cos^2\\alpha$.", "Jaki znak ma cosinus kąta rozwartego?"]),
  [id("19")]: h(["W trójkącie $ACB$ kąt prosty jest przy $C$ – policz $|BC|$.", "Trójkąty $ADC$ i $BCA$ są podobne (kąty naprzemianległe)."]),
  [id("20")]: h(["Kąt środkowy jest dwa razy większy od wpisanego opartego na tym samym łuku.", "Łuk to taka część obwodu, jaką część pełnego kąta stanowi kąt środkowy."]),
  [id("21")]: h(["$AC$ to przekątna kwadratu – policz jej długość.", "Przekątna kwadratu: $a\\sqrt{2}$."]),
  [id("22")]: h(["Proste równoległe mają ten sam współczynnik kierunkowy.", "Napisz równanie prostej $l$ i wstaw $x = 1$."]),
  [id("23")]: h(["Odczytaj środek i promień każdego okręgu.", "Porównaj promień z odległościami środka od osi ($|x_S|$ i $|y_S|$)."], "Okrąg styczny do osi ma z nią punkt wspólny."),
  [id("24")]: h(["Narysuj trójkąt: wysokość ostrosłupa, połowa boku podstawy i wysokość ściany bocznej.", "$\\operatorname{tg}\\alpha = \\frac{H}{2}$."]),
  [id("25")]: h(["Kolejne liczby parzyste mniejsze od $p$: $p - 2$, $p - 4$.", "Wymnóż $p(p - 2)(p - 4)$."]),
  [id("26")]: h(["Z objętości wyznacz promień podstawy.", "Połowa kąta rozwarcia: $\\operatorname{tg}\\beta = \\frac{r}{h}$."], "Kąt rozwarcia to podwojony kąt między tworzącą a wysokością."),
  [id("27")]: h(["Reguła mnożenia: osobno pierwsza cyfra, trzy środkowe i ostatnia.", "Pierwsza cyfra nie może być zerem, ostatnia musi być nieparzysta."]),
  [id("28")]: h(["Wszystkich par jest $6 \\cdot 4$.", "Rozpatrz po kolei każdą liczbę ze zbioru $D$: $7, 8, 9, 10$."]),
  [id("29.1")]: h(["Średnia ważona: suma iloczynów (liczba książek · liczba uczniów) przez $50$.", "Licznik to $319$ – sprawdź swój rachunek."]),
  [id("29.2")]: h(["$50$ wyników – mediana to średnia $25.$ i $26.$ wyniku.", "Licz uczniów narastająco: $5, 13, 25, 38, \\ldots$"]),
  [id("30")]: h(["Z sumy krawędzi wyznacz trzecią krawędź: $4(x + 3x + |AD|) = 48$.", "Pole to funkcja kwadratowa – największa wartość w wierzchołku."], "Dziedzina: wszystkie krawędzie dodatnie."),
};
