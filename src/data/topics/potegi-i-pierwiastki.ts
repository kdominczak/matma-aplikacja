import type { TopicContent } from "@/types/topic";

const content: TopicContent = {
  theory: [
    {
      title: "Potęga to skrót mnożenia",
      body:
        "$2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2$ – pięć dwójek. Z tego wynikają wszystkie reguły (podstawa ta sama):\n\n" +
        "• mnożenie – wykładniki się **dodaje**: $a^m \\cdot a^n = a^{m + n}$ (bo dokładasz czynniki),\n\n" +
        "• dzielenie – **odejmuje**: $a^m : a^n = a^{m - n}$ (bo czynniki się skracają),\n\n" +
        "• potęga potęgi – **mnoży**: $(a^m)^n = a^{m \\cdot n}$,\n\n" +
        "• potęga iloczynu: $(ab)^n = a^n b^n$.",
      example: {
        prompt: "Oblicz $\\frac{2^7 \\cdot 2^3}{2^8}$.",
        solution: "$2^7 \\cdot 2^3 = 2^{10}$.\n$\\frac{2^{10}}{2^8} = 2^{10 - 8} = 2^2 = 4$.",
      },
      check: {
        id: "pot-t1",
        prompt: "Liczba $\\frac{3^5 \\cdot 3^2}{3^4}$ jest równa:",
        options: { A: "$3^3$", B: "$3^{\\frac{10}{4}}$", C: "$3^{11}$", D: "$9^3$" },
        correct: "A",
        explanation: "$3^{5 + 2 - 4} = 3^3$.",
        trap: "$3^{\\frac{10}{4}}$ – wykładniki pomnożone i podzielone zamiast dodane i odjęte.",
      },
    },
    {
      title: "Sprowadź wszystko do jednej podstawy",
      body:
        "Reguły działają tylko dla tej samej podstawy. Dlatego pierwszy ruch w prawie każdym zadaniu: zapisz liczby jako potęgi tej samej, możliwie małej liczby.\n\n" +
        "• $4 = 2^2$, $8 = 2^3$, $16 = 2^4$, $32 = 2^5$,\n\n" +
        "• $9 = 3^2$, $27 = 3^3$, $81 = 3^4$,\n\n" +
        "• $25 = 5^2$, $125 = 5^3$.\n\n" +
        "Potem $4^3 = (2^2)^3 = 2^6$ – i zostaje już tylko dodawanie wykładników.",
      example: {
        prompt: "Oblicz $\\frac{9^4 \\cdot 27}{3^{10}}$.",
        solution: "$9^4 = 3^8$, $27 = 3^3$.\n$\\frac{3^8 \\cdot 3^3}{3^{10}} = 3^{8 + 3 - 10} = 3^1 = 3$.",
      },
      check: {
        id: "pot-t2",
        prompt: "Liczba $\\frac{4^5 \\cdot 8}{16^3}$ jest równa:",
        options: { A: "$2$", B: "$\\frac{1}{2}$", C: "$4$", D: "$2^{13}$" },
        correct: "A",
        explanation: "$4^5 = 2^{10}$, $8 = 2^3$, $16^3 = 2^{12}$: $2^{10 + 3 - 12} = 2$.",
        trap: "$2^{13}$ – zapomniany mianownik $16^3$.",
      },
    },
    {
      title: "Wykładnik zero i ujemny",
      body:
        "• $a^0 = 1$ dla $a \\ne 0$ – bo $\\frac{a^n}{a^n} = a^0$, a dzielenie liczby przez siebie daje $1$.\n\n" +
        "• Wykładnik ujemny to **odwrotność**, a nie liczba ujemna: $a^{-n} = \\frac{1}{a^n}$, np. $2^{-3} = \\frac{1}{8}$.\n\n" +
        "• Ułamek do potęgi ujemnej – odwróć ułamek i zmień znak wykładnika: $\\left(\\frac{2}{3}\\right)^{-2} = \\left(\\frac{3}{2}\\right)^2 = \\frac{9}{4}$.",
      check: {
        id: "pot-t3",
        prompt: "Liczba $2^{-3}$ jest równa:",
        options: { A: "$\\frac{1}{8}$", B: "$-8$", C: "$-6$", D: "$-\\frac{1}{6}$" },
        correct: "A",
        explanation: "$2^{-3} = \\frac{1}{2^3} = \\frac{1}{8}$.",
        trap: "Minus w wykładniku nie robi z wyniku liczby ujemnej – oznacza odwrotność.",
      },
    },
    {
      title: "Upraszczanie pierwiastków",
      body:
        "$\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}$ (dla $a, b \\ge 0$). Żeby uprościć pierwiastek, znajdź w liczbie największy **kwadrat** i wyciągnij go przed pierwiastek:\n\n" +
        "$\\sqrt{72} = \\sqrt{36 \\cdot 2} = 6\\sqrt{2}$.\n\n" +
        "Dodawać i odejmować można tylko „podobne” pierwiastki – jak $x$ i $2x$: $3\\sqrt{2} + 5\\sqrt{2} = 8\\sqrt{2}$. " +
        "Ale $\\sqrt{2} + \\sqrt{3} \\ne \\sqrt{5}$ – takich nie łączysz.",
      example: {
        prompt: "Oblicz $\\sqrt{50} - \\sqrt{8}$.",
        solution: "$\\sqrt{50} = \\sqrt{25 \\cdot 2} = 5\\sqrt{2}$.\n$\\sqrt{8} = \\sqrt{4 \\cdot 2} = 2\\sqrt{2}$.\nRóżnica: $3\\sqrt{2}$.",
      },
      check: {
        id: "pot-t4",
        prompt: "Liczba $\\sqrt{12} + \\sqrt{27}$ jest równa:",
        options: { A: "$5\\sqrt{3}$", B: "$\\sqrt{39}$", C: "$6\\sqrt{3}$", D: "$13\\sqrt{3}$" },
        correct: "A",
        explanation: "$\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$, razem $5\\sqrt{3}$.",
        trap: "$\\sqrt{39}$ – dodane liczby pod pierwiastkiem, a tak nie wolno.",
      },
    },
    {
      title: "Pierwiastki – trzy rzeczy do zapamiętania",
      body:
        "• Pierwiastek kwadratowy jest zawsze nieujemny: $\\sqrt{9} = 3$ (nie $\\pm 3$), a $\\sqrt{a^2} = |a|$, np. $\\sqrt{(-5)^2} = 5$.\n\n" +
        "• Pierwiastek **nieparzystego** stopnia istnieje z liczby ujemnej: $\\sqrt[3]{-8} = -2$, bo $(-2)^3 = -8$. Pierwiastek kwadratowy z liczby ujemnej – nie istnieje.\n\n" +
        "• Pierwiastki tego samego stopnia mnożysz i dzielisz „pod jednym dachem”: $\\sqrt{2} \\cdot \\sqrt{8} = \\sqrt{16} = 4$.",
      check: {
        id: "pot-t5",
        prompt: "Liczba $\\sqrt[3]{-27} \\cdot \\sqrt{4}$ jest równa:",
        options: { A: "$-6$", B: "$6$", C: "$-9$", D: "nie istnieje" },
        correct: "A",
        explanation: "$\\sqrt[3]{-27} = -3$, $\\sqrt{4} = 2$, iloczyn $-6$.",
        trap: "Pierwiastek trzeciego stopnia z liczby ujemnej istnieje i jest ujemny.",
      },
    },
    {
      title: "Wykładnik ułamkowy = pierwiastek",
      body:
        "$$a^{\\frac{m}{n}} = \\sqrt[n]{a^m} = \\left(\\sqrt[n]{a}\\right)^m$$\n\n" +
        "Mianownik ułamka to stopień pierwiastka, licznik – potęga. Najpierw wyciągnij pierwiastek (liczby są mniejsze), potem potęguj: $8^{\\frac{2}{3}} = \\left(\\sqrt[3]{8}\\right)^2 = 2^2 = 4$.\n\n" +
        "W drugą stronę: $\\sqrt{3} = 3^{\\frac{1}{2}}$, $\\sqrt[3]{9} = 3^{\\frac{2}{3}}$ – zamiana pierwiastków na potęgi to najpewniejsza metoda w zadaniach zamkniętych.",
      example: {
        prompt: "Zapisz $\\sqrt[3]{9} \\cdot 3^{\\frac{1}{3}}$ jako potęgę liczby $3$.",
        solution: "$\\sqrt[3]{9} = 9^{\\frac{1}{3}} = 3^{\\frac{2}{3}}$.\n$3^{\\frac{2}{3}} \\cdot 3^{\\frac{1}{3}} = 3^{\\frac{2}{3} + \\frac{1}{3}} = 3^1 = 3$.",
      },
      check: {
        id: "pot-t6",
        prompt: "Liczba $27^{-\\frac{2}{3}}$ jest równa:",
        options: { A: "$\\frac{1}{9}$", B: "$-9$", C: "$9$", D: "$-18$" },
        correct: "A",
        explanation: "$27^{\\frac{2}{3}} = \\left(\\sqrt[3]{27}\\right)^2 = 9$, a minus w wykładniku daje odwrotność: $\\frac{1}{9}$.",
        trap: "Ujemny wykładnik to odwrotność – wynik jest dodatni.",
      },
    },
    {
      title: "Notacja wykładnicza",
      body:
        "Bardzo duże i bardzo małe liczby zapisuje się jako $a \\cdot 10^k$, gdzie $1 \\le a < 10$:\n\n" +
        "• $52\\,000 = 5{,}2 \\cdot 10^4$ (przecinek przesunięty o $4$ miejsca w lewo),\n\n" +
        "• $0{,}00052 = 5{,}2 \\cdot 10^{-4}$ (o $4$ miejsca w prawo – wykładnik ujemny).\n\n" +
        "Mnożąc, mnożysz liczby i dodajesz wykładniki dziesiątki; na końcu popraw zapis, jeśli liczba przed $10$ wyszła $\\ge 10$.",
      example: {
        prompt: "Oblicz $(3 \\cdot 10^5) \\cdot (4 \\cdot 10^{-2})$.",
        solution: "$3 \\cdot 4 = 12$, $10^5 \\cdot 10^{-2} = 10^3$.\n$12 \\cdot 10^3 = 1{,}2 \\cdot 10^4$.",
      },
      check: {
        id: "pot-t7",
        prompt: "Liczba $0{,}00052$ zapisana w notacji wykładniczej to:",
        options: { A: "$5{,}2 \\cdot 10^{-4}$", B: "$5{,}2 \\cdot 10^{4}$", C: "$52 \\cdot 10^{-5}$", D: "$5{,}2 \\cdot 10^{-3}$" },
        correct: "A",
        explanation: "Przecinek przesuwamy o $4$ miejsca w prawo do $5{,}2$, więc wykładnik to $-4$.",
        trap: "$52 \\cdot 10^{-5}$ ma tę samą wartość, ale w notacji wykładniczej liczba przed $10$ musi być mniejsza od $10$.",
      },
    },
    {
      title: "Procenty – mnożnik zamiast odejmowania",
      body:
        "Najwygodniej myśleć o procentach jak o mnożniku:\n\n" +
        "• podwyżka o $20\\%$ – mnożysz przez $1{,}2$,\n\n" +
        "• obniżka o $25\\%$ – mnożysz przez $0{,}75$,\n\n" +
        "• dwie zmiany po sobie – mnożysz przez oba mnożniki: $+10\\%$ i $-10\\%$ to $1{,}1 \\cdot 0{,}9 = 0{,}99$, czyli **nie** wraca się do ceny początkowej.\n\n" +
        "Cenę sprzed zmiany liczysz **dzieleniem** przez mnożnik. Uwaga na punkty procentowe: spadek z $4\\%$ do $3\\%$ to $1$ punkt procentowy, ale aż $25\\%$.",
      example: {
        prompt: "Po podwyżce o $20\\%$ bluza kosztuje $84$ zł. Ile kosztowała przed podwyżką?",
        solution: "$1{,}2 \\cdot x = 84$\n$x = \\frac{84}{1{,}2} = 70$ zł.\nSprawdzenie: $20\\%$ z $70$ to $14$, a $70 + 14 = 84$.",
      },
      check: {
        id: "pot-t8",
        prompt: "Po obniżce o $25\\%$ książka kosztuje $60$ zł. Przed obniżką kosztowała:",
        options: { A: "$80$ zł", B: "$75$ zł", C: "$85$ zł", D: "$45$ zł" },
        correct: "A",
        explanation: "$0{,}75x = 60$, więc $x = 80$ zł.",
        trap: "$75$ zł – dodane $25\\%$ od nowej ceny ($60 + 15$), a procent liczy się od ceny początkowej.",
      },
    },
  ],
  formulas: [
    { label: "Mnożenie potęg", tex: "a^m \\cdot a^n = a^{m+n}" },
    { label: "Dzielenie potęg", tex: "\\frac{a^m}{a^n} = a^{m-n}" },
    { label: "Potęgowanie potęgi", tex: "\\left(a^m\\right)^n = a^{m \\cdot n}" },
    { label: "Potęga iloczynu", tex: "(a \\cdot b)^n = a^n \\cdot b^n" },
    { label: "Wykładnik ujemny", tex: "a^{-n} = \\frac{1}{a^n}" },
    { label: "Wykładnik wymierny", tex: "a^{\\frac{m}{n}} = \\sqrt[n]{a^m}" },
    { label: "Pierwiastek iloczynu", tex: "\\sqrt{a \\cdot b} = \\sqrt{a} \\cdot \\sqrt{b}" },
    { label: "Pierwiastek z kwadratu", tex: "\\sqrt{a^2} = |a|" },
  ],
  traps: [
    "Minus w wykładniku to odwrotność, nie liczba ujemna: $2^{-3} = \\frac{1}{8}$.",
    "Pierwiastków nie dodajesz „w środku”: $\\sqrt{9} + \\sqrt{16} = 7$, a nie $\\sqrt{25} = 5$.",
    "$\\sqrt{a^2} = |a|$ – jeśli w środku siedzi coś ujemnego, wynik zmienia znak.",
  ],
  openTasks: [
    {
      id: "pot-o1",
      difficulty: "sredni",
      points: 2,
      prompt: "Oblicz wartość wyrażenia $\\frac{2^{10} \\cdot 4^3}{8^5}$.",
      answers: ["2"],
      hints: ["Zapisz $4$ i $8$ jako potęgi dwójki."],
      solution: [
        { step: "Zapisanie liczb jako potęg dwójki: $4^3 = 2^6$, $8^5 = 2^{15}$.", points: 1 },
        { step: "Obliczenie: $\\frac{2^{10} \\cdot 2^6}{2^{15}} = 2^{16 - 15} = 2$.", points: 1 },
      ],
    },
    {
      id: "pot-o2",
      difficulty: "sredni",
      points: 2,
      prompt: "Liczbę $\\sqrt{75} - \\sqrt{27} + \\sqrt{12}$ zapisz w postaci $a\\sqrt{3}$. Podaj liczbę $a$.",
      answers: ["4"],
      answerLabel: "a =",
      hints: ["W każdym pierwiastku znajdź kwadrat liczby naturalnej, np. $75 = 25 \\cdot 3$."],
      solution: [
        { step: "Wyłączenie czynników: $\\sqrt{75} = 5\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$, $\\sqrt{12} = 2\\sqrt{3}$.", points: 1 },
        { step: "Redukcja: $5\\sqrt{3} - 3\\sqrt{3} + 2\\sqrt{3} = 4\\sqrt{3}$, więc $a = 4$.", points: 1 },
      ],
    },
  ],
  tests: {
    podstawowy: [
      {
        id: "pot-p1",
        prompt: "Liczba $2^5 \\cdot 2^3$ jest równa:",
        options: { A: "$2^8$", B: "$2^{15}$", C: "$4^8$", D: "$4^{15}$" },
        correct: "A",
        hints: [
          "Podstawy są takie same – co robimy z wykładnikami przy mnożeniu?",
          "$a^m \\cdot a^n = a^{m+n}$, więc wykładnik wyniku to $5 + 3$.",
        ],
        explanation: "Przy mnożeniu potęg o tej samej podstawie dodajemy wykładniki: $5 + 3 = 8$.",
        trap: "Klasyk: mnożysz wykładniki ($2^{15}$) albo podstawy ($4^8$). Przy mnożeniu potęg podstawa zostaje, wykładniki się dodają.",
      },
      {
        id: "pot-p2",
        prompt: "Liczba $5^{-2}$ jest równa:",
        options: { A: "$-25$", B: "$-\\frac{1}{25}$", C: "$\\frac{1}{25}$", D: "$\\frac{1}{10}$" },
        correct: "C",
        hints: [
          "Ujemny wykładnik zamienia liczbę na jej odwrotność – znak liczby się nie zmienia.",
          "$5^{-2} = \\frac{1}{5^2}$ – policz mianownik.",
        ],
        explanation: "$5^{-2} = \\frac{1}{5^2} = \\frac{1}{25}$.",
        trap: "Minus w wykładniku NIE robi liczby ujemnej. To tylko „odwróć ułamek”, a nie „dopisz minus”.",
      },
      {
        id: "pot-p3",
        prompt: "Liczba $\\sqrt{50} - \\sqrt{8}$ jest równa:",
        options: { A: "$\\sqrt{42}$", B: "$3\\sqrt{2}$", C: "$7\\sqrt{2}$", D: "$2\\sqrt{3}$" },
        correct: "B",
        hints: [
          "Rozłóż $50 = 25 \\cdot 2$ oraz $8 = 4 \\cdot 2$ i wyłącz czynnik przed pierwiastek.",
          "$\\sqrt{50} = 5\\sqrt{2}$. Zrób to samo z $\\sqrt{8}$ i odejmij jak wyrazy podobne.",
        ],
        explanation: "$\\sqrt{50} = 5\\sqrt{2}$ oraz $\\sqrt{8} = 2\\sqrt{2}$, więc różnica to $3\\sqrt{2}$.",
        trap: "Nie odejmuj pod pierwiastkiem: $\\sqrt{50} - \\sqrt{8} \\neq \\sqrt{42}$. Odejmujesz dopiero pierwiastki z tą samą liczbą w środku.",
      },
    ],
    sredni: [
      {
        id: "pot-s1",
        prompt: "Liczba $\\frac{3^{10} \\cdot 9^2}{27^4}$ jest równa:",
        options: { A: "$3$", B: "$9$", C: "$27$", D: "$\\frac{1}{3}$" },
        correct: "B",
        explanation: "$\\frac{3^{10} \\cdot 3^4}{3^{12}} = 3^{14 - 12} = 3^2 = 9$.",
        trap: "Najpierw zamień $9$ i $27$ na potęgi trójki – inaczej utkniesz w liczeniu ogromnych liczb.",
      },
      {
        id: "pot-s2",
        prompt: "Liczba $8^{\\frac{2}{3}}$ jest równa:",
        options: { A: "$4$", B: "$\\frac{16}{3}$", C: "$2$", D: "$16$" },
        correct: "A",
        explanation: "$8^{\\frac{2}{3}} = \\left(\\sqrt[3]{8}\\right)^2 = 2^2 = 4$.",
      },
      {
        id: "pot-s3",
        prompt: "Liczba $\\sqrt{3} \\cdot \\sqrt{12} + \\sqrt[3]{-27}$ jest równa:",
        options: { A: "$3$", B: "$9$", C: "$\\sqrt{15} - 3$", D: "$-3$" },
        correct: "A",
        explanation: "$\\sqrt{3} \\cdot \\sqrt{12} = \\sqrt{36} = 6$, a $\\sqrt[3]{-27} = -3$. Razem $6 - 3 = 3$.",
      },
    ],
    zaawansowany: [
      {
        id: "pot-z1",
        prompt: "Liczba $\\sqrt[3]{9} \\cdot 3^{\\frac{1}{3}} \\cdot 3^{-2}$ jest równa:",
        options: { A: "$\\frac{1}{3}$", B: "$3$", C: "$\\frac{1}{9}$", D: "$3^{\\frac{2}{3}}$" },
        correct: "A",
        explanation: "$3^{\\frac{2}{3}} \\cdot 3^{\\frac{1}{3}} \\cdot 3^{-2} = 3^{1 - 2} = 3^{-1} = \\frac{1}{3}$.",
      },
      {
        id: "pot-z2",
        prompt: "Liczba $\\left(\\frac{2}{3}\\right)^{-2} \\cdot \\left(\\frac{3}{2}\\right)^{-1}$ jest równa:",
        options: { A: "$\\frac{3}{2}$", B: "$\\frac{2}{3}$", C: "$\\frac{27}{8}$", D: "$1$" },
        correct: "A",
        explanation: "$\\left(\\frac{3}{2}\\right)^2 \\cdot \\frac{2}{3} = \\frac{9}{4} \\cdot \\frac{2}{3} = \\frac{3}{2}$.",
      },
      {
        id: "pot-z3",
        prompt: "Liczba $\\sqrt{\\left(2 - \\sqrt{5}\\right)^2}$ jest równa:",
        options: { A: "$2 - \\sqrt{5}$", B: "$\\sqrt{5} - 2$", C: "$\\sqrt{5} + 2$", D: "$-2 - \\sqrt{5}$" },
        correct: "B",
        explanation: "$\\sqrt{a^2} = |a|$. Ponieważ $2 < \\sqrt{5}$, mamy $|2 - \\sqrt{5}| = \\sqrt{5} - 2$.",
        trap: "$\\sqrt{a^2} = |a|$, a nie $a$. CKE podsuwa $2 - \\sqrt{5}$, czyli liczbę ujemną – a pierwiastek nigdy nie jest ujemny.",
      },
    ],
  },
};

export default content;
