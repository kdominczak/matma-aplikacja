import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2017 (formuła 2015, 50 pkt, 180 min) – arkusz MMA-R1_1P-172.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2017) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 6, 10, 13, 14 do sprawdzenia wpisuje
// się liczby po średniku; zad. 15 – wynik zależy od P, więc ocena krokami (`format: "symbolic"`); rysunek do zad. 3
// odtworzony z danych.

const LABEL = "Matura CKE · maj 2017 · rozszerzenie";
const id = (n: string) => `cke-2017-maj-r-${n}`;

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
const onCircle = (deg: number, r: number, c: Point): Point => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];

// 3: D = (0, 0), C = (0, 1) – okrąg o środku C i promieniu |CD| = 1 styczny do AB; |AD| = 1, |BC| = 2
const C3: Point = [0, 1];
const [A3, B3, D3]: Point[] = [
  [-1, 0],
  [Math.sqrt(3), 0],
  [0, 0],
];
const K3 = onCircle(225, 1, C3);
const L3 = onCircle(-30, 1, C3);
const M3 = onCircle(105, 1, C3);
const F3: Plot = {
  axes: false,
  x: [-1.4, 2.1],
  y: [-0.35, 2.3],
  lines: [Array.from({ length: 73 }, (_, i) => onCircle(i * 5, 1, C3)), [A3, B3, C3, A3], [C3, D3], [K3, M3, L3]],
  dots: [{ at: C3 }],
  labels: [
    label([-1.08, -0.2], "A", "end"),
    label([1.85, -0.2], "B", "start"),
    label([0.05, 1.12], "C", "start"),
    label([0, -0.25], "D"),
    label([-0.82, 0.35], "K", "end"),
    label([0.98, 0.55], "L", "start"),
    label([-0.26, 2.12], "M"),
    label([-0.2, 1.75], "α"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  ["1", closed("1", "Liczba $\\left(\\sqrt{2 - \\sqrt{3}} - \\sqrt{2 + \\sqrt{3}}\\right)^2$ jest równa", ["$2$", "$4$", "$\\sqrt{3}$", "$2\\sqrt{3}$"], "A", "$(2 - \\sqrt{3}) + (2 + \\sqrt{3}) - 2\\sqrt{(2 - \\sqrt{3})(2 + \\sqrt{3})} = 4 - 2\\sqrt{1} = 2$.")],
  [
    "2",
    closed(
      "2",
      "Nieskończony ciąg liczbowy jest określony wzorem $a_n = \\frac{(n^2 - 10n)(2 - 3n)}{2n^3 + n^2 + 3}$ dla $n \\ge 1$. Wtedy",
      ["$\\lim\\limits_{n \\to \\infty} a_n = \\frac{1}{2}$", "$\\lim\\limits_{n \\to \\infty} a_n = 0$", "$\\lim\\limits_{n \\to \\infty} a_n = -\\infty$", "$\\lim\\limits_{n \\to \\infty} a_n = -\\frac{3}{2}$"],
      "D",
      "Licznik i mianownik są stopnia $3$; najwyższe potęgi: $-3n^3$ i $2n^3$, więc granica to $-\\frac{3}{2}$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Odcinek $CD$ jest wysokością trójkąta $ABC$, w którym $|AD| = |CD| = \\frac{1}{2}|BC|$ (zobacz rysunek). Okrąg o środku $C$ i promieniu $CD$ jest styczny do prostej $AB$. Okrąg ten przecina boki $AC$ i $BC$ trójkąta odpowiednio w punktach $K$ i $L$.\n\nZaznaczony na rysunku kąt $\\alpha$ wpisany w okrąg jest równy",
      ["$37{,}5^\\circ$", "$45^\\circ$", "$52{,}5^\\circ$", "$60^\\circ$"],
      "C",
      "$|\\angle ACD| = 45^\\circ$ (trójkąt prostokątny równoramienny), $|\\angle DCB| = 60^\\circ$ (bo $|CD| = \\frac{1}{2}|BC|$), więc kąt środkowy $KCL$ ma $105^\\circ$, a wpisany $\\alpha = 52{,}5^\\circ$.",
      F3,
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Dane są punkt $B = (-4, 7)$ i wektor $\\vec{u} = [-3, 5]$. Punkt $A$, taki, że $\\overrightarrow{AB} = -3\\vec{u}$, ma współrzędne",
      ["$A = (5, -8)$", "$A = (-13, 22)$", "$A = (9, -15)$", "$A = (12, 24)$"],
      "B",
      "$\\overrightarrow{AB} = [9, -15]$, więc $A = B - [9, -15] = (-13, 22)$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Reszta z dzielenia wielomianu $W(x) = x^3 - 2x^2 + ax + \\frac{3}{4}$ przez dwumian $x - 2$ jest równa $1$. Oblicz wartość współczynnika $a$.\n\nWpisz kolejno trzy pierwsze cyfry po przecinku rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["125", "1/8"],
      ["Z twierdzenia o reszcie: $W(2) = 8 - 8 + 2a + \\frac{3}{4} = 1$.", "$a = \\frac{1}{8} = 0{,}125$ – cyfry $1$, $2$, $5$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Funkcja $f$ jest określona wzorem $f(x) = \\frac{x - 1}{x^2 + 1}$ dla każdej liczby rzeczywistej $x$. Wyznacz równanie stycznej do wykresu tej funkcji w punkcie $P = (1, 0)$.\n\n(W aplikacji wpisz współczynniki $a$ i $b$ stycznej $y = ax + b$, oddzielone średnikiem.)",
      ["1/2; -1/2"],
      [
        "$f'(x) = \\frac{(x^2 + 1) - (x - 1) \\cdot 2x}{(x^2 + 1)^2} = \\frac{-x^2 + 2x + 1}{(x^2 + 1)^2}$.",
        "$f'(1) = \\frac{2}{4} = \\frac{1}{2}$.",
        "Styczna: $y = \\frac{1}{2}(x - 1)$, czyli $y = \\frac{1}{2}x - \\frac{1}{2}$.",
      ],
      { answerLabel: "a;\\ b =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Udowodnij, że dla dowolnych różnych liczb rzeczywistych $x$, $y$ prawdziwa jest nierówność\n\n$$x^2 y^2 + 2x^2 + 2y^2 - 8xy + 4 > 0$$",
      [],
      [
        "Rozbijamy $-8xy = -4xy - 4xy$ i grupujemy: $(x^2y^2 - 4xy + 4) + 2(x^2 - 2xy + y^2)$.",
        "To $(xy - 2)^2 + 2(x - y)^2$.",
        "$(xy - 2)^2 \\ge 0$, a $2(x - y)^2 > 0$, bo $x \\ne y$ – suma jest dodatnia, co kończy dowód.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "W trójkącie ostrokątnym $ABC$ bok $AB$ ma długość $c$, długość boku $BC$ jest równa $a$ oraz $|\\angle ABC| = \\beta$. Dwusieczna kąta $ABC$ przecina bok $AC$ trójkąta w punkcie $E$.\n\nWykaż, że długość odcinka $BE$ jest równa $\\frac{2ac \\cdot \\cos\\frac{\\beta}{2}}{a + c}$.",
      [],
      [
        "Pole trójkąta $ABC$ to suma pól trójkątów $ABE$ i $EBC$: $\\frac{1}{2}ac\\sin\\beta = \\frac{1}{2}c \\cdot |BE|\\sin\\frac{\\beta}{2} + \\frac{1}{2}a \\cdot |BE|\\sin\\frac{\\beta}{2}$.",
        "$\\sin\\beta = 2\\sin\\frac{\\beta}{2}\\cos\\frac{\\beta}{2}$, więc $2ac\\sin\\frac{\\beta}{2}\\cos\\frac{\\beta}{2} = |BE|(a + c)\\sin\\frac{\\beta}{2}$.",
        "Dzielimy przez $\\sin\\frac{\\beta}{2} > 0$: $|BE| = \\frac{2ac\\cos\\frac{\\beta}{2}}{a + c}$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "W czworościanie, którego wszystkie krawędzie mają taką samą długość $6$, umieszczono kulę tak, że ma ona dokładnie jeden punkt wspólny z każdą ścianą czworościanu. Płaszczyzna $\\pi$, równoległa do podstawy tego czworościanu, dzieli go na dwie bryły: ostrosłup o objętości równej $\\frac{8}{27}$ objętości dzielonego czworościanu i ostrosłup ścięty. Oblicz odległość środka $S$ kuli od płaszczyzny $\\pi$, tj. długość najkrótszego spośród odcinków $SP$, gdzie $P$ jest punktem płaszczyzny $\\pi$.",
      ["√6/6"],
      [
        "Wysokość czworościanu: $H = \\frac{6\\sqrt{6}}{3} = 2\\sqrt{6}$; środek kuli wpisanej leży na wysokości w odległości $r = \\frac{H}{4} = \\frac{\\sqrt{6}}{2}$ od podstawy.",
        "Odcięty ostrosłup jest podobny do czworościanu w skali $k$, gdzie $k^3 = \\frac{8}{27}$, więc $k = \\frac{2}{3}$.",
        "Płaszczyzna $\\pi$ leży w odległości $\\frac{2}{3}H = \\frac{4\\sqrt{6}}{3}$ od wierzchołka, czyli $\\frac{2\\sqrt{6}}{3}$ od podstawy.",
        "Odległość $S$ od $\\pi$: $\\frac{2\\sqrt{6}}{3} - \\frac{\\sqrt{6}}{2} = \\frac{\\sqrt{6}}{6}$.",
      ],
      { answerLabel: "d =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Rozwiąż równanie $\\cos 2x + 3\\cos x = -2$ w przedziale $\\langle 0, 2\\pi\\rangle$.\n\n(W aplikacji wpisz rozwiązania oddzielone średnikiem.)",
      ["2π/3; π; 4π/3"],
      [
        "$\\cos 2x = 2\\cos^2 x - 1$, więc $2\\cos^2 x + 3\\cos x + 1 = 0$.",
        "Podstawienie $t = \\cos x$: $2t^2 + 3t + 1 = 0$, czyli $t = -\\frac{1}{2}$ lub $t = -1$.",
        "$\\cos x = -1$ w przedziale: $x = \\pi$.",
        "$\\cos x = -\\frac{1}{2}$ w przedziale: $x = \\frac{2\\pi}{3}$ lub $x = \\frac{4\\pi}{3}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "W pudełku znajduje się $8$ piłeczek oznaczonych kolejnymi liczbami naturalnymi od $1$ do $8$. Losujemy jedną piłeczkę, zapisujemy liczbę na niej występującą, a następnie zwracamy piłeczkę do urny. Tę procedurę wykonujemy jeszcze dwa razy i tym samym otrzymujemy zapisane trzy liczby. Oblicz prawdopodobieństwo wylosowania takich piłeczek, że iloczyn trzech zapisanych liczb jest podzielny przez $4$. Wynik podaj w postaci ułamka zwykłego.",
      ["11/16"],
      [
        "$|\\Omega| = 8^3 = 512$.",
        "Zdarzenie przeciwne – iloczyn niepodzielny przez $4$: wszystkie liczby nieparzyste ($4^3 = 64$ wyników) albo dokładnie jedna z liczb $2$, $6$, a pozostałe nieparzyste ($3 \\cdot 2 \\cdot 4^2 = 96$).",
        "$|A'| = 160$, więc $|A| = 512 - 160 = 352$.",
        "$P(A) = \\frac{352}{512} = \\frac{11}{16}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Wyznacz wszystkie wartości parametru $m$, dla których równanie\n\n$$4x^2 - 6mx + (2m + 3)(m - 3) = 0$$\n\nma dwa różne rozwiązania rzeczywiste $x_1$ i $x_2$, przy czym $x_1 < x_2$, spełniające warunek\n\n$$(4x_1 - 4x_2 - 1)(4x_1 - 4x_2 + 1) < 0$$",
      ["(-13/2, -6) ∪ (-6, -11/2)"],
      [
        "$\\Delta = 36m^2 - 16(2m + 3)(m - 3) = 4m^2 + 48m + 144 = 4(m + 6)^2$.",
        "Dwa różne rozwiązania: $\\Delta > 0 \\iff m \\ne -6$.",
        "Warunek: $16(x_1 - x_2)^2 - 1 < 0$, czyli $(x_1 - x_2)^2 < \\frac{1}{16}$.",
        "$(x_1 - x_2)^2 = \\frac{\\Delta}{16} = \\frac{(m + 6)^2}{4}$, więc $(m + 6)^2 < \\frac{1}{4}$, czyli $m \\in \\left(-\\frac{13}{2}, -\\frac{11}{2}\\right)$.",
        "Po uwzględnieniu $m \\ne -6$: $m \\in \\left(-\\frac{13}{2}, -6\\right) \\cup \\left(-6, -\\frac{11}{2}\\right)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Wyznacz równanie okręgu przechodzącego przez punkty $A = (-5, 3)$ i $B = (0, 6)$, którego środek leży na prostej o równaniu $x - 3y + 1 = 0$.\n\n(W aplikacji wpisz współrzędne środka i $r^2$, oddzielone średnikiem.)",
      ["0; 1/3; 289/9"],
      [
        "Środek leży na prostej: $S = (3t - 1, t)$.",
        "$|SA| = |SB|$: $(3t + 4)^2 + (t - 3)^2 = (3t - 1)^2 + (t - 6)^2$.",
        "$36t = 12$, czyli $t = \\frac{1}{3}$ i $S = \\left(0, \\frac{1}{3}\\right)$.",
        "$r^2 = |SB|^2 = \\left(6 - \\frac{1}{3}\\right)^2 = \\frac{289}{9}$.",
        "Równanie: $x^2 + \\left(y - \\frac{1}{3}\\right)^2 = \\frac{289}{9}$.",
      ],
      { answerLabel: "x_S;\\ y_S;\\ r^2 =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Liczby $a$, $b$, $c$ są – odpowiednio – pierwszym, drugim i trzecim wyrazem ciągu arytmetycznego. Suma tych liczb jest równa $27$. Ciąg $(a - 2, b, 2c + 1)$ jest geometryczny. Wyznacz liczby $a$, $b$, $c$.\n\n(W aplikacji wpisz wszystkie możliwe wartości $a$, oddzielone średnikiem.)",
      ["5; 31/2"],
      [
        "Z ciągu arytmetycznego: $3b = 27$, więc $b = 9$; $a = 9 - r$, $c = 9 + r$.",
        "Z ciągu geometrycznego: $81 = (a - 2)(2c + 1) = (7 - r)(19 + 2r)$.",
        "$2r^2 + 5r - 52 = 0$.",
        "$r = 4$ lub $r = -\\frac{13}{2}$.",
        "Dla $r = 4$: $a = 5$, $b = 9$, $c = 13$.",
        "Dla $r = -\\frac{13}{2}$: $a = \\frac{31}{2}$, $b = 9$, $c = \\frac{5}{2}$.",
      ],
      { answerLabel: "a =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozpatrujemy wszystkie walce o danym polu powierzchni całkowitej $P$. Oblicz wysokość i promień podstawy tego walca, którego objętość jest największa. Oblicz tę największą objętość.",
      [],
      [
        "$P = 2\\pi r^2 + 2\\pi r h$, więc $h = \\frac{P - 2\\pi r^2}{2\\pi r}$.",
        "$V(r) = \\pi r^2 h = \\frac{Pr - 2\\pi r^3}{2} = \\frac{P}{2}r - \\pi r^3$.",
        "Dziedzina: $r \\in \\left(0, \\sqrt{\\frac{P}{2\\pi}}\\right)$.",
        "$V'(r) = \\frac{P}{2} - 3\\pi r^2$.",
        "$V'(r) = 0$ dla $r = \\sqrt{\\frac{P}{6\\pi}}$; $V' > 0$ na lewo, $V' < 0$ na prawo – maksimum.",
        "Wtedy $h = \\frac{P - 2\\pi r^2}{2\\pi r} = \\frac{\\frac{2P}{3}}{2\\pi r} = 2r = 2\\sqrt{\\frac{P}{6\\pi}}$.",
        "$V_{\\max} = 2\\pi r^3 = \\frac{P}{3}\\sqrt{\\frac{P}{6\\pi}}$.",
      ],
      { format: "symbolic" },
    ),
  ],
];

export const CKE_2017_MAJ_R: ExamSheet = {
  id: "cke-2017-maj-r",
  kind: "cke",
  year: 2017,
  session: "maj",
  title: "Matura maj 2017",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/matematyka/MMA-R1_1P-172.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2017/formula_od_2015/zasady_oceniania/MMA-R1-N.pdf",
  },
};

export const TOPICS_2017_MAJ_R: Record<string, string> = {
  "1": "wzory-skroconego-mnozenia", "2": "rz-granice", "3": "okrag-i-kolo", "4": "rz-geometria-analityczna", "5": "rz-wielomiany",
  "6": "rz-pochodna", "7": "wzory-skroconego-mnozenia", "8": "rz-planimetria", "9": "rz-stereometria", "10": "rz-trygonometria",
  "11": "rz-prawdopodobienstwo", "12": "rz-parametr", "13": "rownanie-okregu", "14": "ciagi", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2017_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Rozwiń kwadrat różnicy.", "$(2 - \\sqrt{3})(2 + \\sqrt{3}) = 1$."]),
  [id("2")]: h(["Licznik po wymnożeniu jest stopnia $3$ – jak mianownik.", "Granica to iloraz współczynników przy $n^3$."]),
  [id("3")]: h(["Policz kąty $ACD$ i $DCB$ z trójkątów prostokątnych $ADC$ i $DBC$.", "Kąt wpisany $\\alpha$ jest połową kąta środkowego $KCL$."]),
  [id("4")]: h(["$\\overrightarrow{AB} = B - A$.", "Najpierw policz $-3\\vec{u}$."]),
  [id("5")]: h(["Reszta z dzielenia przez $x - 2$ to $W(2)$.", "Rozwiąż równanie liniowe z $a$."]),
  [id("6")]: h(["Pochodna ilorazu: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}$.", "Styczna: $y = f'(1)(x - 1) + f(1)$."]),
  [id("9")]: h(["Środek kuli wpisanej w czworościan foremny leży na wysokości, w $\\frac{1}{4}$ jej długości od podstawy.", "Stosunek objętości brył podobnych to sześcian skali."]),
  [id("10")]: h(["$\\cos 2x = 2\\cos^2 x - 1$ – dostaniesz równanie kwadratowe z $\\cos x$.", "Odczytaj rozwiązania w przedziale $\\langle 0, 2\\pi\\rangle$."]),
  [id("11")]: h(["Policz zdarzenie przeciwne: kiedy iloczyn NIE dzieli się przez $4$?", "Liczby $2$ i $6$ dają tylko jeden czynnik $2$, a $4$ i $8$ – co najmniej dwa."]),
  [id("12")]: h(["Policz $\\Delta$ – wyjdzie pełny kwadrat.", "$(x_1 - x_2)^2 = \\frac{\\Delta}{a^2}$."]),
  [id("13")]: h(["Środek leży na prostej – zapisz go z jednym parametrem.", "Środek jest równo odległy od $A$ i $B$."]),
  [id("14")]: h(["Suma trzech wyrazów ciągu arytmetycznego to $3b$.", "Warunek ciągu geometrycznego: $b^2 = (a - 2)(2c + 1)$."]),
};
