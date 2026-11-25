import type { PracticeTask } from "@/data/topics";
import type { CkeHelp } from "@/data/cke/podpowiedzi";
import type { ExamSheet } from "@/types/exam";
import type { Plot, Point } from "@/types/plot";
import type { OpenQuestion, OptionKey } from "@/types/quiz";

// Matura z matematyki, poziom rozszerzony, maj 2019 (formuła 2015, 50 pkt, 180 min) – arkusz MMA-R1_1P-192.
// Treść przepisana z PDF CKE, klucz i schematy z „Zasad oceniania” (maj 2019) – każdy próg schematu to kolejny
// krok za 1 pkt. Nie poprawiaj treści „z pamięci” – tylko z PDF.
//
// Różnice wobec papieru: zad. 5 (kodowane) – wpisuje się trzy cyfry po przecinku albo sam wynik; w zad. 11, 14, 15
// do sprawdzenia wpisuje się liczby (rozwiązania z ⟨0, 2π) w zad. 14); w zad. 13 – zbiór rozwiązań nierówności;
// rysunki odtworzone z danych zadania.

const LABEL = "Matura CKE · maj 2019 · rozszerzenie";
const id = (n: string) => `cke-2019-maj-r-${n}`;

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

// ── Rysunki ──

// 3: f(x) = ||x − 1| − 2|: półproste AD i CE, odcinki AB i BC
const F3: Plot = {
  x: [-5.5, 7.5],
  y: [-1.5, 5.5],
  lines: [
    [
      [-5.3, 4.3],
      [-1, 0],
      [1, 2],
      [3, 0],
      [7.3, 4.3],
    ],
  ],
  dots: [{ at: [-4, 3] }, { at: [-1, 0] }, { at: [1, 2] }, { at: [3, 0] }, { at: [6, 3] }],
  labels: [label([-4, 3.5], "D"), label([-1.3, -0.5], "A"), label([1, 2.5], "B"), label([3.3, -0.5], "C"), label([6, 3.5], "E")],
};

// 9: trójkąt równoramienny ABC, |AM| = |CN|, MS i NT prostopadłe do AB
const [A9, B9, C9]: Point[] = [
  [0, 0],
  [8, 0],
  [4, 5],
];
const M9: Point = [1.2, 1.5];
const N9: Point = [5.2, 3.5];
const F9: Plot = {
  axes: false,
  x: [-0.8, 8.8],
  y: [-1, 5.7],
  lines: [[A9, B9, C9, A9]],
  guides: [
    [M9, [1.2, 0]],
    [N9, [5.2, 0]],
  ],
  dots: [{ at: M9 }, { at: N9 }, { at: [1.2, 0] }, { at: [5.2, 0] }],
  labels: [
    label([-0.3, -0.45], "A", "end"),
    label([8.3, -0.45], "B", "start"),
    label([4, 5.4], "C"),
    label([0.85, 1.7], "M", "end"),
    label([5.55, 3.7], "N", "start"),
    label([1.2, -0.6], "S"),
    label([5.2, -0.6], "T"),
  ],
};

const TASKS: [string, PracticeTask][] = [
  [
    "1",
    closed(
      "1",
      "Dla dowolnych liczb $x > 0$, $x \\ne 1$, $y > 0$, $y \\ne 1$ wartość wyrażenia $\\left(\\log_{\\frac{1}{x}} y\\right) \\cdot \\left(\\log_{\\frac{1}{y}} x\\right)$ jest równa",
      ["$x \\cdot y$", "$\\frac{1}{x \\cdot y}$", "$-1$", "$1$"],
      "D",
      "$\\log_{\\frac{1}{x}} y = -\\log_x y$ i $\\log_{\\frac{1}{y}} x = -\\log_y x$, a $\\log_x y \\cdot \\log_y x = 1$.",
    ),
  ],
  [
    "2",
    closed(
      "2",
      "Liczba $\\cos^2 105^\\circ - \\sin^2 105^\\circ$ jest równa",
      ["$-\\frac{\\sqrt{3}}{2}$", "$-\\frac{1}{2}$", "$\\frac{1}{2}$", "$\\frac{\\sqrt{3}}{2}$"],
      "A",
      "$\\cos^2\\alpha - \\sin^2\\alpha = \\cos 2\\alpha = \\cos 210^\\circ = -\\frac{\\sqrt{3}}{2}$.",
    ),
  ],
  [
    "3",
    closed(
      "3",
      "Na rysunku przedstawiono fragment wykresu funkcji $y = f(x)$, który jest złożony z dwóch półprostych $AD$ i $CE$ oraz dwóch odcinków $AB$ i $BC$, gdzie $A = (-1, 0)$, $B = (1, 2)$, $C = (3, 0)$, $D = (-4, 3)$, $E = (6, 3)$.\n\nWzór funkcji $f$ to",
      ["$f(x) = |x + 1| + |x - 1|$", "$f(x) = \\big||x - 1| - 2\\big|$", "$f(x) = \\big||x - 1| + 2\\big|$", "$f(x) = |x - 1| + 2$"],
      "B",
      "Sprawdzenie w punktach: $\\big||1 - 1| - 2\\big| = 2$, $\\big||-1 - 1| - 2\\big| = 0$, $\\big||-4 - 1| - 2\\big| = 3$ – pasuje tylko ten wzór.",
      F3,
    ),
  ],
  [
    "4",
    closed(
      "4",
      "Zdarzenia losowe $A$ i $B$ zawarte w $\\Omega$ są takie, że prawdopodobieństwo $P(B')$ zdarzenia $B'$, przeciwnego do zdarzenia $B$, jest równe $\\frac{1}{4}$. Ponadto prawdopodobieństwo warunkowe $P(A | B) = \\frac{1}{5}$. Wynika stąd, że",
      ["$P(A \\cap B) = \\frac{1}{20}$", "$P(A \\cap B) = \\frac{4}{15}$", "$P(A \\cap B) = \\frac{3}{20}$", "$P(A \\cap B) = \\frac{4}{5}$"],
      "C",
      "$P(B) = \\frac{3}{4}$, więc $P(A \\cap B) = P(A | B) \\cdot P(B) = \\frac{1}{5} \\cdot \\frac{3}{4} = \\frac{3}{20}$.",
    ),
  ],
  [
    "5",
    open(
      "5",
      "Oblicz granicę\n\n$$\\lim_{n \\to \\infty} \\left( \\frac{9n^3 + 11n^2}{7n^3 + 5n^2 + 3n + 1} - \\frac{n^2}{3n^2 + 1} \\right)$$\n\nWpisz – od lewej do prawej – trzy kolejne cyfry po przecinku rozwinięcia dziesiętnego otrzymanego wyniku.\n\n(W aplikacji możesz wpisać te trzy cyfry albo sam wynik.)",
      ["952", "20/21"],
      ["Granice składników: $\\frac{9}{7}$ i $\\frac{1}{3}$, więc granica to $\\frac{9}{7} - \\frac{1}{3} = \\frac{20}{21}$.", "$\\frac{20}{21} = 0{,}952380\\ldots$ – cyfry $9$, $5$, $2$."],
      { answerLabel: "\\text{cyfry} =" },
    ),
  ],
  [
    "6",
    open(
      "6",
      "Rozważamy wszystkie liczby naturalne pięciocyfrowe zapisane przy użyciu cyfr $1, 3, 5, 7, 9$, bez powtarzania jakiejkolwiek cyfry. Oblicz sumę wszystkich takich liczb.",
      ["6666600"],
      [
        "Wszystkich takich liczb jest $5! = 120$.",
        "Na każdej pozycji każda z cyfr $1, 3, 5, 7, 9$ występuje dokładnie $4! = 24$ razy.",
        "Suma: $24 \\cdot (1 + 3 + 5 + 7 + 9) \\cdot 11\\,111 = 24 \\cdot 25 \\cdot 11\\,111 = 6\\,666\\,600$.",
      ],
      { answerLabel: "S =" },
    ),
  ],
  [
    "7",
    open(
      "7",
      "Punkt $P = (10, 2429)$ leży na paraboli o równaniu $y = 2x^2 + x + 2219$. Prosta o równaniu kierunkowym $y = ax + b$ jest styczna do tej paraboli w punkcie $P$. Oblicz współczynnik $b$.",
      ["2019"],
      ["Współczynnik kierunkowy stycznej: $f'(x) = 4x + 1$, więc $a = f'(10) = 41$.", "$2429 = 41 \\cdot 10 + b$, więc $b = 2019$."],
      { answerLabel: "b =" },
    ),
  ],
  [
    "8",
    open(
      "8",
      "Udowodnij, że dla dowolnych dodatnich liczb rzeczywistych $x$ i $y$, takich że $x < y$, i dowolnej dodatniej liczby rzeczywistej $a$, prawdziwa jest nierówność\n\n$$\\frac{x + a}{y + a} + \\frac{y}{x} > 2$$",
      [],
      [
        "Mnożymy obie strony przez dodatnią liczbę $x(y + a)$: $x(x + a) + y(y + a) > 2x(y + a)$.",
        "Po przekształceniu: $x^2 - 2xy + y^2 + a(y - x) > 0$, czyli $(x - y)^2 + a(y - x) > 0$.",
        "$(x - y)^2 > 0$ (bo $x \\ne y$) i $a(y - x) > 0$ (bo $a > 0$, $y > x$) – suma liczb dodatnich jest dodatnia, co kończy dowód.",
      ],
      { format: "proof" },
    ),
  ],
  [
    "9",
    open(
      "9",
      "Dany jest trójkąt równoramienny $ABC$, w którym $|AC| = |BC|$. Na ramieniu $AC$ tego trójkąta wybrano punkt $M$ ($M \\ne A$ i $M \\ne C$), a na ramieniu $BC$ wybrano punkt $N$, w taki sposób, że $|AM| = |CN|$. Przez punkty $M$ i $N$ poprowadzono proste prostopadłe do podstawy $AB$ tego trójkąta, które wyznaczają na niej punkty $S$ i $T$. Udowodnij, że $|ST| = \\frac{1}{2}|AB|$.",
      [],
      [
        "Niech $\\alpha$ – kąt przy podstawie. W trójkątach prostokątnych $ASM$ i $BTN$: $|AS| = |AM|\\cos\\alpha$, $|BT| = |BN|\\cos\\alpha$.",
        "$|BN| = |BC| - |CN| = |AC| - |AM|$, więc $|AS| + |BT| = |AC|\\cos\\alpha = \\frac{1}{2}|AB|$ (rzut ramienia na podstawę to połowa podstawy).",
        "$|ST| = |AB| - |AS| - |BT| = |AB| - \\frac{1}{2}|AB| = \\frac{1}{2}|AB|$.",
      ],
      { format: "proof", figure: F9 },
    ),
  ],
  [
    "10",
    open(
      "10",
      "Punkt $D$ leży na boku $AB$ trójkąta $ABC$ oraz $|AC| = 16$, $|AD| = 6$, $|CD| = 14$ i $|BC| = |BD|$. Oblicz obwód trójkąta $ABC$.",
      ["120"],
      [
        "Twierdzenie cosinusów w trójkącie $ADC$: $\\cos\\angle ADC = \\frac{36 + 196 - 256}{2 \\cdot 6 \\cdot 14} = -\\frac{1}{7}$.",
        "Kąty $ADC$ i $BDC$ są przyległe, więc $\\cos\\angle BDC = \\frac{1}{7}$.",
        "Niech $x = |BC| = |BD|$. W trójkącie $BDC$: $x^2 = x^2 + 14^2 - 2 \\cdot 14 \\cdot x \\cdot \\frac{1}{7}$, czyli $4x = 196$, $x = 49$.",
        "Obwód: $|AB| + |BC| + |AC| = 55 + 49 + 16 = 120$.",
      ],
      { answerLabel: "L =" },
    ),
  ],
  [
    "11",
    open(
      "11",
      "Dane są okręgi o równaniach $x^2 + y^2 - 12x - 8y + 43 = 0$ i $x^2 + y^2 - 2ax + 4y + a^2 - 77 = 0$. Wyznacz wszystkie wartości parametru $a$, dla których te okręgi mają dokładnie jeden punkt wspólny. Rozważ wszystkie przypadki.\n\n(W aplikacji wpisz wszystkie wartości $a$, oddzielone średnikiem.)",
      ["6 - 6√3; 6; 6 + 6√3"],
      [
        "Środki i promienie: $S_1 = (6, 4)$, $r_1 = 3$ oraz $S_2 = (a, -2)$, $r_2 = 9$.",
        "Okręgi są styczne zewnętrznie, gdy $|S_1 S_2| = r_1 + r_2 = 12$, albo wewnętrznie, gdy $|S_1 S_2| = r_2 - r_1 = 6$.",
        "Styczność zewnętrzna: $(a - 6)^2 + 36 = 144$.",
        "$(a - 6)^2 = 108$, więc $a = 6 - 6\\sqrt{3}$ lub $a = 6 + 6\\sqrt{3}$.",
        "Styczność wewnętrzna: $(a - 6)^2 + 36 = 36$.",
        "$a = 6$.",
      ],
      { answerLabel: "a =" },
    ),
  ],
  [
    "12",
    open(
      "12",
      "Trzywyrazowy ciąg $(a, b, c)$ o wyrazach dodatnich jest arytmetyczny, natomiast ciąg $\\left(\\frac{1}{a}, \\frac{2}{3b}, \\frac{1}{2a + 2b + c}\\right)$ jest geometryczny. Oblicz iloraz ciągu geometrycznego.",
      ["1/3"],
      [
        "Ciąg arytmetyczny: $2b = a + c$, czyli $c = 2b - a$ (wtedy $2a + 2b + c = a + 4b$).",
        "Ciąg geometryczny: $\\left(\\frac{2}{3b}\\right)^2 = \\frac{1}{a} \\cdot \\frac{1}{a + 4b}$.",
        "Stąd $4a(a + 4b) = 9b^2$, czyli $4a^2 + 16ab - 9b^2 = 0$.",
        "$(2a - b)(2a + 9b) = 0$; wyrazy są dodatnie, więc $b = 2a$.",
        "Iloraz: $q = \\frac{2}{3b} : \\frac{1}{a} = \\frac{2a}{3b}$.",
        "$q = \\frac{2a}{6a} = \\frac{1}{3}$.",
      ],
      { answerLabel: "q =" },
    ),
  ],
  [
    "13",
    open(
      "13",
      "Wielomian określony wzorem $W(x) = 2x^3 + (m^3 + 2)x^2 - 11x - 2(2m + 1)$ jest podzielny przez dwumian $(x - 2)$ oraz przy dzieleniu przez dwumian $(x + 1)$ daje resztę $6$. Oblicz $m$ i dla wyznaczonej wartości $m$ rozwiąż nierówność $W(x) \\le 0$.\n\n(W aplikacji wpisz zbiór rozwiązań nierówności.)",
      ["(-∞, -3] ∪ [-1/2, 2]"],
      [
        "$W(2) = 0$: $4m^3 - 4m = 0$, czyli $m \\in \\{-1, 0, 1\\}$.",
        "$W(-1) = 6$: $m^3 - 4m + 9 = 6$, czyli $m^3 - 4m + 3 = 0$, $(m - 1)(m^2 + m - 3) = 0$.",
        "Oba warunki spełnia tylko $m = 1$.",
        "$W(x) = 2x^3 + 3x^2 - 11x - 6 = (x - 2)(2x^2 + 7x + 3)$.",
        "Pierwiastki: $-3$, $-\\frac{1}{2}$, $2$, czyli $W(x) = (x - 2)(2x + 1)(x + 3)$.",
        "$W(x) \\le 0$ dla $x \\in (-\\infty, -3\\rangle \\cup \\left\\langle -\\frac{1}{2}, 2\\right\\rangle$.",
      ],
      { answerLabel: "x \\in" },
    ),
  ],
  [
    "14",
    open(
      "14",
      "Rozwiąż równanie\n\n$$(\\cos x)\\left[\\sin\\left(x - \\frac{\\pi}{3}\\right) + \\sin\\left(x + \\frac{\\pi}{3}\\right)\\right] = \\frac{1}{2}\\sin x$$\n\n(W aplikacji wpisz rozwiązania z przedziału $\\langle 0, 2\\pi)$, oddzielone średnikiem.)",
      ["0; π/3; π; 5π/3"],
      [
        "$\\sin\\left(x - \\frac{\\pi}{3}\\right) + \\sin\\left(x + \\frac{\\pi}{3}\\right) = 2\\sin x\\cos\\frac{\\pi}{3} = \\sin x$, więc równanie ma postać $\\cos x \\sin x = \\frac{1}{2}\\sin x$.",
        "$\\sin x \\left(\\cos x - \\frac{1}{2}\\right) = 0$, czyli $\\sin x = 0$ lub $\\cos x = \\frac{1}{2}$.",
        "$\\sin x = 0 \\iff x = k\\pi$, $k \\in \\mathbb{Z}$.",
        "$\\cos x = \\frac{1}{2} \\iff x = -\\frac{\\pi}{3} + 2k\\pi$ lub $x = \\frac{\\pi}{3} + 2k\\pi$; razem z poprzednim – wszystkie rozwiązania.",
      ],
      { answerLabel: "x =" },
    ),
  ],
  [
    "15",
    open(
      "15",
      "Rozważmy wszystkie graniastosłupy prawidłowe trójkątne o objętości $V = 2$. Wyznacz długości krawędzi tego z rozważanych graniastosłupów, którego pole powierzchni całkowitej jest najmniejsze. Oblicz to najmniejsze pole.\n\n(W aplikacji wpisz krawędź podstawy, wysokość i pole, oddzielone średnikiem.)",
      ["2; 2√3/3; 6√3"],
      [
        "Krawędź podstawy $a$, wysokość $h$: $\\frac{a^2\\sqrt{3}}{4} \\cdot h = 2$, więc $h = \\frac{8\\sqrt{3}}{3a^2}$.",
        "Pole całkowite: $P(a) = \\frac{a^2\\sqrt{3}}{2} + 3ah = \\frac{\\sqrt{3}}{2}a^2 + \\frac{8\\sqrt{3}}{a}$.",
        "Dziedzina: $a \\in (0, +\\infty)$.",
        "$P'(a) = \\sqrt{3}a - \\frac{8\\sqrt{3}}{a^2} = \\frac{\\sqrt{3}(a^3 - 8)}{a^2}$.",
        "$P'(a) = 0$ dla $a = 2$; $P'(a) < 0$ na $(0, 2)$, $P'(a) > 0$ na $(2, +\\infty)$ – w $a = 2$ jest minimum (najmniejsza wartość).",
        "Krawędzie: podstawy $a = 2$, boczna $h = \\frac{8\\sqrt{3}}{12} = \\frac{2\\sqrt{3}}{3}$.",
        "Najmniejsze pole: $P(2) = 2\\sqrt{3} + 4\\sqrt{3} = 6\\sqrt{3}$.",
      ],
      { answerLabel: "a;\\ h;\\ P =" },
    ),
  ],
];

export const CKE_2019_MAJ_R: ExamSheet = {
  id: "cke-2019-maj-r",
  kind: "cke",
  year: 2019,
  session: "maj",
  title: "Matura maj 2019",
  subtitle: "Oficjalny arkusz CKE · poziom rozszerzony · formuła 2015",
  level: "rozszerzony",
  durationMin: 180,
  tasks: TASKS.map(([, task]) => task),
  numbers: TASKS.map(([n]) => n),
  pdf: {
    exam: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/matematyka/MMA-R1_1P-192.pdf",
    solutions: "https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2015/Arkusze_egzaminacyjne/2019/formula_od_2015/Zasady_oceniania/MMA-R1_1P-192_model.pdf",
  },
};

export const TOPICS_2019_MAJ_R: Record<string, string> = {
  "1": "logarytmy", "2": "rz-trygonometria", "3": "przeksztalcenia-wykresow", "4": "rz-prawdopodobienstwo", "5": "rz-granice",
  "6": "rz-kombinatoryka", "7": "rz-pochodna", "8": "wzory-skroconego-mnozenia", "9": "rz-planimetria", "10": "rz-planimetria",
  "11": "rz-geometria-analityczna", "12": "ciagi", "13": "rz-wielomiany", "14": "rz-trygonometria", "15": "rz-pochodna",
};

const h = (hints: string[], trap?: string): CkeHelp => (trap ? { hints, trap } : { hints });

export const HELP_2019_MAJ_R: Record<string, CkeHelp> = {
  [id("1")]: h(["$\\log_{\\frac{1}{x}} y = -\\log_x y$ – odwrócenie podstawy zmienia znak.", "$\\log_x y \\cdot \\log_y x = 1$ (wzór na zamianę podstawy)."]),
  [id("2")]: h(["$\\cos^2\\alpha - \\sin^2\\alpha$ to wzór na $\\cos 2\\alpha$.", "$\\cos 210^\\circ = \\cos(180^\\circ + 30^\\circ)$ – w III ćwiartce cosinus jest ujemny."]),
  [id("3")]: h(["Sprawdź każdy wzór w punktach $A$, $B$, $C$ i $D$.", "Wartość bezwzględna z całego wyrażenia odbija ujemną część wykresu do góry."]),
  [id("4")]: h(["$P(B) = 1 - P(B')$.", "$P(A | B) = \\frac{P(A \\cap B)}{P(B)}$."]),
  [id("5")]: h(["Policz granicę każdego ułamka osobno – liczą się najwyższe potęgi.", "$\\frac{9}{7} - \\frac{1}{3}$ zamień na ułamek dziesiętny."]),
  [id("6")]: h(["Ile jest takich liczb i ile razy każda cyfra stoi na danej pozycji?", "Na każdej pozycji suma cyfr to $24 \\cdot 25$; pozycje mają wagi $10\\,000, 1000, 100, 10, 1$."]),
  [id("7")]: h(["Współczynnik kierunkowy stycznej to pochodna w punkcie styczności.", "Styczna przechodzi przez $P$ – podstaw współrzędne do $y = ax + b$."]),
  [id("10")]: h(["Z trójkąta $ADC$ policz $\\cos\\angle ADC$ (twierdzenie cosinusów).", "Kąty $ADC$ i $BDC$ są przyległe: $\\cos\\angle BDC = -\\cos\\angle ADC$."]),
  [id("11")]: h(["Sprowadź oba równania do postaci kanonicznej – odczytaj środki i promienie.", "Jeden punkt wspólny: odległość środków to suma albo różnica promieni."]),
  [id("12")]: h(["Z ciągu arytmetycznego wyraź $c$ przez $a$ i $b$.", "Warunek ciągu geometrycznego prowadzi do równania kwadratowego jednorodnego w $a$ i $b$."]),
  [id("13")]: h(["Podzielność przez $(x - 2)$: $W(2) = 0$; reszta $6$ z dzielenia przez $(x + 1)$: $W(-1) = 6$.", "Dla znalezionego $m$ podziel $W(x)$ przez $(x - 2)$ i rozłóż trójmian."]),
  [id("14")]: h(["Suma sinusów: $\\sin\\alpha + \\sin\\beta = 2\\sin\\frac{\\alpha + \\beta}{2}\\cos\\frac{\\alpha - \\beta}{2}$.", "Nie dziel przez $\\sin x$ – wyłącz go przed nawias."]),
  [id("15")]: h(["Z objętości wyraź wysokość przez krawędź podstawy $a$.", "Zapisz pole całkowite jako funkcję $a$ i znajdź jej minimum pochodną."]),
};
