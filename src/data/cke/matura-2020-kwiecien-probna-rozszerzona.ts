import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Próbny egzamin maturalny CKE z matematyki, poziom rozszerzony, kwiecień 2020 (formuła 2015, 50 pkt, 180 min) –
// arkusz MMA-R1_1P. Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (kwiecień 2020) – każdy próg
// schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 13 do sprawdzenia wpisuje się
// współrzędne C (w rozwiązaniu wzorcowym CKE nazwy A i B są zamienione względem treści – C się nie zmienia);
// zad. 15 – rysunek z „Zasad oceniania” (w opublikowanym arkuszu brakuje podpisu 10 − 2x), w aplikacji wpisuje się x.

const LABEL = "CKE · próbna matura kwiecień 2020 · rozszerzenie";
const id = (n: string) => `cke-2020-kwiecien-probna-r-${n}`;

function closed(n: string, prompt: string, options: [string, string, string, string], correct: OptionKey, explanation: string): PracticeTask {
  return {
    kind: "closed",
    id: id(n),
    difficulty: "zaawansowany",
    points: 1,
    question: { id: id(n), label: LABEL, prompt, options: { A: options[0], B: options[1], C: options[2], D: options[3] }, correct, explanation },
  };
}

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure" | "image">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Niech $L = \\log_{\\sqrt{2}} 2 \\cdot \\log_2 \\sqrt{3} \\cdot \\log_{\\sqrt{3}} 4$. Wtedy",
      ["$L = 1$", "$L = 2$", "$L = 3$", "$L = 4$"],
      "D",
      "$\\log_{\\sqrt{2}} 2 = 2$, $\\log_2 \\sqrt{3} = \\frac{1}{2}\\log_2 3$, $\\log_{\\sqrt{3}} 4 = 2\\log_3 4$; iloczyn: $2\\log_2 3 \\cdot \\log_3 4 = 2\\log_2 4 = 4$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Okrąg o równaniu $(x - 3)^2 + (y + 7)^2 = 625$ jest styczny do okręgu o środku $S = (12, 5)$ i promieniu $r$. Wynika stąd, że",
      ["$r = 5$", "$r = 15$", "$r = 10$", "$r = 20$"],
      "C",
      "Środek $(3, -7)$, promień $25$; odległość środków $\\sqrt{81 + 144} = 15 < 25$, więc okręgi są styczne wewnętrznie: $r = 25 - 15 = 10$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Liczba $\\sqrt{\\left(1 - \\sqrt{2}\\right)^2} + \\sqrt{\\left(2 - \\sqrt{2}\\right)^2}$ jest równa",
      ["$1$", "$-1$", "$3 - 2\\sqrt{2}$", "$2\\sqrt{2} + 1$"],
      "A",
      "$\\sqrt{a^2} = |a|$: $|1 - \\sqrt{2}| + |2 - \\sqrt{2}| = \\sqrt{2} - 1 + 2 - \\sqrt{2} = 1$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Spośród poniższych nierówności wskaż tę, którą spełniają dokładnie trzy liczby całkowite.",
      ["$\\left|\\frac{3}{4}x + 5\\right| < 2$", "$\\left|\\frac{4}{3}x + 5\\right| < 2$", "$\\left|\\frac{3}{5}x + 4\\right| < 2$", "$\\left|\\frac{4}{5}x + 3\\right| < 2$"],
      "B",
      "$-7 < \\frac{4}{3}x < -3 \\iff -\\frac{21}{4} < x < -\\frac{9}{4}$ – liczby całkowite $-5, -4, -3$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Oblicz współczynnik kierunkowy stycznej do wykresu funkcji $f(x) = \\frac{x^2}{x - 1}$, określonej dla każdej liczby rzeczywistej $x \\ne 1$, poprowadzonej w punkcie $A = \\left(6, \\frac{36}{5}\\right)$ tego wykresu.\n\nWpisz kolejno cyfrę jedności, pierwszą i drugą cyfrę po przecinku skończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["096", "24/25"],
      ["$f'(x) = \\frac{2x(x - 1) - x^2}{(x - 1)^2} = \\frac{x^2 - 2x}{(x - 1)^2}$.", "$f'(6) = \\frac{24}{25} = 0{,}96$ – cyfry $0$, $9$, $6$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "W trójkącie $ABC$ kąt $BAC$ jest dwa razy większy od kąta $ABC$. Wykaż, że prawdziwa jest równość $|BC|^2 - |AC|^2 = |AB| \\cdot |AC|$.",
      [],
      [
        "Niech $|\\angle ABC| = \\beta$, $|\\angle BAC| = 2\\beta$, więc $|\\angle ACB| = 180^\\circ - 3\\beta$. Z twierdzenia sinusów: $|BC| = 2R\\sin 2\\beta$, $|AC| = 2R\\sin\\beta$, $|AB| = 2R\\sin 3\\beta$.",
        "$|BC|^2 - |AC|^2 = 4R^2(\\sin^2 2\\beta - \\sin^2\\beta) = 4R^2 \\sin(2\\beta - \\beta)\\sin(2\\beta + \\beta) = 4R^2\\sin\\beta\\sin 3\\beta$.",
        "$4R^2\\sin\\beta\\sin 3\\beta = |AC| \\cdot |AB|$, co kończy dowód.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Udowodnij, że dla dowolnego kąta $\\alpha \\in \\left(0, \\frac{\\pi}{2}\\right)$ prawdziwa jest nierówność\n\n$$\\sin\\left(\\frac{\\pi}{12} - \\alpha\\right) \\cdot \\cos\\left(\\frac{\\pi}{12} + \\alpha\\right) < \\frac{1}{4}$$",
      [],
      [
        "$\\sin x\\cos y = \\frac{1}{2}\\left[\\sin(x + y) + \\sin(x - y)\\right]$, więc lewa strona to $\\frac{1}{2}\\left[\\sin\\frac{\\pi}{6} + \\sin(-2\\alpha)\\right]$.",
        "To $\\frac{1}{4} - \\frac{1}{2}\\sin 2\\alpha$.",
        "Dla $\\alpha \\in \\left(0, \\frac{\\pi}{2}\\right)$ jest $2\\alpha \\in (0, \\pi)$ i $\\sin 2\\alpha > 0$, więc wyrażenie jest mniejsze od $\\frac{1}{4}$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Wykaż, że równanie $x^8 + x^2 = 2\\left(x^4 + x - 1\\right)$ ma tylko jedno rozwiązanie rzeczywiste $x = 1$.",
      [],
      [
        "Równanie jest równoważne $x^8 - 2x^4 + x^2 - 2x + 2 = 0$.",
        "Lewa strona to $(x^4 - 1)^2 + (x - 1)^2$.",
        "Suma kwadratów jest zerem tylko wtedy, gdy oba są zerami: $x^4 = 1$ i $x = 1$ – jedyne rozwiązanie to $x = 1$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Ze zbioru wszystkich liczb naturalnych ośmiocyfrowych, w których zapisie dziesiętnym występują tylko cyfry ze zbioru $\\{0, 1, 3, 5, 7, 9\\}$, losujemy jedną. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że suma cyfr wylosowanej liczby jest równa $3$.",
      ["11/699840"],
      [
        "$|\\Omega| = 5 \\cdot 6^7 = 1\\,399\\,680$ (pierwsza cyfra różna od zera).",
        "Suma cyfr $3$: jedna cyfra $3$ i same zera – tylko $30\\,000\\,000$; albo trzy jedynki i pięć zer.",
        "Trzy jedynki: pierwsza cyfra to $1$, pozostałe dwie jedynki na $\\binom{7}{2} = 21$ sposobów. Razem $|A| = 22$.",
        "$P(A) = \\frac{22}{1\\,399\\,680} = \\frac{11}{699\\,840}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Dany jest rosnący ciąg geometryczny $(a, aq, aq^2)$, którego wszystkie wyrazy i iloraz są liczbami całkowitymi nieparzystymi. Jeśli największy wyraz ciągu zmniejszymy o $4$, to otrzymamy ciąg arytmetyczny. Oblicz wyraz $aq$ tego ciągu.",
      ["3"],
      [
        "Ciąg $(a, aq, aq^2 - 4)$ jest arytmetyczny: $2aq = a + aq^2 - 4$.",
        "$a(q - 1)^2 = 4$.",
        "$q$ jest nieparzyste, więc $q - 1$ jest parzyste i $(q - 1)^2 = 4$, $a = 1$; stąd $q = 3$ lub $q = -1$.",
        "Ciąg jest rosnący, więc $q = 3$ i $aq = 3$.",
      ],
      { answerLabel: "aq =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Dany jest nieskończony ciąg okręgów $(o_n)$ o równaniach $x^2 + y^2 = 2^{11 - n}$, $n \\ge 1$. Niech $P_k$ będzie pierścieniem ograniczonym zewnętrznym okręgiem $o_{2k - 1}$ i wewnętrznym okręgiem $o_{2k}$. Oblicz sumę pól wszystkich pierścieni $P_k$, gdzie $k \\ge 1$.",
      ["2048π/3"],
      [
        "Kwadrat promienia okręgu $o_n$: $r_n^2 = 2^{11 - n}$.",
        "Pole pierścienia: $P_k = \\pi\\left(2^{12 - 2k} - 2^{11 - 2k}\\right) = \\pi \\cdot 2^{11 - 2k}$.",
        "Pola tworzą ciąg geometryczny: $P_1 = 512\\pi$, $q = \\frac{1}{4}$.",
        "Suma: $\\frac{512\\pi}{1 - \\frac{1}{4}} = \\frac{2048\\pi}{3}$.",
      ],
      { answerLabel: "S =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Trapez prostokątny $ABCD$ o podstawach $AB$ i $CD$ jest opisany na okręgu. Ramię $BC$ ma długość $10$, a ramię $AD$ jest wysokością trapezu. Podstawa $AB$ jest $2$ razy dłuższa od podstawy $CD$. Oblicz pole tego trapezu.",
      ["72"],
      [
        "Niech $|CD| = a$, $|AB| = 2a$, $|AD| = h$. Okrąg wpisany: $|AB| + |CD| = |AD| + |BC|$, czyli $3a = h + 10$.",
        "Rzut ramienia $BC$ na podstawę ma długość $2a - a = a$, więc $a^2 + h^2 = 100$.",
        "$a^2 + (3a - 10)^2 = 100$, czyli $10a^2 - 60a = 0$.",
        "$a = 6$, $h = 8$.",
        "$P = \\frac{12 + 6}{2} \\cdot 8 = 72$.",
      ],
      { answerLabel: "P =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Wierzchołki $A$ i $B$ trójkąta prostokątnego $ABC$ leżą na osi $Oy$ układu współrzędnych. Okrąg wpisany w ten trójkąt jest styczny do boków $AB$, $BC$ i $CA$ w punktach – odpowiednio – $P = (0, 10)$, $Q = (8, 6)$ i $R = (9, 13)$. Oblicz współrzędne wierzchołków $A$, $B$ i $C$ tego trójkąta.\n\n(W aplikacji wpisz współrzędne wierzchołka $C$, oddzielone średnikiem.)",
      ["12; 9"],
      [
        "Bok $AB$ leży na osi $Oy$, a okrąg jest do niej styczny w $P$, więc środek to $O = (r, 10)$.",
        "$|OQ| = r$: $(8 - r)^2 + 16 = r^2$, czyli $r = 5$ i $O = (5, 10)$ (zgadza się też $|OR| = 5$).",
        "Styczna w $Q$ jest prostopadła do $\\overrightarrow{OQ} = [3, -4]$: prosta $BC$ to $y = \\frac{3}{4}x$, więc $B = (0, 0)$.",
        "Styczna w $R$ jest prostopadła do $\\overrightarrow{OR} = [4, 3]$: prosta $CA$ to $y = -\\frac{4}{3}x + 25$, więc $A = (0, 25)$.",
        "$C$ to przecięcie tych prostych: $C = (12, 9)$.",
      ],
      { answerLabel: "x_C;\\ y_C =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Wyznacz wszystkie wartości parametru $m$, dla których równanie\n\n$$x^2 - 3mx + (m + 1)(2m - 1) = 0$$\n\nma dwa różne rozwiązania $x_1$, $x_2$ spełniające warunki: $x_1 \\cdot x_2 \\ne 0$ oraz $0 < \\frac{1}{x_1} + \\frac{1}{x_2} \\le \\frac{2}{3}$.",
      ["[-1/4, 0) ∪ (2, +∞)"],
      [
        "$\\Delta = 9m^2 - 4(m + 1)(2m - 1) = (m - 2)^2 > 0 \\iff m \\ne 2$.",
        "Pierwiastki: $x_1 = m + 1$, $x_2 = 2m - 1$; warunek $x_1x_2 \\ne 0$: $m \\ne -1$ i $m \\ne \\frac{1}{2}$.",
        "$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{3m}{(m + 1)(2m - 1)} > 0 \\iff m \\in (-1, 0) \\cup \\left(\\frac{1}{2}, +\\infty\\right)$.",
        "$\\frac{3m}{(m + 1)(2m - 1)} \\le \\frac{2}{3} \\iff \\frac{-4(m - 2)\\left(m + \\frac{1}{4}\\right)}{3(m + 1)(2m - 1)} \\le 0$.",
        "Rozwiązanie: $m \\in (-\\infty, -1) \\cup \\left\\langle -\\frac{1}{4}, \\frac{1}{2}\\right) \\cup \\langle 2, +\\infty)$.",
        "Część wspólna wszystkich warunków: $m \\in \\left\\langle -\\frac{1}{4}, 0\\right) \\cup (2, +\\infty)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozpatrujemy wszystkie możliwe drewniane szkielety o kształcie przedstawionym na rysunku, wykonane z listewek. Każda z tych listewek ma kształt prostopadłościanu o podstawie kwadratu o boku długości $x$. Wymiary szkieletu zaznaczono na rysunku.\n\n" +
        "a) Wyznacz objętość $V$ drewna potrzebnego do budowy szkieletu jako funkcję zmiennej $x$.\n\n" +
        "b) Wyznacz dziedzinę funkcji $V$.\n\n" +
        "c) Oblicz tę wartość $x$, dla której zbudowany szkielet jest możliwie najcięższy, czyli kiedy funkcja $V$ osiąga wartość największą. Oblicz tę największą objętość.\n\n(W aplikacji wpisz $x$ i największą objętość, oddzielone średnikiem.)",
      ["22/9; 42592/243"],
      [
        "Szkielet to $12$ belek o przekroju $x \\times x$: cztery pionowe długości $6 - 2x$, cztery poziome (równoległe do płaszczyzny rysunku) długości $10 - 3x$ i cztery poziome (prostopadłe do niej) długości $6 - x$.",
        "$V(x) = 4x^2(6 - 2x) + 4x^2(10 - 3x) + 4x^2(6 - x) = 8\\left(11x^2 - 3x^3\\right)$.",
        "Dziedzina: $x > 0$, $6 \\ge 2x$ i $10 - 2x \\ge 2x$, czyli $x \\in \\left(0, \\frac{5}{2}\\right\\rangle$.",
        "$V'(x) = 8(22x - 9x^2) = 8x(22 - 9x)$.",
        "$V'(x) = 0$ w dziedzinie dla $x = \\frac{22}{9}$.",
        "$V' > 0$ na $\\left(0, \\frac{22}{9}\\right)$, $V' < 0$ na $\\left(\\frac{22}{9}, \\frac{5}{2}\\right\\rangle$ – największa objętość dla $x = \\frac{22}{9}$.",
        "$V\\left(\\frac{22}{9}\\right) = 8 \\cdot \\frac{484}{81} \\cdot \\frac{11}{3} = \\frac{42\\,592}{243}$.",
      ],
      { answerLabel: "x;\\ V_{\\max} =", image: "/cke/2020-kwiecien-probna-r/15.png" },
    ),
  ],
];

export const CKE_2020_KWIECIEN_PROBNA_R: ExamSheet = {
  id: "cke-2020-kwiecien-probna-r",
  kind: "cke",
  series: "probna",
  year: 2020,
  session: "kwiecień",
  formula: "2015",
  title: "Próbna matura kwiecień 2020",
  subtitle: "Próbny egzamin CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MMA-R1_1P.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2020/MMA-R1-1P-zasady.pdf",
  },
};

export const TOPICS_2020_KWIECIEN_PROBNA_R: Record<string, string> = {
  "1": "logarytmy", "2": "rz-geometria-analityczna", "3": "wartosc-bezwzgledna", "4": "wartosc-bezwzgledna", "5": "rz-pochodna",
  "6": "rz-planimetria", "7": "rz-trygonometria", "8": "rz-wielomiany", "9": "rz-prawdopodobienstwo", "10": "ciagi",
  "11": "rz-granice", "12": "rz-planimetria", "13": "rz-geometria-analityczna", "14": "rz-parametr", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2020_KWIECIEN_PROBNA_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Zamień podstawy z pierwiastkami: $\\log_{\\sqrt{a}} b = 2\\log_a b$.", "$\\log_2 3 \\cdot \\log_3 4 = \\log_2 4$."]),
  [id("2")]: h(["Odczytaj środek i promień pierwszego okręgu, policz odległość środków.", "Środek $S$ leży wewnątrz większego okręgu – styczność wewnętrzna."]),
  [id("3")]: h(["$\\sqrt{a^2} = |a|$.", "Sprawdź znaki: $1 - \\sqrt{2} < 0$, $2 - \\sqrt{2} > 0$."]),
  [id("4")]: h(["Każdą nierówność zapisz jako podwójną: $-2 < \\ldots < 2$.", "Wyznacz przedział i policz liczby całkowite w środku."]),
  [id("5")]: h(["Pochodna ilorazu.", "Współczynnik kierunkowy stycznej to $f'(6)$."]),
  [id("9")]: h(["Pierwsza cyfra nie może być zerem: $5 \\cdot 6^7$ liczb.", "Suma $3$: jedna trójka albo trzy jedynki – i pierwsza cyfra niezerowa."]),
  [id("10")]: h(["Warunek ciągu arytmetycznego: $2aq = a + (aq^2 - 4)$.", "Dostaniesz $a(q - 1)^2 = 4$ – wykorzystaj nieparzystość."]),
  [id("11")]: h(["Pole pierścienia to różnica pól kół: $\\pi(r_{2k-1}^2 - r_{2k}^2)$.", "Pola kolejnych pierścieni tworzą ciąg geometryczny."]),
  [id("12")]: h(["W czworokąt opisany na okręgu sumy przeciwległych boków są równe.", "Wysokość i rzut ramienia $BC$ – trójkąt prostokątny."]),
  [id("13")]: h(["Środek okręgu leży w odległości $r$ od osi $Oy$ na wysokości punktu $P$.", "Boki trójkąta to styczne – prostopadłe do promieni w punktach styczności."]),
  [id("14")]: h(["$\\Delta$ jest pełnym kwadratem – pierwiastki wyliczysz wprost.", "Dwie nierówności wymierne z parametrem – potem część wspólna."]),
  [id("15")]: h(["Policz długości trzech rodzajów belek z wymiarów na rysunku.", "Największą wartość $V$ na dziedzinie znajdź pochodną."]),
};
