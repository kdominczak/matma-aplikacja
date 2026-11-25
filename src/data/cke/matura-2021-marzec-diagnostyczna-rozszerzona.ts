import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom rozszerzony, marzec 2021 (formuła 2015, 50 pkt, 180 min) – arkusz
// EMAP-R0-100-2103. Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” – każdy próg schematu to
// kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – wpisuje się liczbę; w zad. 7 rozwiązania z ⟨0, π); w zad. 9, 12, 13, 15
// do sprawdzenia wpisuje się liczby po średniku; rysunki odtworzone z danych zadania.

const LABEL = "CKE · arkusz diagnostyczny marzec 2021 · rozszerzenie";
const id = (n: string) => `cke-2021-marzec-diagnostyczna-r-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "zaawansowany",
    points: 1,
    question: { id: id(n), label: LABEL, prompt, options: { A: options[0], B: options[1], C: options[2], D: options[3] }, correct, explanation },
  };
}

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });

// 8: trójkąt prostokątny ABC (kąt prosty przy C) i kwadrat ABDE zbudowany na przeciwprostokątnej
const C8: Point = [2 + 2 * Math.SQRT1_2, 4 + 2 * Math.SQRT1_2];
const F8: Plot = {
  axes: false,
  x: [-0.8, 4.8],
  y: [-0.6, 6],
  lines: [
    [
      [0, 4],
      [4, 4],
      [4, 0],
      [0, 0],
      [0, 4],
    ],
    [[0, 4], C8, [4, 4]],
  ],
  labels: [label([-0.2, 4.1], "A", "end"), label([4.2, 4.1], "B", "start"), label([C8[0], C8[1] + 0.25], "C"), label([4.2, -0.2], "D", "start"), label([-0.2, -0.2], "E", "end")],
};

// 11: graniastosłup prawidłowy trójkątny ABCDEF, odcinki AF i BF
const P11 = { A: [0, 0] as Point, B: [2.65, 0] as Point, C: [1.88, 0.52] as Point, D: [0, 2.53] as Point, E: [2.65, 2.53] as Point, F: [1.88, 3.05] as Point };
const F11: Plot = {
  axes: false,
  x: [-0.4, 3.1],
  y: [-0.4, 3.35],
  lines: [[P11.A, P11.B, P11.E, P11.F, P11.D, P11.A], [P11.D, P11.E], [P11.A, P11.F, P11.B]],
  guides: [[P11.A, P11.C, P11.B], [P11.C, P11.F]],
  labels: [
    label([-0.1, -0.2], "A", "end"),
    label([2.75, -0.2], "B", "start"),
    label([1.96, 0.62], "C", "start"),
    label([-0.1, 2.53], "D", "end"),
    label([2.75, 2.53], "E", "start"),
    label([1.88, 3.2], "F"),
  ],
};

// 15: wykres f(x) = 9/x⁴, przykładowy trójkąt ABC dla A = (1,3; 9/1,3⁴), C = (0, −1/3)
const f15 = (x: number) => 9 / x ** 4;
const t15 = 1.3;
const F15: Plot = {
  x: [-4.2, 4.2],
  y: [-0.8, 4.4],
  lines: [
    Array.from({ length: 61 }, (_, i): Point => {
      const x = -4 + i * ((4 - 1.21) / 60);
      return [x, f15(x)];
    }),
    Array.from({ length: 61 }, (_, i): Point => {
      const x = 1.21 + i * ((4 - 1.21) / 60);
      return [x, f15(x)];
    }),
  ],
  guides: [
    [
      [-t15, f15(t15)],
      [t15, f15(t15)],
      [0, -1 / 3],
      [-t15, f15(t15)],
    ],
  ],
  dots: [{ at: [t15, f15(t15)] }, { at: [-t15, f15(t15)] }, { at: [0, -1 / 3] }],
  labels: [label([t15 + 0.2, f15(t15)], "A", "start"), label([-t15 - 0.2, f15(t15)], "B", "end"), label([0.2, -0.55], "C", "start")],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Liczba $\\log_2 9$ jest równa",
      ["$\\frac{1}{\\log_3 4}$", "$\\log_3 4$", "$\\frac{1}{\\log_3 \\sqrt{2}}$", "$\\log_3 \\sqrt{2}$"],
      "C",
      "$\\log_2 9 = \\frac{1}{\\log_9 2} = \\frac{1}{\\frac{1}{2}\\log_3 2} = \\frac{1}{\\log_3 \\sqrt{2}}$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Dane są dwie urny z kulami. W pierwszej urnie jest $10$ kul: $8$ białych i $2$ czarne, w drugiej jest $8$ kul: $5$ białych i $3$ czarne. Wylosowanie każdej z urn jest jednakowo prawdopodobne. Wylosowano jedną z tych urn i wyciągnięto z niej losowo jedną kulę. Wyciągnięta kula była czarna. Prawdopodobieństwo zdarzenia, że wylosowana kula pochodziła z pierwszej z tych urn, jest równe",
      ["$\\frac{2}{18}$", "$\\frac{15}{23}$", "$\\frac{8}{23}$", "$\\frac{5}{18}$"],
      "C",
      "$P(\\text{czarna}) = \\frac{1}{2} \\cdot \\frac{2}{10} + \\frac{1}{2} \\cdot \\frac{3}{8} = \\frac{23}{80}$, a $P(\\text{I} \\cap \\text{czarna}) = \\frac{1}{10} = \\frac{8}{80}$; wzór Bayesa: $\\frac{8}{23}$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Prosta dana równaniem $y = \\frac{1}{2}x + \\frac{3}{2}$ jest prostopadła do stycznej do wykresu funkcji $f(x) = x^4 - 3x^3 + x^2 + x + 5$ w punkcie",
      ["$(-1, 6)$", "$(0, 5)$", "$(1, 5)$", "$(2, 3)$"],
      "C",
      "Styczna ma współczynnik $-2$: $f'(x) = 4x^3 - 9x^2 + 2x + 1 = -2$ dla $x = 1$, a $f(1) = 5$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Liczba $x$ jest sumą wszystkich wyrazów nieskończonego ciągu geometrycznego o pierwszym wyrazie równym $1$ i ilorazie $\\frac{1}{\\sqrt{3}}$. Liczba $y$ jest sumą wszystkich wyrazów nieskończonego ciągu geometrycznego o pierwszym wyrazie równym $1$ i ilorazie $\\left(-\\frac{1}{\\sqrt{3}}\\right)$. Wynika stąd, że liczba $x - y$ jest równa",
      ["$0$", "$\\sqrt{3}$", "$\\frac{2}{\\sqrt{3} - 1}$", "$3$"],
      "B",
      "$x = \\frac{\\sqrt{3}}{\\sqrt{3} - 1}$, $y = \\frac{\\sqrt{3}}{\\sqrt{3} + 1}$, więc $x - y = \\frac{\\sqrt{3} \\cdot 2}{3 - 1} = \\sqrt{3}$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Oblicz, ile jest liczb dziesięciocyfrowych takich, że suma cyfr w każdej z tych liczb jest równa $13$ i żadna cyfra nie jest zerem.\n\nWpisz kolejno – od lewej do prawej – cyfrę setek, dziesiątek i jedności otrzymanego wyniku.",
      ["220"],
      [
        "Każda z $10$ cyfr jest co najmniej $1$, więc trzeba rozdzielić nadwyżkę $13 - 10 = 3$: jedna cyfra $4$ ($10$ liczb), cyfry $3$ i $2$ ($10 \\cdot 9 = 90$) albo trzy cyfry $2$ ($\\binom{10}{3} = 120$).",
        "Razem $10 + 90 + 120 = 220$ – cyfry $2$, $2$, $0$.",
      ],
      { answerLabel: "n =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Wykaż, że dla każdej liczby rzeczywistej $x$ większej od $2$ i dla każdej liczby rzeczywistej $y$ prawdziwa jest nierówność $5x^2 - 6xy + 3y^2 - 2x - 4 > 0$.",
      [],
      [
        "Grupujemy: $3y^2 - 6xy + 3x^2 = 3(y - x)^2$, więc lewa strona to $3(y - x)^2 + 2x^2 - 2x - 4$.",
        "$2x^2 - 2x - 4 = 2(x - 2)(x + 1)$.",
        "$3(y - x)^2 \\ge 0$, a dla $x > 2$: $2(x - 2)(x + 1) > 0$ – suma jest dodatnia.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Rozwiąż równanie:\n\n$$\\sin\\left(x + \\frac{1}{4}\\pi\\right) \\cdot \\cos\\left(x + \\frac{1}{4}\\pi\\right) = \\frac{\\sqrt{2}}{4}$$\n\n(W aplikacji wpisz rozwiązania z przedziału $\\langle 0, \\pi)$, oddzielone średnikiem.)",
      ["π/8; 7π/8"],
      [
        "$\\sin\\alpha\\cos\\alpha = \\frac{1}{2}\\sin 2\\alpha$: $\\frac{1}{2}\\sin\\left(2x + \\frac{\\pi}{2}\\right) = \\frac{\\sqrt{2}}{4}$.",
        "$\\sin\\left(2x + \\frac{\\pi}{2}\\right) = \\cos 2x$, więc $\\cos 2x = \\frac{\\sqrt{2}}{2}$.",
        "$2x = -\\frac{\\pi}{4} + 2k\\pi$ lub $2x = \\frac{\\pi}{4} + 2k\\pi$.",
        "$x = -\\frac{\\pi}{8} + k\\pi$ lub $x = \\frac{\\pi}{8} + k\\pi$, $k \\in \\mathbb{Z}$ (w $\\langle 0, \\pi)$: $\\frac{\\pi}{8}$ i $\\frac{7\\pi}{8}$).",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Na przeciwprostokątnej $AB$ trójkąta prostokątnego $ABC$ zbudowano kwadrat $ABDE$ (zobacz rysunek). Stosunek pola trójkąta do pola kwadratu jest równy $k$.\n\nWykaż, że suma tangensów kątów ostrych tego trójkąta jest równa $\\frac{1}{2k}$.",
      [],
      [
        "Niech przyprostokątne mają długości $a$, $b$, a przeciwprostokątna $c$: $k = \\frac{\\frac{1}{2}ab}{c^2}$, czyli $ab = 2kc^2$.",
        "Suma tangensów kątów ostrych: $\\frac{a}{b} + \\frac{b}{a} = \\frac{a^2 + b^2}{ab}$.",
        "$a^2 + b^2 = c^2$, więc suma to $\\frac{c^2}{2kc^2} = \\frac{1}{2k}$.",
        "Co kończy dowód.",
      ],
      { format: "proof", figure: F8 },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Czworokąt $ABCD$ jest wpisany w okrąg o promieniu $R = 5\\sqrt{2}$. Przekątna $BD$ tego czworokąta ma długość $10$. Kąty wewnętrzne $BAD$ i $ADC$ czworokąta $ABCD$ są ostre, a iloczyn sinusów wszystkich jego kątów wewnętrznych jest równy $\\frac{3}{8}$. Oblicz miary kątów wewnętrznych tego czworokąta.\n\n(W aplikacji wpisz miary kątów $A$, $B$, $C$, $D$ w stopniach, oddzielone średnikiem.)",
      ["45; 120; 135; 60"],
      [
        "Twierdzenie sinusów w trójkącie $ABD$: $\\frac{10}{\\sin\\angle BAD} = 2R = 10\\sqrt{2}$, więc $\\sin\\angle BAD = \\frac{\\sqrt{2}}{2}$ i (kąt ostry) $|\\angle BAD| = 45^\\circ$.",
        "Czworokąt wpisany w okrąg: $|\\angle BCD| = 135^\\circ$ i $\\sin\\angle BCD = \\sin\\angle BAD$, $\\sin\\angle ADC = \\sin\\angle ABC$.",
        "$\\left(\\frac{\\sqrt{2}}{2}\\right)^2 \\sin^2\\angle ABC = \\frac{3}{8}$, więc $\\sin\\angle ABC = \\frac{\\sqrt{3}}{2}$.",
        "Kąt $ADC$ jest ostry, więc $|\\angle ADC| = 60^\\circ$ i $|\\angle ABC| = 120^\\circ$; kąty: $45^\\circ$, $120^\\circ$, $135^\\circ$, $60^\\circ$.",
      ],
      { answerLabel: "A;\\ B;\\ C;\\ D =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Reszty z dzielenia wielomianu $W(x) = x^4 + bx^3 + cx^2$ przez dwumiany $(x - 2)$ i $(x - 3)$ są odpowiednio równe $(-8)$ oraz $(-18)$. Oblicz resztę z dzielenia wielomianu $W$ przez dwumian $(x - 4)$.",
      ["0"],
      [
        "$W(2) = 16 + 8b + 4c = -8$, czyli $2b + c = -6$.",
        "$W(3) = 81 + 27b + 9c = -18$, czyli $3b + c = -11$.",
        "$b = -5$, $c = 4$.",
        "Reszta: $W(4) = 256 - 320 + 64 = 0$.",
      ],
      { answerLabel: "r =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Dany jest graniastosłup prawidłowy trójkątny $ABCDEF$. Krawędź podstawy tego graniastosłupa ma długość $4$, a wysokość graniastosłupa jest równa $6$ (zobacz rysunek).\n\nOblicz sinus kąta $AFB$.",
      ["4√3/13"],
      [
        "$|AF|^2 = |AC|^2 + |CF|^2 = 16 + 36 = 52$ i tak samo $|BF|^2 = 52$.",
        "Twierdzenie cosinusów w trójkącie $AFB$: $16 = 52 + 52 - 2 \\cdot 52\\cos\\angle AFB$.",
        "$\\cos\\angle AFB = \\frac{88}{104} = \\frac{11}{13}$.",
        "$\\sin\\angle AFB = \\sqrt{1 - \\frac{121}{169}} = \\frac{4\\sqrt{3}}{13}$.",
      ],
      { answerLabel: "\\sin\\angle AFB =", figure: F11 },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Czterowyrazowy ciąg $(a, b, c, d)$ jest rosnący i arytmetyczny. Kwadrat największego wyrazu tego ciągu jest równy podwojonej sumie kwadratów pozostałych wyrazów tego ciągu. Ponadto ciąg $(a + 100, b, c)$ jest geometryczny. Oblicz wyrazy ciągu $(a, b, c, d)$.\n\n(W aplikacji wpisz wyrazy oddzielone średnikiem.)",
      ["-36; 144; 324; 504"],
      [
        "$a = b - r$, $c = b + r$, $d = b + 2r$, $r > 0$: $(b + 2r)^2 = 2\\left[(b - r)^2 + b^2 + (b + r)^2\\right]$.",
        "$4br = 5b^2$, czyli $b = 0$ lub $b = \\frac{4}{5}r$.",
        "Warunek ciągu geometrycznego: $b^2 = (a + 100)c$.",
        "Dla $b = 0$: $r = 100$, ale ciąg $(0, 0, 100)$ nie jest geometryczny – odrzucamy; dla $b = \\frac{4}{5}r$: $\\frac{16}{25}r^2 = \\left(100 - \\frac{r}{5}\\right) \\cdot \\frac{9r}{5}$, czyli $r = 180$.",
        "$(a, b, c, d) = (-36, 144, 324, 504)$.",
      ],
      { answerLabel: "a;\\ b;\\ c;\\ d =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Dany jest równoległobok, którego boki zawierają się w prostych o równaniach: $y = x + b$, $y = x + 2b$, $y = b$, $y = 2$, gdzie liczba rzeczywista $b$ spełnia warunki: $b \\ne 2$ i $b \\ne 0$. Wyznacz wszystkie wartości parametru $b$, dla których pole tego równoległoboku jest równe $1$.\n\n(W aplikacji wpisz wartości $b$, oddzielone średnikiem.)",
      ["1; 1 - √2; 1 + √2"],
      [
        "Bok na prostej $y = b$: od $(0, b)$ do $(-b, b)$ – długość $|b|$.",
        "Wysokość: odległość prostych $y = b$ i $y = 2$, czyli $|2 - b|$.",
        "$P = |b| \\cdot |2 - b| = 1$, czyli $b(2 - b) = 1$ lub $b(2 - b) = -1$.",
        "$b^2 - 2b + 1 = 0$ daje $b = 1$.",
        "$b^2 - 2b - 1 = 0$ daje $b = 1 - \\sqrt{2}$ lub $b = 1 + \\sqrt{2}$.",
      ],
      { answerLabel: "b =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Wyznacz wszystkie wartości parametru $a$, dla których równanie $x^2 - 2ax + a^3 - 2a = 0$ ma dwa różne rozwiązania dodatnie.",
      ["(√2, 2)"],
      [
        "$\\Delta = 4a^2 - 4(a^3 - 2a) > 0 \\iff a(a - 2)(a + 1) < 0$.",
        "$a \\in (-\\infty, -1) \\cup (0, 2)$.",
        "Suma rozwiązań dodatnia: $2a > 0$, czyli $a > 0$.",
        "Iloczyn dodatni: $a^3 - 2a = a(a^2 - 2) > 0$, czyli (dla $a > 0$) $a > \\sqrt{2}$.",
        "Część wspólna: $a \\in \\left(\\sqrt{2}, 2\\right)$.",
      ],
      { answerLabel: "a \\in" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozpatrujemy wszystkie trójkąty $ABC$, których wierzchołki $A$ i $B$ leżą na wykresie funkcji $f$ określonej wzorem $f(x) = \\frac{9}{x^4}$ dla $x \\ne 0$. Punkt $C$ ma współrzędne $\\left(0, -\\frac{1}{3}\\right)$, a punkty $A$ i $B$ są położone symetrycznie względem osi $Oy$ (zobacz rysunek). Oblicz współrzędne wierzchołków $A$ i $B$, dla których pole trójkąta $ABC$ jest najmniejsze. Oblicz to najmniejsze pole.\n\n(W aplikacji wpisz pierwszą współrzędną $A$ (dodatnią), drugą współrzędną $A$ i najmniejsze pole, oddzielone średnikiem.)",
      ["3; 1/9; 4/3"],
      [
        "$A = \\left(t, \\frac{9}{t^4}\\right)$, $B = \\left(-t, \\frac{9}{t^4}\\right)$, $t > 0$.",
        "Pole: $P(t) = \\frac{1}{2} \\cdot 2t \\cdot \\left(\\frac{9}{t^4} + \\frac{1}{3}\\right) = \\frac{9}{t^3} + \\frac{t}{3}$.",
        "$P'(t) = -\\frac{27}{t^4} + \\frac{1}{3}$.",
        "$P'(t) = 0 \\iff t^4 = 81 \\iff t = 3$.",
        "$P' < 0$ na $(0, 3)$, $P' > 0$ na $(3, +\\infty)$ – pole najmniejsze dla $t = 3$: $A = \\left(3, \\frac{1}{9}\\right)$, $B = \\left(-3, \\frac{1}{9}\\right)$.",
        "$P(3) = \\frac{1}{3} + 1 = \\frac{4}{3}$.",
      ],
      { answerLabel: "x_A;\\ y_A;\\ P =", figure: F15 },
    ),
  ],
];

export const CKE_2021_MARZEC_DIAGNOSTYCZNA_R: ExamSheet = {
  id: "cke-2021-marzec-diagnostyczna-r",
  kind: "cke",
  series: "diagnostyczna",
  year: 2021,
  session: "marzec",
  formula: "2015",
  title: "Arkusz diagnostyczny marzec 2021",
  subtitle: "Test diagnostyczny CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EMAP-R0-100-2103.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2021/EMAP-R0-100-2103-zasady.pdf",
  },
};

export const TOPICS_2021_MARZEC_DIAGNOSTYCZNA_R: Record<string, string> = {
  "1": "logarytmy", "2": "rz-prawdopodobienstwo", "3": "rz-pochodna", "4": "rz-granice", "5": "rz-kombinatoryka",
  "6": "wzory-skroconego-mnozenia", "7": "rz-trygonometria", "8": "rz-planimetria", "9": "rz-planimetria", "10": "rz-wielomiany",
  "11": "rz-stereometria", "12": "ciagi", "13": "rz-geometria-analityczna", "14": "rz-parametr", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2021_MARZEC_DIAGNOSTYCZNA_R: Record<string, CkeHelp> = {
  [id("1")]: h(["$\\log_a b = \\frac{1}{\\log_b a}$.", "$\\log_9 2 = \\frac{1}{2}\\log_3 2 = \\log_3 \\sqrt{2}$."]),
  [id("2")]: h(["Prawdopodobieństwo warunkowe „z której urny, skoro czarna” – wzór Bayesa.", "Najpierw policz całkowite prawdopodobieństwo wylosowania kuli czarnej."]),
  [id("3")]: h(["Styczna prostopadła do prostej o współczynniku $\\frac{1}{2}$ ma współczynnik $-2$.", "Sprawdź, w którym z punktów $f'(x) = -2$."]),
  [id("4")]: h(["Suma szeregu geometrycznego: $\\frac{a_1}{1 - q}$.", "Usuń niewymierność z mianowników i odejmij."]),
  [id("5")]: h(["Każda cyfra to co najmniej $1$ – rozdziel nadwyżkę $3$ między $10$ cyfr.", "Przypadki: $4$; $3$ i $2$; trzy dwójki."]),
  [id("7")]: h(["$\\sin\\alpha\\cos\\alpha = \\frac{1}{2}\\sin 2\\alpha$.", "$\\sin\\left(2x + \\frac{\\pi}{2}\\right) = \\cos 2x$."]),
  [id("9")]: h(["Twierdzenie sinusów w trójkącie $ABD$ daje kąt $BAD$.", "W czworokącie wpisanym w okrąg przeciwległe kąty mają równe sinusy."]),
  [id("10")]: h(["Reszta z dzielenia przez $x - a$ to $W(a)$ – dwa równania z $b$ i $c$.", "Na koniec policz $W(4)$."]),
  [id("11")]: h(["$AF$ i $BF$ to przekątne ścian bocznych – policz je z Pitagorasa.", "Twierdzenie cosinusów w trójkącie $AFB$, potem jedynka trygonometryczna."]),
  [id("12")]: h(["Zapisz wyrazy przez środkowy $b$ i różnicę $r$.", "Pamiętaj o sprawdzeniu, czy ciąg $(a + 100, b, c)$ naprawdę jest geometryczny."]),
  [id("13")]: h(["Bok na prostej $y = b$ wyznacz z przecięć z prostymi ukośnymi.", "Wysokość to odległość prostych $y = b$ i $y = 2$."]),
  [id("14")]: h(["Warunki: $\\Delta > 0$, suma i iloczyn rozwiązań dodatnie.", "Rozłóż $\\Delta$ na czynniki."]),
  [id("15")]: h(["Zapisz pole przez pierwszą współrzędną $t > 0$ punktu $A$.", "Najmniejszą wartość znajdź pochodną."]),
};
