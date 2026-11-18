import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2019 (formuła 2015, 50 pkt, 170 min) – arkusz MMA-P1_1P-192, wersja I.
// Treść przepisana z PDF CKE, klucz (wersja I) i schematy punktowania z „Zasad oceniania” (maj 2019).
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zadania otwarte – schemat CKE jako kolejne
// kroki po 1 pkt; zad. 32 – do sprawdzenia wpisuje się a₁ i k; zad. 33 – współrzędne B.

const LABEL = "Matura CKE · maj 2019";
const id = (n: string) => `cke-2019-maj-${n}`;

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
const circle = (r = 1, c: Point = [0, 0]): Point[] => Array.from({ length: 73 }, (_, i) => onCircle(i * 5, r, c));
const curve = (fn: (x: number) => number, from: number, to: number, step = 0.1): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, fn(x)];
  });

// ── Rysunki ──

// 8–10: f(x) = (x − 2)² − 4, wierzchołek W = (2, −4), miejsca zerowe 0 i 4
const F8: Plot = {
  x: [-4.5, 6.5],
  y: [-4.6, 4.6],
  lines: [curve((x) => (x - 2) ** 2 - 4, -0.8, 4.8)],
  dots: [{ at: [2, -4] }],
  labels: [label([2.35, -4.3], "W")],
};

// 14: trójkąt równoboczny ABC wpisany w okrąg, CD – średnica, E na łuku CB
const [A14, B14, C14, D14, E14] = [onCircle(210), onCircle(330), onCircle(90), onCircle(270), onCircle(55)];
const F14: Plot = {
  axes: false,
  x: [-1.3, 1.3],
  y: [-1.3, 1.3],
  lines: [circle(), [A14, B14, C14, A14], [C14, D14], [D14, E14, B14]],
  dots: [A14, B14, C14, D14, E14].map((at) => ({ at })),
  labels: [
    label([A14[0] - 0.12, A14[1]], "A"),
    label([B14[0] + 0.12, B14[1] - 0.05], "B"),
    label([C14[0], C14[1] + 0.13], "C"),
    label([D14[0], D14[1] - 0.15], "D"),
    label([E14[0] + 0.1, E14[1] + 0.1], "E"),
    label([E14[0] - 0.05, E14[1] - 0.28], "α"),
  ],
};

// 15: okręgi (O, 5) i (P, 3), |OP| = 16, wspólna styczna AB przecina OP w K (|OK| = 10)
const sinK = 0.5;
const cosK = Math.sqrt(3) / 2;
const O15: Point = [0, 0];
const P15: Point = [16, 0];
const K15: Point = [10, 0];
const A15: Point = [O15[0] + 5 * sinK, -5 * cosK];
const B15: Point = [P15[0] - 3 * sinK, 3 * cosK];
const F15raw: Plot = {
  axes: false,
  x: [-5.8, 19.8],
  y: [-5.8, 5.8],
  lines: [
    circle(5, O15),
    circle(3, P15),
    [O15, P15],
    [O15, A15],
    [P15, B15],
    [
      [A15[0] - (K15[0] - A15[0]) * 0.25, A15[1] - (K15[1] - A15[1]) * 0.25],
      [B15[0] + (B15[0] - K15[0]) * 0.3, B15[1] + (B15[1] - K15[1]) * 0.3],
    ],
  ],
  dots: [O15, P15, K15, A15, B15].map((at) => ({ at })),
  labels: [label([-0.8, 0.6], "O"), label([16.6, -0.6], "P"), label([10, 0.8], "K"), label([A15[0] + 0.3, A15[1] - 0.9], "A"), label([B15[0] - 0.2, B15[1] + 0.9], "B")],
};

/** Rysunek w mniejszej skali (zakres osi wpływa na wielkość podpisów – długie odcinki dają drobne litery). */
const shrink = (plot: Plot, k: number): Plot => {
  const p = (pt: Point): Point => [pt[0] * k, pt[1] * k];
  return {
    ...plot,
    x: [plot.x[0] * k, plot.x[1] * k],
    y: [plot.y[0] * k, plot.y[1] * k],
    lines: plot.lines.map((l) => l.map(p)),
    dots: plot.dots?.map((d) => ({ ...d, at: p(d.at) })),
    labels: plot.labels?.map((l) => ({ ...l, at: p(l.at) })),
  };
};
const F15 = shrink(F15raw, 0.25);

// 19: prosta przez A = (0, 4) i B = (2, 2)
const F19: Plot = {
  x: [-4.5, 5.5],
  y: [-4.5, 5.5],
  lines: [
    [
      [-1, 5],
      [5.5, -1.5],
    ],
  ],
  dots: [{ at: [0, 4] }, { at: [2, 2] }],
  labels: [label([0.4, 4.4], "A"), label([2.4, 2.4], "B")],
};

// 21: prostopadłościan 5 dm × 3 dm × 2 dm, przekątna KL
const F21: Plot = {
  axes: false,
  x: [-0.8, 8.6],
  y: [-0.9, 4.6],
  fills: [
    [
      [0, 0],
      [5, 0],
      [5, 2],
      [0, 2],
    ],
  ],
  lines: [
    [
      [0, 0],
      [5, 0],
      [5, 2],
      [0, 2],
      [0, 0],
    ],
    [
      [0, 2],
      [1.8, 3.6],
      [6.8, 3.6],
      [5, 2],
    ],
    [
      [5, 0],
      [6.8, 1.6],
      [6.8, 3.6],
    ],
  ],
  labels: [label([-0.3, -0.35], "K"), label([7.1, 3.95], "L"), label([2.5, -0.5], "5 dm"), label([7.3, 2.6], "2 dm", "start"), label([6.3, 0.6], "3 dm", "start")],
};

// 29: okrąg o środku S, cięciwa AB przedłużona o |BC| = r, prosta CS przecina okrąg w D i E
const S29: Point = [0, 0];
const A29 = onCircle(205);
const B29 = onCircle(-25);
const dirAB: Point = [B29[0] - A29[0], B29[1] - A29[1]];
const lenAB = Math.hypot(...dirAB);
const C29: Point = [B29[0] + dirAB[0] / lenAB, B29[1] + dirAB[1] / lenAB];
const dCS: Point = [-C29[0] / Math.hypot(...C29), -C29[1] / Math.hypot(...C29)];
const D29: Point = [dCS[0], dCS[1]];
const E29: Point = [-dCS[0], -dCS[1]];
const F29: Plot = {
  axes: false,
  x: [-1.4, 2.4],
  y: [-1.2, 1.2],
  lines: [circle(), [A29, C29], [[D29[0] + dCS[0] * 0.15, D29[1] + dCS[1] * 0.15], C29], [A29, S29, B29]],
  dots: [A29, B29, C29, D29, E29, S29].map((at) => ({ at })),
  labels: [
    label([A29[0] - 0.1, A29[1] - 0.12], "A"),
    label([B29[0], B29[1] - 0.15], "B"),
    label([C29[0] + 0.1, C29[1] + 0.12], "C"),
    label([D29[0] - 0.12, D29[1] + 0.05], "D"),
    label([E29[0] + 0.12, E29[1] + 0.1], "E"),
    label([0.02, 0.15], "S"),
  ],
};

// 31: trapez prostokątny ABCD, |AB| = 8, |AC| = 4, ∢ACD = 30° (|AD| = 2, |DC| = 2√3)
const DC = 2 * Math.sqrt(3);
const F31: Plot = {
  axes: false,
  x: [-0.8, 8.8],
  y: [-0.8, 2.8],
  lines: [
    [
      [0, 0],
      [8, 0],
      [DC, 2],
      [0, 2],
      [0, 0],
    ],
    [
      [0, 0],
      [DC, 2],
    ],
    [
      [0, 0.3],
      [0.3, 0.3],
      [0.3, 0],
    ],
  ],
  labels: [label([-0.3, -0.3], "A"), label([8.3, -0.3], "B"), label([DC + 0.2, 2.35], "C"), label([-0.3, 2.3], "D"), label([4, -0.45], "8"), label([1.9, 0.75], "4"), label([DC - 0.75, 1.75], "30°")],
};

// 34: ostrosłup prawidłowy czworokątny, krawędź podstawy 6, α – nachylenie krawędzi bocznej
const P34: Record<string, Point> = { A: [0, 0], B: [5.2, 0], C: [7.8, 2.2], D: [2.6, 2.2] };
const O34: Point = [(P34.A[0] + P34.C[0]) / 2, (P34.A[1] + P34.C[1]) / 2];
const S34: Point = [O34[0], 7];
const F34: Plot = {
  axes: false,
  x: [-0.8, 8.6],
  y: [-0.8, 7.6],
  lines: [[P34.A, P34.B, P34.C, S34, P34.A], [S34, P34.B]],
  guides: [[P34.A, P34.D, P34.C], [P34.D, S34], [P34.D, P34.B], [P34.A, P34.C], [S34, O34]],
  labels: [
    label([-0.3, -0.3], "A"),
    label([5.4, -0.35], "B"),
    label([8.1, 2.3], "C"),
    label([2.3, 2.5], "D"),
    label([S34[0], 7.35], "S"),
    label([2.6, -0.45], "6"),
    label([6.8, 0.8], "6"),
    label([0.95, 0.65], "α"),
  ],
};

// ── Zadania ──

const T8 =
  "Na rysunku przedstawiony jest fragment paraboli będącej wykresem funkcji kwadratowej $f$. Wierzchołkiem tej paraboli jest punkt $W = (2, -4)$. Liczby $0$ i $4$ to miejsca zerowe funkcji $f$.";

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $\\log_{\\sqrt{2}} 2$ jest równa", ["$2$", "$4$", "$\\sqrt{2}$", "$\\frac{1}{2}$"], "A", "$(\\sqrt{2})^2 = 2$, więc $\\log_{\\sqrt{2}} 2 = 2$.")],
  ["2", closed("2", "Liczba naturalna $n = 2^{14} \\cdot 5^{15}$ w zapisie dziesiętnym ma", ["$14$ cyfr", "$15$ cyfr", "$16$ cyfr", "$30$ cyfr"], "B", "$n = (2 \\cdot 5)^{14} \\cdot 5 = 5 \\cdot 10^{14}$ – piątka i $14$ zer, czyli $15$ cyfr.")],
  [
    "3",
    closed(
      "3",
      "W pewnym banku prowizja od udzielanych kredytów hipotecznych przez cały styczeń była równa $4\\%$. Na początku lutego ten bank obniżył wysokość prowizji od wszystkich kredytów o $1$ punkt procentowy. Oznacza to, że prowizja od kredytów hipotecznych w tym banku zmniejszyła się o",
      ["$1\\%$", "$25\\%$", "$33\\%$", "$75\\%$"],
      "B",
      "Spadek z $4\\%$ do $3\\%$ to $\\frac{1}{4}$ dotychczasowej prowizji, czyli o $25\\%$.",
    ),
  ],
  ["4", closed("4", "Równość $\\frac{1}{4} + \\frac{1}{5} + \\frac{1}{a} = 1$ jest prawdziwa dla", ["$a = \\frac{11}{20}$", "$a = \\frac{8}{9}$", "$a = \\frac{9}{8}$", "$a = \\frac{20}{11}$"], "D", "$\\frac{1}{a} = 1 - \\frac{9}{20} = \\frac{11}{20}$, więc $a = \\frac{20}{11}$.")],
  [
    "5",
    closed(
      "5",
      "Para liczb $x = 2$ i $y = 2$ jest rozwiązaniem układu równań $\\begin{cases} ax + y = 4 \\\\ -2x + 3y = 2a \\end{cases}$ dla",
      ["$a = -1$", "$a = 1$", "$a = -2$", "$a = 2$"],
      "B",
      "$2a + 2 = 4$ daje $a = 1$; drugie równanie: $-4 + 6 = 2 = 2a$ – zgadza się.",
    ),
  ],
  [
    "6",
    closed(
      "6",
      "Równanie $\\frac{(x - 1)(x + 2)}{x - 3} = 0$",
      [
        "ma trzy różne rozwiązania: $x = 1$, $x = 3$, $x = -2$.",
        "ma trzy różne rozwiązania: $x = -1$, $x = -3$, $x = 2$.",
        "ma dwa różne rozwiązania: $x = 1$, $x = -2$.",
        "ma dwa różne rozwiązania: $x = -1$, $x = 2$.",
      ],
      "C",
      "Licznik zeruje się dla $x = 1$ i $x = -2$; $x = 3$ jest poza dziedziną.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      "Miejscem zerowym funkcji liniowej $f$ określonej wzorem $f(x) = 3(x + 1) - 6\\sqrt{3}$ jest liczba",
      ["$3 - 6\\sqrt{3}$", "$1 - 6\\sqrt{3}$", "$2\\sqrt{3} - 1$", "$2\\sqrt{3} - \\frac{1}{3}$"],
      "C",
      "$3(x + 1) = 6\\sqrt{3}$, czyli $x + 1 = 2\\sqrt{3}$.",
    ),
  ],
  ["8", closed("8", `${T8}\n\nZbiorem wartości funkcji $f$ jest przedział`, ["$(-\\infty, 0\\rangle$", "$\\langle 0, 4\\rangle$", "$\\langle -4, +\\infty)$", "$\\langle 4, +\\infty)$"], "C", "Ramiona w górę, najmniejsza wartość $-4$ w wierzchołku.", F8)],
  ["9", closed("9", `${T8}\n\nNajwiększa wartość funkcji $f$ w przedziale $\\langle 1, 4\\rangle$ jest równa`, ["$-3$", "$-4$", "$4$", "$0$"], "D", "$f(1) = -3$, $f(4) = 0$ – na końcu przedziału dalszym od wierzchołka: $0$.", F8)],
  ["10", closed("10", `${T8}\n\nOsią symetrii wykresu funkcji $f$ jest prosta o równaniu`, ["$y = -4$", "$x = -4$", "$y = 2$", "$x = 2$"], "D", "Oś symetrii paraboli przechodzi przez wierzchołek: $x = 2$.", F8)],
  [
    "11",
    closed(
      "11",
      "W ciągu arytmetycznym $(a_n)$, określonym dla $n \\ge 1$, dane są dwa wyrazy: $a_1 = 7$ i $a_8 = -49$. Suma ośmiu początkowych wyrazów tego ciągu jest równa",
      ["$-168$", "$-189$", "$-21$", "$-42$"],
      "A",
      "$S_8 = \\frac{7 + (-49)}{2} \\cdot 8 = -168$.",
    ),
  ],
  [
    "12",
    closed(
      "12",
      "Dany jest ciąg geometryczny $(a_n)$, określony dla $n \\ge 1$. Wszystkie wyrazy tego ciągu są dodatnie i spełniony jest warunek $\\frac{a_5}{a_3} = \\frac{1}{9}$. Iloraz tego ciągu jest równy",
      ["$\\frac{1}{3}$", "$\\frac{1}{\\sqrt{3}}$", "$3$", "$\\sqrt{3}$"],
      "A",
      "$\\frac{a_5}{a_3} = q^2 = \\frac{1}{9}$, wyrazy dodatnie – $q = \\frac{1}{3}$.",
    ),
  ],
  ["13", closed("13", "Sinus kąta ostrego $\\alpha$ jest równy $\\frac{4}{5}$. Wtedy", ["$\\cos\\alpha = \\frac{5}{4}$", "$\\cos\\alpha = \\frac{1}{5}$", "$\\cos\\alpha = \\frac{9}{25}$", "$\\cos\\alpha = \\frac{3}{5}$"], "D", "$\\cos\\alpha = \\sqrt{1 - \\frac{16}{25}} = \\frac{3}{5}$.")],
  [
    "14",
    closed(
      "14",
      "Punkty $D$ i $E$ leżą na okręgu opisanym na trójkącie równobocznym $ABC$ (zobacz rysunek). Odcinek $CD$ jest średnicą tego okręgu. Kąt wpisany $DEB$ ma miarę $\\alpha$.\n\nZatem",
      ["$\\alpha = 30°$", "$\\alpha < 30°$", "$\\alpha > 45°$", "$\\alpha = 45°$"],
      "A",
      "Średnica $CD$ zawiera wysokość trójkąta, więc $\\angle DCB = 30°$. Kąty $DEB$ i $DCB$ są oparte na tym samym łuku $DB$ – $\\alpha = 30°$.",
      F14,
    ),
  ],
  [
    "15",
    closed(
      "15",
      "Dane są dwa okręgi: okrąg o środku w punkcie $O$ i promieniu $5$ oraz okrąg o środku w punkcie $P$ i promieniu $3$. Odcinek $OP$ ma długość $16$. Prosta $AB$ jest styczna do tych okręgów w punktach $A$ i $B$. Ponadto prosta $AB$ przecina odcinek $OP$ w punkcie $K$ (zobacz rysunek).\n\nWtedy",
      ["$|OK| = 6$", "$|OK| = 8$", "$|OK| = 10$", "$|OK| = 12$"],
      "C",
      "Trójkąty $OAK$ i $PBK$ są podobne: $\\frac{|OK|}{|KP|} = \\frac{5}{3}$, a $|OK| + |KP| = 16$ – stąd $|OK| = 10$.",
      F15,
    ),
  ],
  ["16", closed("16", "Dany jest romb o boku długości $4$ i kącie rozwartym $150°$. Pole tego rombu jest równe", ["$8$", "$12$", "$8\\sqrt{3}$", "$16$"], "A", "$P = 4^2 \\sin 150° = 16 \\cdot \\frac{1}{2} = 8$.")],
  ["17", closed("17", "Proste o równaniach $y = (2m + 2)x - 2019$ oraz $y = (3m - 3)x + 2019$ są równoległe, gdy", ["$m = -1$", "$m = 0$", "$m = 1$", "$m = 5$"], "D", "Równe współczynniki kierunkowe: $2m + 2 = 3m - 3$, czyli $m = 5$.")],
  [
    "18",
    closed(
      "18",
      "Prosta o równaniu $y = ax + b$ jest prostopadła do prostej o równaniu $y = -4x + 1$ i przechodzi przez punkt $P = \\left(\\frac{1}{2}, 0\\right)$, gdy",
      ["$a = -4$ i $b = -2$", "$a = \\frac{1}{4}$ i $b = -\\frac{1}{8}$", "$a = -4$ i $b = 2$", "$a = \\frac{1}{4}$ i $b = \\frac{1}{2}$"],
      "B",
      "$a \\cdot (-4) = -1$ daje $a = \\frac{1}{4}$, a $0 = \\frac{1}{4} \\cdot \\frac{1}{2} + b$ – $b = -\\frac{1}{8}$.",
    ),
  ],
  [
    "19",
    closed(
      "19",
      "Na rysunku przedstawiony jest fragment wykresu funkcji liniowej $f$. Na wykresie tej funkcji leżą punkty $A = (0, 4)$ i $B = (2, 2)$.\n\nObrazem prostej $AB$ w symetrii względem początku układu współrzędnych jest wykres funkcji $g$ określonej wzorem",
      ["$g(x) = x + 4$", "$g(x) = x - 4$", "$g(x) = -x - 4$", "$g(x) = -x + 4$"],
      "C",
      "$f(x) = -x + 4$; symetria względem $(0, 0)$: $g(x) = -f(-x) = -(x + 4) = -x - 4$.",
      F19,
    ),
  ],
  [
    "20",
    closed(
      "20",
      "Dane są punkty o współrzędnych $A = (-2, 5)$ oraz $B = (4, -1)$. Średnica okręgu wpisanego w kwadrat o boku $AB$ jest równa",
      ["$12$", "$6$", "$6\\sqrt{2}$", "$2\\sqrt{6}$"],
      "C",
      "Średnica okręgu wpisanego w kwadrat to bok kwadratu: $|AB| = \\sqrt{6^2 + 6^2} = 6\\sqrt{2}$.",
    ),
  ],
  [
    "21",
    closed(
      "21",
      "Pudełko w kształcie prostopadłościanu ma wymiary $5$ dm $\\times$ $3$ dm $\\times$ $2$ dm (zobacz rysunek).\n\nPrzekątna $KL$ tego prostopadłościanu jest – z dokładnością do $0{,}01$ dm – równa",
      ["$5{,}83$ dm", "$6{,}16$ dm", "$3{,}61$ dm", "$5{,}39$ dm"],
      "B",
      "$|KL| = \\sqrt{5^2 + 3^2 + 2^2} = \\sqrt{38} \\approx 6{,}16$ dm.",
      F21,
    ),
  ],
  [
    "22",
    closed(
      "22",
      "Promień kuli i promień podstawy stożka są równe $4$. Pole powierzchni kuli jest równe polu powierzchni całkowitej stożka. Długość tworzącej stożka jest równa",
      ["$8$", "$4$", "$16$", "$12$"],
      "D",
      "$4\\pi \\cdot 16 = \\pi \\cdot 16 + \\pi \\cdot 4 \\cdot l$, więc $64 = 16 + 4l$ i $l = 12$.",
    ),
  ],
  [
    "23",
    closed("23", "Mediana zestawu sześciu danych liczb: $4, 8, 21, a, 16, 25$, jest równa $14$. Zatem", ["$a = 7$", "$a = 12$", "$a = 14$", "$a = 20$"], "B", "Mediana $14$ leży między $8$ a $16$, więc w uporządkowanym zestawie $4, 8, a, 16, 21, 25$: $\\frac{a + 16}{2} = 14$, $a = 12$."),
  ],
  ["24", closed("24", "Wszystkich liczb pięciocyfrowych, w których występują wyłącznie cyfry $0, 2, 5$, jest", ["$12$", "$36$", "$162$", "$243$"], "C", "Pierwsza cyfra: $2$ albo $5$, każda z pozostałych czterech – $3$ możliwości: $2 \\cdot 3^4 = 162$.")],
  [
    "25",
    closed(
      "25",
      "W pudełku jest $40$ kul. Wśród nich jest $35$ kul białych, a pozostałe to kule czerwone. Prawdopodobieństwo wylosowania każdej kuli jest takie samo. Z pudełka losujemy jedną kulę. Prawdopodobieństwo zdarzenia polegającego na tym, że otrzymamy kulę czerwoną, jest równe",
      ["$\\frac{1}{8}$", "$\\frac{1}{5}$", "$\\frac{1}{40}$", "$\\frac{1}{35}$"],
      "A",
      "Kul czerwonych jest $5$: $P = \\frac{5}{40} = \\frac{1}{8}$.",
    ),
  ],
  [
    "26",
    open(
      "26",
      "Rozwiąż równanie $(x^3 - 8)(x^2 - 4x - 5) = 0$.",
      ["-1; 2; 5"],
      ["Iloczyn jest zerem, gdy $x^3 - 8 = 0$ albo $x^2 - 4x - 5 = 0$ – rozwiązanie jednego z równań: $x = 2$.", "$x^2 - 4x - 5 = (x - 5)(x + 1)$: $x = -1$, $x = 2$ lub $x = 5$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "27",
    open(
      "27",
      "Rozwiąż nierówność $3x^2 - 16x + 16 > 0$.",
      ["(-∞, 4/3) ∪ (4, +∞)"],
      ["$\\Delta = 64$, pierwiastki trójmianu: $x_1 = \\frac{4}{3}$, $x_2 = 4$.", "Ramiona w górę: $x \\in \\left(-\\infty, \\frac{4}{3}\\right) \\cup (4, +\\infty)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Wykaż, że dla dowolnych liczb rzeczywistych $a$ i $b$ prawdziwa jest nierówność\n\n$$3a^2 - 2ab + 3b^2 \\ge 0$$",
      [],
      ["Przekształcenie, np. $3a^2 - 2ab + 3b^2 = (a - b)^2 + 2a^2 + 2b^2$.", "Suma kwadratów (liczb nieujemnych) jest nieujemna – nierówność jest prawdziwa."],
      { format: "proof" },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Dany jest okrąg o środku w punkcie $S$ i promieniu $r$. Na przedłużeniu cięciwy $AB$ poza punkt $B$ odłożono odcinek $BC$ równy promieniowi danego okręgu. Przez punkty $C$ i $S$ poprowadzono prostą. Prosta $CS$ przecina dany okrąg w punktach $D$ i $E$ (zobacz rysunek).\n\nWykaż, że jeżeli miara kąta $ACS$ jest równa $\\alpha$, to miara kąta $ASD$ jest równa $3\\alpha$.",
      [],
      [
        "Trójkąt $BCS$ jest równoramienny ($|BC| = |BS| = r$): $\\angle BSC = \\alpha$, więc kąt zewnętrzny $\\angle ABS = 2\\alpha$; trójkąt $ABS$ równoramienny – $\\angle SAB = 2\\alpha$.",
        "Kąt $ASD$ jest kątem zewnętrznym trójkąta $ASC$: $\\angle ASD = \\angle SAC + \\angle ACS = 2\\alpha + \\alpha = 3\\alpha$.",
      ],
      { format: "proof", figure: F29 },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Ze zbioru liczb $\\{1, 2, 3, 4, 5\\}$ losujemy dwa razy po jednej liczbie ze zwracaniem. Oblicz prawdopodobieństwo zdarzenia $A$ polegającego na wylosowaniu liczb, których iloczyn jest liczbą nieparzystą.",
      ["9/25"],
      ["$|\\Omega| = 5 \\cdot 5 = 25$, iloczyn nieparzysty – obie liczby nieparzyste: $|A| = 3 \\cdot 3 = 9$.", "$P(A) = \\frac{9}{25}$."],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "W trapezie prostokątnym $ABCD$ dłuższa podstawa $AB$ ma długość $8$. Przekątna $AC$ tego trapezu ma długość $4$ i tworzy z krótszą podstawą trapezu kąt o mierze $30°$ (zobacz rysunek). Oblicz długość przekątnej $BD$ tego trapezu.",
      ["2√17"],
      ["Wysokość trapezu: $|AD| = 4\\sin 30° = 2$.", "$|BD| = \\sqrt{8^2 + 2^2} = \\sqrt{68} = 2\\sqrt{17}$."],
      { answerLabel: "|BD| =", figure: F31 },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Ciąg arytmetyczny $(a_n)$ jest określony dla każdej liczby naturalnej $n \\ge 1$. Różnicą tego ciągu jest liczba $r = -4$, a średnia arytmetyczna początkowych sześciu wyrazów tego ciągu: $a_1, a_2, a_3, a_4, a_5, a_6$, jest równa $16$.\n\na) Oblicz pierwszy wyraz tego ciągu.\n\nb) Oblicz liczbę $k$, dla której $a_k = -78$.\n\n(W aplikacji wpisz $a_1$ i $k$, oddzielone średnikiem.)",
      ["26; 27"],
      [
        "Średnia sześciu wyrazów: $\\frac{a_1 + a_2 + \\ldots + a_6}{6} = 16$, czyli $\\frac{2a_1 + 5r}{2} = 16$.",
        "$a_1 = 26$.",
        "Równanie z niewiadomą $k$: $26 + (k - 1) \\cdot (-4) = -78$.",
        "$k = 27$.",
      ],
      { answerLabel: "a_1;\\ k =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Dany jest punkt $A = (-18, 10)$. Prosta o równaniu $y = 3x$ jest symetralną odcinka $AB$. Wyznacz współrzędne punktu $B$.",
      ["102/5; -14/5"],
      [
        "Prosta $AB$ jest prostopadła do $y = 3x$ i przechodzi przez $A$: $y = -\\frac{1}{3}x + 4$.",
        "Środek odcinka $AB$ – przecięcie z symetralną: $3x = -\\frac{1}{3}x + 4$, czyli $M = \\left(\\frac{6}{5}, \\frac{18}{5}\\right)$.",
        "Równania na współrzędne $B$: $\\frac{-18 + x_B}{2} = \\frac{6}{5}$ i $\\frac{10 + y_B}{2} = \\frac{18}{5}$.",
        "$B = \\left(\\frac{102}{5}, -\\frac{14}{5}\\right)$.",
      ],
      { answerLabel: "x_B;\\ y_B =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "Długość krawędzi podstawy ostrosłupa prawidłowego czworokątnego jest równa $6$. Pole powierzchni całkowitej tego ostrosłupa jest cztery razy większe od pola jego podstawy. Kąt $\\alpha$ jest kątem nachylenia krawędzi bocznej tego ostrosłupa do płaszczyzny podstawy (zobacz rysunek). Oblicz cosinus kąta $\\alpha$.",
      ["√5/5"],
      [
        "Pole powierzchni bocznej to trzy pola podstawy: $P_b = 3 \\cdot 36 = 108$.",
        "Równanie na wysokość ściany bocznej: $4 \\cdot \\frac{1}{2} \\cdot 6 \\cdot h = 108$.",
        "$h = 9$.",
        "Krawędź boczna: $b = \\sqrt{9^2 + 3^2} = 3\\sqrt{10}$.",
        "$\\cos\\alpha = \\frac{3\\sqrt{2}}{3\\sqrt{10}} = \\frac{\\sqrt{5}}{5}$ (rzut krawędzi to połowa przekątnej podstawy).",
      ],
      { answerLabel: "\\cos\\alpha =", figure: F34 },
    ),
  ],
];

export const CKE_2019_MAJ: ExamSheet = {
  id: "cke-2019-maj",
  kind: "cke",
  year: 2019,
  session: "maj",
  title: "Matura maj 2019",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/matematyka/MMA-P1_1P-192.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/Zasady_oceniania/MMA-P1_1P-192_model.pdf",
  },
};

export const TOPICS_2019_MAJ: Record<string, string> = {
  "1": "logarytmy", "2": "potegi-i-pierwiastki", "3": "potegi-i-pierwiastki", "4": "rownania-wymierne", "5": "uklady-rownan",
  "6": "rownania-wymierne", "7": "funkcja-liniowa", "8": "funkcja-kwadratowa", "9": "funkcja-kwadratowa", "10": "funkcja-kwadratowa",
  "11": "ciagi", "12": "ciagi", "13": "trygonometria", "14": "okrag-i-kolo", "15": "okrag-i-kolo", "16": "trojkaty-i-czworokaty",
  "17": "punkty-i-proste", "18": "punkty-i-proste", "19": "przeksztalcenia-wykresow", "20": "punkty-i-proste",
  "21": "geometria-przestrzenna", "22": "geometria-przestrzenna", "23": "statystyka", "24": "kombinatoryka",
  "25": "prawdopodobienstwo", "26": "rownania-wymierne", "27": "nierownosci-kwadratowe", "28": "wzory-skroconego-mnozenia",
  "29": "okrag-i-kolo", "30": "prawdopodobienstwo", "31": "trojkaty-i-czworokaty", "32": "ciagi", "33": "punkty-i-proste",
  "34": "geometria-przestrzenna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2019_MAJ: Record<string, CkeHelp> = {
  [id("1")]: h(["Do jakiej potęgi trzeba podnieść $\\sqrt{2}$, żeby otrzymać $2$?", "$(\\sqrt{2})^x = 2^{\\frac{x}{2}}$."]),
  [id("2")]: h(["Połącz $2^{14}$ z $5^{14}$ w potęgę dziesiątki.", "$5 \\cdot 10^{14}$ – ile ma cyfr?"]),
  [id("3")]: h(["Punkt procentowy to różnica „w procentach”, a tu pytają o zmianę względną.", "O jaką część zmniejszyło się $4$, gdy spadło do $3$?"], "Spadek o $1$ punkt procentowy to nie spadek o $1\\%$."),
  [id("4")]: h(["Przenieś znane ułamki na prawą stronę.", "$\\frac{1}{a} = 1 - \\frac{1}{4} - \\frac{1}{5}$, a potem odwróć ułamek."]),
  [id("5")]: h(["Podstaw $x = 2$, $y = 2$ do obu równań.", "Z pierwszego równania wyznacz $a$ i sprawdź drugie."]),
  [id("6")]: h(["Ułamek jest zerem, gdy licznik jest zerem, a mianownik nie.", "Jakie liczby zerują $(x - 1)(x + 2)$?"], "$x = 3$ zeruje mianownik – nie jest rozwiązaniem."),
  [id("7")]: h(["Miejsce zerowe: $f(x) = 0$.", "$3(x + 1) = 6\\sqrt{3}$ – podziel przez $3$."]),
  [id("8")]: h(["Ramiona paraboli są skierowane w górę – gdzie jest najniższy punkt?", "Zbiór wartości zaczyna się od drugiej współrzędnej wierzchołka."]),
  [id("9")]: h(["Na przedziale $\\langle 1, 4\\rangle$ porównaj wartości na końcach.", "Wierzchołek $x = 2$ daje minimum, a nie maksimum."]),
  [id("10")]: h(["Oś symetrii paraboli to prosta pionowa przez wierzchołek.", "Prosta pionowa ma równanie $x = \\ldots$"], "Prosta $y = \\ldots$ jest pozioma – nie może być osią symetrii paraboli $y = f(x)$."),
  [id("11")]: h(["Suma wyrazów ciągu arytmetycznego: $S_n = \\frac{a_1 + a_n}{2} \\cdot n$.", "Masz $a_1$ i $a_8$ – wystarczy podstawić."]),
  [id("12")]: h(["$a_5 = a_3 \\cdot q^2$.", "Wyrazy dodatnie – iloraz też dodatni."]),
  [id("13")]: h(["Jedynka trygonometryczna: $\\sin^2\\alpha + \\cos^2\\alpha = 1$.", "Kąt ostry – cosinus dodatni."]),
  [id("14")]: h(["W trójkącie równobocznym średnica $CD$ jest dwusieczną kąta $C$.", "Kąty wpisane oparte na tym samym łuku $DB$ są równe."]),
  [id("15")]: h(["Promienie $OA$ i $PB$ są prostopadłe do stycznej – trójkąty $OAK$ i $PBK$ są podobne.", "$\\frac{|OK|}{|KP|} = \\frac{5}{3}$ i $|OK| + |KP| = 16$."]),
  [id("16")]: h(["Pole rombu: $a^2 \\sin\\alpha$.", "$\\sin 150° = \\sin 30°$."]),
  [id("17")]: h(["Proste równoległe mają równe współczynniki kierunkowe.", "$2m + 2 = 3m - 3$."]),
  [id("18")]: h(["Proste prostopadłe: $a_1 \\cdot a_2 = -1$.", "Wyznacz $b$, podstawiając punkt $P$."]),
  [id("19")]: h(["Wyznacz wzór $f$ z punktów $A$ i $B$.", "Symetria względem początku układu: $g(x) = -f(-x)$."], "Symetria względem $(0, 0)$ to nie symetria względem osi – zmieniasz znak i argumentu, i wartości."),
  [id("20")]: h(["Średnica okręgu wpisanego w kwadrat jest równa bokowi kwadratu.", "Policz $|AB|$ ze wzoru na odległość punktów."]),
  [id("21")]: h(["Przekątna prostopadłościanu: $\\sqrt{a^2 + b^2 + c^2}$.", "$\\sqrt{38}$ – oszacuj."]),
  [id("22")]: h(["Pole kuli: $4\\pi r^2$, pole całkowite stożka: $\\pi r^2 + \\pi r l$.", "Przyrównaj i wyznacz $l$."]),
  [id("23")]: h(["Mediana sześciu liczb to średnia trzeciej i czwartej po uporządkowaniu.", "Gdzie musi leżeć $a$, żeby mediana była $14$?"]),
  [id("24")]: h(["Pierwsza cyfra nie może być zerem.", "Pozostałe cztery pozycje – po $3$ możliwości."]),
  [id("25")]: h(["Ile jest kul czerwonych?", "Prawdopodobieństwo = czerwone / wszystkie."]),
  [id("26")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "Rozwiąż osobno $x^3 = 8$ oraz $x^2 - 4x - 5 = 0$."]),
  [id("27")]: h(["Oblicz $\\Delta$ i pierwiastki trójmianu.", "Ramiona w górę – trójmian dodatni poza pierwiastkami."]),
  [id("30")]: h(["Ile jest wszystkich par (ze zwracaniem)?", "Iloczyn jest nieparzysty tylko wtedy, gdy obie liczby są nieparzyste."]),
  [id("31")]: h(["W trójkącie $ADC$ znasz przeciwprostokątną $AC$ i kąt przy $C$.", "Wysokość $|AD| = 4\\sin 30°$; potem Pitagoras w trójkącie $ABD$."]),
  [id("32")]: h(["Średnia sześciu wyrazów ciągu arytmetycznego to $\\frac{a_1 + a_6}{2}$.", "Potem $a_k = a_1 + (k - 1)r$."]),
  [id("33")]: h(["$B$ to obraz $A$ w symetrii względem prostej $y = 3x$.", "Prosta $AB$ jest do niej prostopadła; jej punkt przecięcia z symetralną to środek $AB$."]),
  [id("34")]: h(["Pole powierzchni bocznej to $4P_p - P_p$ – wyznacz wysokość ściany bocznej.", "Rzutem krawędzi bocznej na podstawę jest połowa przekątnej podstawy."]),
};
