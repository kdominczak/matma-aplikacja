import { numberLine } from "@/lib/plot";
import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Nierówność ma wiele rozwiązań",
      body:
        "Równanie $2x = 6$ ma jedno rozwiązanie: $x = 3$. Nierówność $2x > 6$ ma ich nieskończenie wiele – każda liczba większa od $3$.\n\n" +
        "Dlatego wynik nierówności to **zbiór**: zapisujesz go jako $x > 3$ albo przedziałem $(3, +\\infty)$.\n\n" +
        "Rozwiązuje się ją prawie tak samo jak równanie: wyrazy z $x$ na jedną stronę, liczby na drugą, na końcu dzielenie przez liczbę przy $x$.",
      example: {
        prompt: "Rozwiąż nierówność $3x - 5 > 7$.",
        solution: "$3x > 7 + 5$\n$3x > 12$\n$x > 4$, czyli $x \\in (4, +\\infty)$.",
      },
      check: {
        id: "nl-t1",
        prompt: "Zbiorem rozwiązań nierówności $2x + 1 \\le 9$ jest:",
        options: { A: "$(-\\infty, 4\\rangle$", B: "$\\langle 4, +\\infty)$", C: "$(-\\infty, 5\\rangle$", D: "$(-\\infty, 4)$" },
        correct: "A",
        explanation: "$2x \\le 8$, więc $x \\le 4$ – z czwórką (nierówność nieostra).",
        trap: "Znak $\\le$ oznacza, że koniec $4$ należy do zbioru – nawias domknięty.",
      },
    },
    {
      title: "Ułamki – pomnóż przez wspólny mianownik",
      body:
        "Gdy w nierówności są ułamki, pomnóż **obie strony** przez wspólny mianownik (np. przez $6$, gdy są $\\frac{x}{2}$ i $\\frac{x}{3}$). " +
        "Mnożenie przez liczbę dodatnią nie zmienia znaku nierówności.\n\n" +
        "Uważaj na licznik z kilkoma wyrazami – po pomnożeniu weź go w nawias: $6 \\cdot \\frac{x + 1}{3} = 2(x + 1) = 2x + 2$.",
      example: {
        prompt: "Rozwiąż nierówność $\\frac{x}{2} - 1 \\ge \\frac{x + 1}{3}$.",
        solution:
          "Mnożymy obie strony przez $6$:\n" +
          "$3x - 6 \\ge 2(x + 1)$\n" +
          "$3x - 6 \\ge 2x + 2$\n" +
          "$x \\ge 8$, czyli $x \\in \\langle 8, +\\infty)$.",
      },
      check: {
        id: "nl-t2",
        prompt: "Zbiorem rozwiązań nierówności $\\frac{x}{3} + 1 > \\frac{x}{2}$ jest:",
        options: { A: "$(-\\infty, 6)$", B: "$(6, +\\infty)$", C: "$(-\\infty, -6)$", D: "$(-6, +\\infty)$" },
        correct: "A",
        explanation: "Mnożymy przez $6$: $2x + 6 > 3x$, więc $6 > x$, czyli $x < 6$.",
        trap: "Wynik $6 > x$ czytamy „$x$ mniejsze od $6$” – łatwo odwrócić kierunek przy przepisywaniu.",
      },
    },
    {
      title: "Liczba ujemna odwraca znak",
      body:
        "Najważniejsza zasada działu: **mnożąc albo dzieląc obie strony przez liczbę ujemną, odwracasz znak nierówności** ($<$ na $>$, $\\le$ na $\\ge$).\n\n" +
        "Dlaczego? Weź prawdziwą nierówność $2 < 3$ i pomnóż przez $-1$: wychodzi $-2$ i $-3$, a przecież $-2 > -3$. Minus „przewraca” kolejność liczb na osi.\n\n" +
        "Dodawanie i odejmowanie (także liczb ujemnych) znaku nie zmienia.",
      example: {
        prompt: "Rozwiąż nierówność $4 - 2x \\le 10$.",
        solution: "$-2x \\le 6$\nDzielimy przez $-2$ i odwracamy znak:\n$x \\ge -3$, czyli $x \\in \\langle -3, +\\infty)$.",
      },
      check: {
        id: "nl-t3",
        prompt: "Rozwiązaniem nierówności $-3x > 12$ jest:",
        options: { A: "$x < -4$", B: "$x > -4$", C: "$x > 4$", D: "$x < 4$" },
        correct: "A",
        explanation: "Dzielimy przez $-3$ i odwracamy znak: $x < -4$.",
        trap: "$x > -4$ – podzielone przez liczbę ujemną bez odwrócenia znaku. To najczęstszy błąd w tym dziale.",
      },
    },
    {
      title: "Przedział i oś liczbowa",
      body:
        "Wynik zapisujemy przedziałem albo zaznaczamy na osi:\n\n" +
        "• nierówność ostra ($<$, $>$) – nawias okrągły, puste kółko (koniec **nie** należy),\n\n" +
        "• nierówność nieostra ($\\le$, $\\ge$) – nawias ostry $\\langle\\ \\rangle$ (albo kwadratowy), pełne kółko (koniec należy),\n\n" +
        "• przy nieskończoności zawsze nawias okrągły.\n\n" +
        "Na rysunku: $x \\ge -2$, czyli $\\langle -2, +\\infty)$ – pełne kółko w $-2$ i zamalowana półprosta w prawo.",
      plot: numberLine([-4, 5.5], [{ from: -2, to: Infinity }], [-2, 0, 3]),
      check: {
        id: "nl-t4",
        prompt: "Nierówność $x < 3$ zapisana przedziałem to:",
        options: { A: "$(-\\infty, 3)$", B: "$(-\\infty, 3\\rangle$", C: "$(3, +\\infty)$", D: "$\\langle 3, +\\infty)$" },
        correct: "A",
        explanation: "Liczby mniejsze od $3$, bez trójki – nawias okrągły przy $3$.",
        trap: "Nawias domknięty przy $3$ oznaczałby $x \\le 3$.",
      },
    },
    {
      title: "Dwie nierówności naraz – część wspólna",
      body:
        "Układ nierówności (zapisany klamrą) wymaga, żeby **obie** były spełnione jednocześnie. Rozwiąż każdą osobno, zaznacz obie na osi i weź część wspólną – miejsce, gdzie zamalowania się nakładają.\n\n" +
        "Podwójna nierówność $-1 < 2x + 1 \\le 7$ to też układ – można ją rozwiązywać „na trzech piętrach” naraz: $-2 < 2x \\le 6$, czyli $-1 < x \\le 3$.\n\n" +
        "Na rysunku: część wspólna $x > 2$ i $x \\le 6$, czyli $(2, 6\\rangle$.",
      plot: numberLine([-1, 8.5], [{ from: 2, to: 6, fromOpen: true }], [0, 2, 6]),
      example: {
        prompt: "Rozwiąż układ: $2x - 1 > 3$ i $x + 4 \\le 10$.",
        solution: "Pierwsza: $2x > 4$, więc $x > 2$.\nDruga: $x \\le 6$.\nCzęść wspólna: $x \\in (2, 6\\rangle$.",
      },
      check: {
        id: "nl-t5",
        prompt: "Ile liczb całkowitych spełnia jednocześnie nierówności $x > 1$ i $x \\le 4$?",
        options: { A: "$3$", B: "$4$", C: "$2$", D: "$5$" },
        correct: "A",
        explanation: "To przedział $(1, 4\\rangle$: liczby całkowite $2$, $3$, $4$ – trzy.",
        trap: "$1$ nie należy (nierówność ostra), a $4$ należy – policz końce uważnie.",
      },
    },
    {
      title: "Najmniejsza liczba całkowita",
      body:
        "Częste pytanie maturalne: „najmniejsza liczba całkowita spełniająca nierówność”. Najpierw rozwiąż nierówność, potem spójrz na oś:\n\n" +
        "• $x > \\frac{8}{3} \\approx 2{,}67$ – najmniejsza całkowita to $3$,\n\n" +
        "• $x \\ge 3$ – najmniejsza całkowita to $3$ (sam koniec należy),\n\n" +
        "• $x > 3$ – najmniejsza całkowita to $4$.\n\n" +
        "Ułamek zamień na przybliżenie dziesiętne – wtedy od razu widać, między którymi liczbami całkowitymi leży.",
      example: {
        prompt: "Wyznacz najmniejszą liczbę całkowitą spełniającą nierówność $3x + 2 > 10$.",
        solution: "$3x > 8$, więc $x > \\frac{8}{3} \\approx 2{,}67$.\nNajmniejsza liczba całkowita większa od $2{,}67$ to $3$.",
      },
      check: {
        id: "nl-t6",
        prompt: "Najmniejszą liczbą całkowitą spełniającą nierówność $2x - 7 \\ge 0$ jest:",
        options: { A: "$4$", B: "$3$", C: "$3{,}5$", D: "$7$" },
        correct: "A",
        explanation: "$x \\ge 3{,}5$ – najmniejsza liczba całkowita nie mniejsza od $3{,}5$ to $4$.",
        trap: "$3{,}5$ nie jest liczbą całkowitą, a $3 < 3{,}5$ nie spełnia nierówności.",
      },
    },
    {
      title: "Nawiasy – najpierw wymnóż",
      body:
        "Gdy w nierówności są nawiasy, wymnóż je, pilnując znaków (minus przed nawiasem zmienia wszystkie znaki w środku), uprość obie strony i dopiero wtedy przenoś wyrazy.\n\n" +
        "Jeśli $x$ się skróci, zostaje zdanie o liczbach:\n\n" +
        "• prawdziwe (np. $0 < 5$) – rozwiązaniem są **wszystkie** liczby rzeczywiste,\n\n" +
        "• fałszywe (np. $0 > 5$) – **brak** rozwiązań.",
      example: {
        prompt: "Rozwiąż nierówność $2(x - 3) < 5x + 3$.",
        solution: "$2x - 6 < 5x + 3$\n$-3x < 9$\nDzielimy przez $-3$ i odwracamy znak: $x > -3$.",
      },
      check: {
        id: "nl-t7",
        prompt: "Zbiorem rozwiązań nierówności $3(1 - x) \\ge 2x - 7$ jest:",
        options: { A: "$(-\\infty, 2\\rangle$", B: "$\\langle 2, +\\infty)$", C: "$(-\\infty, -2\\rangle$", D: "$(-\\infty, 1\\rangle$" },
        correct: "A",
        explanation: "$3 - 3x \\ge 2x - 7$, więc $10 \\ge 5x$, czyli $x \\le 2$.",
        trap: "$\\langle 2, +\\infty)$ – odwrócony znak bez dzielenia przez liczbę ujemną (tu dzielimy przez dodatnie $5$).",
      },
    },
  ],
  formulas: [
    { label: "Dzielenie przez liczbę dodatnią", tex: "ax > b,\\ a > 0 \\Rightarrow x > \\frac{b}{a}" },
    { label: "Dzielenie przez liczbę ujemną", tex: "ax > b,\\ a < 0 \\Rightarrow x < \\frac{b}{a}" },
    { label: "Przedział otwarty", tex: "x > a \\iff x \\in (a, +\\infty)" },
    { label: "Przedział domknięty z jednej strony", tex: "x \\le a \\iff x \\in (-\\infty, a\\rangle" },
  ],
  traps: [
    "Mnożenie lub dzielenie przez liczbę ujemną odwraca znak nierówności.",
    "Przy nieskończoności nawias jest zawsze okrągły.",
    "Mnożąc przez wspólny mianownik, mnożysz każdy wyraz – także te bez ułamka.",
  ],
  openTasks: [
    {
      id: "nl-o1",
      difficulty: "sredni",
      points: 2,
      prompt: "Rozwiąż nierówność $\\frac{x - 1}{2} - \\frac{x + 2}{3} \\le 1$. Podaj największą liczbę, która ją spełnia.",
      answers: ["13"],
      hints: ["Pomnóż obie strony przez wspólny mianownik $6$."],
      solution: [
        { step: "Pomnożenie przez $6$: $3(x - 1) - 2(x + 2) \\le 6$.", points: 1 },
        { step: "Rozwiązanie: $x - 7 \\le 6$, czyli $x \\le 13$ – największa liczba to $13$.", points: 1 },
      ],
    },
    {
      id: "nl-o2",
      difficulty: "podstawowy",
      points: 2,
      prompt: "Ile liczb naturalnych dodatnich spełnia nierówność $3(x - 2) < x + 9$?",
      answers: ["7"],
      hints: ["Rozwiąż nierówność, a potem policz liczby $1, 2, 3, \\ldots$ spełniające wynik."],
      solution: [
        { step: "Rozwiązanie: $3x - 6 < x + 9 \\Rightarrow 2x < 15 \\Rightarrow x < 7{,}5$.", points: 1 },
        { step: "Liczby $1, 2, \\ldots, 7$ – jest ich $7$.", points: 1 },
      ],
    },
    {
      id: "nl-o3",
      difficulty: "zaawansowany",
      points: 2,
      prompt: "Rozwiąż nierówność $\\frac{2x + 1}{3} - \\frac{x}{2} > 1$. Podaj najmniejszą liczbę całkowitą, która ją spełnia.",
      answers: ["5"],
      hints: ["Pomnóż obie strony przez $6$ – każdy wyraz, także jedynkę po prawej."],
      solution: [
        { step: "Pomnożenie przez $6$: $2(2x + 1) - 3x > 6$, czyli $x + 2 > 6$.", points: 1 },
        { step: "Rozwiązanie: $x > 4$ – najmniejsza liczba całkowita to $5$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "nl-p1",
        prompt: "Zbiorem rozwiązań nierówności $2x - 4 > 0$ jest:",
        options: { A: "$(-\\infty, 2)$", B: "$(2, +\\infty)$", C: "$\\langle 2, +\\infty)$", D: "$(-2, +\\infty)$" },
        correct: "B",
        hints: [
          "Przenieś $-4$ na prawą stronę i podziel przez 2.",
          "$2x > 4$. Dzielisz przez $2 > 0$, więc znak się nie zmienia.",
        ],
        explanation: "$2x > 4$, więc $x > 2$. Nierówność jest ostra, dlatego nawias okrągły.",
        trap: "Ostry znak $>$ to nawias okrągły. Nawias ostry przy $2$ znaczyłby, że $2$ też pasuje – a nie pasuje.",
      },
      {
        id: "nl-p2",
        prompt: "Rozwiązaniem nierówności $-3x \\le 9$ jest:",
        options: { A: "$x \\le -3$", B: "$x \\ge -3$", C: "$x \\le 3$", D: "$x \\ge 3$" },
        correct: "B",
        hints: [
          "Dzielisz przez liczbę ujemną – co dzieje się wtedy ze znakiem nierówności?",
          "Podziel obie strony przez $-3$ i odwróć znak: $\\le$ zmienia się w $\\ge$.",
        ],
        explanation: "Dzielimy przez $-3$ i zmieniamy zwrot: $x \\ge -3$.",
        trap: "Dzielisz przez minus? Odwracasz znak. Zapomnisz – CKE ma już przygotowaną błędną odpowiedź specjalnie dla Ciebie.",
      },
      {
        id: "nl-p3",
        prompt: "Liczba $x = 2$ spełnia nierówność:",
        options: { A: "$3x - 1 > 5$", B: "$x + 4 < 6$", C: "$2x - 1 \\ge 3$", D: "$5 - x > 3$" },
        correct: "C",
        hints: [
          "Podstaw $x = 2$ do każdej nierówności i sprawdź, czy jest prawdziwa.",
          "Dla odpowiedzi C: $2 \\cdot 2 - 1 = 3$. Czy $3 \\ge 3$?",
        ],
        explanation: "$2 \\cdot 2 - 1 = 3 \\ge 3$ – prawda. W pozostałych wychodzi równość przy nierówności ostrej.",
        trap: "Uważaj na granice: $5 > 5$ to fałsz, ale $3 \\ge 3$ to prawda.",
      },
    ],
    sredni: [
      {
        id: "nl-s1",
        prompt: "Najmniejszą liczbą całkowitą spełniającą nierówność $5x + 1 > 12$ jest:",
        options: { A: "$2$", B: "$3$", C: "$11$", D: "$12$" },
        correct: "B",
        explanation: "$5x > 11$, czyli $x > 2{,}2$. Najmniejsza liczba całkowita to $3$.",
        trap: "$x > 2{,}2$ – najmniejsza CAŁKOWITA to $3$. $2$ nie jest większe od $2{,}2$.",
      },
      {
        id: "nl-s2",
        prompt: "Zbiorem rozwiązań nierówności $\\frac{x}{2} - 1 \\ge \\frac{x + 1}{3}$ jest:",
        options: {
          A: "$\\langle 8, +\\infty)$",
          B: "$(8, +\\infty)$",
          C: "$(-\\infty, 8\\rangle$",
          D: "$\\langle -8, +\\infty)$",
        },
        correct: "A",
        explanation: "Po pomnożeniu przez 6: $3x - 6 \\ge 2x + 2$, więc $x \\ge 8$.",
        trap: "Mnożąc przez 6, mnożysz KAŻDY wyraz – także samotną jedynkę: $-1 \\cdot 6 = -6$.",
      },
      {
        id: "nl-s3",
        prompt: "Zbiorem rozwiązań nierówności $2(x - 3) < 5x + 3$ jest:",
        options: { A: "$(-3, +\\infty)$", B: "$(-\\infty, -3)$", C: "$(3, +\\infty)$", D: "$(-\\infty, 3)$" },
        correct: "A",
        explanation: "$2x - 6 < 5x + 3 \\Rightarrow -9 < 3x \\Rightarrow x > -3$.",
      },
    ],
    zaawansowany: [
      {
        id: "nl-z1",
        prompt: "Ile liczb całkowitych dodatnich spełnia nierówność $\\frac{2x - 1}{3} < \\frac{x + 4}{2}$?",
        options: { A: "$12$", B: "$13$", C: "$14$", D: "$15$" },
        correct: "B",
        explanation: "Po pomnożeniu przez 6: $4x - 2 < 3x + 12$, czyli $x < 14$. Liczby $1, \\ldots, 13$ – jest ich 13.",
      },
      {
        id: "nl-z2",
        prompt: "Zbiorem rozwiązań nierówności $(x - 1)^2 \\ge x^2 + 7$ jest:",
        options: {
          A: "$(-\\infty, -3\\rangle$",
          B: "$\\langle -3, +\\infty)$",
          C: "$(-\\infty, 3\\rangle$",
          D: "$\\langle 3, +\\infty)$",
        },
        correct: "A",
        explanation: "$x^2 - 2x + 1 \\ge x^2 + 7 \\Rightarrow -2x \\ge 6 \\Rightarrow x \\le -3$.",
      },
      {
        id: "nl-z3",
        prompt: "Zbiorem rozwiązań nierówności $ax + 2 > 8$ jest przedział $(-\\infty, -2)$. Wtedy:",
        options: { A: "$a = -3$", B: "$a = 3$", C: "$a = -4$", D: "$a = 5$" },
        correct: "A",
        explanation: "$ax > 6$. Zwrot się zmienił, więc $a < 0$ i $x < \\frac{6}{a} = -2$, stąd $a = -3$.",
        trap: "Zwrot nierówności się zmienił – to znak, że dzielenie było przez liczbę ujemną, więc $a < 0$.",
      },
    ],
  },
};

export default content;
