import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Próbny egzamin maturalny CKE z matematyki, poziom podstawowy, kwiecień 2020 – FORMUŁA 2015, arkusz MMA-P1_1P
// (34 zadania, 50 pkt, 170 min). Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (kwiecień 2020).
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zad. 6 (wybór rysunku osi liczbowej) –
// zadanie „wybór” z rysunkami; zadania otwarte – schemat CKE jako kolejne kroki po 1 pkt; zad. 33 – do sprawdzenia
// wpisuje się trzy liczby (x_A, y_B, |AB|) oddzielone średnikiem.

const LABEL = "CKE · próbna matura kwiecień 2020";
const id = (n: string) => `cke-2020-kwiecien-probna-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string, figure?: Plot): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "sredni",
    points: 1,
    question: { id: id(n), label: LABEL, prompt, options: { A: options[0], B: options[1], C: options[2], D: options[3] }, correct, explanation, ...(figure ? { figure } : {}) },
  };
}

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
const curve = (fn: (x: number) => number, from: number, to: number, step = 0.05): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, fn(x)];
  });

// ── Rysunki ──

/**
 * 6: oś liczbowa z dwoma zaznaczonymi liczbami (pełne kropki) i „klamrą” nad zbiorem: między nimi (inside) albo na
 * zewnątrz – jak w arkuszu. Liczby na osi w równych odstępach, bez skali.
 */
function numberLine(left: string, right: string, inside: boolean): Plot {
  const [a, b] = [2, 4.2];
  const top = 0.45;
  const brackets: Point[][] = inside
    ? [
        [
          [a, 0],
          [a, top],
          [b, top],
          [b, 0],
        ],
      ]
    : [
        [
          [0, top],
          [a, top],
          [a, 0],
        ],
        [
          [b, 0],
          [b, top],
          [6, top],
        ],
      ];
  return {
    axes: false,
    x: [-0.2, 6.9],
    y: [-0.75, 0.7],
    lines: [
      [
        [0, 0],
        [6.6, 0],
      ],
      [
        [6.4, 0.1],
        [6.6, 0],
        [6.4, -0.1],
      ],
      ...brackets,
    ],
    dots: [{ at: [a, 0] }, { at: [b, 0] }],
    labels: [label([a, -0.5], left), label([b, -0.5], right), label([6.6, -0.5], "x")],
  };
}

// 10: f(x) = x² + bx + c – wierzchołek po prawej stronie osi Oy, f(0) > 0 (np. (x − 1)(x − 3))
const F10: Plot = {
  x: [-1.2, 5.5],
  y: [-1.8, 4.8],
  lines: [curve((x) => (x - 1) * (x - 3), -0.65, 4.65)],
};

// 14: okrąg o środku O; A u góry, B po prawej, C na dole; |∠BOC| = 40°, |∠ABC| = 121° (|∠AOB| = 78°)
const [A14, B14, C14] = [onCircle(78 - 10), onCircle(-10), onCircle(-50)];
const F14: Plot = {
  axes: false,
  x: [-1.3, 1.4],
  y: [-1.25, 1.25],
  lines: [arc(0, 360, 1, [0, 0], 72), [A14, [0, 0], C14], [A14, B14, C14]],
  guides: [[[0, 0], B14]],
  dots: [{ at: [0, 0] }, { at: A14 }, { at: B14 }, { at: C14 }],
  labels: [label([A14[0], A14[1] + 0.13], "A"), label([B14[0] + 0.1, B14[1] - 0.05], "B", "start"), label([C14[0] + 0.05, C14[1] - 0.17], "C"), label([-0.1, 0.03], "O", "end")],
};

// 15: trójkąt ABC, DE ∥ AB, |AE| = |DE| = 4, |AB| = 6 (wtedy |CE| = 8, |AC| = 12)
const s15 = 0.35;
const [A15, B15]: Point[] = [
  [0, 0],
  [6 * s15, 0],
];
const C15: Point = [3 * s15 - 0.6 * s15, Math.sqrt(144 - 2.4 ** 2) * s15];
const lerp = (p: Point, q: Point, t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const [E15, D15] = [lerp(A15, C15, 1 / 3), lerp(B15, C15, 1 / 3)];
const F15: Plot = {
  axes: false,
  x: [-0.6, 2.7],
  y: [-0.5, 4.5],
  lines: [[A15, B15, C15, A15], [E15, D15]],
  labels: [
    label([A15[0] - 0.12, -0.05], "A", "end"),
    label([B15[0] + 0.12, -0.05], "B", "start"),
    label([C15[0], C15[1] + 0.12], "C"),
    label([E15[0] - 0.12, E15[1] + 0.05], "E", "end"),
    label([D15[0] + 0.12, D15[1] + 0.05], "D", "start"),
    label([(E15[0] + D15[0]) / 2, E15[1] - 0.3], "4"),
    label([(A15[0] + E15[0]) / 2 - 0.15, E15[1] / 2], "4", "end"),
    label([1.05, -0.35], "6"),
  ],
};

// 18: ostrosłup prawidłowy czworokątny ABCDS, O – środek podstawy
const P18 = { A: [0, 0] as Point, B: [1.9, 0] as Point, C: [2.85, 0.65] as Point, D: [0.95, 0.65] as Point };
const O18: Point = [(P18.A[0] + P18.C[0]) / 2, (P18.A[1] + P18.C[1]) / 2];
const S18: Point = [O18[0], 2.4];
const F18: Plot = {
  axes: false,
  x: [-0.4, 3.3],
  y: [-0.4, 2.7],
  lines: [
    [P18.A, P18.B, P18.C],
    [P18.A, S18, P18.B],
    [S18, P18.C],
    [P18.A, O18],
  ],
  guides: [[P18.A, P18.D, P18.C], [S18, P18.D], [S18, O18]],
  dots: [{ at: O18 }],
  labels: [
    label([-0.08, -0.18], "A", "end"),
    label([P18.B[0], -0.25], "B"),
    label([P18.C[0] + 0.1, P18.C[1]], "C", "start"),
    label([P18.D[0] - 0.05, P18.D[1] + 0.1], "D", "end"),
    label([S18[0], S18[1] + 0.15], "S"),
    label([O18[0] + 0.12, O18[1] - 0.12], "O", "start"),
  ],
};

// 21: prosta l: y = (√3/3)x − √3, kąt 30° z osią Ox
const s3 = Math.sqrt(3);
const F21: Plot = {
  x: [-3, 6],
  y: [-3.2, 2.4],
  lines: [
    [
      [-2.5, (s3 / 3) * -2.5 - s3],
      [5.5, (s3 / 3) * 5.5 - s3],
    ],
    arc(0, 30, 1.1, [3, 0], 12),
  ],
  labels: [label([5.4, 1.75], "l"), label([0.15, -s3 - 0.35], "−√3", "start")],
};

// 33: C = (0, 0), D = (3, 4), A = (25/3, 0), B = (0, 25/4)
const F33: Plot = {
  x: [-1.2, 10],
  y: [-1.2, 7.5],
  lines: [
    [
      [-0.9, -1.2],
      [5.4, 7.2],
    ],
    [
      [-1, 7],
      [10, -1.25],
    ],
  ],
  dots: [{ at: [0, 0] }, { at: [3, 4] }, { at: [25 / 3, 0] }, { at: [0, 25 / 4] }],
  labels: [label([3.3, 4.1], "D = (3, 4)", "start"), label([0.2, 6.45], "B", "start"), label([25 / 3, 0.3], "A"), label([0.2, 0.25], "C", "start")],
};

// 34: graniastosłup prosty, podstawa ABC z kątem prostym przy C, S – środek AB
const P34 = { A: [0, 0] as Point, B: [2.72, 0] as Point, C: [1.82, 0.93] as Point };
const H34 = 3.18;
const up = (p: Point): Point => [p[0], p[1] + H34];
const S34: Point = [1.36, 0];
const F34: Plot = {
  axes: false,
  x: [-0.4, 3.1],
  y: [-0.45, 4.5],
  lines: [[P34.A, P34.B, up(P34.B), up(P34.A), P34.A], [up(P34.A), up(P34.C), up(P34.B)]],
  guides: [[P34.A, P34.C, P34.B], [P34.C, up(P34.C)], [P34.C, S34]],
  labels: [
    label([-0.1, -0.12], "A", "end"),
    label([2.82, -0.12], "B", "start"),
    label([1.95, 1.0], "C", "start"),
    label([-0.1, H34], "D", "end"),
    label([2.82, H34], "E", "start"),
    label([1.82, H34 + 1.1], "F"),
    label([1.3, -0.3], "S"),
  ],
};

const TASKS: [string, ExamTask][] = [
  ["1", closed("1", "Niech $a = -2$, $b = 3$. Wartość wyrażenia $a^b - b^a$ jest równa", ["$\\frac{73}{9}$", "$\\frac{71}{9}$", "$-\\frac{73}{9}$", "$-\\frac{71}{9}$"], "C", "$(-2)^3 - 3^{-2} = -8 - \\frac{1}{9} = -\\frac{73}{9}$.")],
  ["2", closed("2", "Liczba $9^9 \\cdot 81^2$ jest równa", ["$81^4$", "$81$", "$9^{13}$", "$9^{36}$"], "C", "$81^2 = 9^4$, więc $9^9 \\cdot 9^4 = 9^{13}$.")],
  ["3", closed("3", "Wartość wyrażenia $\\log_4 8 + 5\\log_4 2$ jest równa", ["$2$", "$4$", "$2 + \\log_4 5$", "$1 + \\log_4 10$"], "B", "$\\log_4 8 + \\log_4 32 = \\log_4 256 = 4$.")],
  [
    "4",
    closed(
      "4",
      "Dane są dwa koła. Promień pierwszego koła jest większy od promienia drugiego koła o $30\\%$. Wynika stąd, że pole pierwszego koła jest większe od pola drugiego koła",
      ["o mniej niż $50\\%$, ale więcej niż $40\\%$.", "o mniej niż $60\\%$, ale więcej niż $50\\%$.", "dokładnie o $60\\%$.", "o więcej niż $60\\%$."],
      "D",
      "Pole rośnie $1{,}3^2 = 1{,}69$ razy, czyli o $69\\%$.",
    ),
  ],
  ["5", closed("5", "Liczba $\\left(2\\sqrt{7} - 5\\right)^2 \\cdot \\left(2\\sqrt{7} + 5\\right)^2$ jest równa", ["$9$", "$3$", "$2809$", "$28 - 20\\sqrt{7}$"], "A", "$\\left[(2\\sqrt{7} - 5)(2\\sqrt{7} + 5)\\right]^2 = (28 - 25)^2 = 9$.")],
  [
    "6",
    choice("6", 1, {
      prompt: "Wskaż rysunek, na którym jest przedstawiony zbiór wszystkich liczb $x$ spełniających warunek: $11 \\le 2x - 7 \\le 15$.",
      options: [
        { key: "A", figure: numberLine("−11", "−9", false) },
        { key: "B", figure: numberLine("9", "11", false) },
        { key: "C", figure: numberLine("−11", "−9", true) },
        { key: "D", figure: numberLine("9", "11", true) },
      ],
      blanks: [{ label: "Prawidłowy rysunek", answer: ["D"] }],
      explanation: "$18 \\le 2x \\le 22$, czyli $9 \\le x \\le 11$ – odcinek między $9$ i $11$ z końcami.",
    }),
  ],
  [
    "7",
    closed(
      "7",
      "Rozważmy treść następującego zadania:\n\n*Obwód prostokąta o bokach długości $a$ i $b$ jest równy $60$. Jeden z boków tego prostokąta jest o $10$ dłuższy od drugiego. Oblicz długości boków tego prostokąta.*\n\nKtóry układ równań opisuje zależności między długościami boków tego prostokąta?",
      [
        "$\\begin{cases} 2(a + b) = 60 \\\\ a + 10 = b \\end{cases}$",
        "$\\begin{cases} 2a + b = 60 \\\\ 10b = a \\end{cases}$",
        "$\\begin{cases} 2ab = 60 \\\\ a - b = 10 \\end{cases}$",
        "$\\begin{cases} 2(a + b) = 60 \\\\ 10a = b \\end{cases}$",
      ],
      "A",
      "Obwód $2(a + b) = 60$, a „o $10$ dłuższy” to różnica $10$, nie iloraz.",
    ),
  ],
  [
    "8",
    closed(
      "8",
      "Rozwiązaniem równania $\\frac{x + 1}{x + 2} = 3$, gdzie $x \\ne -2$, jest liczba należąca do przedziału",
      ["$(-2, 1)$", "$\\langle 1, +\\infty)$", "$(-\\infty, -5)$", "$\\langle -5, -2)$"],
      "D",
      "$x + 1 = 3x + 6$, $x = -\\frac{5}{2} \\in \\langle -5, -2)$.",
    ),
  ],
  [
    "9",
    closed(
      "9",
      "Linę o długości $100$ metrów rozcięto na trzy części, których długości pozostają w stosunku $3 : 4 : 5$. Stąd wynika, że najdłuższa z tych części ma długość",
      ["$41\\frac{2}{3}$ metra.", "$33\\frac{1}{3}$ metra.", "$60$ metrów.", "$25$ metrów."],
      "A",
      "$\\frac{5}{12} \\cdot 100 = 41\\frac{2}{3}$ m.",
    ),
  ],
  [
    "10",
    closed(
      "10",
      "Na rysunku przedstawiono fragment wykresu funkcji kwadratowej $f$ określonej wzorem $f(x) = x^2 + bx + c$.\n\nWspółczynniki $b$ i $c$ – we wzorze funkcji $f$ – spełniają warunki:",
      ["$b < 0$ i $c > 0$", "$b < 0$ i $c < 0$", "$b > 0$ i $c > 0$", "$b > 0$ i $c < 0$"],
      "A",
      "Wykres przecina oś $Oy$ powyżej zera: $c = f(0) > 0$. Wierzchołek ma dodatnią pierwszą współrzędną: $-\\frac{b}{2} > 0$, czyli $b < 0$.",
      F10,
    ),
  ],
  ["11", closed("11", "Dany jest ciąg arytmetyczny $(a_n)$, określony dla $n \\ge 1$, w którym są dane: $a_1 = 2$ i $a_2 = 9$. Wtedy $a_n = 79$ dla", ["$n = 10$", "$n = 11$", "$n = 12$", "$n = 13$"], "C", "$r = 7$, $2 + 7(n - 1) = 79$, $n = 12$.")],
  ["12", closed("12", "Dany jest trzywyrazowy ciąg geometryczny o wyrazach dodatnich: $(81, 3x, 4)$. Stąd wynika, że", ["$x = 18$", "$x = 6$", "$x = \\frac{85}{6}$", "$x = \\frac{6}{85}$"], "B", "$(3x)^2 = 81 \\cdot 4 = 324$, $3x = 18$, $x = 6$.")],
  ["13", closed("13", "Kąt $\\alpha$ jest ostry i spełniona jest równość $\\sin\\alpha = \\frac{2\\sqrt{6}}{7}$. Stąd wynika, że", ["$\\cos\\alpha = \\frac{24}{49}$", "$\\cos\\alpha = \\frac{5}{7}$", "$\\cos\\alpha = \\frac{25}{49}$", "$\\cos\\alpha = \\frac{5\\sqrt{6}}{7}$"], "B", "$\\cos^2\\alpha = 1 - \\frac{24}{49} = \\frac{25}{49}$, więc $\\cos\\alpha = \\frac{5}{7}$.")],
  [
    "14",
    closed(
      "14",
      "Na okręgu o środku w punkcie $O$ leżą punkty $A$, $B$ i $C$ (zobacz rysunek). Kąt $ABC$ ma miarę $121°$, a kąt $BOC$ ma miarę $40°$.\n\nKąt $AOB$ ma miarę",
      ["$59°$", "$50°$", "$81°$", "$78°$"],
      "D",
      "Trójkąt $BOC$ jest równoramienny: $|\\angle OBC| = 70°$, więc $|\\angle OBA| = 121° - 70° = 51°$. W trójkącie równoramiennym $AOB$: $|\\angle AOB| = 180° - 2 \\cdot 51° = 78°$.",
      F14,
    ),
  ],
  [
    "15",
    closed(
      "15",
      "W trójkącie $ABC$ punkt $D$ leży na boku $BC$, a punkt $E$ leży na boku $AC$. Odcinek $DE$ jest równoległy do boku $AB$, a ponadto $|AE| = |DE| = 4$, $|AB| = 6$ (zobacz rysunek).\n\nOdcinek $CE$ ma długość",
      ["$\\frac{16}{3}$", "$\\frac{8}{3}$", "$8$", "$6$"],
      "C",
      "Trójkąty $CED$ i $CAB$ są podobne: $\\frac{|CE|}{|CE| + 4} = \\frac{4}{6}$, więc $|CE| = 8$.",
      F15,
    ),
  ],
  ["16", closed("16", "Dany jest trójkąt równoboczny, którego pole powierzchni jest równe $6\\sqrt{3}$. Bok tego trójkąta ma długość", ["$3\\sqrt{2}$", "$2\\sqrt{3}$", "$2\\sqrt{6}$", "$6\\sqrt{2}$"], "C", "$\\frac{a^2\\sqrt{3}}{4} = 6\\sqrt{3}$, $a^2 = 24$, $a = 2\\sqrt{6}$.")],
  ["17", closed("17", "Punkty $B = (-2, 4)$ i $C = (5, 1)$ są sąsiednimi wierzchołkami kwadratu $ABCD$. Pole tego kwadratu jest równe", ["$29$", "$40$", "$58$", "$74$"], "C", "$|BC|^2 = 7^2 + 3^2 = 58$.")],
  [
    "18",
    closed(
      "18",
      "Na rysunku przedstawiono ostrosłup prawidłowy czworokątny $ABCDS$ o podstawie $ABCD$.\n\nKąt nachylenia krawędzi bocznej $SA$ ostrosłupa do płaszczyzny podstawy $ABCD$ to",
      ["$SAO$", "$SAB$", "$SOA$", "$ASB$"],
      "A",
      "$O$ jest rzutem $S$ na podstawę, więc rzutem krawędzi $SA$ jest $OA$ – kąt $SAO$.",
      F18,
    ),
  ],
  ["19", closed("19", "Graniastosłup ma $14$ wierzchołków. Liczba wszystkich krawędzi tego graniastosłupa jest równa", ["$14$", "$21$", "$28$", "$26$"], "B", "Podstawa ma $7$ wierzchołków: krawędzi $3 \\cdot 7 = 21$.")],
  ["20", closed("20", "Prosta $k$ przechodzi przez punkt $A = (4, -4)$ i jest prostopadła do osi $Ox$. Prosta $k$ ma równanie", ["$x - 4 = 0$", "$x - y = 0$", "$y + 4 = 0$", "$x + y = 0$"], "A", "Prosta prostopadła do osi $Ox$ jest pionowa: $x = 4$.")],
  [
    "21",
    closed(
      "21",
      "Prosta $l$ jest nachylona do osi $Ox$ pod kątem $30°$ i przecina oś $Oy$ w punkcie $\\left(0, -\\sqrt{3}\\right)$ (zobacz rysunek).\n\nProsta $l$ ma równanie",
      ["$y = \\frac{\\sqrt{3}}{3}x - \\sqrt{3}$", "$y = \\frac{\\sqrt{3}}{3}x + \\sqrt{3}$", "$y = \\frac{1}{2}x - \\sqrt{3}$", "$y = \\frac{1}{2}x + \\sqrt{3}$"],
      "A",
      "$a = \\operatorname{tg} 30° = \\frac{\\sqrt{3}}{3}$, $b = -\\sqrt{3}$.",
      F21,
    ),
  ],
  ["22", closed("22", "Dany jest stożek o wysokości $6$ i tworzącej $3\\sqrt{5}$. Objętość tego stożka jest równa", ["$36\\pi$", "$18\\pi$", "$108\\pi$", "$54\\pi$"], "B", "$r^2 = 45 - 36 = 9$, $V = \\frac{1}{3}\\pi \\cdot 9 \\cdot 6 = 18\\pi$.")],
  ["23", closed("23", "Średnia arytmetyczna zestawu ośmiu danych: $x, 2, 4, 6, 8, 10, 12, 14$ jest równa $9$. Wtedy mediana tego zestawu danych jest równa", ["$8$", "$9$", "$10$", "$16$"], "B", "$x + 56 = 72$, $x = 16$; dane uporządkowane $2, 4, \\ldots, 14, 16$ – mediana $\\frac{8 + 10}{2} = 9$.")],
  ["24", closed("24", "Ile jest wszystkich czterocyfrowych liczb naturalnych mniejszych niż $2017$?", ["$2016$", "$2017$", "$1016$", "$1017$"], "D", "Liczby od $1000$ do $2016$: $2016 - 1000 + 1 = 1017$.")],
  [
    "25",
    closed(
      "25",
      "Z pudełka, w którym jest tylko $6$ kul białych i $n$ kul czarnych, losujemy jedną kulę. Prawdopodobieństwo wylosowania kuli białej jest równe $\\frac{1}{3}$. Liczba kul czarnych jest równa",
      ["$n = 9$", "$n = 2$", "$n = 18$", "$n = 12$"],
      "D",
      "$\\frac{6}{6 + n} = \\frac{1}{3}$, więc $n = 12$.",
    ),
  ],
  [
    "26",
    open("26", "Rozwiąż nierówność $2x^2 + x - 6 \\le 0$.", ["[-2, 3/2]"], ["Pierwiastki trójmianu: $x_1 = -2$, $x_2 = \\frac{3}{2}$.", "Zbiór rozwiązań: $x \\in \\left\\langle -2, \\frac{3}{2}\\right\\rangle$."], { answerLabel: "x \\in" }),
  ],
  [
    "27",
    open(
      "27",
      "Rozwiąż równanie $\\left(x^2 - 6\\right)(3x + 2) = 0$.",
      ["-√6; √6; -2/3"],
      ["Rozwiązania jednego z równań: $x^2 - 6 = 0$ ($x = -\\sqrt{6}$ lub $x = \\sqrt{6}$) albo $3x + 2 = 0$ ($x = -\\frac{2}{3}$).", "Wszystkie rozwiązania: $x = -\\sqrt{6}$, $x = \\sqrt{6}$, $x = -\\frac{2}{3}$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Wykaż, że dla dowolnej dodatniej liczby rzeczywistej $x$ prawdziwa jest nierówność\n\n$$4x + \\frac{1}{x} \\ge 4$$",
      [],
      ["Mnożymy obie strony przez $x > 0$ i przekształcamy do postaci $4x^2 - 4x + 1 \\ge 0$, czyli $(2x - 1)^2 \\ge 0$.", "Kwadrat liczby rzeczywistej jest nieujemny, więc nierówność jest prawdziwa dla każdego $x > 0$."],
      { format: "proof" },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Dany jest trójkąt prostokątny $ABC$, w którym $|\\angle ACB| = 90°$ i $|\\angle ABC| = 60°$. Niech $D$ oznacza punkt wspólny wysokości poprowadzonej z wierzchołka $C$ kąta prostego i przeciwprostokątnej $AB$ tego trójkąta. Wykaż, że $|AD| : |DB| = 3 : 1$.",
      [],
      [
        "W trójkącie $ABC$ z kątem $30°$ przy $A$: $|BC| = \\frac{1}{2}|AB|$; w trójkącie $BCD$ z kątem $30°$ przy $C$: $|DB| = \\frac{1}{2}|BC|$.",
        "Stąd $|DB| = \\frac{1}{4}|AB|$, $|AD| = \\frac{3}{4}|AB|$, czyli $|AD| : |DB| = 3 : 1$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Ze zbioru liczb $\\{1, 2, 4, 5, 10\\}$ losujemy dwa razy po jednej liczbie ze zwracaniem. Oblicz prawdopodobieństwo zdarzenia $A$ polegającego na tym, że iloraz pierwszej wylosowanej liczby przez drugą wylosowaną liczbę jest liczbą całkowitą.",
      ["12/25"],
      ["$|\\Omega| = 25$ i zdarzenia sprzyjające: $(1,1), (2,1), (4,1), (5,1), (10,1), (2,2), (4,2), (10,2), (4,4), (5,5), (10,5), (10,10)$ – $|A| = 12$.", "$P(A) = \\frac{12}{25}$."],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Dany jest ciąg arytmetyczny $(a_n)$, określony dla $n \\ge 1$, w którym spełniona jest równość $a_{21} + a_{24} + a_{27} + a_{30} = 100$. Oblicz sumę $a_{25} + a_{26}$.",
      ["50"],
      ["Zapis wyrazów przez $a_1$ i $r$: $4a_1 + 98r = 100$, czyli $2a_1 + 49r = 50$.", "$a_{25} + a_{26} = 2a_1 + 49r = 50$."],
      { answerLabel: "a_{25} + a_{26} =" },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Funkcja kwadratowa $f$ określona wzorem $f(x) = ax^2 + bx + c$ ma dwa miejsca zerowe: $x_1 = -2$ i $x_2 = 6$. Wykres funkcji $f$ przechodzi przez punkt $A = (1, -5)$. Oblicz najmniejszą wartość funkcji $f$.",
      ["-16/3"],
      [
        "Postać iloczynowa $f(x) = a(x + 2)(x - 6)$ albo pierwsza współrzędna wierzchołka $p = 2$.",
        "Z warunku $f(1) = -5$: $a \\cdot 3 \\cdot (-5) = -5$, $a = \\frac{1}{3}$.",
        "$f(x) = \\frac{1}{3}x^2 - \\frac{4}{3}x - 4$ (albo $p = 2$ i $a > 0$ – minimum w wierzchołku).",
        "Najmniejsza wartość: $f(2) = \\frac{1}{3} \\cdot 4 \\cdot (-4) = -\\frac{16}{3}$.",
      ],
      { answerLabel: "f_{\\min} =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Punkt $C = (0, 0)$ jest wierzchołkiem trójkąta prostokątnego $ABC$, którego wierzchołek $A$ leży na osi $Ox$, a wierzchołek $B$ na osi $Oy$ układu współrzędnych. Prosta zawierająca wysokość tego trójkąta opuszczoną z wierzchołka $C$ przecina przeciwprostokątną $AB$ w punkcie $D = (3, 4)$.\n\nOblicz współrzędne wierzchołków $A$ i $B$ tego trójkąta oraz długość przeciwprostokątnej $AB$.\n\n(W aplikacji wpisz pierwszą współrzędną $A$, drugą współrzędną $B$ i długość $AB$, oddzielone średnikiem.)",
      ["25/3; 25/4; 125/12"],
      [
        "Współczynnik kierunkowy prostej $CD$: $a_{CD} = \\frac{4}{3}$.",
        "Prosta $AB$ jest prostopadła do $CD$ i przechodzi przez $D$: $y = -\\frac{3}{4}(x - 3) + 4$.",
        "$A = \\left(\\frac{25}{3}, 0\\right)$, $B = \\left(0, \\frac{25}{4}\\right)$.",
        "$|AB| = \\sqrt{\\left(\\frac{25}{3}\\right)^2 + \\left(\\frac{25}{4}\\right)^2} = \\frac{125}{12}$.",
      ],
      { answerLabel: "x_A;\\ y_B;\\ |AB| =", figure: F33 },
    ),
  ],
  [
    "34",
    open(
      "34",
      "Podstawą graniastosłupa prostego $ABCDEF$ jest trójkąt prostokątny $ABC$, w którym $|\\angle ACB| = 90°$ (zobacz rysunek). Stosunek długości przyprostokątnej $AC$ tego trójkąta do długości przyprostokątnej $BC$ jest równy $4 : 3$. Punkt $S$ jest środkiem okręgu opisanego na trójkącie $ABC$, a długość odcinka $SC$ jest równa $5$. Pole ściany bocznej $BEFC$ graniastosłupa jest równe $48$. Oblicz objętość tego graniastosłupa.",
      ["192"],
      [
        "Przeciwprostokątna $|AB| = 2|SC| = 10$ albo zależność $|AC| = 4x$, $|BC| = 3x$.",
        "Równanie $(4x)^2 + (3x)^2 = 10^2$.",
        "$|AC| = 8$, $|BC| = 6$.",
        "Wysokość graniastosłupa: $6H = 48$, $H = 8$.",
        "$V = \\frac{1}{2} \\cdot 8 \\cdot 6 \\cdot 8 = 192$.",
      ],
      { answerLabel: "V =", figure: F34 },
    ),
  ],
];

export const CKE_2020_KWIECIEN_PROBNA: ExamSheet = {
  id: "cke-2020-kwiecien-probna",
  kind: "cke",
  series: "probna",
  year: 2020,
  session: "kwiecień",
  formula: "2015",
  title: "Próbna matura kwiecień 2020",
  subtitle: "Próbny egzamin CKE · poziom podstawowy · formuła 2015",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MMA-P1_1P.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MMA-P1_1P-zasady.pdf",
  },
};

export const TOPICS_2020_KWIECIEN_PROBNA: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "potegi-i-pierwiastki", "3": "logarytmy", "4": "potegi-i-pierwiastki",
  "5": "wzory-skroconego-mnozenia", "6": "nierownosci-liniowe", "7": "uklady-rownan", "8": "rownania-wymierne",
  "9": "potegi-i-pierwiastki", "10": "funkcja-kwadratowa", "11": "ciagi", "12": "ciagi", "13": "trygonometria",
  "14": "okrag-i-kolo", "15": "trojkaty-i-czworokaty", "16": "trojkaty-i-czworokaty", "17": "punkty-i-proste",
  "18": "geometria-przestrzenna", "19": "geometria-przestrzenna", "20": "punkty-i-proste", "21": "funkcja-liniowa",
  "22": "geometria-przestrzenna", "23": "statystyka", "24": "kombinatoryka", "25": "prawdopodobienstwo",
  "26": "nierownosci-kwadratowe", "27": "rownania-wymierne", "28": "nierownosci-liniowe", "29": "trojkaty-i-czworokaty",
  "30": "prawdopodobienstwo", "31": "ciagi", "32": "funkcja-kwadratowa", "33": "punkty-i-proste", "34": "geometria-przestrzenna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2020_KWIECIEN_PROBNA: Record<string, CkeHelp> = {
  [id("1")]: h(["Podstaw $a = -2$, $b = 3$: $(-2)^3 - 3^{-2}$.", "$3^{-2} = \\frac{1}{9}$."], "Potęga o wykładniku ujemnym to odwrotność, nie liczba ujemna."),
  [id("2")]: h(["Zapisz $81$ jako potęgę $9$.", "Przy mnożeniu potęg o tej samej podstawie wykładniki się dodaje."]),
  [id("3")]: h(["$5\\log_4 2 = \\log_4 2^5$.", "Suma logarytmów to logarytm iloczynu: $\\log_4 (8 \\cdot 32)$."]),
  [id("4")]: h(["Promień pierwszego koła to $1{,}3r$.", "Pole zależy od kwadratu promienia: $(1{,}3)^2 = ?$"], "Pole nie rośnie o te same $30\\%$ co promień."),
  [id("5")]: h(["$p^2 \\cdot q^2 = (pq)^2$.", "$(2\\sqrt{7} - 5)(2\\sqrt{7} + 5)$ to różnica kwadratów."]),
  [id("7")]: h(["Obwód prostokąta: $2(a + b)$.", "„O $10$ dłuższy” – dodaj $10$, nie mnóż."]),
  [id("8")]: h(["Pomnóż obie strony przez $x + 2$.", "Sprawdź, do którego przedziału należy wynik."]),
  [id("9")]: h(["Podziel $100$ na $3 + 4 + 5 = 12$ równych części.", "Najdłuższa część to $5$ takich części."]),
  [id("10")]: h(["$c = f(0)$ – gdzie wykres przecina oś $Oy$?", "Pierwsza współrzędna wierzchołka to $-\\frac{b}{2}$ – jaki ma znak na rysunku?"]),
  [id("11")]: h(["Różnica ciągu $r = a_2 - a_1$.", "$a_n = a_1 + (n - 1)r$ – rozwiąż równanie z $n$."]),
  [id("12")]: h(["W ciągu geometrycznym kwadrat środkowego wyrazu to iloczyn skrajnych.", "Wyrazy są dodatnie – wybierz dodatnie rozwiązanie."]),
  [id("13")]: h(["$\\sin^2\\alpha + \\cos^2\\alpha = 1$.", "Kąt ostry – cosinus dodatni."]),
  [id("14")]: h(["$|OB| = |OC|$ i $|OA| = |OB|$ – trójkąty $BOC$ i $AOB$ są równoramienne.", "Najpierw policz kąt $OBC$, potem $OBA$."]),
  [id("15")]: h(["$DE \\parallel AB$ – trójkąty $CED$ i $CAB$ są podobne.", "Oznacz $|CE| = x$; wtedy $|CA| = x + 4$."]),
  [id("16")]: h(["Pole trójkąta równobocznego: $\\frac{a^2\\sqrt{3}}{4}$.", "Rozwiąż $\\frac{a^2\\sqrt{3}}{4} = 6\\sqrt{3}$."]),
  [id("17")]: h(["Bok kwadratu to odległość $B$ od $C$.", "Pole $= |BC|^2$ – nie trzeba wyciągać pierwiastka."]),
  [id("18")]: h(["Kąt nachylenia prostej do płaszczyzny – między prostą a jej rzutem na płaszczyznę.", "Rzutem wierzchołka $S$ jest środek podstawy $O$."]),
  [id("19")]: h(["Graniastosłup ma dwie przystające podstawy – ile wierzchołków ma jedna?", "Krawędzie: dwie podstawy i krawędzie boczne."]),
  [id("20")]: h(["Prosta prostopadła do osi $Ox$ jest pionowa.", "Wszystkie jej punkty mają tę samą pierwszą współrzędną."]),
  [id("21")]: h(["Współczynnik kierunkowy to tangens kąta nachylenia.", "Wyraz wolny odczytasz z punktu przecięcia z osią $Oy$."]),
  [id("22")]: h(["Promień podstawy z twierdzenia Pitagorasa: $r^2 = l^2 - h^2$.", "$V = \\frac{1}{3}\\pi r^2 h$."]),
  [id("23")]: h(["Suma ośmiu danych to $8 \\cdot 9 = 72$.", "Po wyznaczeniu $x$ uporządkuj dane – mediana to średnia dwóch środkowych."]),
  [id("24")]: h(["Najmniejsza liczba czterocyfrowa to $1000$.", "Ile liczb jest od $1000$ do $2016$ włącznie?"]),
  [id("25")]: h(["Wszystkich kul jest $6 + n$.", "Rozwiąż $\\frac{6}{6 + n} = \\frac{1}{3}$."]),
  [id("26")]: h(["Policz pierwiastki trójmianu ($\\Delta = 49$).", "Ramiona paraboli w górę – rozwiązania między pierwiastkami (z końcami)."]),
  [id("27")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "$x^2 = 6$ ma dwa rozwiązania."]),
  [id("30")]: h(["Wyników jest $5 \\cdot 5 = 25$ (kolejność ma znaczenie, ze zwracaniem).", "Iloraz jest całkowity, gdy druga liczba dzieli pierwszą – wypisz pary dla każdej drugiej liczby."]),
  [id("31")]: h(["Zapisz każdy wyraz jako $a_1 + (n - 1)r$.", "Porównaj otrzymane wyrażenie z $a_{25} + a_{26}$."]),
  [id("32")]: h(["Znając miejsca zerowe, zapisz $f(x) = a(x + 2)(x - 6)$.", "Najmniejsza wartość jest w wierzchołku: $p = \\frac{-2 + 6}{2}$."]),
  [id("33")]: h(["Wysokość $CD$ jest prostopadła do $AB$ – policz współczynnik kierunkowy prostej $CD$.", "Prosta $AB$ przechodzi przez $D$ i ma współczynnik $-\\frac{1}{a_{CD}}$; $A$ i $B$ to jej punkty przecięcia z osiami."]),
  [id("34")]: h(["Środek okręgu opisanego na trójkącie prostokątnym to środek przeciwprostokątnej – $|AB| = 2|SC|$.", "Ściana $BEFC$ to prostokąt o bokach $|BC|$ i $H$."]),
};
