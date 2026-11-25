import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2022 (formuła 2015, 50 pkt, 180 min) – arkusz EMAP-R0-100-2205.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2022) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 11, 12, 14, 15 do sprawdzenia wpisuje się
// liczby po średniku; w zad. 9 – zbiór rozwiązań nierówności; rysunek do zad. 13 odtworzony.

const LABEL = "Matura CKE · maj 2022 · rozszerzenie";
const id = (n: string) => `cke-2022-maj-r-${n}`;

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

// 13: graniastosłup prosty ABCDEFGH (rzut ukośny), trójkąt AFH zacieniowany
const P13 = {
  D: [0, 0] as Point,
  A: [1.4, 0] as Point,
  B: [1.98, 0.7] as Point,
  C: [0.58, 0.7] as Point,
  H: [0, 2.35] as Point,
  E: [1.4, 2.35] as Point,
  F: [1.98, 2.95] as Point,
  G: [0.58, 2.95] as Point,
};
const F13: Plot = {
  axes: false,
  x: [-0.5, 2.4],
  y: [-0.35, 3.25],
  fills: [[P13.A, P13.F, P13.H]],
  lines: [
    [P13.D, P13.A, P13.B, P13.F, P13.G, P13.H, P13.D],
    [P13.H, P13.E, P13.F],
    [P13.A, P13.E],
    [P13.A, P13.H],
    [P13.A, P13.F],
    [P13.H, P13.F],
  ],
  guides: [[P13.D, P13.C, P13.B], [P13.C, P13.G]],
  labels: [
    label([-0.08, -0.15], "D", "end"),
    label([1.4, -0.25], "A"),
    label([2.06, 0.7], "B", "start"),
    label([0.5, 0.82], "C", "end"),
    label([-0.08, 2.35], "H", "end"),
    label([1.48, 2.25], "E", "start"),
    label([2.04, 3.05], "F", "start"),
    label([0.58, 3.12], "G"),
    label([-0.15, 1.2], "h", "end"),
    label([1.28, 0.42], "α"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $\\log_3 \\sqrt{27} - \\log_{27} \\sqrt{3}$ jest równa", ["$\\frac{4}{3}$", "$\\frac{1}{2}$", "$\\frac{11}{12}$", "$3$"], "A", "$\\log_3 3^{\\frac{3}{2}} = \\frac{3}{2}$, $\\log_{27} 3^{\\frac{1}{2}} = \\frac{1}{6}$; różnica $\\frac{4}{3}$.")],
  [
    "2",
    closed(
      "2",
      "Funkcja $f$ jest określona wzorem $f(x) = \\frac{x^3 - 8}{x - 2}$ dla każdej liczby rzeczywistej $x \\ne 2$. Wartość pochodnej tej funkcji dla argumentu $x = \\frac{1}{2}$ jest równa",
      ["$\\frac{3}{4}$", "$\\frac{9}{4}$", "$3$", "$\\frac{54}{8}$"],
      "C",
      "$f(x) = x^2 + 2x + 4$ dla $x \\ne 2$, więc $f'(x) = 2x + 2$ i $f'\\left(\\frac{1}{2}\\right) = 3$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Jeżeli $\\cos\\beta = -\\frac{1}{3}$ i $\\beta \\in \\left(\\pi, \\frac{3}{2}\\pi\\right)$, to wartość wyrażenia $\\sin\\left(\\beta - \\frac{1}{3}\\pi\\right)$ jest równa",
      ["$\\frac{-2\\sqrt{2} + \\sqrt{3}}{6}$", "$\\frac{2\\sqrt{6} + 1}{6}$", "$\\frac{2\\sqrt{2} + \\sqrt{3}}{6}$", "$\\frac{1 - 2\\sqrt{6}}{6}$"],
      "A",
      "$\\sin\\beta = -\\frac{2\\sqrt{2}}{3}$ (III ćwiartka); $\\sin\\beta\\cos\\frac{\\pi}{3} - \\cos\\beta\\sin\\frac{\\pi}{3} = -\\frac{\\sqrt{2}}{3} + \\frac{\\sqrt{3}}{6} = \\frac{-2\\sqrt{2} + \\sqrt{3}}{6}$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Dane są dwie urny z kulami. W każdej z urn jest siedem kul. W pierwszej urnie są jedna kula biała i sześć kul czarnych, w drugiej urnie są cztery kule białe i trzy kule czarne. Rzucamy jeden raz symetryczną monetą. Jeżeli wypadnie reszka, to losujemy jedną kulę z pierwszej urny, w przeciwnym przypadku – jedną kulę z drugiej urny. Prawdopodobieństwo zdarzenia polegającego na tym, że wylosujemy kulę białą w tym doświadczeniu, jest równe",
      ["$\\frac{5}{14}$", "$\\frac{9}{14}$", "$\\frac{5}{7}$", "$\\frac{6}{7}$"],
      "A",
      "$\\frac{1}{2} \\cdot \\frac{1}{7} + \\frac{1}{2} \\cdot \\frac{4}{7} = \\frac{5}{14}$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Ciąg $(a_n)$ jest określony dla każdej liczby naturalnej $n \\ge 1$ wzorem $a_n = \\frac{(7p - 1)n^3 + 5pn - 3}{(p + 1)n^3 + n^2 + p}$, gdzie $p$ jest liczbą rzeczywistą dodatnią. Oblicz wartość $p$, dla której granica ciągu $(a_n)$ jest równa $\\frac{4}{3}$.\n\nWpisz kolejno – od lewej do prawej – pierwszą, drugą oraz trzecią cyfrę po przecinku nieskończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["411", "7/17"],
      ["Granica: $\\frac{7p - 1}{p + 1} = \\frac{4}{3}$, więc $21p - 3 = 4p + 4$ i $p = \\frac{7}{17}$.", "$\\frac{7}{17} = 0{,}4117\\ldots$ – cyfry $4$, $1$, $1$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Wykaż, że dla każdej liczby rzeczywistej $x$ i dla każdej liczby rzeczywistej $y$ takich, że $2x > y$, spełniona jest nierówność\n\n$$7x^3 + 4x^2y \\ge y^3 + 2xy^2 - x^3$$",
      [],
      [
        "Przenosimy wszystko na lewą stronę: $8x^3 + 4x^2y - 2xy^2 - y^3 \\ge 0$.",
        "Grupujemy: $4x^2(2x + y) - y^2(2x + y) = (2x + y)(2x - y)(2x + y) = (2x + y)^2(2x - y)$.",
        "$(2x + y)^2 \\ge 0$ i $2x - y > 0$, więc iloczyn jest nieujemny – nierówność jest prawdziwa.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Rozwiąż równanie:\n\n$$|x - 3| = 2x + 11$$",
      ["-8/3"],
      [
        "Dla $x \\ge 3$: $x - 3 = 2x + 11$, czyli $x = -14$ – nie należy do przedziału.",
        "Dla $x < 3$: $3 - x = 2x + 11$, czyli $x = -\\frac{8}{3}$.",
        "$-\\frac{8}{3} < 3$, więc rozwiązaniem jest $x = -\\frac{8}{3}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Punkt $P$ jest punktem przecięcia przekątnych trapezu $ABCD$. Długość podstawy $CD$ jest o $2$ mniejsza od długości podstawy $AB$. Promień okręgu opisanego na trójkącie ostrokątnym $CPD$ jest o $3$ mniejszy od promienia okręgu opisanego na trójkącie $APB$.\n\nWykaż, że spełniony jest warunek $|DP|^2 + |CP|^2 - |CD|^2 = \\frac{4\\sqrt{2}}{3} \\cdot |DP| \\cdot |CP|$.",
      [],
      [
        "Trójkąty $CPD$ i $APB$ są podobne (podstawy trapezu są równoległe), więc stosunek promieni okręgów opisanych równa się stosunkowi boków: $\\frac{R - 3}{R} = \\frac{|AB| - 2}{|AB|}$, skąd $|AB| = \\frac{2}{3}R$.",
        "Z twierdzenia sinusów w trójkącie $APB$: $\\sin\\angle APB = \\frac{|AB|}{2R} = \\frac{1}{3}$; kąt $CPD$ jest wierzchołkowy z $APB$ i ostry, więc $\\cos\\angle CPD = \\frac{2\\sqrt{2}}{3}$.",
        "Twierdzenie cosinusów w trójkącie $CPD$: $|CD|^2 = |DP|^2 + |CP|^2 - 2 \\cdot \\frac{2\\sqrt{2}}{3}|DP||CP|$, czyli teza.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Reszta z dzielenia wielomianu $W(x) = 4x^3 - 6x^2 - (5m + 1)x - 2m$ przez dwumian $x + 2$ jest równa $(-30)$.\n\nOblicz $m$ i dla wyznaczonej wartości $m$ rozwiąż nierówność $W(x) \\ge 0$.\n\n(W aplikacji wpisz zbiór rozwiązań nierówności.)",
      ["[-1, -1/2] ∪ [3, +∞)"],
      [
        "$W(-2) = -32 - 24 + 2(5m + 1) - 2m = 8m - 54 = -30$, więc $m = 3$.",
        "$W(x) = 4x^3 - 6x^2 - 16x - 6$; $W(-1) = 0$, więc $W(x) = (x + 1)(4x^2 - 10x - 6) = 2(x + 1)(2x + 1)(x - 3)$.",
        "Pierwiastki: $-1$, $-\\frac{1}{2}$, $3$.",
        "$W(x) \\ge 0$ dla $x \\in \\left\\langle -1, -\\frac{1}{2}\\right\\rangle \\cup \\langle 3, +\\infty)$.",
      ],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Ciąg $(a_n)$, określony dla każdej liczby naturalnej $n \\ge 1$, jest geometryczny i ma wszystkie wyrazy dodatnie. Ponadto $a_1 = 675$ i $a_{22} = \\frac{5}{4}a_{23} + \\frac{1}{5}a_{21}$.\n\nCiąg $(b_n)$, określony dla każdej liczby naturalnej $n \\ge 1$, jest arytmetyczny. Suma wszystkich wyrazów ciągu $(a_n)$ jest równa sumie dwudziestu pięciu początkowych kolejnych wyrazów ciągu $(b_n)$. Ponadto $a_3 = b_4$. Oblicz $b_1$.",
      ["129"],
      [
        "Dzielimy równość przez $a_{21} > 0$: $q = \\frac{5}{4}q^2 + \\frac{1}{5}$, czyli $(5q - 2)^2 = 0$ i $q = \\frac{2}{5}$.",
        "Suma wszystkich wyrazów $(a_n)$: $\\frac{675}{1 - \\frac{2}{5}} = 1125$; $a_3 = 675 \\cdot \\frac{4}{25} = 108$.",
        "Ciąg $(b_n)$: $b_1 + 3r = 108$ i $\\frac{2b_1 + 24r}{2} \\cdot 25 = 1125$, czyli $b_1 + 12r = 45$.",
        "$9r = -63$, $r = -7$, więc $b_1 = 129$.",
      ],
      { answerLabel: "b_1 =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Rozwiąż równanie $\\sin x + \\sin 2x + \\sin 3x = 0$ w przedziale $\\langle 0, \\pi\\rangle$.\n\n(W aplikacji wpisz rozwiązania oddzielone średnikiem.)",
      ["0; π/2; 2π/3; π"],
      [
        "$\\sin x + \\sin 3x = 2\\sin 2x\\cos x$, więc równanie ma postać $\\sin 2x(2\\cos x + 1) = 0$.",
        "$\\sin 2x = 0$ lub $\\cos x = -\\frac{1}{2}$.",
        "$\\sin 2x = 0$ w przedziale: $x \\in \\left\\{0, \\frac{\\pi}{2}, \\pi\\right\\}$.",
        "$\\cos x = -\\frac{1}{2}$ w przedziale: $x = \\frac{2\\pi}{3}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Wyznacz wszystkie wartości parametru $m$, dla których równanie\n\n$$x^2 - (m + 1)x + m = 0$$\n\nma dwa różne rozwiązania rzeczywiste $x_1$ oraz $x_2$, spełniające warunki:\n\n$$x_1 \\ne 0, \\quad x_2 \\ne 0 \\quad \\text{oraz} \\quad \\frac{1}{x_1} + \\frac{1}{x_2} + 2 = \\frac{1}{x_1^2} + \\frac{1}{x_2^2}$$\n\n(W aplikacji wpisz wartości $m$, oddzielone średnikiem.)",
      ["-1; 1/2"],
      [
        "$x^2 - (m + 1)x + m = (x - 1)(x - m)$ – rozwiązania $1$ i $m$.",
        "Dwa różne niezerowe rozwiązania: $m \\ne 1$ i $m \\ne 0$.",
        "Warunek: $1 + \\frac{1}{m} + 2 = 1 + \\frac{1}{m^2}$.",
        "$2m^2 + m - 1 = 0$.",
        "$m = -1$ lub $m = \\frac{1}{2}$ – obie wartości spełniają warunki.",
      ],
      { answerLabel: "m =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Dany jest graniastosłup prosty $ABCDEFGH$ o podstawie prostokątnej $ABCD$. Przekątne $AH$ i $AF$ ścian bocznych tworzą kąt ostry o mierze $\\alpha$ takiej, że $\\sin\\alpha = \\frac{12}{13}$ (zobacz rysunek). Pole trójkąta $AFH$ jest równe $26{,}4$.\n\nOblicz wysokość $h$ tego graniastosłupa.",
      ["√22"],
      [
        "Niech $|AB| = a$, $|AD| = b$: $|AH|^2 = b^2 + h^2$, $|AF|^2 = a^2 + h^2$, $|HF|^2 = a^2 + b^2$; $\\cos\\alpha = \\frac{5}{13}$.",
        "Twierdzenie cosinusów w trójkącie $AFH$: $a^2 + b^2 = (b^2 + h^2) + (a^2 + h^2) - 2|AH||AF| \\cdot \\frac{5}{13}$.",
        "Stąd $|AH| \\cdot |AF| = \\frac{13}{5}h^2$.",
        "Pole: $\\frac{1}{2}|AH||AF|\\sin\\alpha = \\frac{1}{2} \\cdot \\frac{13}{5}h^2 \\cdot \\frac{12}{13} = \\frac{6}{5}h^2 = 26{,}4$.",
        "$h^2 = 22$, $h = \\sqrt{22}$.",
      ],
      { answerLabel: "h =", figure: F13 },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Punkt $A = (-3, 2)$ jest wierzchołkiem trójkąta równoramiennego $ABC$, w którym $|AC| = |BC|$. Pole tego trójkąta jest równe $15$. Bok $BC$ zawarty jest w prostej o równaniu $y = x - 1$. Oblicz współrzędne wierzchołków $B$ i $C$ tego trójkąta.\n\n(Zadanie ma cztery rozwiązania. W aplikacji wpisz wszystkie możliwe pierwsze współrzędne punktu $B$, oddzielone średnikiem.)",
      ["-1; 9; 1; -9"],
      [
        "Wysokość opuszczona z $A$ na prostą $BC$: $d = \\frac{|-3 - 2 - 1|}{\\sqrt{2}} = 3\\sqrt{2}$.",
        "Z pola: $\\frac{1}{2}|BC| \\cdot 3\\sqrt{2} = 15$, więc $|BC| = 5\\sqrt{2} = |AC|$.",
        "$C = (t, t - 1)$ i $|AC|^2 = (t + 3)^2 + (t - 3)^2 = 50$.",
        "$t^2 = 16$: $C = (4, 3)$ lub $C = (-4, -5)$.",
        "$B$ leży na prostej w odległości $5\\sqrt{2}$ od $C$: $B = C \\pm (5, 5)$.",
        "Rozwiązania: $C = (4, 3)$, $B = (-1, -2)$ lub $B = (9, 8)$; $C = (-4, -5)$, $B = (1, 0)$ lub $B = (-9, -10)$.",
      ],
      { answerLabel: "x_B =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozpatrujemy wszystkie trójkąty równoramienne o obwodzie równym $18$.\n\n" +
        "a) Wykaż, że pole $P$ każdego z tych trójkątów, jako funkcja długości $b$ ramienia, wyraża się wzorem $P(b) = \\frac{(18 - 2b) \\cdot \\sqrt{18b - 81}}{2}$.\n\n" +
        "b) Wyznacz dziedzinę funkcji $P$.\n\n" +
        "c) Oblicz długości boków tego z rozpatrywanych trójkątów, który ma największe pole.\n\n(W aplikacji wpisz długość ramienia i podstawy, oddzielone średnikiem.)",
      ["6; 6"],
      [
        "Podstawa $a = 18 - 2b$, wysokość $h = \\sqrt{b^2 - \\left(\\frac{a}{2}\\right)^2} = \\sqrt{b^2 - (9 - b)^2} = \\sqrt{18b - 81}$.",
        "$P(b) = \\frac{1}{2}ah = \\frac{(18 - 2b)\\sqrt{18b - 81}}{2}$.",
        "Dziedzina: $18 - 2b > 0$ i $18b - 81 > 0$, czyli $b \\in \\left(\\frac{9}{2}, 9\\right)$.",
        "Maksymalizujemy $g(b) = (9 - b)^2(2b - 9)$ (bo $P^2 = 9g$).",
        "$g'(b) = 2(9 - b)(18 - 3b)$.",
        "$g' > 0$ na $\\left(\\frac{9}{2}, 6\\right)$, $g' < 0$ na $(6, 9)$ – największe pole dla $b = 6$.",
        "Boki: $6$, $6$, $6$ – trójkąt równoboczny.",
      ],
      { answerLabel: "b;\\ a =" },
    ),
  ],
];

export const CKE_2022_MAJ_R: ExamSheet = {
  id: "cke-2022-maj-r",
  kind: "cke",
  year: 2022,
  session: "maj",
  title: "Matura maj 2022",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2022/Matematyka/poziom_rozszerzony/EMAP-R0-100-2205.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2022/Zasady_oceniania/EMAP-R0-100-2205-zasady.pdf",
  },
};

export const TOPICS_2022_MAJ_R: Record<string, string> = {
  "1": "logarytmy", "2": "rz-pochodna", "3": "rz-trygonometria", "4": "rz-prawdopodobienstwo", "5": "rz-granice",
  "6": "rz-wielomiany", "7": "wartosc-bezwzgledna", "8": "rz-planimetria", "9": "rz-wielomiany", "10": "ciagi",
  "11": "rz-trygonometria", "12": "rz-parametr", "13": "rz-stereometria", "14": "rz-geometria-analityczna", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2022_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Zapisz $\\sqrt{27} = 3^{\\frac{3}{2}}$ i $\\sqrt{3} = 27^{\\frac{1}{6}}$.", "$\\log_a a^k = k$."]),
  [id("2")]: h(["Najpierw uprość: $x^3 - 8 = (x - 2)(x^2 + 2x + 4)$.", "Potem licz pochodną wielomianu."]),
  [id("3")]: h(["W III ćwiartce sinus jest ujemny: $\\sin\\beta = -\\sqrt{1 - \\frac{1}{9}}$.", "Wzór na sinus różnicy kątów."]),
  [id("4")]: h(["Prawdopodobieństwo całkowite – dwie gałęzie po $\\frac{1}{2}$.", "W pierwszej urnie biała z szansą $\\frac{1}{7}$, w drugiej $\\frac{4}{7}$."]),
  [id("5")]: h(["Granica to iloraz współczynników przy $n^3$.", "Rozwiąż równanie $\\frac{7p - 1}{p + 1} = \\frac{4}{3}$."]),
  [id("7")]: h(["Rozpatrz przypadki $x \\ge 3$ i $x < 3$.", "Sprawdź, czy rozwiązanie należy do przedziału."]),
  [id("9")]: h(["Reszta z dzielenia przez $x + 2$ to $W(-2)$.", "Dla $m = 3$ sprawdź, czy $-1$ jest pierwiastkiem."]),
  [id("10")]: h(["Podziel równość przez $a_{21}$ – dostaniesz równanie z $q$.", "Suma wszystkich wyrazów: $\\frac{a_1}{1 - q}$."]),
  [id("11")]: h(["$\\sin x + \\sin 3x = 2\\sin 2x \\cos x$.", "Wyłącz $\\sin 2x$ przed nawias."]),
  [id("12")]: h(["Trójmian łatwo rozłożyć: pierwiastki to $1$ i $m$.", "Podstaw je do warunku."]),
  [id("13")]: h(["Zapisz kwadraty boków trójkąta $AFH$ przez krawędzie graniastosłupa.", "Twierdzenie cosinusów da iloczyn $|AH||AF|$, a pole – $h$."]),
  [id("14")]: h(["Wysokość z $A$ to odległość $A$ od prostej $BC$.", "Z pola wyznacz $|BC| = |AC|$, potem szukaj $C$ na prostej."]),
  [id("15")]: h(["Podstawa: $18 - 2b$; wysokość z twierdzenia Pitagorasa.", "Maksimum pola – pochodna funkcji $P$ (albo $P^2$)."]),
};
