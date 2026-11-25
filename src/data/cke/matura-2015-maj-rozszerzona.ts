import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2015 (formuła 2015, 50 pkt, 180 min) – arkusz MMA-R1_1P-152.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2015) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 1 – oś liczbowa odtworzona; zad. 6 (kodowane) – trzy cyfry albo sam wynik; w zad. 12,
// 15, 16 do sprawdzenia wpisuje się liczby po średniku; rysunek do zad. 9 liczony z położenia wierzchołków na okręgu.

const LABEL = "Matura CKE · maj 2015 · rozszerzenie";
const id = (n: string) => `cke-2015-maj-r-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string, figure?: Plot): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "zaawansowany",
    points: 1,
    question: { id: id(n), label: LABEL, prompt, options: { A: options[0], B: options[1], C: options[2], D: options[3] }, correct, explanation, ...(figure ? { figure } : {}) },
  };
}

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const onCircle = (deg: number): Point => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

// 1: oś liczbowa – odcinek od −1 do k (pełne końce)
const F1: Plot = {
  axes: false,
  fontScale: 1.3,
  x: [-2.5, 7],
  y: [-0.9, 0.7],
  lines: [
    [
      [-2.4, 0],
      [6.8, 0],
    ],
    [
      [6.55, 0.12],
      [6.8, 0],
      [6.55, -0.12],
    ],
    [
      [-1, 0],
      [-1, 0.4],
      [4, 0.4],
      [4, 0],
    ],
  ],
  dots: [{ at: [-1, 0] }, { at: [4, 0] }],
  labels: [label([-1, -0.6], "−1"), label([4, -0.6], "k"), label([6.6, -0.6], "x")],
};

// 9: czworokąt ABCD wpisany w okrąg i jego dwusieczne; P, Q, R, S – punkty przecięcia sąsiednich dwusiecznych
const [A9, B9, C9, D9] = [onCircle(165), onCircle(200), onCircle(300), onCircle(30)];
const unit = (v: Point): Point => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};
const bisector = (v: Point, p: Point, q: Point): Point => {
  const [u, w] = [unit([p[0] - v[0], p[1] - v[1]]), unit([q[0] - v[0], q[1] - v[1]])];
  return [u[0] + w[0], u[1] + w[1]];
};
const meet = (p: Point, d: Point, q: Point, e: Point): Point => {
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0]);
  return [p[0] + t * d[0], p[1] + t * d[1]];
};
const [dA, dB, dC, dD] = [bisector(A9, D9, B9), bisector(B9, A9, C9), bisector(C9, B9, D9), bisector(D9, C9, A9)];
const [P9, Q9, R9, S9] = [meet(A9, dA, B9, dB), meet(B9, dB, C9, dC), meet(C9, dC, D9, dD), meet(D9, dD, A9, dA)];
const beyond = (v: Point, far: Point): Point => [v[0] + (far[0] - v[0]) * 1.25, v[1] + (far[1] - v[1]) * 1.25];
const G9: Point = [(P9[0] + Q9[0] + R9[0] + S9[0]) / 4, (P9[1] + Q9[1] + R9[1] + S9[1]) / 4];
/** Podpis punktu odsunięty od środka czworokąta PQRS. */
const outside = (p: Point, text: string) => {
  const u = unit([p[0] - G9[0], p[1] - G9[1]]);
  return label([p[0] + 0.13 * u[0], p[1] + 0.13 * u[1] - 0.04], text);
};
const F9: Plot = {
  axes: false,
  x: [-1.25, 1.25],
  y: [-1.2, 1.2],
  lines: [
    Array.from({ length: 73 }, (_, i) => onCircle(i * 5)),
    [A9, B9, C9, D9, A9],
    [A9, beyond(A9, S9)],
    [B9, beyond(B9, P9)],
    [C9, beyond(C9, Q9)],
    [D9, beyond(D9, R9)],
    [P9, Q9, R9, S9, P9],
  ],
  labels: [
    label([A9[0] - 0.07, A9[1]], "A", "end"),
    label([B9[0] - 0.05, B9[1] - 0.1], "B", "end"),
    label([C9[0] + 0.05, C9[1] - 0.12], "C", "start"),
    label([D9[0] + 0.07, D9[1]], "D", "start"),
    outside(P9, "P"),
    outside(Q9, "Q"),
    outside(R9, "R"),
    outside(S9, "S"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Na rysunku przedstawiony jest zbiór wszystkich liczb rzeczywistych spełniających nierówność $|2x - 8| \\le 10$.\n\nStąd wynika, że",
      ["$k = 2$", "$k = 4$", "$k = 5$", "$k = 9$"],
      "D",
      "$-10 \\le 2x - 8 \\le 10 \\iff -1 \\le x \\le 9$, więc $k = 9$.",
      F1,
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Dana jest funkcja $f$ określona wzorem $f(x) = \\begin{cases} x - 2 & \\text{dla } x \\le 0 \\\\ \\big||x + 3| - 4\\big| & \\text{dla } x > 0 \\end{cases}$\n\nRównanie $f(x) = 1$ ma dokładnie",
      ["jedno rozwiązanie.", "dwa rozwiązania.", "cztery rozwiązania.", "pięć rozwiązań."],
      "A",
      "Dla $x \\le 0$: $x - 2 = 1$ daje $x = 3$ – odpada. Dla $x > 0$: $|x - 1| = 1$, czyli $x = 2$ ($x = 0$ odpada). Jedno rozwiązanie.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Liczba $\\left(3 - 2\\sqrt{3}\\right)^3$ jest równa",
      ["$27 - 24\\sqrt{3}$", "$27 - 30\\sqrt{3}$", "$135 - 78\\sqrt{3}$", "$135 - 30\\sqrt{3}$"],
      "C",
      "$27 - 3 \\cdot 9 \\cdot 2\\sqrt{3} + 3 \\cdot 3 \\cdot 12 - 24\\sqrt{3} = 135 - 78\\sqrt{3}$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Równanie $2\\sin x + 3\\cos x = 6$ w przedziale $(0, 2\\pi)$",
      ["nie ma rozwiązań rzeczywistych.", "ma dokładnie jedno rozwiązanie rzeczywiste.", "ma dokładnie dwa rozwiązania rzeczywiste.", "ma więcej niż dwa rozwiązania rzeczywiste."],
      "A",
      "$2\\sin x \\le 2$ i $3\\cos x \\le 3$, więc lewa strona nie przekracza $5 < 6$.",
    ),
  ],
  [
    "5",
    closed(
      "5",
      "Odległość początku układu współrzędnych od prostej o równaniu $y = 2x + 4$ jest równa",
      ["$\\frac{\\sqrt{5}}{5}$", "$\\frac{4\\sqrt{5}}{5}$", "$\\frac{4}{5}$", "$4$"],
      "B",
      "Prosta $2x - y + 4 = 0$: $d = \\frac{|4|}{\\sqrt{4 + 1}} = \\frac{4\\sqrt{5}}{5}$.",
    ),
  ],
  [
    "6",
    open(
      "6",
      "Oblicz granicę\n\n$$\\lim_{n \\to \\infty} \\left( \\frac{11n^3 + 6n + 5}{6n^3 + 1} - \\frac{2n^2 + 2n + 1}{5n^2 - 4} \\right)$$\n\nWpisz kolejno cyfrę jedności i pierwsze dwie cyfry po przecinku rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["143", "43/30"],
      ["Granice składników: $\\frac{11}{6}$ i $\\frac{2}{5}$, więc granica to $\\frac{11}{6} - \\frac{2}{5} = \\frac{43}{30}$.", "$\\frac{43}{30} = 1{,}4333\\ldots$ – cyfry $1$, $4$, $3$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Liczby $(-1)$ i $3$ są miejscami zerowymi funkcji kwadratowej $f$. Oblicz $\\frac{f(6)}{f(12)}$.",
      ["7/39"],
      ["Postać iloczynowa: $f(x) = a(x + 1)(x - 3)$, $a \\ne 0$.", "$\\frac{f(6)}{f(12)} = \\frac{a \\cdot 7 \\cdot 3}{a \\cdot 13 \\cdot 9} = \\frac{21}{117} = \\frac{7}{39}$."],
      { answerLabel: "\\frac{f(6)}{f(12)} =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Udowodnij, że dla każdej liczby rzeczywistej $x$ prawdziwa jest nierówność\n\n$$x^4 - x^2 - 2x + 3 > 0$$",
      [],
      [
        "Rozpisujemy: $x^4 - x^2 - 2x + 3 = (x^4 - 2x^2 + 1) + (x^2 - 2x + 1) + 1$.",
        "To $(x^2 - 1)^2 + (x - 1)^2 + 1$.",
        "Kwadraty są nieujemne, więc suma jest nie mniejsza niż $1 > 0$ – nierówność jest prawdziwa dla każdego $x$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Dwusieczne czworokąta $ABCD$ wpisanego w okrąg przecinają się w czterech różnych punktach: $P$, $Q$, $R$, $S$ (zobacz rysunek).\n\nWykaż, że na czworokącie $PQRS$ można opisać okrąg.",
      [],
      [
        "Niech $2\\alpha$, $2\\beta$, $2\\gamma$, $2\\delta$ – kąty czworokąta przy $A$, $B$, $C$, $D$. W trójkącie $ABP$: $|\\angle APB| = 180^\\circ - \\alpha - \\beta$, a w trójkącie $CDR$: $|\\angle CRD| = 180^\\circ - \\gamma - \\delta$.",
        "Kąty $SPQ$ i $QRS$ czworokąta $PQRS$ są wierzchołkowe z kątami $APB$ i $CRD$, więc mają te same miary.",
        "$|\\angle SPQ| + |\\angle QRS| = 360^\\circ - (\\alpha + \\beta + \\gamma + \\delta) = 360^\\circ - 180^\\circ = 180^\\circ$ – na czworokącie $PQRS$ można opisać okrąg.",
      ],
      { format: "proof", figure: F9 },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Długości boków czworokąta $ABCD$ są równe: $|AB| = 2$, $|BC| = 3$, $|CD| = 4$, $|DA| = 5$. Na czworokącie $ABCD$ opisano okrąg. Oblicz długość przekątnej $AC$ tego czworokąta.",
      ["√(253/13)"],
      [
        "Twierdzenie cosinusów w trójkątach $ABC$ i $ACD$: $|AC|^2 = 4 + 9 - 12\\cos\\beta$ oraz $|AC|^2 = 16 + 25 - 40\\cos\\delta$.",
        "Czworokąt jest wpisany w okrąg: $\\delta = 180^\\circ - \\beta$, więc $\\cos\\delta = -\\cos\\beta$.",
        "$13 - 12\\cos\\beta = 41 + 40\\cos\\beta$, czyli $\\cos\\beta = -\\frac{7}{13}$.",
        "$|AC|^2 = 13 + \\frac{84}{13} = \\frac{253}{13}$, więc $|AC| = \\sqrt{\\frac{253}{13}} = \\frac{\\sqrt{3289}}{13}$.",
      ],
      { answerLabel: "|AC| =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "W pierwszej urnie umieszczono $3$ kule białe i $5$ kul czarnych, a w drugiej urnie $7$ kul białych i $2$ kule czarne. Losujemy jedną kulę z pierwszej urny, przekładamy ją do urny drugiej i dodatkowo dokładamy do urny drugiej jeszcze dwie kule tego samego koloru, co wylosowana kula. Następnie losujemy dwie kule z urny drugiej. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że obie kule wylosowane z drugiej urny będą białe.",
      ["5/11"],
      [
        "Z pierwszej urny: biała z prawdopodobieństwem $\\frac{3}{8}$ (w drugiej urnie $10$ białych i $2$ czarne), czarna – $\\frac{5}{8}$ ($7$ białych i $5$ czarnych).",
        "Po białej: $P = \\frac{\\binom{10}{2}}{\\binom{12}{2}} = \\frac{45}{66}$.",
        "Po czarnej: $P = \\frac{\\binom{7}{2}}{\\binom{12}{2}} = \\frac{21}{66}$.",
        "Prawdopodobieństwo całkowite: $\\frac{3}{8} \\cdot \\frac{45}{66} + \\frac{5}{8} \\cdot \\frac{21}{66} = \\frac{240}{528} = \\frac{5}{11}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Funkcja $f$ określona jest wzorem $f(x) = x^3 - 2x^2 + 1$ dla każdej liczby rzeczywistej $x$. Wyznacz równania tych stycznych do wykresu funkcji $f$, które są równoległe do prostej o równaniu $y = 4x$.\n\n(W aplikacji wpisz wyrazy wolne $b$ obu stycznych $y = 4x + b$, oddzielone średnikiem.)",
      ["-7; 67/27"],
      [
        "$f'(x) = 3x^2 - 4x$; styczna równoległa do $y = 4x$: $3x^2 - 4x = 4$.",
        "$x = 2$ lub $x = -\\frac{2}{3}$.",
        "$f(2) = 1$, więc styczna $y = 4(x - 2) + 1 = 4x - 7$.",
        "$f\\left(-\\frac{2}{3}\\right) = -\\frac{5}{27}$, więc styczna $y = 4x + \\frac{67}{27}$.",
      ],
      { answerLabel: "b =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Dany jest trójmian kwadratowy $f(x) = (m + 1)x^2 + 2(m - 2)x - m + 4$. Wyznacz wszystkie wartości parametru $m$, dla których trójmian $f$ ma dwa różne pierwiastki rzeczywiste $x_1$, $x_2$, spełniające warunek $x_1^2 - x_2^2 = x_1^4 - x_2^4$.",
      ["(12 + √109)/5"],
      [
        "Trójmian kwadratowy: $m \\ne -1$; $\\Delta = 4(m - 2)^2 - 4(m + 1)(4 - m) = 4(2m^2 - 7m) > 0$, czyli $m \\in (-\\infty, 0) \\cup \\left(\\frac{7}{2}, +\\infty\\right)$ (i $m \\ne -1$).",
        "Warunek: $(x_1^2 - x_2^2)\\left(1 - (x_1^2 + x_2^2)\\right) = 0$, czyli $x_1 + x_2 = 0$ lub $x_1^2 + x_2^2 = 1$ (bo $x_1 \\ne x_2$).",
        "$x_1 + x_2 = -\\frac{2(m - 2)}{m + 1} = 0$ daje $m = 2$ – nie spełnia warunku $\\Delta > 0$.",
        "$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = 1$ prowadzi do $5m^2 - 24m + 7 = 0$.",
        "$m = \\frac{12 - \\sqrt{109}}{5}$ lub $m = \\frac{12 + \\sqrt{109}}{5}$; warunek $\\Delta > 0$ spełnia tylko $m = \\frac{12 + \\sqrt{109}}{5}$.",
      ],
      { answerLabel: "m =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Podstawą ostrosłupa $ABCDS$ jest kwadrat $ABCD$. Krawędź boczna $SD$ jest wysokością ostrosłupa, a jej długość jest dwa razy większa od długości krawędzi podstawy. Oblicz sinus kąta między ścianami bocznymi $ABS$ i $CBS$ tego ostrosłupa.",
      ["2√6/5"],
      [
        "Niech $a$ – krawędź podstawy, $|SD| = 2a$; wtedy $|SA| = |SC| = a\\sqrt{5}$, $|SB| = \\sqrt{4a^2 + 2a^2} = a\\sqrt{6}$, a trójkąty $SAB$ i $SCB$ są prostokątne (przy $A$ i przy $C$).",
        "Kąt między ścianami: wysokości $AK$ i $CK$ trójkątów $SAB$ i $SCB$ opuszczone na wspólną krawędź $SB$: $|AK| = |CK| = \\frac{a \\cdot a\\sqrt{5}}{a\\sqrt{6}} = \\frac{a\\sqrt{30}}{6}$.",
        "Twierdzenie cosinusów w trójkącie $AKC$ ($|AC| = a\\sqrt{2}$): $2a^2 = \\frac{5a^2}{6} + \\frac{5a^2}{6} - 2 \\cdot \\frac{5a^2}{6}\\cos\\varphi$.",
        "$\\cos\\varphi = -\\frac{1}{5}$.",
        "$\\sin\\varphi = \\sqrt{1 - \\frac{1}{25}} = \\frac{2\\sqrt{6}}{5}$.",
      ],
      { answerLabel: "\\sin\\varphi =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Suma wszystkich czterech współczynników wielomianu $W(x) = x^3 + ax^2 + bx + c$ jest równa $0$. Trzy pierwiastki tego wielomianu tworzą ciąg arytmetyczny o różnicy równej $3$. Oblicz współczynniki $a$, $b$ i $c$. Rozważ wszystkie możliwe przypadki.\n\n(W aplikacji wpisz wszystkie możliwe wartości $a$, oddzielone średnikiem.)",
      ["-12; -3; 6"],
      [
        "$W(1) = 1 + a + b + c = 0$, więc $1$ jest pierwiastkiem wielomianu.",
        "Pierwiastki to $1$ i dwie liczby tworzące z nią ciąg o różnicy $3$: $(1, 4, 7)$, $(-2, 1, 4)$ albo $(-5, -2, 1)$.",
        "$W(x) = (x - 1)(x - 4)(x - 7)$: $a = -12$, $b = 39$, $c = -28$.",
        "$W(x) = (x + 2)(x - 1)(x - 4)$: $a = -3$, $b = -6$, $c = 8$.",
        "$W(x) = (x + 5)(x + 2)(x - 1)$: $a = 6$, $b = 3$, $c = -10$.",
        "Odpowiedź: trzy trójki $(a, b, c)$: $(-12, 39, -28)$, $(-3, -6, 8)$, $(6, 3, -10)$.",
      ],
      { answerLabel: "a =" },
    ),
  ],
  [
    "16",
    open(
      "16",
      "Rozpatrujemy wszystkie stożki, których przekrojem osiowym jest trójkąt o obwodzie $20$. Oblicz wysokość i promień podstawy tego stożka, którego objętość jest największa. Oblicz objętość tego stożka.\n\n(W aplikacji wpisz promień, wysokość i objętość, oddzielone średnikiem.)",
      ["4; 2√5; 32√5π/3"],
      [
        "Obwód przekroju: $2l + 2r = 20$, więc $l = 10 - r$ i $h^2 = l^2 - r^2 = 100 - 20r$.",
        "$V(r) = \\frac{1}{3}\\pi r^2\\sqrt{100 - 20r}$, dziedzina $r \\in (0, 5)$.",
        "$V$ ma maksimum tam, gdzie $g(r) = r^4(100 - 20r) = 100r^4 - 20r^5$.",
        "$g'(r) = 400r^3 - 100r^4 = 100r^3(4 - r)$.",
        "$g' > 0$ na $(0, 4)$, $g' < 0$ na $(4, 5)$ – największa objętość dla $r = 4$.",
        "$h = \\sqrt{100 - 80} = 2\\sqrt{5}$.",
        "$V = \\frac{1}{3}\\pi \\cdot 16 \\cdot 2\\sqrt{5} = \\frac{32\\sqrt{5}}{3}\\pi$.",
      ],
      { answerLabel: "r;\\ h;\\ V =" },
    ),
  ],
];

export const CKE_2015_MAJ_R: ExamSheet = {
  id: "cke-2015-maj-r",
  kind: "cke",
  year: 2015,
  session: "maj",
  title: "Matura maj 2015",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/MMA-R1_1P-152.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2015/formula_od_2015/odpowiedzi/MMA-R1-N.pdf",
  },
};

export const TOPICS_2015_MAJ_R: Record<string, string> = {
  "1": "wartosc-bezwzgledna", "2": "wartosc-bezwzgledna", "3": "wzory-skroconego-mnozenia", "4": "rz-trygonometria",
  "5": "rz-geometria-analityczna", "6": "rz-granice", "7": "funkcja-kwadratowa", "8": "wzory-skroconego-mnozenia",
  "9": "rz-planimetria", "10": "rz-planimetria", "11": "rz-prawdopodobienstwo", "12": "rz-pochodna", "13": "rz-parametr",
  "14": "rz-stereometria", "15": "rz-wielomiany", "16": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2015_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["$|2x - 8| \\le 10 \\iff -10 \\le 2x - 8 \\le 10$.", "Prawy koniec przedziału to $k$."]),
  [id("2")]: h(["Rozważ osobno $x \\le 0$ i $x > 0$.", "Dla $x > 0$: $|x + 3| = x + 3$, więc zostaje $|x - 1| = 1$."]),
  [id("3")]: h(["$(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$.", "$(2\\sqrt{3})^2 = 12$, $(2\\sqrt{3})^3 = 24\\sqrt{3}$."]),
  [id("4")]: h(["Oszacuj, ile najwięcej może wynosić lewa strona.", "$\\sin x \\le 1$, $\\cos x \\le 1$."]),
  [id("5")]: h(["Zapisz prostą w postaci ogólnej $2x - y + 4 = 0$.", "$d = \\frac{|Ax_0 + By_0 + C|}{\\sqrt{A^2 + B^2}}$."]),
  [id("6")]: h(["Policz granicę każdego ułamka osobno.", "$\\frac{11}{6} - \\frac{2}{5}$ zamień na ułamek dziesiętny."]),
  [id("7")]: h(["Zapisz $f$ w postaci iloczynowej z nieznanym $a$.", "W ilorazie $a$ się skróci."]),
  [id("10")]: h(["Zapisz $|AC|^2$ z twierdzenia cosinusów w obu trójkątach $ABC$ i $ACD$.", "W czworokącie wpisanym w okrąg kąty przeciwległe sumują się do $180^\\circ$."]),
  [id("11")]: h(["Dwa przypadki: z pierwszej urny biała albo czarna – drzewko.", "W drugiej urnie jest wtedy $12$ kul; losujesz dwie naraz."]),
  [id("12")]: h(["Styczna równoległa do $y = 4x$ ma współczynnik kierunkowy $4$.", "Rozwiąż $f'(x) = 4$."]),
  [id("13")]: h(["$x_1^4 - x_2^4 = (x_1^2 - x_2^2)(x_1^2 + x_2^2)$.", "Rozważ $x_1 + x_2 = 0$ i $x_1^2 + x_2^2 = 1$ – i pamiętaj o $\\Delta > 0$."]),
  [id("14")]: h(["Kąt między ścianami mierzysz w płaszczyźnie prostopadłej do wspólnej krawędzi $SB$.", "Trójkąty $SAB$ i $SCB$ są prostokątne – policz ich wysokości opuszczone na $SB$."]),
  [id("15")]: h(["Suma współczynników to $W(1)$.", "Liczba $1$ jest jednym z pierwiastków – może być pierwszym, środkowym albo ostatnim wyrazem ciągu."]),
  [id("16")]: h(["Z obwodu przekroju wyraź tworzącą przez promień.", "Zamiast $V$ możesz maksymalizować $r^4(100 - 20r)$."]),
};
