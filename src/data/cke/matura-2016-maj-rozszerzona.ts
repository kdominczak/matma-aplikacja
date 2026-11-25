import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2016 (formuła 2015, 50 pkt, 180 min) – arkusz MMA-R1_1P-162.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2016) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 6 (kodowane) – trzy cyfry albo sam wynik; w zad. 13 i 16 do sprawdzenia wpisuje się
// liczby po średniku; rysunki odtworzone z danych zadania (zad. 3: f(x) = 2 + 3/(x − 3), zgodnie z rysunkiem CKE).

const LABEL = "Matura CKE · maj 2016 · rozszerzenie";
const id = (n: string) => `cke-2016-maj-r-${n}`;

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
const curve = (fn: (x: number) => number, from: number, to: number, steps = 80): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / steps;
    return [x, fn(x)];
  });
const circle = (c: Point, r: number): Point[] => Array.from({ length: 73 }, (_, i) => [c[0] + r * Math.cos((i * Math.PI) / 36), c[1] + r * Math.sin((i * Math.PI) / 36)]);

// 3: funkcja homograficzna f(x) = 2 + 3/(x − 3), asymptoty x = 3 i y = 2
const f3 = (x: number) => 2 + 3 / (x - 3);
const F3: Plot = {
  x: [-2.5, 7.5],
  y: [-2.5, 7.5],
  lines: [curve(f3, -2.4, 2.55), curve(f3, 3.42, 7.4)],
  guides: [
    [
      [3, -2.5],
      [3, 7.5],
    ],
    [
      [-2.5, 2],
      [7.5, 2],
    ],
  ],
};

// 9: prostokąt ABCD o bokach a ≈ 4,63 i b = 3 (wtedy S leży na MN), okręgi wpisane w ABD i BCD
const a9 = 4.63;
const b9 = 3;
const r9 = (a9 + b9 - Math.hypot(a9, b9)) / 2;
const N9: Point = [a9 * (1 - r9 / b9), r9];
const F9: Plot = {
  axes: false,
  x: [-0.6, 5.3],
  y: [-0.5, 3.5],
  lines: [
    [
      [0, 0],
      [a9, 0],
      [a9, b9],
      [0, b9],
      [0, 0],
    ],
    [
      [0, b9],
      [a9, 0],
    ],
    [[0, r9], N9],
    circle([r9, r9], r9),
    circle([a9 - r9, b9 - r9], r9),
  ],
  dots: [{ at: [r9, r9] }, { at: N9 }, { at: [0, r9] }],
  labels: [
    label([-0.15, -0.25], "A", "end"),
    label([a9 + 0.15, -0.25], "B", "start"),
    label([a9 + 0.15, b9 + 0.15], "C", "start"),
    label([-0.15, b9 + 0.15], "D", "end"),
    label([-0.15, r9], "M", "end"),
    label([r9, r9 - 0.35], "S"),
    label([N9[0] + 0.1, N9[1] + 0.2], "N", "start"),
  ],
};

// 16: parabola y = 2 − x²/2, trapez ABCD (przykładowo C = (1; 1,5))
const F16: Plot = {
  x: [-2.6, 2.6],
  y: [-0.5, 2.5],
  lines: [
    curve((x) => 2 - (x * x) / 2, -2.3, 2.3),
    [
      [-2, 0],
      [-1, 1.5],
      [1, 1.5],
      [2, 0],
    ],
  ],
  labels: [label([-2.15, 0.2], "A", "end"), label([2.15, 0.2], "B", "start"), label([1.1, 1.75], "C", "start"), label([-1.1, 1.75], "D", "end")],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "W rozwinięciu wyrażenia $\\left(2\\sqrt{3}x + 4y\\right)^3$ współczynnik przy iloczynie $xy^2$ jest równy",
      ["$32\\sqrt{3}$", "$48$", "$96\\sqrt{3}$", "$144$"],
      "C",
      "$\\binom{3}{1}\\left(2\\sqrt{3}x\\right)(4y)^2 = 3 \\cdot 2\\sqrt{3} \\cdot 16 \\cdot xy^2 = 96\\sqrt{3}\\,xy^2$.",
    ),
  ],
  ["2", closed("2", "Wielomian $W(x) = 6x^3 + 3x^2 - 5x + p$ jest podzielny przez dwumian $x - 1$ dla $p$ równego", ["$4$", "$-2$", "$2$", "$-4$"], "D", "$W(1) = 6 + 3 - 5 + p = 0$, więc $p = -4$.")],
  [
    "3",
    closed(
      "3",
      "Na rysunku przedstawiono fragment wykresu funkcji homograficznej $y = f(x)$, której dziedziną jest zbiór $D = (-\\infty, 3) \\cup (3, +\\infty)$.\n\nRównanie $|f(x)| = p$ z niewiadomą $x$ ma dokładnie jedno rozwiązanie",
      ["w dwóch przypadkach: $p = 0$ lub $p = 3$.", "w dwóch przypadkach: $p = 0$ lub $p = 2$.", "tylko wtedy, gdy $p = 3$.", "tylko wtedy, gdy $p = 2$."],
      "B",
      "Wykres $|f|$: lewa gałąź odbita do góry osiąga $0$ raz; wartość $2$ – tylko raz (prawa gałąź nie osiąga $2$, odbita lewa – raz). Dla innych $p > 0$ są dwa rozwiązania.",
      F3,
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Funkcja $f(x) = \\frac{3x - 1}{x^2 + 4}$ jest określona dla każdej liczby rzeczywistej $x$. Pochodna tej funkcji jest określona wzorem",
      ["$f'(x) = \\frac{-3x^2 + 2x + 12}{(x^2 + 4)^2}$", "$f'(x) = \\frac{-9x^2 + 2x - 12}{(x^2 + 4)^2}$", "$f'(x) = \\frac{3x^2 - 2x - 12}{(x^2 + 4)^2}$", "$f'(x) = \\frac{9x^2 - 2x + 12}{(x^2 + 4)^2}$"],
      "A",
      "$\\frac{3(x^2 + 4) - (3x - 1) \\cdot 2x}{(x^2 + 4)^2} = \\frac{-3x^2 + 2x + 12}{(x^2 + 4)^2}$.",
    ),
  ],
  [
    "5",
    closed(
      "5",
      "Granica $\\lim\\limits_{n \\to \\infty} \\frac{(pn^2 + 4n)^3}{5n^6 - 4} = -\\frac{8}{5}$. Wynika stąd, że",
      ["$p = -8$", "$p = 4$", "$p = 2$", "$p = -2$"],
      "D",
      "Granica to $\\frac{p^3}{5} = -\\frac{8}{5}$, więc $p^3 = -8$ i $p = -2$.",
    ),
  ],
  [
    "6",
    open(
      "6",
      "Wśród $10$ tysięcy mieszkańców pewnego miasta przeprowadzono sondaż dotyczący budowy przedszkola publicznego. Wyniki sondażu przedstawiono w tabeli.\n\n" +
        "$$\\begin{array}{|l|c|c|} \\hline \\text{Badane grupy} & \\text{popierający} & \\text{niepopierający} \\\\ \\hline \\text{Kobiety} & 5140 & 1860 \\\\ \\hline \\text{Mężczyźni} & 2260 & 740 \\\\ \\hline \\end{array}$$\n\n" +
        "Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że losowo wybrana osoba, spośród ankietowanych, popiera budowę przedszkola, jeśli wiadomo, że jest mężczyzną. Zakoduj trzy pierwsze cyfry po przecinku nieskończonego rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["753", "113/150"],
      ["Mężczyzn jest $2260 + 740 = 3000$, popiera $2260$: $P = \\frac{2260}{3000} = \\frac{113}{150}$.", "$\\frac{113}{150} = 0{,}75333\\ldots$ – cyfry $7$, $5$, $3$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Dany jest ciąg geometryczny $(a_n)$ określony wzorem $a_n = \\left(\\frac{1}{2x - 371}\\right)^n$ dla $n \\ge 1$. Wszystkie wyrazy tego ciągu są dodatnie. Wyznacz najmniejszą liczbę całkowitą $x$, dla której nieskończony szereg $a_1 + a_2 + a_3 + \\ldots$ jest zbieżny.",
      ["187"],
      ["Iloraz $q = \\frac{1}{2x - 371}$; wyrazy dodatnie i szereg zbieżny: $0 < q < 1$, czyli $2x - 371 > 1$.", "$x > 186$, więc najmniejsza liczba całkowita to $x = 187$."],
      { answerLabel: "x =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Wykaż, że dla dowolnych dodatnich liczb rzeczywistych $x$ i $y$ takich, że $x^2 + y^2 = 2$, prawdziwa jest nierówność $x + y \\le 2$.",
      [],
      [
        "Obie strony są dodatnie, więc nierówność jest równoważna $(x + y)^2 \\le 4$, czyli $x^2 + y^2 + 2xy \\le 4$.",
        "Z warunku $x^2 + y^2 = 2$: wystarczy wykazać $2xy \\le 2 = x^2 + y^2$.",
        "$x^2 + y^2 - 2xy = (x - y)^2 \\ge 0$ – nierówność jest prawdziwa.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Dany jest prostokąt $ABCD$. Okrąg wpisany w trójkąt $BCD$ jest styczny do przekątnej $BD$ w punkcie $N$. Okrąg wpisany w trójkąt $ABD$ jest styczny do boku $AD$ w punkcie $M$, a środek $S$ tego okręgu leży na odcinku $MN$, jak na rysunku.\n\nWykaż, że $|MN| = |AD|$.",
      [],
      [
        "Niech $|AB| = a$, $|AD| = b$, $|BD| = d$. Promień okręgu wpisanego w trójkąt prostokątny $ABD$: $r = \\frac{a + b - d}{2}$, $|AM| = r$, więc $|DM| = b - r = \\frac{b - a + d}{2}$; z odcinków stycznych w trójkącie $BCD$: $|DN| = \\frac{d + a - b}{2}$.",
        "$MN \\parallel AB$ (oba punkty $M$, $N$ leżą na prostej prostopadłej do $AD$ przez $S$), więc trójkąty $DMN$ i $DAB$ są podobne: $\\frac{|DN|}{d} = \\frac{|DM|}{b}$, czyli $b(d + a - b) = d(b - a + d)$; z $d^2 = a^2 + b^2$ wynika $a(b - a + d) = 2b^2$.",
        "$|MN| = a \\cdot \\frac{|DM|}{b} = \\frac{a(b - a + d)}{2b} = \\frac{2b^2}{2b} = b = |AD|$.",
      ],
      { format: "proof", figure: F9 },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Wyznacz wszystkie wartości parametru $a$, dla których wykresy funkcji $f$ i $g$, określonych wzorami $f(x) = x - 2$ oraz $g(x) = 5 - ax$, przecinają się w punkcie o obu współrzędnych dodatnich.",
      ["(-1, 5/2)"],
      [
        "Punkt przecięcia: $x - 2 = 5 - ax$, czyli $(1 + a)x = 7$; dla $a = -1$ wykresy są równoległe.",
        "$x = \\frac{7}{1 + a}$, $y = x - 2 = \\frac{5 - 2a}{1 + a}$.",
        "Warunki: $\\frac{7}{1 + a} > 0$ i $\\frac{5 - 2a}{1 + a} > 0$.",
        "$a > -1$ i $a < \\frac{5}{2}$, czyli $a \\in \\left(-1, \\frac{5}{2}\\right)$.",
      ],
      { answerLabel: "a \\in" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Rozwiąż nierówność $\\frac{2\\cos x - \\sqrt{3}}{\\cos^2 x} < 0$ w przedziale $\\langle 0, 2\\pi\\rangle$.",
      ["(π/6, π/2) ∪ (π/2, 3π/2) ∪ (3π/2, 11π/6)"],
      [
        "Mianownik: $\\cos x \\ne 0$, czyli $x \\ne \\frac{\\pi}{2}$ i $x \\ne \\frac{3\\pi}{2}$; wtedy $\\cos^2 x > 0$.",
        "Nierówność jest równoważna $2\\cos x - \\sqrt{3} < 0$, czyli $\\cos x < \\frac{\\sqrt{3}}{2}$.",
        "W przedziale $\\langle 0, 2\\pi\\rangle$: $x \\in \\left(\\frac{\\pi}{6}, \\frac{11\\pi}{6}\\right)$.",
        "Po wykluczeniu zer cosinusa: $x \\in \\left(\\frac{\\pi}{6}, \\frac{\\pi}{2}\\right) \\cup \\left(\\frac{\\pi}{2}, \\frac{3\\pi}{2}\\right) \\cup \\left(\\frac{3\\pi}{2}, \\frac{11\\pi}{6}\\right)$.",
      ],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Dany jest trójmian kwadratowy $f(x) = x^2 + 2(m + 1)x + 6m + 1$. Wyznacz wszystkie rzeczywiste wartości parametru $m$, dla których ten trójmian ma dwa różne pierwiastki $x_1$, $x_2$ tego samego znaku, spełniające warunek $|x_1 - x_2| < 3$.",
      ["(-1/6, 0) ∪ (4, 9/2)"],
      [
        "$\\Delta = 4(m + 1)^2 - 4(6m + 1) = 4(m^2 - 4m) > 0$, czyli $m \\in (-\\infty, 0) \\cup (4, +\\infty)$.",
        "Pierwiastki tego samego znaku: $x_1 x_2 = 6m + 1 > 0$, czyli $m > -\\frac{1}{6}$.",
        "$|x_1 - x_2| < 3 \\iff (x_1 - x_2)^2 < 9$, a $(x_1 - x_2)^2 = \\Delta = 4(m^2 - 4m)$.",
        "$4m^2 - 16m - 9 < 0$.",
        "$m \\in \\left(-\\frac{1}{2}, \\frac{9}{2}\\right)$.",
        "Część wspólna warunków: $m \\in \\left(-\\frac{1}{6}, 0\\right) \\cup \\left(4, \\frac{9}{2}\\right)$.",
      ],
      { answerLabel: "m \\in" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Punkty $A = (30, 32)$ i $B = (0, 8)$ są sąsiednimi wierzchołkami czworokąta $ABCD$ wpisanego w okrąg. Prosta o równaniu $x - y + 2 = 0$ jest jedyną osią symetrii tego czworokąta i zawiera przekątną $AC$. Oblicz współrzędne wierzchołków $C$ i $D$ tego czworokąta.\n\n(W aplikacji wpisz $x_C$, $y_C$, $x_D$, $y_D$, oddzielone średnikiem.)",
      ["8/3; 14/3; 6; 2"],
      [
        "$D$ to obraz $B$ w symetrii względem prostej $y = x + 2$: $D = (8 - 2, 0 + 2) = (6, 2)$.",
        "Czworokąt jest symetryczny względem $AC$ i wpisany w okrąg, więc $AC$ jest średnicą okręgu – kąt $ABC$ jest prosty.",
        "$C = (t, t + 2)$ i $\\overrightarrow{BA} \\perp \\overrightarrow{BC}$: $30t + 24(t - 6) = 0$.",
        "$t = \\frac{8}{3}$, czyli $C = \\left(\\frac{8}{3}, \\frac{14}{3}\\right)$.",
        "Odpowiedź: $C = \\left(\\frac{8}{3}, \\frac{14}{3}\\right)$, $D = (6, 2)$.",
      ],
      { answerLabel: "x_C;\\ y_C;\\ x_D;\\ y_D =" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Rozpatrujemy wszystkie liczby naturalne dziesięciocyfrowe, w zapisie których mogą występować wyłącznie cyfry $1$, $2$, $3$, przy czym cyfra $1$ występuje dokładnie trzy razy. Uzasadnij, że takich liczb jest $15\\,360$.",
      [],
      [
        "Miejsca dla trzech jedynek wybieramy na $\\binom{10}{3} = 120$ sposobów.",
        "Na pozostałych $7$ miejscach stoją cyfry $2$ lub $3$: $2^7 = 128$ możliwości.",
        "Razem $120 \\cdot 128 = 15\\,360$ liczb.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "W ostrosłupie prawidłowym czworokątnym $ABCDS$ o podstawie $ABCD$ wysokość jest równa $5$, a kąt między sąsiednimi ścianami bocznymi ostrosłupa ma miarę $120^\\circ$. Oblicz objętość tego ostrosłupa.",
      ["500/3"],
      [
        "Kąt między ścianami $SAB$ i $SBC$: z wierzchołków $A$ i $C$ opuszczamy wysokości na krawędź $SB$ – spotykają się w punkcie $K$, $|\\angle AKC| = 120^\\circ$.",
        "Niech $a$ – krawędź podstawy, $O$ – środek podstawy. W trójkącie $AKC$: $|OK| = \\frac{|OA|}{\\operatorname{tg} 60^\\circ} = \\frac{a\\sqrt{2}}{2\\sqrt{3}}$.",
        "$OK$ jest wysokością trójkąta prostokątnego $SOB$: $|OK| = \\frac{|SO| \\cdot |OB|}{|SB|} = \\frac{5 \\cdot \\frac{a\\sqrt{2}}{2}}{\\sqrt{25 + \\frac{a^2}{2}}}$.",
        "Porównanie: $\\sqrt{25 + \\frac{a^2}{2}} = 5\\sqrt{3}$.",
        "$a^2 = 100$, $a = 10$.",
        "$V = \\frac{1}{3} \\cdot 100 \\cdot 5 = \\frac{500}{3}$.",
      ],
      { answerLabel: "V =" },
    ),
  ],
  [
    "16",
    open(
      "16",
      "Parabola o równaniu $y = 2 - \\frac{1}{2}x^2$ przecina oś $Ox$ układu współrzędnych w punktach $A = (-2, 0)$ i $B = (2, 0)$. Rozpatrujemy wszystkie trapezy równoramienne $ABCD$, których dłuższą podstawą jest odcinek $AB$, a końce $C$ i $D$ krótszej podstawy leżą na paraboli (zobacz rysunek).\n\nWyznacz pole trapezu $ABCD$ w zależności od pierwszej współrzędnej wierzchołka $C$. Oblicz współrzędne wierzchołka $C$ tego z rozpatrywanych trapezów, którego pole jest największe.\n\n(W aplikacji wpisz współrzędne $C$, oddzielone średnikiem.)",
      ["2/3; 16/9"],
      [
        "$C = \\left(x, 2 - \\frac{1}{2}x^2\\right)$, $x \\in (0, 2)$; krótsza podstawa $2x$, wysokość $2 - \\frac{1}{2}x^2$.",
        "$P(x) = \\frac{4 + 2x}{2}\\left(2 - \\frac{1}{2}x^2\\right) = (2 + x)\\left(2 - \\frac{1}{2}x^2\\right)$.",
        "$P(x) = -\\frac{1}{2}x^3 - x^2 + 2x + 4$, dziedzina $(0, 2)$.",
        "$P'(x) = -\\frac{3}{2}x^2 - 2x + 2$.",
        "$P'(x) = 0 \\iff 3x^2 + 4x - 4 = 0$, w dziedzinie $x = \\frac{2}{3}$.",
        "$P' > 0$ na $\\left(0, \\frac{2}{3}\\right)$, $P' < 0$ na $\\left(\\frac{2}{3}, 2\\right)$ – w $\\frac{2}{3}$ pole jest największe.",
        "$C = \\left(\\frac{2}{3}, 2 - \\frac{2}{9}\\right) = \\left(\\frac{2}{3}, \\frac{16}{9}\\right)$.",
      ],
      { answerLabel: "x_C;\\ y_C =", figure: F16 },
    ),
  ],
];

export const CKE_2016_MAJ_R: ExamSheet = {
  id: "cke-2016-maj-r",
  kind: "cke",
  year: 2016,
  session: "maj",
  title: "Matura maj 2016",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/MMA-R1_1P-162.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2016/formula_od_2015/zasady_oceniania/MMA-R1-N.pdf",
  },
};

export const TOPICS_2016_MAJ_R: Record<string, string> = {
  "1": "rz-kombinatoryka", "2": "rz-wielomiany", "3": "rz-parametr", "4": "rz-pochodna", "5": "rz-granice", "6": "rz-prawdopodobienstwo",
  "7": "rz-granice", "8": "wzory-skroconego-mnozenia", "9": "rz-planimetria", "10": "rz-parametr", "11": "rz-trygonometria",
  "12": "rz-parametr", "13": "rz-geometria-analityczna", "14": "rz-kombinatoryka", "15": "rz-stereometria", "16": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2016_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["Dwumian Newtona: wyraz z $x^1 y^2$ to $\\binom{3}{1}(2\\sqrt{3}x)^1(4y)^2$.", "Pamiętaj, żeby podnieść do kwadratu także $4$."]),
  [id("2")]: h(["Podzielność przez $x - 1$ oznacza $W(1) = 0$.", "Podstaw $x = 1$ i rozwiąż równanie z $p$."]),
  [id("3")]: h(["Narysuj wykres $|f|$ – część pod osią odbij do góry.", "Licz punkty wspólne z prostą $y = p$ dla różnych $p$; uważaj na asymptotę $y = 2$."]),
  [id("4")]: h(["Pochodna ilorazu: $\\frac{u'v - uv'}{v^2}$.", "$u' = 3$, $v' = 2x$."]),
  [id("5")]: h(["Licznik po rozwinięciu ma najwyższą potęgę $p^3 n^6$.", "Granica to $\\frac{p^3}{5}$."]),
  [id("6")]: h(["Prawdopodobieństwo warunkowe: ograniczasz się do mężczyzn.", "Ilu jest wszystkich mężczyzn, a ilu z nich popiera budowę?"]),
  [id("7")]: h(["Szereg geometryczny jest zbieżny, gdy $|q| < 1$.", "Wyrazy dodatnie: $q > 0$."]),
  [id("10")]: h(["Wyznacz punkt przecięcia w zależności od $a$.", "Obie współrzędne dodatnie – dwie nierówności wymierne."]),
  [id("11")]: h(["$\\cos^2 x > 0$ tam, gdzie wyrażenie istnieje – znak zależy od licznika.", "Nie zapomnij wykluczyć zer cosinusa."]),
  [id("12")]: h(["Trzy warunki: $\\Delta > 0$, $x_1 x_2 > 0$ i $(x_1 - x_2)^2 < 9$.", "$(x_1 - x_2)^2 = \\frac{\\Delta}{a^2}$."]),
  [id("13")]: h(["$D$ to obraz $B$ w symetrii względem osi.", "Czworokąt symetryczny wpisany w okrąg: przekątna na osi jest średnicą – kąt przy $B$ jest prosty."]),
  [id("15")]: h(["Kąt między ścianami bocznymi mierzysz w płaszczyźnie prostopadłej do krawędzi bocznej.", "Wyraź odległość środka podstawy od krawędzi bocznej na dwa sposoby."]),
  [id("16")]: h(["Zapisz pole przez pierwszą współrzędną $x$ punktu $C$.", "Największą wartość znajdziesz pochodną na przedziale $(0, 2)$."]),
};
