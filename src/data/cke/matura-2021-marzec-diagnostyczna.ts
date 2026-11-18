import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom podstawowy, marzec 2021 – FORMUŁA 2015 („Egzamin próbny z matematyki”
// w stopce zasad), arkusz EMAP-P0-100-2103 (35 zadań, 45 pkt, 170 min). Treść przepisana z PDF CKE, klucz i schematy
// z „Zasad oceniania”. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany; w zad. 9 łuk wykresu między punktami
// kratki – przybliżony); zadania otwarte – schemat CKE jako kolejne kroki po 1 pkt; zad. 35 – wynik to wzór
// (a_n = 3n − 7), więc ocena krokami jak w dowodzie (`format: "symbolic"`).

const LABEL = "CKE · arkusz diagnostyczny marzec 2021";
const id = (n: string) => `cke-2021-marzec-diagnostyczna-${n}`;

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

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const rad = (deg: number) => (deg * Math.PI) / 180;
const onCircle = (deg: number, r = 1, c: Point = [0, 0]): Point => [c[0] + r * Math.cos(rad(deg)), c[1] + r * Math.sin(rad(deg))];
const arc = (from: number, to: number, r = 1, c: Point = [0, 0], steps = 36): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => onCircle(from + ((to - from) * i) / steps, r, c));
/** Gładka krzywa przez punkty (Catmull–Rom) – do łuków wykresu przepisanych z kratki. */
function smooth(points: Point[], steps = 8): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const c = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (-a + d) * t + (2 * a - 5 * b + 4 * d - e) * t2 + (-a + 3 * b - 3 * d + e) * t3);
      out.push([c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

// ── Rysunki ──

// 9: odcinek (−3, −4)○–(−2, 0)○; (−2, 2)●–(−1, 1); łuk przez (2, 5) do (4, 0); odcinek (4, 0)–(5, 2)●
const F9: Plot = {
  x: [-6.5, 7.5],
  y: [-4.6, 6.6],
  lines: [
    [
      [-3, -4],
      [-2, 0],
    ],
    [[-2, 2], [-1, 1], ...smooth([[-1, 1], [0, 1.7], [1, 2.7], [1.5, 4.4], [2, 5], [2.5, 4.6], [3, 3.6], [3.5, 2], [4, 0]]).slice(1), [5, 2]],
  ],
  dots: [{ at: [-3, -4], open: true }, { at: [-2, 0], open: true }, { at: [-2, 2] }, { at: [5, 2] }],
};

// 13: okrąg o środku O, A po lewej, |∠CAO| = 70° ⇒ |∠AOC| = 40°
const [A13, B13, C13] = [onCircle(180), onCircle(250), onCircle(140)];
const F13: Plot = {
  axes: false,
  x: [-1.35, 1.35],
  y: [-1.25, 1.25],
  lines: [arc(0, 360, 1, [0, 0], 72), [A13, C13, B13, A13], [A13, [0, 0], C13]],
  dots: [{ at: [0, 0] }],
  labels: [label([-1.12, 0.02], "A", "end"), label([-0.36, -1.08], "B"), label([-0.8, 0.72], "C", "end"), label([0.1, -0.12], "O", "start"), label([-0.68, 0.16], "70°", "start")],
};

// 17: trójkąt równoboczny ABC, DE ∥ AB przez środek ciężkości; wysokości przerywane
const s3 = Math.sqrt(3);
const [A17, B17, C17]: Point[] = [
  [0, 0],
  [6, 0],
  [3, 3 * s3],
];
const [D17, E17]: Point[] = [
  [1, s3],
  [5, s3],
];
const F17: Plot = {
  axes: false,
  x: [-1.6, 7.6],
  y: [-0.8, 5.8],
  lines: [
    [A17, B17, C17, A17],
    [
      [-1.4, s3],
      [7.4, s3],
    ],
  ],
  guides: [
    [C17, [3, 0]],
    [A17, [4.5, 1.5 * s3]],
    [B17, [1.5, 1.5 * s3]],
  ],
  dots: [{ at: D17 }, { at: E17 }],
  labels: [
    label([-0.2, -0.45], "A", "end"),
    label([6.2, -0.45], "B", "start"),
    label([3, 5.55], "C"),
    label([0.75, s3 + 0.3], "D", "end"),
    label([5.25, s3 + 0.3], "E", "start"),
  ],
};

// 31: trójkąt prostokątny o przyprostokątnych a (pionowa) i b (pozioma); O na przeciwprostokątnej, okrąg styczny do przyprostokątnych
const [a31, b31] = [3.5, 4.5];
const r31 = (a31 * b31) / (a31 + b31);
const F31: Plot = {
  axes: false,
  x: [-0.9, 5],
  y: [-0.8, 4.3],
  lines: [
    [
      [0, 0],
      [b31, 0],
      [0, a31],
      [0, 0],
    ],
    arc(0, 360, r31, [r31, r31], 72),
    [
      [r31, r31],
      [r31, 0],
    ],
  ],
  dots: [{ at: [r31, r31] }, { at: [0, r31] }, { at: [r31, 0] }],
  labels: [label([-0.3, a31 / 2], "a", "end"), label([b31 / 2, -0.55], "b"), label([r31 + 0.15, r31 + 0.25], "O", "start"), label([r31 - 0.15, r31 / 2], "r", "end")],
};

// 33: A = (0, 0), D = (13, 0), B = (13, −10) (BD ⟂ AD), C = (25, −5) – w skali 1 : 5, żeby podpisy były czytelne
const k33 = 0.2;
const p33 = (x: number, y: number): Point => [x * k33, y * k33];
const [A33, D33, B33, C33] = [p33(0, 0), p33(13, 0), p33(13, -10), p33(25, -5)];
const F33: Plot = {
  axes: false,
  x: [-0.5, 5.6],
  y: [-2.45, 0.5],
  lines: [[A33, D33, C33, B33, A33]],
  labels: [
    label(p33(-0.8, 0.2), "A", "end"),
    label(p33(13, 1.2), "D"),
    label(p33(26, -5.6), "C", "start"),
    label(p33(13, -11.9), "B"),
    label(p33(6.5, 0.9), "13"),
    label(p33(19.5, -1.6), "13", "start"),
    label(p33(19.5, -9.3), "13", "start"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $\\left(\\sqrt{6} - \\sqrt{2}\\right)^2 - 2\\sqrt{3}$ jest równa", ["$8 - 6\\sqrt{3}$", "$8 - 2\\sqrt{3}$", "$4 - 2\\sqrt{3}$", "$8 - 4\\sqrt{3}$"], "A", "$\\left(\\sqrt{6} - \\sqrt{2}\\right)^2 = 6 - 2\\sqrt{12} + 2 = 8 - 4\\sqrt{3}$, więc wynik to $8 - 6\\sqrt{3}$.")],
  ["2", closed("2", "Liczba $2\\log_5 4 - 3\\log_5 \\frac{1}{2}$ jest równa", ["$-\\log_5 \\frac{7}{2}$", "$7\\log_5 2$", "$-\\log_5 2$", "$\\log_5 2$"], "B", "$2\\log_5 4 = 4\\log_5 2$, $-3\\log_5 \\frac{1}{2} = 3\\log_5 2$, razem $7\\log_5 2$.")],
  [
    "3",
    closed(
      "3",
      "Medyczna maseczka ochronna wielokrotnego użytku z wymiennymi filtrami wskutek podwyżki zdrożała o $40\\%$ i kosztuje obecnie $106{,}40$ zł. Cena maseczki przed podwyżką była równa",
      ["$63{,}84$ zł", "$65{,}40$ zł", "$76{,}00$ zł", "$66{,}40$ zł"],
      "C",
      "$1{,}4x = 106{,}40$, więc $x = 76$ zł.",
    ),
  ],
  ["4", closed("4", "Dla każdej dodatniej liczby $b$ wyrażenie $\\left(\\sqrt[2]{b} \\cdot \\sqrt[4]{b}\\right)^{\\frac{1}{3}}$ jest równe", ["$b^2$", "$b^{0{,}25}$", "$b^{\\frac{8}{3}}$", "$b^{\\frac{4}{3}}$"], "B", "$\\left(b^{\\frac{1}{2}} \\cdot b^{\\frac{1}{4}}\\right)^{\\frac{1}{3}} = b^{\\frac{3}{4} \\cdot \\frac{1}{3}} = b^{\\frac{1}{4}}$.")],
  [
    "5",
    closed(
      "5",
      "Para liczb $x = 1$, $y = -3$ spełnia układ równań $\\begin{cases} x - y = a^2 \\\\ (1 + a)x - 3y = -4a \\end{cases}$\n\nWtedy $a$ jest równe",
      ["$2$", "$-2$", "$\\sqrt{2}$", "$-\\sqrt{2}$"],
      "B",
      "Z pierwszego równania $a^2 = 4$; z drugiego $1 + a + 9 = -4a$, czyli $a = -2$.",
    ),
  ],
  ["6", closed("6", "Iloczyn wszystkich rozwiązań równania $2(x - 4)(x^2 - 1) = 0$ jest równy", ["$-8$", "$-4$", "$4$", "$8$"], "B", "Rozwiązania: $4$, $1$, $-1$; iloczyn $-4$.")],
  [
    "7",
    closed(
      "7",
      "Zbiorem rozwiązań nierówności $\\frac{12 - 5x}{2} < 3\\left(1 - \\frac{1}{2}x\\right) + 7x$ jest",
      ["$\\left(-\\infty, \\frac{2}{7}\\right)$", "$\\left(\\frac{2}{7}, +\\infty\\right)$", "$\\left(-\\infty, \\frac{3}{8}\\right)$", "$\\left(\\frac{3}{8}, +\\infty\\right)$"],
      "D",
      "$12 - 5x < 6 - 3x + 14x$, czyli $6 < 16x$, $x > \\frac{3}{8}$.",
    ),
  ],
  ["8", closed("8", "Funkcja liniowa $f(x) = (a - 1)x + 3$ osiąga wartość najmniejszą równą $3$. Wtedy", ["$a = -1$", "$a = 0$", "$a = 1$", "$a = 3$"], "C", "Funkcja liniowa ma wartość najmniejszą tylko wtedy, gdy jest stała: $a - 1 = 0$.")],
  [
    "9",
    closed(
      "9",
      "Na wykresie przedstawiono wykres funkcji $f$.\n\nWskaż zdanie prawdziwe.",
      ["Dziedziną funkcji $f$ jest przedział $(-4, 5)$.", "Funkcja $f$ ma dwa miejsca zerowe.", "Funkcja $f$ dla argumentu $1$ przyjmuje wartość $(-1)$.", "Zbiorem wartości funkcji $f$ jest przedział $(-4, 5\\rangle$."],
      "D",
      "Najniższy punkt $(-3, -4)$ nie należy do wykresu, najwyższy $(2, 5)$ – należy: zbiór wartości $(-4, 5\\rangle$.",
      F9,
    ),
  ],
  ["10", closed("10", "Funkcja $f$ jest określona wzorem $f(x) = \\frac{8x - 7}{2x^2 + 1}$ dla każdej liczby rzeczywistej $x$. Wartość funkcji $f$ dla argumentu $1$ jest równa", ["$\\frac{1}{5}$", "$\\frac{1}{3}$", "$1$", "$2$"], "B", "$f(1) = \\frac{8 - 7}{2 + 1} = \\frac{1}{3}$.")],
  ["11", closed("11", "Ciąg $(x, y, z)$ jest geometryczny. Iloczyn wszystkich wyrazów tego ciągu jest równy $64$. Stąd wynika, że $y$ jest równe", ["$3 \\cdot 64$", "$\\frac{64}{3}$", "$4$", "$3$"], "C", "$xz = y^2$, więc $xyz = y^3 = 64$ i $y = 4$.")],
  [
    "12",
    closed(
      "12",
      "Ciąg $(a_n)$, określony dla każdej liczby naturalnej $n \\ge 1$, jest arytmetyczny. Różnica tego ciągu jest równa $5$, a pierwszy wyraz tego ciągu jest równy $(-3)$. Wtedy iloraz $\\frac{a_4}{a_2}$ jest równy",
      ["$\\frac{5}{3}$", "$2$", "$6$", "$25$"],
      "C",
      "$a_2 = 2$, $a_4 = 12$, $\\frac{12}{2} = 6$.",
    ),
  ],
  [
    "13",
    closed(
      "13",
      "Trójkąt $ABC$ jest wpisany w okrąg o środku $O$. Miara kąta $CAO$ jest równa $70°$ (zobacz rysunek). Wtedy miara kąta $ABC$ jest równa",
      ["$20°$", "$25°$", "$30°$", "$35°$"],
      "A",
      "Trójkąt $AOC$ jest równoramienny: $|\\angle AOC| = 180° - 2 \\cdot 70° = 40°$. Kąt wpisany $ABC$ jest dwa razy mniejszy: $20°$.",
      F13,
    ),
  ],
  [
    "14",
    closed(
      "14",
      "Ciągi $(a_n)$, $(b_n)$ oraz $(c_n)$ są określone dla każdej liczby naturalnej $n \\ge 1$ następująco:\n\n• $a_n = 6n^2 - n^3$\n• $b_n = 2n + 13$\n• $c_n = 2^n$\n\nWskaż zdanie prawdziwe.",
      ["Ciąg $(a_n)$ jest arytmetyczny.", "Ciąg $(b_n)$ jest arytmetyczny.", "Ciąg $(c_n)$ jest arytmetyczny.", "Wśród ciągów $(a_n)$, $(b_n)$, $(c_n)$ nie ma ciągu arytmetycznego."],
      "B",
      "$b_{n+1} - b_n = 2$ – stała różnica.",
    ),
  ],
  ["15", closed("15", "Ciąg $(a_n)$ jest określony wzorem $a_n = (-2)^n \\cdot n + 1$ dla każdej liczby naturalnej $n \\ge 1$. Wtedy trzeci wyraz tego ciągu jest równy", ["$-24$", "$-17$", "$-32$", "$-23$"], "D", "$a_3 = (-8) \\cdot 3 + 1 = -23$.")],
  ["16", closed("16", "W romb o boku $2\\sqrt{3}$ i kącie $60°$ wpisano okrąg. Promień tego okręgu jest równy", ["$3$", "$\\frac{1}{2}$", "$\\frac{3}{4}$", "$\\frac{3}{2}$"], "D", "Wysokość rombu $h = 2\\sqrt{3} \\sin 60° = 3$, promień $r = \\frac{h}{2} = \\frac{3}{2}$.")],
  [
    "17",
    closed(
      "17",
      "Przez punkt przecięcia wysokości trójkąta równobocznego $ABC$ poprowadzono prostą $DE$ równoległą do podstawy $AB$ (zobacz rysunek).\n\nStosunek pola trójkąta $ABC$ do pola trójkąta $CDE$ jest równy",
      ["$9 : 4$", "$4 : 1$", "$4 : 9$", "$3 : 2$"],
      "A",
      "Punkt przecięcia wysokości dzieli wysokość w stosunku $2 : 1$ od wierzchołka, więc skala podobieństwa $CDE$ do $ABC$ to $\\frac{2}{3}$, a stosunek pól $ABC : CDE = 9 : 4$.",
      F17,
    ),
  ],
  ["18", closed("18", "Końcami odcinka $PR$ są punkty $P = (4, 7)$ i $R = (-2, -3)$. Odległość punktu $T = (3, -1)$ od środka odcinka $PR$ jest równa", ["$\\sqrt{3}$", "$\\sqrt{13}$", "$\\sqrt{17}$", "$6\\sqrt{2}$"], "B", "Środek $S = (1, 2)$, $|ST| = \\sqrt{2^2 + 3^2} = \\sqrt{13}$.")],
  ["19", closed("19", "Kąt $\\alpha$ jest ostry oraz $\\sin\\alpha = \\frac{4}{5}$. Wtedy", ["$\\cos\\alpha = \\frac{1}{5}$", "$\\cos\\alpha = -\\frac{1}{5}$", "$\\cos\\alpha = -\\frac{3}{5}$", "$\\cos\\alpha = \\frac{3}{5}$"], "D", "$\\cos^2\\alpha = 1 - \\frac{16}{25} = \\frac{9}{25}$, kąt ostry – $\\cos\\alpha = \\frac{3}{5}$.")],
  ["20", closed("20", "Dane są punkty $M = (6, 0)$, $N = (6, 8)$ oraz $O = (0, 0)$. Tangens kąta ostrego $MON$ jest równy", ["$\\frac{4}{3}$", "$\\frac{6}{10}$", "$\\frac{3}{4}$", "$\\frac{8}{10}$"], "A", "Trójkąt $OMN$ jest prostokątny przy $M$: $\\operatorname{tg} = \\frac{|MN|}{|OM|} = \\frac{8}{6} = \\frac{4}{3}$.")],
  ["21", closed("21", "Proste o równaniach $y = 3ax - 2$ i $y = 2x + 3a$ są prostopadłe. Wtedy $a$ jest równe", ["$\\frac{2}{3}$", "$-\\frac{1}{6}$", "$\\frac{3}{2}$", "$-5$"], "B", "$3a \\cdot 2 = -1$, więc $a = -\\frac{1}{6}$.")],
  [
    "22",
    closed(
      "22",
      "Dany jest trapez $ABCD$, w którym boki $AB$ i $CD$ są równoległe oraz $C = (3, 5)$. Wierzchołki $A$ i $B$ tego trapezu leżą na prostej o równaniu $y = 5x + 3$. Wtedy bok $CD$ tego trapezu zawiera się w prostej o równaniu",
      ["$y = 3x + 5$", "$y = -\\frac{1}{5}x + 3$", "$y = 5x - 10$", "$y = -\\frac{1}{5}x + \\frac{28}{5}$"],
      "C",
      "Prosta równoległa ma współczynnik $5$: $5 = 5 \\cdot 3 + b$, $b = -10$.",
    ),
  ],
  [
    "23",
    closed(
      "23",
      "W trapezie równoramiennym $ABCD$ podstawy $AB$ i $CD$ mają długości równe odpowiednio $a$ i $b$ (przy czym $a > b$). Miara kąta ostrego trapezu jest równa $30°$. Wtedy wysokość tego trapezu jest równa",
      ["$\\frac{a - b}{2} \\cdot \\sqrt{3}$", "$\\frac{a - b}{6} \\cdot \\sqrt{3}$", "$\\frac{a + b}{2}$", "$\\frac{a + b}{4}$"],
      "B",
      "$h = \\frac{a - b}{2} \\operatorname{tg} 30° = \\frac{a - b}{2} \\cdot \\frac{\\sqrt{3}}{3} = \\frac{a - b}{6}\\sqrt{3}$.",
    ),
  ],
  ["24", closed("24", "Przekątna sześcianu ma długość $5\\sqrt{3}$. Wtedy objętość tego sześcianu jest równa", ["$125$", "$75$", "$375\\sqrt{3}$", "$125\\sqrt{3}$"], "A", "$a\\sqrt{3} = 5\\sqrt{3}$, $a = 5$, $V = 125$.")],
  [
    "25",
    closed(
      "25",
      "Ostrosłupy prawidłowe trójkątne $O_1$ i $O_2$ mają takie same wysokości. Długość krawędzi podstawy ostrosłupa $O_1$ jest trzy razy dłuższa od długości krawędzi podstawy ostrosłupa $O_2$. Stosunek objętości ostrosłupa $O_1$ do objętości ostrosłupa $O_2$ jest równy",
      ["$3 : 1$", "$1 : 3$", "$9 : 1$", "$1 : 9$"],
      "C",
      "Pole podstawy rośnie $3^2 = 9$ razy, wysokość ta sama – objętość też $9$ razy.",
    ),
  ],
  ["26", closed("26", "Wszystkich liczb naturalnych trzycyfrowych parzystych, w których cyfra $7$ występuje dokładnie jeden raz, jest", ["$85$", "$90$", "$100$", "$150$"], "A", "Cyfra jedności jest parzysta, więc $7$ stoi na miejscu setek ($1 \\cdot 9 \\cdot 5 = 45$) albo dziesiątek ($8 \\cdot 1 \\cdot 5 = 40$): razem $85$.")],
  ["27", closed("27", "Ze zbioru liczb naturalnych dwucyfrowych losujemy jedną liczbę. Prawdopodobieństwo zdarzenia polegającego na tym, że wylosowana liczba jest podzielna przez $5$, jest równe", ["$\\frac{2}{5}$", "$\\frac{5}{100}$", "$\\frac{5}{90}$", "$\\frac{18}{90}$"], "D", "Liczb dwucyfrowych jest $90$, podzielnych przez $5$ – $18$.")],
  ["28", closed("28", "Liczba $x$ jest dodatnia. Mediana zestawu czterech liczb: $1 + x$, $1 + 2x$, $4 + 3x$, $1$, jest równa $10$. Wtedy", ["$x = 6$", "$x = 5{,}5$", "$x = 2{,}5$", "$x = 1$"], "A", "Uporządkowane: $1 < 1 + x < 1 + 2x < 4 + 3x$; mediana $\\frac{(1 + x) + (1 + 2x)}{2} = 10$, więc $x = 6$.")],
  [
    "29",
    open(
      "29",
      "Rozwiąż nierówność:\n\n$$3x(x + 1) > x^2 + x + 24$$",
      ["(-∞, -4) ∪ (3, +∞)"],
      ["Przekształcenie do $2x^2 + 2x - 24 > 0$ i pierwiastki trójmianu: $x_1 = -4$, $x_2 = 3$.", "Zbiór rozwiązań: $x \\in (-\\infty, -4) \\cup (3, +\\infty)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Rozwiąż równanie:\n\n$$\\frac{6x - 1}{3x - 2} = 3x + 2$$",
      ["-1/3; 1"],
      ["Dla $x \\ne \\frac{2}{3}$: $6x - 1 = (3x + 2)(3x - 2) = 9x^2 - 4$, czyli $9x^2 - 6x - 3 = 0$.", "Rozwiązania: $x_1 = -\\frac{1}{3}$, $x_2 = 1$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Dany jest trójkąt prostokątny, którego przyprostokątne mają długości $a$ i $b$. Punkt $O$ leży na przeciwprostokątnej tego trójkąta i jest środkiem okręgu stycznego do przyprostokątnych tego trójkąta (zobacz rysunek).\n\nWykaż, że promień $r$ tego okręgu jest równy $\\frac{ab}{a + b}$.",
      [],
      [
        "Podział trójkąta odcinkami z $O$ do wierzchołka kąta prostego: $P = \\frac{1}{2}ar + \\frac{1}{2}br$ i $P = \\frac{1}{2}ab$ (albo proporcja z trójkątów podobnych, np. $\\frac{a - r}{r} = \\frac{a}{b}$).",
        "Stąd $ab = r(a + b)$, czyli $r = \\frac{ab}{a + b}$.",
      ],
      { format: "proof", figure: F31 },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Kąt $\\alpha$ jest ostry i $\\sin\\alpha + \\cos\\alpha = \\frac{7}{5}$. Oblicz wartość wyrażenia $2\\sin\\alpha\\cos\\alpha$.",
      ["24/25"],
      ["Podniesienie do kwadratu: $\\sin^2\\alpha + 2\\sin\\alpha\\cos\\alpha + \\cos^2\\alpha = \\frac{49}{25}$.", "$2\\sin\\alpha\\cos\\alpha = \\frac{49}{25} - 1 = \\frac{24}{25}$."],
      { answerLabel: "2\\sin\\alpha\\cos\\alpha =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Dany jest czworokąt $ABCD$, w którym $|BC| = |CD| = |AD| = 13$ (zobacz rysunek). Przekątna $BD$ tego czworokąta ma długość $10$ i jest prostopadła do boku $AD$. Oblicz pole czworokąta $ABCD$.",
      ["125"],
      ["Wysokość trójkąta równoramiennego $BCD$ poprowadzona z $C$: $h^2 = 13^2 - 5^2$, $h = 12$ (albo pole $BCD$ ze wzoru Herona).", "$P_{ABD} = \\frac{1}{2} \\cdot 13 \\cdot 10 = 65$, $P_{BCD} = \\frac{1}{2} \\cdot 10 \\cdot 12 = 60$, $P_{ABCD} = 125$."],
      { answerLabel: "P =", figure: F33 },
    ),
  ],
  [
    "34",
    open(
      "34",
      "Funkcja kwadratowa $f(x) = x^2 + bx + c$ nie ma miejsc zerowych. Wykaż, że $1 + c > b$.",
      [],
      ["Funkcja nie ma miejsc zerowych, a ramiona paraboli są skierowane w górę, więc $f(x) > 0$ dla każdej liczby rzeczywistej $x$.", "W szczególności $f(-1) = 1 - b + c > 0$, czyli $1 + c > b$."],
      { format: "proof" },
    ),
  ],
  [
    "35",
    open(
      "35",
      "Rosnący ciąg arytmetyczny $(a_n)$ jest określony dla każdej liczby naturalnej $n \\ge 1$. Suma pierwszych pięciu wyrazów tego ciągu jest równa $10$. Wyrazy $a_3$, $a_5$, $a_{13}$ tworzą – w podanej kolejności – ciąg geometryczny. Wyznacz wzór na $n$-ty wyraz ciągu arytmetycznego $(a_n)$.",
      [],
      [
        "Równanie z sumy: $\\frac{(a_1 + a_1 + 4r) \\cdot 5}{2} = 10$ (albo zależność z ciągu geometrycznego: $(a_1 + 4r)^2 = (a_1 + 2r)(a_1 + 12r)$).",
        "$a_3 = a_1 + 2r = 2$ (albo układ dwóch równań z $a_1$ i $r$).",
        "Równanie z jedną niewiadomą: $(2 + 2r)^2 = 2(2 + 10r)$, czyli $r^2 - 3r = 0$.",
        "$r = 0$ lub $r = 3$; ciąg jest rosnący, więc $r = 3$ (wtedy $a_1 = -4$).",
        "$a_n = -4 + (n - 1) \\cdot 3 = 3n - 7$.",
      ],
      { format: "symbolic" },
    ),
  ],
];

export const CKE_2021_MARZEC_DIAGNOSTYCZNA: ExamSheet = {
  id: "cke-2021-marzec-diagnostyczna",
  kind: "cke",
  series: "diagnostyczna",
  year: 2021,
  session: "marzec",
  formula: "2015",
  title: "Arkusz diagnostyczny marzec 2021",
  subtitle: "Test diagnostyczny CKE · poziom podstawowy · formuła 2015",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EMAP-P0-100-2103.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EMAP-P0-100-2103-zasady.pdf",
  },
};

export const TOPICS_2021_MARZEC_DIAGNOSTYCZNA: Record<string, string> = {
  "1": "wzory-skroconego-mnozenia", "2": "logarytmy", "3": "potegi-i-pierwiastki", "4": "potegi-i-pierwiastki",
  "5": "uklady-rownan", "6": "rownania-wymierne", "7": "nierownosci-liniowe", "8": "funkcja-liniowa", "9": "wykres-funkcji",
  "10": "wykres-funkcji", "11": "ciagi", "12": "ciagi", "13": "okrag-i-kolo", "14": "ciagi", "15": "ciagi",
  "16": "trojkaty-i-czworokaty", "17": "trojkaty-i-czworokaty", "18": "punkty-i-proste", "19": "trygonometria",
  "20": "trygonometria", "21": "punkty-i-proste", "22": "punkty-i-proste", "23": "trojkaty-i-czworokaty",
  "24": "geometria-przestrzenna", "25": "geometria-przestrzenna", "26": "kombinatoryka", "27": "prawdopodobienstwo",
  "28": "statystyka", "29": "nierownosci-kwadratowe", "30": "rownania-wymierne", "31": "okrag-i-kolo", "32": "trygonometria",
  "33": "trojkaty-i-czworokaty", "34": "funkcja-kwadratowa", "35": "ciagi",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2021_MARZEC_DIAGNOSTYCZNA: Record<string, CkeHelp> = {
  [id("1")]: h(["Rozwiń kwadrat różnicy: $(p - q)^2 = p^2 - 2pq + q^2$.", "$\\sqrt{6} \\cdot \\sqrt{2} = \\sqrt{12} = 2\\sqrt{3}$."]),
  [id("2")]: h(["Zapisz $4 = 2^2$ i $\\frac{1}{2} = 2^{-1}$.", "$\\log_5 a^k = k\\log_5 a$."]),
  [id("3")]: h(["Po podwyżce o $40\\%$ cena to $1{,}4$ ceny początkowej.", "Podziel $106{,}40$ przez $1{,}4$."], "Odjęcie $40\\%$ od nowej ceny nie da ceny sprzed podwyżki."),
  [id("4")]: h(["Zapisz pierwiastki jako potęgi: $\\sqrt{b} = b^{\\frac{1}{2}}$, $\\sqrt[4]{b} = b^{\\frac{1}{4}}$.", "Przy potęgowaniu potęgi wykładniki się mnoży."]),
  [id("5")]: h(["Podstaw $x = 1$, $y = -3$ do obu równań.", "Pierwsze daje dwie wartości $a$ – drugie wybiera jedną."]),
  [id("6")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "$x^2 - 1 = 0$ ma dwa rozwiązania."]),
  [id("7")]: h(["Pomnóż obie strony przez $2$.", "Zbierz wyrazy z $x$ po jednej stronie."]),
  [id("8")]: h(["Kiedy funkcja liniowa w ogóle ma wartość najmniejszą?", "Rosnąca i malejąca przyjmują dowolnie małe wartości."]),
  [id("9")]: h(["Puste kółko – punkt nie należy do wykresu.", "Sprawdź po kolei każde zdanie na rysunku."]),
  [id("10")]: h(["Podstaw $x = 1$ do licznika i mianownika.", "$2 \\cdot 1^2 + 1 = 3$."]),
  [id("11")]: h(["W ciągu geometrycznym $y^2 = xz$.", "Iloczyn $xyz$ zapisz za pomocą samego $y$."]),
  [id("12")]: h(["$a_n = a_1 + (n - 1)r$.", "Policz $a_2$ i $a_4$."]),
  [id("13")]: h(["$|OA| = |OC|$ – trójkąt $AOC$ jest równoramienny.", "Kąt wpisany jest połową kąta środkowego opartego na tym samym łuku."]),
  [id("14")]: h(["Ciąg arytmetyczny ma stałą różnicę kolejnych wyrazów.", "Policz $b_{n+1} - b_n$."]),
  [id("15")]: h(["Podstaw $n = 3$.", "$(-2)^3 = -8$."]),
  [id("16")]: h(["Średnica okręgu wpisanego w romb to wysokość rombu.", "$h = a\\sin 60°$."]),
  [id("17")]: h(["Wysokości trójkąta równobocznego przecinają się w $\\frac{2}{3}$ wysokości licząc od wierzchołka.", "Trójkąty $CDE$ i $CAB$ są podobne – stosunek pól to kwadrat skali."], "Stosunek pól to kwadrat stosunku długości, nie sam stosunek."),
  [id("18")]: h(["Środek odcinka: średnie współrzędnych końców.", "Odległość: $\\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$."]),
  [id("19")]: h(["Jedynka trygonometryczna: $\\sin^2\\alpha + \\cos^2\\alpha = 1$.", "Dla kąta ostrego cosinus jest dodatni."]),
  [id("20")]: h(["Zaznacz punkty – trójkąt $OMN$ ma kąt prosty przy $M$.", "Tangens: przyprostokątna naprzeciw kąta przez przyległą."]),
  [id("21")]: h(["Proste prostopadłe: iloczyn współczynników kierunkowych to $-1$.", "$3a \\cdot 2 = -1$."]),
  [id("22")]: h(["Podstawy trapezu są równoległe – ten sam współczynnik kierunkowy.", "Podstaw punkt $C$."]),
  [id("23")]: h(["Opuść wysokości z $C$ i $D$ – odcinek przy podstawie ma długość $\\frac{a - b}{2}$.", "W trójkącie z kątem $30°$: $h = \\frac{a - b}{2}\\operatorname{tg} 30°$."]),
  [id("24")]: h(["Przekątna sześcianu o krawędzi $a$ to $a\\sqrt{3}$.", "$V = a^3$."]),
  [id("25")]: h(["Pole podstawy zależy od kwadratu krawędzi.", "$V = \\frac{1}{3}P_p H$, a $H$ jest wspólne."]),
  [id("26")]: h(["Cyfra jedności jest parzysta – siódemka może stać tylko na miejscu setek albo dziesiątek.", "Policz oba przypadki osobno: na pozostałych miejscach nie może być $7$."], "Na miejscu setek nie ma zera."),
  [id("27")]: h(["Liczb dwucyfrowych jest $90$.", "Podzielne przez $5$: $10, 15, \\ldots, 95$."]),
  [id("28")]: h(["Ustaw liczby od najmniejszej – $x > 0$.", "Mediana czterech liczb to średnia dwóch środkowych."]),
  [id("29")]: h(["Przenieś wszystko na lewą stronę i uprość.", "Wyznacz pierwiastki trójmianu i odczytaj, gdzie parabola jest nad osią."]),
  [id("30")]: h(["Założenie: $x \\ne \\frac{2}{3}$; pomnóż obie strony przez $3x - 2$.", "Po prawej stronie wyjdzie różnica kwadratów."]),
  [id("32")]: h(["Podnieś obie strony równości do kwadratu.", "Skorzystaj z $\\sin^2\\alpha + \\cos^2\\alpha = 1$."]),
  [id("33")]: h(["Przekątna $BD$ dzieli czworokąt na trójkąt prostokątny i równoramienny.", "Wysokość trójkąta $BCD$ policz z twierdzenia Pitagorasa."]),
};
