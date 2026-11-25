import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2021 (formuła 2015, 50 pkt, 180 min) – arkusz EMAP-R0-100-2105.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2021) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 10, 12, 15 do sprawdzenia wpisuje się
// liczby po średniku; w zad. 14 – zbiór z części b); rysunki odtworzone (zad. 2 – wykres wzoru z klucza).

const LABEL = "Matura CKE · maj 2021 · rozszerzenie";
const id = (n: string) => `cke-2021-maj-r-${n}`;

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

// 2: f(x) = (|cos x| − 2)/(cos x − 2); oś x w jednostkach π (własne osie z podpisami „π”, „2π”…)
const f2 = (t: number) => {
  const c = Math.cos(Math.PI * t);
  return (Math.abs(c) - 2) / (c - 2);
};
const ticks2 = [-3, -2, -1, 1, 2, 3];
const F2: Plot = {
  axes: false,
  fontScale: 1.15,
  x: [-3.8, 3.9],
  y: [-0.9, 2.2],
  lines: [
    [
      [-3.7, 0],
      [3.75, 0],
    ],
    [
      [3.6, 0.08],
      [3.75, 0],
      [3.6, -0.08],
    ],
    [
      [0, -0.6],
      [0, 2.1],
    ],
    [
      [-0.07, 1.95],
      [0, 2.1],
      [0.07, 1.95],
    ],
    ...ticks2.map((t): Point[] => [
      [t, -0.06],
      [t, 0.06],
    ]),
    [
      [-0.06, 1],
      [0.06, 1],
    ],
    Array.from({ length: 351 }, (_, i): Point => {
      const t = -3.5 + i * 0.02;
      return [t, f2(t)];
    }),
  ],
  labels: [
    ...ticks2.map((t) => label([t, -0.42], `${t < 0 ? "−" : ""}${Math.abs(t) === 1 ? "" : Math.abs(t)}π`)),
    label([-0.12, 0.95], "1", "end"),
    label([-0.12, -0.42], "0", "end"),
    label([3.7, -0.42], "x"),
    label([0.15, 2.05], "y", "start"),
  ],
};

// 8: trójkąt równoboczny o boku 3, |BD| = |AE| = 1, P = CD ∩ BE
const s3 = Math.sqrt(3);
const P8: Point = [3 - 2.5 * (3 / 7), 0.5 * s3 * (3 / 7)];
const F8: Plot = {
  axes: false,
  x: [-0.5, 3.5],
  y: [-0.45, 2.9],
  lines: [
    [
      [0, 0],
      [3, 0],
      [1.5, 1.5 * s3],
      [0, 0],
    ],
    [
      [1.5, 1.5 * s3],
      [2, 0],
    ],
    [
      [3, 0],
      [0.5, 0.5 * s3],
    ],
  ],
  dots: [{ at: P8 }],
  labels: [
    label([-0.1, -0.25], "A", "end"),
    label([3.1, -0.25], "B", "start"),
    label([1.5, 1.5 * s3 + 0.15], "C"),
    label([2, -0.3], "D"),
    label([0.4, 0.5 * s3 + 0.1], "E", "end"),
    label([P8[0] + 0.1, P8[1] + 0.12], "P", "start"),
  ],
};

// 14: parabola y = x², punkty A = (0, 2) i B = (1, 3)
const F14: Plot = {
  x: [-3, 3],
  y: [-0.5, 8.5],
  lines: [Array.from({ length: 59 }, (_, i): Point => [-2.9 + i * 0.1, (-2.9 + i * 0.1) ** 2])],
  dots: [{ at: [0, 2] }, { at: [1, 3] }],
  labels: [label([0.2, 1.75], "A", "start"), label([1.15, 3.3], "B", "start")],
};

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Różnica $\\cos^2 165^\\circ - \\sin^2 165^\\circ$ jest równa", ["$-1$", "$-\\frac{\\sqrt{3}}{2}$", "$-\\frac{1}{2}$", "$\\frac{\\sqrt{3}}{2}$"], "D", "$\\cos^2\\alpha - \\sin^2\\alpha = \\cos 2\\alpha = \\cos 330^\\circ = \\frac{\\sqrt{3}}{2}$.")],
  [
    "2",
    closed(
      "2",
      "Na rysunku przedstawiono fragment wykresu funkcji $f$ określonej dla każdej liczby rzeczywistej $x$.\n\nJeden spośród podanych poniżej wzorów jest wzorem tej funkcji. Wskaż wzór funkcji $f$.",
      ["$f(x) = \\frac{\\cos x + 1}{|\\cos x| + 1}$", "$f(x) = \\frac{\\sin x + 1}{|\\sin x| + 1}$", "$f(x) = \\frac{|\\cos x| - 2}{\\cos x - 2}$", "$f(x) = \\frac{|\\sin x| - 2}{\\sin x - 2}$"],
      "C",
      "Dla $\\cos x \\ge 0$ wzór daje $1$ (stała część wokół $0$, $2\\pi$, …), a dla $\\cos x < 0$ – wartości mniejsze od $1$, najmniejsza $\\frac{1}{3}$ w $x = \\pi$; wykres nie dotyka osi $Ox$.",
      F2,
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Wielomian $W(x) = x^4 + 81$ jest podzielny przez",
      ["$x - 3$", "$x^2 + 9$", "$x^2 - 3\\sqrt{2}x + 9$", "$x^2 + 3\\sqrt{2}x - 9$"],
      "C",
      "$x^4 + 81 = (x^2 + 9)^2 - 18x^2 = \\left(x^2 - 3\\sqrt{2}x + 9\\right)\\left(x^2 + 3\\sqrt{2}x + 9\\right)$.",
    ),
  ],
  ["4", closed("4", "Liczba różnych pierwiastków równania $3x + |x - 4| = 0$ jest równa", ["$0$", "$1$", "$2$", "$3$"], "B", "Dla $x \\ge 4$: $4x - 4 = 0$ – sprzeczne z założeniem. Dla $x < 4$: $2x + 4 = 0$, $x = -2$. Jeden pierwiastek.")],
  [
    "5",
    open(
      "5",
      "Oblicz granicę $\\lim\\limits_{n \\to \\infty} \\frac{(3n + 2)^2 - (1 - 2n)^2}{(2n - 1)^2}$.\n\nWpisz kolejno – od lewej do prawej – cyfrę jedności i pierwsze dwie cyfry po przecinku skończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["125", "5/4"],
      ["Najwyższe potęgi: licznik $9n^2 - 4n^2 = 5n^2$, mianownik $4n^2$, więc granica to $\\frac{5}{4}$.", "$\\frac{5}{4} = 1{,}25$ – cyfry $1$, $2$, $5$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Niech $\\log_2 18 = c$. Wykaż, że $\\log_3 4 = \\frac{4}{c - 1}$.",
      [],
      [
        "$c = \\log_2 18 = \\log_2 (2 \\cdot 9) = 1 + 2\\log_2 3$.",
        "Stąd $\\log_2 3 = \\frac{c - 1}{2}$.",
        "$\\log_3 4 = \\frac{\\log_2 4}{\\log_2 3} = \\frac{2}{\\frac{c - 1}{2}} = \\frac{4}{c - 1}$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Rozwiąż nierówność:\n\n$$\\frac{2x - 1}{1 - x} \\le \\frac{2 + 2x}{5x}$$",
      ["(-∞, -1/4] ∪ (0, 2/3] ∪ (1, +∞)"],
      [
        "Dziedzina: $x \\ne 0$ i $x \\ne 1$. Sprowadzamy do wspólnego mianownika: $\\frac{5x(2x - 1) - (2 + 2x)(1 - x)}{5x(1 - x)} \\le 0$, czyli $\\frac{12x^2 - 5x - 2}{5x(1 - x)} \\le 0$.",
        "Nierówność równoważna: $5x(1 - x)(12x^2 - 5x - 2) \\le 0$, pierwiastki: $-\\frac{1}{4}$, $0$, $\\frac{2}{3}$, $1$.",
        "Zbiór rozwiązań (bez $0$ i $1$): $x \\in \\left(-\\infty, -\\frac{1}{4}\\right\\rangle \\cup \\left(0, \\frac{2}{3}\\right\\rangle \\cup (1, +\\infty)$.",
      ],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Dany jest trójkąt równoboczny $ABC$. Na bokach $AB$ i $AC$ wybrano punkty – odpowiednio – $D$ i $E$ takie, że $|BD| = |AE| = \\frac{1}{3}|AB|$. Odcinki $CD$ i $BE$ przecinają się w punkcie $P$ (zobacz rysunek).\n\nWykaż, że pole trójkąta $DBP$ jest $21$ razy mniejsze od pola trójkąta $ABC$.",
      [],
      [
        "Niech $|AB| = 3$. Trójkąty $ABE$ i $BCD$ są przystające (bok – kąt – bok), więc $|\\angle AEB| = |\\angle BDC|$; trójkąty $BDP$ i $BEA$ mają wspólny kąt przy $B$, więc są podobne.",
        "$|BE|^2 = 9 + 1 - 2 \\cdot 3 \\cdot 1 \\cdot \\cos 60^\\circ = 7$; z podobieństwa $\\frac{|BP|}{|BA|} = \\frac{|BD|}{|BE|}$, więc $|BP| = \\frac{3}{\\sqrt{7}}$ i $\\frac{|BP|}{|BE|} = \\frac{3}{7}$.",
        "$P_{ABE} = \\frac{1}{3}P_{ABC}$, $P_{DBE} = \\frac{1}{3}P_{ABE} = \\frac{1}{9}P_{ABC}$, a $P_{DBP} = \\frac{3}{7}P_{DBE} = \\frac{1}{21}P_{ABC}$.",
      ],
      { format: "proof", figure: F8 },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Ze zbioru wszystkich liczb naturalnych czterocyfrowych losujemy jedną liczbę. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że wylosowana liczba jest podzielna przez $15$, jeśli wiadomo, że jest ona podzielna przez $18$.",
      ["1/5"],
      [
        "Liczby czterocyfrowe podzielne przez $18$: $1008, 1026, \\ldots, 9990$ – jest ich $500$.",
        "Podzielne przez $18$ i przez $15$, czyli przez $90$: $1080, 1170, \\ldots, 9990$.",
        "Jest ich $100$.",
        "$P(A | B) = \\frac{100}{500} = \\frac{1}{5}$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Prosta przechodząca przez punkty $A = (8, -6)$ i $B = (5, 15)$ jest styczna do okręgu o środku w punkcie $O = (0, 0)$. Oblicz promień tego okręgu i współrzędne punktu styczności tego okręgu z prostą $AB$.\n\n(W aplikacji wpisz promień i współrzędne punktu styczności, oddzielone średnikiem.)",
      ["5√2; 7; 1"],
      [
        "Prosta $AB$: $a = \\frac{15 - (-6)}{5 - 8} = -7$, czyli $y = -7x + 50$ ($7x + y - 50 = 0$).",
        "Promień to odległość $O$ od prostej: $r = \\frac{50}{\\sqrt{50}} = 5\\sqrt{2}$.",
        "Punkt styczności leży na prostej $y = \\frac{1}{7}x$ przez $O$, prostopadłej do $AB$.",
        "$-7x + 50 = \\frac{1}{7}x$, więc $x = 7$, $y = 1$ – punkt $(7, 1)$.",
      ],
      { answerLabel: "r;\\ x;\\ y =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Wyznacz wszystkie wartości parametru $m$, dla których trójmian kwadratowy $4x^2 - 2(m + 1)x + m$ ma dwa różne pierwiastki rzeczywiste $x_1$ oraz $x_2$, spełniające warunki:\n\n$$x_1 \\ne 0, \\quad x_2 \\ne 0 \\quad \\text{oraz} \\quad x_1 + x_2 \\le \\frac{1}{x_1} + \\frac{1}{x_2}$$",
      ["(-∞, -1] ∪ (0, 1) ∪ (1, 4]"],
      [
        "$\\Delta = 4(m + 1)^2 - 16m = 4(m - 1)^2 > 0 \\iff m \\ne 1$.",
        "Pierwiastki niezerowe: $x_1 x_2 = \\frac{m}{4} \\ne 0$, czyli $m \\ne 0$.",
        "Ze wzorów Viète'a: $\\frac{m + 1}{2} \\le \\frac{2(m + 1)}{m}$.",
        "$\\frac{(m + 1)(m - 4)}{2m} \\le 0$, czyli $m \\in (-\\infty, -1\\rangle \\cup (0, 4\\rangle$.",
        "Z warunkiem $m \\ne 1$: $m \\in (-\\infty, -1\\rangle \\cup (0, 1) \\cup (1, 4\\rangle$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Rozwiąż równanie $\\cos 2x = \\frac{\\sqrt{2}}{2}(\\cos x - \\sin x)$ w przedziale $\\langle 0, \\pi\\rangle$.\n\n(W aplikacji wpisz rozwiązania oddzielone średnikiem.)",
      ["π/4; 7π/12"],
      [
        "$\\cos 2x = (\\cos x - \\sin x)(\\cos x + \\sin x)$.",
        "$(\\cos x - \\sin x)\\left(\\cos x + \\sin x - \\frac{\\sqrt{2}}{2}\\right) = 0$.",
        "$\\cos x = \\sin x$ w przedziale: $x = \\frac{\\pi}{4}$.",
        "$\\cos x + \\sin x = \\sqrt{2}\\sin\\left(x + \\frac{\\pi}{4}\\right) = \\frac{\\sqrt{2}}{2}$, czyli $\\sin\\left(x + \\frac{\\pi}{4}\\right) = \\frac{1}{2}$.",
        "$x + \\frac{\\pi}{4} \\in \\left\\langle \\frac{\\pi}{4}, \\frac{5\\pi}{4}\\right\\rangle$, więc $x + \\frac{\\pi}{4} = \\frac{5\\pi}{6}$ i $x = \\frac{7\\pi}{12}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Dany jest trójkąt prostokątny $ABC$. Promień okręgu wpisanego w ten trójkąt jest pięć razy krótszy od przeciwprostokątnej tego trójkąta. Oblicz sinus tego z kątów ostrych trójkąta $ABC$, który ma większą miarę.",
      ["4/5"],
      [
        "Przyprostokątne $a$, $b$, przeciwprostokątna $c$: $r = \\frac{a + b - c}{2} = \\frac{c}{5}$, więc $a + b = \\frac{7}{5}c$.",
        "Z twierdzenia Pitagorasa $a^2 + b^2 = c^2$, więc $2ab = (a + b)^2 - c^2 = \\frac{24}{25}c^2$.",
        "$a$ i $b$ to pierwiastki $t^2 - \\frac{7}{5}ct + \\frac{12}{25}c^2 = 0$: $\\frac{4}{5}c$ i $\\frac{3}{5}c$.",
        "Większy kąt leży naprzeciw dłuższej przyprostokątnej: $\\sin\\alpha = \\frac{4}{5}$.",
      ],
      { answerLabel: "\\sin\\alpha =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Dane są parabola o równaniu $y = x^2$ oraz punkty $A = (0, 2)$ i $B = (1, 3)$ (zobacz rysunek). Rozpatrujemy wszystkie trójkąty $ABC$, których wierzchołek $C$ leży na tej paraboli. Niech $m$ oznacza pierwszą współrzędną punktu $C$.\n\na) Wyznacz pole $P$ trójkąta $ABC$ jako funkcję zmiennej $m$.\n\nb) Wyznacz wszystkie wartości $m$, dla których trójkąt $ABC$ jest ostrokątny.\n\n(W aplikacji wpisz zbiór z części b).)",
      ["((-1 - √17)/2, -2) ∪ (1, (-1 + √17)/2)"],
      [
        "$C = (m, m^2)$; $\\overrightarrow{AB} = [1, 1]$, $\\overrightarrow{AC} = [m, m^2 - 2]$, więc $P(m) = \\frac{1}{2}\\left|m^2 - m - 2\\right|$.",
        "Trójkąt istnieje, gdy $m^2 - m - 2 \\ne 0$, czyli $m \\ne -1$ i $m \\ne 2$.",
        "Kąt przy $A$ ostry: $\\overrightarrow{AB} \\circ \\overrightarrow{AC} = m^2 + m - 2 > 0$, czyli $m \\in (-\\infty, -2) \\cup (1, +\\infty)$.",
        "Kąt przy $B$ ostry: $\\overrightarrow{BA} \\circ \\overrightarrow{BC} = -m^2 - m + 4 > 0$, czyli $m \\in \\left(\\frac{-1 - \\sqrt{17}}{2}, \\frac{-1 + \\sqrt{17}}{2}\\right)$.",
        "Kąt przy $C$: $\\overrightarrow{CA} \\circ \\overrightarrow{CB} = m^4 - 4m^2 - m + 6 > 0$ dla każdego $m$ – ten kąt jest zawsze ostry.",
        "Odpowiedź: $m \\in \\left(\\frac{-1 - \\sqrt{17}}{2}, -2\\right) \\cup \\left(1, \\frac{-1 + \\sqrt{17}}{2}\\right)$.",
      ],
      { answerLabel: "m \\in", figure: F14 },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Pewien zakład otrzymał zamówienie na wykonanie prostopadłościennego zbiornika (całkowicie otwartego od góry) o pojemności $144\\ \\text{m}^3$. Dno zbiornika ma być kwadratem. Żaden z wymiarów zbiornika (krawędzi prostopadłościanu) nie może przekraczać $9$ metrów. Całkowity koszt wykonania zbiornika ustalono w następujący sposób:\n\n• $100$ zł za $1\\ \\text{m}^2$ dna\n• $75$ zł za $1\\ \\text{m}^2$ ściany bocznej.\n\nOblicz wymiary zbiornika, dla którego tak ustalony koszt wykonania będzie najmniejszy.\n\n(W aplikacji wpisz krawędź dna i wysokość, oddzielone średnikiem.)",
      ["6; 4"],
      [
        "Dno $x \\times x$, wysokość $h$: $x^2 h = 144$, więc $h = \\frac{144}{x^2}$.",
        "Koszt: $K = 100x^2 + 75 \\cdot 4xh = 100x^2 + \\frac{43\\,200}{x}$.",
        "Ograniczenia: $x \\le 9$ i $h = \\frac{144}{x^2} \\le 9$, czyli $x \\in \\langle 4, 9\\rangle$.",
        "$K'(x) = 200x - \\frac{43\\,200}{x^2}$.",
        "$K'(x) = 0 \\iff x^3 = 216 \\iff x = 6$.",
        "$K' < 0$ na $\\langle 4, 6)$, $K' > 0$ na $(6, 9\\rangle$ – koszt najmniejszy dla $x = 6$.",
        "Wymiary: $6\\ \\text{m} \\times 6\\ \\text{m} \\times 4\\ \\text{m}$.",
      ],
      { answerLabel: "x;\\ h =" },
    ),
  ],
];

export const CKE_2021_MAJ_R: ExamSheet = {
  id: "cke-2021-maj-r",
  kind: "cke",
  year: 2021,
  session: "maj",
  title: "Matura maj 2021",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2021/Matematyka/poziom_rozszerzony/EMAP-R0-100-2105.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2021/Zasady_Oceniania/EMAP-R0-100-2105-zasady.pdf",
  },
};

export const TOPICS_2021_MAJ_R: Record<string, string> = {
  "1": "rz-trygonometria", "2": "rz-trygonometria", "3": "rz-wielomiany", "4": "wartosc-bezwzgledna", "5": "rz-granice",
  "6": "logarytmy", "7": "rownania-wymierne", "8": "rz-planimetria", "9": "rz-prawdopodobienstwo", "10": "rz-geometria-analityczna",
  "11": "rz-parametr", "12": "rz-trygonometria", "13": "rz-planimetria", "14": "rz-geometria-analityczna", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2021_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["$\\cos^2\\alpha - \\sin^2\\alpha = \\cos 2\\alpha$.", "$\\cos 330^\\circ = \\cos(360^\\circ - 30^\\circ)$."]),
  [id("2")]: h(["Gdzie wykres jest stały i równy $1$ – tam, gdzie cosinus czy sinus jest nieujemny?", "Sprawdź wartość wzoru w $x = \\pi$ – na rysunku dołek nie dotyka osi."]),
  [id("3")]: h(["Dopisz i odejmij $18x^2$: $x^4 + 81 = (x^2 + 9)^2 - 18x^2$.", "Różnica kwadratów."]),
  [id("4")]: h(["Rozpatrz przypadki $x \\ge 4$ i $x < 4$.", "Sprawdź, czy rozwiązanie należy do rozważanego przedziału."]),
  [id("5")]: h(["Po rozwinięciu kwadratów licz tylko wyrazy z $n^2$.", "Licznik $\\approx 5n^2$, mianownik $\\approx 4n^2$."]),
  [id("7")]: h(["Nie mnóż przez mianowniki – nie znasz ich znaku. Przenieś wszystko na jedną stronę.", "Rozwiąż nierówność iloczynową – pamiętaj o dziedzinie."]),
  [id("9")]: h(["Prawdopodobieństwo warunkowe: ograniczasz się do liczb podzielnych przez $18$.", "Podzielne przez $18$ i przez $15$ to podzielne przez $90$."]),
  [id("10")]: h(["Wyznacz równanie prostej $AB$; promień to odległość $O$ od tej prostej.", "Punkt styczności to rzut $O$ na prostą."]),
  [id("11")]: h(["Warunki: $\\Delta > 0$, $x_1x_2 \\ne 0$ i nierówność z wzorów Viète'a.", "$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1x_2}$."]),
  [id("12")]: h(["$\\cos 2x = (\\cos x - \\sin x)(\\cos x + \\sin x)$ – wyłącz wspólny czynnik.", "$\\cos x + \\sin x = \\sqrt{2}\\sin\\left(x + \\frac{\\pi}{4}\\right)$."]),
  [id("13")]: h(["W trójkącie prostokątnym $r = \\frac{a + b - c}{2}$.", "Z $a + b$ i $a^2 + b^2$ wyznaczysz $a$ i $b$ w zależności od $c$."]),
  [id("14")]: h(["Pole z wektorów: $\\frac{1}{2}|x_1y_2 - x_2y_1|$.", "Trójkąt jest ostrokątny, gdy iloczyny skalarne przy każdym wierzchołku są dodatnie."]),
  [id("15")]: h(["Wyraź wysokość przez krawędź dna i zapisz koszt jako funkcję jednej zmiennej.", "Pilnuj ograniczeń: żaden wymiar nie przekracza $9$ m."]),
};
