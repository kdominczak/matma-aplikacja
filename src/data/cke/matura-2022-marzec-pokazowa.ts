import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Arkusz pokazowy CKE, matura z matematyki w formule 2023, poziom podstawowy, marzec 2022 – MMAP-P0-100-2203
// (30 zadań, 46 pkt, 180 min – układ matur 2023–2024). Treść przepisana z PDF CKE, klucz i schematy punktowania
// z „Zasad oceniania” arkusza pokazowego. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 8, 10.1 i 13.1 – rysunki odpowiedzi odtworzone z danych zadania (oś liczbowa,
// parabole, wykresy masy leku); zad. 27 – rysunki A–D wycięte z PDF (public/cke/2022-marzec-pokazowa), bez rysunku
// graniastosłupa „obok” (te same oznaczenia są na rysunkach odpowiedzi); zad. 10.3 – do sprawdzenia wpisuje się
// a, p, q postaci kanonicznej; zad. 29 – boki i największe pole; zad. 11 – wykres bez skali, jak w arkuszu.

const LABEL = "CKE · arkusz pokazowy marzec 2022";
const TF_PROMPT = "Oceń prawdziwość poniższych stwierdzeń. Wybierz P, jeśli stwierdzenie jest prawdziwe, albo F – jeśli jest fałszywe.";
const TF_OPTIONS: [string, string, string, string] = ["1. P · 2. P", "1. P · 2. F", "1. F · 2. P", "1. F · 2. F"];
const FINISH = "Dokończ zdanie. Wybierz właściwą odpowiedź spośród podanych.";
const id = (n: string) => `cke-2022-marzec-pokazowa-${n}`;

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
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));
const curve = (f: (x: number) => number, from: number, to: number, step = 0.1): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, f(x)];
  });

// ── Rysunki ──

// 5: dwie przecinające się proste; β u góry, α + β po lewej, 2α − β po prawej
const F5: Plot = {
  axes: false,
  x: [-3, 3],
  y: [-2, 2],
  lines: [
    [
      [-2.6, -1.7],
      [2.6, 1.7],
    ],
    [
      [-1.2, 1.9],
      [1.2, -1.9],
    ],
  ],
  labels: [label([0, 0.65], "β"), label([-1.2, 0.05], "α + β"), label([1.25, 0.05], "2α − β")],
};

// 8: oś liczbowa od −6 do 4 z zaznaczonymi przedziałami (końce pełne)
function numberLine(parts: [number, number][]): Plot {
  const ticks = Array.from({ length: 11 }, (_, i) => i - 6);
  return {
    axes: false,
    x: [-6.6, 5],
    y: [-0.9, 0.8],
    fills: parts.map(([a, b]): Point[] => [
      [a, 0],
      [b, 0],
      [b, 0.45],
      [a, 0.45],
    ]),
    lines: [
      [
        [-6.5, 0],
        [4.7, 0],
      ],
      [
        [4.5, 0.12],
        [4.7, 0],
        [4.5, -0.12],
      ],
      ...ticks.map((t): Point[] => [
        [t, -0.1],
        [t, 0.1],
      ]),
    ],
    dots: parts.flatMap(([a, b]) => [a, b].filter((v) => v > -6.5 && v < 4.5).map((v) => ({ at: [v, 0] as Point }))),
    labels: [...ticks.map((t) => label([t, -0.6], t < 0 ? `−${-t}` : String(t))), label([4.75, -0.6], "x")],
  };
}

// 10: f(x) = −2(x − 1)^2 + 8 (wierzchołek (1, 8), miejsca zerowe −1 i 3)
const f10 = (x: number) => -2 * (x - 1) ** 2 + 8;
const parabola = (f: (x: number) => number, from: number, to: number, name: string, at: Point): Plot => ({
  x: [-4.5, 5.5],
  y: [-4.5, 10.5],
  lines: [curve(f, from, to)],
  labels: [label(at, name)],
});
const F10 = parabola(f10, -1.85, 3.85, "f", [3.2, 6.5]);

// 11: prosta rosnąca, przecina oś Oy poniżej zera (bez skali – jak w arkuszu)
const F11: Plot = {
  axes: false,
  x: [-3.2, 4.2],
  y: [-3.4, 2.4],
  lines: [
    [
      [-3, 0],
      [4, 0],
    ],
    [
      [3.8, 0.12],
      [4, 0],
      [3.8, -0.12],
    ],
    [
      [0, -3.2],
      [0, 2.2],
    ],
    [
      [-0.12, 2],
      [0, 2.2],
      [0.12, 2],
    ],
    [
      [-1.8, -3.2],
      [3.2, 1.8],
    ],
  ],
  labels: [label([4.1, -0.35], "x"), label([-0.3, 2.1], "y"), label([2.8, 1.9], "f")],
};

// 13: masa leku – oś t w dobach, oś M co 20 mg (jednostka układu na osi pionowej: M / 20)
const decay = (t0: number, m0: number, from: number, to: number) => curve((t) => (m0 * 0.5 ** ((t - t0) / 4)) / 20, from, to, 0.1);
const DRUG_AXES = { x: [-0.6, 12.9] as [number, number], y: [-0.4, 9.6] as [number, number], scale: [1, 20] as [number, number], axisNames: ["t, doby", "M, mg"] as [string, string] };
const F13A: Plot = {
  ...DRUG_AXES,
  lines: [decay(0, 100, 0, 4), decay(4, 150, 4, 8), decay(8, 175, 8, 12)],
  guides: [decay(0, 100, 4, 12), decay(4, 150, 8, 12)],
};
const F13B: Plot = {
  ...DRUG_AXES,
  lines: [decay(0, 100, 0, 4), decay(4, 100, 4, 8), decay(8, 100, 8, 12)],
  guides: [decay(0, 100, 4, 12), decay(4, 100, 8, 12)],
};
const F13C: Plot = { ...DRUG_AXES, lines: [curve((t) => (187.5 - 87.5 * (1 - t / 12) ** 2) / 20, 0, 12, 0.1)] };
const line13 = (t0: number, m0: number, t1: number): Point[] => [
  [t0, m0 / 20],
  [t1, (m0 - 12.5 * (t1 - t0)) / 20],
];
const F13D: Plot = {
  ...DRUG_AXES,
  lines: [line13(0, 100, 4), line13(4, 150, 8), line13(8, 175, 12)],
  guides: [
    [
      [4, 2.5],
      [8, 0],
    ],
    [
      [8, 3.75],
      [12, 1.25],
    ],
  ],
};

// 18: odcinki AD i BC przecinają się w O; |AO| = 5, |BO| = 3, |OC| = 10, ∢OAB = ∢OCD
const O18: Point = [0, 0];
const B18: Point = [-3, 0];
const C18: Point = [10, 0];
const A18: Point = [-4.6, -2.3];
const D18: Point = [-A18[0] * 1.2, -A18[1] * 1.2];
const F18: Plot = {
  axes: false,
  x: [-5.6, 11],
  y: [-3, 3.6],
  lines: [[A18, B18, C18, D18, A18]],
  labels: [label([-3.3, 0.4], "B"), label([-5, -2.6], "A"), label([0, -0.6], "O"), label([10.4, 0.1], "C"), label([D18[0], D18[1] + 0.45], "D"), label([-1.5, 0.4], "3"), label([-2, -1.6], "5"), label([5, -0.6], "10")],
};

// 21: AB – średnica (pionowa), C na okręgu, |AC| = 8√3 (kąt BAC = 30°)
const C21 = onCircle(-30, 1);
const F21: Plot = {
  axes: false,
  x: [-1.3, 1.5],
  y: [-1.3, 1.3],
  lines: [
    arc(0, 360, 1, [0, 0], 72),
    [
      [0, 1],
      [0, -1],
    ],
    [[0, 1], C21],
  ],
  dots: [{ at: [0, 0] }],
  labels: [label([0, 1.15], "A"), label([0, -1.2], "B"), label([C21[0] + 0.15, C21[1] - 0.1], "C"), label([-0.15, 0.05], "O")],
};

// 24: styczne k (w A) i l (w B) przecinają się w S pod kątem 76°
const R24 = 1;
const O24: Point = [0, 0];
const A24: Point = [0, -1];
const S24: Point = [1 / Math.tan(rad(38)), -1];
const B24 = onCircle(-90 + 104, R24);
const dirL: Point = [B24[0] - S24[0], B24[1] - S24[1]];
const F24: Plot = {
  axes: false,
  x: [-1.6, 2.6],
  y: [-1.5, 1.4],
  lines: [
    arc(0, 360, 1, O24, 72),
    [
      [-1.4, -1],
      [2.4, -1],
    ],
    [
      [S24[0] - dirL[0] * 0.25, S24[1] - dirL[1] * 0.25],
      [S24[0] + dirL[0] * 1.6, S24[1] + dirL[1] * 1.6],
    ],
    [A24, B24],
  ],
  fills: [[S24, ...arc(180 - 76, 180, 0.28, S24, 10)]],
  dots: [{ at: O24 }, { at: A24 }, { at: B24 }, { at: S24 }],
  labels: [
    label([-0.18, 0.08], "O"),
    label([0, -1.3], "A"),
    label([B24[0] + 0.18, B24[1] + 0.05], "B"),
    label([S24[0] + 0.12, -1.3], "S"),
    label([-1.2, -1.3], "k"),
    label([S24[0] + dirL[0] * 1.45 + 0.18, S24[1] + dirL[1] * 1.45], "l"),
    label([S24[0] - 0.5, -0.8], "76°"),
  ],
};

// 25: prostokąt ABCD (siatka ściany bocznej), |AC| = 16, ∢ACB = 30°
const H25 = 8 * Math.sqrt(3);
const F25: Plot = {
  axes: false,
  x: [-1.5, 9.5],
  y: [-1.3, H25 + 1.2],
  lines: [
    [
      [0, 0],
      [8, 0],
      [8, H25],
      [0, H25],
      [0, 0],
    ],
    [
      [0, 0],
      [8, H25],
    ],
  ],
  labels: [label([-0.6, -0.5], "A"), label([8.6, -0.5], "B"), label([8.6, H25 + 0.4], "C"), label([-0.6, H25 + 0.4], "D"), label([3.3, 7.6], "16"), label([7.2, H25 - 2.4], "30°")],
};

// 26: ostrosłup prawidłowy trójkątny ABCS, D, E, F – środki krawędzi bocznych
const P26: Record<string, Point> = { A: [0, 0], B: [5.5, 0.15], C: [4.3, 2.1], S: [4.5, 5.5] };
const mid = (p: Point, q: Point): Point => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const D26 = mid(P26.A, P26.S);
const E26 = mid(P26.B, P26.S);
const F26p = mid(P26.C, P26.S);
const F26: Plot = {
  axes: false,
  x: [-0.6, 6.2],
  y: [-0.6, 6],
  lines: [
    [P26.A, P26.B, P26.S, P26.A],
    [P26.S, P26.C],
  ],
  guides: [[P26.A, P26.C, P26.B], [D26, E26, F26p, D26]],
  labels: [
    label([-0.3, -0.25], "A"),
    label([5.8, -0.05], "B"),
    label([4.0, 2.15], "C"),
    label([4.75, 5.6], "S"),
    label([D26[0] - 0.3, D26[1]], "D"),
    label([E26[0] + 0.3, E26[1]], "E"),
    label([F26p[0] - 0.3, F26p[1] + 0.1], "F"),
  ],
};

// 30: diagram słupkowy – oś pozioma co 0,5 h (jednostka układu = 0,5 h), oś pionowa co 5 uczniów
const BARS: [number, number][] = [
  [1, 5],
  [1.5, 21],
  [2, 24],
  [2.5, 26],
  [3, 14],
  [3.5, 6],
  [4, 3],
  [4.5, 1],
];
const F30: Plot = {
  x: [-0.4, 10.6],
  y: [-0.4, 6.4],
  scale: [0.5, 5],
  axisNames: ["czas (h)", "liczba uczniów"],
  lines: [],
  fills: BARS.map(([h, n]): Point[] => {
    const c = h * 2;
    return [
      [c - 0.18, 0],
      [c + 0.18, 0],
      [c + 0.18, n / 5],
      [c - 0.18, n / 5],
    ];
  }),
  labels: BARS.map(([h, n]) => label([h * 2, n / 5 + 0.3], String(n))),
};

// ── Zadania ──

const T10 =
  "Dana jest funkcja kwadratowa $f$, której fragment wykresu przedstawiono w kartezjańskim układzie współrzędnych $(x, y)$ na rysunku. Wierzchołek paraboli, która jest wykresem funkcji $f$, oraz punkty przecięcia paraboli z osiami układu współrzędnych mają współrzędne całkowite.";
const T13 =
  "Czas $T$ półtrwania leku w organizmie to czas, po którym masa leku w organizmie zmniejsza się o połowę – po przyjęciu jednorazowej dawki.\n\nPrzyjmij, że po przyjęciu jednej dawki masa $m$ leku w organizmie zmienia się w czasie zgodnie z zależnością wykładniczą\n\n$$m(t) = m_0 \\cdot \\left(\\frac{1}{2}\\right)^{\\frac{t}{T}}$$\n\ngdzie:\n$m_0$ – masa przyjętej dawki leku\n$T$ – czas półtrwania leku\n$t$ – czas liczony od momentu przyjęcia dawki.\n\nW przypadku przyjęcia kilku(nastu) dawek powyższa zależność pozwala obliczyć, ile leku pozostało w danym momencie w organizmie z każdej poprzednio przyjętej dawki. W ten sposób obliczone masy leku z przyjętych poprzednich dawek sumują się i dają informację o całkowitej aktualnej masie leku w organizmie.\n\nPacjent otrzymuje co $4$ dni o tej samej godzinie dawkę $m_0 = 100$ mg leku $\\mathrm{L}$. Czas półtrwania tego leku w organizmie jest równy $T = 4$ doby.";
const T30 =
  "W pewnej grupie $100$ uczniów przeprowadzono sondaż dotyczący dziennego czasu korzystania z komputera. Wyniki sondażu przedstawia poniższy diagram. Na osi poziomej podano – wyrażony w godzinach – dzienny czas korzystania przez ucznia z komputera. Na osi pionowej przedstawiono liczbę uczniów, którzy dziennie korzystają z komputera przez określony czas.";

const TASKS: [string, ExamTask][] = [
  [
    "1",
    closed(
      "1",
      `${FINISH}\n\nWartość wyrażenia $6^{100} + 6^{100} + 6^{100} + 6^{100} + 6^{100} + 6^{100}$ jest równa`,
      ["$6^{600}$", "$6^{101}$", "$36^{100}$", "$36^{600}$"],
      "B",
      "$6 \\cdot 6^{100} = 6^{101}$.",
    ),
  ],
  ["2", closed("2", `${FINISH}\n\nWartość wyrażenia $\\log_7 98 - \\log_7 2$ jest równa`, ["$7$", "$2$", "$1$", "$(-1)$"], "B", "$\\log_7 \\frac{98}{2} = \\log_7 49 = 2$.")],
  [
    "3",
    closed(
      "3",
      `${FINISH}\n\nWszystkich liczb naturalnych trzycyfrowych, w których zapisie dziesiętnym nie występuje cyfra $2$, jest`,
      ["$900$", "$729$", "$648$", "$512$"],
      "C",
      "Cyfra setek: $8$ możliwości (bez $0$ i $2$), dziesiątek i jedności – po $9$: $8 \\cdot 9 \\cdot 9 = 648$.",
    ),
  ],
  [
    "4",
    closed("4", `${FINISH}\n\nDla każdej liczby rzeczywistej $a$ wartość wyrażenia $(3 + 4a)^2 - (3 - 4a)^2$ jest równa`, ["$32a^2$", "$0$", "$48a$", "$8a^2$"], "C", "$(9 + 24a + 16a^2) - (9 - 24a + 16a^2) = 48a$."),
  ],
  [
    "5",
    choice("5", 2, {
      prompt:
        "Dane są dwie przecinające się proste. Miary kątów utworzonych przez te proste zapisano za pomocą wyrażeń algebraicznych (zobacz rysunek).\n\nDokończ zdanie. Wybierz **dwie** odpowiedzi, tak aby dla każdej z nich dokończenie poniższego zdania było prawdziwe.\n\nUkładem równań, w którym zapisano prawidłowe zależności między miarami kątów utworzonych przez te proste, jest układ",
      figure: F5,
      options: [
        { key: "A", text: "$\\begin{cases} (\\alpha + \\beta) + \\beta = 90° \\\\ \\alpha + \\beta = 2\\alpha - \\beta \\end{cases}$" },
        { key: "B", text: "$\\begin{cases} (\\alpha + \\beta) + \\beta = 180° \\\\ \\alpha + \\beta = 2\\alpha - \\beta \\end{cases}$" },
        { key: "C", text: "$\\begin{cases} (\\alpha + \\beta) + \\beta = 180° \\\\ \\beta = 2\\alpha - \\beta \\end{cases}$" },
        { key: "D", text: "$\\begin{cases} \\alpha + \\beta = 90° \\\\ \\beta = 2\\alpha - \\beta \\end{cases}$" },
        { key: "E", text: "$\\begin{cases} \\alpha + \\beta = 2\\alpha - \\beta \\\\ 180° - (2\\alpha - \\beta) = \\beta \\end{cases}$" },
        { key: "F", text: "$\\begin{cases} 3\\alpha + 2\\beta = 360° \\\\ 2\\alpha - \\beta = 2\\beta \\end{cases}$" },
      ],
      blanks: [{ label: "Prawidłowe są układy", answer: ["B", "E"] }],
      explanation:
        "Kąty $\\alpha + \\beta$ i $2\\alpha - \\beta$ są wierzchołkowe – równe; kąt $\\beta$ jest przyległy do każdego z nich – suma $180°$. Oba równania zawierają układy B i E.",
    }),
  ],
  [
    "6",
    closed(
      "6",
      `Dany jest wielomian\n\n$$W(x) = 3x^3 + kx^2 - 12x - 7k + 12$$\n\ngdzie $k$ jest pewną liczbą rzeczywistą. Wiadomo, że liczba $(-2)$ jest pierwiastkiem tego wielomianu.\n\n${FINISH}\n\nLiczba $k$ jest równa`,
      ["$2$", "$4$", "$6$", "$8$"],
      "B",
      "$W(-2) = -24 + 4k + 24 - 7k + 12 = 12 - 3k = 0$, więc $k = 4$.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      `${FINISH}\n\nRównanie\n\n$$\\frac{(4x - 6)(x - 2)^2}{2x(x - 1{,}5)(x + 6)} = 0$$\n\nma w zbiorze liczb rzeczywistych`,
      [
        "dokładnie jedno rozwiązanie: $x = 2$.",
        "dokładnie dwa rozwiązania: $x = 1{,}5$, $x = 2$.",
        "dokładnie trzy rozwiązania: $x = -6$, $x = 0$, $x = 2$.",
        "dokładnie cztery rozwiązania: $x = -6$, $x = 0$, $x = 1{,}5$, $x = 2$.",
      ],
      "A",
      "Licznik zeruje się dla $x = 1{,}5$ i $x = 2$, ale $x = 1{,}5$ zeruje też mianownik (poza dziedziną) – zostaje $x = 2$.",
    ),
  ],
  [
    "8",
    choice("8", 1, {
      prompt: "Spośród rysunków A–D wybierz ten, na którym prawidłowo zaznaczono na osi liczbowej zbiór wszystkich liczb rzeczywistych spełniających nierówność:\n\n$$|x + 1| \\le 2$$",
      options: [
        { key: "A", figure: numberLine([[-3, 1]]) },
        {
          key: "B",
          figure: numberLine([
            [-6.5, -3],
            [1, 4.5],
          ]),
        },
        { key: "C", figure: numberLine([[1, 3]]) },
        {
          key: "D",
          figure: numberLine([
            [-6.5, 1],
            [3, 4.5],
          ]),
        },
      ],
      blanks: [{ label: "Prawidłowy rysunek", answer: ["A"] }],
      explanation: "$|x + 1| \\le 2 \\iff -2 \\le x + 1 \\le 2 \\iff -3 \\le x \\le 1$ – przedział $[-3, 1]$ z pełnymi końcami.",
    }),
  ],
  [
    "9",
    open(
      "9",
      "Wykaż, że dla każdej liczby całkowitej nieparzystej $n$ liczba $n^2 + 2023$ jest podzielna przez $8$.",
      [],
      [
        "$n = 2k + 1$, $k \\in \\mathbb{Z}$: $n^2 + 2023 = 4k^2 + 4k + 1 + 2023 = 4k(k + 1) + 2024$.",
        "$k(k + 1)$ to iloczyn kolejnych liczb całkowitych – parzysty, więc $4k(k + 1)$ dzieli się przez $8$; $2024 = 8 \\cdot 253$ – suma dzieli się przez $8$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "10.1",
    choice("10.1", 1, {
      prompt: `${T10}\n\nFunkcja $g$ jest określona za pomocą funkcji $f$ następująco: $g(x) = f(x - 2)$.\n\n${FINISH}\n\nWykres funkcji $g$ przedstawiono na rysunku`,
      figure: F10,
      options: [
        { key: "A", figure: parabola((x) => f10(x) - 4, -0.6, 2.6, "g", [2.6, 4.6]) },
        { key: "B", figure: parabola((x) => f10(x) + 2, -2.1, 4.1, "g", [3.4, 7]) },
        { key: "C", figure: parabola((x) => f10(x + 2), -3.85, 1.85, "g", [1.4, 6.5]) },
        { key: "D", figure: parabola((x) => f10(x - 2), 0.15, 5.4, "g", [5, 6.5]) },
      ],
      blanks: [{ label: "Wykres funkcji g", answer: ["D"] }],
      explanation: "$g(x) = f(x - 2)$ to przesunięcie wykresu $f$ o $2$ w prawo: wierzchołek z $(1, 8)$ przechodzi do $(3, 8)$.",
    }),
  ],
  [
    "10.2",
    open(
      "10.2",
      `${T10}\n\nWyznacz i zapisz zbiór wszystkich rozwiązań nierówności:\n\n$$f(x) \\le 0$$`,
      ["(-∞, -1] ∪ [3, +∞)"],
      ["Miejsca zerowe z wykresu: $-1$ i $3$, ramiona w dół: $x \\in (-\\infty, -1] \\cup [3, +\\infty)$."],
      { answerLabel: "x \\in", figure: F10 },
    ),
  ],
  [
    "10.3",
    open(
      "10.3",
      `${T10}\n\nWyznacz wzór funkcji kwadratowej $f$ w postaci kanonicznej. Zapisz obliczenia.\n\n(W aplikacji wpisz $a$, $p$ i $q$ z postaci $f(x) = a(x - p)^2 + q$, oddzielone średnikiem.)`,
      ["-2; 1; 8"],
      [
        "Wierzchołek z wykresu $W = (1, 8)$: $f(x) = a(x - 1)^2 + 8$ (albo postać iloczynowa $f(x) = a(x + 1)(x - 3)$).",
        "Równanie z jedną niewiadomą, np. $f(-1) = 0$: $0 = a(-1 - 1)^2 + 8$.",
        "$a = -2$, czyli $f(x) = -2(x - 1)^2 + 8$.",
      ],
      { answerLabel: "a;\\ p;\\ q =", figure: F10 },
    ),
  ],
  [
    "11",
    closed(
      "11",
      `Dana jest funkcja liniowa $f$ określona wzorem $f(x) = ax + b$, gdzie $a$ i $b$ są liczbami rzeczywistymi. Wykres funkcji $f$ przedstawiono w kartezjańskim układzie współrzędnych $(x, y)$ na rysunku.\n\n${FINISH}\n\nWspółczynniki $a$ i $b$ we wzorze funkcji $f$ spełniają warunki`,
      ["$a > 0$ i $b > 0$.", "$a > 0$ i $b < 0$.", "$a < 0$ i $b > 0$.", "$a < 0$ i $b < 0$."],
      "B",
      "Funkcja rośnie ($a > 0$), a wykres przecina oś $Oy$ poniżej zera ($b < 0$).",
      { figure: F11 },
    ),
  ],
  [
    "12",
    closed(
      "12",
      `Firma przeprowadziła badania rynkowe dotyczące wpływu zmiany ceny $P$ swojego produktu na liczbę $Q$ kupujących ten produkt. Z badań wynika, że każdorazowe zwiększenie ceny o $1$ jednostkę powoduje spadek liczby kupujących o $3$ jednostki. Ponadto przy cenie równej $5$ jednostek liczba kupujących jest równa $12$ jednostek.\n\n${FINISH}\n\nFunkcja, która opisuje zależność liczby kupujących ten produkt od jego ceny, ma wzór`,
      ["$Q = -0{,}9P^2 + 6{,}9$", "$Q = -3P + 27$", "$P = -0{,}9Q^2 + 6{,}9$", "$P = -3Q + 27$"],
      "B",
      "Zależność liniowa $Q = -3P + b$, a $12 = -15 + b$ daje $b = 27$.",
    ),
  ],
  [
    "13.1",
    choice("13.1", 1, {
      prompt: `${T13}\n\n${FINISH}\n\nWykres zależności masy $M$ leku $\\mathrm{L}$ w organizmie tego pacjenta od czasu $t$, liczonego od momentu przyjęcia przez pacjenta pierwszej dawki, przedstawiono na rysunku`,
      options: [
        { key: "A", figure: F13A },
        { key: "B", figure: F13B },
        { key: "C", figure: F13C },
        { key: "D", figure: F13D },
      ],
      blanks: [{ label: "Wykres", answer: ["A"] }],
      explanation:
        "Po $4$ dobach z dawki zostaje połowa ($50$ mg), nowa dawka dokłada $100$ mg: $150$ mg, po kolejnych $4$ dobach $75 + 100 = 175$ mg. Masa maleje wykładniczo (krzywa, nie odcinek) – rysunek A.",
    }),
  ],
  [
    "13.2",
    open(
      "13.2",
      `${T13}\n\nOblicz masę leku $\\mathrm{L}$ w organizmie tego pacjenta tuż przed przyjęciem jedenastej dawki tego leku. Wynik podaj w zaokrągleniu do $0{,}1$ mg. Zapisz obliczenia.`,
      ["99,9"],
      [
        "Z dawek przyjętych w chwilach $0, 4, \\ldots, 36$ dni po $40$ dniach zostaje: $100 \\cdot \\left(\\frac{1}{2}\\right)^{10}, \\ldots, 100 \\cdot \\left(\\frac{1}{2}\\right)^{1}$ mg (od $0{,}098$ mg do $50$ mg).",
        "Suma ciągu geometrycznego: $50 \\cdot \\frac{1 - \\left(\\frac{1}{2}\\right)^{10}}{1 - \\frac{1}{2}} = 100 \\cdot \\left(1 - \\frac{1}{1024}\\right)$.",
        "$\\approx 99{,}9$ mg.",
      ],
      { answerLabel: "M \\approx" },
    ),
  ],
  [
    "14",
    closed(
      "14",
      `Klient wpłacił do banku $20\\,000$ zł na lokatę dwuletnią. Po każdym rocznym okresie oszczędzania bank dolicza odsetki w wysokości $3\\%$ od kwoty bieżącego kapitału znajdującego się na lokacie.\n\n${FINISH}\n\nPo $2$ latach oszczędzania w tym banku kwota na lokacie (bez uwzględniania podatków) jest równa`,
      ["$20\\,000 \\cdot (1{,}12)^2$", "$20\\,000 \\cdot 2 \\cdot 1{,}03$", "$20\\,000 \\cdot 1{,}06$", "$20\\,000 \\cdot (1{,}03)^2$"],
      "D",
      "Co rok kapitał mnoży się przez $1{,}03$ – po dwóch latach $20\\,000 \\cdot 1{,}03^2$.",
    ),
  ],
  [
    "15",
    truefalse(
      "15",
      "Dany jest ciąg $(a_n)$ określony wzorem $a_n = -3n + 5$ dla każdej liczby naturalnej $n \\ge 1$.",
      "Liczby $2$, $(-1)$, $(-4)$ są trzema kolejnymi początkowymi wyrazami ciągu $(a_n)$.",
      "$(a_n)$ jest ciągiem arytmetycznym o różnicy równej $5$.",
      "B",
      "$a_1 = 2$, $a_2 = -1$, $a_3 = -4$ (P); różnica to $-3$, nie $5$ (F).",
    ),
  ],
  [
    "16",
    truefalse(
      "16",
      "Dany jest trójkąt $ABC$, w którym $|AB| = 6$, $|BC| = 5$, $|AC| = 10$.",
      "Cosinus kąta $ABC$ jest równy $(-0{,}65)$.",
      "Trójkąt $ABC$ jest rozwartokątny.",
      "A",
      "Twierdzenie cosinusów: $\\cos\\angle ABC = \\frac{36 + 25 - 100}{2 \\cdot 6 \\cdot 5} = -0{,}65$ (P); cosinus ujemny – kąt rozwarty (P).",
    ),
  ],
  [
    "17",
    closed(
      "17",
      `Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dany jest okrąg o środku $S = (2, -5)$ i promieniu $r = 3$.\n\n${FINISH}\n\nRównanie tego okręgu ma postać`,
      ["$(x - 2)^2 + (y + 5)^2 = 9$", "$(x + 2)^2 + (y - 5)^2 = 3$", "$(x - 2)^2 + (y + 5)^2 = 3$", "$(x + 2)^2 + (y - 3)^2 = 9$"],
      "A",
      "$(x - a)^2 + (y - b)^2 = r^2$ dla $a = 2$, $b = -5$, $r^2 = 9$.",
    ),
  ],
  [
    "18",
    open(
      "18",
      "Odcinki $AD$ i $BC$ przecinają się w punkcie $O$. W trójkątach $ABO$ i $ODC$ zachodzą związki: $|AO| = 5$, $|BO| = 3$, $|OC| = 10$, $|\\angle OAB| = |\\angle OCD|$ (zobacz rysunek).\n\nOblicz długość boku $OD$ trójkąta $ODC$. Zapisz obliczenia.",
      ["6"],
      ["Trójkąty $ABO$ i $CDO$ są podobne (kąty wierzchołkowe przy $O$ i $\\angle OAB = \\angle OCD$): $\\frac{|OD|}{|OB|} = \\frac{|OC|}{|OA|} = 2$, więc $|OD| = 6$."],
      { answerLabel: "|OD| =", figure: F18 },
    ),
  ],
  [
    "19",
    choice("19", 2, {
      prompt:
        "Na płaszczyźnie, w kartezjańskim układzie współrzędnych $(x, y)$, dana jest prosta $k$ o równaniu $y = -3x + 1$.\n\nDokończ zdania. Wybierz odpowiedź spośród A–D oraz odpowiedź spośród E–H.\n\n19.1. Jedną z prostych równoległych do prostej $k$ jest prosta o równaniu …\n\n19.2. Jedną z prostych prostopadłych do prostej $k$ jest prosta o równaniu …",
      options: [
        { key: "A", text: "$y = 3x + 2$" },
        { key: "B", text: "$y = -3x + 2$" },
        { key: "C", text: "$y = \\frac{1}{3}x + 1$" },
        { key: "D", text: "$y = -\\frac{1}{3}x + 1$" },
        { key: "E", text: "$y = \\frac{1}{3}x + 2$" },
        { key: "F", text: "$y = -\\frac{1}{3}x + 2$" },
        { key: "G", text: "$y = 3x + 1$" },
        { key: "H", text: "$y = -3x + 1$" },
      ],
      blanks: [
        { label: "19.1. Równoległa", answer: ["B"], keys: ["A", "B", "C", "D"] },
        { label: "19.2. Prostopadła", answer: ["E"], keys: ["E", "F", "G", "H"] },
      ],
      explanation: "Równoległa ma ten sam współczynnik kierunkowy $-3$ (B), prostopadła – współczynnik $\\frac{1}{3}$, bo $-3 \\cdot \\frac{1}{3} = -1$ (E).",
    }),
  ],
  [
    "20",
    closed(
      "20",
      `W kartezjańskim układzie współrzędnych $(x, y)$ dany jest kwadrat $ABCD$. Wierzchołki $A = (-2, 1)$ i $C = (4, 5)$ są końcami przekątnej tego kwadratu.\n\n${FINISH}\n\nDługość przekątnej kwadratu $ABCD$ jest równa`,
      ["$10$", "$2\\sqrt{13}$", "$2\\sqrt{10}$", "$8$"],
      "B",
      "$|AC| = \\sqrt{6^2 + 4^2} = \\sqrt{52} = 2\\sqrt{13}$.",
    ),
  ],
  [
    "21",
    closed(
      "21",
      `Odcinek $AB$ jest średnicą okręgu o środku w punkcie $O$ i promieniu $r = 8$ (zobacz rysunek). Cięciwa $AC$ ma długość $8\\sqrt{3}$.\n\n${FINISH}\n\nMiara kąta $BAC$ jest równa`,
      ["$30°$", "$45°$", "$15°$", "$60°$"],
      "A",
      "Kąt $ACB$ jest prosty (oparty na średnicy): $\\cos\\angle BAC = \\frac{8\\sqrt{3}}{16} = \\frac{\\sqrt{3}}{2}$, więc $30°$.",
      { figure: F21 },
    ),
  ],
  [
    "22",
    closed(
      "22",
      `Kąt $\\alpha$ jest ostry oraz $4\\operatorname{tg}\\alpha = 3\\sin^2\\alpha + 3\\cos^2\\alpha$.\n\n${FINISH}\n\nTangens kąta $\\alpha$ jest równy`,
      ["$\\frac{3}{4}$", "$\\frac{4}{3}$", "$\\frac{1}{4}$", "$4$"],
      "A",
      "Prawa strona to $3(\\sin^2\\alpha + \\cos^2\\alpha) = 3$, więc $\\operatorname{tg}\\alpha = \\frac{3}{4}$.",
    ),
  ],
  [
    "23",
    choice("23", 1, {
      prompt:
        "Dane są dwa trójkąty podobne $ABC$ i $KLM$ o polach równych – odpowiednio – $P$ oraz $2P$. Obwód trójkąta $ABC$ jest równy $x$.\n\nDokończ zdanie tak, aby było prawdziwe. Wybierz odpowiedź A albo B oraz jej uzasadnienie 1., 2. albo 3.\n\nObwód trójkąta $KLM$ jest równy …, ponieważ stosunek obwodów trójkątów podobnych jest równy …",
      options: [
        { key: "A", text: "$\\sqrt{2} \\cdot x$" },
        { key: "B", text: "$2x$" },
        { key: "1", text: "kwadratowi stosunku pól tych trójkątów." },
        { key: "2", text: "pierwiastkowi kwadratowemu ze stosunku pól tych trójkątów." },
        { key: "3", text: "stosunkowi pól tych trójkątów." },
      ],
      blanks: [
        { label: "Obwód trójkąta KLM jest równy", answer: ["A"], keys: ["A", "B"] },
        { label: "ponieważ stosunek obwodów jest równy", answer: ["2"], keys: ["1", "2", "3"] },
      ],
      allOrNothing: true,
      explanation: "Stosunek pól to kwadrat skali: $k^2 = 2$, więc $k = \\sqrt{2}$ – obwody (jak długości) zmieniają się $k$ razy.",
    }),
  ],
  [
    "24",
    closed(
      "24",
      `Punkty $A$ oraz $B$ leżą na okręgu o środku $O$. Proste $k$ i $l$ są styczne do tego okręgu w punktach – odpowiednio – $A$ i $B$. Te proste przecinają się w punkcie $S$ i tworzą kąt o mierze $76°$ (zobacz rysunek).\n\n${FINISH}\n\nMiara kąta $OBA$ jest równa`,
      ["$52°$", "$26°$", "$14°$", "$38°$"],
      "D",
      "W czworokącie $OASB$ kąty przy $A$ i $B$ są proste: $\\angle AOB = 180° - 76° = 104°$. Trójkąt $AOB$ jest równoramienny: $\\angle OBA = \\frac{180° - 104°}{2} = 38°$.",
      { figure: F24 },
    ),
  ],
  [
    "25",
    closed(
      "25",
      `Powierzchnię boczną graniastosłupa prawidłowego czworokątnego rozcięto wzdłuż krawędzi bocznej graniastosłupa i rozłożono na płaszczyźnie. Otrzymano w ten sposób prostokąt $ABCD$, w którym bok $BC$ odpowiada krawędzi rozcięcia (wysokości graniastosłupa). Przekątna $AC$ tego prostokąta ma długość $16$ i tworzy z bokiem $BC$ kąt o mierze $30°$ (zobacz rysunek).\n\n${FINISH}\n\nDługość krawędzi podstawy tego graniastosłupa jest równa`,
      ["$8$", "$8\\sqrt{3}$", "$2\\sqrt{3}$", "$2$"],
      "D",
      "$|AB| = 16 \\sin 30° = 8$ – to obwód podstawy (cztery krawędzie), więc krawędź ma długość $2$.",
      { figure: F25 },
    ),
  ],
  [
    "26",
    closed(
      "26",
      `Dany jest ostrosłup prawidłowy trójkątny $ABCS$ o podstawie $ABC$. Punkty $D$, $E$ i $F$ są środkami – odpowiednio – krawędzi bocznych $AS$, $BS$ i $CS$ (zobacz rysunek).\n\n${FINISH}\n\nStosunek objętości ostrosłupa $DEFS$ do objętości ostrosłupa $ABCS$ jest równy`,
      ["$3 : 4$", "$1 : 4$", "$1 : 8$", "$3 : 8$"],
      "C",
      "Ostrosłupy są podobne w skali $\\frac{1}{2}$ – objętości w stosunku $\\left(\\frac{1}{2}\\right)^3 = \\frac{1}{8}$.",
      { figure: F26 },
    ),
  ],
  [
    "27",
    choice("27", 1, {
      prompt:
        "Dany jest graniastosłup prawidłowy trójkątny $ABCDEF$ (zobacz rysunki).\n\nNa którym z rysunków prawidłowo narysowano, oznaczono i podpisano kąt $\\alpha$ pomiędzy ścianą boczną $ACFD$ i przekątną $AE$ ściany bocznej $ABED$ tego graniastosłupa? Wybierz właściwą odpowiedź spośród podanych.",
      options: (["A", "B", "C", "D"] as const).map((key) => ({
        key,
        text: { A: "$\\alpha = \\sphericalangle EAG$", B: "$\\alpha = \\sphericalangle EAD$", C: "$\\alpha = \\sphericalangle EAF$", D: "$\\alpha = \\sphericalangle EAC$" }[key],
        image: `/cke/2022-marzec-pokazowa/27-${key}.png`,
      })),
      blanks: [{ label: "Prawidłowy rysunek", answer: ["A"] }],
      explanation:
        "Kąt między prostą a płaszczyzną to kąt między prostą a jej rzutem na płaszczyznę. Rzutem punktu $E$ na ścianę $ACFD$ jest środek $G$ krawędzi $DF$ (wysokość trójkąta równobocznego $DEF$) – kąt $EAG$.",
    }),
  ],
  [
    "28",
    open(
      "28",
      "W pojemniku znajdują się losy loterii fantowej ponumerowane kolejnymi liczbami naturalnymi od $1000$ do $9999$. Każdy los, którego numer jest liczbą o sumie cyfr równej $3$, jest wygrywający. Uczestnicy loterii losują z pojemnika po jednym losie.\n\nOblicz prawdopodobieństwo zdarzenia polegającego na tym, że pierwszy los wyciągnięty z pojemnika był wygrywający. Zapisz obliczenia.",
      ["10/9000"],
      [
        "$|\\Omega| = 9999 - 999 = 9000$.",
        "Liczby o sumie cyfr $3$: $1002, 1011, 1020, 1101, 1110, 1200, 2001, 2010, 2100, 3000$ – $|A| = 10$.",
        "$P(A) = \\frac{10}{9000} = \\frac{1}{900}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Rozważamy wszystkie równoległoboki o obwodzie równym $200$ i kącie ostrym o mierze $30°$.\n\nPodaj wzór i dziedzinę funkcji opisującej zależność pola takiego równoległoboku od długości $x$ boku równoległoboku. Oblicz wymiary tego z rozważanych równoległoboków, który ma największe pole, i oblicz to największe pole. Zapisz obliczenia.\n\n(W aplikacji wpisz długości boków i największe pole, oddzielone średnikiem.)",
      ["50; 50; 1250"],
      [
        "Boki $x$ i $y$: $2x + 2y = 200$ (albo $P = x \\cdot y \\cdot \\sin 30°$).",
        "$P(x) = x(100 - x) \\cdot \\frac{1}{2}$.",
        "Dziedzina $x \\in (0, 100)$, wierzchołek paraboli $x = 50$.",
        "Boki $50$ i $50$, największe pole $P(50) = 1250$.",
      ],
      { answerLabel: "x;\\ y;\\ P =" },
    ),
  ],
  [
    "30.1",
    truefalse(
      "30.1",
      T30,
      "Mediana dziennego czasu korzystania przez ucznia z komputera jest równa $2{,}25$ godziny.",
      "Połowa z tej grupy uczniów korzysta dziennie z komputera przez mniej niż $2{,}5$ godziny.",
      "A",
      "Narastająco: $5, 26, 50, 76, \\ldots$ – $50.$ wartość to $2$, $51.$ to $2{,}5$: mediana $2{,}25$ (P); mniej niż $2{,}5$ h – dokładnie $50$ uczniów (P).",
      F30,
    ),
  ],
  [
    "30.2",
    closed(
      "30.2",
      `${T30}\n\n${FINISH}\n\nDominanta dziennego czasu korzystania przez ucznia z komputera jest równa`,
      ["$2{,}25$ godziny.", "$2{,}50$ godziny.", "$2{,}75$ godziny.", "$1{,}50$ godziny."],
      "B",
      "Najwięcej uczniów ($26$) korzysta z komputera $2{,}5$ godziny.",
      { figure: F30 },
    ),
  ],
];

export const CKE_2022_MARZEC_POKAZOWA: ExamSheet = {
  id: "cke-2022-marzec-pokazowa",
  kind: "cke",
  series: "pokazowa",
  year: 2022,
  session: "marzec",
  formula: "2023",
  title: "Arkusz pokazowy marzec 2022",
  subtitle: "Arkusz pokazowy CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Matematyka_PP/MMAP-P0-100-2203.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Matematyka_PP/MMAP-P0-100-200-300-400-660-700-Q00-2203-zasady.pdf",
  },
};

export const TOPICS_2022_MARZEC_POKAZOWA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "logarytmy", "3": "kombinatoryka", "4": "wzory-skroconego-mnozenia", "5": "uklady-rownan",
  "6": "rownania-wymierne", "7": "rownania-wymierne", "8": "wartosc-bezwzgledna", "9": "wzory-skroconego-mnozenia",
  "10.1": "przeksztalcenia-wykresow", "10.2": "nierownosci-kwadratowe", "10.3": "funkcja-kwadratowa", "11": "funkcja-liniowa",
  "12": "funkcja-liniowa", "13.1": "funkcja-wykladnicza-i-logarytmiczna", "13.2": "ciagi", "14": "ciagi", "15": "ciagi",
  "16": "twierdzenie-cosinusow", "17": "rownanie-okregu", "18": "trojkaty-i-czworokaty", "19": "punkty-i-proste",
  "20": "punkty-i-proste", "21": "okrag-i-kolo", "22": "trygonometria", "23": "trojkaty-i-czworokaty", "24": "okrag-i-kolo",
  "25": "geometria-przestrzenna", "26": "geometria-przestrzenna", "27": "geometria-przestrzenna", "28": "prawdopodobienstwo",
  "29": "optymalizacja", "30.1": "statystyka", "30.2": "statystyka",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2022_MARZEC_POKAZOWA: Record<string, CkeHelp> = {
  [id("1")]: h(["Sześć jednakowych składników to mnożenie przez $6$.", "$6 \\cdot 6^{100} = 6^{1} \\cdot 6^{100}$ – dodaj wykładniki."], "Przy dodawaniu potęg wykładników się nie mnoży ani nie dodaje: $6^{100} + 6^{100} \\ne 6^{200}$."),
  [id("2")]: h(["Różnica logarytmów o tej samej podstawie to logarytm ilorazu.", "$\\log_7 \\frac{98}{2} = \\log_7 49$."]),
  [id("3")]: h(["Policz możliwości dla każdej cyfry osobno.", "Cyfra setek nie może być ani $0$, ani $2$ – zostaje $8$ cyfr; pozostałe pozycje – $9$ cyfr."], "Cyfra setek nie może być zerem – nie $9 \\cdot 9 \\cdot 9$."),
  [id("4")]: h(["Rozwiń oba kwadraty ze wzoru $(a \\pm b)^2$.", "Albo różnica kwadratów: $(p - q)(p + q)$ dla $p = 3 + 4a$, $q = 3 - 4a$."]),
  [id("6")]: h(["Pierwiastek wielomianu: $W(-2) = 0$.", "Podstaw $x = -2$ i rozwiąż równanie z niewiadomą $k$."]),
  [id("7")]: h(["Ułamek jest zerem, gdy licznik jest zerem, a mianownik nie.", "Wyznacz dziedzinę: mianownik zeruje się dla $0$, $1{,}5$ i $-6$."], "$x = 1{,}5$ zeruje licznik, ale też mianownik – nie należy do dziedziny."),
  [id("10.2")]: h(["Odczytaj miejsca zerowe z wykresu.", "Gdzie wykres leży na osi $Ox$ lub pod nią?"]),
  [id("10.3")]: h(["Postać kanoniczna: $f(x) = a(x - p)^2 + q$, gdzie $(p, q)$ to wierzchołek.", "Wstaw miejsce zerowe $(-1, 0)$ i wyznacz $a$."]),
  [id("11")]: h(["Rosnąca czy malejąca? To mówi o znaku $a$.", "$b$ to rzędna punktu przecięcia z osią $Oy$."]),
  [id("12")]: h(["Stała zmiana o $3$ przy wzroście ceny o $1$ – zależność liniowa $Q = aP + b$.", "Spadek – $a = -3$; podstaw $P = 5$, $Q = 12$."], "Wzór ma opisywać $Q$ w zależności od $P$, nie odwrotnie."),
  [id("13.2")]: h(["Ile leku zostaje po $4k$ dobach z jednej dawki? $100 \\cdot \\left(\\frac{1}{2}\\right)^k$.", "Tuż przed $11.$ dawką sumujesz pozostałości z $10$ dawek – to ciąg geometryczny."]),
  [id("14")]: h(["Odsetki doliczane od bieżącego kapitału – procent składany.", "Po roku: $20\\,000 \\cdot 1{,}03$, po drugim roku – jeszcze raz razy $1{,}03$."], "Procent składany to nie $2 \\cdot 3\\% = 6\\%$."),
  [id("15")]: h(["Policz $a_1$, $a_2$, $a_3$ ze wzoru.", "Różnica ciągu to $a_{n+1} - a_n$."]),
  [id("16")]: h(["Twierdzenie cosinusów dla kąta przy $B$: naprzeciwko leży bok $AC$.", "$100 = 36 + 25 - 2 \\cdot 6 \\cdot 5 \\cos\\angle ABC$."]),
  [id("17")]: h(["Równanie okręgu: $(x - a)^2 + (y - b)^2 = r^2$.", "Po prawej stronie jest $r^2$, a nie $r$."], "Środek $(2, -5)$ daje $(y + 5)^2$, a po prawej stronie $9$, nie $3$."),
  [id("18")]: h(["Szukaj trójkątów podobnych – jakie kąty są równe?", "Kąty przy $O$ są wierzchołkowe; odpowiadające boki: $OA \\leftrightarrow OC$, $OB \\leftrightarrow OD$."]),
  [id("20")]: h(["Odległość punktów: $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$.", "$\\sqrt{6^2 + 4^2}$ – uprość pierwiastek."]),
  [id("21")]: h(["Kąt wpisany oparty na średnicy jest prosty – kąt $ACB$.", "W trójkącie $ABC$: $\\cos\\angle BAC = \\frac{|AC|}{|AB|}$."]),
  [id("22")]: h(["Wyłącz $3$ przed nawias po prawej stronie.", "$\\sin^2\\alpha + \\cos^2\\alpha = 1$."]),
  [id("24")]: h(["Promień w punkcie styczności jest prostopadły do stycznej.", "W czworokącie $OASB$ znasz trzy kąty – policz $\\angle AOB$, a potem kąty trójkąta równoramiennego $AOB$."]),
  [id("25")]: h(["Bok $AB$ prostokąta to obwód podstawy graniastosłupa.", "$|AB| = 16 \\sin 30°$ – i podziel przez $4$ krawędzie podstawy."], "$|AB|$ to nie krawędź podstawy, tylko suma czterech krawędzi."),
  [id("26")]: h(["Ostrosłup $DEFS$ jest podobny do $ABCS$ – w jakiej skali?", "Objętości brył podobnych są w stosunku $k^3$."], "Objętość nie maleje $2$ ani $4$ razy, lecz $k^3 = 8$ razy."),
  [id("28")]: h(["Ile jest liczb od $1000$ do $9999$?", "Wypisz liczby czterocyfrowe o sumie cyfr $3$ – pierwsza cyfra to $1$, $2$ albo $3$."]),
  [id("29")]: h(["Boki $x$ i $100 - x$, pole $P = x(100 - x)\\sin 30°$.", "Funkcja kwadratowa o ramionach w dół – największa wartość w wierzchołku."]),
  [id("30.1")]: h(["Policz liczebności narastająco – mediana to średnia $50.$ i $51.$ wartości.", "Ilu uczniów korzysta krócej niż $2{,}5$ h? Dodaj słupki $1$–$2$."]),
  [id("30.2")]: h(["Dominanta to wartość, która występuje najczęściej.", "Znajdź najwyższy słupek."]),
};
