import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion } from "@/types/quiz";

// Test diagnostyczny CKE z matematyki, poziom rozszerzony, grudzień 2024 (formuła 2023, 50 pkt, 180 min) – arkusz
// MMAP-R0-100-A-2412. Treść przepisana z PDF CKE, wyniki i schematy z „Zasad oceniania” – każdy próg schematu to
// kolejny krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: w zad. 6, 7, 9, 10 i 13.2 do sprawdzenia wpisuje się liczby po średniku; rysunki
// odtworzone z danych zadania.

const LABEL = "CKE · arkusz diagnostyczny grudzień 2024 · rozszerzenie";
const id = (n: string) => `cke-2024-grudzien-diagnostyczna-r-${n}`;

function open(n: string, prompt: string, answers: string[], steps: string[], extra: Partial<Pick<OpenQuestion, "answerLabel" | "format" | "figure">> = {}): PracticeTask {
  const solution = steps.map((step) => ({ step, points: 1 }));
  return { kind: "open", id: id(n), difficulty: "zaawansowany", points: solution.length, task: { id: id(n), label: LABEL, prompt, points: solution.length, answers, solution, ...extra } };
}

const label = (at: Point, text: string, anchor?: "start" | "middle" | "end") => ({ at, text, ...(anchor ? { anchor } : {}) });
const rad = (deg: number) => (deg * Math.PI) / 180;
const arcAt = (c: Point, r: number, from: number, to: number, steps = 24): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = rad(from + ((to - from) * i) / steps);
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });

// 12: trójkąt ostrokątny ABC, kąt A = 2α, kąt B = α (α = 38°), D – środek AB
const AL = 38;
const AB12 = 5;
const AC12 = (AB12 * Math.sin(rad(AL))) / Math.sin(rad(180 - 3 * AL));
const A12: Point = [0, 0];
const B12: Point = [AB12, 0];
const C12: Point = [AC12 * Math.cos(rad(2 * AL)), AC12 * Math.sin(rad(2 * AL))];
const D12: Point = [AB12 / 2, 0];
const DC = (Math.atan2(C12[1], C12[0] - D12[0]) * 180) / Math.PI;
const F12: Plot = {
  axes: false,
  x: [-0.5, 5.5],
  y: [-0.6, 3.8],
  lines: [[A12, B12, C12, A12], [D12, C12], arcAt(A12, 0.55, 0, 2 * AL), arcAt(D12, 0.45, DC, 180), arcAt(B12, 0.8, 180 - AL, 180)],
  labels: [
    label([-0.1, -0.35], "A", "end"),
    label([D12[0], -0.4], "D"),
    label([5.1, -0.35], "B", "start"),
    label([C12[0], C12[1] + 0.2], "C"),
    label([0.65, 0.3], "2α", "start"),
    label([1.85, 0.25], "β", "end"),
    label([4.05, 0.17], "α", "end"),
  ],
};

// 13: f(x) = (12x − 84)/(x − 8) = 12 + 12/(x − 8), czworokąt OBCD (C dla x = 5)
const f13 = (x: number) => 12 + 12 / (x - 8);
const F13: Plot = {
  x: [-1.5, 9.5],
  y: [-1.5, 13.5],
  lines: [
    Array.from({ length: 41 }, (_, i): Point => {
      const x = -1 + (8.1 * i) / 40;
      return [x, f13(x)];
    }),
  ],
  fills: [
    [
      [0, 0],
      [7, 0],
      [5, f13(5)],
      [0, f13(0)],
    ],
  ],
  guides: [
    [
      [0, f13(0)],
      [5, f13(5)],
      [7, 0],
    ],
    [
      [8, -1.4],
      [8, 13.4],
    ],
    [
      [-1.4, 12],
      [9.4, 12],
    ],
  ],
  dots: [{ at: [0, f13(0)] }, { at: [5, f13(5)] }, { at: [7, 0] }],
  labels: [label([-0.3, f13(0) + 0.2], "D", "end"), label([5.2, f13(5) + 0.3], "C", "start"), label([7.2, -0.8], "B", "start"), label([3.2, 11.3], "y = f(x)")],
};

const T13 =
  "Funkcja $f$ jest określona wzorem $f(x) = \\frac{12x - 84}{x - 8}$ dla każdego $x \\in (-\\infty, 8)$. W kartezjańskim układzie współrzędnych $(x, y)$ rozważamy wszystkie czworokąty $OBCD$, w których:\n\n- wierzchołek $O$ ma współrzędne $(0, 0)$\n- wierzchołki $B$ oraz $D$ są punktami przecięcia wykresu funkcji $f$ z osią – odpowiednio – $Ox$ i $Oy$\n- wierzchołek $C$ ma obie współrzędne dodatnie i leży na wykresie funkcji $f$\n\n(zobacz rysunek).";

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    open(
      "1",
      "Ładunek elektryczny zgromadzony w kondensatorze można opisać zależnością\n\n$$Q(t) = Q_0 \\cdot \\beta^{-t} \\quad \\text{dla } t \\ge 0$$\n\ngdzie: $Q_0$ – ładunek elektryczny zgromadzony w kondensatorze w chwili początkowej ($t = 0$) wyrażony w milikulombach, $Q$ – ładunek elektryczny zgromadzony w kondensatorze w chwili $t$ (licząc od chwili początkowej) wyrażony w milikulombach, $\\beta$ – stała dodatnia, $t$ – czas wyrażony w sekundach.\n\nWiadomo, że w chwili $t = 4$ s w kondensatorze był zgromadzony ładunek $2$ milikulombów, a w chwili $t = 6$ s – ładunek $18$ milikulombów.\n\nOblicz, ile milikulombów ładunku było zgromadzone w tym kondensatorze w chwili $t = 5$ s. Zapisz obliczenia.",
      ["6"],
      [
        "$\\frac{Q(6)}{Q(4)} = \\beta^{-2} = 9$, więc ($\\beta > 0$) $\\beta = \\frac{1}{3}$.",
        "$Q(5) = Q(4) \\cdot \\beta^{-1} = 2 \\cdot 3 = 6$ milikulombów.",
      ],
      { answerLabel: "Q(5) =" },
    ),
  ],
  [
    "2",
    open(
      "2",
      "Okrąg $O$ jest styczny do boków $AC$ i $BC$ trójkąta $ABC$ oraz przecina bok $AB$ tego trójkąta w punktach $M$ oraz $N$, przy czym $0 < |AM| < |AN| < |AB|$.\n\nWykaż, że jeśli $|AM| = |BN|$, to trójkąt $ABC$ jest równoramienny.",
      [],
      [
        "Niech okrąg jest styczny do $AC$ w $D$ i do $BC$ w $E$: odcinki stycznych z punktu $C$ są równe, $|CD| = |CE|$.",
        "Twierdzenie o stycznej i siecznej: $|AD|^2 = |AM| \\cdot |AN|$, $|BE|^2 = |BN| \\cdot |BM|$; z $|AM| = |BN|$ wynika $|AN| = |BM|$, więc $|AD| = |BE|$ i $|AC| = |AD| + |DC| = |BE| + |EC| = |BC|$.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "3",
    open(
      "3",
      "Iloczyn długości średnicy podstawy walca i wysokości walca jest równy $12\\sqrt{3}$. Pole powierzchni całkowitej tego walca jest równe $12\\pi\\left(\\sqrt{3} + 1\\right)$.\n\nOblicz objętość tego walca. Zapisz obliczenia.",
      ["18√2π"],
      [
        "Układ: $2r \\cdot h = 12\\sqrt{3}$ i $2\\pi r^2 + 2\\pi rh = 12\\pi\\left(\\sqrt{3} + 1\\right)$.",
        "$rh = 6\\sqrt{3}$, więc $2\\pi r^2 = 12\\pi$: $r = \\sqrt{6}$, $h = \\frac{6\\sqrt{3}}{\\sqrt{6}} = 3\\sqrt{2}$.",
        "$V = \\pi r^2 h = \\pi \\cdot 6 \\cdot 3\\sqrt{2} = 18\\pi\\sqrt{2}$.",
      ],
      { answerLabel: "V =" },
    ),
  ],
  [
    "4",
    open(
      "4",
      "Wykaż, że\n\n$$\\frac{1}{\\log_2 35 + 1} + \\frac{1}{\\log_7 140 - \\log_7 2} + \\frac{1}{\\log_5 7 + \\log_5 2 + 1} = 1$$",
      [],
      [
        "Mianowniki: $\\log_2 35 + 1 = \\log_2 70$, $\\log_7 140 - \\log_7 2 = \\log_7 70$, $\\log_5 7 + \\log_5 2 + 1 = \\log_5 70$.",
        "Zamiana podstawy: $\\frac{1}{\\log_a 70} = \\log_{70} a$ – suma to $\\log_{70} 2 + \\log_{70} 7 + \\log_{70} 5$.",
        "$\\log_{70}(2 \\cdot 7 \\cdot 5) = \\log_{70} 70 = 1$, co kończy dowód.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "5",
    open(
      "5",
      "W pewnej lokalnej społeczności $35\\%$ osób ma wyższe wykształcenie. W tej społeczności językiem niemieckim dobrze włada $70\\%$ osób mających wyższe wykształcenie i $40\\%$ osób bez wyższego wykształcenia. Spośród członków tej społeczności wybieramy losowo jedną osobę.\n\nOblicz prawdopodobieństwo zdarzenia polegającego na tym, że wybierzemy osobę z wyższym wykształceniem, jeżeli wiadomo, że ta osoba dobrze włada językiem niemieckim. Wynik zapisz w postaci ułamka dziesiętnego w zaokrągleniu do części setnych. Zapisz obliczenia.",
      ["0,49"],
      [
        "$B_1$ – wyższe wykształcenie, $A$ – włada niemieckim: $P(B_1) = 0{,}35$, $P(A|B_1) = 0{,}7$, $P(B_2) = 0{,}65$, $P(A|B_2) = 0{,}4$.",
        "Wzór Bayesa: $P(B_1|A) = \\frac{0{,}35 \\cdot 0{,}7}{0{,}35 \\cdot 0{,}7 + 0{,}65 \\cdot 0{,}4} = \\frac{0{,}245}{0{,}505}$.",
        "$P(B_1|A) = \\frac{49}{101} \\approx 0{,}49$.",
      ],
      { answerLabel: "P \\approx" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Rozwiąż równanie\n\n$$|4x - 8| + |x - 2| = |2 - x| + |x + 2| + 4$$\n\nZapisz obliczenia.",
      ["2/5; 14/3"],
      [
        "$|x - 2| = |2 - x|$, więc równanie to $4|x - 2| = |x + 2| + 4$.",
        "Przedziały $(-\\infty, -2)$, $[-2, 2)$, $[2, +\\infty)$ i równanie bez wartości bezwzględnej w każdym z nich.",
        "Dla $x < -2$: $-4x + 8 = -x + 2$, $x = 2$ – poza przedziałem; dla $-2 \\le x < 2$: $-4x + 8 = x + 6$, $x = \\frac{2}{5}$.",
        "Dla $x \\ge 2$: $4x - 8 = x + 6$, $x = \\frac{14}{3}$. Rozwiązania: $\\frac{2}{5}$ oraz $\\frac{14}{3}$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "W kartezjańskim układzie współrzędnych $(x, y)$ dane są: okrąg o równaniu $(x + 1)^2 + (y - 3)^2 = 50$ i punkty $A = (6, 4)$ oraz $B = (-6, 8)$. Punkt $C$ leży na tym okręgu i $|AC| = |BC|$.\n\nOblicz współrzędne punktu $C$. Rozważ wszystkie przypadki. Zapisz obliczenia.\n\n(W aplikacji wpisz współrzędne obu punktów, oddzielone średnikiem.)",
      ["-1+√5; 3+3√5; -1-√5; 3-3√5"],
      [
        "Współczynnik kierunkowy prostej $AB$: $\\frac{8 - 4}{-6 - 6} = -\\frac{1}{3}$ (punkt $C$ leży na symetralnej $AB$).",
        "Symetralna przez środek $(0, 6)$, prostopadła do $AB$: $y = 3x + 6$.",
        "Po podstawieniu do równania okręgu: $(x + 1)^2 + (3x + 3)^2 = 50$, czyli $10(x + 1)^2 = 50$.",
        "$x = -1 \\pm \\sqrt{5}$: $C = \\left(\\sqrt{5} - 1, 3\\sqrt{5} + 3\\right)$ lub $C = \\left(-\\sqrt{5} - 1, -3\\sqrt{5} + 3\\right)$.",
      ],
      { answerLabel: "x_1;\\ y_1;\\ x_2;\\ y_2 =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Oblicz granicę\n\n$$\\lim_{n \\to +\\infty} \\frac{1 + 3 + 5 + 7 + \\ldots + (2n + 1)}{\\binom{n}{2}}$$\n\ngdzie $1 + 3 + 5 + 7 + \\ldots + (2n + 1)$ jest sumą kolejnych liczb naturalnych nieparzystych. Zapisz obliczenia.",
      ["2"],
      [
        "Liczba składników sumy: $n + 1$.",
        "Suma ciągu arytmetycznego: $\\frac{1 + 2n + 1}{2} \\cdot (n + 1) = (n + 1)^2$.",
        "$\\binom{n}{2} = \\frac{n(n - 1)}{2}$, więc wyrażenie to $\\frac{2(n + 1)^2}{n(n - 1)}$.",
        "Po podzieleniu licznika i mianownika przez $n^2$: granica jest równa $2$.",
      ],
      { answerLabel: "g =" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Rozwiąż równanie\n\n$$\\sin^4 x = \\sin x \\cdot \\cos x - \\cos^4 x$$\n\nw zbiorze $[-\\pi, 2\\pi]$. Zapisz obliczenia.",
      ["-3π/4; π/4; 5π/4"],
      [
        "$\\sin^4 x + \\cos^4 x = 1 - 2\\sin^2 x\\cos^2 x = 1 - \\frac{1}{2}\\sin^2(2x)$, a prawa strona to $\\frac{1}{2}\\sin(2x)$.",
        "$\\sin^2(2x) + \\sin(2x) - 2 = 0$, czyli $\\sin(2x) = -2$ lub $\\sin(2x) = 1$.",
        "$\\sin(2x) = 1$: $x = \\frac{\\pi}{4} + k\\pi$, $k \\in \\mathbb{Z}$.",
        "$\\sin(2x) = -2$ nie ma rozwiązań; w $[-\\pi, 2\\pi]$: $x = -\\frac{3}{4}\\pi$, $\\frac{\\pi}{4}$, $\\frac{5}{4}\\pi$.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Trzeci i piąty wyraz malejącego ciągu arytmetycznego $(a_n)$, określonego dla każdej liczby naturalnej $n \\ge 1$, spełniają warunek $a_3 + a_5 = 10$. Trzywyrazowy ciąg $\\left(2a_1 + 4,\\ a_4 - 1,\\ -\\frac{1}{8}a_7\\right)$ jest geometryczny.\n\nOblicz wyrazy tego ciągu geometrycznego. Zapisz obliczenia.\n\n(W aplikacji wpisz wyrazy oddzielone średnikiem.)",
      ["32; 4; 1/2"],
      [
        "$a_3 + a_5 = 2a_4 = 10$, czyli $a_4 = 5$.",
        "Warunek ciągu geometrycznego: $4^2 = (2a_1 + 4) \\cdot \\left(-\\frac{1}{8}a_7\\right)$, gdzie $a_1 = 5 - 3r$, $a_7 = 5 + 3r$.",
        "Równanie z jedną niewiadomą: $128 = -(14 - 6r)(5 + 3r)$, czyli $3r^2 - 2r - 33 = 0$.",
        "$r = -3$ lub $r = \\frac{11}{3}$.",
        "Ciąg jest malejący, więc $r = -3$: $a_1 = 14$, $a_7 = -4$, a ciąg geometryczny to $\\left(32, 4, \\frac{1}{2}\\right)$.",
      ],
      { answerLabel: "b_1;\\ b_2;\\ b_3 =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Funkcja kwadratowa $f$ zmiennej rzeczywistej $x$ jest określona wzorem\n\n$$f(x) = x^2 - 3x - m^2 + m + 3$$\n\nWyznacz wszystkie wartości parametru $m$, dla których funkcja $f$ ma dwa różne miejsca zerowe $x_1$, $x_2$ spełniające warunek $\\left|x_1^2 - x_2^2\\right| \\le 12$. Zapisz obliczenia.",
      ["[1/2-√5, -1/2) ∪ (3/2, 1/2+√5]"],
      [
        "$\\Delta = 4m^2 - 4m - 3 > 0$: $m \\in \\left(-\\infty, -\\frac{1}{2}\\right) \\cup \\left(\\frac{3}{2}, +\\infty\\right)$.",
        "$\\left|x_1^2 - x_2^2\\right| = |x_1 + x_2| \\cdot |x_1 - x_2| = 3\\sqrt{\\Delta}$.",
        "Nierówność z jedną niewiadomą: $3\\sqrt{4m^2 - 4m - 3} \\le 12$, czyli $4m^2 - 4m - 19 \\le 0$.",
        "$m \\in \\left[\\frac{1}{2} - \\sqrt{5}, \\frac{1}{2} + \\sqrt{5}\\right]$.",
        "Część wspólna: $m \\in \\left[\\frac{1}{2} - \\sqrt{5}, -\\frac{1}{2}\\right) \\cup \\left(\\frac{3}{2}, \\frac{1}{2} + \\sqrt{5}\\right]$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "W trójkącie ostrokątnym $ABC$ miara kąta $BAC$ jest dwa razy większa od miary kąta $ABC$. Punkt $D$ jest środkiem boku $AB$. Niech $\\alpha$ oznacza miarę kąta $ABC$, natomiast $\\beta$ – miarę kąta $ADC$ (zobacz rysunek).\n\nOblicz $\\frac{\\operatorname{tg}\\beta}{\\sin(2\\alpha)}$. Zapisz obliczenia.",
      ["2"],
      [
        "Niech $CH$ – wysokość trójkąta ($H$ na $AB$), $b = |AC|$, $c = |AB|$: $|CH| = b\\sin(2\\alpha)$, $|AH| = b\\cos(2\\alpha)$.",
        "$\\operatorname{tg}\\beta = \\frac{|CH|}{|DH|} = \\frac{b\\sin(2\\alpha)}{\\frac{c}{2} - b\\cos(2\\alpha)}$, więc $\\frac{\\operatorname{tg}\\beta}{\\sin(2\\alpha)} = \\frac{2b}{c - 2b\\cos(2\\alpha)}$.",
        "Twierdzenie sinusów: $\\frac{b}{\\sin\\alpha} = \\frac{c}{\\sin(180^\\circ - 3\\alpha)} = \\frac{c}{\\sin(3\\alpha)}$ – wyeliminowanie długości boków.",
        "$2\\sin\\alpha\\cos(2\\alpha) = \\sin(3\\alpha) - \\sin\\alpha$, więc $c - 2b\\cos(2\\alpha)$ jest proporcjonalne do $\\sin(3\\alpha) - \\sin(3\\alpha) + \\sin\\alpha = \\sin\\alpha$.",
        "$\\frac{\\operatorname{tg}\\beta}{\\sin(2\\alpha)} = \\frac{2\\sin\\alpha}{\\sin\\alpha} = 2$.",
      ],
      { answerLabel: "\\frac{\\operatorname{tg}\\beta}{\\sin(2\\alpha)} =", figure: F12 },
    ),
  ],
  [
    "13.1",
    open(
      "13.1",
      `${T13}\n\nWykaż, że pole $P$ czworokąta $OBCD$ w zależności od pierwszej współrzędnej $x$ punktu $C$ jest określone wzorem\n\n$$P(x) = \\frac{21}{4} \\cdot \\frac{x^2 - 56}{x - 8}$$`,
      [],
      [
        "$B = (7, 0)$ (bo $f(x) = 0 \\iff x = 7$), $D = \\left(0, \\frac{21}{2}\\right)$, $C = \\left(x, \\frac{12x - 84}{x - 8}\\right)$.",
        "$P = P_{OBC} + P_{OCD} = \\frac{1}{2} \\cdot 7 \\cdot \\frac{12x - 84}{x - 8} + \\frac{1}{2} \\cdot \\frac{21}{2} \\cdot x = \\frac{21\\left(8(x - 7) + x(x - 8)\\right)}{4(x - 8)} = \\frac{21}{4} \\cdot \\frac{x^2 - 56}{x - 8}$.",
      ],
      { format: "proof", figure: F13 },
    ),
  ],
  [
    "13.2",
    open(
      "13.2",
      `${T13}\n\nPole $P$ czworokąta $OBCD$ w zależności od pierwszej współrzędnej $x$ punktu $C$ jest określone wzorem\n\n$$P(x) = \\frac{21}{4} \\cdot \\frac{x^2 - 56}{x - 8}$$\n\ndla $x \\in (0, 7)$.\n\nOblicz współrzędne wierzchołka $C$, dla których pole czworokąta $OBCD$ jest największe. Zapisz obliczenia.`,
      ["8-2√2; 12-3√2"],
      [
        "$P'(x) = \\frac{21}{4} \\cdot \\frac{x^2 - 16x + 56}{(x - 8)^2}$.",
        "$P'(x) = 0$ w $(0, 7)$: $x = 8 - 2\\sqrt{2}$ (drugi pierwiastek $8 + 2\\sqrt{2}$ – poza dziedziną).",
        "$P' > 0$ na $(0, 8 - 2\\sqrt{2})$, $P' < 0$ na $(8 - 2\\sqrt{2}, 7)$ – w $x = 8 - 2\\sqrt{2}$ maksimum, które jest wartością największą.",
        "$f(8 - 2\\sqrt{2}) = 12 + \\frac{12}{-2\\sqrt{2}} = 12 - 3\\sqrt{2}$: $C = \\left(8 - 2\\sqrt{2}, 12 - 3\\sqrt{2}\\right)$.",
      ],
      { answerLabel: "x_C;\\ y_C =", figure: F13 },
    ),
  ],
];

export const CKE_2024_GRUDZIEN_DIAGNOSTYCZNA_R: ExamSheet = {
  id: "cke-2024-grudzien-diagnostyczna-r",
  kind: "cke",
  series: "diagnostyczna",
  year: 2024,
  session: "grudzień",
  formula: "2023",
  title: "Arkusz diagnostyczny grudzień 2024",
  subtitle: "Test diagnostyczny CKE · poziom rozszerzony",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Matematyka/poziom_rozszerzony/MMAP-R0-100-A-2412-arkusz.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Probny/2024/Matematyka/poziom_rozszerzony/MMAP-R0-100-200-300-400-700-Q00-K00-2412-zasady.pdf",
  },
};

export const TOPICS_2024_GRUDZIEN_DIAGNOSTYCZNA_R: Record<string, string> = {
  "1": "funkcja-wykladnicza-i-logarytmiczna", "2": "rz-planimetria", "3": "rz-stereometria", "4": "logarytmy",
  "5": "rz-prawdopodobienstwo", "6": "wartosc-bezwzgledna", "7": "rz-geometria-analityczna", "8": "rz-granice",
  "9": "rz-trygonometria", "10": "ciagi", "11": "rz-parametr", "12": "rz-planimetria", "13.1": "rz-pochodna", "13.2": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2024_GRUDZIEN_DIAGNOSTYCZNA_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Podziel $Q(6)$ przez $Q(4)$ – $Q_0$ się skróci.", "Od $t = 4$ do $t = 5$ ładunek mnoży się przez $\\beta^{-1}$."]),
  [id("3")]: h(["Zapisz dwa równania: z iloczynu $2r \\cdot h$ i z pola powierzchni.", "Wstaw $rh$ z pierwszego równania do drugiego."]),
  [id("5")]: h(["Prawdopodobieństwo warunkowe „wykształcenie, skoro zna niemiecki” – wzór Bayesa.", "Najpierw policz całkowite prawdopodobieństwo, że losowa osoba zna niemiecki."]),
  [id("6")]: h(["$|x - 2|$ i $|2 - x|$ to to samo – skróć.", "Rozpatrz przedziały wyznaczone przez $-2$ i $2$."], "Sprawdź, czy rozwiązanie leży w przedziale, który rozpatrujesz."),
  [id("7")]: h(["Punkt równo oddalony od $A$ i $B$ leży na symetralnej odcinka $AB$.", "Wyznacz symetralną i przetnij ją z okręgiem."]),
  [id("8")]: h(["Ile jest liczb nieparzystych od $1$ do $2n + 1$?", "Suma kolejnych liczb nieparzystych to kwadrat ich liczby."]),
  [id("9")]: h(["$\\sin^4 x + \\cos^4 x = 1 - 2\\sin^2 x\\cos^2 x$.", "Podstaw $t = \\sin(2x)$ – wyjdzie równanie kwadratowe."], "Rozwiązania z całego przedziału $[-\\pi, 2\\pi]$ – także ujemne."),
  [id("10")]: h(["$a_3 + a_5 = 2a_4$.", "Zapisz $a_1$ i $a_7$ przez $a_4$ i różnicę $r$."], "Ciąg arytmetyczny jest malejący – odrzuć dodatnie $r$."),
  [id("11")]: h(["Dwa różne miejsca zerowe: $\\Delta > 0$.", "$x_1^2 - x_2^2 = (x_1 + x_2)(x_1 - x_2)$, a $|x_1 - x_2| = \\sqrt{\\Delta}$."]),
  [id("12")]: h(["Poprowadź wysokość z $C$ i zapisz $\\operatorname{tg}\\beta$ przez jej długość.", "Twierdzenie sinusów wiąże boki z kątami $\\alpha$, $2\\alpha$, $180^\\circ - 3\\alpha$."]),
  [id("13.2")]: h(["Policz pochodną ilorazu.", "Sprawdź znak pochodnej po obu stronach miejsca zerowego."]),
};
