import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ChoiceQuestion, ExamSheet, ExamTask } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2015 (formuła 2015, 50 pkt, 170 min) – arkusz MMA-P1_1P-152, wersja I.
// Pierwsza matura w formule 2015. Treść przepisana z PDF CKE, klucz (wersja I) i schematy z „Zasad oceniania”.
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zad. 1 (rysunki A–D) jako zadanie
// „wybierz rysunek”; zadania otwarte – schemat CKE jako kolejne kroki po 1 pkt.

const LABEL = "Matura CKE · maj 2015";
const id = (n: string) => `cke-2015-maj-${n}`;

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

// ── Rysunki ──

// 1: przedział na osi liczbowej (końce pełne albo puste)
function segment(a: number, b: number, closedEnds: boolean): Plot {
  return {
    axes: false,
    x: [-7, 7.4],
    y: [-1.1, 0.9],
    lines: [
      [
        [-6.8, 0],
        [7.1, 0],
      ],
      [
        [6.8, 0.15],
        [7.1, 0],
        [6.8, -0.15],
      ],
      [
        [a, 0],
        [a, 0.5],
        [b, 0.5],
        [b, 0],
      ],
    ],
    dots: [
      { at: [a, 0], ...(closedEnds ? {} : { open: true }) },
      { at: [b, 0], ...(closedEnds ? {} : { open: true }) },
    ],
    labels: [label([a, -0.65], a < 0 ? `−${-a}` : String(a)), label([b, -0.65], String(b)), label([7.1, -0.55], "x")],
  };
}

// 8: wykres funkcji f na ⟨−3, 4⟩
const F8: Plot = {
  x: [-4.5, 5.5],
  y: [-3.5, 3.5],
  lines: [
    [
      [-3, -1],
      [-2, -1],
      [-1, 0],
      [0, -2],
    ],
    [
      [0, 2],
      [1, 2],
      [2, -1],
      [4, -1],
    ],
  ],
  dots: [{ at: [-3, -1] }, { at: [0, -2], open: true }, { at: [0, 2], open: true }, { at: [4, -1] }],
};

// 14: prosta przez (0, 0) i P = (−4, 5), α – kąt nachylenia do osi Ox
const a14 = Math.atan2(5, -4);
const F14: Plot = {
  x: [-5.5, 5.5],
  y: [-1.5, 6.5],
  lines: [
    [
      [-4.4, 5.5],
      [0.8, -1],
    ],
  ],
  fills: [[[0, 0], ...Array.from({ length: 17 }, (_, i): Point => [0.7 * Math.cos((a14 * i) / 16), 0.7 * Math.sin((a14 * i) / 16)])]],
  dots: [{ at: [-4, 5] }],
  labels: [label([-3.6, 5.4], "P"), label([0.7, 0.55], "α")],
};

// 21: graniastosłup prawidłowy czworokątny EFGHIJKL, O – środek podstawy EFGH, trójkąt EGL
const q = (x: number, y: number, z: number): Point => [x + 0.5 * y, z + 0.4 * y];
const E21 = q(0, 0, 0);
const F21p = q(2.4, 0, 0);
const G21 = q(2.4, 2.4, 0);
const H21 = q(0, 2.4, 0);
const I21 = q(0, 0, 5);
const J21 = q(2.4, 0, 5);
const K21 = q(2.4, 2.4, 5);
const L21 = q(0, 2.4, 5);
const O21 = q(1.2, 1.2, 0);
const F21: Plot = {
  axes: false,
  x: [-0.6, 4.4],
  y: [-0.7, 6.6],
  lines: [
    [E21, F21p, G21, K21, L21, I21, E21],
    [I21, J21, K21],
    [J21, F21p],
    [E21, L21, G21],
    [L21, O21],
  ],
  guides: [[E21, H21, G21], [H21, L21], [E21, G21], [H21, F21p]],
  labels: [
    label([E21[0] - 0.25, E21[1] - 0.25], "E"),
    label([F21p[0] + 0.15, F21p[1] - 0.25], "F"),
    label([G21[0] + 0.25, G21[1]], "G"),
    label([H21[0] - 0.25, H21[1] + 0.15], "H"),
    label([I21[0] - 0.25, I21[1]], "I"),
    label([J21[0] + 0.25, J21[1]], "J"),
    label([K21[0] + 0.25, K21[1] + 0.1], "K"),
    label([L21[0] - 0.2, L21[1] + 0.2], "L"),
    label([O21[0] + 0.05, O21[1] - 0.3], "O"),
  ],
};

// 28: kwadrat ABCD, E – środek, K i M – środki AE i EC, L i N na BD (|BL| = |BE|/3, |DN| = |DE|/3)
const sq = 3;
const A28: Point = [0, 0];
const B28: Point = [sq, 0];
const C28: Point = [sq, sq];
const D28: Point = [0, sq];
const E28: Point = [sq / 2, sq / 2];
const K28: Point = [sq / 4, sq / 4];
const M28: Point = [(3 * sq) / 4, (3 * sq) / 4];
const L28: Point = [B28[0] - sq / 6, sq / 6];
const N28: Point = [sq / 6, D28[1] - sq / 6];
const F28: Plot = {
  axes: false,
  x: [-0.5, 3.5],
  y: [-0.5, 3.5],
  lines: [[A28, B28, C28, D28, A28], [A28, C28], [B28, D28], [K28, L28, M28, N28, K28]],
  dots: [{ at: E28 }, { at: K28 }, { at: L28 }, { at: M28 }, { at: N28 }],
  labels: [
    label([-0.2, -0.2], "A"),
    label([3.2, -0.2], "B"),
    label([3.2, 3.2], "C"),
    label([-0.2, 3.2], "D"),
    label([1.5, 1.2], "E"),
    label([0.65, 0.5], "K"),
    label([2.75, 0.55], "L"),
    label([2.45, 2.4], "M"),
    label([0.6, 2.75], "N"),
  ],
};

// ── Zadania ──

const TASKS: [string, ExamTask][] = [
  [
    "1",
    choice("1", 1, {
      prompt: "Wskaż rysunek, na którym przedstawiono przedział, będący zbiorem wszystkich rozwiązań nierówności $-4 \\le x - 1 \\le 4$.",
      options: [
        { key: "A", figure: segment(-5, 3, false) },
        { key: "B", figure: segment(-3, 5, false) },
        { key: "C", figure: segment(-3, 5, true) },
        { key: "D", figure: segment(-5, 3, true) },
      ],
      blanks: [{ label: "Rysunek", answer: ["C"] }],
      explanation: "Dodając $1$: $-3 \\le x \\le 5$ – przedział domknięty $\\langle -3, 5\\rangle$.",
    }),
  ],
  [
    "2",
    closed(
      "2",
      "Dane są liczby $a = -\\frac{1}{27}$, $b = \\log_{\\frac{1}{4}} 64$, $c = \\log_{\\frac{1}{3}} 27$. Iloczyn $abc$ jest równy",
      ["$-9$", "$-\\frac{1}{3}$", "$\\frac{1}{3}$", "$3$"],
      "B",
      "$b = -3$, $c = -3$, więc $abc = -\\frac{1}{27} \\cdot 9 = -\\frac{1}{3}$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Kwotę $1000$ zł ulokowano w banku na roczną lokatę oprocentowaną w wysokości $4\\%$ w stosunku rocznym. Po zakończeniu lokaty od naliczonych odsetek odprowadzany jest podatek w wysokości $19\\%$. Maksymalna kwota, jaką po upływie roku będzie można wypłacić z banku, jest równa",
      [
        "$1000 \\cdot \\left(1 - \\frac{81}{100} \\cdot \\frac{4}{100}\\right)$",
        "$1000 \\cdot \\left(1 + \\frac{19}{100} \\cdot \\frac{4}{100}\\right)$",
        "$1000 \\cdot \\left(1 + \\frac{81}{100} \\cdot \\frac{4}{100}\\right)$",
        "$1000 \\cdot \\left(1 - \\frac{19}{100} \\cdot \\frac{4}{100}\\right)$",
      ],
      "C",
      "Po podatku zostaje $81\\%$ odsetek: $1000 + 0{,}81 \\cdot 0{,}04 \\cdot 1000$.",
    ),
  ],
  ["4", closed("4", "Równość $\\frac{m}{5 - \\sqrt{5}} = \\frac{5 + \\sqrt{5}}{5}$ zachodzi dla", ["$m = 5$", "$m = 4$", "$m = 1$", "$m = -5$"], "B", "$m = \\frac{(5 + \\sqrt{5})(5 - \\sqrt{5})}{5} = \\frac{20}{5} = 4$.")],
  [
    "5",
    closed(
      "5",
      "Układ równań $\\begin{cases} x - y = 3 \\\\ 2x + 0{,}5y = 4 \\end{cases}$ opisuje w układzie współrzędnych na płaszczyźnie",
      ["zbiór pusty.", "dokładnie jeden punkt.", "dokładnie dwa różne punkty.", "zbiór nieskończony."],
      "B",
      "Proste o różnych współczynnikach kierunkowych ($1$ i $-4$) przecinają się w jednym punkcie.",
    ),
  ],
  ["6", closed("6", "Suma wszystkich pierwiastków równania $(x + 3)(x + 7)(x - 11) = 0$ jest równa", ["$-1$", "$21$", "$1$", "$-21$"], "C", "$-3 - 7 + 11 = 1$.")],
  [
    "7",
    closed(
      "7",
      "Równanie $\\frac{x - 1}{x + 1} = x - 1$",
      ["ma dokładnie jedno rozwiązanie: $x = 1$.", "ma dokładnie jedno rozwiązanie: $x = 0$.", "ma dokładnie jedno rozwiązanie: $x = -1$.", "ma dokładnie dwa rozwiązania: $x = 0$, $x = 1$."],
      "D",
      "$x - 1 = (x - 1)(x + 1)$, czyli $(x - 1)x = 0$: $x = 0$ lub $x = 1$ (oba w dziedzinie).",
    ),
  ],
  [
    "8",
    closed(
      "8",
      "Na rysunku przedstawiono wykres funkcji $f$.\n\nZbiorem wartości funkcji $f$ jest",
      ["$(-2, 2)$", "$\\langle -2, 2)$", "$\\langle -2, 2\\rangle$", "$(-2, 2\\rangle$"],
      "D",
      "Wartość $2$ jest przyjmowana (np. $f(1) = 2$), wartość $-2$ – nie (pusty punkt $(0, -2)$).",
      F8,
    ),
  ],
  ["9", closed("9", "Na wykresie funkcji liniowej określonej wzorem $f(x) = (m - 1)x + 3$ leży punkt $S = (5, -2)$. Zatem", ["$m = -1$", "$m = 0$", "$m = 1$", "$m = 2$"], "B", "$-2 = 5(m - 1) + 3$, czyli $m - 1 = -1$.")],
  [
    "10",
    closed(
      "10",
      "Funkcja liniowa $f$ określona wzorem $f(x) = 2x + b$ ma takie samo miejsce zerowe, jakie ma funkcja liniowa $g(x) = -3x + 4$. Stąd wynika, że",
      ["$b = 4$", "$b = -\\frac{3}{2}$", "$b = -\\frac{8}{3}$", "$b = \\frac{4}{3}$"],
      "C",
      "Miejsce zerowe $g$: $\\frac{4}{3}$; $2 \\cdot \\frac{4}{3} + b = 0$.",
    ),
  ],
  ["11", closed("11", "Funkcja kwadratowa określona jest wzorem $f(x) = x^2 + x + c$. Jeżeli $f(3) = 4$, to", ["$f(1) = -6$", "$f(1) = 0$", "$f(1) = 6$", "$f(1) = 18$"], "A", "$9 + 3 + c = 4$, $c = -8$; $f(1) = 1 + 1 - 8 = -6$.")],
  ["12", closed("12", "Ile liczb całkowitych $x$ spełnia nierówność $\\frac{2}{7} < \\frac{x}{14} < \\frac{4}{3}$?", ["$14$", "$15$", "$16$", "$17$"], "A", "$4 < x < 18\\frac{2}{3}$ – liczby od $5$ do $18$.")],
  ["13", closed("13", "W rosnącym ciągu geometrycznym $(a_n)$, określonym dla $n \\ge 1$, spełniony jest warunek $a_4 = 3a_1$. Iloraz $q$ tego ciągu jest równy", ["$q = \\frac{1}{3}$", "$q = \\frac{1}{\\sqrt[3]{3}}$", "$q = \\sqrt[3]{3}$", "$q = 3$"], "C", "$a_4 = a_1 q^3$, więc $q^3 = 3$.")],
  [
    "14",
    closed(
      "14",
      "Tangens kąta $\\alpha$ zaznaczonego na rysunku jest równy\n\n$P = (-4, 5)$",
      ["$-\\frac{\\sqrt{3}}{3}$", "$-\\frac{4}{5}$", "$-1$", "$-\\frac{5}{4}$"],
      "D",
      "Prosta przez $(0, 0)$ i $(-4, 5)$: $\\operatorname{tg}\\alpha = \\frac{5}{-4}$.",
      F14,
    ),
  ],
  ["15", closed("15", "Jeżeli $0° < \\alpha < 90°$ oraz $\\operatorname{tg}\\alpha = 2\\sin\\alpha$, to", ["$\\cos\\alpha = \\frac{1}{2}$", "$\\cos\\alpha = \\frac{\\sqrt{2}}{2}$", "$\\cos\\alpha = \\frac{\\sqrt{3}}{2}$", "$\\cos\\alpha = 1$"], "A", "$\\frac{\\sin\\alpha}{\\cos\\alpha} = 2\\sin\\alpha$ i $\\sin\\alpha \\ne 0$, więc $\\cos\\alpha = \\frac{1}{2}$.")],
  [
    "16",
    closed("16", "Miara kąta wpisanego w okrąg jest o $20°$ mniejsza od miary kąta środkowego opartego na tym samym łuku. Wynika stąd, że miara kąta wpisanego jest równa", ["$5°$", "$10°$", "$20°$", "$30°$"], "C", "Kąt środkowy jest dwa razy większy: $2\\beta - \\beta = 20°$."),
  ],
  [
    "17",
    closed(
      "17",
      "Pole rombu o obwodzie $8$ jest równe $1$. Kąt ostry tego rombu ma miarę $\\alpha$. Wtedy",
      ["$14° < \\alpha < 15°$", "$29° < \\alpha < 30°$", "$60° < \\alpha < 61°$", "$75° < \\alpha < 76°$"],
      "A",
      "Bok $2$: $4\\sin\\alpha = 1$, $\\sin\\alpha = 0{,}25$ – z tablic $\\alpha \\approx 14{,}5°$.",
    ),
  ],
  [
    "18",
    closed("18", "Prosta $l$ o równaniu $y = m^2x + 3$ jest równoległa do prostej $k$ o równaniu $y = (4m - 4)x - 3$. Zatem", ["$m = 2$", "$m = -2$", "$m = -2 - 2\\sqrt{2}$", "$m = 2 + 2\\sqrt{2}$"], "A", "$m^2 = 4m - 4$, czyli $(m - 2)^2 = 0$."),
  ],
  [
    "19",
    closed("19", "Proste o równaniach: $y = 2mx - m^2 - 1$ oraz $y = 4m^2x + m^2 + 1$ są prostopadłe dla", ["$m = -\\frac{1}{2}$", "$m = \\frac{1}{2}$", "$m = 1$", "$m = 2$"], "A", "$2m \\cdot 4m^2 = -1$, czyli $m^3 = -\\frac{1}{8}$."),
  ],
  [
    "20",
    closed(
      "20",
      "Dane są punkty $M = (-2, 1)$ i $N = (-1, 3)$. Punkt $K$ jest środkiem odcinka $MN$. Obrazem punktu $K$ w symetrii względem początku układu współrzędnych jest punkt",
      ["$K' = \\left(2, -\\frac{3}{2}\\right)$", "$K' = \\left(2, \\frac{3}{2}\\right)$", "$K' = \\left(\\frac{3}{2}, 2\\right)$", "$K' = \\left(\\frac{3}{2}, -2\\right)$"],
      "D",
      "$K = \\left(-\\frac{3}{2}, 2\\right)$, a symetria względem $(0, 0)$ zmienia znaki obu współrzędnych.",
    ),
  ],
  [
    "21",
    closed(
      "21",
      "W graniastosłupie prawidłowym czworokątnym $EFGHIJKL$ wierzchołki $E$, $G$, $L$ połączono odcinkami (tak jak na rysunku).\n\nWskaż kąt między wysokością $OL$ trójkąta $EGL$ i płaszczyzną podstawy tego graniastosłupa.",
      ["$\\sphericalangle HOL$", "$\\sphericalangle OGL$", "$\\sphericalangle HLO$", "$\\sphericalangle OHL$"],
      "A",
      "Rzutem odcinka $OL$ na podstawę jest $OH$ ($LH$ jest krawędzią boczną, prostopadłą do podstawy) – kąt $HOL$.",
      F21,
    ),
  ],
  ["22", closed("22", "Przekrojem osiowym stożka jest trójkąt równoboczny o boku długości $6$. Objętość tego stożka jest równa", ["$27\\pi\\sqrt{3}$", "$9\\pi\\sqrt{3}$", "$18\\pi$", "$6\\pi$"], "B", "$r = 3$, $h = 3\\sqrt{3}$: $V = \\frac{1}{3}\\pi \\cdot 9 \\cdot 3\\sqrt{3} = 9\\pi\\sqrt{3}$.")],
  [
    "23",
    closed(
      "23",
      "Każda krawędź graniastosłupa prawidłowego trójkątnego ma długość równą $8$. Pole powierzchni całkowitej tego graniastosłupa jest równe",
      ["$\\frac{8^2}{3}\\left(\\frac{\\sqrt{3}}{2} + 3\\right)$", "$8^2 \\cdot \\sqrt{3}$", "$\\frac{8^2\\sqrt{6}}{3}$", "$8^2\\left(\\frac{\\sqrt{3}}{2} + 3\\right)$"],
      "D",
      "$2 \\cdot \\frac{8^2\\sqrt{3}}{4} + 3 \\cdot 8^2 = 8^2\\left(\\frac{\\sqrt{3}}{2} + 3\\right)$.",
    ),
  ],
  [
    "24",
    closed(
      "24",
      "Średnia arytmetyczna zestawu danych:\n\n$$2, 4, 7, 8, 9$$\n\njest taka sama jak średnia arytmetyczna zestawu danych:\n\n$$2, 4, 7, 8, 9, x.$$\n\nWynika stąd, że",
      ["$x = 0$", "$x = 3$", "$x = 5$", "$x = 6$"],
      "D",
      "Średnia pierwszego zestawu to $6$; dopisanie liczby równej średniej jej nie zmienia.",
    ),
  ],
  [
    "25",
    closed(
      "25",
      "W każdym z trzech pojemników znajduje się para kul, z których jedna jest czerwona, a druga – niebieska. Z każdego pojemnika losujemy jedną kulę. Niech $p$ oznacza prawdopodobieństwo zdarzenia polegającego na tym, że dokładnie dwie z trzech wylosowanych kul będą czerwone. Wtedy",
      ["$p = \\frac{1}{4}$", "$p = \\frac{3}{8}$", "$p = \\frac{1}{2}$", "$p = \\frac{2}{3}$"],
      "B",
      "$|\\Omega| = 8$, dokładnie dwie czerwone – $3$ wyniki.",
    ),
  ],
  [
    "26",
    open(
      "26",
      "Rozwiąż nierówność $2x^2 - 4x > (x + 3)(x - 2)$.",
      ["(-∞, 2) ∪ (3, +∞)"],
      ["$x^2 - 5x + 6 > 0$, pierwiastki $2$ i $3$.", "$x \\in (-\\infty, 2) \\cup (3, +\\infty)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "27",
    open(
      "27",
      "Wykaż, że dla każdej liczby rzeczywistej $x$ i dla każdej liczby rzeczywistej $y$ prawdziwa jest nierówność $4x^2 - 8xy + 5y^2 \\ge 0$.",
      [],
      ["$4x^2 - 8xy + 5y^2 = (2x - 2y)^2 + y^2$.", "Suma kwadratów jest nieujemna – nierówność jest prawdziwa."],
      { format: "proof" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Dany jest kwadrat $ABCD$. Przekątne $AC$ i $BD$ przecinają się w punkcie $E$. Punkty $K$ i $M$ są środkami odcinków – odpowiednio – $AE$ i $EC$. Punkty $L$ i $N$ leżą na przekątnej $BD$ tak, że $|BL| = \\frac{1}{3}|BE|$ i $|DN| = \\frac{1}{3}|DE|$ (zobacz rysunek).\n\nWykaż, że stosunek pola czworokąta $KLMN$ do pola kwadratu $ABCD$ jest równy $1 : 3$.",
      [],
      [
        "Przekątne $KM$ i $LN$ czworokąta $KLMN$ są prostopadłe: $|KM| = \\frac{1}{2}|AC|$, $|LN| = \\frac{2}{3}|BD|$.",
        "$P_{KLMN} = \\frac{1}{2}|KM| \\cdot |LN| = \\frac{1}{3} \\cdot \\frac{1}{2}|AC| \\cdot |BD| = \\frac{1}{3}P_{ABCD}$.",
      ],
      { format: "proof", figure: F28 },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Oblicz najmniejszą i największą wartość funkcji kwadratowej $f(x) = x^2 - 6x + 3$ w przedziale $\\langle 0, 4\\rangle$.\n\n(W aplikacji wpisz najmniejszą i największą wartość, oddzielone średnikiem.)",
      ["-6; 3"],
      ["Wierzchołek $p = 3 \\in \\langle 0, 4\\rangle$, $f(3) = -6$ – najmniejsza wartość.", "$f(0) = 3$, $f(4) = -5$ – największa wartość $3$."],
      { answerLabel: "f_{\\min};\\ f_{\\max} =" },
    ),
  ],
  [
    "30",
    open(
      "30",
      "W układzie współrzędnych są dane punkty $A = (-43, -12)$, $B = (50, 19)$. Prosta $AB$ przecina oś $Ox$ w punkcie $P$. Oblicz pierwszą współrzędną punktu $P$.",
      ["-7"],
      ["Prosta $AB$: współczynnik $\\frac{31}{93} = \\frac{1}{3}$, $y = \\frac{1}{3}(x + 43) - 12$.", "$y = 0$: $x + 43 = 36$, czyli $x = -7$."],
      { answerLabel: "x_P =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Jeżeli do licznika i do mianownika nieskracalnego dodatniego ułamka dodamy połowę jego licznika, to otrzymamy $\\frac{4}{7}$, a jeżeli do licznika i do mianownika dodamy $1$, to otrzymamy $\\frac{1}{2}$. Wyznacz ten ułamek.",
      ["8/17"],
      ["Układ równań: $\\frac{a + \\frac{a}{2}}{b + \\frac{a}{2}} = \\frac{4}{7}$ i $\\frac{a + 1}{b + 1} = \\frac{1}{2}$.", "$a = 8$, $b = 17$ – ułamek $\\frac{8}{17}$."],
    ),
  ],
  [
    "32",
    open(
      "32",
      "Wysokość graniastosłupa prawidłowego czworokątnego jest równa $16$. Przekątna graniastosłupa jest nachylona do płaszczyzny jego podstawy pod kątem, którego cosinus jest równy $\\frac{3}{5}$. Oblicz pole powierzchni całkowitej tego graniastosłupa.",
      ["144 + 384√2"],
      [
        "$\\cos\\alpha = \\frac{3}{5}$, więc $\\operatorname{tg}\\alpha = \\frac{4}{3} = \\frac{16}{d}$.",
        "Przekątna podstawy $d = 12$.",
        "Krawędź podstawy $a = \\frac{12}{\\sqrt{2}} = 6\\sqrt{2}$.",
        "$P_c = 2 \\cdot 72 + 4 \\cdot 6\\sqrt{2} \\cdot 16 = 144 + 384\\sqrt{2}$.",
      ],
      { answerLabel: "P_c =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Wśród $115$ osób przeprowadzono badania ankietowe, związane z zakupami w pewnym kiosku. W poniższej tabeli przedstawiono informacje o tym, ile osób kupiło bilety tramwajowe ulgowe oraz ile osób kupiło bilety tramwajowe normalne.\n\n$$\\begin{array}{|c|c|} \\hline \\text{Rodzaj biletów} & \\text{Liczba osób} \\\\ \\hline \\text{ulgowe} & 76 \\\\ \\hline \\text{normalne} & 41 \\\\ \\hline \\end{array}$$\n\nUwaga! $27$ osób spośród ankietowanych kupiło oba rodzaje biletów.\n\nOblicz prawdopodobieństwo zdarzenia polegającego na tym, że osoba losowo wybrana spośród ankietowanych nie kupiła żadnego biletu. Wynik przedstaw w formie nieskracalnego ułamka.",
      ["5/23"],
      [
        "$|\\Omega| = 115$.",
        "Kupiło co najmniej jeden bilet: $76 + 41 - 27 = 90$ osób.",
        "Nie kupiło żadnego: $115 - 90 = 25$.",
        "$P = \\frac{25}{115} = \\frac{5}{23}$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "W nieskończonym ciągu arytmetycznym $(a_n)$, określonym dla $n \\ge 1$, suma jedenastu początkowych wyrazów tego ciągu jest równa $187$. Średnia arytmetyczna pierwszego, trzeciego i dziewiątego wyrazu tego ciągu, jest równa $12$. Wyrazy $a_1, a_3, a_k$ ciągu $(a_n)$, w podanej kolejności, tworzą nowy ciąg – trzywyrazowy ciąg geometryczny $(b_n)$. Oblicz $k$.",
      ["11"],
      [
        "$S_{11} = \\frac{2a_1 + 10r}{2} \\cdot 11 = 187$, czyli $a_1 + 5r = 17$.",
        "$\\frac{a_1 + a_1 + 2r + a_1 + 8r}{3} = 12$, czyli $3a_1 + 10r = 36$.",
        "$a_1 = 2$, $r = 3$, więc $a_3 = 8$.",
        "Ciąg geometryczny $2, 8, a_k$: $a_k = 32$.",
        "$2 + 3(k - 1) = 32$, więc $k = 11$.",
      ],
      { answerLabel: "k =" },
    ),
  ],
];

export const CKE_2015_MAJ: ExamSheet = {
  id: "cke-2015-maj",
  kind: "cke",
  year: 2015,
  session: "maj",
  title: "Matura maj 2015",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/MMA-P1_1P-152.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/odpowiedzi/MMA-P1-N.pdf",
  },
};

export const TOPICS_2015_MAJ: Record<string, string> = {
  "1": "nierownosci-liniowe", "2": "logarytmy", "3": "potegi-i-pierwiastki", "4": "potegi-i-pierwiastki", "5": "uklady-rownan",
  "6": "rownania-wymierne", "7": "rownania-wymierne", "8": "wykres-funkcji", "9": "funkcja-liniowa", "10": "funkcja-liniowa",
  "11": "funkcja-kwadratowa", "12": "nierownosci-liniowe", "13": "ciagi", "14": "funkcja-liniowa", "15": "trygonometria",
  "16": "okrag-i-kolo", "17": "trygonometria", "18": "punkty-i-proste", "19": "punkty-i-proste", "20": "punkty-i-proste",
  "21": "geometria-przestrzenna", "22": "geometria-przestrzenna", "23": "geometria-przestrzenna", "24": "statystyka",
  "25": "prawdopodobienstwo", "26": "nierownosci-kwadratowe", "27": "wzory-skroconego-mnozenia", "28": "trojkaty-i-czworokaty",
  "29": "funkcja-kwadratowa", "30": "punkty-i-proste", "31": "uklady-rownan", "32": "geometria-przestrzenna",
  "33": "prawdopodobienstwo", "34": "ciagi",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2015_MAJ: Record<string, CkeHelp> = {
  [id("2")]: h(["$\\left(\\frac{1}{4}\\right)^{-3} = 64$ i $\\left(\\frac{1}{3}\\right)^{-3} = 27$.", "Policz iloczyn $-\\frac{1}{27} \\cdot b \\cdot c$."]),
  [id("3")]: h(["Odsetki: $4\\%$ z $1000$ zł; podatek zabiera $19\\%$ odsetek.", "Zostaje $81\\%$ odsetek – dolicz je do kapitału."], "Podatek liczy się od odsetek, a nie od całej kwoty."),
  [id("4")]: h(["Pomnóż obie strony przez $5 - \\sqrt{5}$.", "$(5 + \\sqrt{5})(5 - \\sqrt{5}) = 25 - 5$."]),
  [id("5")]: h(["Każde równanie opisuje prostą.", "Porównaj współczynniki kierunkowe obu prostych."]),
  [id("6")]: h(["Pierwiastki: $x = -3$, $x = -7$, $x = 11$.", "Dodaj je."], "Pierwiastkiem czynnika $x + 3$ jest $-3$, nie $3$."),
  [id("7")]: h(["Pomnóż przez $x + 1$ (dla $x \\ne -1$).", "$(x - 1) - (x - 1)(x + 1) = 0$ – wyłącz $(x - 1)$."], "Nie dziel przez $x - 1$ – zgubisz rozwiązanie $x = 1$."),
  [id("8")]: h(["Zbiór wartości – patrz na oś $Oy$.", "Puste kropki: czy wartość jest osiągana w innym punkcie wykresu?"]),
  [id("9")]: h(["Punkt $S$ leży na wykresie: $f(5) = -2$.", "Podstaw i wyznacz $m$."]),
  [id("10")]: h(["Policz miejsce zerowe $g$.", "To samo $x$ ma zerować $f$."]),
  [id("11")]: h(["Z warunku $f(3) = 4$ wyznacz $c$.", "Potem policz $f(1)$."]),
  [id("12")]: h(["Pomnóż nierówność przez $14$.", "Policz liczby całkowite między $4$ a $18\\frac{2}{3}$."], "Krańce nie należą do rozwiązania – nierówności ostre."),
  [id("13")]: h(["$a_4 = a_1 q^3$.", "$q^3 = 3$."]),
  [id("14")]: h(["Prosta przechodzi przez $(0, 0)$ i $P$.", "Tangens kąta nachylenia = współczynnik kierunkowy."]),
  [id("15")]: h(["$\\operatorname{tg}\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}$.", "Podziel obie strony przez $\\sin\\alpha \\ne 0$."]),
  [id("16")]: h(["Kąt środkowy jest dwa razy większy od wpisanego.", "$2\\beta - \\beta = 20°$."]),
  [id("17")]: h(["Obwód $8$ – bok rombu $2$.", "Pole rombu: $a^2\\sin\\alpha = 1$ – odczytaj kąt z tablic."]),
  [id("18")]: h(["Proste równoległe – równe współczynniki kierunkowe.", "$m^2 = 4m - 4$."]),
  [id("19")]: h(["Proste prostopadłe – iloczyn współczynników $-1$.", "$2m \\cdot 4m^2 = -1$."]),
  [id("20")]: h(["Środek odcinka – średnie współrzędnych.", "Symetria względem początku układu: $(x, y) \\to (-x, -y)$."]),
  [id("21")]: h(["Kąt prostej z płaszczyzną: kąt z jej rzutem na płaszczyznę.", "Rzut punktu $L$ na podstawę to $H$."]),
  [id("22")]: h(["Promień podstawy $3$, wysokość – wysokość trójkąta równobocznego.", "$V = \\frac{1}{3}\\pi r^2 h$."]),
  [id("23")]: h(["Dwie podstawy – trójkąty równoboczne o boku $8$.", "Trzy ściany boczne – kwadraty $8 \\times 8$."]),
  [id("24")]: h(["Policz średnią pierwszego zestawu.", "Jaką liczbę dopisać, by średnia się nie zmieniła?"]),
  [id("25")]: h(["Wszystkich wyników jest $2^3$.", "Dokładnie dwie czerwone – która z trzech kul jest niebieska?"]),
  [id("26")]: h(["Wymnóż prawą stronę i przenieś wszystko na lewo.", "$x^2 - 5x + 6 > 0$."]),
  [id("29")]: h(["Sprawdź, czy wierzchołek paraboli leży w przedziale.", "Porównaj wartość w wierzchołku z wartościami na końcach przedziału."]),
  [id("30")]: h(["Wyznacz równanie prostej $AB$.", "Punkt $P$ ma drugą współrzędną $0$."]),
  [id("31")]: h(["Oznacz ułamek $\\frac{a}{b}$ i zapisz dwa równania.", "Z drugiego: $b = 2a + 1$ – podstaw do pierwszego."]),
  [id("32")]: h(["Z cosinusa policz tangens kąta nachylenia przekątnej.", "$\\operatorname{tg}\\alpha = \\frac{H}{d}$, gdzie $d$ – przekątna podstawy."]),
  [id("33")]: h(["Ile osób kupiło co najmniej jeden bilet? Zasada włączeń i wyłączeń.", "$76 + 41 - 27$."]),
  [id("34")]: h(["$S_{11} = 11 a_6$ – stąd $a_1 + 5r = 17$.", "Druga równość z średniej; potem warunek ciągu geometrycznego $a_3^2 = a_1 \\cdot a_k$."]),
};
