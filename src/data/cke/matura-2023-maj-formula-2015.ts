import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2023 – FORMUŁA 2015 (dla absolwentów starszej podstawy programowej),
// arkusz EMAP-P0-100-2305, wersja A (36 zadań, 46 pkt, 170 min). Treść przepisana z PDF CKE, klucz (wersja A)
// i schematy z „Zasad oceniania”. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zadania otwarte – schemat CKE jako kolejne
// kroki po 1 pkt; w zad. 34 i 36 do sprawdzenia wpisuje się liczby oddzielone średnikiem.

const LABEL = "Matura CKE · maj 2023 · formuła 2015";
const id = (n: string) => `cke-2023-maj-f2015-${n}`;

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

// ── Rysunki ──

// 5: proste y = −x + 2 i y = 2x − 1
const F5: Plot = {
  x: [-5.5, 5.5],
  y: [-3.5, 5.5],
  lines: [
    [
      [-3, 5],
      [5.5, -3.5],
    ],
    [
      [-1.25, -3.5],
      [3.25, 5.5],
    ],
  ],
};

// 10: prosta malejąca, przecina oś Oy powyżej zera (bez skali poza 1)
const F10: Plot = {
  x: [-1.5, 2.5],
  y: [-1.8, 2.8],
  lines: [
    [
      [-0.8, 2.6],
      [1.5, -1.8],
    ],
  ],
  labels: [label([1.2, -0.9], "y = f(x)", "start")],
};

// 11–13: wykres funkcji f
const F11: Plot = {
  x: [-6.5, 5.5],
  y: [-3.5, 5.6],
  lines: [
    [
      [-6, 2],
      [-3, 2],
    ],
    [
      [-3, -3],
      [1, 1],
    ],
    [
      [1, 5],
      [2, 5],
      [5, 3],
    ],
  ],
  dots: [{ at: [-6, 2] }, { at: [-3, 2], open: true }, { at: [-3, -3] }, { at: [1, 1] }, { at: [1, 5], open: true }, { at: [5, 3] }],
};

// 17: kąt α – ramię na dodatniej półosi Ox, drugie przez P = (−3, 1)
const a17 = Math.atan2(1, -3);
const F17: Plot = {
  x: [-3.5, 3.5],
  y: [-1.2, 2.5],
  lines: [
    [
      [3, 0],
      [0, 0],
      [-3.4, 3.4 / 3],
    ],
  ],
  fills: [[[0, 0], ...Array.from({ length: 17 }, (_, i): Point => [0.5 * Math.cos((a17 * i) / 16), 0.5 * Math.sin((a17 * i) / 16)])]],
  dots: [{ at: [-3, 1] }],
  labels: [label([-2.4, 1.6], "P = (−3, 1)"), label([0.2, 0.65], "α")],
};

// 19: A, B, C na okręgu o środku O, ∢ACO = 70°
const [A19, B19, C19] = [onCircle(250), onCircle(30), onCircle(290)];
const F19: Plot = {
  axes: false,
  x: [-1.3, 1.35],
  y: [-1.3, 1.3],
  lines: [arc(0, 360, 1, [0, 0], 72), [A19, B19, C19, A19], [A19, [0, 0], C19]],
  dots: [{ at: [0, 0] }, { at: A19 }, { at: B19 }, { at: C19 }],
  labels: [
    label([A19[0] - 0.05, A19[1] - 0.15], "A"),
    label([B19[0] + 0.12, B19[1] + 0.05], "B"),
    label([C19[0] + 0.12, C19[1] - 0.08], "C"),
    label([-0.1, 0.12], "O"),
    label([C19[0] - 0.13, C19[1] + 0.2], "70°"),
  ],
};

// 21: styczne w A i B przecinają się w C, ∢AOB = 140°
const A21: Point = [0, -1];
const B21 = onCircle(-90 + 140);
const C21: Point = [Math.tan(rad(70)), -1];
const F21: Plot = {
  axes: false,
  x: [-1.3, 3.4],
  y: [-1.5, 1.5],
  lines: [
    arc(0, 360, 1, [0, 0], 72),
    [
      [-1.2, -1],
      [3.3, -1],
    ],
    [
      [B21[0] - 0.9 * Math.cos(rad(-40)), B21[1] - 0.9 * Math.sin(rad(-40))],
      [C21[0] + 0.4 * Math.cos(rad(-40)), C21[1] + 0.4 * Math.sin(rad(-40))],
    ],
    [A21, [0, 0], B21],
  ],
  dots: [{ at: [0, 0] }, { at: A21 }, { at: B21 }],
  labels: [label([0, -1.3], "A"), label([B21[0] + 0.1, B21[1] + 0.13], "B"), label([C21[0] - 0.05, -1.3], "C"), label([-0.15, 0.1], "O"), label([0.28, -0.3], "140°")],
};

// 22: trójkąt ABC, |BC| = 6, ∢ACB = 150°
const C22: Point = [0, 0];
const A22: Point = [3, 0];
const B22 = onCircle(150, 6, C22);
const F22: Plot = {
  axes: false,
  x: [-5.8, 3.6],
  y: [-0.8, 3.6],
  lines: [[A22, B22, C22, A22]],
  labels: [label([B22[0] - 0.3, B22[1] + 0.2], "B"), label([0, -0.45], "C"), label([3.2, -0.3], "A"), label([-2.4, 1.9], "6"), label([0.7, 0.35], "150°")],
};

// 36: graniastosłup prosty ABCDEF, |AC| = |BC| = 5, |AB| = 8, wysokość podstawy z C – 3, ∢ECB = 60°
const H36 = 5 * Math.sqrt(3);
const s36 = 0.45;
const r = (x: number, y: number, z: number): Point => [(x + 0.5 * y) * s36, (z + 0.35 * y) * s36];
const P36 = { A: r(2, -3, 0), B: r(6, 1, 0), C: r(0, 1, 0), D: r(2, -3, H36), E: r(6, 1, H36), F: r(0, 1, H36) };
const F36: Plot = {
  axes: false,
  x: [-0.6, 4.1],
  y: [-1.2, 4.6],
  lines: [
    [P36.C, P36.A, P36.B, P36.E, P36.F, P36.C],
    [P36.A, P36.D, P36.E],
    [P36.D, P36.F],
  ],
  guides: [[P36.C, P36.B], [P36.C, P36.E]],
  labels: [
    label([P36.A[0], P36.A[1] - 0.3], "A"),
    label([P36.B[0] + 0.2, P36.B[1]], "B"),
    label([P36.C[0] - 0.2, P36.C[1]], "C"),
    label([P36.D[0] + 0.15, P36.D[1] - 0.2], "D"),
    label([P36.E[0] + 0.2, P36.E[1] + 0.1], "E"),
    label([P36.F[0] - 0.2, P36.F[1] + 0.1], "F"),
    label([P36.C[0] + 0.45, P36.C[1] + 0.35], "60°"),
  ],
};

// ── Zadania ──

const T11 = "W układzie współrzędnych $(x, y)$ narysowano wykres funkcji $y = f(x)$ (zobacz rysunek).";

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $\\log_9 27 + \\log_9 3$ jest równa", ["$81$", "$9$", "$4$", "$2$"], "D", "$\\log_9 81 = 2$.")],
  ["2", closed("2", "Liczba $\\sqrt[3]{-\\frac{27}{16}} \\cdot \\sqrt[3]{2}$ jest równa", ["$\\left(-\\frac{3}{2}\\right)$", "$\\frac{3}{2}$", "$\\frac{2}{3}$", "$\\left(-\\frac{2}{3}\\right)$"], "A", "$\\sqrt[3]{-\\frac{27}{8}} = -\\frac{3}{2}$.")],
  [
    "3",
    closed(
      "3",
      "Cenę aparatu fotograficznego obniżono o $15\\%$, a następnie – o $20\\%$ w odniesieniu do ceny obowiązującej w danym momencie. Po tych dwóch obniżkach aparat kosztuje $340$ zł. Przed obiema obniżkami cena tego aparatu była równa",
      ["$500$ zł", "$425$ zł", "$400$ zł", "$375$ zł"],
      "A",
      "$0{,}85 \\cdot 0{,}8 \\cdot x = 0{,}68x = 340$, więc $x = 500$ zł.",
    ),
  ],
  ["4", closed("4", "Dla każdej liczby rzeczywistej $a$ wyrażenie $(2a - 3)^2 - (2a + 3)^2$ jest równe", ["$-24a$", "$0$", "$18$", "$16a^2 - 24a$"], "A", "$(4a^2 - 12a + 9) - (4a^2 + 12a + 9) = -24a$.")],
  [
    "5",
    closed(
      "5",
      "Na rysunku przedstawiono interpretację geometryczną jednego z niżej zapisanych układów równań.\n\nWskaż ten układ równań, którego interpretację geometryczną przedstawiono na rysunku.",
      [
        "$\\begin{cases} y = -x + 2 \\\\ y = -2x + 1 \\end{cases}$",
        "$\\begin{cases} y = x - 2 \\\\ y = -2x - 1 \\end{cases}$",
        "$\\begin{cases} y = x - 2 \\\\ y = 2x + 1 \\end{cases}$",
        "$\\begin{cases} y = -x + 2 \\\\ y = 2x - 1 \\end{cases}$",
      ],
      "D",
      "Prosta malejąca przecina oś $Oy$ w $2$, a rosnąca – w $-1$; nachylenia $-1$ i $2$.",
      F5,
    ),
  ],
  [
    "6",
    closed(
      "6",
      "Zbiorem wszystkich rozwiązań nierówności\n\n$$-2(x + 3) \\le \\frac{2 - x}{3}$$\n\njest przedział",
      ["$(-\\infty, -4\\rangle$", "$(-\\infty, 4\\rangle$", "$\\langle -4, \\infty)$", "$\\langle 4, \\infty)$"],
      "C",
      "$-6x - 18 \\le 2 - x$, czyli $-5x \\le 20$ i $x \\ge -4$.",
    ),
  ],
  ["7", closed("7", "Jednym z rozwiązań równania $\\sqrt{3}(x^2 - 2)(x + 3) = 0$ jest liczba", ["$3$", "$2$", "$\\sqrt{3}$", "$\\sqrt{2}$"], "D", "$x^2 = 2$ daje $x = \\pm\\sqrt{2}$; drugi czynnik – $x = -3$.")],
  [
    "8",
    closed(
      "8",
      "Równanie $\\frac{(x + 1)(x - 1)^2}{(x - 1)(x + 1)^2} = 0$ w zbiorze liczb rzeczywistych",
      ["nie ma rozwiązania.", "ma dokładnie jedno rozwiązanie: $-1$.", "ma dokładnie jedno rozwiązanie: $1$.", "ma dokładnie dwa rozwiązania: $-1$ oraz $1$."],
      "A",
      "Licznik zeruje się tylko dla $\\pm 1$, a te liczby nie należą do dziedziny.",
    ),
  ],
  ["9", closed("9", "Miejscem zerowym funkcji liniowej $f(x) = (2p - 1)x + p$ jest liczba $(-4)$. Wtedy", ["$p = \\frac{4}{9}$", "$p = \\frac{4}{7}$", "$p = -4$", "$p = -\\frac{4}{7}$"], "B", "$(2p - 1)(-4) + p = 0$, czyli $-7p + 4 = 0$.")],
  [
    "10",
    closed(
      "10",
      "Funkcja liniowa $f$ jest określona wzorem $f(x) = ax + b$, gdzie $a$ i $b$ są pewnymi liczbami rzeczywistymi. Na rysunku przedstawiono fragment wykresu funkcji $f$ w układzie współrzędnych $(x, y)$.\n\nLiczba $a$ oraz liczba $b$ we wzorze funkcji $f$ spełniają warunki:",
      ["$a > 0$ i $b > 0$.", "$a > 0$ i $b < 0$.", "$a < 0$ i $b > 0$.", "$a < 0$ i $b < 0$."],
      "C",
      "Funkcja maleje ($a < 0$), wykres przecina oś $Oy$ powyżej zera ($b > 0$).",
      F10,
    ),
  ],
  ["11", closed("11", `${T11}\n\nDziedziną funkcji $f$ jest zbiór`, ["$\\langle -6, 5\\rangle$", "$(-6, 5)$", "$(-3, 5)$", "$\\langle -3, 5\\rangle$"], "A", "Wykres zaczyna się w $x = -6$ i kończy w $x = 5$ – oba końce pełne.", F11)],
  ["12", closed("12", `${T11}\n\nFunkcja $f$ jest malejąca w zbiorze`, ["$\\langle -6, -3)$", "$\\langle -3, 1\\rangle$", "$(1, 2)$", "$\\langle 2, 5\\rangle$"], "D", "Od $x = 2$ do $x = 5$ wykres opada od $5$ do $3$.", F11)],
  ["13", closed("13", `${T11}\n\nNajwiększa wartość funkcji $f$ w przedziale $\\langle -4, 1)$ jest równa`, ["$0$", "$1$", "$2$", "$5$"], "C", "Na $\\langle -4, -3)$ funkcja ma wartość $2$, na $\\langle -3, 1)$ – mniej niż $1$.", F11)],
  [
    "14",
    closed(
      "14",
      "Jednym z miejsc zerowych funkcji kwadratowej $f$ jest liczba $(-5)$. Pierwsza współrzędna wierzchołka paraboli, będącej wykresem funkcji $f$, jest równa $3$.\n\nDrugim miejscem zerowym funkcji $f$ jest liczba",
      ["$11$", "$1$", "$(-1)$", "$(-13)$"],
      "A",
      "Miejsca zerowe są symetryczne względem $x = 3$: $3 + 8 = 11$.",
    ),
  ],
  ["15", closed("15", "Ciąg $(a_n)$ jest określony wzorem $a_n = 2^n \\cdot (n + 1)$ dla każdej liczby naturalnej $n \\ge 1$. Wyraz $a_4$ jest równy", ["$64$", "$40$", "$48$", "$80$"], "D", "$2^4 \\cdot 5 = 80$.")],
  ["16", closed("16", "Trzywyrazowy ciąg $(27, 9, a - 1)$ jest geometryczny. Liczba $a$ jest równa", ["$3$", "$0$", "$4$", "$2$"], "C", "$q = \\frac{1}{3}$, więc $a - 1 = 3$.")],
  [
    "17",
    closed(
      "17",
      "W układzie współrzędnych zaznaczono kąt $\\alpha$ o wierzchołku w punkcie $O = (0, 0)$. Jedno z ramion tego kąta pokrywa się z dodatnią półosią $Ox$, a drugie przechodzi przez punkt $P = (-3, 1)$ (zobacz rysunek).\n\nTangens kąta $\\alpha$ jest równy",
      ["$\\frac{1}{\\sqrt{10}}$", "$\\left(-\\frac{3}{\\sqrt{10}}\\right)$", "$\\left(-\\frac{3}{1}\\right)$", "$\\left(-\\frac{1}{3}\\right)$"],
      "D",
      "$\\operatorname{tg}\\alpha = \\frac{y}{x} = \\frac{1}{-3}$.",
      F17,
    ),
  ],
  [
    "18",
    closed(
      "18",
      "Dla każdego kąta ostrego $\\alpha$ wyrażenie $\\sin^4\\alpha + \\sin^2\\alpha \\cdot \\cos^2\\alpha$ jest równe",
      ["$\\sin^2\\alpha$", "$\\sin^6\\alpha \\cdot \\cos^2\\alpha$", "$\\sin^4\\alpha + 1$", "$\\sin^2\\alpha \\cdot (\\sin\\alpha + \\cos\\alpha) \\cdot (\\sin\\alpha - \\cos\\alpha)$"],
      "A",
      "$\\sin^2\\alpha(\\sin^2\\alpha + \\cos^2\\alpha) = \\sin^2\\alpha$.",
    ),
  ],
  [
    "19",
    closed("19", "Punkty $A$, $B$, $C$ leżą na okręgu o środku w punkcie $O$. Kąt $ACO$ ma miarę $70°$ (zobacz rysunek).\n\nMiara kąta ostrego $ABC$ jest równa", ["$10°$", "$20°$", "$35°$", "$40°$"], "B", "Trójkąt $AOC$ jest równoramienny: $\\angle AOC = 180° - 140° = 40°$; kąt wpisany $ABC = 20°$.", F19),
  ],
  [
    "20",
    closed("20", "W rombie o boku długości $6\\sqrt{2}$ kąt rozwarty ma miarę $150°$. Iloczyn długości przekątnych tego rombu jest równy", ["$24$", "$72$", "$36$", "$36\\sqrt{2}$"], "B", "Pole rombu $72 \\sin 150° = 36$, a pole to połowa iloczynu przekątnych: $72$."),
  ],
  [
    "21",
    closed(
      "21",
      "Przez punkty $A$ i $B$, leżące na okręgu o środku $O$, poprowadzono proste styczne do tego okręgu, przecinające się w punkcie $C$ (zobacz rysunek).\n\nMiara kąta $ACB$ jest równa",
      ["$20°$", "$35°$", "$40°$", "$70°$"],
      "C",
      "W czworokącie $OACB$ kąty przy $A$ i $B$ są proste: $\\angle ACB = 180° - 140° = 40°$.",
      F21,
    ),
  ],
  [
    "22",
    closed("22", "Dany jest trójkąt $ABC$, w którym $|BC| = 6$. Miara kąta $ACB$ jest równa $150°$ (zobacz rysunek).\n\nWysokość trójkąta $ABC$ opuszczona z wierzchołka $B$ jest równa", ["$3$", "$4$", "$3\\sqrt{3}$", "$4\\sqrt{3}$"], "A", "Wysokość $= 6\\sin(180° - 150°) = 6 \\cdot \\frac{1}{2} = 3$.", F22),
  ],
  [
    "23",
    closed(
      "23",
      "Dana jest prosta $k$ o równaniu $y = -\\frac{1}{3}x + 2$. Prosta o równaniu $y = ax + b$ jest równoległa do prostej $k$ i przechodzi przez punkt $P = (3, 5)$, gdy",
      ["$a = 3$ i $b = 4$.", "$a = -\\frac{1}{3}$ i $b = 4$.", "$a = 3$ i $b = -4$.", "$a = -\\frac{1}{3}$ i $b = 6$."],
      "D",
      "$a = -\\frac{1}{3}$, $5 = -1 + b$, więc $b = 6$.",
    ),
  ],
  ["24", closed("24", "Dane są punkty $K = (-3, -7)$ oraz $S = (5, 3)$. Punkt $S$ jest środkiem odcinka $KL$. Wtedy punkt $L$ ma współrzędne", ["$(13, 10)$", "$(13, 13)$", "$(1, -2)$", "$(7, -1)$"], "B", "$L = 2S - K = (10 + 3, 6 + 7)$.")],
  [
    "25",
    closed("25", "Dana jest prosta o równaniu $y = 2x - 3$. Obrazem tej prostej w symetrii środkowej względem początku układu współrzędnych jest prosta o równaniu", ["$y = 2x + 3$", "$y = -2x - 3$", "$y = -2x + 3$", "$y = 2x - 3$"], "A", "$(x, y) \\to (-x, -y)$: $-y = -2x - 3$, czyli $y = 2x + 3$."),
  ],
  [
    "26",
    closed(
      "26",
      "Dany jest graniastosłup prawidłowy czworokątny, w którym krawędź podstawy ma długość $15$. Przekątna graniastosłupa jest nachylona do płaszczyzny podstawy pod kątem $\\alpha$ takim, że $\\cos\\alpha = \\frac{\\sqrt{2}}{3}$.\n\nDługość przekątnej tego graniastosłupa jest równa",
      ["$15\\sqrt{2}$", "$45$", "$5\\sqrt{2}$", "$10$"],
      "B",
      "Przekątna podstawy $15\\sqrt{2} = D\\cos\\alpha$, więc $D = 45$.",
    ),
  ],
  [
    "27",
    closed("27", "Średnia arytmetyczna liczb $x, y, z$ jest równa $4$. Średnia arytmetyczna czterech liczb: $1 + x, 2 + y, 3 + z, 14$, jest równa", ["$6$", "$9$", "$8$", "$13$"], "C", "$x + y + z = 12$; $\\frac{6 + 12 + 14}{4} = 8$."),
  ],
  [
    "28",
    closed(
      "28",
      "Wszystkich liczb naturalnych pięciocyfrowych, w których zapisie dziesiętnym występują tylko cyfry $0, 5, 7$ (np. $57\\,075$, $55\\,555$), jest",
      ["$5^3$", "$2 \\cdot 4^3$", "$2 \\cdot 3^4$", "$3^5$"],
      "C",
      "Pierwsza cyfra: $5$ albo $7$, pozostałe cztery – po $3$ możliwości.",
    ),
  ],
  [
    "29",
    closed(
      "29",
      "W pewnym ostrosłupie prawidłowym stosunek liczby $W$ wszystkich wierzchołków do liczby $K$ wszystkich krawędzi jest równy $\\frac{W}{K} = \\frac{3}{5}$.\n\nPodstawą tego ostrosłupa jest",
      ["kwadrat.", "pięciokąt foremny.", "sześciokąt foremny.", "siedmiokąt foremny."],
      "B",
      "Dla podstawy $n$-kątnej: $W = n + 1$, $K = 2n$; $\\frac{n + 1}{2n} = \\frac{3}{5}$ daje $n = 5$.",
    ),
  ],
  [
    "30",
    open(
      "30",
      "Rozwiąż nierówność\n\n$$x(x - 2) > 2x^2 - 3$$",
      ["(-3, 1)"],
      ["$x^2 + 2x - 3 < 0$, pierwiastki $-3$ i $1$.", "$x \\in (-3, 1)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Pan Stanisław spłacił pożyczkę w wysokości $8910$ zł w osiemnastu ratach. Każda kolejna rata była mniejsza od poprzedniej o $30$ zł. Oblicz kwotę pierwszej raty.",
      ["750"],
      ["Raty tworzą ciąg arytmetyczny, $r = -30$: $\\frac{2a_1 - 17 \\cdot 30}{2} \\cdot 18 = 8910$.", "$a_1 = 750$ zł."],
      { answerLabel: "a_1 =" },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Wykaż, że dla każdej liczby rzeczywistej $x \\ne 1$ i dla każdej liczby rzeczywistej $y$ prawdziwa jest nierówność\n\n$$x^2 + y^2 + 5 > 2x + 4y$$",
      [],
      ["$x^2 - 2x + 1 + y^2 - 4y + 4 > 0$, czyli $(x - 1)^2 + (y - 2)^2 > 0$.", "Dla $x \\ne 1$: $(x - 1)^2 > 0$, a $(y - 2)^2 \\ge 0$ – suma dodatnia."],
      { format: "proof" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Trójkąty prostokątne $T_1$ i $T_2$ są podobne. Przyprostokątne trójkąta $T_1$ mają długości $5$ i $12$. Przeciwprostokątna trójkąta $T_2$ ma długość $26$. Oblicz pole trójkąta $T_2$.",
      ["120"],
      ["Przeciwprostokątna $T_1$: $13$, skala podobieństwa $2$.", "$P_{T_2} = 2^2 \\cdot \\frac{5 \\cdot 12}{2} = 120$."],
      { answerLabel: "P =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "W kwadracie $ABCD$ punkty $A = (-8, -2)$ oraz $C = (0, 4)$ są końcami przekątnej. Wyznacz równanie prostej zawierającej przekątną $BD$ tego kwadratu.\n\n(W aplikacji wpisz $a$ i $b$ z równania $y = ax + b$, oddzielone średnikiem.)",
      ["-4/3; -13/3"],
      ["Środek przekątnej $(-4, 1)$, współczynnik prostej $AC$: $\\frac{6}{8} = \\frac{3}{4}$.", "Prosta $BD$ – prostopadła przez środek: $y = -\\frac{4}{3}x - \\frac{13}{3}$."],
      { answerLabel: "a;\\ b =" },
    ),
  ],
  [
    "35",
    open(
      "35",
      "Ze zbioru ośmiu liczb $\\{2, 3, 4, 5, 6, 7, 8, 9\\}$ losujemy ze zwracaniem kolejno dwa razy po jednej liczbie.\n\nOblicz prawdopodobieństwo zdarzenia $A$ polegającego na tym, że iloczyn wylosowanych liczb jest podzielny przez $15$.",
      ["3/32"],
      ["$|\\Omega| = 64$; iloczyn podzielny przez $15$: jedna liczba to $5$, druga – $3$, $6$ albo $9$: $|A| = 2 \\cdot 3 = 6$.", "$P(A) = \\frac{6}{64} = \\frac{3}{32}$."],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "36",
    open(
      "36",
      "Podstawą graniastosłupa prostego $ABCDEF$ jest trójkąt równoramienny $ABC$, w którym $|AC| = |BC|$, $|AB| = 8$. Wysokość trójkąta $ABC$, poprowadzona z wierzchołka $C$, ma długość $3$. Przekątna $CE$ ściany bocznej tworzy z krawędzią $CB$ podstawy $ABC$ kąt $60°$ (zobacz rysunek).\n\nOblicz pole powierzchni całkowitej oraz objętość tego graniastosłupa.\n\n(W aplikacji wpisz pole i objętość, oddzielone średnikiem.)",
      ["24 + 90√3; 60√3"],
      [
        "Ramię podstawy: $|BC| = \\sqrt{4^2 + 3^2} = 5$.",
        "Wysokość graniastosłupa: $H = 5\\operatorname{tg} 60° = 5\\sqrt{3}$.",
        "Pole podstawy $\\frac{1}{2} \\cdot 8 \\cdot 3 = 12$, pole powierzchni bocznej $(5 + 5 + 8) \\cdot 5\\sqrt{3} = 90\\sqrt{3}$.",
        "$P_c = 2 \\cdot 12 + 90\\sqrt{3} = 24 + 90\\sqrt{3}$.",
        "$V = 12 \\cdot 5\\sqrt{3} = 60\\sqrt{3}$.",
      ],
      { answerLabel: "P_c;\\ V =", figure: F36 },
    ),
  ],
];

export const CKE_2023_MAJ_F2015: ExamSheet = {
  id: "cke-2023-maj-f2015",
  kind: "cke",
  year: 2023,
  session: "maj",
  formula: "2015",
  title: "Matura maj 2023 · formuła 2015",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2023/Matematyka/poziom_podstawowy/EMAP-P0-100-2305.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2023/Matematyka/poziom_podstawowy/EMAP-P0-100-2305-zasady.pdf",
  },
};

export const TOPICS_2023_MAJ_F2015: Record<string, string> = {
  "1": "logarytmy", "2": "potegi-i-pierwiastki", "3": "potegi-i-pierwiastki", "4": "wzory-skroconego-mnozenia",
  "5": "uklady-rownan", "6": "nierownosci-liniowe", "7": "rownania-wymierne", "8": "rownania-wymierne", "9": "funkcja-liniowa",
  "10": "funkcja-liniowa", "11": "wykres-funkcji", "12": "wykres-funkcji", "13": "wykres-funkcji", "14": "funkcja-kwadratowa",
  "15": "ciagi", "16": "ciagi", "17": "trygonometria", "18": "trygonometria", "19": "okrag-i-kolo", "20": "trojkaty-i-czworokaty",
  "21": "okrag-i-kolo", "22": "trygonometria", "23": "punkty-i-proste", "24": "punkty-i-proste", "25": "przeksztalcenia-wykresow",
  "26": "geometria-przestrzenna", "27": "statystyka", "28": "kombinatoryka", "29": "geometria-przestrzenna",
  "30": "nierownosci-kwadratowe", "31": "ciagi", "32": "wzory-skroconego-mnozenia", "33": "trojkaty-i-czworokaty",
  "34": "punkty-i-proste", "35": "prawdopodobienstwo", "36": "geometria-przestrzenna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2023_MAJ_F2015: Record<string, CkeHelp> = {
  [id("1")]: h(["Suma logarytmów o tej samej podstawie to logarytm iloczynu.", "$\\log_9 81$ – do jakiej potęgi podnieść $9$?"]),
  [id("2")]: h(["Iloczyn pierwiastków trzeciego stopnia to pierwiastek z iloczynu.", "$-\\frac{27}{16} \\cdot 2 = -\\frac{27}{8}$."]),
  [id("3")]: h(["Po obniżce o $15\\%$ zostaje $0{,}85$ ceny, po kolejnej o $20\\%$ – $0{,}8$ nowej ceny.", "$0{,}85 \\cdot 0{,}8 \\cdot x = 340$."], "Dwie obniżki $15\\%$ i $20\\%$ to nie obniżka o $35\\%$."),
  [id("4")]: h(["Rozwiń oba kwadraty.", "Albo różnica kwadratów: $(p - q)(p + q)$."]),
  [id("5")]: h(["Odczytaj, gdzie proste przecinają oś $Oy$ – to wyrazy wolne.", "Która prosta rośnie, a która maleje?"]),
  [id("6")]: h(["Pomnóż obie strony przez $3$.", "Dzieląc przez liczbę ujemną, zmień zwrot nierówności."]),
  [id("7")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "$x^2 - 2 = 0$."]),
  [id("8")]: h(["Wyznacz dziedzinę – mianownik nie może być zerem.", "Czy któreś miejsce zerowe licznika należy do dziedziny?"]),
  [id("9")]: h(["$f(-4) = 0$.", "Podstaw i wyznacz $p$."]),
  [id("10")]: h(["Funkcja rośnie czy maleje? To znak $a$.", "Gdzie wykres przecina oś $Oy$? To znak $b$."]),
  [id("11")]: h(["Dziedzina to pierwsze współrzędne punktów wykresu.", "Sprawdź, czy skrajne punkty są pełne."]),
  [id("12")]: h(["Szukaj fragmentu wykresu, który opada z lewa na prawo.", "Uważaj na końce przedziału."]),
  [id("13")]: h(["Ogranicz się do $\\langle -4, 1)$.", "Pusta kropka w $x = -3$ – ile wynosi $f(-3)$?"]),
  [id("14")]: h(["Oś symetrii paraboli przechodzi przez wierzchołek – miejsca zerowe są do niej symetryczne.", "Odległość $-5$ od $3$ to $8$."]),
  [id("15")]: h(["Podstaw $n = 4$.", "$2^4 \\cdot 5$."]),
  [id("16")]: h(["Iloraz $q = \\frac{9}{27}$.", "Trzeci wyraz to $9q = a - 1$."]),
  [id("17")]: h(["Dla punktu $(x, y)$ na ramieniu: $\\operatorname{tg}\\alpha = \\frac{y}{x}$.", "$P = (-3, 1)$."]),
  [id("18")]: h(["Wyłącz $\\sin^2\\alpha$ przed nawias.", "Jedynka trygonometryczna."]),
  [id("19")]: h(["Trójkąt $AOC$ jest równoramienny – policz kąt $AOC$.", "Kąt wpisany $ABC$ to połowa kąta środkowego $AOC$."]),
  [id("20")]: h(["Pole rombu $a^2\\sin\\alpha$.", "Pole rombu to też połowa iloczynu przekątnych."]),
  [id("21")]: h(["Promień w punkcie styczności jest prostopadły do stycznej.", "Suma kątów czworokąta $OACB$ to $360°$."]),
  [id("22")]: h(["Wysokość z $B$ pada na przedłużenie boku $AC$.", "Kąt zewnętrzny przy $C$ ma $30°$ – wysokość $= 6\\sin 30°$."]),
  [id("23")]: h(["Proste równoległe – ten sam współczynnik kierunkowy.", "Wstaw punkt $P$ i wyznacz $b$."]),
  [id("24")]: h(["Środek odcinka – średnie współrzędnych.", "$L = 2S - K$."]),
  [id("25")]: h(["Symetria względem początku układu: $(x, y) \\to (-x, -y)$.", "Wstaw $-x$, $-y$ do równania i wyznacz $y$."]),
  [id("26")]: h(["Przekątna podstawy: $15\\sqrt{2}$.", "$\\cos\\alpha = \\frac{\\text{przekątna podstawy}}{\\text{przekątna graniastosłupa}}$."]),
  [id("27")]: h(["$x + y + z = 3 \\cdot 4$.", "Suma czterech liczb: $1 + 2 + 3 + 14 + (x + y + z)$."]),
  [id("28")]: h(["Pierwsza cyfra nie może być zerem.", "Pozostałe cztery pozycje – po $3$ cyfry."]),
  [id("29")]: h(["Ostrosłup o podstawie $n$-kątnej: $n + 1$ wierzchołków i $2n$ krawędzi.", "$\\frac{n + 1}{2n} = \\frac{3}{5}$."]),
  [id("30")]: h(["Przenieś wszystko na jedną stronę.", "$x^2 + 2x - 3 < 0$ – pierwiastki i szkic paraboli."]),
  [id("31")]: h(["Raty tworzą ciąg arytmetyczny o różnicy $-30$.", "$S_{18} = \\frac{2a_1 + 17r}{2} \\cdot 18$."]),
  [id("33")]: h(["Przeciwprostokątna $T_1$ z Pitagorasa.", "Pola trójkątów podobnych są w stosunku kwadratu skali."]),
  [id("34")]: h(["Przekątne kwadratu są prostopadłe i przecinają się w połowie.", "Współczynnik prostej prostopadłej to $-\\frac{1}{a}$."]),
  [id("35")]: h(["$15 = 3 \\cdot 5$ – w iloczynie musi być czynnik $5$ i czynnik $3$.", "Jedyna liczba podzielna przez $5$ to $5$; podzielne przez $3$: $3, 6, 9$."]),
  [id("36")]: h(["Ramię podstawy z Pitagorasa: połowa podstawy $4$ i wysokość $3$.", "W ścianie bocznej $BCFE$: $\\operatorname{tg} 60° = \\frac{H}{|BC|}$."]),
};
