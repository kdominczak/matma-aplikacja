import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Wykres to prosta, $b$ to start na osi $OY$",
      body:
        "Funkcja liniowa ma wzór $f(x) = ax + b$, a jej wykres jest prostą.\n\n" +
        "Wyraz wolny $b$ odczytasz od razu: to wartość dla $x = 0$, czyli punkt przecięcia z osią $OY$ – $(0, b)$.\n\n" +
        "Na rysunku: $y = 2x + 1$ przecina oś $OY$ w $(0, 1)$, a $y = -x + 3$ – w $(0, 3)$.",
      plot: {
        x: [-3, 4],
        y: [-3, 6],
        lines: [
          [
            [-2, -3],
            [2.5, 6],
          ],
          [
            [-3, 6],
            [4, -1],
          ],
        ],
        dots: [{ at: [0, 1] }, { at: [0, 3] }],
      },
      check: {
        id: "fl-t1",
        prompt: "Wykres funkcji $f(x) = -3x + 5$ przecina oś $OY$ w punkcie:",
        options: { A: "$(0, 5)$", B: "$(5, 0)$", C: "$(0, -3)$", D: "$\\left(\\frac{5}{3}, 0\\right)$" },
        correct: "A",
        explanation: "$f(0) = 5$, więc punkt przecięcia z osią $OY$ to $(0, 5)$.",
        trap: "$\\left(\\frac{5}{3}, 0\\right)$ to przecięcie z osią $OX$ (miejsce zerowe), a pytanie dotyczy osi $OY$.",
      },
    },
    {
      title: "Współczynnik $a$ – nachylenie",
      body:
        "$a$ mówi, **o ile zmienia się $y$, gdy $x$ rośnie o $1$**. W $y = 2x + 1$ każdy krok w prawo to dwa kroki w górę.\n\n" +
        "• $a > 0$ – funkcja rosnąca (prosta idzie w górę),\n\n" +
        "• $a < 0$ – malejąca (w dół),\n\n" +
        "• $a = 0$ – stała (pozioma prosta $y = b$).\n\n" +
        "Im większe $|a|$, tym bardziej stroma prosta. Gdy w $a$ jest parametr, warunek „rosnąca” to po prostu nierówność $a > 0$.",
      example: {
        prompt: "Dla jakich $m$ funkcja $f(x) = (2m - 6)x + 1$ jest rosnąca?",
        solution: "Rosnąca, gdy współczynnik przy $x$ jest dodatni:\n$2m - 6 > 0$\n$m > 3$.",
      },
      check: {
        id: "fl-t2",
        prompt: "Funkcja $f(x) = (3 - m)x + 2$ jest malejąca dla:",
        options: { A: "$m > 3$", B: "$m < 3$", C: "$m = 3$", D: "$m > -3$" },
        correct: "A",
        explanation: "Malejąca, gdy $3 - m < 0$, czyli $m > 3$.",
        trap: "$m < 3$ daje $3 - m > 0$ – funkcję rosnącą.",
      },
    },
    {
      title: "Miejsce zerowe",
      body:
        "Miejsce zerowe to $x$, dla którego $f(x) = 0$ – tam prosta przecina oś $OX$. Rozwiązujesz równanie $ax + b = 0$:\n\n" +
        "$$x_0 = -\\frac{b}{a} \\quad (a \\ne 0)$$\n\n" +
        "Funkcja stała $f(x) = b$ z $b \\ne 0$ nie ma miejsc zerowych, a $f(x) = 0$ ma ich nieskończenie wiele.",
      example: {
        prompt: "Wyznacz miejsce zerowe funkcji $f(x) = -\\frac{1}{2}x + 4$.",
        solution: "$-\\frac{1}{2}x + 4 = 0$\n$-\\frac{1}{2}x = -4$\n$x = 8$.",
      },
      check: {
        id: "fl-t3",
        prompt: "Miejscem zerowym funkcji $f(x) = 4x + 2$ jest:",
        options: { A: "$-\\frac{1}{2}$", B: "$2$", C: "$-2$", D: "$\\frac{1}{2}$" },
        correct: "A",
        explanation: "$4x + 2 = 0$, więc $x = -\\frac{2}{4} = -\\frac{1}{2}$.",
        trap: "$2$ to $f(0)$, czyli przecięcie z osią $OY$, nie z $OX$.",
      },
    },
    {
      title: "Współczynnik $a$ z dwóch punktów",
      body:
        "Gdy prosta przechodzi przez punkty $(x_1, y_1)$ i $(x_2, y_2)$:\n\n" +
        "$$a = \\frac{y_2 - y_1}{x_2 - x_1}$$\n\n" +
        "To „zmiana $y$ przez zmianę $x$” – ile w górę (albo w dół) na każdy krok w prawo. Na rysunku od $(1, 3)$ do $(3, 7)$: $2$ kroki w prawo i $4$ w górę, więc $a = \\frac{4}{2} = 2$.\n\n" +
        "Pilnuj kolejności: w liczniku i w mianowniku odejmuj w tej samej kolejności punktów.",
      plot: {
        x: [-3, 4],
        y: [-3, 8],
        lines: [
          [
            [-2, -3],
            [3.5, 8],
          ],
        ],
        guides: [
          [
            [1, 3],
            [3, 3],
            [3, 7],
          ],
        ],
        dots: [{ at: [1, 3] }, { at: [3, 7] }],
      },
      check: {
        id: "fl-t4",
        prompt: "Prosta przechodzi przez punkty $(-1, 4)$ i $(2, -2)$. Jej współczynnik kierunkowy jest równy:",
        options: { A: "$-2$", B: "$2$", C: "$-\\frac{1}{2}$", D: "$\\frac{2}{3}$" },
        correct: "A",
        explanation: "$a = \\frac{-2 - 4}{2 - (-1)} = \\frac{-6}{3} = -2$.",
        trap: "$-\\frac{1}{2}$ – odwrócony ułamek (zmiana $x$ przez zmianę $y$).",
      },
    },
    {
      title: "Wzór prostej i parametry z punktów",
      body:
        "Gdy masz już $a$, wyraz wolny $b$ dostaniesz, podstawiając współrzędne dowolnego punktu prostej do $y = ax + b$.\n\n" +
        "Ta sama zasada rozwiązuje zadania z parametrem: „wykres przechodzi przez punkt $(2, 7)$” znaczy $f(2) = 7$ – podstawiasz i rozwiązujesz równanie.",
      example: {
        prompt: "Wyznacz wzór prostej przechodzącej przez punkty $(1, 3)$ i $(3, 7)$.",
        solution:
          "$a = \\frac{7 - 3}{3 - 1} = 2$.\n" +
          "Punkt $(1, 3)$: $3 = 2 \\cdot 1 + b$, więc $b = 1$.\n" +
          "Wzór: $y = 2x + 1$.\n" +
          "Sprawdzenie drugim punktem: $2 \\cdot 3 + 1 = 7$.",
      },
      check: {
        id: "fl-t5",
        prompt: "Wykres funkcji $f(x) = ax + 3$ przechodzi przez punkt $(2, 7)$. Wtedy:",
        options: { A: "$a = 2$", B: "$a = 5$", C: "$a = \\frac{7}{2}$", D: "$a = -2$" },
        correct: "A",
        explanation: "$f(2) = 2a + 3 = 7$, więc $a = 2$.",
        trap: "$\\frac{7}{2}$ – pominięty wyraz wolny $3$.",
      },
    },
    {
      title: "Proste równoległe i prostopadłe",
      body:
        "Dla prostych $y = a_1x + b_1$ i $y = a_2x + b_2$:\n\n" +
        "• **równoległe** – ten sam współczynnik: $a_1 = a_2$,\n\n" +
        "• **prostopadłe** – iloczyn współczynników to $-1$: $a_1 \\cdot a_2 = -1$, czyli $a_2 = -\\frac{1}{a_1}$ (odwróć i zmień znak).\n\n" +
        "Na rysunku: $y = 2x - 1$ i prostopadła do niej $y = -\\frac{1}{2}x + 3$.",
      plot: {
        x: [-2, 7],
        y: [-3, 6],
        lines: [
          [
            [-1, -3],
            [3.5, 6],
          ],
          [
            [-2, 4],
            [7, -0.5],
          ],
        ],
        dots: [{ at: [1.6, 2.2] }],
      },
      example: {
        prompt: "Wyznacz prostą prostopadłą do $y = 2x - 1$, przechodzącą przez punkt $(4, 1)$.",
        solution:
          "Współczynnik prostopadłej: $a = -\\frac{1}{2}$.\n" +
          "$1 = -\\frac{1}{2} \\cdot 4 + b$, więc $b = 3$.\n" +
          "Wzór: $y = -\\frac{1}{2}x + 3$.",
      },
      check: {
        id: "fl-t6",
        prompt: "Prosta prostopadła do prostej $y = 3x + 1$ ma współczynnik kierunkowy:",
        options: { A: "$-\\frac{1}{3}$", B: "$3$", C: "$-3$", D: "$\\frac{1}{3}$" },
        correct: "A",
        explanation: "$3 \\cdot a = -1$, więc $a = -\\frac{1}{3}$.",
        trap: "$-3$ – zmieniony tylko znak, bez odwrócenia; $\\frac{1}{3}$ – tylko odwrócenie, bez zmiany znaku.",
      },
    },
    {
      title: "Kąt nachylenia i zadania z treścią",
      body:
        "Współczynnik kierunkowy to tangens kąta, jaki prosta tworzy z osią $OX$: $a = \\operatorname{tg} \\alpha$. Warto pamiętać:\n\n" +
        "• $\\operatorname{tg} 30° = \\frac{\\sqrt{3}}{3}$, $\\operatorname{tg} 45° = 1$, $\\operatorname{tg} 60° = \\sqrt{3}$.\n\n" +
        "W zadaniach z treścią funkcja liniowa opisuje „opłatę stałą + stawkę”: taksówka za $8$ zł plus $3$ zł za km to $f(x) = 3x + 8$ – " +
        "$a$ to stawka za jednostkę, $b$ – opłata na start.",
      example: {
        prompt: "Abonament kosztuje $30$ zł miesięcznie plus $0{,}5$ zł za każdą minutę. Ile minut rozmawiano, jeśli rachunek wyniósł $85$ zł?",
        solution: "$f(x) = 0{,}5x + 30$.\n$0{,}5x + 30 = 85$\n$0{,}5x = 55$, więc $x = 110$ minut.",
      },
      check: {
        id: "fl-t7",
        prompt: "Prosta $y = \\sqrt{3}x + 2$ tworzy z osią $OX$ kąt:",
        options: { A: "$60°$", B: "$30°$", C: "$45°$", D: "$120°$" },
        correct: "A",
        explanation: "$\\operatorname{tg} \\alpha = \\sqrt{3}$, a to tangens kąta $60°$.",
        trap: "$\\operatorname{tg} 30° = \\frac{\\sqrt{3}}{3}$, nie $\\sqrt{3}$.",
      },
    },
  ],
  formulas: [
    { label: "Wzór funkcji liniowej", tex: "f(x) = ax + b" },
    { label: "Miejsce zerowe", tex: "x_0 = -\\frac{b}{a}, \\quad a \\neq 0" },
    { label: "Współczynnik kierunkowy", tex: "a = \\frac{y_2 - y_1}{x_2 - x_1}" },
    { label: "Proste równoległe", tex: "a_1 = a_2" },
    { label: "Proste prostopadłe", tex: "a_1 \\cdot a_2 = -1" },
  ],
  traps: [
    "Proste prostopadłe: $a_1 \\cdot a_2 = -1$ – odwrotność i zmiana znaku naraz.",
    "Monotoniczność zależy tylko od $a$.",
    "Współczynnik kierunkowy to różnica $y$ przez różnicę $x$ – w tej samej kolejności punktów.",
  ],
  openTasks: [
    {
      id: "fl-o1",
      difficulty: "zaawansowany",
      points: 3,
      prompt: "Wykres funkcji liniowej przechodzi przez punkty $A = (-2, 1)$ i $B = (4, 4)$. Wyznacz miejsce zerowe tej funkcji.",
      answers: ["-4"],
      answerLabel: "x =",
      hints: ["Najpierw oblicz współczynnik kierunkowy $a = \\frac{y_B - y_A}{x_B - x_A}$."],
      solution: [
        { step: "Współczynnik kierunkowy: $a = \\frac{4 - 1}{4 + 2} = \\frac{1}{2}$.", points: 1 },
        { step: "Wyraz wolny z punktu $A$: $1 = \\frac{1}{2} \\cdot (-2) + b$, więc $b = 2$.", points: 1 },
        { step: "Miejsce zerowe: $\\frac{1}{2}x + 2 = 0 \\Rightarrow x = -4$.", points: 1 },
      ],
    },
    {
      id: "fl-o2",
      difficulty: "sredni",
      points: 2,
      prompt: "Dla jakiej wartości $m$ proste $y = (2m - 1)x + 3$ i $y = 5x - 2$ są równoległe?",
      answers: ["3"],
      answerLabel: "m =",
      hints: ["Proste równoległe mają równe współczynniki kierunkowe."],
      solution: [
        { step: "Warunek równoległości: $2m - 1 = 5$.", points: 1 },
        { step: "Rozwiązanie: $m = 3$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "fl-p1",
        prompt: "Miejscem zerowym funkcji $f(x) = 2x - 6$ jest:",
        options: { A: "$-6$", B: "$-3$", C: "$2$", D: "$3$" },
        correct: "D",
        hints: [
          "Rozwiąż równanie $2x - 6 = 0$.",
          "Przenieś $-6$ na drugą stronę: $2x = 6$.",
        ],
        explanation: "$2x - 6 = 0$, więc $x = 3$.",
        trap: "Miejsce zerowe to $x$, a nie $b$. $-6$ to punkt na osi $OY$, nie miejsce zerowe.",
      },
      {
        id: "fl-p2",
        prompt: "Funkcja $f(x) = -3x + 2$ jest:",
        options: { A: "rosnąca", B: "malejąca", C: "stała", D: "rosnąca tylko dla $x > 0$" },
        correct: "B",
        hints: [
          "Spójrz na znak współczynnika przy $x$.",
          "Współczynnik kierunkowy to liczba przy $x$, tutaj $-3$. Co oznacza ujemny?",
        ],
        explanation: "$a = -3 < 0$, więc funkcja jest malejąca.",
        trap: "O monotoniczności decyduje $a$ (liczba przy $x$), a nie wyraz wolny. Dodatnie $2$ nic tu nie zmienia.",
      },
      {
        id: "fl-p3",
        prompt: "Wykres funkcji $f(x) = 4x - 5$ przecina oś $OY$ w punkcie:",
        options: { A: "$(0, -5)$", B: "$(-5, 0)$", C: "$(0, 4)$", D: "$\\left(\\frac{5}{4}, 0\\right)$" },
        correct: "A",
        hints: [
          "Na osi $OY$ mamy $x = 0$ – oblicz $f(0)$.",
          "$f(0) = 4 \\cdot 0 - 5$.",
        ],
        explanation: "$f(0) = -5$, więc punkt $(0, -5)$.",
        trap: "Punkt na osi $OY$ ma $x = 0$, więc zapisujesz go jako $(0, y)$, a nie $(y, 0)$.",
      },
    ],
    sredni: [
      {
        id: "fl-s1",
        prompt: "Prosta przechodzi przez punkty $(0, 1)$ i $(2, 5)$. Jej współczynnik kierunkowy jest równy:",
        options: { A: "$-2$", B: "$\\frac{1}{2}$", C: "$2$", D: "$4$" },
        correct: "C",
        explanation: "$a = \\frac{5 - 1}{2 - 0} = 2$.",
        trap: "W liczniku różnica $y$, w mianowniku różnica $x$. Odwrócenie daje $\\frac{1}{2}$ – prezent dla CKE.",
      },
      {
        id: "fl-s2",
        prompt: "Do wykresu funkcji $f(x) = ax + 3$ należy punkt $(2, 7)$. Wtedy:",
        options: { A: "$a = 2$", B: "$a = 5$", C: "$a = -2$", D: "$a = 4$" },
        correct: "A",
        explanation: "$7 = 2a + 3$, więc $a = 2$.",
      },
      {
        id: "fl-s3",
        prompt: "Prosta równoległa do prostej $y = -2x + 5$, przechodząca przez punkt $(0, 1)$, ma równanie:",
        options: { A: "$y = -2x + 1$", B: "$y = \\frac{1}{2}x + 1$", C: "$y = -2x + 5$", D: "$y = 2x + 1$" },
        correct: "A",
        explanation: "Równoległa ma ten sam współczynnik $a = -2$, a punkt $(0, 1)$ daje $b = 1$.",
      },
    ],
    zaawansowany: [
      {
        id: "fl-z1",
        prompt: "Prosta prostopadła do prostej $y = 3x - 1$, przechodząca przez punkt $(3, 2)$, ma równanie:",
        options: {
          A: "$y = -\\frac{1}{3}x + 3$",
          B: "$y = -\\frac{1}{3}x + 2$",
          C: "$y = 3x - 7$",
          D: "$y = \\frac{1}{3}x + 1$",
        },
        correct: "A",
        explanation: "$a = -\\frac{1}{3}$. Z punktu $(3, 2)$: $2 = -1 + b$, więc $b = 3$.",
        trap: "Prostopadła to odwrotność Z PRZECIWNYM ZNAKIEM: $3 \\to -\\frac{1}{3}$. Samo odwrócenie albo sama zmiana znaku to błąd.",
      },
      {
        id: "fl-z2",
        prompt: "Funkcja $f(x) = (2m - 4)x + 1$ jest malejąca dla:",
        options: { A: "$m < 2$", B: "$m > 2$", C: "$m = 2$", D: "$m < -2$" },
        correct: "A",
        explanation: "Malejąca, gdy $2m - 4 < 0$, czyli $m < 2$.",
        trap: "Funkcja maleje, gdy CAŁY współczynnik $2m - 4$ jest ujemny – nie samo $m$.",
      },
      {
        id: "fl-z3",
        prompt: "Wykres funkcji liniowej przechodzi przez punkty $(-1, 5)$ i $(2, -1)$. Jej miejscem zerowym jest:",
        options: { A: "$\\frac{3}{2}$", B: "$3$", C: "$-\\frac{3}{2}$", D: "$\\frac{2}{3}$" },
        correct: "A",
        explanation: "$a = \\frac{-1 - 5}{2 + 1} = -2$, z punktu $(-1, 5)$: $b = 3$. $-2x + 3 = 0 \\Rightarrow x = \\frac{3}{2}$.",
      },
    ],
  },
};

export default content;
