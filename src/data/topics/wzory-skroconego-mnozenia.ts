import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Kwadrat sumy – skąd bierze się $2ab$",
      body:
        "$(a + b)^2$ to $(a + b)(a + b)$. Gdy wymnożysz każdy wyraz z każdym, dostaniesz cztery iloczyny: $a^2$, $ab$, $ab$ i $b^2$. Stąd:\n\n" +
        "$$(a + b)^2 = a^2 + 2ab + b^2$$\n\n" +
        "Na rysunku: kwadrat o boku $a + b$ składa się z kwadratu $a^2$, kwadratu $b^2$ i **dwóch** prostokątów $ab$. " +
        "Te prostokąty to właśnie $2ab$ – część, o której najczęściej się zapomina.\n\n" +
        "Najczęstszy błąd na maturze: $(a + b)^2 = a^2 + b^2$. To nieprawda – brakuje środka.",
      plot: {
        axes: false,
        fontScale: 1.3,
        x: [-0.8, 6],
        y: [-0.8, 5.6],
        lines: [
          [
            [0, 0],
            [5, 0],
            [5, 5],
            [0, 5],
            [0, 0],
          ],
          [
            [3, 0],
            [3, 5],
          ],
          [
            [0, 3],
            [5, 3],
          ],
        ],
        labels: [
          { at: [1.5, 1.35], text: "a²" },
          { at: [4, 1.35], text: "ab" },
          { at: [1.5, 3.85], text: "ab" },
          { at: [4, 3.85], text: "b²" },
          { at: [1.5, -0.55], text: "a" },
          { at: [4, -0.55], text: "b" },
          { at: [-0.4, 1.4], text: "a" },
          { at: [-0.4, 3.9], text: "b" },
        ],
      },
      example: {
        prompt: "Rozwiń $(x + 4)^2$ i $(2x + 5)^2$.",
        solution:
          "$(x + 4)^2 = x^2 + 2 \\cdot x \\cdot 4 + 4^2$\n" +
          "$= x^2 + 8x + 16$.\n" +
          "$(2x + 5)^2 = (2x)^2 + 2 \\cdot 2x \\cdot 5 + 5^2$\n" +
          "$= 4x^2 + 20x + 25$.",
      },
      check: {
        id: "wsm-t1",
        prompt: "Wyrażenie $(x + 3)^2$ jest równe:",
        options: { A: "$x^2 + 6x + 9$", B: "$x^2 + 9$", C: "$x^2 + 3x + 9$", D: "$x^2 + 6x + 6$" },
        correct: "A",
        explanation: "$(x + 3)^2 = x^2 + 2 \\cdot 3 \\cdot x + 3^2 = x^2 + 6x + 9$.",
        trap: "$x^2 + 9$ – zgubiony podwojony iloczyn $2 \\cdot 3x = 6x$.",
      },
    },
    {
      title: "Kwadrat różnicy",
      body:
        "Dla różnicy wzór jest prawie taki sam – zmienia się tylko znak środkowego wyrazu:\n\n" +
        "$$(a - b)^2 = a^2 - 2ab + b^2$$\n\n" +
        "Ostatni wyraz $b^2$ jest **zawsze z plusem** – kwadrat liczby nigdy nie jest ujemny.\n\n" +
        "Gdy w nawiasie jest liczba z „przyczepionym” czynnikiem (np. $3x$), podnoś do kwadratu cały wyraz: $(3x)^2 = 9x^2$, a nie $3x^2$.",
      example: {
        prompt: "Rozwiń $(3x - 2)^2$.",
        solution:
          "$a = 3x$, $b = 2$.\n" +
          "$(3x)^2 - 2 \\cdot 3x \\cdot 2 + 2^2$\n" +
          "$= 9x^2 - 12x + 4$.",
      },
      check: {
        id: "wsm-t2",
        prompt: "Wyrażenie $(2a - 3)^2$ jest równe:",
        options: { A: "$4a^2 - 12a + 9$", B: "$4a^2 - 9$", C: "$4a^2 - 6a + 9$", D: "$4a^2 - 12a - 9$" },
        correct: "A",
        explanation: "$(2a)^2 - 2 \\cdot 2a \\cdot 3 + 3^2 = 4a^2 - 12a + 9$.",
        trap: "Na końcu jest $+9$, nie $-9$: $(-3)^2 = 9$.",
      },
    },
    {
      title: "Różnica kwadratów",
      body:
        "Gdy mnożysz sumę przez różnicę tych samych liczb, środkowe wyrazy się znoszą ($+ab$ i $-ab$):\n\n" +
        "$$(a - b)(a + b) = a^2 - b^2$$\n\n" +
        "To jeden z najbardziej przydatnych wzorów. Pozwala liczyć w pamięci: $51 \\cdot 49 = (50 + 1)(50 - 1) = 2500 - 1 = 2499$.\n\n" +
        "Uwaga: $a^2 + b^2$ (suma kwadratów) **nie** rozkłada się w ten sposób.",
      example: {
        prompt: "Oblicz bez kalkulatora $103 \\cdot 97$.",
        solution: "$103 \\cdot 97 = (100 + 3)(100 - 3)$\n$= 100^2 - 3^2 = 10\\,000 - 9 = 9991$.",
      },
      check: {
        id: "wsm-t3",
        prompt: "Iloczyn $102 \\cdot 98$ jest równy:",
        options: { A: "$9996$", B: "$10\\,004$", C: "$9604$", D: "$10\\,000$" },
        correct: "A",
        explanation: "$102 \\cdot 98 = (100 + 2)(100 - 2) = 10\\,000 - 4 = 9996$.",
        trap: "Wynik to $a^2 - b^2$ – odejmujesz $2^2 = 4$, a nie dodajesz.",
      },
    },
    {
      title: "Wzory z pierwiastkami",
      body:
        "Wzory działają dla dowolnych liczb, także pierwiastków. Wystarczy pamiętać, że $(\\sqrt{3})^2 = 3$:\n\n" +
        "• $(\\sqrt{3} - 1)^2 = 3 - 2\\sqrt{3} + 1 = 4 - 2\\sqrt{3}$,\n\n" +
        "• $(\\sqrt{5} - \\sqrt{2})(\\sqrt{5} + \\sqrt{2}) = 5 - 2 = 3$.\n\n" +
        "Różnica kwadratów z pierwiastkami daje liczbę **bez pierwiastka** – z tego korzysta się przy usuwaniu niewymierności z mianownika (następny krok).",
      example: {
        prompt: "Oblicz $(2\\sqrt{3} + 1)^2$.",
        solution: "$(2\\sqrt{3})^2 + 2 \\cdot 2\\sqrt{3} \\cdot 1 + 1^2$\n$= 12 + 4\\sqrt{3} + 1 = 13 + 4\\sqrt{3}$.",
      },
      check: {
        id: "wsm-t4",
        prompt: "Liczba $(\\sqrt{7} + 2)(\\sqrt{7} - 2)$ jest równa:",
        options: { A: "$3$", B: "$11$", C: "$5$", D: "$7 - 2\\sqrt{7}$" },
        correct: "A",
        explanation: "Różnica kwadratów: $(\\sqrt{7})^2 - 2^2 = 7 - 4 = 3$.",
        trap: "$11$ to $7 + 4$ – w różnicy kwadratów jest minus.",
      },
    },
    {
      title: "Usuwanie niewymierności z mianownika",
      body:
        "Wynik w postaci $\\frac{1}{\\sqrt{2} - 1}$ zwykle trzeba zapisać bez pierwiastka w mianowniku. Mnożymy licznik i mianownik przez **sprzężenie** – to samo wyrażenie z przeciwnym znakiem w środku:\n\n" +
        "• przy $\\sqrt{2} - 1$ mnożymy przez $\\sqrt{2} + 1$,\n\n" +
        "• przy samym $\\sqrt{3}$ wystarczy pomnożyć przez $\\sqrt{3}$.\n\n" +
        "W mianowniku powstaje różnica kwadratów, a ona „zjada” pierwiastek. Mnożenie licznika i mianownika przez tę samą liczbę nie zmienia wartości ułamka.",
      example: {
        prompt: "Usuń niewymierność z mianownika: $\\frac{1}{\\sqrt{2} - 1}$.",
        solution:
          "$\\frac{1}{\\sqrt{2} - 1} \\cdot \\frac{\\sqrt{2} + 1}{\\sqrt{2} + 1}$\n" +
          "Mianownik: $(\\sqrt{2})^2 - 1^2 = 2 - 1 = 1$.\n" +
          "Wynik: $\\sqrt{2} + 1$.",
      },
      check: {
        id: "wsm-t5",
        prompt: "Liczba $\\frac{2}{\\sqrt{3} + 1}$ jest równa:",
        options: { A: "$\\sqrt{3} - 1$", B: "$\\sqrt{3} + 1$", C: "$\\frac{\\sqrt{3} - 1}{2}$", D: "$2\\sqrt{3} - 2$" },
        correct: "A",
        explanation: "$\\frac{2(\\sqrt{3} - 1)}{(\\sqrt{3} + 1)(\\sqrt{3} - 1)} = \\frac{2(\\sqrt{3} - 1)}{3 - 1} = \\sqrt{3} - 1$.",
        trap: "$2\\sqrt{3} - 2$ to sam licznik – zapomniany mianownik $3 - 1 = 2$.",
      },
    },
    {
      title: "Wzory od tyłu – rozkład na czynniki",
      body:
        "Te same wzory czytane od prawej do lewej zamieniają sumę w iloczyn:\n\n" +
        "• $x^2 - 9 = (x - 3)(x + 3)$,\n\n" +
        "• $x^2 + 6x + 9 = (x + 3)^2$,\n\n" +
        "• $4x^2 - 4x + 1 = (2x - 1)^2$.\n\n" +
        "Jak rozpoznać kwadrat? Pierwszy i ostatni wyraz są kwadratami ($x^2$ i $9 = 3^2$), a środkowy to $2 \\cdot x \\cdot 3$. " +
        "Iloczyn przydaje się w równaniach: iloczyn jest zerem, gdy któryś czynnik jest zerem – bez liczenia delty.",
      example: {
        prompt: "Rozwiąż równanie $x^2 - 10x + 25 = 0$.",
        solution: "$x^2 - 10x + 25 = (x - 5)^2$, bo $10x = 2 \\cdot x \\cdot 5$.\n$(x - 5)^2 = 0$, więc $x = 5$.",
      },
      check: {
        id: "wsm-t6",
        prompt: "Wyrażenie $x^2 - 6x + 9$ jest równe:",
        options: { A: "$(x - 3)^2$", B: "$(x + 3)^2$", C: "$(x - 3)(x + 3)$", D: "$(x - 9)^2$" },
        correct: "A",
        explanation: "$(x - 3)^2 = x^2 - 2 \\cdot 3x + 9 = x^2 - 6x + 9$.",
        trap: "$(x - 3)(x + 3) = x^2 - 9$ – to różnica kwadratów, bez wyrazu z $x$.",
      },
    },
    {
      title: "Dwa triki do zadań „wykaż”",
      body:
        "• Kwadrat dowolnej liczby jest nieujemny: $(a - b)^2 \\ge 0$. Po rozwinięciu: $a^2 - 2ab + b^2 \\ge 0$, czyli $a^2 + b^2 \\ge 2ab$. " +
        "Tak dowodzi się większości nierówności na maturze – przenieś wszystko na jedną stronę i zwiń w kwadrat.\n\n" +
        "• Różnica kwadratów sumy i różnicy: $(a + b)^2 - (a - b)^2 = 4ab$ – kwadraty i $b^2$ się skracają.",
      example: {
        prompt: "Wykaż, że dla każdej liczby rzeczywistej $x$ prawdziwa jest nierówność $x^2 + 9 \\ge 6x$.",
        solution:
          "Przenosimy wszystko na lewą stronę: $x^2 - 6x + 9 \\ge 0$.\n" +
          "Lewa strona to $(x - 3)^2$.\n" +
          "Kwadrat liczby jest nieujemny, więc nierówność jest prawdziwa dla każdego $x$.",
      },
      check: {
        id: "wsm-t7",
        prompt: "Wyrażenie $(x + 3)^2 - (x - 3)^2$ jest równe:",
        options: { A: "$12x$", B: "$18$", C: "$0$", D: "$6x$" },
        correct: "A",
        explanation: "$(x^2 + 6x + 9) - (x^2 - 6x + 9) = 12x$.",
        trap: "Odejmując nawias, zmieniasz znaki wszystkich wyrazów: $-(-6x) = +6x$.",
      },
    },
  ],
  formulas: [
    { label: "Kwadrat sumy", tex: "(a + b)^2 = a^2 + 2ab + b^2" },
    { label: "Kwadrat różnicy", tex: "(a - b)^2 = a^2 - 2ab + b^2" },
    { label: "Różnica kwadratów", tex: "a^2 - b^2 = (a - b)(a + b)" },
    { label: "Sześcian sumy", tex: "(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3" },
    { label: "Sześcian różnicy", tex: "(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3" },
    { label: "Suma sześcianów", tex: "a^3 + b^3 = (a + b)(a^2 - ab + b^2)" },
    { label: "Różnica sześcianów", tex: "a^3 - b^3 = (a - b)(a^2 + ab + b^2)" },
  ],
  traps: [
    "$(a + b)^2 \\neq a^2 + b^2$ – zawsze pamiętaj o $2ab$.",
    "$(-a - b)^2 = (a + b)^2$ – minus w kwadracie znika.",
    "Przy $(2x)^2$ do kwadratu idzie też współczynnik: $4x^2$.",
  ],
  openTasks: [
    {
      id: "wsm-o1",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Oblicz wartość wyrażenia $(\\sqrt{5} + 1)^2 - 2\\sqrt{5}$.",
      answers: ["6"],
      hints: ["Rozwiń kwadrat sumy: $(a + b)^2 = a^2 + 2ab + b^2$."],
      solution: [
        { step: "Rozwinięcie: $(\\sqrt{5} + 1)^2 = 5 + 2\\sqrt{5} + 1$.", points: 1 },
        { step: "Obliczenie: $6 + 2\\sqrt{5} - 2\\sqrt{5} = 6$.", points: 1 },
      ],
    },
    {
      id: "wsm-o2",
      difficulty: "zaawansowany",
      points: 3,
      prompt: "Wiadomo, że $a + b = 7$ i $ab = 10$. Oblicz $a^2 + b^2$.",
      answers: ["29"],
      hints: ["Zacznij od wzoru na $(a + b)^2$."],
      solution: [
        { step: "Zapisanie wzoru: $(a + b)^2 = a^2 + 2ab + b^2$.", points: 1 },
        { step: "Podstawienie: $49 = a^2 + b^2 + 20$.", points: 1 },
        { step: "Wynik: $a^2 + b^2 = 29$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "wsm-p1",
        prompt: "Wyrażenie $(x + 3)^2$ jest równe:",
        options: { A: "$x^2 + 6x + 9$", B: "$x^2 + 9$", C: "$x^2 + 3x + 9$", D: "$x^2 + 6x + 6$" },
        correct: "A",
        hints: [
          "Użyj wzoru $(a + b)^2 = a^2 + 2ab + b^2$ dla $a = x$ i $b = 3$.",
          "$a^2 = x^2$, $2ab = 2 \\cdot x \\cdot 3$, $b^2 = 9$. Dodaj te trzy części.",
        ],
        explanation: "$x^2 + 2 \\cdot x \\cdot 3 + 3^2 = x^2 + 6x + 9$.",
        trap: "$(x + 3)^2 \\neq x^2 + 9$! Bez wyrazu $2ab$ robisz najpopularniejszy błąd w historii matur.",
      },
      {
        id: "wsm-p2",
        prompt: "Wyrażenie $x^2 - 25$ można zapisać w postaci:",
        options: { A: "$(x - 5)(x + 5)$", B: "$(x - 5)^2$", C: "$(x - 25)(x + 25)$", D: "$(x + 5)^2$" },
        correct: "A",
        hints: [
          "To różnica kwadratów, bo $25 = 5^2$.",
          "$a^2 - b^2 = (a - b)(a + b)$, gdzie $a = x$ i $b = 5$.",
        ],
        explanation: "$x^2 - 5^2 = (x - 5)(x + 5)$.",
        trap: "Różnica kwadratów to iloczyn RÓŻNICY i SUMY, a nie kwadrat różnicy: $(x - 5)^2 = x^2 - 10x + 25$.",
      },
      {
        id: "wsm-p3",
        prompt: "Wyrażenie $(2a - 1)^2$ jest równe:",
        options: { A: "$4a^2 - 4a + 1$", B: "$4a^2 + 1$", C: "$2a^2 - 4a + 1$", D: "$4a^2 - 2a + 1$" },
        correct: "A",
        hints: [
          "Pierwszym składnikiem jest $2a$, więc jego kwadrat to $4a^2$.",
          "$(2a)^2 = 4a^2$ oraz $2 \\cdot 2a \\cdot 1 = 4a$.",
        ],
        explanation: "$(2a)^2 - 2 \\cdot 2a \\cdot 1 + 1^2 = 4a^2 - 4a + 1$.",
        trap: "Do kwadratu idzie CAŁE $2a$: $(2a)^2 = 4a^2$, a nie $2a^2$.",
      },
    ],
    sredni: [
      {
        id: "wsm-s1",
        prompt: "Liczba $(\\sqrt{3} - 1)^2$ jest równa:",
        options: { A: "$4 - 2\\sqrt{3}$", B: "$2$", C: "$4 + 2\\sqrt{3}$", D: "$2 - 2\\sqrt{3}$" },
        correct: "A",
        explanation: "$3 - 2\\sqrt{3} + 1 = 4 - 2\\sqrt{3}$.",
      },
      {
        id: "wsm-s2",
        prompt: "Liczba $(\\sqrt{7} - \\sqrt{2})(\\sqrt{7} + \\sqrt{2})$ jest równa:",
        options: { A: "$5$", B: "$9$", C: "$\\sqrt{5}$", D: "$3$" },
        correct: "A",
        explanation: "Różnica kwadratów: $7 - 2 = 5$.",
      },
      {
        id: "wsm-s3",
        prompt: "Wyrażenie $(x - 2)^2 - (x + 2)^2$ jest równe:",
        options: { A: "$-8x$", B: "$0$", C: "$-8$", D: "$2x^2 + 8$" },
        correct: "A",
        explanation: "$(x^2 - 4x + 4) - (x^2 + 4x + 4) = -8x$.",
        trap: "Minus przed nawiasem zmienia znaki WSZYSTKICH wyrazów drugiego kwadratu – łącznie z $4$.",
      },
    ],
    zaawansowany: [
      {
        id: "wsm-z1",
        prompt: "Liczba $\\frac{2}{\\sqrt{5} - \\sqrt{3}}$ jest równa:",
        options: {
          A: "$\\sqrt{5} + \\sqrt{3}$",
          B: "$\\sqrt{5} - \\sqrt{3}$",
          C: "$\\frac{\\sqrt{5} + \\sqrt{3}}{2}$",
          D: "$2\\left(\\sqrt{5} + \\sqrt{3}\\right)$",
        },
        correct: "A",
        explanation: "$\\frac{2(\\sqrt{5} + \\sqrt{3})}{5 - 3} = \\sqrt{5} + \\sqrt{3}$.",
        trap: "Mnożysz licznik i mianownik przez sprzężenie $\\sqrt{5} + \\sqrt{3}$. W mianowniku zostaje $5 - 3 = 2$.",
      },
      {
        id: "wsm-z2",
        prompt: "Wyrażenie $(a + 1)^3$ jest równe:",
        options: {
          A: "$a^3 + 3a^2 + 3a + 1$",
          B: "$a^3 + 1$",
          C: "$a^3 + 3a + 1$",
          D: "$a^3 + 3a^2 + 1$",
        },
        correct: "A",
        explanation: "Ze wzoru na sześcian sumy: $a^3 + 3a^2 \\cdot 1 + 3a \\cdot 1^2 + 1^3$.",
      },
      {
        id: "wsm-z3",
        prompt: "Liczba $(2 + \\sqrt{3})^2 + (2 - \\sqrt{3})^2$ jest równa:",
        options: { A: "$14$", B: "$8$", C: "$14 + 8\\sqrt{3}$", D: "$2$" },
        correct: "A",
        explanation: "$(7 + 4\\sqrt{3}) + (7 - 4\\sqrt{3}) = 14$.",
      },
    ],
  },
};

export default content;
