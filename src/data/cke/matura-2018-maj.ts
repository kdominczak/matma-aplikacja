import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2018 (formuła 2015, 50 pkt, 170 min) – arkusz MMA-P1_1P-182, wersja I.
// Treść przepisana z PDF CKE, klucz (wersja I) i schematy punktowania z „Zasad oceniania” (maj 2018).
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zadania otwarte – schemat CKE jako kolejne
// kroki po 1 pkt; zad. 30 – do sprawdzenia wpisuje się zbiór wartości funkcji g (wartość a – w pierwszym kroku).

const LABEL = "Matura CKE · maj 2018";
const id = (n: string) => `cke-2018-maj-${n}`;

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

// 14: trójkąt prostokątny KLM, |LM| = 3, |KL| = 8, kąt prosty przy M
const K14: Point = [Math.sqrt(55), 0];
const F14: Plot = {
  axes: false,
  x: [-0.8, 8.3],
  y: [-0.8, 3.8],
  lines: [
    [[0, 0], K14, [0, 3], [0, 0]],
    [
      [0, 0.35],
      [0.35, 0.35],
      [0.35, 0],
    ],
  ],
  labels: [label([-0.35, -0.3], "M"), label([K14[0] + 0.3, -0.25], "K"), label([-0.3, 3.2], "L"), label([-0.35, 1.5], "3"), label([3.8, 2], "8"), label([K14[0] - 1.3, 0.3], "α")],
};

// 16: okrąg o środku S, kąt środkowy KSL = α i kąt wpisany KML = β oparte na łuku KL
const [K16, L16, M16] = [onCircle(225), onCircle(300), onCircle(20)];
const F16: Plot = {
  axes: false,
  x: [-1.3, 1.3],
  y: [-1.25, 1.25],
  lines: [arc(0, 360, 1, [0, 0], 72), [K16, [0, 0], L16], [K16, M16, L16]],
  dots: [{ at: [0, 0] }, { at: K16 }, { at: L16 }, { at: M16 }],
  labels: [
    label([0, 0.15], "S"),
    label([K16[0] - 0.12, K16[1] - 0.1], "K"),
    label([L16[0] + 0.05, L16[1] - 0.15], "L"),
    label([M16[0] + 0.12, M16[1] + 0.05], "M"),
    label([0.02, -0.25], "α"),
    label([M16[0] - 0.25, M16[1] - 0.12], "β"),
  ],
};

// 17: trapez prostokątny KLMN, |KL| = a, |MN| = b, ∢KLM = 60°
const F17: Plot = {
  axes: false,
  x: [-0.7, 7],
  y: [-0.8, 3.6],
  lines: [
    [
      [0, 0],
      [6.2, 0],
      [4.5, 2.95],
      [0, 2.95],
      [0, 0],
    ],
  ],
  labels: [label([-0.3, -0.3], "K"), label([6.5, -0.3], "L"), label([4.7, 3.25], "M"), label([-0.3, 3.25], "N"), label([3.1, -0.45], "a"), label([2.2, 3.3], "b")],
};

// 20: ostrosłup KLMNS, podstawa – kwadrat o boku 4, krawędź NS ⟂ podstawy, |NS| = 4
const P20: Record<string, Point> = { K: [0, 0], L: [3, 0], M: [4.4, 1.3], N: [1.4, 1.3], S: [1.4, 5.3] };
const F20: Plot = {
  axes: false,
  x: [-0.6, 5],
  y: [-0.6, 5.8],
  lines: [[P20.K, P20.L, P20.M, P20.S, P20.K], [P20.S, P20.L]],
  guides: [[P20.K, P20.N, P20.M], [P20.N, P20.S]],
  labels: [label([-0.3, -0.3], "K"), label([3.2, -0.3], "L"), label([4.75, 1.35], "M"), label([1.05, 1.5], "N"), label([1.4, 5.6], "S"), label([1.9, 3.7], "α")],
};

// 21: graniastosłup prosty, podstawa 4 × 3, przekątna nachylona do podstawy pod kątem 45°
const F21: Plot = {
  axes: false,
  x: [-0.6, 6.6],
  y: [-0.9, 6.6],
  lines: [
    [
      [0, 0],
      [4.5, 0],
      [4.5, 4.4],
      [0, 4.4],
      [0, 0],
    ],
    [
      [0, 4.4],
      [1.6, 5.9],
      [6.1, 5.9],
      [4.5, 4.4],
    ],
    [
      [4.5, 0],
      [6.1, 1.5],
      [6.1, 5.9],
    ],
  ],
  guides: [
    [
      [0, 0],
      [1.6, 1.5],
      [6.1, 1.5],
    ],
    [
      [1.6, 1.5],
      [1.6, 5.9],
    ],
    [
      [1.6, 1.5],
      [4.5, 0],
    ],
    [
      [1.6, 5.9],
      [4.5, 0],
    ],
  ],
  labels: [label([2.25, -0.45], "4"), label([5.6, 0.45], "3"), label([3.3, 1.1], "α")],
};

// 22: walec (promień i wysokość r) z półkulą o promieniu r
const ellipse = (cy: number, from = 0, to = 360): Point[] => Array.from({ length: 49 }, (_, i) => {
  const a = rad(from + ((to - from) * i) / 48);
  return [2 * Math.cos(a), cy + 0.5 * Math.sin(a)];
});
const F22: Plot = {
  axes: false,
  x: [-2.8, 3.4],
  y: [-0.8, 4.4],
  lines: [
    ellipse(2),
    ellipse(0, 180, 360),
    [
      [-2, 0],
      [-2, 2],
    ],
    [
      [2, 0],
      [2, 2],
    ],
    arc(0, 180, 2, [0, 2], 36),
    [
      [0, 0],
      [0, 2],
    ],
    [
      [-2, 2],
      [2, 2],
    ],
  ],
  guides: [ellipse(0, 0, 180)],
  labels: [label([-1, 2.3], "r"), label([1, 2.3], "r"), label([2.5, 1], "r", "start")],
};

// 29: kąt prosty, okrąg (A, 2) styczny do obu ramion, mniejszy okrąg (B, r) styczny do ramion i do okręgu A
const rB = 6 - 4 * Math.sqrt(2);
const F29: Plot = {
  axes: false,
  x: [-0.4, 4.6],
  y: [-0.4, 4.6],
  lines: [
    [
      [0, 4.4],
      [0, 0],
      [4.4, 0],
    ],
    arc(0, 360, 2, [2, 2], 72),
    arc(0, 360, rB, [rB, rB], 36),
  ],
  dots: [{ at: [2, 2] }, { at: [rB, rB] }],
  labels: [label([2.25, 2.25], "A"), label([rB + 0.25, rB + 0.2], "B")],
};

// 34: graniastosłup prawidłowy trójkątny ABCDEF
const P34: Record<string, Point> = { A: [2, 0], B: [3.4, 1.1], C: [0, 1.5], D: [2, 1.9], E: [3.4, 3], F: [0, 3.4] };
const F34: Plot = {
  axes: false,
  x: [-0.6, 4],
  y: [-0.6, 3.9],
  lines: [[P34.C, P34.A, P34.B, P34.E, P34.F, P34.C], [P34.A, P34.D], [P34.F, P34.D, P34.E]],
  guides: [[P34.C, P34.B]],
  labels: [
    label([2, -0.35], "A"),
    label([3.7, 1.0], "B"),
    label([-0.3, 1.5], "C"),
    label([2.05, 2.2], "D"),
    label([3.7, 3.1], "E"),
    label([-0.3, 3.5], "F"),
  ],
};

// ── Zadania ──

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $2\\log_3 6 - \\log_3 4$ jest równa", ["$4$", "$2$", "$2\\log_3 2$", "$\\log_3 8$"], "B", "$\\log_3 36 - \\log_3 4 = \\log_3 9 = 2$.")],
  [
    "2",
    closed("2", "Liczba $\\sqrt[3]{\\frac{7}{3}} \\cdot \\sqrt[3]{\\frac{81}{56}}$ jest równa", ["$\\frac{\\sqrt{3}}{2}$", "$\\frac{3}{2\\sqrt[3]{21}}$", "$\\frac{3}{2}$", "$\\frac{9}{4}$"], "C", "$\\sqrt[3]{\\frac{7 \\cdot 81}{3 \\cdot 56}} = \\sqrt[3]{\\frac{27}{8}} = \\frac{3}{2}$."),
  ],
  [
    "3",
    closed(
      "3",
      "Dane są liczby $a = 3{,}6 \\cdot 10^{-12}$ oraz $b = 2{,}4 \\cdot 10^{-20}$. Wtedy iloraz $\\frac{a}{b}$ jest równy",
      ["$8{,}64 \\cdot 10^{-32}$", "$1{,}5 \\cdot 10^{-8}$", "$1{,}5 \\cdot 10^{8}$", "$8{,}64 \\cdot 10^{32}$"],
      "C",
      "$\\frac{3{,}6}{2{,}4} \\cdot 10^{-12 - (-20)} = 1{,}5 \\cdot 10^{8}$.",
    ),
  ],
  ["4", closed("4", "Cena roweru po obniżce o $15\\%$ była równa $850$ zł. Przed obniżką ten rower kosztował", ["$865{,}00$ zł", "$850{,}15$ zł", "$1000{,}00$ zł", "$977{,}50$ zł"], "C", "$0{,}85x = 850$, więc $x = 1000$ zł.")],
  [
    "5",
    closed(
      "5",
      "Zbiorem wszystkich rozwiązań nierówności $\\frac{1 - 2x}{2} > \\frac{1}{3}$ jest przedział",
      ["$\\left(-\\infty, \\frac{1}{6}\\right)$", "$\\left(-\\infty, \\frac{2}{3}\\right)$", "$\\left(\\frac{1}{6}, +\\infty\\right)$", "$\\left(\\frac{2}{3}, +\\infty\\right)$"],
      "A",
      "$1 - 2x > \\frac{2}{3}$, czyli $-2x > -\\frac{1}{3}$ i $x < \\frac{1}{6}$.",
    ),
  ],
  [
    "6",
    closed(
      "6",
      "Funkcja kwadratowa jest określona wzorem $f(x) = -2(x + 3)(x - 5)$. Liczby $x_1$, $x_2$ są różnymi miejscami zerowymi funkcji $f$. Zatem",
      ["$x_1 + x_2 = -8$", "$x_1 + x_2 = -2$", "$x_1 + x_2 = 2$", "$x_1 + x_2 = 8$"],
      "C",
      "Miejsca zerowe $-3$ i $5$, suma $2$.",
    ),
  ],
  [
    "7",
    closed(
      "7",
      "Równanie $\\frac{x^2 + 2x}{x^2 - 4} = 0$",
      ["ma trzy rozwiązania: $x = -2$, $x = 0$, $x = 2$", "ma dwa rozwiązania: $x = 0$, $x = -2$", "ma dwa rozwiązania: $x = -2$, $x = 2$", "ma jedno rozwiązanie: $x = 0$"],
      "D",
      "Licznik $x(x + 2)$ zeruje się dla $0$ i $-2$, ale $x = -2$ zeruje też mianownik – zostaje $x = 0$.",
    ),
  ],
  [
    "8",
    closed(
      "8",
      "Funkcja liniowa $f$ określona jest wzorem $f(x) = \\frac{1}{3}x - 1$, dla wszystkich liczb rzeczywistych $x$. Wskaż zdanie prawdziwe.",
      [
        "Funkcja $f$ jest malejąca i jej wykres przecina oś $Oy$ w punkcie $P = \\left(0, \\frac{1}{3}\\right)$.",
        "Funkcja $f$ jest malejąca i jej wykres przecina oś $Oy$ w punkcie $P = (0, -1)$.",
        "Funkcja $f$ jest rosnąca i jej wykres przecina oś $Oy$ w punkcie $P = \\left(0, \\frac{1}{3}\\right)$.",
        "Funkcja $f$ jest rosnąca i jej wykres przecina oś $Oy$ w punkcie $P = (0, -1)$.",
      ],
      "D",
      "$a = \\frac{1}{3} > 0$ – rosnąca; $f(0) = -1$.",
    ),
  ],
  [
    "9",
    closed(
      "9",
      "Wykresem funkcji kwadratowej $f(x) = x^2 - 6x - 3$ jest parabola, której wierzchołkiem jest punkt o współrzędnych",
      ["$(-6, -3)$", "$(-6, 69)$", "$(3, -12)$", "$(6, -3)$"],
      "C",
      "$p = \\frac{6}{2} = 3$, $q = f(3) = 9 - 18 - 3 = -12$.",
    ),
  ],
  [
    "10",
    closed(
      "10",
      "Liczba $1$ jest miejscem zerowym funkcji liniowej $f(x) = ax + b$, a punkt $M = (3, -2)$ należy do wykresu tej funkcji. Współczynnik $a$ we wzorze tej funkcji jest równy",
      ["$1$", "$\\frac{3}{2}$", "$-\\frac{3}{2}$", "$-1$"],
      "D",
      "Prosta przez $(1, 0)$ i $(3, -2)$: $a = \\frac{-2 - 0}{3 - 1} = -1$.",
    ),
  ],
  [
    "11",
    closed(
      "11",
      "Dany jest ciąg $(a_n)$ określony wzorem $a_n = \\frac{5 - 2n}{6}$ dla $n \\ge 1$. Ciąg ten jest",
      [
        "arytmetyczny i jego różnica jest równa $r = -\\frac{1}{3}$.",
        "arytmetyczny i jego różnica jest równa $r = -2$.",
        "geometryczny i jego iloraz jest równy $q = -\\frac{1}{3}$.",
        "geometryczny i jego iloraz jest równy $q = \\frac{5}{6}$.",
      ],
      "A",
      "$a_{n+1} - a_n = -\\frac{2}{6} = -\\frac{1}{3}$ – stała różnica, ciąg arytmetyczny.",
    ),
  ],
  [
    "12",
    closed("12", "Dla ciągu arytmetycznego $(a_n)$, określonego dla $n \\ge 1$, jest spełniony warunek $a_4 + a_5 + a_6 = 12$. Wtedy", ["$a_5 = 4$", "$a_5 = 3$", "$a_5 = 6$", "$a_5 = 5$"], "A", "$a_4 + a_6 = 2a_5$, więc $3a_5 = 12$."),
  ],
  [
    "13",
    closed(
      "13",
      "Dany jest ciąg geometryczny $(a_n)$, określony dla $n \\ge 1$, w którym $a_1 = \\sqrt{2}$, $a_2 = 2\\sqrt{2}$, $a_3 = 4\\sqrt{2}$. Wzór na $n$-ty wyraz tego ciągu ma postać",
      ["$a_n = (\\sqrt{2})^n$", "$a_n = \\frac{2^n}{\\sqrt{2}}$", "$a_n = \\left(\\frac{\\sqrt{2}}{2}\\right)^n$", "$a_n = \\frac{(\\sqrt{2})^n}{2}$"],
      "B",
      "$q = 2$: $a_n = \\sqrt{2} \\cdot 2^{n - 1} = \\frac{2^n \\sqrt{2}}{2} = \\frac{2^n}{\\sqrt{2}}$.",
    ),
  ],
  [
    "14",
    closed(
      "14",
      "Przyprostokątna $LM$ trójkąta prostokątnego $KLM$ ma długość $3$, a przeciwprostokątna $KL$ ma długość $8$ (zobacz rysunek).\n\nWtedy miara $\\alpha$ kąta ostrego $LKM$ tego trójkąta spełnia warunek",
      ["$27° < \\alpha \\le 30°$", "$24° < \\alpha \\le 27°$", "$21° < \\alpha \\le 24°$", "$18° < \\alpha \\le 21°$"],
      "C",
      "$\\sin\\alpha = \\frac{3}{8} = 0{,}375$; z tablic $\\sin 21° \\approx 0{,}358$, $\\sin 24° \\approx 0{,}407$ – $21° < \\alpha \\le 24°$.",
      F14,
    ),
  ],
  [
    "15",
    closed(
      "15",
      "Dany jest trójkąt o bokach długości: $2\\sqrt{5}$, $3\\sqrt{5}$, $4\\sqrt{5}$. Trójkątem podobnym do tego trójkąta jest trójkąt, którego boki mają długości",
      ["$10$, $15$, $20$", "$20$, $45$, $80$", "$\\sqrt{2}$, $\\sqrt{3}$, $\\sqrt{4}$", "$\\sqrt{5}$, $2\\sqrt{5}$, $3\\sqrt{5}$"],
      "A",
      "Boki są w stosunku $2 : 3 : 4$ – tak samo $10 : 15 : 20$.",
    ),
  ],
  [
    "16",
    closed(
      "16",
      "Dany jest okrąg o środku $S$. Punkty $K$, $L$ i $M$ leżą na tym okręgu. Na łuku $KL$ tego okręgu są oparte kąty $KSL$ i $KML$ (zobacz rysunek), których miary $\\alpha$ i $\\beta$ spełniają warunek $\\alpha + \\beta = 111°$. Wynika stąd, że",
      ["$\\alpha = 74°$", "$\\alpha = 76°$", "$\\alpha = 70°$", "$\\alpha = 72°$"],
      "A",
      "Kąt środkowy jest dwa razy większy od wpisanego: $\\alpha = 2\\beta$, więc $3\\beta = 111°$, $\\beta = 37°$, $\\alpha = 74°$.",
      F16,
    ),
  ],
  [
    "17",
    closed(
      "17",
      "Dany jest trapez prostokątny $KLMN$, którego podstawy mają długości $|KL| = a$, $|MN| = b$, $a > b$. Kąt $KLM$ ma miarę $60°$. Długość ramienia $LM$ tego trapezu jest równa",
      ["$a - b$", "$2(a - b)$", "$a + \\frac{1}{2}b$", "$\\frac{a + b}{2}$"],
      "B",
      "Rzut ramienia $LM$ na podstawę $KL$ ma długość $a - b$, a $\\cos 60° = \\frac{a - b}{|LM|}$ – więc $|LM| = 2(a - b)$.",
      F17,
    ),
  ],
  [
    "18",
    closed(
      "18",
      "Punkt $K = (2, 2)$ jest wierzchołkiem trójkąta równoramiennego $KLM$, w którym $|KM| = |LM|$. Odcinek $MN$ jest wysokością trójkąta i $N = (4, 3)$. Zatem",
      ["$L = (5, 3)$", "$L = (6, 4)$", "$L = (3, 5)$", "$L = (4, 6)$"],
      "B",
      "Wysokość z wierzchołka $M$ trójkąta równoramiennego dzieli podstawę $KL$ na połowy: $N$ – środek $KL$, więc $L = (2 \\cdot 4 - 2, 2 \\cdot 3 - 2) = (6, 4)$.",
    ),
  ],
  ["19", closed("19", "Proste o równaniach $y = (m + 2)x + 3$ oraz $y = (2m - 1)x - 3$ są równoległe, gdy", ["$m = 2$", "$m = 3$", "$m = 0$", "$m = 1$"], "B", "$m + 2 = 2m - 1$, czyli $m = 3$.")],
  [
    "20",
    closed(
      "20",
      "Podstawą ostrosłupa jest kwadrat $KLMN$ o boku długości $4$. Wysokością tego ostrosłupa jest krawędź $NS$, a jej długość też jest równa $4$ (zobacz rysunek).\n\nKąt $\\alpha$, jaki tworzą krawędzie $KS$ i $MS$, spełnia warunek",
      ["$\\alpha = 45°$", "$45° < \\alpha < 60°$", "$\\alpha > 60°$", "$\\alpha = 60°$"],
      "D",
      "$|KS| = |MS| = 4\\sqrt{2}$ (przekątne kwadratowych ścian), $|KM| = 4\\sqrt{2}$ – trójkąt $KMS$ jest równoboczny, $\\alpha = 60°$.",
      F20,
    ),
  ],
  [
    "21",
    closed(
      "21",
      "Podstawą graniastosłupa prostego jest prostokąt o bokach długości $3$ i $4$. Kąt $\\alpha$, jaki przekątna tego graniastosłupa tworzy z jego podstawą, jest równy $45°$ (zobacz rysunek). Wysokość graniastosłupa jest równa",
      ["$5$", "$3\\sqrt{2}$", "$5\\sqrt{2}$", "$\\frac{5\\sqrt{3}}{3}$"],
      "A",
      "Przekątna podstawy $5$; przy kącie $45°$ wysokość jest jej równa: $5$.",
      F21,
    ),
  ],
  [
    "22",
    closed(
      "22",
      "Na rysunku przedstawiono bryłę zbudowaną z walca i półkuli. Wysokość walca jest równa $r$ i jest taka sama jak promień półkuli oraz taka sama jak promień podstawy walca.\n\nObjętość tej bryły jest równa",
      ["$\\frac{5}{3}\\pi r^3$", "$\\frac{4}{3}\\pi r^3$", "$\\frac{2}{3}\\pi r^3$", "$\\frac{1}{3}\\pi r^3$"],
      "A",
      "$\\pi r^2 \\cdot r + \\frac{1}{2} \\cdot \\frac{4}{3}\\pi r^3 = \\frac{5}{3}\\pi r^3$.",
      F22,
    ),
  ],
  [
    "23",
    closed(
      "23",
      "W zestawie $\\underbrace{2, 2, 2, \\ldots, 2}_{m \\text{ liczb}}, \\underbrace{4, 4, 4, \\ldots, 4}_{m \\text{ liczb}}$ jest $2m$ liczb $(m \\ge 1)$, w tym $m$ liczb $2$ i $m$ liczb $4$. Odchylenie standardowe tego zestawu liczb jest równe",
      ["$2$", "$1$", "$\\frac{1}{\\sqrt{2}}$", "$\\sqrt{2}$"],
      "B",
      "Średnia $3$, każda liczba różni się od niej o $1$ – wariancja $1$, odchylenie $1$.",
    ),
  ],
  ["24", closed("24", "Ile jest wszystkich liczb naturalnych czterocyfrowych mniejszych od $2018$ i podzielnych przez $5$?", ["$402$", "$403$", "$203$", "$204$"], "D", "Od $1000$ do $2015$ co $5$: $\\frac{2015 - 1000}{5} + 1 = 204$.")],
  [
    "25",
    closed(
      "25",
      "W pudełku jest $50$ kuponów, wśród których jest $15$ kuponów przegrywających, a pozostałe kupony są wygrywające. Z tego pudełka w sposób losowy wyciągamy jeden kupon. Prawdopodobieństwo zdarzenia polegającego na tym, że wyciągniemy kupon wygrywający, jest równe",
      ["$\\frac{15}{35}$", "$\\frac{1}{50}$", "$\\frac{15}{50}$", "$\\frac{35}{50}$"],
      "D",
      "Wygrywających jest $35$ z $50$.",
    ),
  ],
  [
    "26",
    open(
      "26",
      "Rozwiąż nierówność $2x^2 - 3x > 5$.",
      ["(-∞, -1) ∪ (5/2, +∞)"],
      ["$2x^2 - 3x - 5 > 0$, $\\Delta = 49$, pierwiastki: $x_1 = -1$, $x_2 = \\frac{5}{2}$.", "Ramiona w górę: $x \\in (-\\infty, -1) \\cup \\left(\\frac{5}{2}, +\\infty\\right)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "27",
    open(
      "27",
      "Rozwiąż równanie $(x^3 + 125)(x^2 - 64) = 0$.",
      ["-8; -5; 8"],
      ["$x^3 + 125 = 0$ albo $x^2 - 64 = 0$ – rozwiązanie jednego z nich, np. $x = -5$.", "Wszystkie rozwiązania: $x = -5$, $x = -8$, $x = 8$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Udowodnij, że dla dowolnych liczb dodatnich $a$, $b$ prawdziwa jest nierówność\n\n$$\\frac{1}{2a} + \\frac{1}{2b} \\ge \\frac{2}{a + b}$$",
      [],
      [
        "Mnożąc obie strony przez $2ab(a + b) > 0$: $b(a + b) + a(a + b) \\ge 4ab$, czyli $(a + b)^2 \\ge 4ab$.",
        "$a^2 - 2ab + b^2 = (a - b)^2 \\ge 0$ – nierówność jest prawdziwa.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Okręgi o środkach odpowiednio $A$ i $B$ są styczne zewnętrznie i każdy z nich jest styczny do obu ramion danego kąta prostego (zobacz rysunek). Promień okręgu o środku $A$ jest równy $2$.\n\nUzasadnij, że promień okręgu o środku $B$ jest mniejszy od $\\sqrt{2} - 1$.",
      [],
      [
        "Środki leżą na dwusiecznej kąta: odległość wierzchołka od $A$ to $2\\sqrt{2}$, od $B$ – $r\\sqrt{2}$; styczność: $2\\sqrt{2} - r\\sqrt{2} = 2 + r$.",
        "$r = \\frac{2\\sqrt{2} - 2}{\\sqrt{2} + 1} = 6 - 4\\sqrt{2} \\approx 0{,}34 < \\sqrt{2} - 1 \\approx 0{,}41$.",
      ],
      { format: "proof", figure: F29 },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Do wykresu funkcji wykładniczej, określonej dla każdej liczby rzeczywistej $x$ wzorem $f(x) = a^x$ (gdzie $a > 0$ i $a \\ne 1$), należy punkt $P = (2, 9)$. Oblicz $a$ i zapisz zbiór wartości funkcji $g$, określonej wzorem $g(x) = f(x) - 2$.\n\n(W aplikacji wpisz zbiór wartości funkcji $g$.)",
      ["(-2, +∞)"],
      ["$a^2 = 9$ i $a > 0$, więc $a = 3$.", "$g(x) = 3^x - 2$ – zbiór wartości $(-2, +\\infty)$."],
      { answerLabel: "ZW_g =" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Dwunasty wyraz ciągu arytmetycznego $(a_n)$, określonego dla $n \\ge 1$, jest równy $30$, a suma jego dwunastu początkowych wyrazów jest równa $162$. Oblicz pierwszy wyraz tego ciągu.",
      ["-3"],
      ["Wzór na sumę: $\\frac{a_1 + 30}{2} \\cdot 12 = 162$ (albo dwa równania z $a_1$ i $r$).", "$a_1 + 30 = 27$, więc $a_1 = -3$."],
      { answerLabel: "a_1 =" },
    ),
  ],
  [
    "32",
    open(
      "32",
      "W układzie współrzędnych punkty $A = (4, 3)$ i $B = (10, 5)$ są wierzchołkami trójkąta $ABC$. Wierzchołek $C$ leży na prostej o równaniu $y = 2x + 3$. Oblicz współrzędne punktu $C$, dla którego kąt $ABC$ jest prosty.",
      ["32/5; 79/5"],
      [
        "Współczynnik kierunkowy prostej $AB$: $\\frac{5 - 3}{10 - 4} = \\frac{1}{3}$.",
        "Prosta $BC$ jest prostopadła do $AB$: współczynnik $-3$.",
        "Równanie prostej $BC$: $y = -3x + 35$.",
        "Punkt $C$ – przecięcie z prostą $y = 2x + 3$: $2x + 3 = -3x + 35$.",
        "$x = \\frac{32}{5}$, $C = \\left(\\frac{32}{5}, \\frac{79}{5}\\right)$.",
      ],
      { answerLabel: "x_C;\\ y_C =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Dane są dwa zbiory: $A = \\{100, 200, 300, 400, 500, 600, 700\\}$ i $B = \\{10, 11, 12, 13, 14, 15, 16\\}$. Z każdego z nich losujemy jedną liczbę. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że suma wylosowanych liczb będzie podzielna przez $3$. Obliczone prawdopodobieństwo zapisz w postaci nieskracalnego ułamka zwykłego.",
      ["16/49"],
      [
        "$|\\Omega| = 7 \\cdot 7 = 49$.",
        "Reszty z dzielenia przez $3$: w $A$ – $0$: $300, 600$; $1$: $100, 400, 700$; $2$: $200, 500$; w $B$ – $0$: $12, 15$; $1$: $10, 13, 16$; $2$: $11, 14$.",
        "Suma podzielna przez $3$: reszty $(0, 0)$, $(1, 2)$ lub $(2, 1)$: $|A| = 2 \\cdot 2 + 3 \\cdot 2 + 2 \\cdot 3 = 16$.",
        "$P = \\frac{16}{49}$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "Dany jest graniastosłup prawidłowy trójkątny (zobacz rysunek). Pole powierzchni całkowitej tego graniastosłupa jest równe $45\\sqrt{3}$. Pole podstawy graniastosłupa jest równe polu jednej ściany bocznej. Oblicz objętość tego graniastosłupa.",
      ["81/2"],
      [
        "Zależność z równości pól: $\\frac{a^2\\sqrt{3}}{4} = a \\cdot h$, czyli $h = \\frac{a\\sqrt{3}}{4}$.",
        "Równanie z jedną niewiadomą: pole całkowite to $5$ pól podstawy, $5 \\cdot \\frac{a^2\\sqrt{3}}{4} = 45\\sqrt{3}$.",
        "$a = 6$, $h = \\frac{3\\sqrt{3}}{2}$.",
        "$V = \\frac{36\\sqrt{3}}{4} \\cdot \\frac{3\\sqrt{3}}{2} = \\frac{81}{2}$.",
      ],
      { answerLabel: "V =", figure: F34 },
    ),
  ],
];

export const CKE_2018_MAJ: ExamSheet = {
  id: "cke-2018-maj",
  kind: "cke",
  year: 2018,
  session: "maj",
  title: "Matura maj 2018",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/matematyka/MMA-P1_1P-182.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/Zasady_oceniania/MMA-P1_1P-182_zasady_oceniania.pdf",
  },
};

export const TOPICS_2018_MAJ: Record<string, string> = {
  "1": "logarytmy", "2": "potegi-i-pierwiastki", "3": "potegi-i-pierwiastki", "4": "potegi-i-pierwiastki",
  "5": "nierownosci-liniowe", "6": "funkcja-kwadratowa", "7": "rownania-wymierne", "8": "funkcja-liniowa",
  "9": "funkcja-kwadratowa", "10": "funkcja-liniowa", "11": "ciagi", "12": "ciagi", "13": "ciagi", "14": "trygonometria",
  "15": "trojkaty-i-czworokaty", "16": "okrag-i-kolo", "17": "trojkaty-i-czworokaty", "18": "punkty-i-proste",
  "19": "punkty-i-proste", "20": "geometria-przestrzenna", "21": "geometria-przestrzenna", "22": "geometria-przestrzenna",
  "23": "statystyka", "24": "kombinatoryka", "25": "prawdopodobienstwo", "26": "nierownosci-kwadratowe",
  "27": "rownania-wymierne", "28": "wzory-skroconego-mnozenia", "29": "okrag-i-kolo",
  "30": "funkcja-wykladnicza-i-logarytmiczna", "31": "ciagi", "32": "punkty-i-proste", "33": "prawdopodobienstwo",
  "34": "geometria-przestrzenna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2018_MAJ: Record<string, CkeHelp> = {
  [id("1")]: h(["$2\\log_3 6 = \\log_3 36$.", "Różnica logarytmów to logarytm ilorazu."]),
  [id("2")]: h(["Iloczyn pierwiastków trzeciego stopnia to pierwiastek z iloczynu.", "$\\frac{7}{3} \\cdot \\frac{81}{56}$ – skróć ułamek."]),
  [id("3")]: h(["Podziel osobno liczby i potęgi dziesiątki.", "$10^{-12} : 10^{-20} = 10^{-12 + 20}$."], "Przy dzieleniu potęg wykładniki odejmujesz: $-12 - (-20) = 8$."),
  [id("4")]: h(["Po obniżce o $15\\%$ zostaje $85\\%$ ceny.", "$0{,}85 \\cdot x = 850$."], "Nie dodawaj $15\\%$ z $850$ – procent liczy się od ceny przed obniżką."),
  [id("5")]: h(["Pomnóż obie strony przez $6$.", "Dzieląc przez liczbę ujemną, zmień zwrot nierówności."], "Dzielenie przez $-2$ odwraca znak nierówności."),
  [id("6")]: h(["Odczytaj miejsca zerowe z postaci iloczynowej.", "$x + 3 = 0$ i $x - 5 = 0$."]),
  [id("7")]: h(["Dziedzina: $x^2 - 4 \\ne 0$.", "Licznik $x(x + 2) = 0$ – które z rozwiązań należą do dziedziny?"]),
  [id("8")]: h(["Znak współczynnika przy $x$ mówi o monotoniczności.", "Punkt przecięcia z osią $Oy$ to $(0, f(0))$."]),
  [id("9")]: h(["$p = \\frac{-b}{2a}$.", "$q = f(p)$."]),
  [id("10")]: h(["Masz dwa punkty wykresu: $(1, 0)$ i $(3, -2)$.", "$a = \\frac{y_2 - y_1}{x_2 - x_1}$."]),
  [id("11")]: h(["Policz $a_{n+1} - a_n$.", "Stała różnica oznacza ciąg arytmetyczny."]),
  [id("12")]: h(["W ciągu arytmetycznym $a_4 + a_6 = 2a_5$.", "Suma trzech kolejnych wyrazów to $3a_5$."]),
  [id("13")]: h(["Iloraz $q = \\frac{a_2}{a_1}$.", "$a_n = a_1 \\cdot q^{n - 1}$ – sprawdź odpowiedzi dla $n = 1$."]),
  [id("14")]: h(["$\\sin\\alpha = \\frac{|LM|}{|KL|}$.", "Porównaj $0{,}375$ z wartościami sinusa z tablic."]),
  [id("15")]: h(["Podobne trójkąty mają boki w tym samym stosunku.", "$2\\sqrt{5} : 3\\sqrt{5} : 4\\sqrt{5} = 2 : 3 : 4$."]),
  [id("16")]: h(["Kąt środkowy jest dwa razy większy od kąta wpisanego opartego na tym samym łuku.", "$\\alpha = 2\\beta$ i $\\alpha + \\beta = 111°$."]),
  [id("17")]: h(["Poprowadź wysokość z $M$ – odetnie od podstawy odcinek $a - b$.", "W powstałym trójkącie: $\\cos 60° = \\frac{a - b}{|LM|}$."]),
  [id("18")]: h(["W trójkącie równoramiennym wysokość z wierzchołka przy ramionach dzieli podstawę na połowy.", "$N$ jest środkiem $KL$."]),
  [id("19")]: h(["Proste równoległe – równe współczynniki kierunkowe.", "$m + 2 = 2m - 1$."]),
  [id("20")]: h(["Policz długości $KS$, $MS$ i $KM$.", "Wszystkie trzy to przekątne kwadratów o boku $4$."]),
  [id("21")]: h(["Przekątna podstawy prostokąta $3 \\times 4$.", "Kąt $45°$ – trójkąt prostokątny równoramienny."]),
  [id("22")]: h(["Objętość walca $\\pi r^2 h$ dla $h = r$.", "Dodaj połowę objętości kuli $\\frac{4}{3}\\pi r^3$."]),
  [id("23")]: h(["Średnia arytmetyczna zestawu to $3$.", "O ile każda liczba odbiega od średniej?"]),
  [id("24")]: h(["Najmniejsza taka liczba to $1000$, największa – $2015$.", "Policz wielokrotności $5$ w tym zakresie."]),
  [id("25")]: h(["Ile jest kuponów wygrywających?", "Prawdopodobieństwo = wygrywające / wszystkie."]),
  [id("26")]: h(["Przenieś $5$ na lewą stronę.", "Pierwiastki trójmianu $2x^2 - 3x - 5$ i szkic paraboli."]),
  [id("27")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "$x^3 = -125$ i $x^2 = 64$."]),
  [id("30")]: h(["Punkt $P$ należy do wykresu: $a^2 = 9$.", "Wykres $g$ to wykres $f$ przesunięty o $2$ w dół – co z asymptotą?"]),
  [id("31")]: h(["$S_n = \\frac{a_1 + a_n}{2} \\cdot n$.", "Podstaw $a_{12} = 30$ i $S_{12} = 162$."]),
  [id("32")]: h(["Kąt prosty przy $B$ – prosta $BC$ jest prostopadła do $AB$.", "Wyznacz prostą $BC$ i jej przecięcie z prostą $y = 2x + 3$."]),
  [id("33")]: h(["Podziel liczby obu zbiorów według reszty z dzielenia przez $3$.", "Suma podzielna przez $3$: reszty $0 + 0$, $1 + 2$, $2 + 1$."]),
  [id("34")]: h(["Pole podstawy $\\frac{a^2\\sqrt{3}}{4}$ równe polu ściany $a \\cdot h$ – wyznacz $h$ przez $a$.", "Pole całkowite to $2$ podstawy i $3$ ściany, czyli $5$ pól podstawy."]),
};
