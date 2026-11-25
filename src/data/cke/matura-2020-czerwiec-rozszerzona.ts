import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, termin główny 2020 – czerwiec (formuła 2015, 50 pkt, 180 min) – arkusz
// MMA-R1_1P-202 (na okładce data majowa sprzed przesunięcia egzaminu). Treść przepisana z PDF CKE, klucz i schematy
// z „Zasad oceniania” – każdy próg schematu to kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 9, 11, 12, 15 do sprawdzenia wpisuje się
// liczby po średniku; rysunki odtworzone (zad. 15 – schemat bez wymiarów ekranu).

const LABEL = "Matura CKE · czerwiec 2020 · rozszerzenie";
const id = (n: string) => `cke-2020-czerwiec-r-${n}`;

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

// 7: |AD| = 4, |CD| = √20, |AC| = 6; okrąg o środku D styczny do AC w M; |KC| = |LC| = 2
const h7 = Math.sqrt(20);
const r7 = (4 * h7) / 6;
const dir7: Point = [4 / 6, h7 / 6];
const M7: Point = [-4 + (16 / 6) * dir7[0], (16 / 6) * dir7[1]];
const K7: Point = [-2 * dir7[0], h7 - 2 * dir7[1]];
const F7: Plot = {
  axes: false,
  x: [-4.8, 4.8],
  y: [-0.8, 5.2],
  lines: [
    [
      [-4, 0],
      [4, 0],
      [0, h7],
      [-4, 0],
    ],
    [K7, [-K7[0], K7[1]]],
    Array.from({ length: 37 }, (_, i): Point => [r7 * Math.cos((i * Math.PI) / 36), r7 * Math.sin((i * Math.PI) / 36)]),
  ],
  dots: [{ at: [0, 0] }, { at: M7 }, { at: K7 }, { at: [-K7[0], K7[1]] }],
  labels: [
    label([-4.2, -0.35], "A", "end"),
    label([4.2, -0.35], "B", "start"),
    label([0, h7 + 0.3], "C"),
    label([0, -0.5], "D"),
    label([M7[0] - 0.2, M7[1] + 0.1], "M", "end"),
    label([K7[0] - 0.2, K7[1] + 0.15], "K", "end"),
    label([-K7[0] + 0.2, K7[1] + 0.15], "L", "start"),
  ],
};

// 15: schemat smartfona – ekran (szary) i obramowanie 0,5 cm (krótsze brzegi) oraz 0,3 cm (dłuższe brzegi)
const F15: Plot = {
  axes: false,
  x: [-1.6, 6.6],
  y: [-0.6, 8.6],
  fills: [
    [
      [0.45, 0.75],
      [4.55, 0.75],
      [4.55, 7.25],
      [0.45, 7.25],
    ],
  ],
  lines: [
    [
      [0, 0],
      [5, 0],
      [5, 8],
      [0, 8],
      [0, 0],
    ],
  ],
  labels: [label([2.5, 7.45], "0,5 cm"), label([2.5, 0.25], "0,5 cm"), label([-0.15, 4], "0,3 cm", "end"), label([5.15, 4], "0,3 cm", "start"), label([2.5, 4], "ekran")],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Wielomian $W$ określony wzorem $W(x) = x^{2019} - 3x^{2000} + 2x + 6$",
      [
        "jest podzielny przez $(x - 1)$ i z dzielenia przez $(x + 1)$ daje resztę równą $6$.",
        "jest podzielny przez $(x + 1)$ i z dzielenia przez $(x - 1)$ daje resztę równą $6$.",
        "jest podzielny przez $(x - 1)$ i jest podzielny przez $(x + 1)$.",
        "nie jest podzielny ani przez $(x - 1)$, ani przez $(x + 1)$.",
      ],
      "B",
      "$W(1) = 1 - 3 + 2 + 6 = 6$, $W(-1) = -1 - 3 - 2 + 6 = 0$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Ciąg $(a_n)$ jest określony wzorem $a_n = \\frac{3n^2 + 7n - 5}{11 - 5n + 5n^2}$ dla każdej liczby naturalnej $n \\ge 1$. Granica tego ciągu jest równa",
      ["$3$", "$\\frac{1}{5}$", "$\\frac{3}{5}$", "$-\\frac{5}{11}$"],
      "C",
      "Licznik i mianownik są stopnia $2$; iloraz współczynników przy $n^2$: $\\frac{3}{5}$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Mamy dwie urny. W pierwszej są $3$ kule białe i $7$ kul czarnych, w drugiej jest jedna kula biała i $9$ kul czarnych. Rzucamy symetryczną sześcienną kostką do gry, która na każdej ściance ma inną liczbę oczek, od jednego oczka do sześciu oczek. Jeśli w wyniku rzutu otrzymamy ściankę z jednym oczkiem, to losujemy jedną kulę z pierwszej urny, w przeciwnym przypadku – losujemy jedną kulę z drugiej urny. Wtedy prawdopodobieństwo wylosowania kuli białej jest równe",
      ["$\\frac{2}{15}$", "$\\frac{1}{5}$", "$\\frac{4}{5}$", "$\\frac{13}{15}$"],
      "A",
      "$\\frac{1}{6} \\cdot \\frac{3}{10} + \\frac{5}{6} \\cdot \\frac{1}{10} = \\frac{8}{60} = \\frac{2}{15}$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Po przekształceniu wyrażenia algebraicznego $\\left(x\\sqrt{2} + y\\sqrt{3}\\right)^4$ do postaci $ax^4 + bx^3y + cx^2y^2 + dxy^3 + ey^4$ współczynnik $c$ jest równy",
      ["$6$", "$36$", "$8\\sqrt{6}$", "$12\\sqrt{6}$"],
      "B",
      "$c = \\binom{4}{2}\\left(\\sqrt{2}\\right)^2\\left(\\sqrt{3}\\right)^2 = 6 \\cdot 2 \\cdot 3 = 36$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "W trójkącie $ABC$ bok $AB$ jest $3$ razy dłuższy od boku $AC$, a długość boku $BC$ stanowi $\\frac{4}{5}$ długości boku $AB$. Oblicz cosinus najmniejszego kąta trójkąta $ABC$.\n\nWpisz kolejno pierwszą, drugą oraz trzecią cyfrę po przecinku nieskończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["955", "43/45"],
      [
        "$|AC| = a$, $|AB| = 3a$, $|BC| = \\frac{12}{5}a$; najmniejszy kąt leży naprzeciw $AC$ – to kąt $ABC$: $\\cos\\beta = \\frac{9a^2 + \\frac{144}{25}a^2 - a^2}{2 \\cdot 3a \\cdot \\frac{12}{5}a}$.",
        "$\\cos\\beta = \\frac{43}{45} = 0{,}9555\\ldots$ – cyfry $9$, $5$, $5$.",
      ],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Wyznacz wszystkie wartości parametru $a$, dla których równanie $|x - 5| = (a - 1)^2 - 4$ ma dwa różne rozwiązania dodatnie.",
      ["(-2, -1) ∪ (3, 4)"],
      [
        "Niech $k = (a - 1)^2 - 4$. Równanie $|x - 5| = k$ ma dwa różne rozwiązania $x = 5 - k$ i $x = 5 + k$, gdy $k > 0$.",
        "Oba są dodatnie, gdy $5 - k > 0$; stąd $0 < (a - 1)^2 - 4 < 5$, czyli $4 < (a - 1)^2 < 9$.",
        "$2 < |a - 1| < 3$, więc $a \\in (-2, -1) \\cup (3, 4)$.",
      ],
      { answerLabel: "a \\in" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Dany jest trójkąt równoramienny $ABC$, w którym $|AC| = |BC| = 6$, a punkt $D$ jest środkiem podstawy $AB$. Okrąg o środku $D$ jest styczny do prostej $AC$ w punkcie $M$. Punkt $K$ leży na boku $AC$, punkt $L$ leży na boku $BC$, odcinek $KL$ jest styczny do rozważanego okręgu oraz $|KC| = |LC| = 2$ (zobacz rysunek).\n\nWykaż, że $\\frac{|AM|}{|MC|} = \\frac{4}{5}$.",
      [],
      [
        "Trójkąt $ADC$ jest prostokątny (przy $D$), a $DM$ to jego wysokość: $|AM| \\cdot |AC| = |AD|^2$ i $|CM| \\cdot |AC| = |CD|^2$, więc $\\frac{|AM|}{|MC|} = \\frac{|AD|^2}{|CD|^2}$.",
        "$KL \\parallel AB$ i trójkąt $CKL$ jest podobny do $CAB$ w skali $\\frac{1}{3}$, więc $|KL| = \\frac{2}{3}|AD|$; z równości odcinków stycznych $|CM| = |CK| + \\frac{1}{2}|KL| = 2 + \\frac{|AD|}{3}$.",
        "$|CM| = \\frac{|CD|^2}{6} = \\frac{36 - |AD|^2}{6}$, więc $|AD|^2 + 2|AD| - 24 = 0$, $|AD| = 4$, $|CD|^2 = 20$ i $\\frac{|AM|}{|MC|} = \\frac{16}{20} = \\frac{4}{5}$.",
      ],
      { format: "proof", figure: F7 },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Liczby dodatnie $a$ i $b$ spełniają równość $a^2 + 2a = 4b^2 + 4b$. Wykaż, że $a = 2b$.",
      [],
      [
        "Przenosimy wszystko na jedną stronę: $a^2 - 4b^2 + 2a - 4b = 0$.",
        "$(a - 2b)(a + 2b) + 2(a - 2b) = (a - 2b)(a + 2b + 2) = 0$.",
        "$a + 2b + 2 > 0$ (liczby dodatnie), więc $a - 2b = 0$, czyli $a = 2b$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Rozwiąż równanie $3\\cos 2x + 10\\cos^2 x = 24\\sin x - 3$ dla $x \\in \\langle 0, 2\\pi\\rangle$.\n\n(W aplikacji wpisz rozwiązania oddzielone średnikiem.)",
      ["π/6; 5π/6"],
      [
        "$\\cos 2x = 1 - 2\\sin^2 x$ i $\\cos^2 x = 1 - \\sin^2 x$: $3 - 6\\sin^2 x + 10 - 10\\sin^2 x = 24\\sin x - 3$.",
        "$2\\sin^2 x + 3\\sin x - 2 = 0$.",
        "$\\sin x = \\frac{1}{2}$ lub $\\sin x = -2$ (sprzeczne).",
        "$x = \\frac{\\pi}{6}$ lub $x = \\frac{5\\pi}{6}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "W trzywyrazowym ciągu geometrycznym $(a_1, a_2, a_3)$ spełniona jest równość $a_1 + a_2 + a_3 = \\frac{21}{4}$. Wyrazy $a_1$, $a_2$, $a_3$ są – odpowiednio – czwartym, drugim i pierwszym wyrazem rosnącego ciągu arytmetycznego. Oblicz $a_1$.",
      ["3"],
      [
        "Niech $(b_n)$ – ciąg arytmetyczny o różnicy $r > 0$: $a_3 = b_1$, $a_2 = b_1 + r$, $a_1 = b_1 + 3r$.",
        "Warunek ciągu geometrycznego: $(b_1 + r)^2 = (b_1 + 3r) b_1$.",
        "$r^2 = b_1 r$, a $r > 0$, więc $b_1 = r$.",
        "$a_1 = 4r$, $a_2 = 2r$, $a_3 = r$, więc $7r = \\frac{21}{4}$ i $r = \\frac{3}{4}$.",
        "$a_1 = 3$.",
      ],
      { answerLabel: "a_1 =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Dane jest równanie kwadratowe $x^2 - (3m + 2)x + 2m^2 + 7m - 15 = 0$ z niewiadomą $x$. Wyznacz wszystkie wartości parametru $m$, dla których różne rozwiązania $x_1$ i $x_2$ tego równania istnieją i spełniają warunek\n\n$$2x_1^2 + 5x_1x_2 + 2x_2^2 = 2$$\n\n(W aplikacji wpisz wartości $m$, oddzielone średnikiem.)",
      ["-9/5; 1/4"],
      [
        "$\\Delta = (3m + 2)^2 - 4(2m^2 + 7m - 15) = (m - 8)^2 > 0$, czyli $m \\ne 8$.",
        "$2x_1^2 + 5x_1x_2 + 2x_2^2 = 2(x_1 + x_2)^2 + x_1x_2$; ze wzorów Viète'a: $2(3m + 2)^2 + 2m^2 + 7m - 15 = 2$.",
        "$20m^2 + 31m - 9 = 0$.",
        "$m = -\\frac{9}{5}$ lub $m = \\frac{1}{4}$ – obie wartości spełniają $m \\ne 8$.",
      ],
      { answerLabel: "m =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Prosta o równaniu $x + y - 10 = 0$ przecina okrąg o równaniu $x^2 + y^2 - 8x - 6y + 8 = 0$ w punktach $K$ i $L$. Punkt $S$ jest środkiem cięciwy $KL$. Wyznacz równanie obrazu tego okręgu w jednokładności o środku $S$ i skali $k = -3$.\n\n(W aplikacji wpisz współrzędne środka obrazu i kwadrat promienia, oddzielone średnikiem.)",
      ["10; 9; 153"],
      [
        "Okrąg: $(x - 4)^2 + (y - 3)^2 = 17$, środek $O = (4, 3)$, $r = \\sqrt{17}$.",
        "$S$ to rzut $O$ na prostą $KL$: prosta $y = x - 1$ przez $O$, prostopadła do $KL$, przecina ją w $S = \\left(\\frac{11}{2}, \\frac{9}{2}\\right)$.",
        "Obraz środka: $O' = S - 3(O - S) = (10, 9)$.",
        "Promień obrazu: $|k| \\cdot r = 3\\sqrt{17}$.",
        "Równanie: $(x - 10)^2 + (y - 9)^2 = 153$.",
      ],
      { answerLabel: "x_{O'};\\ y_{O'};\\ r^2 =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Oblicz, ile jest wszystkich siedmiocyfrowych liczb naturalnych, w których zapisie dziesiętnym występują dokładnie trzy cyfry $1$ i dokładnie dwie cyfry $2$.",
      ["12960"],
      [
        "Liczymy najpierw ciągi siedmiu cyfr (także zaczynające się od $0$): miejsca dla jedynek $\\binom{7}{3} = 35$, dla dwójek $\\binom{4}{2} = 6$.",
        "Na dwóch pozostałych miejscach stoją cyfry spoza $\\{1, 2\\}$: $8^2 = 64$ możliwości – razem $35 \\cdot 6 \\cdot 64 = 13\\,440$.",
        "Odejmujemy ciągi zaczynające się od $0$: $\\binom{6}{3} \\cdot \\binom{3}{2} \\cdot 8 = 480$.",
        "Liczb siedmiocyfrowych jest $13\\,440 - 480 = 12\\,960$.",
      ],
      { answerLabel: "n =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Podstawą ostrosłupa czworokątnego $ABCDS$ jest trapez $ABCD$ ($AB \\parallel CD$). Ramiona tego trapezu mają długości $|AD| = 10$ i $|BC| = 16$, a miara kąta $ABC$ jest równa $30^\\circ$. Każda ściana boczna tego ostrosłupa tworzy z płaszczyzną podstawy kąt $\\alpha$, taki, że $\\operatorname{tg}\\alpha = \\frac{9}{2}$. Oblicz objętość tego ostrosłupa.",
      ["624"],
      [
        "Wszystkie ściany boczne są tak samo nachylone, więc spodek wysokości to środek okręgu wpisanego w podstawę – w trapez można wpisać okrąg.",
        "Wysokość trapezu: $h = |BC|\\sin 30^\\circ = 8$, promień okręgu wpisanego $r = \\frac{h}{2} = 4$.",
        "Warunek wpisania okręgu: $|AB| + |CD| = |AD| + |BC| = 26$.",
        "Pole podstawy: $P = \\frac{26 \\cdot 8}{2} = 104$.",
        "Wysokość ostrosłupa: $H = r\\operatorname{tg}\\alpha = 4 \\cdot \\frac{9}{2} = 18$.",
        "$V = \\frac{1}{3} \\cdot 104 \\cdot 18 = 624$.",
      ],
      { answerLabel: "V =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Należy zaprojektować wymiary prostokątnego ekranu smartfona, tak aby odległości tego ekranu od krótszych brzegów smartfona były równe $0{,}5$ cm każda, a odległości tego ekranu od dłuższych brzegów smartfona były równe $0{,}3$ cm każda (zobacz rysunek – ekran zaznaczono kolorem szarym). Sam ekran ma mieć powierzchnię $60\\ \\text{cm}^2$. Wyznacz takie wymiary ekranu smartfona, przy których powierzchnia ekranu wraz z obramowaniem jest najmniejsza.\n\n(W aplikacji wpisz szerokość i wysokość ekranu w centymetrach, oddzielone średnikiem.)",
      ["6; 10"],
      [
        "Ekran: szerokość $x$, wysokość $y$, $xy = 60$, więc $y = \\frac{60}{x}$.",
        "Powierzchnia z obramowaniem: $P = (x + 0{,}6)(y + 1)$.",
        "$P(x) = (x + 0{,}6)\\left(\\frac{60}{x} + 1\\right) = x + \\frac{36}{x} + 60{,}6$.",
        "Dziedzina: $x > 0$.",
        "$P'(x) = 1 - \\frac{36}{x^2}$.",
        "$P'(x) = 0$ dla $x = 6$; $P' < 0$ na $(0, 6)$, $P' > 0$ na $(6, +\\infty)$ – w $x = 6$ jest minimum.",
        "Wymiary ekranu: $6$ cm $\\times$ $10$ cm.",
      ],
      { answerLabel: "x;\\ y =", figure: F15 },
    ),
  ],
];

export const CKE_2020_CZERWIEC_R: ExamSheet = {
  id: "cke-2020-czerwiec-r",
  kind: "cke",
  year: 2020,
  session: "czerwiec",
  title: "Matura czerwiec 2020",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2020/formula_od_2015/matematyka/MMA-R1_1P-202.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2020/formula_od_2015/Zasady_oceniania/MMA-PR-202_zasady.pdf",
  },
};

export const TOPICS_2020_CZERWIEC_R: Record<string, string> = {
  "1": "rz-wielomiany", "2": "rz-granice", "3": "rz-prawdopodobienstwo", "4": "rz-kombinatoryka", "5": "rz-planimetria",
  "6": "rz-parametr", "7": "rz-planimetria", "8": "wzory-skroconego-mnozenia", "9": "rz-trygonometria", "10": "ciagi",
  "11": "rz-parametr", "12": "rz-geometria-analityczna", "13": "rz-kombinatoryka", "14": "rz-stereometria", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2020_CZERWIEC_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Reszta z dzielenia przez $x - a$ to $W(a)$.", "Policz $W(1)$ i $W(-1)$ – potęgi $-1$: nieparzysta daje $-1$, parzysta $1$."]),
  [id("2")]: h(["Licznik i mianownik mają ten sam stopień.", "Porównaj współczynniki przy $n^2$."]),
  [id("3")]: h(["Prawdopodobieństwo całkowite: dwie gałęzie drzewka.", "$P = P(1) \\cdot P(B|1) + P(\\text{nie } 1) \\cdot P(B|\\text{nie } 1)$."]),
  [id("4")]: h(["Dwumian Newtona: wyraz z $x^2y^2$ to $\\binom{4}{2}(x\\sqrt{2})^2(y\\sqrt{3})^2$.", "$(\\sqrt{2})^2 = 2$, $(\\sqrt{3})^2 = 3$."]),
  [id("5")]: h(["Najmniejszy kąt leży naprzeciw najkrótszego boku.", "Twierdzenie cosinusów – boki wyraź przez $|AC| = a$."]),
  [id("6")]: h(["Oznacz prawą stronę przez $k$; $|x - 5| = k$ ma dwa rozwiązania dla $k > 0$.", "Mniejsze z nich, $5 - k$, musi być dodatnie."]),
  [id("9")]: h(["Zapisz wszystko za pomocą $\\sin x$.", "Dostaniesz równanie kwadratowe z $t = \\sin x$, $t \\in \\langle -1, 1\\rangle$."]),
  [id("10")]: h(["Wyraź $a_1$, $a_2$, $a_3$ przez pierwszy wyraz i różnicę ciągu arytmetycznego.", "Warunek ciągu geometrycznego: $a_2^2 = a_1 a_3$."]),
  [id("11")]: h(["Policz $\\Delta$ – wyjdzie pełny kwadrat.", "$2x_1^2 + 5x_1x_2 + 2x_2^2 = 2(x_1 + x_2)^2 + x_1x_2$."]),
  [id("12")]: h(["Środek cięciwy to rzut środka okręgu na prostą.", "W jednokładności o skali $k$ promień mnoży się przez $|k|$."]),
  [id("13")]: h(["Rozmieść jedynki i dwójki, a na pozostałych miejscach – dowolne inne cyfry.", "Odejmij ciągi zaczynające się od zera."]),
  [id("14")]: h(["Równe kąty nachylenia ścian bocznych – w podstawę można wpisać okrąg, a spodek wysokości to jego środek.", "Wysokość trapezu policz z kąta $30^\\circ$, a sumę podstaw – z warunku wpisania okręgu."]),
  [id("15")]: h(["Zapisz powierzchnię smartfona jako funkcję szerokości ekranu $x$.", "Minimum znajdź pochodną dla $x > 0$."]),
};
