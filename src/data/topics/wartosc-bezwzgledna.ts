import { numberLine } from "@/lib/plot";
import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Wartość bezwzględna to odległość od zera",
      body:
        "$|x|$ to odległość liczby $x$ od zera na osi liczbowej. Odległość nie może być ujemna, dlatego:\n\n" +
        "• $|5| = 5$ i $|-5| = 5$ – obie liczby leżą $5$ kroków od zera,\n\n" +
        "• $|0| = 0$,\n\n" +
        "• $|x| \\ge 0$ dla każdej liczby.\n\n" +
        "Na osi: liczby $-5$ i $5$ są w tej samej odległości od zera – dlatego mają tę samą wartość bezwzględną.",
      plot: numberLine([-7, 7.5], [], [-5, 0, 5], [-5, 5]),
      check: {
        id: "abs-t1",
        prompt: "Wartość wyrażenia $|-7| + |3| - |-2|$ jest równa:",
        options: { A: "$8$", B: "$-6$", C: "$12$", D: "$2$" },
        correct: "A",
        explanation: "$|-7| = 7$, $|3| = 3$, $|-2| = 2$, więc $7 + 3 - 2 = 8$.",
        trap: "Wartość bezwzględna „zdejmuje minus” tylko wewnątrz kresek – minus przed $|-2|$ zostaje.",
      },
    },
    {
      title: "Definicja – dwa przypadki",
      body:
        "Formalnie: $|x| = x$, gdy $x \\ge 0$, oraz $|x| = -x$, gdy $x < 0$.\n\n" +
        "Drugi przypadek bywa mylący: $-x$ dla ujemnego $x$ jest liczbą **dodatnią**. Np. dla $x = -4$: $-x = -(-4) = 4$.\n\n" +
        "Czyli: liczba nieujemna zostaje bez zmian, liczbie ujemnej zmieniamy znak.",
      example: {
        prompt: "Oblicz $|x|$ dla $x = 6$ i dla $x = -2{,}5$.",
        solution: "$6 \\ge 0$, więc $|6| = 6$.\n$-2{,}5 < 0$, więc $|-2{,}5| = -(-2{,}5) = 2{,}5$.",
      },
      check: {
        id: "abs-t2",
        prompt: "Jeżeli $x < 0$, to $|x|$ jest równe:",
        options: { A: "$-x$", B: "$x$", C: "$0$", D: "$x^2$" },
        correct: "A",
        explanation: "Dla liczby ujemnej $|x| = -x$ – to liczba dodatnia, np. $|-3| = -(-3) = 3$.",
        trap: "„$-x$” nie znaczy „liczba ujemna” – dla $x < 0$ to liczba dodatnia.",
      },
    },
    {
      title: "Opuszczanie kresek – najpierw znak",
      body:
        "Gdy w środku jest wyrażenie, zadaj jedno pytanie: **czy to, co w środku, jest dodatnie, czy ujemne?**\n\n" +
        "• jest nieujemne – przepisz bez zmian: $|\\sqrt{5} - 2| = \\sqrt{5} - 2$ (bo $\\sqrt{5} \\approx 2{,}24 > 2$),\n\n" +
        "• jest ujemne – odwróć kolejność (zmień znak): $|1 - \\sqrt{2}| = \\sqrt{2} - 1$ (bo $\\sqrt{2} \\approx 1{,}41 > 1$).\n\n" +
        "Wartość przybliżona pierwiastka wystarczy, żeby ustalić znak. Wynik po opuszczeniu kresek zawsze musi wyjść nieujemny.",
      example: {
        prompt: "Oblicz $|3 - \\sqrt{10}| + |\\sqrt{10} - 2|$.",
        solution:
          "$\\sqrt{10} \\approx 3{,}16$.\n" +
          "$3 - \\sqrt{10} < 0$, więc $|3 - \\sqrt{10}| = \\sqrt{10} - 3$.\n" +
          "$\\sqrt{10} - 2 > 0$, więc zostaje bez zmian.\n" +
          "Suma: $\\sqrt{10} - 3 + \\sqrt{10} - 2 = 2\\sqrt{10} - 5$.",
      },
      check: {
        id: "abs-t3",
        prompt: "Liczba $|2 - \\sqrt{5}|$ jest równa:",
        options: { A: "$\\sqrt{5} - 2$", B: "$2 - \\sqrt{5}$", C: "$2 + \\sqrt{5}$", D: "$-2 - \\sqrt{5}$" },
        correct: "A",
        explanation: "$\\sqrt{5} \\approx 2{,}24 > 2$, więc $2 - \\sqrt{5} < 0$ i trzeba zmienić znak: $\\sqrt{5} - 2$.",
        trap: "$2 - \\sqrt{5}$ jest ujemne, a wartość bezwzględna nie może być ujemna.",
      },
    },
    {
      title: "$|x - a|$ to odległość $x$ od $a$",
      body:
        "To najważniejsza myśl w całym dziale: $|x - a|$ to odległość między liczbami $x$ i $a$ na osi.\n\n" +
        "• $|x - 3|$ – odległość $x$ od $3$,\n\n" +
        "• $|x + 2| = |x - (-2)|$ – odległość $x$ od $-2$ (plus w środku oznacza liczbę ujemną!).\n\n" +
        "Dzięki temu równania i nierówności z wartością bezwzględną rozwiązuje się rysunkiem, bez rozpisywania przypadków.",
      example: {
        prompt: "Jaka jest odległość liczb $-3$ i $5$ na osi liczbowej?",
        solution: "$|5 - (-3)| = |8| = 8$.\nNa osi: od $-3$ do $5$ jest $8$ kroków.",
      },
      check: {
        id: "abs-t4",
        prompt: "Wyrażenie $|x + 4|$ oznacza odległość liczby $x$ od liczby:",
        options: { A: "$-4$", B: "$4$", C: "$0$", D: "$x$" },
        correct: "A",
        explanation: "$|x + 4| = |x - (-4)|$ – odległość od $-4$.",
        trap: "Plus w środku to odległość od liczby UJEMNEJ.",
      },
    },
    {
      title: "Równanie $|x - a| = r$",
      body:
        "Szukamy liczb odległych od $a$ dokładnie o $r$. Na osi są dwie takie liczby – po obu stronach $a$:\n\n" +
        "$$x = a - r \\quad \\text{lub} \\quad x = a + r$$\n\n" +
        "Szczególne przypadki: $r = 0$ – jedno rozwiązanie $x = a$; $r < 0$ – brak rozwiązań (odległość nie jest ujemna).\n\n" +
        "Na rysunku: $|x - 3| = 5$, czyli liczby $5$ kroków od $3$: $-2$ i $8$.",
      plot: numberLine([-4, 10.5], [], [-2, 3, 8], [-2, 8]),
      example: {
        prompt: "Rozwiąż równanie $|2x + 1| = 7$.",
        solution:
          "$2x + 1 = 7$ lub $2x + 1 = -7$.\n" +
          "$2x = 6$ lub $2x = -8$.\n" +
          "$x = 3$ lub $x = -4$.",
      },
      check: {
        id: "abs-t5",
        prompt: "Rozwiązaniami równania $|x + 2| = 5$ są liczby:",
        options: { A: "$3$ i $-7$", B: "$-3$ i $7$", C: "$3$ i $7$", D: "$-3$ i $-7$" },
        correct: "A",
        explanation: "Liczby $5$ kroków od $-2$: $-2 + 5 = 3$ i $-2 - 5 = -7$.",
        trap: "Środkiem jest $-2$, a nie $2$ – stąd błędne $-3$ i $7$.",
      },
    },
    {
      title: "Nierówności – bliżej albo dalej",
      body:
        "• $|x - a| < r$ – liczby **bliżej** niż $r$ od $a$: jeden przedział $(a - r, a + r)$,\n\n" +
        "• $|x - a| > r$ – liczby **dalej** niż $r$: dwa kawałki $(-\\infty, a - r) \\cup (a + r, +\\infty)$.\n\n" +
        "Przy $\\le$ i $\\ge$ końce należą do zbioru (nawiasy domknięte, pełne kółka).\n\n" +
        "Na rysunku: $|x - 1| \\le 3$, czyli liczby co najwyżej $3$ kroki od $1$ – przedział $\\langle -2, 4\\rangle$.",
      plot: numberLine([-4, 6.5], [{ from: -2, to: 4 }], [-2, 1, 4]),
      example: {
        prompt: "Rozwiąż nierówność $|x - 2| > 3$.",
        solution:
          "Liczby dalej niż $3$ od $2$.\n" +
          "$2 - 3 = -1$ i $2 + 3 = 5$.\n" +
          "$x \\in (-\\infty, -1) \\cup (5, +\\infty)$.",
      },
      check: {
        id: "abs-t6",
        prompt: "Zbiorem rozwiązań nierówności $|x - 4| \\le 2$ jest:",
        options: { A: "$\\langle 2, 6\\rangle$", B: "$(-\\infty, 2\\rangle \\cup \\langle 6, +\\infty)$", C: "$\\langle -6, -2\\rangle$", D: "$\\langle -2, 2\\rangle$" },
        correct: "A",
        explanation: "Liczby co najwyżej $2$ od $4$: od $4 - 2 = 2$ do $4 + 2 = 6$, z końcami.",
        trap: "„Mniejsze lub równe” to jeden przedział wokół środka, a nie dwa kawałki na zewnątrz.",
      },
    },
    {
      title: "Pułapki: liczba ujemna po prawej stronie",
      body:
        "Zanim zaczniesz liczyć, spójrz na prawą stronę:\n\n" +
        "• $|x - 1| = -2$ – brak rozwiązań,\n\n" +
        "• $|x + 3| < -1$ – brak rozwiązań (odległość nie jest mniejsza od liczby ujemnej),\n\n" +
        "• $|x + 3| \\ge -1$ – **każda** liczba rzeczywista (odległość zawsze jest większa od liczby ujemnej).\n\n" +
        "Warto też pamiętać: $\\sqrt{x^2} = |x|$, np. $\\sqrt{(-3)^2} = 3$.",
      check: {
        id: "abs-t7",
        prompt: "Zbiorem rozwiązań nierówności $|x + 5| \\ge -2$ jest:",
        options: { A: "zbiór wszystkich liczb rzeczywistych", B: "zbiór pusty", C: "$\\langle -7, -3\\rangle$", D: "$(-\\infty, -7\\rangle \\cup \\langle -3, +\\infty)$" },
        correct: "A",
        explanation: "Lewa strona jest zawsze $\\ge 0$, więc jest większa od $-2$ dla każdego $x$.",
        trap: "Liczenie „jak zwykle” ($x + 5 \\ge -2$ lub…) daje bzdurę – najpierw sprawdź znak prawej strony.",
      },
    },
  ],
  formulas: [
    { label: "Definicja", tex: "|x| = \\begin{cases} x & \\text{dla } x \\ge 0 \\\\ -x & \\text{dla } x < 0 \\end{cases}" },
    { label: "Pierwiastek z kwadratu", tex: "\\sqrt{x^2} = |x|" },
    { label: "Iloczyn", tex: "|a \\cdot b| = |a| \\cdot |b|" },
    { label: "Równanie", tex: "|x - a| = r \\iff x = a - r \\ \\lor \\ x = a + r" },
    { label: "Nierówność „mniejsze”", tex: "|x - a| < r \\iff a - r < x < a + r" },
    { label: "Nierówność „większe”", tex: "|x - a| > r \\iff x < a - r \\ \\lor \\ x > a + r" },
  ],
  traps: [
    "$|x - a| < r$ to przedział w środku, $|x - a| > r$ – dwa kawałki na zewnątrz.",
    "$|x + 3|$ to odległość od $-3$ – znak w środku odwracasz.",
    "$|x| = -2$ nie ma rozwiązań. Nie licz, tylko skreśl.",
  ],
  openTasks: [
    {
      id: "abs-o1",
      difficulty: "sredni",
      points: 2,
      prompt: "Rozwiąż równanie $|2x - 1| = 5$. Podaj oba rozwiązania (oddziel je średnikiem).",
      answers: ["-2;3"],
      answerLabel: "x =",
      hints: ["Wyrażenie w środku jest równe $5$ albo $-5$."],
      solution: [
        { step: "Rozpisanie na dwa przypadki: $2x - 1 = 5$ lub $2x - 1 = -5$.", points: 1 },
        { step: "Rozwiązania: $x = 3$ lub $x = -2$.", points: 1 },
      ],
    },
    {
      id: "abs-o2",
      difficulty: "zaawansowany",
      points: 2,
      prompt: "Wyznacz najmniejszą liczbę całkowitą spełniającą nierówność $|x + 4| < 6$.",
      answers: ["-9"],
      hints: ["$|x + 4|$ to odległość liczby $x$ od $-4$."],
      solution: [
        { step: "Rozwiązanie nierówności: $-6 < x + 4 < 6$, czyli $x \\in (-10, 2)$.", points: 1 },
        { step: "Najmniejsza liczba całkowita w tym przedziale to $-9$ (bo $-10$ nie należy).", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "abs-p1",
        prompt: "Wartość wyrażenia $|-7| + |3|$ jest równa:",
        options: { A: "$10$", B: "$-4$", C: "$4$", D: "$-10$" },
        correct: "A",
        hints: [
          "Wartość bezwzględna liczby ujemnej to liczba do niej przeciwna.",
          "$|-7| = 7$. Teraz dodaj $|3|$.",
        ],
        explanation: "$|-7| = 7$, $|3| = 3$, więc suma to $10$.",
        trap: "Wartość bezwzględna „zjada” minus: $|-7| = 7$, nie $-7$.",
      },
      {
        id: "abs-p2",
        prompt: "Liczba $|1 - \\sqrt{2}|$ jest równa:",
        options: { A: "$\\sqrt{2} - 1$", B: "$1 - \\sqrt{2}$", C: "$1 + \\sqrt{2}$", D: "$-1 - \\sqrt{2}$" },
        correct: "A",
        hints: [
          "Sprawdź, czy $1 - \\sqrt{2}$ jest dodatnie, czy ujemne ($\\sqrt{2} \\approx 1{,}41$).",
          "$1 - 1{,}41 < 0$, więc wynik to liczba przeciwna: $-(1 - \\sqrt{2})$.",
        ],
        explanation: "$1 - \\sqrt{2} < 0$, więc zmieniamy znak: $\\sqrt{2} - 1$.",
        trap: "Nie przepisuj na ślepo: $|1 - \\sqrt{2}| \\neq 1 - \\sqrt{2}$, bo wynik nie może być ujemny.",
      },
      {
        id: "abs-p3",
        prompt: "Rozwiązaniami równania $|x| = 4$ są liczby:",
        options: { A: "$-4$ i $4$", B: "tylko $4$", C: "tylko $-4$", D: "brak rozwiązań" },
        correct: "A",
        hints: [
          "Które liczby leżą w odległości 4 od zera?",
          "Na osi liczbowej idziesz 4 kroki od zera – w prawo albo w lewo.",
        ],
        explanation: "Odległość 4 od zera mają liczby $-4$ i $4$.",
        trap: "$|x| = 4$ ma DWA rozwiązania. Zgubiony ujemny wynik to najczęściej tracony punkt.",
      },
    ],
    sredni: [
      {
        id: "abs-s1",
        prompt: "Rozwiązaniami równania $|x - 3| = 5$ są liczby:",
        options: { A: "$-2$ i $8$", B: "$2$ i $8$", C: "$-8$ i $2$", D: "$-2$ i $-8$" },
        correct: "A",
        explanation: "$x - 3 = 5$ lub $x - 3 = -5$, czyli $x = 8$ lub $x = -2$.",
      },
      {
        id: "abs-s2",
        prompt: "Zbiorem rozwiązań nierówności $|x + 1| < 3$ jest:",
        options: {
          A: "$(-4, 2)$",
          B: "$(-2, 4)$",
          C: "$(-\\infty, -4) \\cup (2, +\\infty)$",
          D: "$\\langle -4, 2 \\rangle$",
        },
        correct: "A",
        explanation: "$|x - (-1)| < 3$ – liczby odległe od $-1$ o mniej niż 3: $-4 < x < 2$.",
        trap: "$|x + 1|$ to odległość od $-1$, nie od $1$. Znak w środku się odwraca!",
      },
      {
        id: "abs-s3",
        prompt: "Równanie $|x - 2| = -1$:",
        options: {
          A: "nie ma rozwiązań",
          B: "ma jedno rozwiązanie $x = 1$",
          C: "ma dwa rozwiązania",
          D: "ma jedno rozwiązanie $x = 3$",
        },
        correct: "A",
        explanation: "Wartość bezwzględna nigdy nie jest ujemna, więc równanie jest sprzeczne.",
        trap: "Wartość bezwzględna nigdy nie jest ujemna – $|\\ldots| = -1$ jest sprzeczne od razu, bez liczenia.",
      },
    ],
    zaawansowany: [
      {
        id: "abs-z1",
        prompt: "Zbiorem rozwiązań nierówności $|2x - 4| \\ge 6$ jest:",
        options: {
          A: "$(-\\infty, -1\\rangle \\cup \\langle 5, +\\infty)$",
          B: "$\\langle -1, 5 \\rangle$",
          C: "$(-\\infty, -5\\rangle \\cup \\langle 1, +\\infty)$",
          D: "$(-\\infty, -1) \\cup (5, +\\infty)$",
        },
        correct: "A",
        explanation: "$|2x - 4| = 2|x - 2| \\ge 6$, czyli $|x - 2| \\ge 3$: $x \\le -1$ lub $x \\ge 5$.",
        trap: "Przy „$\\ge$” rozwiązanie to dwa kawałki osi NA ZEWNĄTRZ, z domkniętymi nawiasami. Przedział w środku to odpowiedź dla „$\\le$”.",
      },
      {
        id: "abs-z2",
        prompt: "Dla $x \\in (-5, 2)$ wyrażenie $|x - 2| + |x + 5|$ jest równe:",
        options: { A: "$7$", B: "$2x + 3$", C: "$-2x - 3$", D: "$3$" },
        correct: "A",
        explanation: "W tym przedziale $x - 2 < 0$ i $x + 5 > 0$, więc $(2 - x) + (x + 5) = 7$.",
      },
      {
        id: "abs-z3",
        prompt: "Ile liczb całkowitych spełnia nierówność $|x - 4| \\le 3$?",
        options: { A: "$6$", B: "$7$", C: "$3$", D: "$8$" },
        correct: "B",
        explanation: "$1 \\le x \\le 7$, czyli liczby $1, 2, \\ldots, 7$ – jest ich 7.",
      },
    ],
  },
};

export default content;
