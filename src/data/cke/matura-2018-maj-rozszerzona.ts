import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2018 (formuła 2015, 50 pkt, 180 min) – arkusz MMA-R1_1P-182.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2018) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – trzy cyfry albo sam wynik; w zad. 6, 11, 14 do sprawdzenia wpisuje się
// liczby po średniku; w zad. 12 – zbiór wartości m; w zad. 15 – tangens z części c); rysunek do zad. 7 odtworzony
// z treści, bez rysunku bryły w zad. 10 (wzór i dane są w treści).

const LABEL = "Matura CKE · maj 2018 · rozszerzenie";
const id = (n: string) => `cke-2018-maj-r-${n}`;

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

// 7: trójkąt ABC, K na AB (dwusieczna kąta C), L = sym. K względem d_A, M = sym. L względem d_C, N = sym. M względem d_B
const [A7, B7, C7, K7, L7, M7, N7]: Point[] = [
  [0, 0],
  [5.96, 0],
  [4.74, 5.54],
  [3.34, 0],
  [2.14, 2.54],
  [5.6, 1.74],
  [4.2, 0],
];
const F7: Plot = {
  axes: false,
  x: [-0.7, 6.8],
  y: [-0.8, 6.1],
  lines: [[A7, B7, C7, A7], [K7, L7, M7, N7]],
  labels: [
    label([-0.25, -0.4], "A", "end"),
    label([6.2, -0.4], "B", "start"),
    label([4.74, 5.85], "C"),
    label([3.34, -0.55], "K"),
    label([1.9, 2.75], "L", "end"),
    label([5.85, 1.85], "M", "start"),
    label([4.2, -0.55], "N"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Dane są liczby: $a = \\frac{\\sqrt[4]{8}}{2}$, $b = \\frac{1}{2\\sqrt[4]{8}}$, $c = \\sqrt[4]{8}$, $d = \\frac{2}{\\sqrt[4]{8}}$ oraz $k = 2^{-\\frac{1}{4}}$. Prawdziwa jest równość",
      ["$k = a$", "$k = b$", "$k = c$", "$k = d$"],
      "A",
      "$\\sqrt[4]{8} = 2^{\\frac{3}{4}}$, więc $a = 2^{\\frac{3}{4} - 1} = 2^{-\\frac{1}{4}} = k$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Równanie $\\big||x| - 2\\big| = |x| + 2$",
      ["nie ma rozwiązań.", "ma dokładnie jedno rozwiązanie.", "ma dokładnie dwa rozwiązania.", "ma dokładnie cztery rozwiązania."],
      "B",
      "Dla $t = |x| \\ge 0$: $|t - 2| = t + 2$ zachodzi tylko dla $t = 0$, czyli $x = 0$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Wartość wyrażenia $2\\log_5 10 - \\frac{1}{\\log_{20} 5}$ jest równa",
      ["$-1$", "$0$", "$1$", "$2$"],
      "C",
      "$\\frac{1}{\\log_{20} 5} = \\log_5 20$, więc $\\log_5 100 - \\log_5 20 = \\log_5 5 = 1$.",
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Granica $\\lim\\limits_{x \\to 3^-} \\frac{-x + 2}{x^2 - 5x + 6}$ jest równa",
      ["$-\\infty$", "$-1$", "$0$", "$+\\infty$"],
      "D",
      "$\\frac{-(x - 2)}{(x - 2)(x - 3)} = \\frac{-1}{x - 3}$; dla $x \\to 3^-$ mianownik dąży do $0$ przez wartości ujemne, więc granica to $+\\infty$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Punkt $A = (-5, 3)$ jest środkiem symetrii wykresu funkcji homograficznej określonej wzorem $f(x) = \\frac{ax + 7}{x + d}$, gdy $x \\ne -d$. Oblicz iloraz $\\frac{d}{a}$.\n\nWpisz kolejno cyfrę jedności i pierwsze dwie cyfry po przecinku nieskończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["166", "5/3"],
      ["Środek symetrii to $(-d, a)$, więc $d = 5$ i $a = 3$.", "$\\frac{d}{a} = \\frac{5}{3} = 1{,}666\\ldots$ – cyfry $1$, $6$, $6$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Styczna do paraboli o równaniu $y = \\sqrt{3}x^2 - 1$ w punkcie $P = (x_0, y_0)$ jest nachylona do osi $Ox$ pod kątem $30^\\circ$. Oblicz współrzędne punktu $P$.\n\n(W aplikacji wpisz $x_0$ i $y_0$, oddzielone średnikiem.)",
      ["1/6; √3/36 - 1"],
      [
        "Współczynnik kierunkowy stycznej: $\\operatorname{tg} 30^\\circ = \\frac{\\sqrt{3}}{3}$.",
        "$f'(x) = 2\\sqrt{3}x$, więc $2\\sqrt{3}x_0 = \\frac{\\sqrt{3}}{3}$ i $x_0 = \\frac{1}{6}$.",
        "$y_0 = \\sqrt{3} \\cdot \\frac{1}{36} - 1 = \\frac{\\sqrt{3}}{36} - 1$, czyli $P = \\left(\\frac{1}{6}, \\frac{\\sqrt{3}}{36} - 1\\right)$.",
      ],
      { answerLabel: "x_0;\\ y_0 =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Trójkąt $ABC$ jest ostrokątny oraz $|AC| > |BC|$. Dwusieczna $d_C$ kąta $ACB$ przecina bok $AB$ w punkcie $K$. Punkt $L$ jest obrazem punktu $K$ w symetrii osiowej względem dwusiecznej $d_A$ kąta $BAC$, punkt $M$ jest obrazem punktu $L$ w symetrii osiowej względem dwusiecznej $d_C$ kąta $ACB$, a punkt $N$ jest obrazem punktu $M$ w symetrii osiowej względem dwusiecznej $d_B$ kąta $ABC$ (zobacz rysunek).\n\nUdowodnij, że na czworokącie $KNML$ można opisać okrąg.",
      [],
      [
        "Symetria względem dwusiecznej zachowuje odległość od wierzchołka kąta: $|AK| = |AL|$, $|CL| = |CM|$, $|BM| = |BN|$ – trójkąty $AKL$, $CLM$, $BMN$ są równoramienne.",
        "Niech $\\alpha$, $\\beta$, $\\gamma$ – kąty trójkąta. Wtedy $|\\angle AKL| = 90^\\circ - \\frac{\\alpha}{2}$, czyli $|\\angle LKN| = 90^\\circ + \\frac{\\alpha}{2}$, oraz $|\\angle LMN| = 180^\\circ - \\left(90^\\circ - \\frac{\\gamma}{2}\\right) - \\left(90^\\circ - \\frac{\\beta}{2}\\right) = \\frac{\\beta + \\gamma}{2}$.",
        "$|\\angle LKN| + |\\angle LMN| = 90^\\circ + \\frac{\\alpha + \\beta + \\gamma}{2} = 180^\\circ$ – suma przeciwległych kątów czworokąta to $180^\\circ$, więc można na nim opisać okrąg.",
      ],
      { format: "proof", figure: F7 },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Udowodnij, że dla każdej liczby całkowitej $k$ i dla każdej liczby całkowitej $m$ liczba $k^3 m - km^3$ jest podzielna przez $6$.",
      [],
      [
        "$k^3 m - km^3 = km(k - m)(k + m)$.",
        "Podzielność przez $2$: jeśli $k$ lub $m$ jest parzysta – jasne; jeśli obie nieparzyste, to $k - m$ jest parzyste.",
        "Podzielność przez $3$: jeśli $3 \\mid k$ lub $3 \\mid m$ – jasne; w przeciwnym razie $k$ i $m$ dają reszty $1$ lub $2$ z dzielenia przez $3$ – równe reszty dają $3 \\mid k - m$, różne $3 \\mid k + m$. Liczba jest podzielna przez $2$ i $3$, więc przez $6$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Z liczb ośmioelementowego zbioru $Z = \\{1, 2, 3, 4, 5, 6, 7, 9\\}$ tworzymy ośmiowyrazowy ciąg, którego wyrazy się nie powtarzają. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że żadne dwie liczby parzyste nie są sąsiednimi wyrazami utworzonego ciągu. Wynik przedstaw w postaci ułamka zwykłego nieskracalnego.",
      ["5/14"],
      [
        "$|\\Omega| = 8!$.",
        "Liczby nieparzyste ($1, 3, 5, 7, 9$) ustawiamy na $5!$ sposobów – tworzą $6$ „przegródek” na liczby parzyste.",
        "Liczby $2, 4, 6$ wstawiamy do trzech różnych przegródek: $\\binom{6}{3} \\cdot 3! = 120$ sposobów, więc $|A| = 5! \\cdot 120 = 14\\,400$.",
        "$P(A) = \\frac{14\\,400}{40\\,320} = \\frac{5}{14}$.",
      ],
      { answerLabel: "P(A) =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Objętość stożka ściętego można obliczyć ze wzoru $V = \\frac{1}{3}\\pi H \\left(r^2 + rR + R^2\\right)$, gdzie $r$ i $R$ są promieniami podstaw ($r < R$), a $H$ jest wysokością bryły. Dany jest stożek ścięty, którego wysokość jest równa $10$, objętość $840\\pi$, a $r = 6$. Oblicz cosinus kąta nachylenia przekątnej przekroju osiowego tej bryły do jednej z jej podstaw.",
      ["9/√106"],
      [
        "$\\frac{1}{3}\\pi \\cdot 10 \\cdot \\left(36 + 6R + R^2\\right) = 840\\pi$, czyli $R^2 + 6R - 216 = 0$.",
        "$R = 12$ (rozwiązanie ujemne odrzucamy).",
        "Przekrój osiowy to trapez równoramienny o podstawach $24$ i $12$ i wysokości $10$; rzut przekątnej na dłuższą podstawę ma długość $R + r = 18$, a przekątna – $\\sqrt{18^2 + 10^2} = 2\\sqrt{106}$.",
        "$\\cos\\alpha = \\frac{18}{2\\sqrt{106}} = \\frac{9}{\\sqrt{106}} = \\frac{9\\sqrt{106}}{106}$.",
      ],
      { answerLabel: "\\cos\\alpha =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Rozwiąż równanie $\\sin 6x + \\cos 3x = 2\\sin 3x + 1$ w przedziale $\\langle 0, \\pi\\rangle$.\n\n(W aplikacji wpisz rozwiązania oddzielone średnikiem.)",
      ["0; 7π/18; 11π/18; 2π/3"],
      [
        "$\\sin 6x = 2\\sin 3x\\cos 3x$, więc $2\\sin 3x\\cos 3x + \\cos 3x - 2\\sin 3x - 1 = 0$.",
        "$(2\\sin 3x + 1)(\\cos 3x - 1) = 0$, czyli $\\sin 3x = -\\frac{1}{2}$ lub $\\cos 3x = 1$.",
        "$\\cos 3x = 1 \\iff x = \\frac{2k\\pi}{3}$; w przedziale: $0$ i $\\frac{2\\pi}{3}$.",
        "$\\sin 3x = -\\frac{1}{2} \\iff 3x = \\frac{7\\pi}{6} + 2k\\pi$ lub $3x = \\frac{11\\pi}{6} + 2k\\pi$; w przedziale: $\\frac{7\\pi}{18}$ i $\\frac{11\\pi}{18}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Wyznacz wszystkie wartości parametru $m$, dla których równanie $x^2 + (m + 1)x - m^2 + 1 = 0$ ma dwa rozwiązania rzeczywiste $x_1$ i $x_2$ ($x_1 \\ne x_2$), spełniające warunek $x_1^3 + x_2^3 > -7x_1 x_2$.",
      ["(-∞, -3) ∪ (3/5, 3/4)"],
      [
        "$\\Delta = (m + 1)^2 + 4(m^2 - 1) = 5m^2 + 2m - 3 > 0$, czyli $m \\in (-\\infty, -1) \\cup \\left(\\frac{3}{5}, +\\infty\\right)$.",
        "$x_1^3 + x_2^3 = (x_1 + x_2)^3 - 3x_1x_2(x_1 + x_2)$, a ze wzorów Viète'a $x_1 + x_2 = -(m + 1)$, $x_1x_2 = 1 - m^2$.",
        "Nierówność z parametrem: $-(m + 1)^3 + 3(1 - m^2)(m + 1) > -7(1 - m^2)$.",
        "Po przekształceniu (z $u = m + 1$): $u(4u^2 + u - 14) < 0$, czyli $(m + 1)(m + 3)(4m - 3) < 0$ – pierwiastki $m = -3$, $m = -1$, $m = \\frac{3}{4}$.",
        "Rozwiązanie nierówności: $m \\in (-\\infty, -3) \\cup \\left(-1, \\frac{3}{4}\\right)$.",
        "Część wspólna z warunkiem $\\Delta > 0$: $m \\in (-\\infty, -3) \\cup \\left(\\frac{3}{5}, \\frac{3}{4}\\right)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Wyrazy ciągu geometrycznego $(a_n)$, określonego dla $n \\ge 1$, spełniają układ równań\n\n$$\\begin{cases} a_3 + a_6 = -84 \\\\ a_4 + a_7 = 168 \\end{cases}$$\n\nWyznacz liczbę $n$ początkowych wyrazów tego ciągu, których suma $S_n$ jest równa $32\\,769$.",
      ["15"],
      [
        "$a_4 + a_7 = q(a_3 + a_6)$, więc $q = \\frac{168}{-84} = -2$.",
        "$a_1 q^2(1 + q^3) = -84$: $a_1 \\cdot 4 \\cdot (-7) = -84$, więc $a_1 = 3$.",
        "$S_n = 3 \\cdot \\frac{1 - (-2)^n}{1 - (-2)} = 1 - (-2)^n = 32\\,769$, czyli $(-2)^n = -32\\,768 = (-2)^{15}$.",
        "$n = 15$.",
      ],
      { answerLabel: "n =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Punkt $A = (7, -1)$ jest wierzchołkiem trójkąta równoramiennego $ABC$, w którym $|AC| = |BC|$. Obie współrzędne wierzchołka $C$ są liczbami ujemnymi. Okrąg wpisany w trójkąt $ABC$ ma równanie $x^2 + y^2 = 10$. Oblicz współrzędne wierzchołków $B$ i $C$ tego trójkąta.\n\n(W aplikacji wpisz $x_B$, $y_B$, $x_C$, $y_C$, oddzielone średnikiem.)",
      ["-17/5; 31/5; -3; -13/3"],
      [
        "Proste $AB$ i $AC$ to styczne do okręgu przez $A$: prosta $y + 1 = k(x - 7)$ jest odległa od $(0, 0)$ o $\\sqrt{10}$, gdy $(7k + 1)^2 = 10(k^2 + 1)$.",
        "$39k^2 + 14k - 9 = 0$, więc $k = \\frac{1}{3}$ lub $k = -\\frac{9}{13}$.",
        "$C$ ma obie współrzędne ujemne, więc leży na prostej $AC$: $y = \\frac{1}{3}x - \\frac{10}{3}$; prosta $AB$: $y = -\\frac{9}{13}x + \\frac{50}{13}$.",
        "Oś symetrii trójkąta przechodzi przez środek okręgu $(0, 0)$ i jest prostopadła do $AB$: $y = \\frac{13}{9}x$.",
        "$C$ – przecięcie osi z prostą $AC$: $C = \\left(-3, -\\frac{13}{3}\\right)$.",
        "$B$ – obraz $A$ w symetrii względem osi: $B = \\left(-\\frac{17}{5}, \\frac{31}{5}\\right)$.",
      ],
      { answerLabel: "x_B;\\ y_B;\\ x_C;\\ y_C =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozpatrujemy wszystkie trapezy równoramienne, w które można wpisać okrąg, spełniające warunek: suma długości dłuższej podstawy $a$ i wysokości trapezu jest równa $2$.\n\n" +
        "a) Wyznacz wszystkie wartości $a$, dla których istnieje trapez o podanych własnościach.\n\n" +
        "b) Wykaż, że obwód $L$ takiego trapezu, jako funkcja długości $a$ dłuższej podstawy trapezu, wyraża się wzorem $L(a) = \\frac{4a^2 - 8a + 8}{a}$.\n\n" +
        "c) Oblicz tangens kąta ostrego tego spośród rozpatrywanych trapezów, którego obwód jest najmniejszy.\n\n(W aplikacji wpisz tangens z części c).)",
      ["1"],
      [
        "Okrąg wpisany: $a + b = 2c$ ($b$ – krótsza podstawa, $c$ – ramię), a wysokość $h = 2 - a$.",
        "Z twierdzenia Pitagorasa: $c^2 = h^2 + \\left(\\frac{a - b}{2}\\right)^2 = h^2 + (a - c)^2$, więc $c = \\frac{a^2 + h^2}{2a}$.",
        "Warunki $h > 0$ i $b < a$ (czyli $h < a$): $a \\in (1, 2)$.",
        "$L = a + b + 2c = 4c = \\frac{2(a^2 + (2 - a)^2)}{a} = \\frac{4a^2 - 8a + 8}{a}$.",
        "$L'(a) = 4 - \\frac{8}{a^2}$.",
        "$L'(a) = 0$ dla $a = \\sqrt{2}$; $L' < 0$ na $(1, \\sqrt{2})$, $L' > 0$ na $(\\sqrt{2}, 2)$ – obwód najmniejszy dla $a = \\sqrt{2}$.",
        "Wtedy $h = 2 - \\sqrt{2}$, $c = 2\\sqrt{2} - 2$, $\\frac{a - b}{2} = a - c = 2 - \\sqrt{2}$, więc $\\operatorname{tg}\\alpha = \\frac{h}{a - c} = 1$.",
      ],
      { answerLabel: "\\operatorname{tg}\\alpha =" },
    ),
  ],
];

export const CKE_2018_MAJ_R: ExamSheet = {
  id: "cke-2018-maj-r",
  kind: "cke",
  year: 2018,
  session: "maj",
  title: "Matura maj 2018",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/matematyka/MMA-R1_1P-182.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2018/formula_od_2015/Zasady_oceniania/MMA-R1_1P-182_zasady_oceniania.pdf",
  },
};

export const TOPICS_2018_MAJ_R: Record<string, string> = {
  "1": "potegi-i-pierwiastki", "2": "wartosc-bezwzgledna", "3": "logarytmy", "4": "rz-granice", "5": "rownania-wymierne",
  "6": "rz-pochodna", "7": "rz-planimetria", "8": "rz-wielomiany", "9": "rz-prawdopodobienstwo", "10": "rz-stereometria",
  "11": "rz-trygonometria", "12": "rz-parametr", "13": "ciagi", "14": "rz-geometria-analityczna", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2018_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Zapisz każdą liczbę jako potęgę dwójki: $\\sqrt[4]{8} = 2^{\\frac{3}{4}}$.", "Porównaj wykładniki z $-\\frac{1}{4}$."]),
  [id("2")]: h(["Podstaw $t = |x| \\ge 0$.", "Rozważ $t \\ge 2$ i $t < 2$ osobno."]),
  [id("3")]: h(["$\\frac{1}{\\log_{20} 5} = \\log_5 20$.", "$2\\log_5 10 = \\log_5 100$ – połącz logarytmy."]),
  [id("4")]: h(["Rozłóż mianownik na czynniki i skróć.", "Sprawdź znak mianownika dla $x$ trochę mniejszych od $3$."]),
  [id("5")]: h(["Wykres $f(x) = \\frac{ax + 7}{x + d}$ ma asymptoty $x = -d$ i $y = a$.", "Środek symetrii to punkt przecięcia asymptot."]),
  [id("6")]: h(["Współczynnik kierunkowy stycznej to $\\operatorname{tg} 30^\\circ$.", "Przyrównaj pochodną w $x_0$ do tego współczynnika."]),
  [id("9")]: h(["Ustaw najpierw liczby nieparzyste – między nimi i na końcach jest $6$ miejsc.", "Liczby parzyste wstaw do różnych miejsc: wybór miejsc i ich kolejność."]),
  [id("10")]: h(["Z wzoru na objętość wyznacz $R$ (równanie kwadratowe).", "W przekroju osiowym przekątna i jej rzut na podstawę tworzą trójkąt prostokątny z wysokością $H$."]),
  [id("11")]: h(["$\\sin 6x = 2\\sin 3x\\cos 3x$.", "Pogrupuj wyrazy i wyłącz wspólny czynnik – iloczyn dwóch nawiasów."]),
  [id("12")]: h(["Najpierw warunek $\\Delta > 0$.", "Zapisz $x_1^3 + x_2^3$ przez sumę i iloczyn pierwiastków (wzory Viète'a)."]),
  [id("13")]: h(["$a_4 + a_7 = q(a_3 + a_6)$ – stąd iloraz.", "Suma $n$ wyrazów: $S_n = a_1 \\frac{1 - q^n}{1 - q}$."]),
  [id("14")]: h(["Boki $AB$ i $AC$ są stycznymi do okręgu poprowadzonymi z $A$.", "Oś symetrii trójkąta przechodzi przez środek okręgu wpisanego i jest prostopadła do podstawy $AB$."]),
  [id("15")]: h(["W czworokąt można wpisać okrąg, gdy sumy przeciwległych boków są równe.", "Ramię policz z trójkąta prostokątnego z wysokością; obwód zminimalizuj pochodną."]),
};
