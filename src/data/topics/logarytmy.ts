import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Logarytm to wykładnik",
      body:
        "Logarytm odpowiada na jedno pytanie: **do jakiej potęgi trzeba podnieść podstawę, żeby dostać daną liczbę?**\n\n" +
        "Zapis $\\log_2 8$ czytamy „logarytm przy podstawie $2$ z $8$” i pytamy: $2$ do jakiej potęgi daje $8$? Odpowiedź: $3$, bo $2^3 = 8$. " +
        "Czyli $\\log_2 8 = 3$.\n\n" +
        "Ogólnie: $\\log_a b = c \\iff a^c = b$. Logarytm i potęga to to samo zdanie zapisane na dwa sposoby – " +
        "jeśli nie wiesz, co zrobić z logarytmem, przepisz go na potęgę.",
      example: {
        prompt: "Oblicz $\\log_3 81$ i $\\log_5 125$.",
        solution:
          "$\\log_3 81$: szukamy $c$, takiego że $3^c = 81$.\n" +
          "$3^1 = 3$, $3^2 = 9$, $3^3 = 27$, $3^4 = 81$, więc $\\log_3 81 = 4$.\n" +
          "$\\log_5 125$: $5^3 = 125$, więc $\\log_5 125 = 3$.",
      },
      check: {
        id: "log-t1",
        prompt: "Liczba $\\log_2 64$ jest równa:",
        options: { A: "$6$", B: "$32$", C: "$8$", D: "$128$" },
        correct: "A",
        explanation: "$2^6 = 64$, więc $\\log_2 64 = 6$. Logarytm to wykładnik potęgi.",
        trap: "$32$ to $64 : 2$ – logarytm to nie dzielenie, tylko pytanie o wykładnik.",
      },
    },
    {
      title: "Kiedy logarytm istnieje",
      body:
        "Logarytm $\\log_a b$ ma sens tylko wtedy, gdy:\n\n" +
        "• podstawa jest dodatnia i różna od $1$: $a > 0$, $a \\ne 1$,\n\n" +
        "• liczba logarytmowana jest dodatnia: $b > 0$.\n\n" +
        "Dlaczego? Dodatnia podstawa podniesiona do dowolnej potęgi daje zawsze liczbę dodatnią – nigdy $0$ ani liczby ujemnej, " +
        "więc $\\log_2 (-8)$ i $\\log_2 0$ nie istnieją. A $1$ do każdej potęgi to $1$, więc podstawa $1$ nie odpowiedziałaby na żadne inne pytanie.\n\n" +
        "Na maturze to się przydaje przy dziedzinie: w $\\log_3 (x - 2)$ musi być $x - 2 > 0$, czyli $x > 2$.",
      example: {
        prompt: "Dla jakich $x$ wyrażenie $\\log_5 (4 - x)$ ma sens?",
        solution: "Liczba logarytmowana musi być dodatnia: $4 - x > 0$.\n$x < 4$, czyli $x \\in (-\\infty, 4)$.",
      },
      check: {
        id: "log-t2",
        prompt: "Które wyrażenie NIE ma sensu (logarytm nie istnieje)?",
        options: { A: "$\\log_2 (-4)$", B: "$\\log_2 \\frac{1}{4}$", C: "$\\log_{\\frac{1}{2}} 4$", D: "$\\log_4 1$" },
        correct: "A",
        explanation: "Liczba logarytmowana musi być dodatnia, a $-4 < 0$. Pozostałe istnieją: $\\log_2 \\frac{1}{4} = -2$, $\\log_{\\frac{1}{2}} 4 = -2$, $\\log_4 1 = 0$.",
        trap: "Ujemny może być WYNIK logarytmu (np. $-2$), ale nie liczba pod logarytmem.",
      },
    },
    {
      title: "Ułamki i pierwiastki – zapisz je jako potęgi",
      body:
        "Najwięcej punktów traci się na logarytmach z ułamków i pierwiastków. Sposób jest zawsze ten sam: zapisz liczbę jako potęgę podstawy.\n\n" +
        "• ułamek to potęga o wykładniku ujemnym: $\\frac{1}{8} = 2^{-3}$, więc $\\log_2 \\frac{1}{8} = -3$,\n\n" +
        "• pierwiastek to potęga o wykładniku ułamkowym: $\\sqrt{3} = 3^{\\frac{1}{2}}$, więc $\\log_3 \\sqrt{3} = \\frac{1}{2}$,\n\n" +
        "• dwie liczby zawsze pod ręką: $\\log_a 1 = 0$ (bo $a^0 = 1$) i $\\log_a a = 1$ (bo $a^1 = a$).\n\n" +
        "Ogólnie $\\log_a a^k = k$ – gdy uda się zapisać liczbę jako potęgę podstawy, wynikiem jest po prostu wykładnik.",
      example: {
        prompt: "Oblicz $\\log_2 \\frac{1}{16}$, $\\log_5 \\sqrt{5}$ i $\\log_{\\frac{1}{3}} 9$.",
        solution:
          "$\\frac{1}{16} = 2^{-4}$, więc $\\log_2 \\frac{1}{16} = -4$.\n" +
          "$\\sqrt{5} = 5^{\\frac{1}{2}}$, więc $\\log_5 \\sqrt{5} = \\frac{1}{2}$.\n" +
          "$9 = 3^2 = \\left(\\frac{1}{3}\\right)^{-2}$, więc $\\log_{\\frac{1}{3}} 9 = -2$.",
      },
      check: {
        id: "log-t3",
        prompt: "Liczba $\\log_5 \\frac{1}{25}$ jest równa:",
        options: { A: "$-2$", B: "$2$", C: "$\\frac{1}{2}$", D: "$-\\frac{1}{2}$" },
        correct: "A",
        explanation: "$\\frac{1}{25} = 5^{-2}$, więc $\\log_5 \\frac{1}{25} = -2$.",
        trap: "Ułamek $\\frac{1}{25}$ to wykładnik UJEMNY ($-2$), a nie ułamkowy ($\\frac{1}{2}$ to pierwiastek).",
      },
    },
    {
      title: "Logarytm dziesiętny",
      body:
        "Gdy podstawa nie jest zapisana, chodzi o $10$: $\\log 1000$ to $\\log_{10} 1000 = 3$.\n\n" +
        "Logarytm dziesiętny po prostu liczy zera:\n\n" +
        "• $\\log 10 = 1$, $\\log 100 = 2$, $\\log 1000 = 3$,\n\n" +
        "• $\\log 0{,}1 = -1$, $\\log 0{,}01 = -2$, $\\log 0{,}001 = -3$,\n\n" +
        "• $\\log 1 = 0$.\n\n" +
        "Ułamek dziesiętny zamień na potęgę dziesiątki: $0{,}01 = \\frac{1}{100} = 10^{-2}$.",
      example: {
        prompt: "Oblicz $\\log 10\\,000 + \\log 0{,}01$.",
        solution: "$\\log 10\\,000 = 4$, bo $10^4 = 10\\,000$.\n$\\log 0{,}01 = -2$, bo $0{,}01 = 10^{-2}$.\nSuma: $4 + (-2) = 2$.",
      },
      check: {
        id: "log-t4",
        prompt: "Liczba $\\log 0{,}001$ jest równa:",
        options: { A: "$-3$", B: "$3$", C: "$-2$", D: "$0{,}001$" },
        correct: "A",
        explanation: "$0{,}001 = \\frac{1}{1000} = 10^{-3}$, więc $\\log 0{,}001 = -3$.",
        trap: "Liczba mniejsza od $1$ ma logarytm (o podstawie większej od $1$) ujemny.",
      },
    },
    {
      title: "Suma i różnica logarytmów",
      body:
        "Logarytmy o **tej samej podstawie** łączymy tak:\n\n" +
        "• suma to logarytm iloczynu: $\\log_a x + \\log_a y = \\log_a (x \\cdot y)$,\n\n" +
        "• różnica to logarytm ilorazu: $\\log_a x - \\log_a y = \\log_a \\frac{x}{y}$.\n\n" +
        "Skąd to? Logarytmy to wykładniki, a przy mnożeniu potęg wykładniki się dodają ($2^3 \\cdot 2^4 = 2^7$).\n\n" +
        "Typowy trik maturalny: każdy z logarytmów osobno jest „brzydki” ($\\log_6 4$, $\\log_6 9$), ale po połączeniu wychodzi ładna liczba.",
      example: {
        prompt: "Oblicz $\\log_6 4 + \\log_6 9$ oraz $\\log_2 48 - \\log_2 3$.",
        solution:
          "$\\log_6 4 + \\log_6 9 = \\log_6 (4 \\cdot 9) = \\log_6 36$.\n" +
          "$6^2 = 36$, więc wynik to $2$.\n" +
          "$\\log_2 48 - \\log_2 3 = \\log_2 \\frac{48}{3} = \\log_2 16 = 4$.",
      },
      check: {
        id: "log-t5",
        prompt: "Liczba $\\log_3 18 - \\log_3 2$ jest równa:",
        options: { A: "$2$", B: "$\\log_3 16$", C: "$9$", D: "$\\log_3 36$" },
        correct: "A",
        explanation: "$\\log_3 18 - \\log_3 2 = \\log_3 \\frac{18}{2} = \\log_3 9 = 2$.",
        trap: "Różnica logarytmów to logarytm ILORAZU ($18 : 2$), a nie różnicy ($18 - 2$).",
      },
    },
    {
      title: "Wykładnik wychodzi przed logarytm",
      body:
        "Potęgę liczby logarytmowanej można zapisać jako mnożnik przed logarytmem – i odwrotnie:\n\n" +
        "$$\\log_a x^n = n \\cdot \\log_a x$$\n\n" +
        "Najczęściej używa się tego „od tyłu”: liczbę przed logarytmem wciągamy jako wykładnik, a potem łączymy logarytmy w jeden:\n\n" +
        "$2\\log_5 10 = \\log_5 10^2 = \\log_5 100$.\n\n" +
        "Kolejność w zadaniu: najpierw wciągnij liczby przed logarytmami do środka, dopiero potem dodawaj i odejmuj.",
      example: {
        prompt: "Oblicz $2\\log_5 10 - \\log_5 4$.",
        solution:
          "$2\\log_5 10 = \\log_5 100$.\n" +
          "$\\log_5 100 - \\log_5 4 = \\log_5 \\frac{100}{4} = \\log_5 25$.\n" +
          "$5^2 = 25$, więc wynik to $2$.",
      },
      check: {
        id: "log-t6",
        prompt: "Liczba $3\\log_2 4 - \\log_2 8$ jest równa:",
        options: { A: "$3$", B: "$1$", C: "$9$", D: "$\\log_2 4$" },
        correct: "A",
        explanation: "$3\\log_2 4 = 3 \\cdot 2 = 6$, $\\log_2 8 = 3$, więc $6 - 3 = 3$. (Albo: $\\log_2 64 - \\log_2 8 = \\log_2 8 = 3$.)",
        trap: "$3\\log_2 4$ to $\\log_2 4^3 = \\log_2 64$, a nie $\\log_2 12$.",
      },
    },
    {
      title: "Inna podstawa – sprowadź do wspólnej",
      body:
        "Gdy podstawa i liczba są potęgami tej samej liczby (np. $4$ i $8$ to potęgi dwójki), zapisz obie jako potęgi i porównaj wykładniki:\n\n" +
        "$\\log_4 8 = c \\iff 4^c = 8 \\iff 2^{2c} = 2^3 \\iff c = \\frac{3}{2}$.\n\n" +
        "To samo daje wzór na zmianę podstawy: $\\log_a b = \\frac{\\log_c b}{\\log_c a}$, np. $\\log_4 8 = \\frac{\\log_2 8}{\\log_2 4} = \\frac{3}{2}$.\n\n" +
        "Przydaje się też tożsamość $a^{\\log_a b} = b$ – potęga i logarytm o tej samej podstawie się znoszą, np. $3^{\\log_3 7} = 7$.",
      example: {
        prompt: "Oblicz $\\log_8 4$.",
        solution:
          "$8 = 2^3$ i $4 = 2^2$.\n" +
          "$8^c = 4 \\iff 2^{3c} = 2^2$.\n" +
          "$3c = 2$, więc $\\log_8 4 = \\frac{2}{3}$.",
      },
      check: {
        id: "log-t7",
        prompt: "Liczba $\\log_9 27$ jest równa:",
        options: { A: "$\\frac{3}{2}$", B: "$3$", C: "$\\frac{2}{3}$", D: "$18$" },
        correct: "A",
        explanation: "$9^c = 27 \\iff 3^{2c} = 3^3$, więc $2c = 3$ i $c = \\frac{3}{2}$.",
        trap: "$\\frac{2}{3}$ to $\\log_{27} 9$ – odwrócona kolejność podstawy i liczby.",
      },
    },
  ],
  formulas: [
    { label: "Definicja", tex: "\\log_a b = c \\iff a^c = b" },
    { label: "Logarytm iloczynu", tex: "\\log_a (x \\cdot y) = \\log_a x + \\log_a y" },
    { label: "Logarytm ilorazu", tex: "\\log_a \\frac{x}{y} = \\log_a x - \\log_a y" },
    { label: "Logarytm potęgi", tex: "\\log_a x^n = n \\cdot \\log_a x" },
    { label: "Zamiana podstawy", tex: "\\log_a b = \\frac{\\log_c b}{\\log_c a}" },
    { label: "Wartości szczególne", tex: "\\log_a 1 = 0, \\quad \\log_a a = 1" },
    { label: "Potęga logarytmu", tex: "a^{\\log_a b} = b" },
  ],
  traps: [
    "$\\log_a x + \\log_a y = \\log_a (xy)$, a NIE $\\log_a (x + y)$.",
    "Logarytm z zera albo liczby ujemnej nie istnieje – sprawdzaj dziedzinę.",
    "Brak zapisanej podstawy = podstawa $10$.",
  ],
  openTasks: [
    {
      id: "log-o1",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Oblicz $\\log_2 48 - \\log_2 3$.",
      answers: ["4"],
      hints: ["Różnicę logarytmów o tej samej podstawie zamień na logarytm ilorazu."],
      solution: [
        { step: "Zastosowanie wzoru na logarytm ilorazu: $\\log_2 \\frac{48}{3} = \\log_2 16$.", points: 1 },
        { step: "Obliczenie: $\\log_2 16 = 4$, bo $2^4 = 16$.", points: 1 },
      ],
    },
    {
      id: "log-o2",
      difficulty: "zaawansowany",
      points: 2,
      prompt: "Oblicz $\\log_3 \\sqrt{3} + \\log_3 \\frac{1}{9}$.",
      answers: ["-3/2"],
      hints: ["Zapisz $\\sqrt{3}$ i $\\frac{1}{9}$ jako potęgi trójki."],
      solution: [
        { step: "Zapisanie: $\\log_3 3^{\\frac{1}{2}} + \\log_3 3^{-2}$.", points: 1 },
        { step: "Obliczenie: $\\frac{1}{2} + (-2) = -\\frac{3}{2}$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "log-p1",
        prompt: "Wartość wyrażenia $\\log_2 32$ jest równa:",
        options: { A: "$4$", B: "$5$", C: "$16$", D: "$64$" },
        correct: "B",
        hints: [
          "Do jakiej potęgi trzeba podnieść 2, aby otrzymać 32?",
          "Wypisz kolejne potęgi dwójki: $2, 4, 8, 16, 32$ – który to wykładnik?",
        ],
        explanation: "$2^5 = 32$, więc $\\log_2 32 = 5$.",
        trap: "Logarytm to wykładnik, nie wynik dzielenia: $\\log_2 32 \\neq 16$.",
      },
      {
        id: "log-p2",
        prompt: "Wartość wyrażenia $\\log_3 1$ jest równa:",
        options: { A: "$0$", B: "$1$", C: "$3$", D: "$\\frac{1}{3}$" },
        correct: "A",
        hints: [
          "Każda liczba różna od zera podniesiona do potęgi zerowej daje 1.",
          "Szukasz takiego $c$, że $3^c = 1$.",
        ],
        explanation: "$3^0 = 1$, więc $\\log_3 1 = 0$.",
      },
      {
        id: "log-p3",
        prompt: "Wartość wyrażenia $\\log 1000$ jest równa:",
        options: { A: "$2$", B: "$3$", C: "$100$", D: "$30$" },
        correct: "B",
        hints: [
          "Brak zapisanej podstawy oznacza podstawę 10.",
          "10 do jakiej potęgi daje 1000? Policz zera.",
        ],
        explanation: "$10^3 = 1000$, więc $\\log 1000 = 3$.",
      },
    ],
    sredni: [
      {
        id: "log-s1",
        prompt: "Wartość wyrażenia $\\log_6 4 + \\log_6 9$ jest równa:",
        options: { A: "$\\log_6 13$", B: "$1$", C: "$2$", D: "$36$" },
        correct: "C",
        explanation: "Suma logarytmów to logarytm iloczynu: $\\log_6 36 = 2$.",
        trap: "Suma logarytmów to logarytm ILOCZYNU ($4 \\cdot 9$), nie sumy ($4 + 9$). $\\log_6 13$ czeka tu specjalnie na Ciebie.",
      },
      {
        id: "log-s2",
        prompt: "Wartość wyrażenia $\\log_2 \\frac{1}{8}$ jest równa:",
        options: { A: "$3$", B: "$-3$", C: "$\\frac{1}{3}$", D: "$-\\frac{1}{3}$" },
        correct: "B",
        explanation: "$\\frac{1}{8} = 2^{-3}$, więc $\\log_2 \\frac{1}{8} = -3$.",
      },
      {
        id: "log-s3",
        prompt: "Wartość wyrażenia $\\log_3 54 - \\log_3 2$ jest równa:",
        options: { A: "$3$", B: "$52$", C: "$\\log_3 52$", D: "$27$" },
        correct: "A",
        explanation: "Różnica logarytmów to logarytm ilorazu: $\\log_3 27 = 3$.",
        trap: "Różnica logarytmów to logarytm ilorazu: $54 : 2$, a nie $54 - 2$.",
      },
    ],
    zaawansowany: [
      {
        id: "log-z1",
        prompt: "Wartość wyrażenia $2\\log_5 10 - \\log_5 4$ jest równa:",
        options: { A: "$2$", B: "$1$", C: "$\\log_5 16$", D: "$5$" },
        correct: "A",
        explanation: "$2\\log_5 10 = \\log_5 100$, więc $\\log_5 \\frac{100}{4} = \\log_5 25 = 2$.",
        trap: "Dwójkę sprzed logarytmu wciągasz do potęgi: $2\\log_5 10 = \\log_5 100$ – dopiero potem dzielisz.",
      },
      {
        id: "log-z2",
        prompt: "Wartość wyrażenia $\\log_{\\sqrt{3}} 9$ jest równa:",
        options: { A: "$2$", B: "$4$", C: "$\\frac{1}{2}$", D: "$3$" },
        correct: "B",
        explanation: "$\\left(\\sqrt{3}\\right)^4 = 9$, więc $\\log_{\\sqrt{3}} 9 = 4$.",
      },
      {
        id: "log-z3",
        prompt: "Wiadomo, że $\\log_2 a = 3$. Wtedy $\\log_2 \\left(4a^2\\right)$ jest równy:",
        options: { A: "$6$", B: "$8$", C: "$11$", D: "$36$" },
        correct: "B",
        explanation: "$\\log_2 4 + 2\\log_2 a = 2 + 2 \\cdot 3 = 8$.",
      },
    ],
  },
};

export default content;
