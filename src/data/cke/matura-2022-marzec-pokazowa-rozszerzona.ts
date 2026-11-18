import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion } from "@/types/quiz";

// Arkusz pokazowy CKE, matura z matematyki w formule 2023, poziom rozszerzony, marzec 2022 – MMAP-R0-100-2203
// (11 zadań, 50 pkt, 180 min). Treść przepisana z PDF CKE, schematy punktowania z „Zasad oceniania” – każdy próg
// schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: bez zdjęcia regat przy zad. 6 (ilustracja bez danych); rysunki odtworzone z danych zadania;
// zad. 1 – wynik literowy (ab), ocena krokami jak w dowodzie (`format: "symbolic"`); w zad. 2, 6.2 i 9 – do sprawdzenia
// wpisuje się liczby (współczynniki prostej, współrzędne).

const LABEL = "CKE · arkusz pokazowy marzec 2022 · rozszerzenie";
const id = (n: string) => `cke-2022-marzec-pokazowa-r-${n}`;

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const curve = (fn: (x: number) => number, from: number, to: number, step = 0.05): Point[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => {
    const x = from + i * step;
    return [x, fn(x)];
  });
const arc = (from: number, to: number, r: number, c: Point, steps = 48): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });

// ── Rysunki ──

// 6: f(x) = x², g(x) = −½(x − ½)² + 4, jezioro między wykresami, P = (−1, 1)
const f6 = (x: number) => x * x;
const g6 = (x: number) => -0.5 * (x - 0.5) ** 2 + 4;
const X1 = (1 - Math.sqrt(94)) / 6;
const X2 = (1 + Math.sqrt(94)) / 6;
const F6: Plot = {
  x: [-2.5, 3.5],
  y: [-0.6, 4.8],
  fills: [[...curve(f6, X1, X2), ...curve(g6, X1, X2).reverse()]],
  lines: [curve(f6, -2.1, 2.15), curve(g6, -2.2, 3.4)],
  dots: [{ at: [-1, 1] }],
  labels: [label([-1.3, 1.2], "P"), label([-0.4, 3.8], "y = g(x)"), label([2.9, 1.3], "y = f(x)")],
};

// 8: trapez równoramienny ABCD wpisany w okrąg i opisany na okręgu (|AB| = 4, |CD| = 1, wysokość 2)
const A8: Point = [-2, 0];
const B8: Point = [2, 0];
const C8: Point = [0.5, 2];
const D8: Point = [-0.5, 2];
const O8: Point = [0, 1 / 16];
const R8 = Math.hypot(2, 1 / 16);
const F8: Plot = {
  axes: false,
  x: [-2.6, 2.6],
  y: [-2.2, 2.6],
  lines: [arc(0, 360, R8, O8, 72), arc(0, 360, 1, [0, 1], 48), [A8, B8, C8, D8, A8], [A8, C8], [O8, [O8[0] - R8 * 0.5, O8[1] - R8 * 0.866]]],
  dots: [{ at: O8 }, { at: [0, 1] }],
  labels: [
    label([-2.25, 0], "A"),
    label([2.25, 0], "B"),
    label([0.6, 2.3], "C"),
    label([-0.6, 2.3], "D"),
    label([-0.7, 1.15], "d"),
    label([-0.25, -0.8], "R"),
  ],
};

// ── Zadania ──

const T6 =
  "Na obrzeżach miasta znajduje się jezioro, na którym postanowiono stworzyć tor regatowy. Na podstawie dostępnych map wymodelowano w pewnej skali kształt linii brzegowej jeziora w kartezjańskim układzie współrzędnych $(x, y)$ za pomocą fragmentów wykresów funkcji $f$ oraz $g$ (zobacz rysunek). Funkcje $f$ oraz $g$ są określone wzorami $f(x) = x^2$ oraz $g(x) = -\\frac{1}{2}\\left(x - \\frac{1}{2}\\right)^2 + 4$.\n\nPoczątek toru postanowiono zlokalizować na brzegu jeziora w miejscu, któremu odpowiada w układzie współrzędnych punkt $P = (-1, 1)$.";
const PR = "$$|PR| = \\sqrt{\\frac{1}{4}x^4 - \\frac{1}{2}x^3 - \\frac{13}{8}x^2 + \\frac{39}{8}x + \\frac{593}{64}}$$";

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    open(
      "1",
      "Dane są liczby $a = \\log_2 3$ oraz $b = \\log_3 7$.\n\nWyraź $\\log_4 49$ za pomocą liczb $a$ oraz $b$. Zapisz obliczenia.",
      [],
      [
        "Zamiana podstawy logarytmu, np. $\\log_4 49 = \\frac{\\log_3 49}{\\log_3 4} = \\frac{2\\log_3 7}{\\log_3 4}$.",
        "$\\log_3 4 = \\frac{\\log_2 4}{\\log_2 3} = \\frac{2}{\\log_2 3}$.",
        "$\\log_4 49 = \\frac{2\\log_3 7 \\cdot \\log_2 3}{2} = ab$.",
      ],
      { format: "symbolic" },
    ),
  ],
  [
    "2",
    open(
      "2",
      "Funkcja $f$ jest określona wzorem $f(x) = \\frac{x^2 + 3}{x - 1}$ dla każdej liczby rzeczywistej $x \\ne 1$.\n\nWyznacz równanie stycznej do wykresu tej funkcji w punkcie $P = (-3, -3)$. Zapisz obliczenia.\n\n(W aplikacji wpisz $a$ i $b$ z równania $y = ax + b$, oddzielone średnikiem.)",
      ["3/4; -3/4"],
      [
        "Pochodna: $f'(x) = \\frac{2x(x - 1) - (x^2 + 3)}{(x - 1)^2} = \\frac{x^2 - 2x - 3}{(x - 1)^2}$.",
        "Współczynnik kierunkowy stycznej: $f'(-3) = \\frac{12}{16} = \\frac{3}{4}$.",
        "$y = \\frac{3}{4}(x + 3) - 3$, czyli $y = \\frac{3}{4}x - \\frac{3}{4}$.",
      ],
      { answerLabel: "a;\\ b =" },
    ),
  ],
  [
    "3",
    open(
      "3",
      "Dany jest nieskończony ciąg geometryczny $(a_n)$, określony dla każdej liczby naturalnej $n \\ge 1$. Suma trzech początkowych wyrazów ciągu $(a_n)$ jest równa $7$, a suma $S$ wszystkich wyrazów tego ciągu jest równa $8$.\n\nWyznacz wszystkie wartości $n$, dla których spełniona jest nierówność\n\n$$\\left|\\frac{S - S_n}{S_n}\\right| < 0{,}001$$\n\ngdzie $S_n$ oznacza sumę $n$ początkowych wyrazów ciągu $(a_n)$. Zapisz obliczenia.",
      ["(9, +∞)", "[10, +∞)"],
      [
        "Równanie z sum: $S_3 = S(1 - q^3)$, czyli $7 = 8(1 - q^3)$ (albo układ $a_1(1 + q + q^2) = 7$, $\\frac{a_1}{1 - q} = 8$).",
        "Iloraz ciągu: $q = \\frac{1}{2}$.",
        "$\\left|\\frac{S - S_n}{S_n}\\right| = \\frac{q^n}{1 - q^n} < 0{,}001$ (bo $0 < 1 - q^n < 1$).",
        "$2^n > 1001$, więc $n > 9$ ($n \\ge 10$).",
      ],
      { answerLabel: "n \\in" },
    ),
  ],
  [
    "4",
    open(
      "4",
      "Dane jest równanie\n\n$$(x - 6) \\cdot [(m - 2)x^2 - 4(m + 3)x + m + 1] = 0$$\n\nz niewiadomą $x$ i parametrem $m \\in \\mathbb{R}$.\n\nWyznacz wszystkie wartości parametru $m$, dla których to równanie ma trzy różne rozwiązania rzeczywiste tego samego znaku. Zapisz obliczenia.",
      ["(-∞, -19/3) ∪ (2, 11) ∪ (11, +∞)"],
      [
        "Jedno rozwiązanie to $x = 6 > 0$, więc równanie kwadratowe w nawiasie musi mieć dwa różne pierwiastki dodatnie, różne od $6$.",
        "Dla $m = 2$ równanie nie jest kwadratowe (warunki niespełnione); warunki: $m \\ne 2$, $\\Delta > 0$, $x_1 x_2 > 0$, $x_1 + x_2 > 0$, $6$ nie jest pierwiastkiem.",
        "$\\Delta = 16(m + 3)^2 - 4(m - 2)(m + 1) > 0 \\iff m \\in \\left(-\\infty, -\\frac{19}{3}\\right) \\cup (-2, +\\infty)$; $\\frac{m + 1}{m - 2} > 0 \\iff m \\in (-\\infty, -1) \\cup (2, +\\infty)$; $\\frac{4(m + 3)}{m - 2} > 0 \\iff m \\in (-\\infty, -3) \\cup (2, +\\infty)$.",
        "$6$ jest pierwiastkiem tylko dla $36(m - 2) - 24(m + 3) + m + 1 = 0$, czyli $m = 11$ – stąd $m \\ne 11$.",
        "Część wspólna: $m \\in \\left(-\\infty, -\\frac{19}{3}\\right) \\cup (2, 11) \\cup (11, +\\infty)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "5",
    open(
      "5",
      "Udowodnij, że suma sześcianów trzech kolejnych liczb całkowitych niepodzielnych przez $4$ jest liczbą podzielną przez $36$.",
      [],
      [
        "Trzy kolejne liczby niepodzielne przez $4$ to $n - 1$, $n$, $n + 1$, gdzie $n$ jest parzysta i niepodzielna przez $4$ (albo $4k + 1$, $4k + 2$, $4k + 3$).",
        "$(n - 1)^3 + n^3 + (n + 1)^3 = 3n(n^2 + 2)$ – iloczyn liczb parzystych $3n$ i $n^2 + 2$, więc podzielny przez $4$.",
        "Rozważając reszty $n$ z dzielenia przez $3$, $3n(n^2 + 2)$ dzieli się przez $9$; $4$ i $9$ są względnie pierwsze – suma dzieli się przez $36$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "6.1",
    open(
      "6.1",
      `${T6}\n\nNiech $R$ będzie punktem leżącym na wykresie funkcji $g$.\n\nWykaż, że odległość punktu $R$ od punktu $P$ wyraża się wzorem\n\n${PR}\n\ngdzie $x$ jest pierwszą współrzędną punktu $R$.`,
      [],
      [
        "$R = \\left(x, -\\frac{1}{2}\\left(x - \\frac{1}{2}\\right)^2 + 4\\right)$, wzór na odległość: $|PR| = \\sqrt{(x + 1)^2 + \\left(-\\frac{1}{2}\\left(x - \\frac{1}{2}\\right)^2 + 3\\right)^2}$.",
        "Po przekształceniu pod pierwiastkiem: $\\frac{1}{4}x^4 - \\frac{1}{2}x^3 - \\frac{13}{8}x^2 + \\frac{39}{8}x + \\frac{593}{64}$.",
      ],
      { format: "proof", figure: F6 },
    ),
  ],
  [
    "6.2",
    open(
      "6.2",
      `${T6}\n\nKoniec toru regatowego należy umieścić na linii brzegowej.\n\nOblicz współrzędne punktu $K$, w którym należy zlokalizować koniec toru, aby długość toru (tj. odległość końca $K$ toru od początku $P$) była możliwie największa. Oblicz długość najdłuższego toru. Zapisz obliczenia.\n\nWskazówka. Przy rozwiązywaniu zadania możesz skorzystać z tego, że odległość dowolnego punktu $R$ leżącego na wykresie funkcji $g$ od punktu $P$ wyraża się wzorem\n\n${PR}\n\ngdzie $x$ jest pierwszą współrzędną punktu $R$.\n\n(W aplikacji wpisz współrzędne $K$ i długość toru, oddzielone średnikiem.)`,
      ["3/2; 7/2; 5√2/2"],
      [
        "Najdalszy punkt brzegu leży na wykresie funkcji $g$ (punkty wykresu $f$ są bliżej $P$).",
        "Dziedzina: $x \\in \\left[\\frac{1 - \\sqrt{94}}{6}, \\frac{1 + \\sqrt{94}}{6}\\right]$ (punkty przecięcia wykresów $f$ i $g$).",
        "Pochodna funkcji $h(x) = \\frac{1}{4}x^4 - \\frac{1}{2}x^3 - \\frac{13}{8}x^2 + \\frac{39}{8}x + \\frac{593}{64}$: $h'(x) = x^3 - \\frac{3}{2}x^2 - \\frac{13}{4}x + \\frac{39}{8}$.",
        "Miejsca zerowe pochodnej w dziedzinie: $x = \\frac{3}{2}$ (oraz $\\pm\\frac{\\sqrt{13}}{2}$ poza nią albo minimum).",
        "Znak pochodnej: $h$ rośnie, a potem maleje – największa wartość dla $x = \\frac{3}{2}$.",
        "$K = \\left(\\frac{3}{2}, \\frac{7}{2}\\right)$, $|PK| = \\frac{5\\sqrt{2}}{2}$.",
      ],
      { answerLabel: "x_K;\\ y_K;\\ |PK| =", figure: F6 },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Rozwiąż równanie\n\n$$\\sin(3x) = 2\\sin x$$\n\nw zbiorze $[0, \\pi]$. Zapisz obliczenia.",
      ["0; π/6; 5π/6; π"],
      [
        "$\\sin 3x = \\sin(2x + x) = 2\\sin x\\cos^2 x + (1 - 2\\sin^2 x)\\sin x$ – równanie z jedną funkcją $\\sin x$.",
        "$\\sin x(1 - 4\\sin^2 x) = 0$: $\\sin x = 0$ lub $1 - 4\\sin^2 x = 0$.",
        "$\\sin x = -\\frac{1}{2}$ nie ma rozwiązań w $[0, \\pi]$; $\\sin x = \\frac{1}{2}$: $x = \\frac{\\pi}{6}$ lub $x = \\frac{5\\pi}{6}$.",
        "$\\sin x = 0$: $x = 0$ lub $x = \\pi$ – razem $x \\in \\left\\{0, \\frac{\\pi}{6}, \\frac{5\\pi}{6}, \\pi\\right\\}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Dany jest trapez równoramienny $ABCD$ o obwodzie $l$ i podstawach $AB$ oraz $CD$ takich, że $|AB| > |CD|$. Trapez jest opisany na okręgu i wpisany w okrąg, a przekątna $AC$ trapezu ma długość $d$ (zobacz rysunek).\n\nWykaż, że promień $R$ okręgu opisanego na trapezie $ABCD$ jest równy $\\frac{d \\cdot l}{2\\sqrt{16d^2 - l^2}}$.",
      [],
      [
        "Trapez opisany na okręgu: $|AB| + |CD| = 2|BC|$, więc ramię ma długość $\\frac{l}{4}$.",
        "Wysokość trapezu: $h^2 = d^2 - \\left(\\frac{|AB| + |CD|}{2}\\right)^2 = d^2 - \\frac{l^2}{16}$, czyli $h = \\frac{\\sqrt{16d^2 - l^2}}{4}$.",
        "Twierdzenie sinusów w trójkącie $ABC$: $2R = \\frac{d}{\\sin\\angle ABC}$, a $\\sin\\angle ABC = \\frac{h}{l/4}$.",
        "$R = \\frac{d \\cdot l}{8h} = \\frac{d \\cdot l}{2\\sqrt{16d^2 - l^2}}$.",
      ],
      { format: "proof", figure: F8 },
    ),
  ],
  [
    "9",
    open(
      "9",
      "W kartezjańskim układzie współrzędnych $(x, y)$ punkt $A = (9, 12)$ jest wierzchołkiem trójkąta $ABC$. Prosta $k$ o równaniu $y = \\frac{1}{2}x$ zawiera dwusieczną kąta $ABC$ tego trójkąta. Okrąg $\\mathcal{O}$ o równaniu $(x - 8)^2 + (y - 4)^2 = 16$ jest wpisany w ten trójkąt.\n\nOblicz współrzędne punktu styczności prostej przechodzącej przez wierzchołki $B$ i $C$ tego trójkąta z okręgiem $\\mathcal{O}$. Zapisz obliczenia.",
      ["8; 0"],
      [
        "Styczna przez $A$: $y = a(x - 9) + 12$, czyli $ax - y + 12 - 9a = 0$.",
        "Odległość środka $(8, 4)$ od stycznej równa promieniowi: $\\frac{|8a - 4 + 12 - 9a|}{\\sqrt{a^2 + 1}} = 4$.",
        "Styczne przez $A$: $y = \\frac{4}{3}x$ oraz $y = -\\frac{12}{5}x + \\frac{168}{5}$.",
        "Bok $AB$ zawiera styczną $y = \\frac{4}{3}x$ – prosta $y = -\\frac{12}{5}x + \\frac{168}{5}$ nie przechodzi przez wierzchołek $B$ leżący na dwusiecznej $k$.",
        "Wierzchołek $B$ – przecięcie stycznej $y = \\frac{4}{3}x$ z prostą $k$: $B = (0, 0)$.",
        "Druga styczna z $B$ do okręgu to $y = 0$ – punkt styczności $(8, 0)$.",
      ],
      { answerLabel: "x;\\ y =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Dany jest ostrosłup prawidłowy czworokątny $ABCDS$ o podstawie $ABCD$ i polu powierzchni bocznej równym $P$. Kąt między wysokościami sąsiednich ścian bocznych poprowadzonymi z wierzchołka $S$ ma miarę $2\\alpha$.\n\nObjętość tego ostrosłupa jest równa $\\sqrt{k \\cdot P^3 \\cdot \\sin\\alpha \\cdot \\cos(2\\alpha)}$, gdzie $k$ jest stałym współczynnikiem liczbowym.\n\nOblicz współczynnik $k$. Zapisz obliczenia.",
      ["√2/36"],
      [
        "Spodki wysokości sąsiednich ścian to środki sąsiednich krawędzi podstawy – ich odległość $\\frac{a\\sqrt{2}}{2}$, więc $\\sin\\alpha = \\frac{a\\sqrt{2}}{4h}$.",
        "$P = 2ah$, stąd zależność między $a$ i $h$.",
        "Kwadrat krawędzi podstawy: $a^2 = \\sqrt{2}P\\sin\\alpha$.",
        "Kwadrat wysokości ściany: $h^2 = \\frac{P}{4\\sqrt{2}\\sin\\alpha}$.",
        "Wysokość ostrosłupa: $H^2 = h^2 - \\frac{a^2}{4} = h^2\\cos 2\\alpha$.",
        "$V^2 = \\frac{1}{9}a^4H^2 = \\frac{\\sqrt{2}}{36}P^3\\sin\\alpha\\cos 2\\alpha$, czyli $k = \\frac{\\sqrt{2}}{36}$.",
      ],
      { answerLabel: "k =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Egzamin składa się z $15$ zadań zamkniętych. Do każdego zadania podano cztery odpowiedzi, z których tylko jedna okazuje się poprawna. Zdający zalicza egzamin, jeśli udzieli poprawnych odpowiedzi w co najmniej $11$ zadaniach. Pewien student przystąpił nieprzygotowany do egzaminu i w każdym zadaniu wybierał losowo odpowiedź. Przyjmij, że w każdym zadaniu wybór każdej z odpowiedzi przez studenta jest równo prawdopodobny.\n\nOblicz prawdopodobieństwo zdarzenia, że ten student zaliczył egzamin. Zapisz obliczenia.",
      ["123841/1073741824"],
      [
        "Schemat Bernoulliego: $p = \\frac{1}{4}$, $q = \\frac{3}{4}$, $n = 15$.",
        "Zaliczenie to $11$, $12$, $13$, $14$ albo $15$ sukcesów – zdarzenia parami rozłączne.",
        "$P = \\sum_{k=11}^{15} \\binom{15}{k}\\left(\\frac{1}{4}\\right)^k\\left(\\frac{3}{4}\\right)^{15 - k}$.",
        "$P = \\frac{1365 \\cdot 81 + 455 \\cdot 27 + 105 \\cdot 9 + 15 \\cdot 3 + 1}{4^{15}} = \\frac{123\\,841}{4^{15}}$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
];

export const CKE_2022_MARZEC_POKAZOWA_R: ExamSheet = {
  id: "cke-2022-marzec-pokazowa-r",
  kind: "cke",
  series: "pokazowa",
  year: 2022,
  session: "marzec",
  formula: "2023",
  title: "Arkusz pokazowy marzec 2022",
  subtitle: "Arkusz pokazowy CKE · poziom rozszerzony",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Matematyka_PR/MMAP-R0-100-2203.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/pokazowe/Matematyka_PR/MMAP-R0-100-200-300-400-660-700-Q00-2203-zasady.pdf",
  },
};

export const TOPICS_2022_MARZEC_POKAZOWA_R: Record<string, string> = {
  "1": "logarytmy", "2": "rz-pochodna", "3": "rz-granice", "4": "rz-parametr", "5": "wzory-skroconego-mnozenia",
  "6.1": "rz-pochodna", "6.2": "rz-pochodna", "7": "rz-trygonometria", "8": "rz-planimetria", "9": "rz-geometria-analityczna",
  "10": "rz-stereometria", "11": "rz-prawdopodobienstwo",
};

const h = (hints: string[]): CkeHelp => ({ hints });

export const HELP_2022_MARZEC_POKAZOWA_R: Record<string, CkeHelp> = {
  [id("2")]: h(["Pochodna ilorazu: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}$.", "Styczna w punkcie $(x_0, y_0)$: $y = f'(x_0)(x - x_0) + y_0$."]),
  [id("3")]: h(["Suma wszystkich wyrazów $S = \\frac{a_1}{1 - q}$, a $S_3 = S(1 - q^3)$ – wyznacz $q$.", "$S - S_n = S q^n$ – nierówność sprowadza się do $\\frac{q^n}{1 - q^n} < 0{,}001$."]),
  [id("4")]: h(["$x = 6$ jest rozwiązaniem dodatnim – pozostałe dwa też muszą być dodatnie i różne od $6$.", "Warunki dla trójmianu w nawiasie: współczynnik przy $x^2 \\ne 0$, $\\Delta > 0$, wzory Viète’a ($x_1 x_2 > 0$, $x_1 + x_2 > 0$) i $6$ nie jest pierwiastkiem."]),
  [id("6.2")]: h(["Dlaczego najdalszy punkt brzegu leży na wykresie $g$, a nie $f$?", "Zamiast $|PR|$ szukaj największej wartości wyrażenia pod pierwiastkiem – pochodna i jej znak na dziedzinie."]),
  [id("7")]: h(["Rozpisz $\\sin 3x = \\sin(2x + x)$ wzorami na sinus sumy i podwojonego kąta.", "Wyłącz $\\sin x$ przed nawias – zostaje równanie z $\\sin^2 x$."]),
  [id("9")]: h(["Proste $AB$ i $AC$ są stycznymi do okręgu przez punkt $A$ – odległość środka od nich to promień.", "Wierzchołek $B$ leży na przecięciu jednej ze stycznych z dwusieczną $k$."]),
  [id("10")]: h(["Spodki wysokości sąsiednich ścian bocznych to środki sąsiednich krawędzi podstawy.", "Wyraź $a^2$ i $h^2$ przez $P$ i $\\alpha$, potem $H^2 = h^2 - \\frac{a^2}{4}$."]),
  [id("11")]: h(["To schemat Bernoulliego: $15$ prób, sukces z prawdopodobieństwem $\\frac{1}{4}$.", "Dodaj prawdopodobieństwa $11, 12, \\ldots, 15$ sukcesów."]),
};
