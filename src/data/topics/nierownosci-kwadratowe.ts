import { sample } from "@/lib/plot";
import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "O co pyta nierówność kwadratowa",
      body:
        "Nierówność $x^2 - x - 6 < 0$ pyta: **dla jakich $x$ parabola $y = x^2 - x - 6$ leży pod osią $OX$?**\n\n" +
        "• znak $>$ (albo $\\ge$) – szukasz części wykresu **nad** osią,\n\n" +
        "• znak $<$ (albo $\\le$) – części **pod** osią.\n\n" +
        "Granice tych części to miejsca zerowe. Na rysunku parabola ma miejsca zerowe $-2$ i $3$: pod osią jest między nimi, nad osią – na zewnątrz.",
      plot: {
        x: [-4, 5],
        y: [-7, 7],
        lines: [sample((x) => x * x - x - 6, -3.2, 4.2)],
        dots: [{ at: [-2, 0] }, { at: [3, 0] }],
      },
      check: {
        id: "nk-t1",
        prompt: "Parabola o ramionach skierowanych w górę ma miejsca zerowe $-1$ i $4$. Wartości ujemne funkcja przyjmuje dla:",
        options: { A: "$x \\in (-1, 4)$", B: "$x \\in (-\\infty, -1) \\cup (4, +\\infty)$", C: "$x \\in (-4, 1)$", D: "$x \\in \\langle -1, 4\\rangle$" },
        correct: "A",
        explanation: "Ramiona w górę – pod osią jest środek paraboli, czyli fragment między miejscami zerowymi, bez nich (wartości ujemne, nie zero).",
        trap: "Przy ramionach w górę wartości ujemne są MIĘDZY pierwiastkami, a dodatnie – na zewnątrz.",
      },
    },
    {
      title: "Metoda w czterech ruchach",
      body:
        "1. Przenieś wszystko na jedną stronę (po drugiej ma zostać $0$).\n\n" +
        "2. Znajdź miejsca zerowe trójmianu (delta albo postać iloczynowa).\n\n" +
        "3. Naszkicuj parabolę: zaznacz pierwiastki na osi i ramiona (w górę, gdy $a > 0$).\n\n" +
        "4. Odczytaj odpowiedni kawałek osi. Przy $\\le$ i $\\ge$ pierwiastki należą do wyniku (nawiasy domknięte), przy $<$ i $>$ – nie.",
      example: {
        prompt: "Rozwiąż nierówność $x^2 - x - 6 \\le 0$.",
        solution:
          "$\\Delta = 1 + 24 = 25$, $\\sqrt{\\Delta} = 5$.\n" +
          "$x_1 = \\frac{1 - 5}{2} = -2$, $x_2 = \\frac{1 + 5}{2} = 3$.\n" +
          "Ramiona w górę, szukamy części pod osią (z miejscami zerowymi).\n" +
          "$x \\in \\langle -2, 3\\rangle$.",
      },
      check: {
        id: "nk-t2",
        prompt: "Zbiorem rozwiązań nierówności $x^2 - 5x + 4 > 0$ jest:",
        options: { A: "$(-\\infty, 1) \\cup (4, +\\infty)$", B: "$(1, 4)$", C: "$(-\\infty, -4) \\cup (-1, +\\infty)$", D: "$\\langle 1, 4\\rangle$" },
        correct: "A",
        explanation: "Pierwiastki: $1$ i $4$ ($1 + 4 = 5$, $1 \\cdot 4 = 4$). Ramiona w górę, nad osią – na zewnątrz pierwiastków.",
        trap: "$(1, 4)$ to rozwiązanie nierówności przeciwnej ($< 0$).",
      },
    },
    {
      title: "Ramiona w dół – wszystko na odwrót",
      body:
        "Gdy $a < 0$, parabola jest „odwrócona”: **nad osią jest środek** (między pierwiastkami), a pod osią – końce.\n\n" +
        "Nie ucz się tabelki „$>$ to na zewnątrz” – zawsze narysuj szkic, wtedy ramiona w dół nie zaskoczą.\n\n" +
        "Można też pomnożyć nierówność przez $-1$ (pamiętając o odwróceniu znaku) i rozwiązywać z ramionami w górę.\n\n" +
        "Na rysunku: $y = -x^2 + 4x + 5$, pierwiastki $-1$ i $5$.",
      plot: {
        x: [-2.5, 6.5],
        y: [-4, 10],
        lines: [sample((x) => -x * x + 4 * x + 5, -1.6, 5.6)],
        dots: [{ at: [-1, 0] }, { at: [5, 0] }],
      },
      example: {
        prompt: "Rozwiąż nierówność $-x^2 + 4x + 5 \\ge 0$.",
        solution:
          "$\\Delta = 16 + 20 = 36$.\n" +
          "$x_1 = \\frac{-4 - 6}{-2} = 5$, $x_2 = \\frac{-4 + 6}{-2} = -1$.\n" +
          "Ramiona w dół – nad osią jest środek.\n" +
          "$x \\in \\langle -1, 5\\rangle$.",
      },
      check: {
        id: "nk-t3",
        prompt: "Zbiorem rozwiązań nierówności $-x^2 + 9 > 0$ jest:",
        options: { A: "$(-3, 3)$", B: "$(-\\infty, -3) \\cup (3, +\\infty)$", C: "$(-\\infty, 3)$", D: "$(-9, 9)$" },
        correct: "A",
        explanation: "Pierwiastki $\\pm 3$, ramiona w dół – nad osią jest środek: $(-3, 3)$. (Inaczej: $9 > x^2$.)",
        trap: "Przy ramionach w dół wartości dodatnie są MIĘDZY pierwiastkami.",
      },
    },
    {
      title: "Bez delty: $x^2 < 9$ i $x^2 - 5x \\ge 0$",
      body:
        "Gdy brakuje wyrazu z $x$ albo wyrazu wolnego, delta jest zbędna:\n\n" +
        "• $x^2 < 9$ – pierwiastki $\\pm 3$, rozwiązanie $(-3, 3)$. **Nie** pisz „$x < \\pm 3$” – to nic nie znaczy,\n\n" +
        "• $x^2 - 5x \\ge 0$ – wyłącz $x$: $x(x - 5) \\ge 0$, pierwiastki $0$ i $5$, rozwiązanie $(-\\infty, 0\\rangle \\cup \\langle 5, +\\infty)$.\n\n" +
        "Największy błąd: dzielenie przez $x$ w $x^2 > 5x$ („$x > 5$”). Nie wiesz, czy $x$ jest dodatni – gubisz połowę rozwiązań.",
      example: {
        prompt: "Rozwiąż nierówność $3x^2 \\le 12x$.",
        solution:
          "$3x^2 - 12x \\le 0$\n" +
          "$3x(x - 4) \\le 0$, pierwiastki $0$ i $4$.\n" +
          "Ramiona w górę, pod osią – środek.\n" +
          "$x \\in \\langle 0, 4\\rangle$.",
      },
      check: {
        id: "nk-t4",
        prompt: "Zbiorem rozwiązań nierówności $x^2 \\ge 16$ jest:",
        options: { A: "$(-\\infty, -4\\rangle \\cup \\langle 4, +\\infty)$", B: "$\\langle 4, +\\infty)$", C: "$\\langle -4, 4\\rangle$", D: "$\\langle 16, +\\infty)$" },
        correct: "A",
        explanation: "$x^2 - 16 \\ge 0$, pierwiastki $\\pm 4$, ramiona w górę – nad osią są oba końce.",
        trap: "$\\langle 4, +\\infty)$ – zgubione liczby ujemne: $(-5)^2 = 25 \\ge 16$ też spełnia nierówność.",
      },
    },
    {
      title: "Gdy delta jest zerowa albo ujemna",
      body:
        "• $\\Delta < 0$ – parabola nie dotyka osi: cała jest nad nią (ramiona w górę) albo pod nią. Wynik to **wszystkie liczby** albo **zbiór pusty**. " +
        "Np. $x^2 + x + 1 > 0$ – każde $x$, a $x^2 + x + 1 < 0$ – brak rozwiązań.\n\n" +
        "• $\\Delta = 0$ – parabola dotyka osi w jednym punkcie. Np. $(x - 3)^2 > 0$ – wszystkie liczby **oprócz** $3$; $(x - 3)^2 \\le 0$ – tylko $x = 3$.\n\n" +
        "Szkic rozwiewa wątpliwości – narysuj parabolę i spójrz.",
      check: {
        id: "nk-t5",
        prompt: "Zbiorem rozwiązań nierówności $x^2 + 4 < 0$ jest:",
        options: { A: "zbiór pusty", B: "zbiór wszystkich liczb rzeczywistych", C: "$(-2, 2)$", D: "$\\{-2, 2\\}$" },
        correct: "A",
        explanation: "$x^2 + 4 \\ge 4 > 0$ dla każdego $x$, więc nigdy nie jest ujemne.",
        trap: "Z $x^2 < -4$ nie wyciągniesz pierwiastka – kwadrat nie bywa ujemny.",
      },
    },
    {
      title: "Postać iloczynowa – pierwiastki od razu",
      body:
        "Gdy trójmian jest już rozłożony, np. $-2(x - 1)(x + 3)$, pierwiastki czytasz z nawiasów (ze zmienionym znakiem): $1$ i $-3$. " +
        "Współczynnik przed nawiasami ($-2$) mówi o ramionach.\n\n" +
        "Nie wymnażaj nawiasów i nie licz delty – szkoda czasu i łatwo o błąd.",
      example: {
        prompt: "Rozwiąż nierówność $-2(x - 1)(x + 3) \\ge 0$.",
        solution:
          "Pierwiastki: $x = 1$ i $x = -3$.\n" +
          "$a = -2 < 0$ – ramiona w dół, nad osią jest środek.\n" +
          "$x \\in \\langle -3, 1\\rangle$.",
      },
      check: {
        id: "nk-t6",
        prompt: "Zbiorem rozwiązań nierówności $(x - 2)(x + 5) < 0$ jest:",
        options: { A: "$(-5, 2)$", B: "$(-2, 5)$", C: "$(-\\infty, -5) \\cup (2, +\\infty)$", D: "$(-\\infty, -2) \\cup (5, +\\infty)$" },
        correct: "A",
        explanation: "Pierwiastki $2$ i $-5$, ramiona w górę ($a = 1$), pod osią – środek: $(-5, 2)$.",
        trap: "$(-2, 5)$ – pierwiastki odczytane bez zmiany znaku z nawiasów.",
      },
    },
    {
      title: "Liczby całkowite w rozwiązaniu",
      body:
        "Na maturze często pada pytanie: „ile liczb całkowitych spełnia nierówność?” albo „podaj największą liczbę całkowitą…”.\n\n" +
        "Rozwiąż nierówność normalnie, a potem wypisz liczby całkowite z przedziału. Uważaj na końce: przy $\\le$ należą, przy $<$ – nie.\n\n" +
        "Licząc liczby całkowite w $\\langle a, b\\rangle$ (dla całkowitych $a$, $b$): jest ich $b - a + 1$.",
      example: {
        prompt: "Ile liczb całkowitych spełnia nierówność $x^2 + 2x - 8 < 0$?",
        solution:
          "Pierwiastki: $-4$ i $2$ ($\\Delta = 36$).\n" +
          "Ramiona w górę: $x \\in (-4, 2)$.\n" +
          "Liczby całkowite: $-3, -2, -1, 0, 1$ – jest ich $5$.",
      },
      check: {
        id: "nk-t7",
        prompt: "Ile liczb całkowitych spełnia nierówność $x^2 - 4x - 5 \\le 0$?",
        options: { A: "$7$", B: "$5$", C: "$6$", D: "$4$" },
        correct: "A",
        explanation: "Pierwiastki $-1$ i $5$, rozwiązanie $\\langle -1, 5\\rangle$: liczby $-1, 0, 1, 2, 3, 4, 5$ – siedem.",
        trap: "$5$ – zapomniane oba końce, które należą do zbioru przy $\\le$.",
      },
    },
  ],
  formulas: [
    { label: "Wyróżnik", tex: "\\Delta = b^2 - 4ac" },
    { label: "Miejsca zerowe (Δ > 0)", tex: "x_1 = \\frac{-b - \\sqrt{\\Delta}}{2a}, \\quad x_2 = \\frac{-b + \\sqrt{\\Delta}}{2a}" },
    { label: "Jedno miejsce zerowe (Δ = 0)", tex: "x_0 = \\frac{-b}{2a}" },
    { label: "Postać iloczynowa", tex: "f(x) = a(x - x_1)(x - x_2)" },
    { label: "Wierzchołek paraboli", tex: "p = \\frac{-b}{2a}, \\quad q = \\frac{-\\Delta}{4a}" },
  ],
  traps: [
    "$\\Delta < 0$ nie oznacza automatycznie zbioru pustego – patrz na ramiona i znak nierówności.",
    "Nie dziel przez $x$ – wyłącz go przed nawias.",
    "Ujemne $a$ odwraca obrazek: ramiona idą w dół.",
  ],
  openTasks: [
    {
      id: "nk-o1",
      difficulty: "sredni",
      points: 3,
      prompt: "Rozwiąż nierówność $x^2 - 5x + 4 \\le 0$. Podaj sumę wszystkich liczb całkowitych, które ją spełniają.",
      answers: ["10"],
      hints: ["Znajdź miejsca zerowe, a potem ustal, gdzie parabola jest pod osią."],
      solution: [
        { step: "Miejsca zerowe: $\\Delta = 9$, $x_1 = 1$, $x_2 = 4$.", points: 1 },
        { step: "Zbiór rozwiązań: $x \\in \\langle 1, 4 \\rangle$ (ramiona w górę).", points: 1 },
        { step: "Suma liczb całkowitych: $1 + 2 + 3 + 4 = 10$.", points: 1 },
      ],
    },
    {
      id: "nk-o2",
      difficulty: "zaawansowany",
      points: 2,
      prompt: "Rozwiąż nierówność $2x^2 \\ge 8x$. Ile liczb całkowitych NIE spełnia tej nierówności?",
      answers: ["3"],
      hints: ["Przenieś wszystko na jedną stronę i wyłącz $2x$ przed nawias. Nie dziel przez $x$!"],
      solution: [
        { step: "Rozwiązanie: $2x(x - 4) \\ge 0$, czyli $x \\in (-\\infty, 0\\rangle \\cup \\langle 4, +\\infty)$.", points: 1 },
        { step: "Nierówności nie spełniają liczby $1, 2, 3$ – są trzy.", points: 1 },
      ],
    },
    {
      id: "nk-o3",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Rozwiąż nierówność $x^2 - 9 > 0$. Ile liczb całkowitych z przedziału $\\langle -5, 5 \\rangle$ ją spełnia?",
      answers: ["4"],
      hints: ["Miejsca zerowe to $-3$ i $3$, a ramiona paraboli są skierowane w górę."],
      solution: [
        { step: "Rozwiązanie: $x \\in (-\\infty, -3) \\cup (3, +\\infty)$.", points: 1 },
        { step: "W przedziale $\\langle -5, 5 \\rangle$: $-5, -4, 4, 5$ – cztery liczby.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "nk-p1",
        prompt: "Zbiorem rozwiązań nierówności $x^2 - 4 < 0$ jest:",
        options: {
          A: "$(-2, 2)$",
          B: "$(-\\infty, -2) \\cup (2, +\\infty)$",
          C: "$(-4, 4)$",
          D: "$\\langle -2, 2 \\rangle$",
        },
        correct: "A",
        hints: [
          "Miejsca zerowe to $-2$ i $2$, a ramiona paraboli są skierowane w górę.",
          "Ramiona w górę – wykres jest POD osią między miejscami zerowymi. Nierówność ostra, więc nawiasy okrągłe.",
        ],
        explanation: "Parabola z ramionami w górę jest pod osią między miejscami zerowymi: $(-2, 2)$.",
        trap: "„$< 0$” przy ramionach w górę to przedział MIĘDZY pierwiastkami. Suma przedziałów to rozwiązanie dla „$> 0$”.",
      },
      {
        id: "nk-p2",
        prompt: "Zbiorem rozwiązań nierówności $(x - 1)(x - 5) \\ge 0$ jest:",
        options: {
          A: "$(-\\infty, 1\\rangle \\cup \\langle 5, +\\infty)$",
          B: "$\\langle 1, 5 \\rangle$",
          C: "$(1, 5)$",
          D: "$(-\\infty, -5\\rangle \\cup \\langle -1, +\\infty)$",
        },
        correct: "A",
        hints: [
          "Miejsca zerowe odczytasz od razu: $1$ i $5$. Gdzie parabola z ramionami w górę jest nad osią?",
          "Szukasz miejsc nad osią lub na niej ($\\ge$) – to dwa kawałki na zewnątrz, z domkniętymi końcami.",
        ],
        explanation: "Nad osią (lub na niej) poza przedziałem między pierwiastkami, z końcami włącznie.",
        trap: "$(x - 1)(x - 5)$ ma pierwiastki $1$ i $5$, a nie $-1$ i $-5$. Znak się odwraca!",
      },
      {
        id: "nk-p3",
        prompt: "Wyróżnik $\\Delta$ trójmianu $x^2 + 4x + 5$ jest równy:",
        options: { A: "$-4$", B: "$36$", C: "$4$", D: "$21$" },
        correct: "A",
        hints: [
          "$\\Delta = b^2 - 4ac$, gdzie $a = 1$, $b = 4$, $c = 5$.",
          "$\\Delta = 4^2 - 4 \\cdot 1 \\cdot 5$.",
        ],
        explanation: "$\\Delta = 16 - 20 = -4$.",
        trap: "$b^2 = 16$, a $4ac = 20$. Kolejność odejmowania ma znaczenie – $\\Delta$ może wyjść ujemna.",
      },
    ],
    sredni: [
      {
        id: "nk-s1",
        prompt: "Zbiorem rozwiązań nierówności $x^2 - x - 6 \\le 0$ jest:",
        options: {
          A: "$\\langle -2, 3 \\rangle$",
          B: "$\\langle -3, 2 \\rangle$",
          C: "$(-\\infty, -2\\rangle \\cup \\langle 3, +\\infty)$",
          D: "$(-2, 3)$",
        },
        correct: "A",
        explanation: "$\\Delta = 25$, $x_1 = -2$, $x_2 = 3$; ramiona w górę, więc między pierwiastkami (z końcami).",
      },
      {
        id: "nk-s2",
        prompt: "Zbiorem rozwiązań nierówności $x^2 > 3x$ jest:",
        options: {
          A: "$(-\\infty, 0) \\cup (3, +\\infty)$",
          B: "$(3, +\\infty)$",
          C: "$(0, 3)$",
          D: "$(-\\infty, 3)$",
        },
        correct: "A",
        explanation: "$x^2 - 3x > 0 \\Rightarrow x(x - 3) > 0$. Nie dzielimy przez $x$ – tracilibyśmy rozwiązania ujemne.",
        trap: "Nie dziel przez $x$! Nie wiesz, czy jest dodatni – zgubisz połowę rozwiązań. Wyłącz $x$ przed nawias.",
      },
      {
        id: "nk-s3",
        prompt: "Zbiorem rozwiązań nierówności $-x^2 + 2x + 8 > 0$ jest:",
        options: {
          A: "$(-2, 4)$",
          B: "$(-\\infty, -2) \\cup (4, +\\infty)$",
          C: "$(-4, 2)$",
          D: "$\\langle -2, 4 \\rangle$",
        },
        correct: "A",
        explanation: "Miejsca zerowe: $-2$ i $4$. Ramiona w dół, więc nad osią między pierwiastkami.",
        trap: "Współczynnik przy $x^2$ jest ujemny – ramiona w dół, więc „$> 0$” to przedział MIĘDZY pierwiastkami.",
      },
    ],
    zaawansowany: [
      {
        id: "nk-z1",
        prompt: "Nierówność $x^2 + 6x + 9 \\le 0$ spełnia:",
        options: {
          A: "tylko liczba $-3$",
          B: "każda liczba rzeczywista",
          C: "żadna liczba rzeczywista",
          D: "tylko liczba $3$",
        },
        correct: "A",
        explanation: "$(x + 3)^2 \\le 0$ – kwadrat nie jest ujemny, więc musi być równy zero: $x = -3$.",
        trap: "Kwadrat nigdy nie jest ujemny. $(x + 3)^2 \\le 0$ działa tylko wtedy, gdy kwadrat jest równy zero.",
      },
      {
        id: "nk-z2",
        prompt: "Zbiorem rozwiązań nierówności $x^2 + x + 1 > 0$ jest:",
        options: { A: "$\\mathbb{R}$", B: "$\\emptyset$", C: "$(-1, 0)$", D: "$(0, +\\infty)$" },
        correct: "A",
        explanation: "$\\Delta = -3 < 0$ i ramiona w górę – cała parabola leży nad osią.",
        trap: "$\\Delta < 0$ nie znaczy „brak rozwiązań”! Przy ramionach w górę cała parabola jest nad osią – „$> 0$” spełnia KAŻDA liczba.",
      },
      {
        id: "nk-z3",
        prompt: "Ile liczb całkowitych spełnia nierówność $2x^2 - 7x + 3 < 0$?",
        options: { A: "$1$", B: "$2$", C: "$3$", D: "$4$" },
        correct: "B",
        explanation: "$\\Delta = 25$, pierwiastki $\\frac{1}{2}$ i $3$. W przedziale $\\left(\\frac{1}{2}, 3\\right)$ leżą liczby $1$ i $2$.",
      },
    ],
  },
};

export default content;
