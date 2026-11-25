import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import { numberLine, sample } from "@/lib/plot";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom podstawowy, grudzień 2023 (formuła 2023, 46 pkt, 180 min) – arkusz
// MMAP-P0-100-A-2312. Treść przepisana z PDF CKE, klucz i schematy punktowania z „Zasad oceniania” – każdy próg
// schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: w zad. 29 dane z wykresu słupkowego podane w tabeli; w zad. 30 do sprawdzenia wpisuje się
// długość podstawy i pole; rysunki odtworzone z danych zadania.

const LABEL = "CKE · arkusz diagnostyczny grudzień 2023";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2023-grudzien-diagnostyczna-${n}`;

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
const onCircle = (deg: number, r = 1, c: Point = [0, 0]): Point => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 36): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));

// ── Rysunki ──

// 4: przedział (−3, 7)
const F4 = numberLine([-5, 9.5], [{ from: -3, to: 7, fromOpen: true, toOpen: true }], [-3, 7]);

// 11: f(x) = ½(x − 2)(x − 6) i przesunięcia do 11.4
const f11 = (x: number) => 0.5 * (x - 2) * (x - 6);
const parabola = (g: (x: number) => number): Plot => {
  const xs = sample(g, -3.4, 9.4, 128).filter(([, y]) => y <= 9.6);
  return { x: [-3.5, 9.5], y: [-3.5, 9.5], lines: [xs] };
};
const F11: Plot = { ...parabola(f11), labels: [label([6.4, 8], "y = f(x)", "end")] };

// 16: kąty – jedno ramię na dodatniej półosi Ox, drugie przez punkt o współrzędnych całkowitych
function angleFigure(p: Point, name: string): Plot {
  const deg = (Math.atan2(p[1], p[0]) * 180) / Math.PI;
  const end: Point = [p[0] * 1.15, p[1] * 1.15];
  return {
    x: [-3.5, 3.5],
    y: [-1.5, 3.6],
    lines: [
      [
        [0, 0],
        [3.4, 0],
      ],
      [[0, 0], end],
    ],
    fills: [[[0, 0], ...arc(0, deg, 0.6)]],
    dots: [{ at: p }],
    labels: [label([p[0] + (p[0] < 0 ? -0.15 : 0.15), p[1] + 0.25], name, p[0] < 0 ? "end" : "start")],
  };
}

// 22: okrąg o środku O, styczna k w A, kąt między k i cięciwą AB = 32°, AC – średnica
const A22 = onCircle(-90);
const C22 = onCircle(90);
const B22 = onCircle(-90 + 64);
const F22: Plot = {
  axes: false,
  x: [-1.8, 1.8],
  y: [-1.35, 1.3],
  lines: [
    arc(0, 360, 1, [0, 0], 96),
    [C22, A22, B22, C22],
    [[0, 0], B22],
    [
      [-1.5, -1],
      [1.5, -1],
    ],
  ],
  fills: [[A22, ...arc(0, 32, 0.32, A22)], [[0, 0], ...arc(-26, 90, 0.25)]],
  dots: [{ at: [0, 0] }, { at: A22 }, { at: B22 }, { at: C22 }],
  labels: [
    label([A22[0], A22[1] - 0.2], "A"),
    label([B22[0] + 0.08, B22[1]], "B", "start"),
    label([C22[0], C22[1] + 0.08], "C"),
    label([-0.08, 0], "O", "end"),
    label([-1.4, -0.93], "k", "start"),
    label([0.42, -0.95], "32°", "start"),
  ],
};

// 23: romb ABCD, |AC| = 12, kąt CAB = 30° (bok 4√3)
const S23 = 4 * Math.sqrt(3);
const P23 = { A: [0, 0] as Point, B: [S23, 0] as Point, C: [S23 + S23 * 0.5, S23 * (Math.sqrt(3) / 2)] as Point, D: [S23 * 0.5, S23 * (Math.sqrt(3) / 2)] as Point };
const F23: Plot = {
  axes: false,
  x: [-1.2, 11.8],
  y: [-1.1, 7.2],
  lines: [[P23.A, P23.B, P23.C, P23.D, P23.A], [P23.A, P23.C]],
  fills: [[P23.A, ...arc(0, 30, 1.6)]],
  labels: [
    label([-0.2, -0.5], "A", "end"),
    label([P23.B[0] + 0.1, -0.5], "B", "start"),
    label([P23.C[0] + 0.15, P23.C[1] + 0.2], "C", "start"),
    label([P23.D[0] - 0.15, P23.D[1] + 0.2], "D", "end"),
    label([5, 3.3], "12", "end"),
    label([1.7, 0.35], "30°", "start"),
  ],
};

// 24: okrąg o środku S i promieniu 7, średnica AB, cięciwa CD, P = AB ∩ CD: |PB| = 4, |PC| = 8, |PD| = 5
// A = (−7, 0), B = (7, 0), P = (3, 0); C i D na okręgu: |PC| = 8, |PD| = 5 (współliniowe z P)
// |P + 8u| = 7 ⇔ 9 + 64 + 48 cos t = 49 ⇔ cos t = −½ – kierunek u pod kątem −120° (C na dole, D u góry)
const t24 = -Math.acos((49 - 9 - 64) / (2 * 3 * 8));
const C24: Point = [3 + 8 * Math.cos(t24), 8 * Math.sin(t24)];
const D24: Point = [3 - 5 * Math.cos(t24), -5 * Math.sin(t24)];
const rot = (p: Point, deg: number): Point => [p[0] * Math.cos(rad(deg)) - p[1] * Math.sin(rad(deg)), p[0] * Math.sin(rad(deg)) + p[1] * Math.cos(rad(deg))];
const R24 = 70;
const F24: Plot = {
  axes: false,
  x: [-8.4, 8.4],
  y: [-8.4, 8.6],
  lines: [arc(0, 360, 7, [0, 0], 96), [rot([-7, 0], R24), rot([7, 0], R24)], [rot(C24, R24), rot(D24, R24)]],
  guides: [[rot(D24, R24), rot([7, 0], R24), rot(C24, R24), rot([-7, 0], R24), rot(D24, R24)]],
  dots: [{ at: [0, 0] }, { at: rot([3, 0], R24) }],
  labels: [
    label([rot([-7, 0], R24)[0], rot([-7, 0], R24)[1] - 0.8], "A"),
    label([rot([7, 0], R24)[0] + 0.3, rot([7, 0], R24)[1] + 0.3], "B", "start"),
    label([rot(C24, R24)[0] + 0.3, rot(C24, R24)[1] - 0.4], "C", "start"),
    label([rot(D24, R24)[0] - 0.3, rot(D24, R24)[1] + 0.3], "D", "end"),
    label([rot([3, 0], R24)[0] - 0.35, rot([3, 0], R24)[1]], "P", "end"),
    label([-0.35, 0], "S", "end"),
  ],
};

// 25: sześcian ABCDEFGH o krawędzi 5 i punkt P wewnątrz
const Q = { A: [0, 0] as Point, B: [3, 0] as Point, C: [4.5, 1.5] as Point, D: [1.5, 1.5] as Point };
const up = (p: Point): Point => [p[0], p[1] + 3];
const F25: Plot = {
  axes: false,
  x: [-0.8, 5.6],
  y: [-0.7, 5.1],
  lines: [[Q.A, Q.B, up(Q.B), up(Q.A), Q.A], [Q.B, Q.C, up(Q.C), up(Q.B)], [up(Q.A), up(Q.D), up(Q.C)]],
  guides: [[Q.A, Q.D, Q.C], [Q.D, up(Q.D)]],
  dots: [{ at: [2.1, 2.6] }],
  labels: [
    label([-0.1, -0.35], "A", "end"),
    label([3.1, -0.35], "B", "start"),
    label([4.6, 1.5], "C", "start"),
    label([1.4, 1.65], "D", "end"),
    label([-0.1, 3], "E", "end"),
    label([3.1, 3.05], "F", "start"),
    label([4.6, 4.6], "G", "start"),
    label([1.4, 4.65], "H", "end"),
    label([2.1, 2.2], "P"),
    label([4.75, 3], "5", "start"),
  ],
};

// 26: ostrosłup prawidłowy czworokątny – kąt α między wysokością ściany bocznej a podstawą
const K26 = { A: [0, 0] as Point, B: [5.5, 0] as Point, C: [8, 1.6] as Point, D: [2.5, 1.6] as Point };
const O26: Point = [4, 0.8];
const M26: Point = [6.75, 0.8];
const T26: Point = [4, 5.2];
const F26: Plot = {
  axes: false,
  x: [-0.5, 8.6],
  y: [-0.5, 5.6],
  lines: [[K26.A, K26.B, K26.C, T26, K26.A], [T26, K26.B]],
  guides: [[K26.A, K26.D, K26.C], [K26.D, T26], [T26, O26, M26, T26], [K26.A, K26.C], [K26.B, K26.D]],
  fills: [[M26, ...arc(180, 180 - (Math.atan2(4.4, 2.75) * 180) / Math.PI, 0.7, M26)]],
  labels: [label([5.6, 1.0], "α")],
};

const T11 =
  "W kartezjańskim układzie współrzędnych $(x, y)$ przedstawiono fragment wykresu funkcji kwadratowej $f$ (zobacz rysunek). Wierzchołek paraboli, która jest wykresem funkcji $f$, oraz punkty przecięcia paraboli z osiami układu współrzędnych mają współrzędne całkowite.";
const T29 =
  "W hurtowni owoców wyselekcjonowane jabłko spełnia normę jakości, gdy jego masa (po zaokrągleniu do pełnych dekagramów) mieści się w przedziale $[19 \\text{ dag}, 21 \\text{ dag}]$. Pobrano próbę kontrolną liczącą $50$ jabłek i następnie zważono każde z nich. Rozkład masy jabłek w badanej próbie (w zaokrągleniu do pełnych dekagramów) przedstawiono na wykresie słupkowym – oto jego dane:\n\n$$\\begin{array}{|l|c|c|c|c|c|c|c|} \\hline \\text{masa jabłka (dag)} & 17 & 18 & 19 & 20 & 21 & 22 & 23 \\\\ \\hline \\text{liczba jabłek} & 2 & 6 & 8 & 17 & 11 & 3 & 3 \\\\ \\hline \\end{array}$$";

const TASKS: [string, ExamTask][] = [
  [
    "1",
    closed(
      "1",
      `${FINISH}\n\nLiczba $\\left(3^{-2{,}4} \\cdot 3^{\\frac{2}{5}}\\right)^{\\frac{1}{2}}$ jest równa`,
      ["$\\sqrt{3}$", "$\\frac{\\sqrt{3}}{3}$", "$\\frac{1}{3}$", "$0{,}3$"],
      "C",
      "$3^{-2{,}4 + 0{,}4} = 3^{-2}$, a $\\left(3^{-2}\\right)^{\\frac{1}{2}} = 3^{-1} = \\frac{1}{3}$.",
    ),
  ],
  [
    "2",
    closed("2", `${FINISH}\n\nLiczba $\\log_2 96 - \\log_2 3$ jest równa`, ["$\\log_2 93$", "$\\log_2 30$", "$4$", "$5$"], "D", "$\\log_2 96 - \\log_2 3 = \\log_2 \\frac{96}{3} = \\log_2 32 = 5$."),
  ],
  [
    "3",
    closed(
      "3",
      `Pan Grzegorz wpłacił do banku pewną kwotę na lokatę dwuletnią. Po każdym rocznym okresie oszczędzania bank doliczał odsetki w wysokości $5\\%$ od kwoty bieżącego kapitału znajdującego się na lokacie. Po dwóch latach oszczędzania pan Grzegorz odebrał z tego banku wraz z odsetkami kwotę $4851$ zł (bez uwzględnienia podatków).\n\n${FINISH}\n\nKwota wpłacona przez pana Grzegorza na tę lokatę była równa`,
      ["$4300$ zł", "$4400$ zł", "$4500$ zł", "$4600$ zł"],
      "B",
      "$K \\cdot 1{,}05^2 = 4851$, więc $K = \\frac{4851}{1{,}1025} = 4400$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      `Na osi liczbowej zaznaczono przedział $(-3, 7)$ (oba końce puste).\n\n${FINISH}\n\nZbiór zaznaczony na osi jest zbiorem wszystkich rozwiązań nierówności`,
      ["$|x - 2| < 5$", "$|x - 2| > 5$", "$|x - 5| < 2$", "$|x - 5| > 2$"],
      "A",
      "Środek przedziału to $2$, a odległość końców od środka – $5$: $|x - 2| < 5$.",
      { figure: F4 },
    ),
  ],
  [
    "5",
    open(
      "5",
      "Wykaż, że dla każdej liczby całkowitej nieparzystej $n$ liczba $3n^2 + 4n + 1$ jest podzielna przez $4$.",
      [],
      [
        "$n = 2l + 1$, $l$ całkowite: $3n^2 + 4n + 1 = 3(4l^2 + 4l + 1) + 8l + 4 + 1 = 12l^2 + 20l + 8$.",
        "$12l^2 + 20l + 8 = 4(3l^2 + 5l + 2)$, a $3l^2 + 5l + 2$ jest liczbą całkowitą – liczba dzieli się przez $4$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "6",
    closed(
      "6",
      `Dany jest układ równań $\\begin{cases} x - 3y + 5 = 0 \\\\ 2x + y + 3 = 0 \\end{cases}$\n\n${FINISH}\n\nRozwiązaniem tego układu równań jest para liczb`,
      ["$x = 1$ i $y = 2$", "$x = 0$ i $y = -3$", "$x = -2$ i $y = 1$", "$x = -1$ i $y = -1$"],
      "C",
      "$x = 3y - 5$, więc $2(3y - 5) + y + 3 = 0$, $7y = 7$: $y = 1$, $x = -2$.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      `${FINISH}\n\nDla każdej liczby rzeczywistej $x$ różnej od $(-3)$ i $(-2)$ wartość wyrażenia $\\frac{x + 3}{x^2 + 4x + 4} \\cdot \\frac{x^2 + 2x}{2x + 6}$ jest równa wartości wyrażenia`,
      ["$\\frac{x}{2}$", "$\\frac{x}{4}$", "$\\frac{x}{2x + 4}$", "$\\frac{x^3 + 3x^2}{6x^2 + 24x + 24}$"],
      "C",
      "$\\frac{x + 3}{(x + 2)^2} \\cdot \\frac{x(x + 2)}{2(x + 3)} = \\frac{x}{2(x + 2)} = \\frac{x}{2x + 4}$.",
    ),
  ],
  [
    "8",
    closed(
      "8",
      `Dany jest wielomian $W(x) = -3x^3 - x^2 + kx + 1$, gdzie $k$ jest pewną liczbą rzeczywistą. Wiadomo, że wielomian $W$ można zapisać w postaci $W(x) = (x + 1) \\cdot Q(x)$ dla pewnego wielomianu $Q$.\n\n${FINISH}\n\nLiczba $k$ jest równa`,
      ["$29$", "$(-3)$", "$0$", "$3$"],
      "D",
      "$-1$ jest pierwiastkiem: $W(-1) = 3 - 1 - k + 1 = 3 - k = 0$, więc $k = 3$.",
    ),
  ],
  [
    "9",
    open(
      "9",
      "Rozwiąż równanie\n\n$$2x^3 + 3x^2 = 10x + 15$$\n\nZapisz obliczenia.",
      ["-3/2; √5; -√5"],
      [
        "$x^2(2x + 3) - 5(2x + 3) = 0$, czyli $(2x + 3)(x^2 - 5) = 0$.",
        "$2x + 3 = 0$ daje $x = -\\frac{3}{2}$.",
        "$x^2 = 5$ daje $x = -\\sqrt{5}$ lub $x = \\sqrt{5}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "10",
    truefalse(
      "10",
      "Funkcja liniowa $f$ jest określona wzorem $f(x) = -\\frac{1}{6}x + \\frac{2}{3}$.",
      "Miejscem zerowym funkcji $f$ jest liczba $4$.",
      "Punkt przecięcia wykresu funkcji $f$ z osią $Oy$ ma współrzędne $\\left(0, -\\frac{1}{6}\\right)$.",
      "B",
      "$-\\frac{1}{6}x + \\frac{2}{3} = 0$ dla $x = 4$ (P); $f(0) = \\frac{2}{3}$, więc punkt to $\\left(0, \\frac{2}{3}\\right)$ (F).",
    ),
  ],
  ["11.1", closed("11.1", `${T11}\n\n${FINISH}\n\nZbiorem wartości funkcji $f$ jest przedział`, ["$(-\\infty, -2]$", "$(-\\infty, 4]$", "$[-2, +\\infty)$", "$[4, +\\infty)$"], "C", "Wierzchołek $(4, -2)$, ramiona w górę – zbiór wartości $[-2, +\\infty)$.", { figure: F11 })],
  [
    "11.2",
    open(
      "11.2",
      `${T11}\n\nZapisz w postaci przedziału zbiór wszystkich argumentów, dla których funkcja $f$ przyjmuje wartości ujemne.`,
      ["(2, 6)"],
      ["Wykres leży pod osią $Ox$ między miejscami zerowymi $2$ i $6$: $(2, 6)$."],
      { answerLabel: "x \\in", figure: F11 },
    ),
  ],
  [
    "11.3",
    choice("11.3", 2, {
      prompt: `${T11}\n\nUzupełnij zdanie. Wybierz dwie właściwe odpowiedzi spośród oznaczonych literami A–F.\n\nWzór funkcji $f$ można przedstawić w postaci: … oraz …`,
      figure: F11,
      options: [
        { key: "A", text: "$f(x) = \\frac{1}{2}(x - 2)(x - 6)$" },
        { key: "B", text: "$f(x) = \\frac{1}{2}(x - 4)^2 - 2$" },
        { key: "C", text: "$f(x) = 2(x - 2)(x - 6)$" },
        { key: "D", text: "$f(x) = \\frac{1}{2}(x + 4)^2 - 2$" },
        { key: "E", text: "$f(x) = 2(x + 2)(x + 6)$" },
        { key: "F", text: "$f(x) = 2(x + 4)^2 - 2$" },
      ],
      blanks: [{ label: "Postaci wzoru", answer: ["A", "B"] }],
      explanation: "Miejsca zerowe $2$ i $6$, wierzchołek $(4, -2)$: $f(x) = a(x - 2)(x - 6)$ i $f(4) = -4a = -2$, więc $a = \\frac{1}{2}$ – postać iloczynowa A i kanoniczna B.",
    }),
  ],
  [
    "11.4",
    choice("11.4", 1, {
      prompt: `${T11}\n\nFunkcja kwadratowa $g$ jest określona za pomocą funkcji $f$ następująco: $g(x) = f(x + 1)$. Na jednym z rysunków A–D przedstawiono, w kartezjańskim układzie współrzędnych $(x, y)$, fragment wykresu funkcji $y = g(x)$.\n\n${FINISH}\n\nFragment wykresu funkcji $y = g(x)$ przedstawiono na rysunku`,
      figure: F11,
      options: [
        { key: "A", figure: parabola((x) => f11(x - 1)) },
        { key: "B", figure: parabola((x) => f11(x + 1)) },
        { key: "C", figure: parabola((x) => f11(x) - 1) },
        { key: "D", figure: parabola((x) => f11(x) + 1) },
      ],
      blanks: [{ label: "Rysunek", answer: ["B"] }],
      explanation: "$f(x + 1)$ to wykres $f$ przesunięty o $1$ w lewo: wierzchołek $(3, -2)$, miejsca zerowe $1$ i $5$ – rysunek B.",
    }),
  ],
  [
    "12",
    closed(
      "12",
      `Proces stygnięcia naparu z ziół w otoczeniu o stałej temperaturze $22\\,^\\circ\\text{C}$ opisuje funkcja wykładnicza $T(x) = 78 \\cdot 2^{-0{,}05x} + 22$, gdzie $T(x)$ to temperatura naparu wyrażona w stopniach Celsjusza ($^\\circ\\text{C}$) po $x$ minutach liczonych od momentu $x = 0$, w którym zioła zalano wrzątkiem.\n\n${FINISH}\n\nTemperatura naparu po $20$ minutach od momentu zalania ziół wrzątkiem jest równa`,
      ["$22\\,^\\circ\\text{C}$", "$39\\,^\\circ\\text{C}$", "$78\\,^\\circ\\text{C}$", "$61\\,^\\circ\\text{C}$"],
      "D",
      "$T(20) = 78 \\cdot 2^{-1} + 22 = 39 + 22 = 61$.",
    ),
  ],
  [
    "13",
    closed(
      "13",
      `Ciąg arytmetyczny $(a_n)$ jest określony dla każdej liczby naturalnej $n \\ge 1$. W tym ciągu $a_2 = 4$ oraz $a_3 = 9$.\n\n${FINISH}\n\nSzósty wyraz ciągu $(a_n)$ jest równy`,
      ["$24$", "$29$", "$36$", "$69$"],
      "A",
      "$r = 9 - 4 = 5$, więc $a_6 = a_3 + 3r = 9 + 15 = 24$.",
    ),
  ],
  [
    "14",
    truefalse(
      "14",
      "Ciąg $(a_n)$ jest określony dla każdej liczby naturalnej $n \\ge 1$. Suma $n$ początkowych wyrazów tego ciągu jest określona wzorem $S_n = 4 \\cdot (2^n - 1)$ dla każdej liczby naturalnej $n \\ge 1$.",
      "Pierwszy wyraz ciągu $(a_n)$ jest równy $4$.",
      "Drugi wyraz ciągu $(a_n)$ jest równy $12$.",
      "B",
      "$a_1 = S_1 = 4$ (P); $S_2 = 12$, więc $a_2 = S_2 - S_1 = 8$, nie $12$ (F).",
    ),
  ],
  [
    "15",
    closed(
      "15",
      `Trzywyrazowy ciąg $(1 - 2a, 12, 48)$ jest geometryczny.\n\n${FINISH}\n\nLiczba $a$ jest równa`,
      ["$(-1)$", "$3$", "$4$", "$12{,}5$"],
      "A",
      "$12^2 = 48(1 - 2a)$, więc $1 - 2a = 3$ i $a = -1$.",
    ),
  ],
  [
    "16",
    choice("16", 2, {
      prompt:
        "Dane są dwa kąty o miarach $\\alpha$ oraz $\\beta$, spełniające warunki: $\\alpha \\in (0^\\circ, 180^\\circ)$ i $\\operatorname{tg}\\alpha = -\\frac{2}{3}$ oraz $\\beta \\in (0^\\circ, 180^\\circ)$ i $\\cos\\beta = \\frac{1}{\\sqrt{10}}$.\n\nNa rysunkach A–F w kartezjańskim układzie współrzędnych $(x, y)$ zaznaczono różne kąty – w tym kąt o mierze $\\alpha$ oraz kąt o mierze $\\beta$. Jedno z ramion każdego z tych kątów pokrywa się z dodatnią półosią $Ox$, a drugie przechodzi przez jeden z punktów o współrzędnych całkowitych: $A$ lub $B$, lub $C$, lub $D$, lub $E$, lub $F$.\n\nUzupełnij tabelę. Wpisz w każdą pustą komórkę tabeli właściwą odpowiedź, wybraną spośród oznaczonych literami A–F.",
      options: [
        { key: "A", figure: angleFigure([-2, 3], "A") },
        { key: "B", figure: angleFigure([-3, 2], "B") },
        { key: "C", figure: angleFigure([3, 2], "C") },
        { key: "D", figure: angleFigure([1, 3], "D") },
        { key: "E", figure: angleFigure([-1, 3], "E") },
        { key: "F", figure: angleFigure([3, 1], "F") },
      ],
      blanks: [
        { label: "16.1. Kąt α jest zaznaczony na rysunku", answer: ["B"] },
        { label: "16.2. Kąt β jest zaznaczony na rysunku", answer: ["D"] },
      ],
      explanation: "$\\operatorname{tg}\\alpha = \\frac{y}{x} = \\frac{2}{-3}$ – punkt $(-3, 2)$, rysunek B. $\\cos\\beta = \\frac{x}{\\sqrt{x^2 + y^2}} = \\frac{1}{\\sqrt{10}}$ – punkt $(1, 3)$, rysunek D.",
    }),
  ],
  [
    "17",
    closed(
      "17",
      `Kąt $\\alpha$ jest ostry oraz $\\sin\\alpha = \\frac{\\sqrt{5}}{3}$.\n\n${FINISH}\n\nTangens kąta $\\alpha$ jest równy`,
      ["$\\frac{\\sqrt{5}}{2}$", "$\\frac{2}{3}$", "$\\frac{2\\sqrt{5}}{5}$", "$\\frac{3\\sqrt{5}}{5}$"],
      "A",
      "$\\cos\\alpha = \\sqrt{1 - \\frac{5}{9}} = \\frac{2}{3}$, więc $\\operatorname{tg}\\alpha = \\frac{\\sqrt{5}}{3} : \\frac{2}{3} = \\frac{\\sqrt{5}}{2}$.",
    ),
  ],
  [
    "18",
    closed(
      "18",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dana jest prosta $l$ o równaniu $y = \\frac{3}{2}x - \\frac{15}{2}$. Prosta $k$ jest prostopadła do prostej $l$ i przechodzi przez punkt $P = (6, 0)$.\n\n${FINISH}\n\nProsta $k$ ma równanie`,
      ["$y = \\frac{3}{2}x + 6$", "$y = -\\frac{2}{3}x + 6$", "$y = \\frac{3}{2}x - 9$", "$y = -\\frac{2}{3}x + 4$"],
      "D",
      "Współczynnik prostej prostopadłej: $-\\frac{2}{3}$; $0 = -\\frac{2}{3} \\cdot 6 + b$, więc $b = 4$.",
    ),
  ],
  [
    "19",
    closed(
      "19",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dane są proste $k$ oraz $l$ o równaniach\n\n$$k\\colon\\ y = -\\frac{1}{2}x - 7 \\qquad l\\colon\\ y = (2m - 1)x + 13$$\n\n${FINISH}\n\nProste $k$ oraz $l$ są równoległe, gdy`,
      ["$m = \\left(-\\frac{1}{2}\\right)$", "$m = \\frac{1}{4}$", "$m = \\frac{3}{2}$", "$m = 2$"],
      "B",
      "Równe współczynniki kierunkowe: $2m - 1 = -\\frac{1}{2}$, czyli $m = \\frac{1}{4}$.",
    ),
  ],
  [
    "20",
    closed(
      "20",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dany jest okrąg $\\mathcal{O}$ o środku w punkcie $S = (4, -2)$. Okrąg $\\mathcal{O}$ jest styczny do osi $Ox$ układu współrzędnych.\n\n${FINISH}\n\nOkrąg $\\mathcal{O}$ jest określony równaniem`,
      ["$(x - 4)^2 + (y + 2)^2 = 4$", "$(x - 4)^2 + (y + 2)^2 = 2$", "$(x + 4)^2 + (y - 2)^2 = 4$", "$(x + 4)^2 + (y - 2)^2 = 2$"],
      "A",
      "Promień to odległość środka od osi $Ox$: $r = 2$, $r^2 = 4$; środek $(4, -2)$ daje $(x - 4)^2 + (y + 2)^2$.",
    ),
  ],
  [
    "21",
    closed(
      "21",
      `W kartezjańskim układzie współrzędnych $(x, y)$ punkty $K = (-7, -2)$ oraz $L = (-1, 4)$ są wierzchołkami trójkąta równobocznego $KLM$.\n\n${FINISH}\n\nPole trójkąta $KLM$ jest równe`,
      ["$17\\sqrt{2}$", "$17\\sqrt{3}$", "$18\\sqrt{2}$", "$18\\sqrt{3}$"],
      "D",
      "$|KL| = \\sqrt{36 + 36} = 6\\sqrt{2}$, $P = \\frac{(6\\sqrt{2})^2\\sqrt{3}}{4} = 18\\sqrt{3}$.",
    ),
  ],
  [
    "22",
    closed(
      "22",
      `Punkty $A$, $B$ oraz $C$ leżą na okręgu o środku w punkcie $O$. Prosta $k$ jest styczna do tego okręgu w punkcie $A$ i tworzy z cięciwą $AB$ kąt o mierze $32^\\circ$. Ponadto odcinek $AC$ jest średnicą tego okręgu (zobacz rysunek).\n\n${FINISH}\n\nMiara kąta rozwartego $BOC$ jest równa`,
      ["$148^\\circ$", "$116^\\circ$", "$154^\\circ$", "$122^\\circ$"],
      "B",
      "Kąt między styczną a cięciwą jest równy kątowi wpisanemu $ACB = 32^\\circ$, więc kąt środkowy $AOB = 64^\\circ$ i $|\\angle BOC| = 180^\\circ - 64^\\circ = 116^\\circ$.",
      { figure: F22 },
    ),
  ],
  [
    "23",
    closed(
      "23",
      `W rombie $ABCD$ dłuższa przekątna $AC$ ma długość $12$ i tworzy z bokiem $AB$ kąt o mierze $30^\\circ$ (zobacz rysunek).\n\n${FINISH}\n\nPole rombu $ABCD$ jest równe`,
      ["$24$", "$36$", "$24\\sqrt{3}$", "$36\\sqrt{2}$"],
      "C",
      "Połowa krótszej przekątnej: $6 \\cdot \\operatorname{tg} 30^\\circ = 2\\sqrt{3}$, więc $|BD| = 4\\sqrt{3}$ i $P = \\frac{12 \\cdot 4\\sqrt{3}}{2} = 24\\sqrt{3}$.",
      { figure: F23 },
    ),
  ],
  [
    "24",
    open(
      "24",
      "Dany jest okrąg $\\mathcal{O}$ o środku w punkcie $S$. Średnica $AB$ tego okręgu przecina cięciwę $CD$ w punkcie $P$ (zobacz rysunek). Ponadto: $|PB| = 4$, $|PC| = 8$ oraz $|PD| = 5$.\n\nOblicz promień okręgu $\\mathcal{O}$. Zapisz obliczenia.",
      ["7"],
      [
        "Trójkąty $APC$ i $DPB$ są podobne (kąty wpisane oparte na tym samym łuku i kąty wierzchołkowe), więc $|AP| \\cdot |PB| = |CP| \\cdot |PD|$.",
        "$|AP| \\cdot 4 = 40$, więc $|AP| = 10$, $|AB| = 14$ i $r = 7$.",
      ],
      { answerLabel: "r =", figure: F24 },
    ),
  ],
  [
    "25",
    closed(
      "25",
      `Dany jest sześcian $ABCDEFGH$ o krawędzi długości $5$. Wewnątrz sześcianu znajduje się punkt $P$ (zobacz rysunek).\n\n${FINISH}\n\nSuma odległości punktu $P$ od wszystkich **ścian** sześcianu $ABCDEFGH$ jest równa`,
      ["$15$", "$20$", "$25$", "$30$"],
      "A",
      "Odległości od dwóch przeciwległych ścian sumują się do krawędzi $5$ – trzy pary ścian dają $15$.",
      { figure: F25 },
    ),
  ],
  [
    "26",
    open(
      "26",
      "Objętość ostrosłupa prawidłowego czworokątnego jest równa $384$. Wysokość ściany bocznej tego ostrosłupa tworzy z płaszczyzną podstawy kąt o mierze $\\alpha$ taki, że $\\operatorname{tg}\\alpha = \\frac{4}{3}$ (zobacz rysunek).\n\nOblicz wysokość ściany bocznej tego ostrosłupa. Zapisz obliczenia.",
      ["10"],
      [
        "Połowa krawędzi podstawy $3x$, wysokość ostrosłupa $4x$ (z $\\operatorname{tg}\\alpha = \\frac{4}{3}$).",
        "$\\frac{1}{3} \\cdot (6x)^2 \\cdot 4x = 48x^3 = 384$, więc $x = 2$.",
        "Wysokość ściany bocznej: $\\sqrt{(3x)^2 + (4x)^2} = 5x = 10$.",
      ],
      { answerLabel: "h =", figure: F26 },
    ),
  ],
  [
    "27",
    open(
      "27",
      "E-dowód ma zapisany na pierwszej stronie specjalny sześciocyfrowy numer CAN, który zabezpiecza go przed odczytaniem danych przez osoby nieuprawnione.\n\nOblicz, ile jest wszystkich sześciocyfrowych numerów CAN o **różnych cyfrach**, spełniających warunek: trzy pierwsze cyfry są kolejnymi wyrazami ciągu arytmetycznego o różnicy $(-3)$. Zapisz obliczenia.",
      ["840"],
      [
        "Trzy pierwsze cyfry: $(6, 3, 0)$, $(7, 4, 1)$, $(8, 5, 2)$ albo $(9, 6, 3)$ – $4$ możliwości.",
        "Pozostałe trzy cyfry – różne, spośród $7$ niewykorzystanych: $7 \\cdot 6 \\cdot 5 = 210$; razem $4 \\cdot 210 = 840$.",
      ],
      { answerLabel: "n =" },
    ),
  ],
  [
    "28",
    closed(
      "28",
      `Doświadczenie losowe polega na dwukrotnym rzucie symetryczną sześcienną kostką do gry, która na każdej ściance ma inną liczbę oczek – od jednego oczka do sześciu oczek.\n\n${FINISH}\n\nPrawdopodobieństwo zdarzenia polegającego na tym, że iloczyn liczb wyrzuconych oczek jest liczbą nieparzystą, jest równe`,
      ["$\\frac{1}{2}$", "$\\frac{1}{5}$", "$\\frac{1}{4}$", "$\\frac{3}{4}$"],
      "C",
      "Iloczyn jest nieparzysty tylko wtedy, gdy obie liczby są nieparzyste: $\\frac{3 \\cdot 3}{36} = \\frac{1}{4}$.",
    ),
  ],
  [
    "29.1",
    closed(
      "29.1",
      `${T29}\n\nSpośród $50$ zważonych jabłek z pobranej próby kontrolnej losujemy jedno jabłko.\n\n${FINISH}\n\nPrawdopodobieństwo zdarzenia polegającego na tym, że wylosowane jabłko spełnia normę jakości, jest równe`,
      ["$\\frac{3}{7}$", "$\\frac{5}{7}$", "$\\frac{18}{25}$", "$\\frac{9}{10}$"],
      "C",
      "Normę spełniają jabłka o masie $19$, $20$ i $21$ dag: $8 + 17 + 11 = 36$, więc $\\frac{36}{50} = \\frac{18}{25}$.",
    ),
  ],
  [
    "29.2",
    choice("29.2", 1, {
      prompt: `${T29}\n\nDokończ zdanie tak, aby było prawdziwe. Wybierz odpowiedź A albo B oraz jej uzasadnienie 1., 2. albo 3.\n\nDominanta masy $50$ zważonych jabłek (w zaokrągleniu do pełnych dekagramów) z pobranej próby kontrolnej jest równa …, ponieważ …`,
      options: [
        { key: "A", text: "$20$ dag," },
        { key: "B", text: "$23$ dag," },
        { key: "1", text: "ta masa jest największa w tej próbie." },
        { key: "2", text: "iloczyn tej masy i liczby jabłek o takiej masie jest największy w tej próbie." },
        { key: "3", text: "ta masa występuje najliczniej w tej próbie." },
      ],
      blanks: [
        { label: "Dominanta jest równa", answer: ["A"], keys: ["A", "B"] },
        { label: "ponieważ", answer: ["3"], keys: ["1", "2", "3"] },
      ],
      allOrNothing: true,
      explanation: "Dominanta to wartość występująca najczęściej – masę $20$ dag ma najwięcej jabłek ($17$).",
    }),
  ],
  [
    "30",
    open(
      "30",
      "Zgodnie z założeniem architekta okno na poddaszu ma mieć kształt trapezu równoramiennego, który nie jest równoległobokiem. Dłuższa podstawa trapezu ma mieć długość $12$ dm, a suma długości krótszej podstawy i wysokości tego trapezu ma być równa $18$ dm.\n\nOblicz, jaką długość powinna mieć krótsza podstawa tego trapezu, tak aby pole powierzchni okna było największe. Oblicz to pole. Zapisz obliczenia.\n\n(W aplikacji wpisz długość krótszej podstawy i pole, oddzielone średnikiem.)",
      ["3; 112,5"],
      [
        "Związek: $b + h = 18$, czyli $h = 18 - b$.",
        "Pole w zależności od $b$: $P(b) = \\frac{12 + b}{2}(18 - b) = -\\frac{1}{2}b^2 + 3b + 108$, $b \\in (0, 12)$.",
        "Ramiona paraboli w dół, wierzchołek: $b = \\frac{-3}{2 \\cdot \\left(-\\frac{1}{2}\\right)} = 3 \\in (0, 12)$.",
        "Największe pole: $P(3) = \\frac{15}{2} \\cdot 15 = 112{,}5$ dm².",
      ],
      { answerLabel: "b;\\ P =" },
    ),
  ],
];

export const CKE_2023_GRUDZIEN_DIAGNOSTYCZNA: ExamSheet = {
  id: "cke-2023-grudzien-diagnostyczna",
  kind: "cke",
  series: "diagnostyczna",
  year: 2023,
  session: "grudzień",
  formula: "2023",
  title: "Arkusz diagnostyczny grudzień 2023",
  subtitle: "Test diagnostyczny CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12_23/matematyka/MMAP-P0-100-A-2312-arkusz.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12_23/matematyka/MMAP-P0-100-200-300-400-660-Q00-K00-MMAU-100-2312-zasady.pdf",
  },
};

/** Działy zadań (numer → id działu) – do zakładki „Zadania”. */
export const TOPICS_2023_GRUDZIEN_DIAGNOSTYCZNA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "logarytmy", "3": "ciagi", "4": "wartosc-bezwzgledna", "5": "wzory-skroconego-mnozenia",
  "6": "uklady-rownan", "7": "rownania-wymierne", "8": "rownania-wymierne", "9": "rownania-wymierne", "10": "funkcja-liniowa",
  "11.1": "funkcja-kwadratowa", "11.2": "funkcja-kwadratowa", "11.3": "funkcja-kwadratowa", "11.4": "przeksztalcenia-wykresow",
  "12": "funkcja-wykladnicza-i-logarytmiczna", "13": "ciagi", "14": "ciagi", "15": "ciagi", "16": "trygonometria", "17": "trygonometria",
  "18": "punkty-i-proste", "19": "punkty-i-proste", "20": "rownanie-okregu", "21": "punkty-i-proste", "22": "okrag-i-kolo",
  "23": "trojkaty-i-czworokaty", "24": "okrag-i-kolo", "25": "geometria-przestrzenna", "26": "geometria-przestrzenna",
  "27": "kombinatoryka", "28": "prawdopodobienstwo", "29.1": "prawdopodobienstwo", "29.2": "statystyka", "30": "optymalizacja",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

/** Podpowiedzi (bez wyniku) i pułapki – tylko w zakładce „Zadania”. */
export const HELP_2023_GRUDZIEN_DIAGNOSTYCZNA: Record<string, CkeHelp> = {
  [id("1")]: h(["Przy mnożeniu potęg o tej samej podstawie dodaj wykładniki: $-2{,}4 + 0{,}4$.", "Potęga $\\frac{1}{2}$ mnoży wykładnik przez $\\frac{1}{2}$."]),
  [id("2")]: h(["Różnica logarytmów o tej samej podstawie to logarytm ilorazu.", "$\\frac{96}{3} = 32$ – jaka to potęga dwójki?"]),
  [id("3")]: h(["Po dwóch latach kapitał rośnie $1{,}05^2$ razy.", "Podziel $4851$ przez $1{,}05^2$."]),
  [id("4")]: h(["Znajdź środek przedziału i odległość końców od środka.", "$|x - a| < r$ to liczby odległe od $a$ o mniej niż $r$."]),
  [id("6")]: h(["Z pierwszego równania wyznacz $x$.", "Albo sprawdź każdą parę w obu równaniach."]),
  [id("7")]: h(["$x^2 + 4x + 4 = (x + 2)^2$, $x^2 + 2x = x(x + 2)$, $2x + 6 = 2(x + 3)$.", "Skróć wspólne czynniki."]),
  [id("8")]: h(["Skoro $W(x) = (x + 1) \\cdot Q(x)$, to $W(-1) = 0$.", "Wstaw $x = -1$ i rozwiąż równanie z $k$."]),
  [id("9")]: h(["Przenieś wszystko na lewą stronę i pogrupuj wyrazy.", "Wyłącz wspólny czynnik $2x + 3$."], "$x^2 = 5$ ma dwa rozwiązania."),
  [id("10")]: h(["Miejsce zerowe: rozwiąż $f(x) = 0$.", "Punkt przecięcia z osią $Oy$ to $(0, f(0))$."]),
  [id("11.1")]: h(["Odczytaj z wykresu wierzchołek paraboli.", "Ramiona w górę – wartości od drugiej współrzędnej wierzchołka w górę."]),
  [id("11.2")]: h(["Wartości ujemne – wykres pod osią $Ox$.", "Odczytaj miejsca zerowe."], "Miejsca zerowe nie należą do zbioru."),
  [id("12")]: h(["Wstaw $x = 20$ do wzoru.", "$2^{-1} = \\frac{1}{2}$."]),
  [id("13")]: h(["Różnica ciągu: $r = a_3 - a_2$.", "$a_6 = a_3 + 3r$."]),
  [id("14")]: h(["$a_1 = S_1$.", "$a_2 = S_2 - S_1$."]),
  [id("15")]: h(["W ciągu geometrycznym kwadrat środkowego wyrazu to iloczyn skrajnych.", "Równanie: $12^2 = 48(1 - 2a)$."]),
  [id("17")]: h(["Z jedynki trygonometrycznej policz $\\cos\\alpha$.", "$\\operatorname{tg}\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}$."]),
  [id("18")]: h(["Iloczyn współczynników kierunkowych prostych prostopadłych to $-1$.", "Wstaw punkt $P$, by znaleźć wyraz wolny."]),
  [id("19")]: h(["Proste równoległe mają równe współczynniki kierunkowe.", "Rozwiąż $2m - 1 = -\\frac{1}{2}$."]),
  [id("20")]: h(["Okrąg styczny do osi $Ox$: promień to odległość środka od tej osi.", "Uważaj na znaki we wzorze $(x - a)^2 + (y - b)^2 = r^2$."]),
  [id("21")]: h(["Policz długość boku $KL$.", "Pole trójkąta równobocznego: $\\frac{a^2\\sqrt{3}}{4}$."]),
  [id("22")]: h(["Kąt między styczną a cięciwą jest równy kątowi wpisanemu opartemu na tej cięciwie.", "Kąty $AOB$ i $BOC$ dają razem $180^\\circ$."]),
  [id("23")]: h(["Przekątne rombu są prostopadłe i dzielą się na połowy.", "Pole rombu: połowa iloczynu przekątnych."]),
  [id("24")]: h(["Dla cięciw przecinających się w $P$: $|AP| \\cdot |PB| = |CP| \\cdot |PD|$.", "$|AB| = |AP| + |PB|$ to średnica."]),
  [id("25")]: h(["Rozpatrz pary przeciwległych ścian.", "Odległości od dwóch przeciwległych ścian sumują się do długości krawędzi."]),
  [id("26")]: h(["Oznacz połowę krawędzi podstawy $3x$, a wysokość ostrosłupa $4x$.", "Z objętości wyznacz $x$."]),
  [id("27")]: h(["Wypisz wszystkie trójki cyfr o różnicy $-3$.", "Pozostałe trzy cyfry wybierasz z siedmiu niewykorzystanych – kolejność ma znaczenie."]),
  [id("28")]: h(["Kiedy iloczyn dwóch liczb jest nieparzysty?", "Obie liczby muszą być nieparzyste."]),
  [id("29.1")]: h(["Policz jabłka o masie $19$, $20$ i $21$ dag.", "Podziel przez $50$ i skróć."]),
  [id("30")]: h(["Wysokość wyraź przez krótszą podstawę: $h = 18 - b$.", "Pole to funkcja kwadratowa – największa w wierzchołku."], "Trapez nie jest równoległobokiem – $b < 12$."),
};
