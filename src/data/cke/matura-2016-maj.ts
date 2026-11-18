import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom podstawowy, maj 2016 (formuła 2015, 50 pkt, 170 min) – arkusz MMA-P1_1P-162, wersja I.
// Treść przepisana z PDF CKE, klucz (wersja I) i schematy punktowania z „Zasad oceniania” (maj 2016).
// Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: rysunki odtworzone z danych zadania (nie skany); zadania otwarte – schemat CKE jako kolejne
// kroki po 1 pkt; w zad. 26, 32 i 33 do sprawdzenia wpisuje się kilka liczb oddzielonych średnikiem; zad. 26 –
// nagłówki tabeli skrócone (rok, cm), żeby tabela mieściła się na ekranie telefonu.

const LABEL = "Matura CKE · maj 2016";
const id = (n: string) => `cke-2016-maj-${n}`;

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
const curve = (fn: (x: number) => number, from: number, to: number, step = 0.1): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, fn(x)];
  });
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

// ── Rysunki ──

// 7: A, B, C, D na okręgu o środku S; ∢ASC = 118°, ∢ADB = 27°, szukany ∢BDC
const [A7, B7, C7, D7] = [onCircle(-95), onCircle(-41), onCircle(23), onCircle(118)];
const F7: Plot = {
  axes: false,
  x: [-1.3, 1.35],
  y: [-1.3, 1.3],
  lines: [arc(0, 360, 1, [0, 0], 72), [A7, D7, C7], [D7, B7], [A7, [0, 0], C7]],
  dots: [{ at: [0, 0] }, { at: A7 }, { at: B7 }, { at: C7 }, { at: D7 }],
  labels: [
    label([A7[0], A7[1] - 0.15], "A"),
    label([B7[0] + 0.13, B7[1]], "B"),
    label([C7[0] + 0.13, C7[1]], "C"),
    label([D7[0] - 0.08, D7[1] + 0.12], "D"),
    label([-0.12, 0.1], "S"),
    label([0.15, -0.2], "118°"),
    label([D7[0] + 0.12, D7[1] - 0.45], "27°"),
    label([D7[0] + 0.33, D7[1] - 0.18], "?"),
  ],
};

// 10–11: f(x) = −(x − 1)² + 9, W = (1, 9), miejsca zerowe −2 i 4
const F10: Plot = {
  x: [-7.5, 9.5],
  y: [-7.5, 10.5],
  lines: [curve((x) => -((x - 1) ** 2) + 9, -3.8, 5.8)],
  dots: [{ at: [1, 9] }],
};

// 13: cięciwa AB tworzy z promieniem AS kąt 31°, K – rzut S na AB
const A13 = onCircle(220);
const B13 = onCircle(220 + 180 - 62);
const K13: Point = [(A13[0] + B13[0]) / 2, (A13[1] + B13[1]) / 2];
const F13: Plot = {
  axes: false,
  x: [-1.3, 1.3],
  y: [-1.3, 1.3],
  lines: [arc(0, 360, 1, [0, 0], 72), [A13, B13], [A13, [0, 0], K13]],
  dots: [{ at: [0, 0] }, { at: A13 }, { at: B13 }, { at: K13 }],
  labels: [
    label([A13[0] - 0.08, A13[1] - 0.13], "A"),
    label([B13[0] + 0.05, B13[1] + 0.12], "B"),
    label([0.13, 0.05], "S"),
    label([K13[0] - 0.13, K13[1] + 0.05], "K"),
    label([A13[0] + 0.17, A13[1] + 0.25], "31°"),
  ],
};

// 16: trójkąty ABC (|BC| = 9, |AB| = x, kąty 70°, 48°) i PQR (|QR| = 18, |PQ| = 17, kąty 70°, 62°)
const F16: Plot = shrink(
  {
    axes: false,
    x: [-0.8, 17],
    y: [-2.5, 13.5],
    lines: [
      [
        [0, 0],
        [8.5, 0],
        [3.4, 6.3],
        [0, 0],
      ],
      [
        [9.5, 11.5],
        [16.2, -0.5],
        [16.6, 11],
        [9.5, 11.5],
      ],
    ],
    labels: [
      label([-0.4, -0.5], "A"),
      label([8.8, -0.5], "B"),
      label([3.4, 6.9], "C"),
      label([4.2, -0.8], "x"),
      label([6.5, 3.4], "9"),
      label([1.1, 0.7], "70°"),
      label([6.9, 0.7], "48°"),
      label([9.0, 11.8], "Q"),
      label([17, 11.2], "R"),
      label([16.4, -1.1], "P"),
      label([13, 12.3], "18"),
      label([12.3, 5.2], "17"),
      label([15.6, 1.3], "70°"),
      label([15.9, 9.8], "62°"),
    ],
  },
  0.4,
);

// 19: okręgi (O₁, 3) i (O₂, 4) styczne zewnętrznie, styczna do większego w P przez O₁
const O1: Point = [0, 0];
const O2: Point = [7, 0];
const P19: Point = [O1[0] + 33 / 7, (4 * Math.sqrt(33)) / 7];
const F19: Plot = shrink(
  {
    axes: false,
    x: [-3.8, 11.8],
    y: [-4.6, 5.6],
    lines: [arc(0, 360, 3, O1, 72), arc(0, 360, 4, O2, 72), [O1, O2, P19], [[-2.2, -2.2 * (P19[1] / P19[0])], [9, 9 * (P19[1] / P19[0])]]],
    dots: [{ at: O1 }, { at: O2 }, { at: P19 }],
    labels: [label([0, -0.8], "O₁"), label([7, -0.8], "O₂"), label([P19[0] - 0.2, P19[1] + 0.7], "P"), label([1.5, -0.6], "3"), label([5, -0.6], "4")],
  },
  0.35,
);

// 24: graniastosłup prawidłowy czworokątny przecięty płaszczyzną przez przekątną podstawy i wierzchołek górnej podstawy
// wysokość = połowa przekątnej podstawy (3√2 / 2), jak w treści zadania
const g = (x: number, y: number, z: number): Point => [x + 0.45 * y, z * (Math.SQRT2 / 2) + 0.35 * y];
const F24: Plot = {
  axes: false,
  x: [-0.4, 4.6],
  y: [-0.4, 4.4],
  lines: [
    [g(0, 0, 0), g(3, 0, 0), g(3, 0, 3), g(0, 0, 3), g(0, 0, 0)],
    [g(0, 0, 3), g(0, 3, 3), g(3, 3, 3), g(3, 0, 3)],
    [g(3, 0, 0), g(3, 3, 0), g(3, 3, 3)],
    [g(0, 0, 0), g(0, 3, 3), g(3, 3, 0)],
  ],
  guides: [
    [g(0, 0, 0), g(0, 3, 0), g(3, 3, 0)],
    [g(0, 3, 0), g(0, 3, 3)],
    [g(0, 0, 0), g(3, 3, 0)],
    [g(0, 3, 0), g(1.5, 1.5, 0), g(0, 3, 3)],
  ],
  labels: [label(g(0.55, 1.75, 0.35), "α")],
};

// 29: trójkąt prostokątny ABC (kąt prosty przy A), DE ⟂ BC, FG ⟂ AB
const A29: Point = [0, 0];
const B29: Point = [6, 0];
const C29: Point = [0, 3.6];
const E29: Point = [1.2, 3.0];
const D29: Point = [0, 1.5];
const F29p: Point = [3.6, 1.44];
const G29: Point = [3.6, 0];
const F29: Plot = {
  axes: false,
  x: [-0.7, 6.6],
  y: [-0.7, 4.1],
  lines: [[A29, B29, C29, A29], [D29, E29], [F29p, G29]],
  labels: [label([-0.3, -0.3], "A"), label([6.25, -0.3], "B"), label([-0.3, 3.85], "C"), label([-0.35, 1.5], "D"), label([1.45, 3.35], "E"), label([3.75, 1.85], "F"), label([3.6, -0.35], "G")],
};

// ── Zadania ──

const T10 =
  "Na rysunku przedstawiony jest fragment paraboli będącej wykresem funkcji kwadratowej $f$. Wierzchołkiem tej paraboli jest punkt $W = (1, 9)$. Liczby $-2$ i $4$ to miejsca zerowe funkcji $f$.";

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Dla każdej dodatniej liczby $a$ iloraz $\\frac{a^{-2{,}6}}{a^{1{,}3}}$ jest równy", ["$a^{-3{,}9}$", "$a^{-2}$", "$a^{-1{,}3}$", "$a^{1{,}3}$"], "A", "$a^{-2{,}6 - 1{,}3} = a^{-3{,}9}$.")],
  ["2", closed("2", "Liczba $\\log_{\\sqrt{2}}(2\\sqrt{2})$ jest równa", ["$\\frac{3}{2}$", "$2$", "$\\frac{5}{2}$", "$3$"], "D", "$2\\sqrt{2} = (\\sqrt{2})^3$.")],
  [
    "3",
    closed("3", "Liczby $a$ i $c$ są dodatnie. Liczba $b$ stanowi $48\\%$ liczby $a$ oraz $32\\%$ liczby $c$. Wynika stąd, że", ["$c = 1{,}5a$", "$c = 1{,}6a$", "$c = 0{,}8a$", "$c = 0{,}16a$"], "A", "$0{,}48a = 0{,}32c$, więc $c = \\frac{48}{32}a = 1{,}5a$."),
  ],
  ["4", closed("4", "Równość $(2\\sqrt{2} - a)^2 = 17 - 12\\sqrt{2}$ jest prawdziwa dla", ["$a = 3$", "$a = 1$", "$a = -2$", "$a = -3$"], "A", "$(2\\sqrt{2} - 3)^2 = 8 - 12\\sqrt{2} + 9 = 17 - 12\\sqrt{2}$.")],
  ["5", closed("5", "Jedną z liczb, które spełniają nierówność $-x^5 + x^3 - x < -2$, jest", ["$1$", "$-1$", "$2$", "$-2$"], "C", "Dla $x = 2$: $-32 + 8 - 2 = -26 < -2$.")],
  [
    "6",
    closed("6", "Proste o równaniach $2x - 3y = 4$ i $5x - 6y = 7$ przecinają się w punkcie $P$. Stąd wynika, że", ["$P = (1, 2)$", "$P = (-1, 2)$", "$P = (-1, -2)$", "$P = (1, -2)$"], "C", "Z $4x - 6y = 8$ i $5x - 6y = 7$: $x = -1$, potem $y = -2$."),
  ],
  [
    "7",
    closed("7", "Punkty $ABCD$ leżą na okręgu o środku $S$ (zobacz rysunek).\n\nMiara kąta $BDC$ jest równa", ["$91°$", "$72{,}5°$", "$18°$", "$32°$"], "D", "Kąt wpisany $ADC$ to połowa kąta środkowego $ASC$: $59°$; $\\angle BDC = 59° - 27° = 32°$.", F7),
  ],
  ["8", closed("8", "Dana jest funkcja liniowa $f(x) = \\frac{3}{4}x + 6$. Miejscem zerowym tej funkcji jest liczba", ["$8$", "$6$", "$-6$", "$-8$"], "D", "$\\frac{3}{4}x = -6$, $x = -8$.")],
  [
    "9",
    closed(
      "9",
      "Równanie wymierne $\\frac{3x - 1}{x + 5} = 3$, gdzie $x \\ne -5$,",
      ["nie ma rozwiązań rzeczywistych.", "ma dokładnie jedno rozwiązanie rzeczywiste.", "ma dokładnie dwa rozwiązania rzeczywiste.", "ma dokładnie trzy rozwiązania rzeczywiste."],
      "A",
      "$3x - 1 = 3x + 15$ – sprzeczność.",
    ),
  ],
  ["10", closed("10", `${T10}\n\nZbiorem wartości funkcji $f$ jest przedział`, ["$(-\\infty, -2\\rangle$", "$\\langle -2, 4\\rangle$", "$\\langle 4, +\\infty)$", "$(-\\infty, 9\\rangle$"], "D", "Ramiona w dół, największa wartość $9$.", F10)],
  ["11", closed("11", `${T10}\n\nNajmniejsza wartość funkcji $f$ w przedziale $\\langle -1, 2\\rangle$ jest równa`, ["$2$", "$5$", "$8$", "$9$"], "B", "$f(-1) = 5$, $f(2) = 8$ – najmniejsza na końcu dalszym od wierzchołka: $5$.", F10)],
  [
    "12",
    closed(
      "12",
      "Funkcja $f$ określona jest wzorem $f(x) = \\frac{2x^3}{x^6 + 1}$ dla każdej liczby rzeczywistej $x$. Wtedy $f\\left(-\\sqrt[3]{3}\\right)$ jest równa",
      ["$-\\frac{\\sqrt[3]{9}}{2}$", "$-\\frac{3}{5}$", "$\\frac{3}{5}$", "$\\frac{\\sqrt[3]{3}}{2}$"],
      "B",
      "$x^3 = -3$, $x^6 = 9$: $\\frac{-6}{10} = -\\frac{3}{5}$.",
    ),
  ],
  [
    "13",
    closed(
      "13",
      "W okręgu o środku w punkcie $S$ poprowadzono cięciwę $AB$, która utworzyła z promieniem $AS$ kąt o mierze $31°$ (zobacz rysunek). Promień tego okręgu ma długość $10$. Odległość punktu $S$ od cięciwy $AB$ jest liczbą z przedziału",
      [
        "$\\left\\langle \\frac{9}{2}, \\frac{11}{2} \\right\\rangle$",
        "$\\left( \\frac{11}{2}, \\frac{13}{2} \\right\\rangle$",
        "$\\left( \\frac{13}{2}, \\frac{19}{2} \\right\\rangle$",
        "$\\left( \\frac{19}{2}, \\frac{37}{2} \\right\\rangle$",
      ],
      "A",
      "$|SK| = 10\\sin 31° \\approx 5{,}15$.",
      F13,
    ),
  ],
  [
    "14",
    closed(
      "14",
      "Czternasty wyraz ciągu arytmetycznego jest równy $8$, a różnica tego ciągu jest równa $\\left(-\\frac{3}{2}\\right)$. Siódmy wyraz tego ciągu jest równy",
      ["$\\frac{37}{2}$", "$-\\frac{37}{2}$", "$-\\frac{5}{2}$", "$\\frac{5}{2}$"],
      "A",
      "$a_7 = a_{14} - 7r = 8 + \\frac{21}{2} = \\frac{37}{2}$.",
    ),
  ],
  ["15", closed("15", "Ciąg $(x, 2x + 3, 4x + 3)$ jest geometryczny. Pierwszy wyraz tego ciągu jest równy", ["$-4$", "$1$", "$0$", "$-1$"], "D", "$(2x + 3)^2 = x(4x + 3)$, czyli $9x = -9$.")],
  [
    "16",
    closed(
      "16",
      "Przedstawione na rysunku trójkąty $ABC$ i $PQR$ są podobne. Bok $AB$ trójkąta $ABC$ ma długość",
      ["$8$", "$8{,}5$", "$9{,}5$", "$10$"],
      "B",
      "Kąty: $A$ i $P$ – $70°$, $B$ i $Q$ – $48°$. Skala $\\frac{|BC|}{|QR|} = \\frac{9}{18}$, więc $|AB| = \\frac{17}{2}$.",
      F16,
    ),
  ],
  [
    "17",
    closed(
      "17",
      "Kąt $\\alpha$ jest ostry i $\\operatorname{tg}\\alpha = \\frac{2}{3}$. Wtedy",
      ["$\\sin\\alpha = \\frac{3\\sqrt{13}}{26}$", "$\\sin\\alpha = \\frac{\\sqrt{13}}{13}$", "$\\sin\\alpha = \\frac{2\\sqrt{13}}{13}$", "$\\sin\\alpha = \\frac{3\\sqrt{13}}{13}$"],
      "C",
      "Przyprostokątne $2$ i $3$, przeciwprostokątna $\\sqrt{13}$: $\\sin\\alpha = \\frac{2}{\\sqrt{13}}$.",
    ),
  ],
  [
    "18",
    closed("18", "Z odcinków o długościach: $5$, $2a + 1$, $a - 1$ można zbudować trójkąt równoramienny. Wynika stąd, że", ["$a = 6$", "$a = 4$", "$a = 3$", "$a = 2$"], "D", "Dla $a = 2$ boki $5, 5, 1$; dla $a = 6$ boki $5, 13, 5$ nie spełniają nierówności trójkąta."),
  ],
  [
    "19",
    closed(
      "19",
      "Okręgi o promieniach $3$ i $4$ są styczne zewnętrznie. Prosta styczna do okręgu o promieniu $4$ w punkcie $P$ przechodzi przez środek okręgu o promieniu $3$ (zobacz rysunek).\n\nPole trójkąta, którego wierzchołkami są środki okręgów i punkt styczności $P$, jest równe",
      ["$14$", "$2\\sqrt{33}$", "$4\\sqrt{33}$", "$12$"],
      "B",
      "$|O_1O_2| = 7$, $|O_2P| = 4$ i kąt prosty przy $P$: $|O_1P| = \\sqrt{33}$, pole $\\frac{1}{2} \\cdot 4 \\cdot \\sqrt{33}$.",
      F19,
    ),
  ],
  [
    "20",
    closed(
      "20",
      "Proste opisane równaniami $y = \\frac{2}{m - 1}x + m - 2$ oraz $y = mx + \\frac{1}{m + 1}$ są prostopadłe, gdy",
      ["$m = 2$", "$m = \\frac{1}{2}$", "$m = \\frac{1}{3}$", "$m = -2$"],
      "C",
      "$\\frac{2}{m - 1} \\cdot m = -1$, czyli $3m = 1$.",
    ),
  ],
  [
    "21",
    closed("21", "W układzie współrzędnych dane są punkty $A = (a, 6)$ oraz $B = (7, b)$. Środkiem odcinka $AB$ jest punkt $M = (3, 4)$. Wynika stąd, że", ["$a = 5$ i $b = 5$", "$a = -1$ i $b = 2$", "$a = 4$ i $b = 10$", "$a = -4$ i $b = -2$"], "B", "$\\frac{a + 7}{2} = 3$, $\\frac{6 + b}{2} = 4$."),
  ],
  [
    "22",
    closed(
      "22",
      "Rzucamy trzy razy symetryczną monetą. Niech $p$ oznacza prawdopodobieństwo otrzymania dokładnie dwóch orłów w tych trzech rzutach. Wtedy",
      ["$0 \\le p < 0{,}2$", "$0{,}2 \\le p \\le 0{,}35$", "$0{,}35 < p \\le 0{,}5$", "$0{,}5 < p \\le 1$"],
      "C",
      "$p = \\frac{3}{8} = 0{,}375$.",
    ),
  ],
  ["23", closed("23", "Kąt rozwarcia stożka ma miarę $120°$, a tworząca tego stożka ma długość $4$. Objętość tego stożka jest równa", ["$36\\pi$", "$18\\pi$", "$24\\pi$", "$8\\pi$"], "D", "$r = 4\\sin 60° = 2\\sqrt{3}$, $h = 2$: $V = \\frac{1}{3}\\pi \\cdot 12 \\cdot 2 = 8\\pi$.")],
  [
    "24",
    closed(
      "24",
      "Przekątna podstawy graniastosłupa prawidłowego czworokątnego jest dwa razy dłuższa od wysokości graniastosłupa. Graniastosłup przecięto płaszczyzną przechodzącą przez przekątną podstawy i jeden wierzchołek drugiej podstawy (patrz rysunek).\n\nPłaszczyzna przekroju tworzy z podstawą graniastosłupa kąt $\\alpha$ o mierze",
      ["$30°$", "$45°$", "$60°$", "$75°$"],
      "B",
      "Odcinek od środka przekątnej do rzutu wierzchołka ma długość połowy przekątnej, czyli $H$: $\\operatorname{tg}\\alpha = 1$.",
      F24,
    ),
  ],
  [
    "25",
    closed("25", "Średnia arytmetyczna sześciu liczb naturalnych: $31, 16, 25, 29, 27, x$, jest równa $\\frac{x}{2}$. Mediana tych liczb jest równa", ["$26$", "$27$", "$28$", "$29$"], "C", "$\\frac{128 + x}{6} = \\frac{x}{2}$, więc $x = 64$; uporządkowane: $16, 25, 27, 29, 31, 64$ – mediana $28$."),
  ],
  [
    "26",
    open(
      "26",
      "W tabeli przedstawiono roczne przyrosty wysokości pewnej sosny w ciągu sześciu kolejnych lat.\n\n$$\\begin{array}{|l|c|c|c|c|c|c|} \\hline \\text{rok} & 1 & 2 & 3 & 4 & 5 & 6 \\\\ \\hline \\text{cm} & 10 & 10 & 7 & 8 & 8 & 7 \\\\ \\hline \\end{array}$$\n\nOblicz średni roczny przyrost wysokości tej sosny w badanym okresie sześciu lat. Otrzymany wynik zaokrąglij do $1$ cm. Oblicz błąd względny otrzymanego przybliżenia. Podaj ten błąd w procentach.\n\n(W aplikacji wpisz przybliżenie w cm i błąd względny w procentach, oddzielone średnikiem.)",
      ["8; 4"],
      ["Średnia $\\frac{50}{6} \\approx 8{,}33$ cm, przybliżenie $8$ cm.", "Błąd względny $\\frac{|8{,}33 - 8|}{8{,}33} = \\frac{1}{25} = 4\\%$."],
      { answerLabel: "\\text{cm};\\ \\% =" },
    ),
  ],
  [
    "27",
    open(
      "27",
      "Rozwiąż nierówność $2x^2 - 4x > 3x^2 - 6x$.",
      ["(0, 2)"],
      ["$-x^2 + 2x > 0$, czyli $x(x - 2) < 0$ – pierwiastki $0$ i $2$.", "$x \\in (0, 2)$."],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "28",
    open(
      "28",
      "Rozwiąż równanie $(4 - x)(x^2 + 2x - 15) = 0$.",
      ["-5; 3; 4"],
      ["$4 - x = 0$ albo $x^2 + 2x - 15 = 0$ – rozwiązanie jednego z równań.", "$x = 4$, $x = -5$, $x = 3$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "29",
    open(
      "29",
      "Dany jest trójkąt prostokątny $ABC$. Na przyprostokątnych $AC$ i $AB$ tego trójkąta obrano odpowiednio punkty $D$ i $G$. Na przeciwprostokątnej $BC$ wyznaczono punkty $E$ i $F$ takie, że $|\\angle DEC| = |\\angle BGF| = 90°$ (zobacz rysunek).\n\nWykaż, że trójkąt $CDE$ jest podobny do trójkąta $FBG$.",
      [],
      ["Trójkąty $CDE$ i $CBA$ mają wspólny kąt $C$ i kąt prosty – kąt $CDE$ jest równy kątowi $CBA$.", "Trójkąt $FBG$ ma kąt prosty przy $G$ i kąt $B$ – oba trójkąty mają kąt prosty i kąt równy $\\angle B$ (cecha kkk)."],
      { format: "proof", figure: F29 },
    ),
  ],
  [
    "30",
    open(
      "30",
      "Ciąg $(a_n)$ jest określony wzorem $a_n = 2n^2 + 2n$ dla $n \\ge 1$. Wykaż, że suma każdych dwóch kolejnych wyrazów tego ciągu jest kwadratem liczby naturalnej.",
      [],
      ["$a_n + a_{n+1} = 2n^2 + 2n + 2(n + 1)^2 + 2(n + 1) = 4n^2 + 8n + 4$.", "$4n^2 + 8n + 4 = (2n + 2)^2$, a $2n + 2$ jest liczbą naturalną."],
      { format: "proof" },
    ),
  ],
  [
    "31",
    open(
      "31",
      "Skala Richtera służy do określania siły trzęsień ziemi. Siła ta opisana jest wzorem $R = \\log\\frac{A}{A_0}$, gdzie $A$ oznacza amplitudę trzęsienia wyrażoną w centymetrach, $A_0 = 10^{-4}$ cm jest stałą, nazywaną amplitudą wzorcową. $5$ maja $2014$ roku w Tajlandii miało miejsce trzęsienie ziemi o sile $6{,}2$ w skali Richtera.\n\nOblicz amplitudę trzęsienia ziemi w Tajlandii i rozstrzygnij, czy jest ona większa, czy – mniejsza od $100$ cm.",
      ["10^(2,2)", "158,5", "158,49", "158"],
      ["$6{,}2 = \\log\\frac{A}{10^{-4}}$, więc $A = 10^{6{,}2} \\cdot 10^{-4} = 10^{2{,}2}$ cm.", "$10^{2{,}2} > 10^2 = 100$ – amplituda była większa od $100$ cm."],
      { answerLabel: "A =" },
    ),
  ],
  [
    "32",
    open(
      "32",
      "Jeden z kątów trójkąta jest trzy razy większy od mniejszego z dwóch pozostałych kątów, które różnią się o $50°$. Oblicz kąty tego trójkąta.\n\n(W aplikacji wpisz trzy kąty w stopniach, oddzielone średnikiem.)",
      ["26; 76; 78"],
      ["Oznaczenia: mniejszy kąt $\\alpha$, drugi $\\alpha + 50°$, trzeci $3\\alpha$.", "Równanie: $\\alpha + \\alpha + 50° + 3\\alpha = 180°$.", "$\\alpha = 26°$.", "Kąty: $26°$, $76°$, $78°$."],
      { answerLabel: "\\alpha;\\ \\beta;\\ \\gamma =" },
    ),
  ],
  [
    "33",
    open(
      "33",
      "Podstawą ostrosłupa prawidłowego trójkątnego $ABCS$ jest trójkąt równoboczny $ABC$. Wysokość $SO$ tego ostrosłupa jest równa wysokości jego podstawy. Objętość tego ostrosłupa jest równa $27$. Oblicz pole powierzchni bocznej ostrosłupa $ABCS$ oraz cosinus kąta, jaki tworzą wysokość ściany bocznej i płaszczyzna podstawy ostrosłupa.\n\n(W aplikacji wpisz pole i cosinus, oddzielone średnikiem.)",
      ["9√30; √10/10"],
      [
        "Objętość: $\\frac{1}{3} \\cdot \\frac{a^2\\sqrt{3}}{4} \\cdot \\frac{a\\sqrt{3}}{2} = \\frac{a^3}{8} = 27$.",
        "$a = 6$, wysokość ostrosłupa $H = 3\\sqrt{3}$.",
        "Wysokość ściany bocznej: $h^2 = H^2 + \\left(\\frac{1}{3} \\cdot 3\\sqrt{3}\\right)^2 = 30$, $h = \\sqrt{30}$.",
        "Pole powierzchni bocznej: $3 \\cdot \\frac{1}{2} \\cdot 6 \\cdot \\sqrt{30} = 9\\sqrt{30}$.",
        "$\\cos\\alpha = \\frac{\\sqrt{3}}{\\sqrt{30}} = \\frac{\\sqrt{10}}{10}$.",
      ],
      { answerLabel: "P_b;\\ \\cos\\alpha =" },
    ),
  ],
  [
    "34",
    open(
      "34",
      "Ze zbioru wszystkich liczb naturalnych dwucyfrowych losujemy kolejno dwa razy po jednej liczbie bez zwracania. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że suma wylosowanych liczb będzie równa $30$. Wynik zapisz w postaci ułamka zwykłego nieskracalnego.",
      ["1/801"],
      [
        "$|\\Omega| = 90 \\cdot 89$.",
        "Pary o sumie $30$: $(10, 20), (11, 19), \\ldots, (20, 10)$ bez $(15, 15)$.",
        "$|A| = 10$.",
        "$P(A) = \\frac{10}{90 \\cdot 89} = \\frac{1}{801}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
];

export const CKE_2016_MAJ: ExamSheet = {
  id: "cke-2016-maj",
  kind: "cke",
  year: 2016,
  session: "maj",
  title: "Matura maj 2016",
  subtitle: "Oficjalny arkusz CKE · poziom podstawowy",
  level: "podstawowy",
  durationMin: 170,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/MMA-P1_1P-162.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/zasady_oceniania/MMA-P1-N.pdf",
  },
};

export const TOPICS_2016_MAJ: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "logarytmy", "3": "potegi-i-pierwiastki", "4": "wzory-skroconego-mnozenia",
  "5": "nierownosci-liniowe", "6": "uklady-rownan", "7": "okrag-i-kolo", "8": "funkcja-liniowa", "9": "rownania-wymierne",
  "10": "funkcja-kwadratowa", "11": "funkcja-kwadratowa", "12": "wykres-funkcji", "13": "trygonometria", "14": "ciagi",
  "15": "ciagi", "16": "trojkaty-i-czworokaty", "17": "trygonometria", "18": "trojkaty-i-czworokaty", "19": "okrag-i-kolo",
  "20": "punkty-i-proste", "21": "punkty-i-proste", "22": "prawdopodobienstwo", "23": "geometria-przestrzenna",
  "24": "geometria-przestrzenna", "25": "statystyka", "26": "statystyka", "27": "nierownosci-kwadratowe",
  "28": "rownania-wymierne", "29": "trojkaty-i-czworokaty", "30": "ciagi", "31": "logarytmy", "32": "trojkaty-i-czworokaty",
  "33": "geometria-przestrzenna", "34": "prawdopodobienstwo",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2016_MAJ: Record<string, CkeHelp> = {
  [id("1")]: h(["Iloraz potęg o tej samej podstawie: odejmij wykładniki.", "$-2{,}6 - 1{,}3$."]),
  [id("2")]: h(["Zapisz $2\\sqrt{2}$ jako potęgę $\\sqrt{2}$.", "$2 = (\\sqrt{2})^2$."]),
  [id("3")]: h(["Zapisz $b$ na dwa sposoby: $0{,}48a = 0{,}32c$.", "Wyznacz $c$ przez $a$."]),
  [id("4")]: h(["Rozwiń $(2\\sqrt{2} - a)^2$ i porównaj z prawą stroną.", "Albo sprawdź podane wartości $a$."]),
  [id("5")]: h(["Sprawdź każdą z liczb.", "Dla $x = 2$: $-32 + 8 - 2$."]),
  [id("6")]: h(["Pomnóż pierwsze równanie przez $2$ i odejmij od drugiego.", "Albo podstaw punkty z odpowiedzi."]),
  [id("7")]: h(["Kąt wpisany $ADC$ jest połową kąta środkowego $ASC$.", "$\\angle BDC = \\angle ADC - \\angle ADB$."]),
  [id("8")]: h(["$f(x) = 0$.", "$\\frac{3}{4}x = -6$."]),
  [id("9")]: h(["Pomnóż obie strony przez $x + 5$.", "Co się dzieje z $x$ po przeniesieniu?"]),
  [id("10")]: h(["Ramiona paraboli w dół – największa wartość w wierzchołku.", "Zbiór wartości: od $-\\infty$ do $q$."]),
  [id("11")]: h(["Porównaj wartości na końcach przedziału.", "Wierzchołek daje tu maksimum, nie minimum."]),
  [id("12")]: h(["$\\left(-\\sqrt[3]{3}\\right)^3 = -3$.", "$x^6 = (x^3)^2 = 9$."]),
  [id("13")]: h(["$SK$ jest prostopadły do cięciwy – trójkąt $ASK$ jest prostokątny.", "$|SK| = 10\\sin 31°$ – sinus z tablic."]),
  [id("14")]: h(["$a_{14} = a_7 + 7r$.", "$a_7 = 8 - 7 \\cdot \\left(-\\frac{3}{2}\\right)$."], "Odejmujesz ujemną różnicę – wynik rośnie."),
  [id("15")]: h(["W ciągu geometrycznym kwadrat środkowego wyrazu to iloczyn sąsiednich.", "$(2x + 3)^2 = x(4x + 3)$."]),
  [id("16")]: h(["Ustal, które kąty sobie odpowiadają (trzeci kąt policz z sumy).", "Skala podobieństwa z boków $BC$ i $QR$."]),
  [id("17")]: h(["Narysuj trójkąt z przyprostokątnymi $2$ i $3$.", "Przeciwprostokątna z Pitagorasa, potem $\\sin\\alpha$."]),
  [id("18")]: h(["Dwa boki muszą być równe – sprawdź możliwości.", "Sprawdź nierówność trójkąta."]),
  [id("19")]: h(["Promień w punkcie styczności jest prostopadły do stycznej.", "Trójkąt $O_1PO_2$ – prostokątny przy $P$, $|O_1O_2| = 7$."]),
  [id("20")]: h(["Proste prostopadłe: iloczyn współczynników kierunkowych $-1$.", "$\\frac{2m}{m - 1} = -1$."]),
  [id("21")]: h(["Środek odcinka: średnie współrzędnych.", "$\\frac{a + 7}{2} = 3$ i $\\frac{6 + b}{2} = 4$."]),
  [id("22")]: h(["Wszystkich wyników jest $2^3 = 8$.", "Dwa orły: OOR, ORO, ROO."]),
  [id("23")]: h(["Kąt rozwarcia $120°$ – połowa to $60°$.", "$r = l\\sin 60°$, $h = l\\cos 60°$."]),
  [id("24")]: h(["Kąt leży w trójkącie: wysokość graniastosłupa, połowa przekątnej podstawy, wysokość przekroju.", "Połowa przekątnej jest równa wysokości."]),
  [id("25")]: h(["Z równania na średnią wyznacz $x$.", "Uporządkuj liczby – mediana to średnia dwóch środkowych."]),
  [id("26")]: h(["Średnia: suma przyrostów przez $6$.", "Błąd względny $= \\frac{|\\text{wartość} - \\text{przybliżenie}|}{\\text{wartość}}$."]),
  [id("27")]: h(["Przenieś wszystko na jedną stronę.", "$x(x - 2) < 0$ – gdzie iloczyn jest ujemny?"]),
  [id("28")]: h(["Iloczyn jest zerem, gdy któryś czynnik jest zerem.", "Pierwiastki $x^2 + 2x - 15$ z $\\Delta$."]),
  [id("31")]: h(["Logarytm dziesiętny: $\\frac{A}{A_0} = 10^{6{,}2}$.", "$A = 10^{6{,}2} \\cdot 10^{-4}$ – porównaj z $10^2$."]),
  [id("32")]: h(["Oznacz najmniejszy kąt $\\alpha$.", "Suma kątów: $\\alpha + (\\alpha + 50°) + 3\\alpha = 180°$."]),
  [id("33")]: h(["Objętość wyraź przez $a$ – wysokość ostrosłupa to $\\frac{a\\sqrt{3}}{2}$.", "Spodek wysokości to środek okręgu wpisanego w podstawę."]),
  [id("34")]: h(["Losowanie bez zwracania i z kolejnością: $90 \\cdot 89$.", "Wypisz pary o sumie $30$ – para $(15, 15)$ odpada."]),
};
