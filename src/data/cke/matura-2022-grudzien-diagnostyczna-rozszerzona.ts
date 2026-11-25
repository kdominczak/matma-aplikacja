import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import { sample } from "@/lib/plot";
import type { ExamSheet } from "@/types/exam";
import type { Plot } from "@/types/plot";
import type { OpenQuestion } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom rozszerzony, grudzień 2022 (formuła 2023, 50 pkt, 180 min) – arkusz
// MMAP-R0-100-2212. Treść przepisana z PDF CKE, wyniki i schematy z „Zasad oceniania” – każdy próg schematu to
// kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: w zad. 5 rozwiązania z [0, 2π); w zad. 7, 11, 12 kilka liczb po średniku; w zad. 10 pole
// przekroju zależy od a – wpisuje się stosunek pola do a²; rysunek wykresu w zad. 2 odtworzony ze wzoru.

const LABEL = "CKE · arkusz diagnostyczny grudzień 2022 · rozszerzenie";
const id = (n: string) => `cke-2022-grudzien-diagnostyczna-r-${n}`;

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

// 2: g(x) = |−¼x² + 3x − 5|
const F2: Plot = {
  x: [-1.5, 12],
  y: [-1, 8],
  lines: [sample((x) => Math.abs(-0.25 * x * x + 3 * x - 5), -1, 11.3, 160)],
  labels: [{ at: [6, 4.6], text: "y = g(x)" }],
};

const T2 =
  "Funkcja $g$ jest określona wzorem $g(x) = \\left|-\\frac{1}{4}x^2 + 3x - 5\\right|$ dla każdego $x \\in \\mathbb{R}$. Fragment wykresu funkcji $g$ w kartezjańskim układzie współrzędnych $(x, y)$ przedstawiono na rysunku.";

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    open(
      "1",
      "Oblicz\n\n$$\\frac{\\log_3 5 \\cdot \\log_{25} 27}{\\log_7 \\sqrt[6]{49}}$$\n\nZapisz obliczenia.",
      ["9/2"],
      [
        "Zamiana podstawy: $\\log_{25} 27 = \\frac{\\log_3 27}{\\log_3 25} = \\frac{3}{2\\log_3 5}$, więc licznik to $\\frac{3}{2}$.",
        "$\\log_7 \\sqrt[6]{49} = \\log_7 7^{\\frac{1}{3}} = \\frac{1}{3}$, a całe wyrażenie: $\\frac{3}{2} : \\frac{1}{3} = \\frac{9}{2}$.",
      ],
      { answerLabel: "=" },
    ),
  ],
  [
    "2.1",
    open(
      "2.1",
      `${T2}\n\nWyznacz zbiór wszystkich wartości, jakie funkcja $g$ przyjmuje w przedziale $[9, 11]$. Zapisz obliczenia.`,
      ["[0, 9/4]"],
      [
        "$-\\frac{1}{4}x^2 + 3x - 5 = -\\frac{1}{4}(x - 2)(x - 10)$: miejsca zerowe $2$ i $10$, wierzchołek paraboli w $p = 6$ – na $[9, 11]$ wykres opada do $0$ w $x = 10$, potem rośnie.",
        "$g(9) = \\frac{7}{4}$, $g(10) = 0$, $g(11) = \\frac{9}{4}$ – zbiór wartości $\\left[0, \\frac{9}{4}\\right]$.",
      ],
      { answerLabel: "ZW =", figure: F2 },
    ),
  ],
  [
    "2.2",
    open(
      "2.2",
      `${T2}\n\nWyznacz zbiór wszystkich wartości parametru $m$, dla których równanie $g(x) = |m|$ ma dokładnie dwa rozwiązania dodatnie. Zapisz obliczenia.`,
      ["(-5, -4) ∪ {0} ∪ (4, 5)"],
      [
        "$g(0) = 5$ oraz lokalne maksimum $q = g(6) = 4$.",
        "Dokładnie dwa rozwiązania dodatnie dla $|m| = 0$ albo $4 < |m| < 5$: $m \\in (-5, -4) \\cup \\{0\\} \\cup (4, 5)$.",
      ],
      { answerLabel: "m \\in", figure: F2 },
    ),
  ],
  [
    "3",
    open(
      "3",
      "Wykaż, że dla każdej liczby rzeczywistej $x$ oraz dla każdej liczby rzeczywistej $y$, spełniających warunek $x + y \\ge 1$, prawdziwa jest nierówność\n\n$$x^3 + 2xy + y^3 \\ge x^2 + xy(x + y) + y^2$$",
      [],
      [
        "$x^3 + y^3 - xy(x + y) = (x + y)(x^2 - xy + y^2) - xy(x + y) = (x + y)(x - y)^2$.",
        "$2xy - x^2 - y^2 = -(x - y)^2$, więc nierówność to $(x + y)(x - y)^2 - (x - y)^2 \\ge 0$, czyli $(x - y)^2(x + y - 1) \\ge 0$.",
        "$(x - y)^2 \\ge 0$ i $x + y - 1 \\ge 0$ – iloczyn jest nieujemny, co kończy dowód.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "4",
    open(
      "4",
      "Maszyna napełnia torebki herbatą. Każda torebka ma zostać napełniona $200$ g herbaty. Torebkę, która zawiera mniej niż $200$ g herbaty, nazywamy torebką z niedowagą. Prawdopodobieństwo tego, że pojedyncza torebka napełniona przez tę maszynę jest z niedowagą, jest równe $0{,}1$. Kontroli poddano masę herbaty w torebkach napełnianych przez tę maszynę danego dnia. Do kontroli wybrano losowo $20$ torebek.\n\nOblicz prawdopodobieństwo zdarzenia polegającego na tym, że wśród tych $20$ losowo wybranych torebek znajdą się co najwyżej dwie torebki z niedowagą. Zapisz obliczenia. Wynik zapisz w zaokrągleniu do drugiego miejsca po przecinku.",
      ["0,68"],
      [
        "Schemat Bernoullego: sukces – torebka z niedowagą, $p = 0{,}1$, $q = 0{,}9$, $n = 20$.",
        "$P(A) = \\binom{20}{0}0{,}9^{20} + \\binom{20}{1} \\cdot 0{,}1 \\cdot 0{,}9^{19} + \\binom{20}{2} \\cdot 0{,}1^2 \\cdot 0{,}9^{18}$.",
        "$P(A) \\approx 0{,}1216 + 0{,}2702 + 0{,}2852 \\approx 0{,}68$.",
      ],
      { answerLabel: "P(A) \\approx" },
    ),
  ],
  [
    "5",
    open(
      "5",
      "Rozwiąż równanie\n\n$$6\\sin x + 2\\sqrt{3}\\cos x + 3\\operatorname{tg} x + \\sqrt{3} = 0$$\n\nZapisz obliczenia.\n\n(W aplikacji wpisz rozwiązania z przedziału $[0, 2\\pi)$, oddzielone średnikiem.)",
      ["2π/3; 5π/6; 4π/3; 11π/6"],
      [
        "Dziedzina: $x \\ne \\frac{\\pi}{2} + k\\pi$; mnożymy przez $\\cos x$: $6\\sin x\\cos x + 2\\sqrt{3}\\cos^2 x + 3\\sin x + \\sqrt{3}\\cos x = 0$.",
        "Rozkład: $(2\\cos x + 1)(3\\sin x + \\sqrt{3}\\cos x) = 0$, czyli $\\cos x = -\\frac{1}{2}$ lub $\\operatorname{tg} x = -\\frac{\\sqrt{3}}{3}$.",
        "$\\operatorname{tg} x = -\\frac{\\sqrt{3}}{3}$: $x = -\\frac{\\pi}{6} + k\\pi$.",
        "$\\cos x = -\\frac{1}{2}$: $x = \\frac{2\\pi}{3} + 2k\\pi$ lub $x = -\\frac{2\\pi}{3} + 2k\\pi$, $k \\in \\mathbb{Z}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "W trójkącie $ABC$ poprowadzono dwusieczne kątów przecinające boki $BC$, $AC$ i $AB$ tego trójkąta w punktach – odpowiednio – $K$, $L$ oraz $M$. Punkt $P$ jest punktem przecięcia tych dwusiecznych. Na czworokątach $CLPK$ oraz $BKPM$ można opisać okrąg.\n\nUdowodnij, że trójkąt $ABC$ jest równoboczny.",
      [],
      [
        "Czworokąt $CLPK$ wpisany w okrąg: $\\gamma + |\\angle LPK| = 180^\\circ$.",
        "Kąty wierzchołkowe: $|\\angle LPK| = |\\angle APB| = 180^\\circ - \\frac{\\alpha}{2} - \\frac{\\beta}{2}$, więc $\\gamma = \\frac{\\alpha + \\beta}{2}$.",
        "Z $\\alpha + \\beta + \\gamma = 180^\\circ$: $\\gamma = 60^\\circ$.",
        "Tak samo z czworokąta $BKPM$: $\\beta = \\frac{\\alpha + \\gamma}{2}$, więc $\\beta = 60^\\circ$ i $\\alpha = 60^\\circ$ – trójkąt jest równoboczny.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Olejarnia wytwarza olej ekologiczny. Aby produkcja była opłacalna, dzienna wielkość produkcji musi wynosić co najmniej $480$ litrów i nie może przekroczyć $530$ litrów (ze względu na ograniczone moce produkcyjne). Przy poziomie produkcji $(480 + x)$ litrów dziennie przeciętny koszt $K$ (w złotych) wytworzenia jednego litra oleju jest równy\n\n$$K(x) = \\frac{22x^2 - 621{,}5x + 23\\,430}{480 + x}, \\quad \\text{gdzie } x \\in [0, 50]$$\n\nOblicz, ile litrów oleju dziennie powinna wytworzyć olejarnia, aby przeciętny koszt produkcji jednego litra oleju był najmniejszy (z zachowaniem opłacalności produkcji). Oblicz ten najmniejszy przeciętny koszt. Zapisz obliczenia.\n\n(W aplikacji wpisz liczbę litrów i najmniejszy koszt, oddzielone średnikiem.)",
      ["495; 38,5"],
      [
        "$K'(x) = \\frac{(44x - 621{,}5)(480 + x) - (22x^2 - 621{,}5x + 23\\,430)}{(480 + x)^2} = \\frac{22x^2 + 21\\,120x - 321\\,750}{(480 + x)^2}$.",
        "$K'(x) = 0 \\iff x^2 + 960x - 14\\,625 = 0$, w $[0, 50]$: $x = 15$.",
        "$K' < 0$ na $[0, 15)$, $K' > 0$ na $(15, 50]$ – najmniejsza wartość w $x = 15$.",
        "Produkcja $480 + 15 = 495$ litrów, koszt $K(15) = \\frac{19\\,057{,}5}{495} = 38{,}50$ zł.",
      ],
      { answerLabel: "\\text{litry};\\ K =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Rozwiąż nierówność\n\n$$\\frac{x - 1}{x^2 - 4} - \\frac{1}{2 - x} \\ge \\frac{3}{2 + x} + 2$$\n\nZapisz obliczenia.",
      ["[-3, -2) ∪ (2, 5/2]"],
      [
        "Dziedzina: $\\mathbb{R} \\setminus \\{-2, 2\\}$.",
        "Wspólny mianownik $x^2 - 4$: $\\frac{x - 1 + x + 2 - 3(x - 2)}{x^2 - 4} - 2 \\ge 0$.",
        "$\\frac{-2x^2 - x + 15}{x^2 - 4} \\ge 0$, czyli $(2x^2 + x - 15)(x^2 - 4) \\le 0$.",
        "$(2x - 5)(x + 3)(x - 2)(x + 2) \\le 0$ – pierwiastki $-3$, $-2$, $2$, $\\frac{5}{2}$.",
        "Z uwzględnieniem dziedziny: $x \\in [-3, -2) \\cup \\left(2, \\frac{5}{2}\\right]$.",
      ],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Wyznacz wszystkie wartości parametru $m$, dla których równanie\n\n$$x^2 - (m - 4)x + m^2 - 7m + 12 = 0$$\n\nma dwa różne rozwiązania rzeczywiste $x_1$ oraz $x_2$, spełniające warunek\n\n$$x_1^3 + x_2^3 < 5x_1^2 \\cdot x_2 + 5x_1 \\cdot x_2^2$$\n\nZapisz obliczenia.",
      ["(20/7, 4)"],
      [
        "$\\Delta = -3m^2 + 20m - 32 > 0$.",
        "$m \\in \\left(\\frac{8}{3}, 4\\right)$.",
        "Wzory Viète’a: $x_1^3 + x_2^3 = (x_1 + x_2)^3 - 3x_1x_2(x_1 + x_2)$, a warunek to $(x_1 + x_2)\\left[(x_1 + x_2)^2 - 8x_1x_2\\right] < 0$.",
        "$(m - 4)\\left[(m - 4)^2 - 8(m - 3)(m - 4)\\right] < 0$, czyli $-7(m - 4)^2\\left(m - \\frac{20}{7}\\right) < 0$: $m \\in \\left(\\frac{20}{7}, 4\\right) \\cup (4, +\\infty)$.",
        "Część wspólna: $m \\in \\left(\\frac{20}{7}, 4\\right)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Dany jest ostrosłup prawidłowy czworokątny $ABCDS$ o podstawie $ABCD$. Krawędź podstawy tego ostrosłupa ma długość $a$. Ściana boczna jest nachylona do płaszczyzny podstawy pod kątem o mierze $\\alpha$ takim, że $\\cos\\alpha = \\frac{\\sqrt{10}}{10}$. Przez krawędź $BC$ podstawy ostrosłupa poprowadzono płaszczyznę $\\pi$ prostopadłą do ściany bocznej $SAD$.\n\nSporządź rysunek tego ostrosłupa, zaznacz na rysunku przekrój wyznaczony przez płaszczyznę $\\pi$ i nazwij figurę, która jest tym przekrojem. Oblicz pole otrzymanego przekroju. Zapisz obliczenia.\n\n(Pole zależy od $a$ – w aplikacji wpisz liczbę $k$ taką, że pole jest równe $k \\cdot a^2$.)",
      ["27√10/100"],
      [
        "Przekrój to trapez równoramienny $BCFE$ ($E \\in SA$, $F \\in SD$, $EF \\parallel AD$).",
        "W przekroju przez środki $M$ (krawędzi $AD$) i $N$ (krawędzi $BC$): $|MS| = \\frac{a}{2\\cos\\alpha} = \\frac{a\\sqrt{10}}{2}$; spodek $K$ prostopadłej z $N$: $|MK| = a\\cos\\alpha$, więc $\\frac{|EF|}{a} = \\frac{|SK|}{|SM|}$.",
        "$|SK| = \\frac{a\\sqrt{10}}{2} - \\frac{a\\sqrt{10}}{10} = \\frac{2a\\sqrt{10}}{5}$, więc $|EF| = \\frac{4}{5}a$.",
        "Wysokość trapezu: $h = |NK| = a\\sin\\alpha = \\frac{3\\sqrt{10}}{10}a$.",
        "$P = \\frac{a + \\frac{4}{5}a}{2} \\cdot \\frac{3\\sqrt{10}}{10}a = \\frac{27\\sqrt{10}}{100}a^2$.",
      ],
      { answerLabel: "k =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Dany jest trapez $ABCD$ o podstawach $AB$ i $CD$, w którym $|AB| > |CD|$ oraz ramię $BC$ ma długość $6$. Na tym trapezie opisano okrąg o promieniu $R = 5$. Miary kątów $BAC$ i $ABC$ tego trapezu spełniają warunek\n\n$$\\frac{\\sin|\\angle BAC|}{\\sin|\\angle ABC|} = \\frac{5}{8}$$\n\nOblicz pole i obwód trapezu $ABCD$. Zapisz obliczenia.\n\n(W aplikacji wpisz pole i obwód, oddzielone średnikiem.)",
      ["27648/625; 27,36"],
      [
        "Twierdzenie sinusów w trójkącie $ABC$: $6 = 2R\\sin\\alpha$, więc $\\sin|\\angle BAC| = \\frac{3}{5}$.",
        "$\\sin|\\angle ABC| = \\frac{8}{5} \\cdot \\frac{3}{5} = \\frac{24}{25}$, a $\\sin|\\angle ACB| = \\sin(\\alpha + \\beta) = \\frac{3}{5} \\cdot \\frac{7}{25} + \\frac{4}{5} \\cdot \\frac{24}{25} = \\frac{117}{125}$.",
        "Dłuższa podstawa: $|AB| = 2R\\sin|\\angle ACB| = \\frac{234}{25}$.",
        "Wysokość $h = 6 \\cdot \\frac{24}{25} = \\frac{144}{25}$, krótsza podstawa $|CD| = \\frac{234}{25} - 2 \\cdot 6 \\cdot \\frac{7}{25} = 6$.",
        "$P = \\frac{\\frac{234}{25} + 6}{2} \\cdot \\frac{144}{25} = \\frac{27\\,648}{625}$, obwód $L = \\frac{234}{25} + 6 + 6 + 6 = 27{,}36$.",
      ],
      { answerLabel: "P;\\ L =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Prosta $k$ o równaniu $x + y - 9 = 0$ przecina parabolę o równaniu $y = \\frac{1}{4}x^2 - \\frac{3}{2}x + \\frac{1}{4}$ w punktach $A$ oraz $B$. Pierwsza współrzędna punktu $A$ jest liczbą dodatnią; pierwsza współrzędna punktu $B$ jest liczbą ujemną. Prosta $l$ jest równoległa do prostej $k$ i styczna do danej paraboli w punkcie $C$.\n\nOblicz odległość punktu $C$ od prostej $k$ oraz pole trójkąta $ABC$. Zapisz obliczenia.\n\n(W aplikacji wpisz odległość i pole, oddzielone średnikiem.)",
      ["9√2/2; 54"],
      [
        "Układ równań: $y = 9 - x$ i $y = \\frac{1}{4}x^2 - \\frac{3}{2}x + \\frac{1}{4}$.",
        "$x^2 - 2x - 35 = 0$: $A = (7, 2)$, $B = (-5, 14)$.",
        "Pochodna funkcji kwadratowej: $y' = \\frac{1}{2}x - \\frac{3}{2}$; styczna równoległa do $k$ ma współczynnik $-1$.",
        "$\\frac{1}{2}x - \\frac{3}{2} = -1$ dla $x = 1$: $C = (1, -1)$.",
        "$|AB| = 12\\sqrt{2}$, odległość $C$ od $k$: $h = \\frac{|1 - 1 - 9|}{\\sqrt{2}} = \\frac{9\\sqrt{2}}{2}$, pole $P = \\frac{1}{2} \\cdot 12\\sqrt{2} \\cdot \\frac{9\\sqrt{2}}{2} = 54$.",
        "Odpowiedź: $h = \\frac{9\\sqrt{2}}{2}$, $P = 54$.",
      ],
      { answerLabel: "h;\\ P =" },
    ),
  ],
];

export const CKE_2022_GRUDZIEN_DIAGNOSTYCZNA_R: ExamSheet = {
  id: "cke-2022-grudzien-diagnostyczna-r",
  kind: "cke",
  series: "diagnostyczna",
  year: 2022,
  session: "grudzień",
  formula: "2023",
  title: "Arkusz diagnostyczny grudzień 2022",
  subtitle: "Test diagnostyczny CKE · poziom rozszerzony",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/matematyka/MMAP-R0-100-2212.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/materialy_dodatkowe/diagnostyczne_12/matematyka/MMAP-R0-100-200-300-400-700-Q00-Z00-2212-zasady.pdf",
  },
};

export const TOPICS_2022_GRUDZIEN_DIAGNOSTYCZNA_R: Record<string, string> = {
  "1": "logarytmy", "2.1": "wartosc-bezwzgledna", "2.2": "rz-parametr", "3": "wzory-skroconego-mnozenia", "4": "rz-prawdopodobienstwo",
  "5": "rz-trygonometria", "6": "rz-planimetria", "7": "rz-pochodna", "8": "rownania-wymierne", "9": "rz-parametr", "10": "rz-stereometria",
  "11": "rz-planimetria", "12": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2022_GRUDZIEN_DIAGNOSTYCZNA_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Zamień $\\log_{25} 27$ na logarytm o podstawie $3$.", "$\\sqrt[6]{49} = 7^{\\frac{2}{6}}$."]),
  [id("2.1")]: h(["Rozłóż trójmian pod wartością bezwzględną na czynniki.", "Policz $g(9)$, $g(10)$, $g(11)$ – gdzie wykres dotyka osi?"]),
  [id("2.2")]: h(["Policz $g(0)$ i wysokość „garbu” między miejscami zerowymi.", "Narysuj poziome proste $y = c$ i licz przecięcia dla $x > 0$."], "$|m|$ jest równe także dla $m$ ujemnych."),
  [id("4")]: h(["To schemat Bernoullego: $n = 20$, $p = 0{,}1$.", "„Co najwyżej dwie” to $0$, $1$ albo $2$ sukcesy."]),
  [id("5")]: h(["Pomnóż przez $\\cos x$ (pamiętaj o dziedzinie tangensa).", "Pogrupuj wyrazy – wyjdzie iloczyn z czynnikiem $2\\cos x + 1$."]),
  [id("7")]: h(["Policz pochodną ilorazu.", "Najmniejsza wartość na przedziale – sprawdź znak pochodnej."], "Pytanie dotyczy liczby litrów, czyli $480 + x$."),
  [id("8")]: h(["$-\\frac{1}{2 - x} = \\frac{1}{x - 2}$ – wspólny mianownik to $x^2 - 4$.", "Przenieś wszystko na jedną stronę i zbadaj znak iloczynu."], "Końce $\\pm 2$ nie należą do dziedziny."),
  [id("9")]: h(["Najpierw $\\Delta > 0$.", "Zapisz warunek przez $x_1 + x_2$ i $x_1x_2$ (wzory Viète’a)."]),
  [id("10")]: h(["Przekrój przez krawędź $BC$ przecina ściany $SAB$ i $SCD$ – to trapez.", "Narysuj przekrój przez środki krawędzi $AD$ i $BC$ i wierzchołek $S$."]),
  [id("11")]: h(["Trapez wpisany w okrąg jest równoramienny; twierdzenie sinusów daje $\\sin$ kątów.", "Podstawę $AB$ policz z twierdzenia sinusów: $|AB| = 2R\\sin|\\angle ACB|$."]),
  [id("12")]: h(["Rozwiąż układ prostej i paraboli.", "Styczna równoległa do $k$: pochodna równa $-1$."]),
};
