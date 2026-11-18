import type { Plot } from "@/types/plot";
import type { TopicContent } from "@/types/topic";

// Jedna funkcja do wszystkich zadań: dziedzina ⟨-4, 5⟩, zbiór wartości ⟨-2, 2⟩,
// miejsca zerowe -3, 2, 4, stała na ⟨-2, 1⟩.
const f: Plot = {
  x: [-5, 6],
  y: [-3, 3],
  lines: [[[-4, -2], [-2, 2], [1, 2], [3, -2], [5, 2]]],
  dots: [{ at: [-4, -2] }, { at: [5, 2] }],
};

const PROMPT = "Na rysunku przedstawiono wykres funkcji $f$.";

const content: TopicContent = {
  theory: [
    {
      title: "Jak czytać wykres: $f(a)$",
      body:
        "Wykres funkcji to zbiór punktów $(x, f(x))$: pierwsza współrzędna to argument, druga – wartość funkcji.\n\n" +
        "Żeby odczytać $f(a)$: znajdź $a$ na osi $OX$, idź pionowo do wykresu, a potem poziomo do osi $OY$ – tam jest wartość.\n\n" +
        "Na rysunku (ta sama funkcja we wszystkich krokach tej lekcji): $f(-3) = 0$, $f(0) = 2$, $f(3) = -2$.",
      plot: {
        ...f,
        guides: [
          [
            [3, 0],
            [3, -2],
            [0, -2],
          ],
        ],
        dots: [...(f.dots ?? []), { at: [3, -2] }, { at: [0, 2] }],
      },
      check: {
        id: "wf-t1",
        figure: f,
        prompt: "Na rysunku przedstawiono wykres funkcji $f$ – łamaną przez punkty $(-4, -2)$, $(-2, 2)$, $(1, 2)$, $(3, -2)$, $(5, 2)$. Ile wynosi $f(4)$?",
        options: { A: "$0$", B: "$2$", C: "$-2$", D: "$4$" },
        correct: "A",
        explanation: "Między $(3, -2)$ i $(5, 2)$ wykres przecina oś $OX$ w połowie – w $x = 4$, więc $f(4) = 0$.",
        trap: "$f(4)$ to wartość (wysokość wykresu nad $x = 4$), a nie sam argument $4$.",
      },
    },
    {
      title: "Dziedzina i zbiór wartości",
      body:
        "• **Dziedzina** – wszystkie argumenty, czyli „cień” wykresu na osi $OX$: od skrajnego lewego do skrajnego prawego punktu. Tu: $\\langle -4, 5\\rangle$.\n\n" +
        "• **Zbiór wartości** – „cień” na osi $OY$: od najniższego do najwyższego punktu. Tu: $\\langle -2, 2\\rangle$.\n\n" +
        "Kółka na końcach: pełne – punkt należy do wykresu (nawias domknięty), puste – nie należy (nawias otwarty).",
      plot: f,
      check: {
        id: "wf-t2",
        figure: f,
        prompt: "Zbiorem wartości funkcji $f$ z rysunku jest:",
        options: { A: "$\\langle -2, 2\\rangle$", B: "$\\langle -4, 5\\rangle$", C: "$\\langle -3, 4\\rangle$", D: "$(-2, 2)$" },
        correct: "A",
        explanation: "Najniżej wykres sięga $y = -2$, najwyżej $y = 2$, a oba punkty należą do wykresu.",
        trap: "$\\langle -4, 5\\rangle$ to dziedzina – odczytana z osi $OX$, nie $OY$.",
      },
    },
    {
      title: "Miejsca zerowe",
      body:
        "Miejsce zerowe to argument, dla którego $f(x) = 0$ – czyli punkt, w którym wykres przecina oś $OX$ (albo jej dotyka).\n\n" +
        "Podajesz **samą liczbę** $x$, a nie punkt: miejscem zerowym jest $-3$, a nie $(-3, 0)$.\n\n" +
        "Na wykresie z tej lekcji miejsca zerowe to $-3$, $2$ i $4$.",
      plot: { ...f, dots: [...(f.dots ?? []), { at: [-3, 0] }, { at: [2, 0] }, { at: [4, 0] }] },
      check: {
        id: "wf-t3",
        prompt: "Funkcja $f$ ma miejsca zerowe $-3$, $2$ i $4$. Które zdanie jest prawdziwe?",
        options: { A: "$f(2) = 0$", B: "$f(0) = 2$ oznacza, że $2$ jest miejscem zerowym", C: "$f(-3) = 2$", D: "Punkt $(0, -3)$ należy do wykresu" },
        correct: "A",
        explanation: "Miejsce zerowe $2$ oznacza dokładnie tyle, że $f(2) = 0$.",
        trap: "$f(0)$ to punkt przecięcia z osią $OY$, a nie miejsce zerowe.",
      },
    },
    {
      title: "Znak funkcji – nad osią i pod osią",
      body:
        "• $f(x) > 0$ – wykres **nad** osią $OX$,\n\n" +
        "• $f(x) < 0$ – wykres **pod** osią $OX$.\n\n" +
        "Odpowiedź to przedziały argumentów (z osi $OX$!). Miejsca zerowe nie należą do zbioru, gdy nierówność jest ostra.\n\n" +
        "Na rysunku: $f(x) > 0$ dla $x \\in (-3, 2) \\cup (4, 5\\rangle$, a $f(x) < 0$ dla $x \\in \\langle -4, -3) \\cup (2, 4)$.",
      plot: f,
      check: {
        id: "wf-t4",
        figure: f,
        prompt: "Funkcja $f$ z rysunku przyjmuje wartości ujemne dla:",
        options: {
          A: "$x \\in \\langle -4, -3) \\cup (2, 4)$",
          B: "$x \\in (-3, 2) \\cup (4, 5\\rangle$",
          C: "$x \\in \\langle -2, 0)$",
          D: "$x \\in (-4, 4)$",
        },
        correct: "A",
        explanation: "Pod osią $OX$ wykres jest od $-4$ do $-3$ oraz od $2$ do $4$ (bez miejsc zerowych).",
        trap: "$\\langle -2, 0)$ to wartości $y$ – a pytanie dotyczy argumentów $x$.",
      },
    },
    {
      title: "Monotoniczność",
      body:
        "Czytaj wykres **od lewej do prawej**, jak tekst:\n\n" +
        "• idzie w górę – funkcja rosnąca,\n\n" +
        "• idzie w dół – malejąca,\n\n" +
        "• biegnie poziomo – stała.\n\n" +
        "Przedziały monotoniczności podajesz zawsze dla $x$ (z osi $OX$). Tu: rosnąca na $\\langle -4, -2\\rangle$ i $\\langle 3, 5\\rangle$, stała na $\\langle -2, 1\\rangle$, malejąca na $\\langle 1, 3\\rangle$.",
      plot: f,
      check: {
        id: "wf-t5",
        figure: f,
        prompt: "Funkcja $f$ z rysunku jest malejąca w przedziale:",
        options: { A: "$\\langle 1, 3\\rangle$", B: "$\\langle -2, 2\\rangle$", C: "$\\langle -4, -2\\rangle$", D: "$\\langle 2, -2\\rangle$" },
        correct: "A",
        explanation: "Od $x = 1$ do $x = 3$ wykres opada z $2$ do $-2$.",
        trap: "$\\langle 2, -2\\rangle$ to zakres wartości $y$ (w dodatku źle zapisany) – monotoniczność podaje się dla $x$.",
      },
    },
    {
      title: "Ile rozwiązań ma $f(x) = k$",
      body:
        "Równanie $f(x) = k$ rozwiązujesz rysunkiem: narysuj poziomą prostą $y = k$ i policz jej punkty wspólne z wykresem. Każdy punkt to jedno rozwiązanie.\n\n" +
        "Na rysunku prosta $y = 1$ przecina wykres trzy razy – równanie $f(x) = 1$ ma $3$ rozwiązania.\n\n" +
        "Gdy prosta pokrywa się z poziomym odcinkiem wykresu (tu $y = 2$ na $\\langle -2, 1\\rangle$), rozwiązań jest nieskończenie wiele.",
      plot: {
        ...f,
        guides: [
          [
            [-5, 1],
            [6, 1],
          ],
        ],
      },
      check: {
        id: "wf-t6",
        figure: f,
        prompt: "Ile rozwiązań ma równanie $f(x) = -2$ dla funkcji z rysunku?",
        options: { A: "$2$", B: "$1$", C: "$3$", D: "$0$" },
        correct: "A",
        explanation: "Prosta $y = -2$ dotyka wykresu w dwóch punktach: $(-4, -2)$ i $(3, -2)$.",
        trap: "Pełne kółko na lewym końcu oznacza, że punkt $(-4, -2)$ też się liczy.",
      },
    },
    {
      title: "Punkt na wykresie wzoru",
      body:
        "Gdy funkcja jest dana wzorem, a nie rysunkiem, sprawdzasz punkt rachunkiem: punkt $(a, b)$ należy do wykresu, gdy $f(a) = b$.\n\n" +
        "Podstaw pierwszą współrzędną do wzoru i porównaj wynik z drugą.\n\n" +
        "Tak samo działa szukanie parametru: „wykres przechodzi przez punkt $(2, 5)$” to równanie $f(2) = 5$.",
      example: {
        prompt: "Czy punkt $P = (2, 5)$ należy do wykresu funkcji $f(x) = 3x - 1$?",
        solution: "$f(2) = 3 \\cdot 2 - 1 = 5$.\nWynik jest równy drugiej współrzędnej, więc punkt należy do wykresu.",
      },
      check: {
        id: "wf-t7",
        prompt: "Do wykresu funkcji $f(x) = x^2 - 3$ należy punkt:",
        options: { A: "$(2, 1)$", B: "$(1, 2)$", C: "$(-2, -7)$", D: "$(0, 3)$" },
        correct: "A",
        explanation: "$f(2) = 4 - 3 = 1$ – zgadza się z drugą współrzędną.",
        trap: "$(1, 2)$ – zamienione współrzędne: najpierw $x$, potem $y$.",
      },
    },
  ],
  formulas: [
    { label: "Miejsce zerowe", tex: "f(x_0) = 0" },
    { label: "Funkcja rosnąca", tex: "x_1 < x_2 \\Rightarrow f(x_1) < f(x_2)" },
    { label: "Funkcja malejąca", tex: "x_1 < x_2 \\Rightarrow f(x_1) > f(x_2)" },
    { label: "Punkt wykresu", tex: "(x, y) \\in \\text{wykres } f \\iff y = f(x)" },
  ],
  traps: [
    "Dziedzina – oś $OX$, zbiór wartości – oś $OY$.",
    "Monotoniczność podajesz dla argumentów $x$, nie dla wartości.",
    "Puste kółko = punkt nie należy, więc nawias okrągły.",
  ],
  openTasks: [
    {
      id: "wf-o1",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Na rysunku przedstawiono wykres funkcji $f$. Oblicz $f(-3) + f(3)$.",
      figure: f,
      answers: ["-2"],
      hints: ["Odczytaj wysokość wykresu nad punktami $x = -3$ i $x = 3$."],
      solution: [
        { step: "Odczytanie: $f(-3) = 0$ (miejsce zerowe), $f(3) = -2$.", points: 1 },
        { step: "Obliczenie: $0 + (-2) = -2$.", points: 1 },
      ],
    },
    {
      id: "wf-o2",
      difficulty: "sredni",
      points: 2,
      prompt: "Na rysunku przedstawiono wykres funkcji $f$. Ile rozwiązań ma równanie $f(x) = -1$?",
      figure: f,
      answers: ["3"],
      hints: ["Narysuj w brudnopisie poziomą prostą $y = -1$ i policz punkty wspólne z wykresem."],
      solution: [
        { step: "Narysowanie prostej $y = -1$.", points: 1 },
        { step: "Policzenie punktów przecięcia z wykresem: $3$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "wf-p1",
        prompt: `${PROMPT} Wartość $f(0)$ jest równa:`,
        figure: f,
        options: { A: "$2$", B: "$0$", C: "$-3$", D: "$1$" },
        correct: "A",
        hints: [
          "Znajdź punkt wykresu leżący na osi $OY$, czyli dla $x = 0$.",
          "Oś $OY$ to pionowa linia w $x = 0$. Na jakiej wysokości przecina ją wykres?",
        ],
        explanation: "Dla $x = 0$ wykres jest na wysokości $y = 2$.",
        trap: "$f(0)$ to wartość dla $x = 0$, a nie miejsce zerowe. Miejsce zerowe to $x$, dla którego $f(x) = 0$.",
      },
      {
        id: "wf-p2",
        prompt: `${PROMPT} Dziedziną funkcji $f$ jest:`,
        figure: f,
        options: {
          A: "$\\langle -4, 5 \\rangle$",
          B: "$\\langle -2, 2 \\rangle$",
          C: "$(-4, 5)$",
          D: "$\\langle -3, 4 \\rangle$",
        },
        correct: "A",
        hints: [
          "Dziedzinę odczytujesz z osi $OX$. Kółka na końcach są pełne.",
          "Wykres zaczyna się w $x = -4$ i kończy w $x = 5$. Kółka są zamalowane, więc końce należą.",
        ],
        explanation: "Wykres zaczyna się w $x = -4$ i kończy w $x = 5$; oba końce należą do wykresu.",
        trap: "Dziedzina to oś $OX$, zbiór wartości – oś $OY$. Zamiana osi to klasyczny błąd za darmo.",
      },
      {
        id: "wf-p3",
        prompt: `${PROMPT} Ile miejsc zerowych ma funkcja $f$?`,
        figure: f,
        options: { A: "$3$", B: "$2$", C: "$1$", D: "$4$" },
        correct: "A",
        hints: [
          "Policz, ile razy wykres przecina oś $OX$.",
          "Wypisz punkty przecięcia z osią $OX$: jeden po lewej i dwa po prawej stronie.",
        ],
        explanation: "Wykres przecina oś $OX$ w punktach $-3$, $2$ i $4$.",
      },
    ],
    sredni: [
      {
        id: "wf-s1",
        prompt: `${PROMPT} Zbiorem wartości funkcji $f$ jest:`,
        figure: f,
        options: {
          A: "$\\langle -2, 2 \\rangle$",
          B: "$\\langle -4, 5 \\rangle$",
          C: "$\\langle -3, 4 \\rangle$",
          D: "$\\langle 0, 2 \\rangle$",
        },
        correct: "A",
        explanation: "Najniżej wykres schodzi do $y = -2$, najwyżej sięga $y = 2$.",
      },
      {
        id: "wf-s2",
        prompt: `${PROMPT} Funkcja $f$ jest malejąca w przedziale:`,
        figure: f,
        options: {
          A: "$\\langle 1, 3 \\rangle$",
          B: "$\\langle -2, 1 \\rangle$",
          C: "$\\langle -4, -2 \\rangle$",
          D: "$\\langle -2, 2 \\rangle$",
        },
        correct: "A",
        explanation: "Między $x = 1$ a $x = 3$ wykres opada z $2$ do $-2$.",
        trap: "Przedziały monotoniczności podajesz na osi $OX$. $\\langle -2, 2 \\rangle$ kusi, bo to wartości – ale to nie te przedziały.",
      },
      {
        id: "wf-s3",
        prompt: `${PROMPT} Równanie $f(x) = 2$ ma:`,
        figure: f,
        options: {
          A: "nieskończenie wiele rozwiązań",
          B: "dokładnie jedno rozwiązanie",
          C: "dokładnie dwa rozwiązania",
          D: "zero rozwiązań",
        },
        correct: "A",
        explanation: "Na całym odcinku $\\langle -2, 1 \\rangle$ funkcja ma wartość $2$ – to nieskończenie wiele argumentów.",
        trap: "Poziomy odcinek na wysokości $2$ to NIESKOŃCZENIE wiele argumentów, a nie jeden.",
      },
    ],
    zaawansowany: [
      {
        id: "wf-z1",
        prompt: `${PROMPT} Zbiorem rozwiązań nierówności $f(x) > 0$ jest:`,
        figure: f,
        options: {
          A: "$(-3, 2) \\cup (4, 5\\rangle$",
          B: "$(-3, 2) \\cup (4, 5)$",
          C: "$\\langle -3, 2 \\rangle \\cup \\langle 4, 5 \\rangle$",
          D: "$(-4, -3) \\cup (2, 4)$",
        },
        correct: "A",
        explanation: "Nad osią $OX$ wykres jest dla $x \\in (-3, 2)$ oraz $x \\in (4, 5\\rangle$ – punkt $(5, 2)$ należy do wykresu.",
        trap: "Pilnuj końców: punkt $(5, 2)$ należy do wykresu, więc przy $5$ nawias jest ostry. W miejscach zerowych $f(x) = 0$, więc tam nawiasy są otwarte.",
      },
      {
        id: "wf-z2",
        prompt: `${PROMPT} Równanie $f(x) = 1$ ma dokładnie:`,
        figure: f,
        options: { A: "$3$ rozwiązania", B: "$2$ rozwiązania", C: "$1$ rozwiązanie", D: "$4$ rozwiązania" },
        correct: "A",
        explanation: "Prosta $y = 1$ przecina wykres trzy razy: na odcinkach rosnącym, malejącym i ostatnim rosnącym.",
      },
      {
        id: "wf-z3",
        prompt: `${PROMPT} Suma wszystkich miejsc zerowych funkcji $f$ jest równa:`,
        figure: f,
        options: { A: "$3$", B: "$0$", C: "$9$", D: "$-1$" },
        correct: "A",
        explanation: "$-3 + 2 + 4 = 3$.",
      },
    ],
  },
};

export default content;
