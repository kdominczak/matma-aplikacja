import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Najpierw dziedzina – nie dzielimy przez zero",
      body:
        "Równanie wymierne ma niewiadomą w mianowniku, np. $\\frac{x + 1}{x - 2} = 3$. Zanim cokolwiek policzysz, ustal, których liczb **nie wolno** podstawić: tych, dla których mianownik jest zerem.\n\n" +
        "• $\\frac{x + 1}{x - 2}$ – musi być $x \\ne 2$,\n\n" +
        "• $\\frac{3}{x^2 - 4}$ – $x^2 \\ne 4$, czyli $x \\ne 2$ i $x \\ne -2$.\n\n" +
        "Te liczby zapisz na początku – na końcu sprawdzisz, czy żadne „rozwiązanie” nie jest wśród nich.",
      check: {
        id: "rw-t1",
        prompt: "Dziedziną wyrażenia $\\frac{5}{x^2 - 9}$ jest zbiór:",
        options: { A: "$\\mathbb{R} \\setminus \\{-3, 3\\}$", B: "$\\mathbb{R} \\setminus \\{3\\}$", C: "$\\mathbb{R} \\setminus \\{9\\}$", D: "$\\mathbb{R} \\setminus \\{0\\}$" },
        correct: "A",
        explanation: "$x^2 - 9 = 0$ dla $x = 3$ i $x = -3$ – obie liczby trzeba wykluczyć.",
        trap: "$x^2 = 9$ ma dwa rozwiązania: $3$ i $-3$.",
      },
    },
    {
      title: "Ułamek równy zero",
      body:
        "Ułamek jest równy zero wtedy i tylko wtedy, gdy **licznik jest zerem**, a mianownik nie.\n\n" +
        "$$\\frac{L}{M} = 0 \\iff L = 0 \\ \\text{i} \\ M \\ne 0$$\n\n" +
        "Rozwiązujesz więc tylko licznik, a potem odrzucasz liczby spoza dziedziny. Typowy haczyk CKE: licznik i mianownik mają wspólny czynnik – " +
        "jedno z „rozwiązań” licznika zeruje też mianownik i odpada.",
      example: {
        prompt: "Rozwiąż równanie $\\frac{x^2 - 9}{x + 3} = 0$.",
        solution:
          "Dziedzina: $x \\ne -3$.\n" +
          "Licznik: $x^2 - 9 = 0$, więc $x = 3$ lub $x = -3$.\n" +
          "$-3$ nie należy do dziedziny – odpada.\n" +
          "Rozwiązanie: $x = 3$.",
      },
      check: {
        id: "rw-t2",
        prompt: "Równanie $\\frac{(x - 5)(x + 1)}{x + 1} = 0$ ma:",
        options: { A: "dokładnie jedno rozwiązanie: $x = 5$", B: "dwa rozwiązania: $x = 5$ i $x = -1$", C: "dokładnie jedno rozwiązanie: $x = -1$", D: "nie ma rozwiązań" },
        correct: "A",
        explanation: "Licznik zeruje się dla $5$ i $-1$, ale $-1$ zeruje też mianownik – nie należy do dziedziny.",
        trap: "Rozwiązania licznika trzeba sprawdzić z dziedziną – $-1$ odpada.",
      },
    },
    {
      title: "Proporcja – mnożenie „na krzyż”",
      body:
        "Gdy po obu stronach jest po jednym ułamku, pomnóż na krzyż:\n\n" +
        "$$\\frac{a}{b} = \\frac{c}{d} \\iff a \\cdot d = b \\cdot c \\quad (b, d \\ne 0)$$\n\n" +
        "Liczbę po prawej traktuj jak ułamek o mianowniku $1$: $\\frac{x + 1}{x - 2} = 3$ to $\\frac{x + 1}{x - 2} = \\frac{3}{1}$.\n\n" +
        "Wieloczłonowe wyrażenia bierz w nawiasy: $3(x - 2)$, a nie $3x - 2$.",
      example: {
        prompt: "Rozwiąż równanie $\\frac{x + 1}{x - 2} = 3$.",
        solution:
          "Dziedzina: $x \\ne 2$.\n" +
          "$x + 1 = 3(x - 2)$\n" +
          "$x + 1 = 3x - 6$\n" +
          "$7 = 2x$, więc $x = \\frac{7}{2}$ (należy do dziedziny).",
      },
      check: {
        id: "rw-t3",
        prompt: "Rozwiązaniem równania $\\frac{2x - 1}{x + 3} = 1$ jest:",
        options: { A: "$x = 4$", B: "$x = 2$", C: "$x = -4$", D: "$x = \\frac{1}{2}$" },
        correct: "A",
        explanation: "$2x - 1 = x + 3$, więc $x = 4$; $4 \\ne -3$, więc należy do dziedziny.",
        trap: "$\\frac{1}{2}$ to miejsce zerowe licznika – rozwiązanie równania „$= 0$”, a tu po prawej jest $1$.",
      },
    },
    {
      title: "Sprawdź, czy rozwiązanie nie odpada",
      body:
        "Po pomnożeniu przez mianownik równanie „zapomina” o dziedzinie. Dlatego wynik zawsze porównaj z listą wykluczonych liczb z pierwszego kroku.\n\n" +
        "Może się zdarzyć, że **wszystkie** kandydaty odpadną – wtedy równanie nie ma rozwiązań. To częsta odpowiedź w zadaniach zamkniętych.",
      example: {
        prompt: "Rozwiąż równanie $\\frac{x^2}{x - 1} = \\frac{1}{x - 1}$.",
        solution:
          "Dziedzina: $x \\ne 1$.\n" +
          "Mianowniki są równe, więc $x^2 = 1$.\n" +
          "$x = 1$ lub $x = -1$; $x = 1$ odpada.\n" +
          "Rozwiązanie: $x = -1$.",
      },
      check: {
        id: "rw-t4",
        prompt: "Równanie $\\frac{x}{x - 2} = \\frac{2}{x - 2}$:",
        options: { A: "nie ma rozwiązań", B: "ma jedno rozwiązanie: $x = 2$", C: "ma jedno rozwiązanie: $x = -2$", D: "ma dwa rozwiązania" },
        correct: "A",
        explanation: "Z równości liczników $x = 2$, ale $2$ zeruje mianownik – nie należy do dziedziny. Rozwiązań brak.",
        trap: "$x = 2$ wychodzi z rachunku, ale dla $x = 2$ ułamki w ogóle nie istnieją.",
      },
    },
    {
      title: "Gdy wychodzi równanie kwadratowe",
      body:
        "Jeśli po pomnożeniu przez mianownik pojawi się $x^2$, rozwiązujesz zwykłe równanie kwadratowe (delta albo rozkład), a potem – jak zawsze – sprawdzasz dziedzinę.\n\n" +
        "Uwaga przy mnożeniu: **każdy** wyraz po obu stronach mnożysz przez mianownik, także te bez ułamka.",
      example: {
        prompt: "Rozwiąż równanie $\\frac{x + 2}{x} = x$.",
        solution:
          "Dziedzina: $x \\ne 0$.\n" +
          "$x + 2 = x^2$, czyli $x^2 - x - 2 = 0$.\n" +
          "$(x - 2)(x + 1) = 0$, więc $x = 2$ lub $x = -1$.\n" +
          "Obie liczby należą do dziedziny.",
      },
      check: {
        id: "rw-t5",
        prompt: "Rozwiązaniami równania $\\frac{4}{x} = x$ są:",
        options: { A: "$x = 2$ i $x = -2$", B: "tylko $x = 2$", C: "$x = 4$ i $x = 0$", D: "tylko $x = 4$" },
        correct: "A",
        explanation: "$4 = x^2$ (dla $x \\ne 0$), więc $x = 2$ lub $x = -2$.",
        trap: "$x^2 = 4$ ma też ujemne rozwiązanie $-2$.",
      },
    },
    {
      title: "Iloczyn równy zero",
      body:
        "Z ułamkiem równym zero wiąże się drugi częsty typ zadań: iloczyn równy zero, np. $(x - 1)(x^2 - 4) = 0$.\n\n" +
        "**Iloczyn jest zerem, gdy któryś czynnik jest zerem** – rozwiązujesz każdy nawias osobno: $x = 1$ albo $x^2 = 4$, czyli $x = \\pm 2$.\n\n" +
        "Gdy nawiasów nie ma, zrób je sam – wyłącz wspólny czynnik: $x^3 - 4x = x(x^2 - 4)$.\n\n" +
        "Nigdy nie dziel obu stron przez $x$ – zgubisz rozwiązanie $x = 0$.",
      example: {
        prompt: "Rozwiąż równanie $x^3 - 4x = 0$.",
        solution: "$x(x^2 - 4) = 0$\n$x(x - 2)(x + 2) = 0$\n$x = 0$ lub $x = 2$ lub $x = -2$.",
      },
      check: {
        id: "rw-t6",
        prompt: "Zbiorem wszystkich rozwiązań równania $x^3 - 9x = 0$ jest:",
        options: { A: "$\\{-3, 0, 3\\}$", B: "$\\{0, 3\\}$", C: "$\\{-3, 3\\}$", D: "$\\{0, 9\\}$" },
        correct: "A",
        explanation: "$x(x^2 - 9) = 0$, więc $x = 0$ lub $x^2 = 9$, czyli $x = \\pm 3$.",
        trap: "Dzielenie przez $x$ gubi rozwiązanie $0$.",
      },
    },
    {
      title: "Upraszczanie wyrażeń wymiernych",
      body:
        "Wyrażenie wymierne skracasz jak zwykły ułamek – ale tylko przez **czynnik** (coś, co mnoży), nigdy przez składnik.\n\n" +
        "Najpierw rozłóż licznik i mianownik na czynniki (wzory skróconego mnożenia!), potem skróć wspólne nawiasy:\n\n" +
        "$\\frac{x^2 - 4}{x - 2} = \\frac{(x - 2)(x + 2)}{x - 2} = x + 2$, dla $x \\ne 2$.\n\n" +
        "Zastrzeżenie „dla $x \\ne 2$” zostaje, nawet gdy nawias zniknie – wyrażenie dla $x = 2$ dalej nie istnieje.",
      check: {
        id: "rw-t7",
        prompt: "Dla $x \\ne 3$ wyrażenie $\\frac{x^2 - 6x + 9}{x - 3}$ jest równe:",
        options: { A: "$x - 3$", B: "$x + 3$", C: "$x - 6$", D: "$x^2 - 6x + 3$" },
        correct: "A",
        explanation: "$x^2 - 6x + 9 = (x - 3)^2$, więc po skróceniu zostaje $x - 3$.",
        trap: "Nie skracaj „po kawałku” ($\\frac{9}{3} = 3$) – skracać można tylko czynniki.",
      },
    },
  ],
  formulas: [
    { label: "Dziedzina", tex: "\\frac{W(x)}{Q(x)}: \\quad Q(x) \\neq 0" },
    { label: "Ułamek równy zero", tex: "\\frac{a}{b} = 0 \\iff a = 0 \\ \\land \\ b \\neq 0" },
    { label: "Mnożenie na krzyż", tex: "\\frac{a}{b} = \\frac{c}{d} \\Rightarrow ad = bc \\quad (b, d \\neq 0)" },
    { label: "Dodawanie ułamków", tex: "\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}" },
  ],
  traps: [
    "Uwaga! A dziedzina? Zawsze zaczynaj od niej – CKE celowo daje „rozwiązania”, które ją łamią.",
    "Ułamek jest równy $0$ tylko wtedy, gdy licznik jest równy $0$.",
    "Na koniec porównaj wynik z dziedziną – to najczęściej tracony punkt.",
  ],
  openTasks: [
    {
      id: "rw-o1",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Rozwiąż równanie $\\frac{2x + 3}{x - 1} = 3$.",
      answers: ["6"],
      answerLabel: "x =",
      hints: ["Zapisz dziedzinę, a potem pomnóż obie strony przez $(x - 1)$."],
      solution: [
        { step: "Dziedzina $x \\neq 1$ i przekształcenie: $2x + 3 = 3(x - 1)$.", points: 1 },
        { step: "Rozwiązanie: $x = 6$, należy do dziedziny.", points: 1 },
      ],
    },
    {
      id: "rw-o2",
      difficulty: "zaawansowany",
      points: 3,
      prompt: "Rozwiąż równanie $\\frac{x^2 - 4}{x + 2} = 3x$.",
      answers: ["-1"],
      answerLabel: "x =",
      hints: ["Licznik to różnica kwadratów. Pamiętaj o dziedzinie."],
      solution: [
        { step: "Dziedzina: $x \\neq -2$.", points: 1 },
        { step: "Skrócenie ułamka: $\\frac{(x - 2)(x + 2)}{x + 2} = x - 2$, więc $x - 2 = 3x$.", points: 1 },
        { step: "Rozwiązanie $x = -1$ i sprawdzenie, że należy do dziedziny.", points: 1 },
      ],
    },
    {
      id: "rw-o3",
      difficulty: "sredni",
      points: 2,
      prompt: "Rozwiąż równanie $\\frac{x + 4}{x - 2} = 3$.",
      answers: ["5"],
      answerLabel: "x =",
      hints: ["Zacznij od dziedziny, potem pomnóż obie strony przez $x - 2$."],
      solution: [
        { step: "Dziedzina $x \\neq 2$ i przekształcenie: $x + 4 = 3(x - 2)$.", points: 1 },
        { step: "Rozwiązanie: $2x = 10$, czyli $x = 5$ – należy do dziedziny.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "rw-p1",
        prompt: "Dziedziną wyrażenia $\\frac{5}{x - 2}$ jest zbiór:",
        options: {
          A: "$\\mathbb{R} \\setminus \\{2\\}$",
          B: "$\\mathbb{R} \\setminus \\{-2\\}$",
          C: "$\\mathbb{R} \\setminus \\{5\\}$",
          D: "$\\mathbb{R}$",
        },
        correct: "A",
        hints: [
          "Mianownik nie może być zerem. Dla jakiego $x$ mamy $x - 2 = 0$?",
          "$x - 2 = 0$ dla $x = 2$ – tę liczbę wyrzucasz z dziedziny.",
        ],
        explanation: "$x - 2 \\neq 0$, czyli $x \\neq 2$.",
        trap: "Dziedzinę wyznacza MIANOWNIK. Licznik (tu $5$) nie ma tu nic do gadania.",
      },
      {
        id: "rw-p2",
        prompt: "Rozwiązaniem równania $\\frac{x + 1}{x - 3} = 2$ jest:",
        options: { A: "$x = 7$", B: "$x = 3$", C: "$x = -7$", D: "$x = 5$" },
        correct: "A",
        hints: [
          "Pomnóż obie strony przez $(x - 3)$.",
          "$x + 1 = 2(x - 3)$. Wymnóż nawias i zbierz $x$ po jednej stronie.",
        ],
        explanation: "$x + 1 = 2x - 6$, więc $x = 7$ (i $7 \\neq 3$, więc należy do dziedziny).",
        trap: "Mnożąc przez $(x - 3)$, mnożysz całą prawą stronę: $2(x - 3) = 2x - 6$, nie $2x - 3$.",
      },
      {
        id: "rw-p3",
        prompt: "Rozwiązaniem równania $\\frac{x - 4}{x + 1} = 0$ jest:",
        options: { A: "$x = 4$", B: "$x = -1$", C: "$x = 4$ lub $x = -1$", D: "brak rozwiązań" },
        correct: "A",
        hints: [
          "Ułamek jest równy zero, gdy jego licznik jest równy zero.",
          "$x - 4 = 0$. Sprawdź jeszcze, czy mianownik nie zeruje się dla tej liczby.",
        ],
        explanation: "$x - 4 = 0$, czyli $x = 4$; mianownik $4 + 1 \\neq 0$.",
        trap: "Zerowanie mianownika NIE daje rozwiązania – wyklucza liczbę z dziedziny. $x = -1$ to pułapka.",
      },
    ],
    sredni: [
      {
        id: "rw-s1",
        prompt: "Równanie $\\frac{x^2 - 9}{x - 3} = 0$ ma:",
        options: {
          A: "jedno rozwiązanie: $x = -3$",
          B: "dwa rozwiązania: $-3$ i $3$",
          C: "jedno rozwiązanie: $x = 3$",
          D: "zero rozwiązań",
        },
        correct: "A",
        explanation: "Licznik zeruje się dla $\\pm 3$, ale $x = 3$ wypada z dziedziny.",
        trap: "Uwaga! A dziedzina? $x = 3$ zeruje mianownik, więc wylatuje, chociaż zeruje też licznik.",
      },
      {
        id: "rw-s2",
        prompt: "Rozwiązaniem równania $\\frac{3}{x} = \\frac{2}{x - 1}$ jest:",
        options: { A: "$x = 3$", B: "$x = -3$", C: "$x = 1$", D: "$x = \\frac{3}{5}$" },
        correct: "A",
        explanation: "Na krzyż: $3(x - 1) = 2x$, więc $x = 3$.",
      },
      {
        id: "rw-s3",
        prompt: "Równanie $\\frac{x + 2}{x - 2} = 1$:",
        options: {
          A: "nie ma rozwiązań",
          B: "ma rozwiązanie $x = 0$",
          C: "ma rozwiązanie $x = 2$",
          D: "ma nieskończenie wiele rozwiązań",
        },
        correct: "A",
        explanation: "$x + 2 = x - 2$ prowadzi do $2 = -2$ – sprzeczność.",
        trap: "Gdy $x$ się skraca i zostaje fałsz typu $2 = -2$, równanie jest sprzeczne – nie szukaj rozwiązania na siłę.",
      },
    ],
    zaawansowany: [
      {
        id: "rw-z1",
        prompt: "Suma wszystkich rozwiązań równania $\\frac{x^2 - 4}{x(x + 2)} = 0$ jest równa:",
        options: { A: "$0$", B: "$2$", C: "$-2$", D: "$4$" },
        correct: "B",
        explanation: "Licznik: $x = \\pm 2$. Dziedzina wyklucza $0$ i $-2$, więc zostaje tylko $x = 2$.",
        trap: "$x = -2$ zeruje licznik, ale też mianownik. Bez dziedziny wyjdzie Ci suma $0$ i punkt przepada.",
      },
      {
        id: "rw-z2",
        prompt: "Rozwiązaniem równania $\\frac{2}{x - 1} + \\frac{1}{x + 1} = \\frac{4}{x^2 - 1}$ jest:",
        options: { A: "brak rozwiązań", B: "$x = 1$", C: "$x = -1$", D: "$x = \\frac{5}{3}$" },
        correct: "A",
        explanation: "Mnożymy przez $x^2 - 1$: $2(x + 1) + (x - 1) = 4$, czyli $x = 1$ – ale $1$ jest poza dziedziną.",
        trap: "Wyszło $x = 1$? Zerknij do dziedziny: $x^2 - 1 \\neq 0$. Jedyny kandydat odpada, więc rozwiązań brak.",
      },
      {
        id: "rw-z3",
        prompt: "Rozwiązaniami równania $\\frac{x - 1}{2} = \\frac{3}{x}$ są:",
        options: { A: "$-2$ i $3$", B: "$2$ i $-3$", C: "tylko $3$", D: "$0$ i $3$" },
        correct: "A",
        explanation: "$x(x - 1) = 6 \\Rightarrow x^2 - x - 6 = 0$, więc $x = -2$ lub $x = 3$ (obie $\\neq 0$).",
      },
    ],
  },
};

export default content;
