import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2017 (formuła 2015, 50 pkt, 170 min) – arkusz MMA-P1_1P-172, wersja I.
// Treść przepisana z PDF CKE, klucz (wersja I) i schematy punktowania z „Zasad oceniania” (maj 2017).
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zad. 7 (rysunki osi A–D) jako zadanie
// „wybierz rysunek”; zadania otwarte – schemat CKE jako kolejne kroki po 1 pkt.

const LABEL = "Matura CKE · maj 2017";
const id = (n: string) => `cke-2017-maj-${n}`;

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
const curve = (fn: (x: number) => number, from: number, to: number, step = 0.1): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, fn(x)];
  });

// ── Rysunki ──

// 7: półprosta na osi liczbowej z końcem ±2/3 (pełny albo pusty)
function halfLine(end: number, right: boolean, closedEnd: boolean): Plot {
  return {
    axes: false,
    x: [-3.2, 3.4],
    y: [-1.1, 0.7],
    lines: [
      [
        [-3, 0],
        [3.1, 0],
      ],
      [
        [2.9, 0.12],
        [3.1, 0],
        [2.9, -0.12],
      ],
      right
        ? [
            [end, 0],
            [end, 0.4],
            [3, 0.4],
          ]
        : [
            [-3, 0.4],
            [end, 0.4],
            [end, 0],
          ],
    ],
    dots: [{ at: [end, 0], ...(closedEnd ? {} : { open: true }) }],
    labels: [label([end, -0.7], end > 0 ? "2/3" : "−2/3"), label([3.1, -0.45], "x")],
  };
}

// 10: f(x) = −(x + 1)² + 4, miejsca zerowe −3 i 1
const F10: Plot = {
  x: [-5.5, 3.5],
  y: [-5.5, 5.5],
  lines: [curve((x) => -((x + 1) ** 2) + 4, -4.1, 2.1)],
  dots: [{ at: [-1, 4] }, { at: [0, 3] }, { at: [-3, 0] }, { at: [1, 0] }],
  labels: [label([-2.6, 4.6], "W = (−1, 4)")],
};

// 11: f(x) = 2^x, A = (1, 2)
const F11: Plot = {
  x: [-3.5, 7.5],
  y: [-0.5, 4.8],
  lines: [curve((x) => 2 ** x, -3.4, 2.25)],
  dots: [{ at: [1, 2] }],
  labels: [label([1.3, 1.6], "A"), label([2.6, 2.1], "f(x) = aˣ", "start")],
};

// 15: okrąg o środku O, AB – średnica, ∢ACO = 56°, α = ∢COB
const [A15, B15, C15] = [onCircle(164), onCircle(-16), onCircle(96)];
const F15: Plot = {
  axes: false,
  x: [-1.3, 1.3],
  y: [-1.25, 1.3],
  lines: [arc(0, 360, 1, [0, 0], 72), [A15, B15], [A15, C15, B15], [C15, [0, 0]]],
  dots: [{ at: [0, 0] }, { at: A15 }, { at: B15 }, { at: C15 }],
  labels: [
    label([A15[0] - 0.12, A15[1] + 0.05], "A"),
    label([B15[0] + 0.12, B15[1] - 0.05], "B"),
    label([C15[0], C15[1] + 0.13], "C"),
    label([0, -0.16], "O"),
    label([C15[0] - 0.05, C15[1] - 0.25], "56°"),
    label([0.2, 0.2], "α"),
  ],
};

// 16: trójkąt ABC, D na BC, E na AB, DE ∥ AC; |BD| = 10, |DC| = 2, |AC| = 24
const C16: Point = [0, 0];
const A16: Point = [12, 0];
const B16: Point = [-2, 4.8];
const t16 = 10 / 12;
const D16: Point = [B16[0] + (C16[0] - B16[0]) * t16, B16[1] + (C16[1] - B16[1]) * t16];
const E16: Point = [B16[0] + (A16[0] - B16[0]) * t16, B16[1] + (A16[1] - B16[1]) * t16];
const F16raw: Plot = {
  axes: false,
  x: [-2.8, 13],
  y: [-1.1, 5.6],
  lines: [[A16, B16, C16, A16], [D16, E16]],
  labels: [
    label([-2.3, 5], "B"),
    label([12.4, -0.1], "A"),
    label([-0.3, -0.45], "C"),
    label([D16[0] - 0.45, D16[1] + 0.1], "D"),
    label([E16[0] + 0.1, E16[1] + 0.4], "E"),
    label([-1.6, 2.6], "10"),
    label([-0.55, 0.4], "2"),
    label([6, -0.5], "24"),
  ],
};

/** Rysunek w mniejszej skali – długie odcinki w jednostkach układu dają drobne podpisy. */
const shrink = (plot: Plot, k: number): Plot => {
  const p = (pt: Point): Point => [pt[0] * k, pt[1] * k];
  return {
    ...plot,
    x: [plot.x[0] * k, plot.x[1] * k],
    y: [plot.y[0] * k, plot.y[1] * k],
    lines: plot.lines.map((l) => l.map(p)),
    labels: plot.labels?.map((l) => ({ ...l, at: p(l.at) })),
  };
};
const F16 = shrink(F16raw, 0.3);

// 17: trójkąt prostokątny ABC, kąt prosty przy B, |BC| = a, ∢A = 30°
const F17: Plot = {
  axes: false,
  x: [-0.6, 4.2],
  y: [-0.6, 2.6],
  lines: [
    [
      [0, 0],
      [Math.sqrt(3) * 2, 0],
      [Math.sqrt(3) * 2, 2],
      [0, 0],
    ],
    [
      [Math.sqrt(3) * 2 - 0.25, 0],
      [Math.sqrt(3) * 2 - 0.25, 0.25],
      [Math.sqrt(3) * 2, 0.25],
    ],
  ],
  labels: [label([-0.3, -0.2], "A"), label([3.6, -0.3], "B"), label([3.55, 2.2], "C"), label([3.75, 1.1], "a", "start"), label([1.25, 0.3], "30°")],
};

// 18: prosta k przez (0, 0) i A = (2, −3), α – kąt nachylenia do osi Ox
const F18: Plot = {
  x: [-5.5, 5.5],
  y: [-4.5, 5.5],
  lines: [
    [
      [-3.3, 4.95],
      [2.9, -4.35],
    ],
  ],
  guides: [
    [
      [0, -3],
      [2, -3],
      [2, 0],
    ],
  ],
  fills: [[[0, 0], ...arc(0, 180 - (Math.atan(1.5) * 180) / Math.PI, 0.9, [0, 0], 16)]],
  dots: [{ at: [2, -3] }],
  labels: [label([2.4, -3.2], "A"), label([-2.6, 4.4], "k"), label([0.35, 0.45], "α")],
};

// 22: walec, |AS| = |OS| (promień = wysokość), kąt OAS
const ell = (cy: number, from = 0, to = 360): Point[] =>
  Array.from({ length: 49 }, (_, i) => {
    const a = rad(from + ((to - from) * i) / 48);
    return [1.8 * Math.cos(a), cy + 0.45 * Math.sin(a)];
  });
const A22 = [1.8 * Math.cos(rad(-60)), 0.45 * Math.sin(rad(-60))] as Point;
const F22: Plot = {
  axes: false,
  x: [-2.4, 2.4],
  y: [-0.9, 2.6],
  lines: [
    ell(1.8),
    ell(0, 180, 360),
    [
      [-1.8, 0],
      [-1.8, 1.8],
    ],
    [
      [1.8, 0],
      [1.8, 1.8],
    ],
    [[0, 0], [0, 1.8], A22, [0, 0]],
  ],
  guides: [ell(0, 0, 180)],
  labels: [label([0, 2.05], "O"), label([-0.2, -0.25], "S"), label([A22[0] + 0.15, A22[1] - 0.2], "A")],
};

// 28: okręgi (P) i (R) styczne zewnętrznie w C, styczna AB, ∢APC = α, ∢ABC = β
const P28: Point = [0, 3];
const R28: Point = [Math.sqrt(4 * 3 * 2), 2];
const C28: Point = [P28[0] + (R28[0] - P28[0]) * 0.6, P28[1] + (R28[1] - P28[1]) * 0.6];
const F28: Plot = {
  axes: false,
  x: [-3.6, 8.2],
  y: [-0.7, 6.3],
  lines: [
    arc(0, 360, 3, P28, 72),
    arc(0, 360, 2, R28, 60),
    [
      [-3.4, 0],
      [8, 0],
    ],
    [[0, 0], P28, R28, [R28[0], 0]],
    [C28, [R28[0], 0]],
  ],
  dots: [{ at: P28 }, { at: R28 }, { at: C28 }, { at: [0, 0] }, { at: [R28[0], 0] }],
  labels: [
    label([-0.3, 3.3], "P"),
    label([R28[0] + 0.3, 2.3], "R"),
    label([C28[0] + 0.15, C28[1] + 0.35], "C"),
    label([0, -0.45], "A"),
    label([R28[0], -0.45], "B"),
    label([0.4, 2.2], "α"),
    label([R28[0] - 0.7, 0.45], "β"),
  ],
};

// ── Zadania ──

const TASKS: [string, ExamTask][] = [
  ["1", closed("1", "Liczba $5^8 \\cdot 16^{-2}$ jest równa", ["$\\left(\\frac{5}{2}\\right)^8$", "$\\frac{5}{2}$", "$10^8$", "$10$"], "A", "$16^{-2} = 2^{-8}$, więc $5^8 \\cdot 2^{-8} = \\left(\\frac{5}{2}\\right)^8$.")],
  ["2", closed("2", "Liczba $\\sqrt[3]{54} - \\sqrt[3]{2}$ jest równa", ["$\\sqrt[3]{52}$", "$3$", "$2\\sqrt[3]{2}$", "$2$"], "C", "$\\sqrt[3]{54} = 3\\sqrt[3]{2}$, więc $3\\sqrt[3]{2} - \\sqrt[3]{2} = 2\\sqrt[3]{2}$.")],
  ["3", closed("3", "Liczba $2\\log_2 3 - 2\\log_2 5$ jest równa", ["$\\log_2 \\frac{9}{25}$", "$\\log_2 \\frac{3}{5}$", "$\\log_2 \\frac{9}{5}$", "$\\log_2 \\frac{6}{25}$"], "A", "$\\log_2 9 - \\log_2 25 = \\log_2 \\frac{9}{25}$.")],
  [
    "4",
    closed(
      "4",
      "Liczba osobników pewnego zagrożonego wyginięciem gatunku zwierząt wzrosła w stosunku do liczby tych zwierząt z $31$ grudnia $2011$ r. o $120\\%$ i obecnie jest równa $8910$. Ile zwierząt liczyła populacja tego gatunku w ostatnim dniu $2011$ roku?",
      ["$4050$", "$1782$", "$7425$", "$7128$"],
      "A",
      "Wzrost o $120\\%$ to $2{,}2$ razy: $\\frac{8910}{2{,}2} = 4050$.",
    ),
  ],
  [
    "5",
    closed(
      "5",
      "Równość $(x\\sqrt{2} - 2)^2 = (2 + \\sqrt{2})^2$ jest",
      ["prawdziwa dla $x = -\\sqrt{2}$.", "prawdziwa dla $x = \\sqrt{2}$.", "prawdziwa dla $x = -1$.", "fałszywa dla każdej liczby $x$."],
      "C",
      "Dla $x = -1$: $(-\\sqrt{2} - 2)^2 = (2 + \\sqrt{2})^2$.",
    ),
  ],
  ["6", closed("6", "Do zbioru rozwiązań nierówności $(x^4 + 1)(2 - x) > 0$ **nie należy** liczba", ["$-3$", "$-1$", "$1$", "$3$"], "D", "$x^4 + 1 > 0$, więc nierówność to $2 - x > 0$, czyli $x < 2$ – liczba $3$ nie spełnia.")],
  [
    "7",
    choice("7", 1, {
      prompt: "Wskaż rysunek, na którym jest przedstawiony zbiór wszystkich rozwiązań nierówności $2 - 3x \\ge 4$.",
      options: [
        { key: "A", figure: halfLine(0.67, true, true) },
        { key: "B", figure: halfLine(0.67, true, false) },
        { key: "C", figure: halfLine(-0.67, false, false) },
        { key: "D", figure: halfLine(-0.67, false, true) },
      ],
      blanks: [{ label: "Rysunek", answer: ["D"] }],
      explanation: "$-3x \\ge 2$, czyli $x \\le -\\frac{2}{3}$ – półprosta w lewo z pełnym końcem w $-\\frac{2}{3}$.",
    }),
  ],
  [
    "8",
    closed(
      "8",
      "Równanie $x(x^2 - 4)(x^2 + 4) = 0$ z niewiadomą $x$",
      ["nie ma rozwiązań w zbiorze liczb rzeczywistych.", "ma dokładnie dwa rozwiązania w zbiorze liczb rzeczywistych.", "ma dokładnie trzy rozwiązania w zbiorze liczb rzeczywistych.", "ma dokładnie pięć rozwiązań w zbiorze liczb rzeczywistych."],
      "C",
      "$x = 0$, $x = \\pm 2$; $x^2 + 4 > 0$.",
    ),
  ],
  ["9", closed("9", "Miejscem zerowym funkcji liniowej $f(x) = \\sqrt{3}(x + 1) - 12$ jest liczba", ["$\\sqrt{3} - 4$", "$-2\\sqrt{3} + 1$", "$4\\sqrt{3} - 1$", "$-\\sqrt{3} + 12$"], "C", "$x + 1 = \\frac{12}{\\sqrt{3}} = 4\\sqrt{3}$.")],
  [
    "10",
    closed(
      "10",
      "Na rysunku przedstawiono fragment wykresu funkcji kwadratowej $f(x) = ax^2 + bx + c$, której miejsca zerowe to: $-3$ i $1$.\n\nWspółczynnik $c$ we wzorze funkcji $f$ jest równy",
      ["$1$", "$2$", "$3$", "$4$"],
      "C",
      "$c = f(0)$ – wykres przecina oś $Oy$ w punkcie $(0, 3)$.",
      F10,
    ),
  ],
  [
    "11",
    closed(
      "11",
      "Na rysunku przedstawiono fragment wykresu funkcji wykładniczej $f$ określonej wzorem $f(x) = a^x$. Punkt $A = (1, 2)$ należy do tego wykresu funkcji.\n\nPodstawa $a$ potęgi jest równa",
      ["$-\\frac{1}{2}$", "$\\frac{1}{2}$", "$-2$", "$2$"],
      "D",
      "$f(1) = a = 2$.",
      F11,
    ),
  ],
  ["12", closed("12", "W ciągu arytmetycznym $(a_n)$, określonym dla $n \\ge 1$, dane są: $a_1 = 5$, $a_2 = 11$. Wtedy", ["$a_{14} = 71$", "$a_{12} = 71$", "$a_{11} = 71$", "$a_{10} = 71$"], "B", "$r = 6$, $a_n = 5 + 6(n - 1) = 71$ dla $n = 12$.")],
  ["13", closed("13", "Dany jest trzywyrazowy ciąg geometryczny $(24, 6, a - 1)$. Stąd wynika, że", ["$a = \\frac{5}{2}$", "$a = \\frac{2}{5}$", "$a = \\frac{3}{2}$", "$a = \\frac{2}{3}$"], "A", "$q = \\frac{1}{4}$, więc $a - 1 = \\frac{6}{4} = \\frac{3}{2}$ i $a = \\frac{5}{2}$.")],
  ["14", closed("14", "Jeśli $m = \\sin 50°$, to", ["$m = \\sin 40°$", "$m = \\cos 40°$", "$m = \\cos 50°$", "$m = \\operatorname{tg} 50°$"], "B", "$\\sin 50° = \\cos(90° - 50°) = \\cos 40°$.")],
  [
    "15",
    closed(
      "15",
      "Na okręgu o środku w punkcie $O$ leży punkt $C$ (zobacz rysunek). Odcinek $AB$ jest średnicą tego okręgu. Zaznaczony na rysunku kąt środkowy $\\alpha$ ma miarę",
      ["$116°$", "$114°$", "$112°$", "$110°$"],
      "C",
      "Trójkąt $AOC$ jest równoramienny: $\\angle OAC = 56°$, $\\angle AOC = 68°$, więc $\\alpha = 180° - 68° = 112°$.",
      F15,
    ),
  ],
  [
    "16",
    closed(
      "16",
      "W trójkącie $ABC$ punkt $D$ leży na boku $BC$, a punkt $E$ leży na boku $AB$. Odcinek $DE$ jest równoległy do boku $AC$, a ponadto $|BD| = 10$, $|BC| = 12$ i $|AC| = 24$ (zobacz rysunek).\n\nDługość odcinka $DE$ jest równa",
      ["$22$", "$20$", "$12$", "$11$"],
      "B",
      "Trójkąty $BDE$ i $BCA$ są podobne: $\\frac{|DE|}{24} = \\frac{10}{12}$, więc $|DE| = 20$.",
      F16,
    ),
  ],
  [
    "17",
    closed(
      "17",
      "Obwód trójkąta $ABC$, przedstawionego na rysunku, jest równy",
      ["$\\left(3 + \\frac{\\sqrt{3}}{2}\\right)a$", "$\\left(2 + \\frac{\\sqrt{2}}{2}\\right)a$", "$(3 + \\sqrt{3})a$", "$(2 + \\sqrt{2})a$"],
      "C",
      "Naprzeciw kąta $30°$ leży $a$: $|AC| = 2a$, $|AB| = a\\sqrt{3}$ – obwód $(3 + \\sqrt{3})a$.",
      F17,
    ),
  ],
  [
    "18",
    closed(
      "18",
      "Na rysunku przedstawiona jest prosta $k$, przechodząca przez punkt $A = (2, -3)$ i przez początek układu współrzędnych, oraz zaznaczony jest kąt $\\alpha$ nachylenia tej prostej do osi $Ox$.\n\nZatem",
      ["$\\operatorname{tg}\\alpha = -\\frac{2}{3}$", "$\\operatorname{tg}\\alpha = -\\frac{3}{2}$", "$\\operatorname{tg}\\alpha = \\frac{2}{3}$", "$\\operatorname{tg}\\alpha = \\frac{3}{2}$"],
      "B",
      "Tangens kąta nachylenia to współczynnik kierunkowy: $\\frac{-3}{2}$.",
      F18,
    ),
  ],
  [
    "19",
    closed(
      "19",
      "Na płaszczyźnie z układem współrzędnych proste $k$ i $l$ przecinają się pod kątem prostym w punkcie $A = (-2, 4)$. Prosta $k$ jest określona równaniem $y = -\\frac{1}{4}x + \\frac{7}{2}$. Zatem prostą $l$ opisuje równanie",
      ["$y = \\frac{1}{4}x + \\frac{7}{2}$", "$y = -\\frac{1}{4}x - \\frac{7}{2}$", "$y = 4x - 12$", "$y = 4x + 12$"],
      "D",
      "Współczynnik prostopadłej: $4$; $4 = 4 \\cdot (-2) + b$, czyli $b = 12$.",
    ),
  ],
  [
    "20",
    closed(
      "20",
      "Dany jest okrąg o środku $S = (2, 3)$ i promieniu $r = 5$. Który z podanych punktów leży na tym okręgu?",
      ["$A = (-1, 7)$", "$B = (2, -3)$", "$C = (3, 2)$", "$D = (5, 3)$"],
      "A",
      "$|SA| = \\sqrt{3^2 + 4^2} = 5$.",
    ),
  ],
  [
    "21",
    closed(
      "21",
      "Pole powierzchni całkowitej graniastosłupa prawidłowego czworokątnego, w którym wysokość jest $3$ razy dłuższa od krawędzi podstawy, jest równe $140$. Zatem krawędź podstawy tego graniastosłupa jest równa",
      ["$\\sqrt{10}$", "$3\\sqrt{10}$", "$\\sqrt{42}$", "$3\\sqrt{42}$"],
      "A",
      "$2a^2 + 4 \\cdot a \\cdot 3a = 14a^2 = 140$, więc $a = \\sqrt{10}$.",
    ),
  ],
  [
    "22",
    closed(
      "22",
      "Promień $AS$ podstawy walca jest równy wysokości $OS$ tego walca. Sinus kąta $OAS$ (zobacz rysunek) jest równy",
      ["$\\frac{\\sqrt{3}}{2}$", "$\\frac{\\sqrt{2}}{2}$", "$\\frac{1}{2}$", "$1$"],
      "B",
      "Trójkąt $OSA$ jest prostokątny i równoramienny – kąt $OAS = 45°$.",
      F22,
    ),
  ],
  ["23", closed("23", "Dany jest stożek o wysokości $4$ i średnicy podstawy $12$. Objętość tego stożka jest równa", ["$576\\pi$", "$192\\pi$", "$144\\pi$", "$48\\pi$"], "D", "$V = \\frac{1}{3}\\pi \\cdot 6^2 \\cdot 4 = 48\\pi$.")],
  ["24", closed("24", "Średnia arytmetyczna ośmiu liczb: $3, 5, 7, 9, x, 15, 17, 19$ jest równa $11$. Wtedy", ["$x = 1$", "$x = 2$", "$x = 11$", "$x = 13$"], "D", "Suma $88 = 75 + x$, więc $x = 13$.")],
  [
    "25",
    closed(
      "25",
      "Ze zbioru dwudziestu czterech kolejnych liczb naturalnych od $1$ do $24$ losujemy jedną liczbę. Niech $A$ oznacza zdarzenie, że wylosowana liczba będzie dzielnikiem liczby $24$. Wtedy prawdopodobieństwo zdarzenia $A$ jest równe",
      ["$\\frac{1}{4}$", "$\\frac{1}{3}$", "$\\frac{1}{8}$", "$\\frac{1}{6}$"],
      "B",
      "Dzielniki $24$: $1, 2, 3, 4, 6, 8, 12, 24$ – $8$ z $24$.",
    ),
  ],
  [
    "26",
    open(
      "26",
      "Rozwiąż nierówność $8x^2 - 72x \\le 0$.",
      ["[0, 9]"],
      ["$8x(x - 9) \\le 0$ – pierwiastki $0$ i $9$.", "Ramiona w górę: $x \\in \\langle 0, 9\\rangle$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "27",
    open(
      "27",
      "Wykaż, że liczba $4^{2017} + 4^{2018} + 4^{2019} + 4^{2020}$ jest podzielna przez $17$.",
      [],
      ["$4^{2017}(1 + 4 + 4^2 + 4^3) = 4^{2017} \\cdot 85$.", "$85 = 5 \\cdot 17$, więc liczba dzieli się przez $17$."],
      { format: "proof" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Dane są dwa okręgi o środkach w punktach $P$ i $R$, styczne zewnętrznie w punkcie $C$. Prosta $AB$ jest styczna do obu okręgów odpowiednio w punktach $A$ i $B$ oraz $|\\angle APC| = \\alpha$ i $|\\angle ABC| = \\beta$ (zobacz rysunek).\n\nWykaż, że $\\alpha = 180° - 2\\beta$.",
      [],
      [
        "Trójkąt $CRB$ jest równoramienny, a $\\angle RBA = 90°$: $\\angle RBC = 90° - \\beta$ i $\\angle CRB = 180° - 2(90° - \\beta) = 2\\beta$.",
        "W czworokącie $APRB$ kąty przy $A$ i $B$ są proste: $\\alpha + 2\\beta = 180°$, czyli $\\alpha = 180° - 2\\beta$.",
      ],
      { format: "proof", figure: F28 },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Funkcja kwadratowa $f$ jest określona dla wszystkich liczb rzeczywistych $x$ wzorem $f(x) = ax^2 + bx + c$. Największa wartość funkcji $f$ jest równa $6$ oraz $f(-6) = f(0) = \\frac{3}{2}$. Oblicz wartość współczynnika $a$.",
      ["-1/2"],
      [
        "Pierwsza współrzędna wierzchołka: $p = \\frac{-6 + 0}{2} = -3$.",
        "Postać kanoniczna: $f(x) = a(x + 3)^2 + 6$.",
        "Równanie z jedną niewiadomą: $a(0 + 3)^2 + 6 = \\frac{3}{2}$.",
        "$a = -\\frac{1}{2}$.",
      ],
      { answerLabel: "a =" },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Przeciwprostokątna trójkąta prostokątnego ma długość $26$ cm, a jedna z przyprostokątnych jest o $14$ cm dłuższa od drugiej. Oblicz obwód tego trójkąta.",
      ["60"],
      ["Twierdzenie Pitagorasa: $x^2 + (x + 14)^2 = 26^2$, czyli $x^2 + 14x - 240 = 0$.", "$x = 10$, przyprostokątne $10$ i $24$ – obwód $60$ cm."],
      { answerLabel: "L =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "W ciągu arytmetycznym $(a_n)$, określonym dla $n \\ge 1$, dane są: wyraz $a_1 = 8$ i suma trzech początkowych wyrazów tego ciągu $S_3 = 33$. Oblicz różnicę $a_{16} - a_{13}$.",
      ["9"],
      ["$S_3 = 3a_1 + 3r = 33$, więc $r = 3$.", "$a_{16} - a_{13} = 3r = 9$."],
      { answerLabel: "a_{16} - a_{13} =" },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Dane są punkty $A = (-4, 0)$ i $M = (2, 9)$ oraz prosta $k$ o równaniu $y = -2x + 10$. Wierzchołek $B$ trójkąta $ABC$ to punkt przecięcia prostej $k$ z osią $Ox$ układu współrzędnych, a wierzchołek $C$ jest punktem przecięcia prostej $k$ z prostą $AM$. Oblicz pole trójkąta $ABC$.",
      ["243/7"],
      [
        "Wierzchołek $B$: $-2x + 10 = 0$, $B = (5, 0)$.",
        "Prosta $AM$: $y = \\frac{3}{2}x + 6$.",
        "Wierzchołek $C$: $\\frac{3}{2}x + 6 = -2x + 10$.",
        "$C = \\left(\\frac{8}{7}, \\frac{54}{7}\\right)$.",
        "$P = \\frac{1}{2} \\cdot 9 \\cdot \\frac{54}{7} = \\frac{243}{7}$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Ze zbioru wszystkich liczb naturalnych dwucyfrowych losujemy jedną liczbę. Oblicz prawdopodobieństwo zdarzenia, że wylosujemy liczbę, która jest równocześnie mniejsza od $40$ i podzielna przez $3$. Wynik zapisz w postaci ułamka zwykłego nieskracalnego.",
      ["1/9"],
      ["$|\\Omega| = 90$; liczby $12, 15, \\ldots, 39$ – $|A| = 10$.", "$P(A) = \\frac{10}{90} = \\frac{1}{9}$."],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "W ostrosłupie prawidłowym trójkątnym wysokość ściany bocznej prostopadła do krawędzi podstawy ostrosłupa jest równa $\\frac{5\\sqrt{3}}{4}$, a pole powierzchni bocznej tego ostrosłupa jest równe $\\frac{15\\sqrt{3}}{4}$. Oblicz objętość tego ostrosłupa.",
      ["√209/12"],
      [
        "Pole powierzchni bocznej: $3 \\cdot \\frac{1}{2} \\cdot a \\cdot \\frac{5\\sqrt{3}}{4} = \\frac{15\\sqrt{3}}{4}$, więc $a = 2$.",
        "Promień okręgu wpisanego w podstawę: $r = \\frac{a\\sqrt{3}}{6} = \\frac{\\sqrt{3}}{3}$.",
        "Wysokość ostrosłupa: $H^2 = \\left(\\frac{5\\sqrt{3}}{4}\\right)^2 - \\left(\\frac{\\sqrt{3}}{3}\\right)^2 = \\frac{209}{48}$.",
        "$V = \\frac{1}{3} \\cdot \\sqrt{3} \\cdot \\sqrt{\\frac{209}{48}} = \\frac{\\sqrt{209}}{12}$.",
      ],
      { answerLabel: "V =" },
    ),
  ],
];

export const CKE_2017_MAJ: ExamSheet = {
  id: "cke-2017-maj",
  kind: "cke",
  year: 2017,
  session: "maj",
  title: "Matura maj 2017",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/matematyka/MMA-P1_1P-172.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/zasady_oceniania/MMA-P1-N.pdf",
  },
};

export const TOPICS_2017_MAJ: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "potegi-i-pierwiastki", "3": "logarytmy", "4": "potegi-i-pierwiastki",
  "5": "wzory-skroconego-mnozenia", "6": "nierownosci-liniowe", "7": "nierownosci-liniowe", "8": "rownania-wymierne",
  "9": "funkcja-liniowa", "10": "funkcja-kwadratowa", "11": "funkcja-wykladnicza-i-logarytmiczna", "12": "ciagi", "13": "ciagi",
  "14": "trygonometria", "15": "okrag-i-kolo", "16": "trojkaty-i-czworokaty", "17": "trygonometria", "18": "funkcja-liniowa",
  "19": "punkty-i-proste", "20": "rownanie-okregu", "21": "geometria-przestrzenna", "22": "geometria-przestrzenna",
  "23": "geometria-przestrzenna", "24": "statystyka", "25": "prawdopodobienstwo", "26": "nierownosci-kwadratowe",
  "27": "potegi-i-pierwiastki", "28": "okrag-i-kolo", "29": "funkcja-kwadratowa", "30": "trojkaty-i-czworokaty", "31": "ciagi",
  "32": "punkty-i-proste", "33": "prawdopodobienstwo", "34": "geometria-przestrzenna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2017_MAJ: Record<string, CkeHelp> = {
  [id("1")]: h(["$16 = 2^4$, więc $16^{-2} = 2^{-8}$.", "$5^8 \\cdot 2^{-8} = \\frac{5^8}{2^8}$."]),
  [id("2")]: h(["Wyłącz sześcian spod pierwiastka: $54 = 27 \\cdot 2$.", "$\\sqrt[3]{54} = 3\\sqrt[3]{2}$."], "Różnica pierwiastków to nie pierwiastek z różnicy."),
  [id("3")]: h(["$2\\log_2 3 = \\log_2 9$, $2\\log_2 5 = \\log_2 25$.", "Różnica logarytmów to logarytm ilorazu."]),
  [id("4")]: h(["Wzrost o $120\\%$ oznacza $100\\% + 120\\% = 220\\%$ dawnej liczby.", "$2{,}2 \\cdot x = 8910$."], "Wzrost o $120\\%$ to nie $1{,}2$ razy – to $2{,}2$ razy."),
  [id("5")]: h(["Kwadraty są równe, gdy liczby są równe albo przeciwne.", "Sprawdź podane wartości $x$."]),
  [id("6")]: h(["$x^4 + 1$ jest zawsze dodatnie.", "Wystarczy rozwiązać $2 - x > 0$."]),
  [id("8")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "$x^2 + 4 = 0$ nie ma rozwiązań rzeczywistych."]),
  [id("9")]: h(["$f(x) = 0$, czyli $\\sqrt{3}(x + 1) = 12$.", "$\\frac{12}{\\sqrt{3}} = 4\\sqrt{3}$."]),
  [id("10")]: h(["$c = f(0)$.", "Odczytaj, gdzie wykres przecina oś $Oy$."]),
  [id("11")]: h(["Punkt $A$ należy do wykresu: $a^1 = 2$.", "Podstawa potęgi w funkcji wykładniczej jest dodatnia."]),
  [id("12")]: h(["Różnica $r = a_2 - a_1$.", "$a_n = a_1 + (n - 1)r = 71$."]),
  [id("13")]: h(["Iloraz $q = \\frac{6}{24}$.", "Trzeci wyraz to $6q = a - 1$."]),
  [id("14")]: h(["$\\sin\\alpha = \\cos(90° - \\alpha)$.", "$90° - 50° = 40°$."]),
  [id("15")]: h(["$|OA| = |OC|$ – trójkąt $AOC$ jest równoramienny.", "Kąty $AOC$ i $COB$ są przyległe."]),
  [id("16")]: h(["$DE \\parallel AC$ – trójkąty $BDE$ i $BCA$ są podobne.", "Skala $\\frac{|BD|}{|BC|} = \\frac{10}{12}$."]),
  [id("17")]: h(["Naprzeciw kąta $30°$ leży przyprostokątna równa połowie przeciwprostokątnej.", "$|AC| = 2a$, a $|AB|$ z Pitagorasa."]),
  [id("18")]: h(["Tangens kąta nachylenia prostej to jej współczynnik kierunkowy.", "Prosta przez $(0, 0)$ i $(2, -3)$: $a = \\frac{-3}{2}$."]),
  [id("19")]: h(["Proste prostopadłe: iloczyn współczynników kierunkowych to $-1$.", "Wstaw punkt $A$, by wyznaczyć $b$."]),
  [id("20")]: h(["Punkt leży na okręgu, gdy jego odległość od środka to $5$.", "Sprawdź $(x - 2)^2 + (y - 3)^2 = 25$."]),
  [id("21")]: h(["Pole całkowite: $2a^2 + 4 \\cdot a \\cdot h$ dla $h = 3a$.", "$14a^2 = 140$."]),
  [id("22")]: h(["Trójkąt $OSA$ jest prostokątny (kąt prosty przy $S$).", "Przyprostokątne są równe – jaki to kąt?"]),
  [id("23")]: h(["Promień to połowa średnicy.", "$V = \\frac{1}{3}\\pi r^2 h$."], "Średnica $12$ – promień $6$, nie $12$."),
  [id("24")]: h(["Suma ośmiu liczb to $8 \\cdot 11 = 88$.", "Odejmij sumę znanych liczb."]),
  [id("25")]: h(["Wypisz wszystkie dzielniki $24$.", "Prawdopodobieństwo klasyczne – podziel przez $24$."]),
  [id("26")]: h(["Wyłącz $8x$ przed nawias.", "Pierwiastki $0$ i $9$, ramiona w górę – rozwiązania między pierwiastkami."]),
  [id("29")]: h(["$f(-6) = f(0)$ – oś symetrii leży pośrodku: $p = -3$.", "Największa wartość to $q = 6$: $f(x) = a(x + 3)^2 + 6$."]),
  [id("30")]: h(["Oznacz krótszą przyprostokątną $x$, dłuższą $x + 14$.", "Twierdzenie Pitagorasa – równanie kwadratowe."]),
  [id("31")]: h(["$S_3 = a_1 + a_2 + a_3 = 3a_1 + 3r$.", "$a_{16} - a_{13} = 3r$."]),
  [id("32")]: h(["Wyznacz $B$ ($y = 0$) i równanie prostej $AM$.", "Podstawa $AB$ leży na osi $Ox$ – wysokość to $y_C$."]),
  [id("33")]: h(["Liczb dwucyfrowych jest $90$.", "Wypisz liczby od $10$ do $39$ podzielne przez $3$."]),
  [id("34")]: h(["Z pola powierzchni bocznej wyznacz krawędź podstawy.", "Spodek wysokości to środek okręgu wpisanego w podstawę – Pitagoras z wysokością ściany."]),
};
