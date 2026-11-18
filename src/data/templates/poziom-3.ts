// Szablony do poziomu 3 („Trudniejsze”) w zakładce „Zadania” – 18.11.2026. Po wprowadzeniu poziomów (src/lib/task-levels.ts)
// w większości działów podstawy były tylko 3–4 zadania zaawansowane. Każdy szablon: wynik liczony w kodzie z losowanych
// liczb, niezależne sprawdzenie w tests/templates-poziom3.test.ts (liczby odczytane z treści, wynik policzony siłowo).
import { frac, fracAnswer, joinTerms, paren, term, type ClosedTemplate, type OpenTemplate } from "@/data/templates/engine";

const signed = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);

// ── I – liczby rzeczywiste ──

export const powersOfTwo: ClosedTemplate = {
  id: "p3-potegi-dwojki",
  difficulty: "zaawansowany",
  make: (r) => {
    const a = r.int(2, 12);
    const b = r.int(2, 9);
    const c = r.int(2, 7);
    const e = a + 2 * b - 3 * c;
    if (e < -4 || e > 9 || e === 0 || e === 1) return null;
    const wrong = [a + b - c, a + 2 * b + 3 * c, a * 2 * b - 3 * c];
    if (wrong.some((w) => w === e) || new Set(wrong).size < 3) return null;
    const pow = (n: number) => `$2^{${n}}$`;
    return {
      prompt: `Liczba $\\frac{2^{${a}} \\cdot 4^{${b}}}{8^{${c}}}$ jest równa`,
      correct: pow(e),
      distractors: [pow(wrong[0]), pow(wrong[1]), pow(wrong[2])],
      explanation: `$4^{${b}} = 2^{${2 * b}}$, $8^{${c}} = 2^{${3 * c}}$, więc wykładnik to $${a} + ${2 * b} - ${3 * c} = ${e}$.`,
      hints: ["Zapisz $4$ i $8$ jako potęgi dwójki.", "Przy mnożeniu potęg wykładniki dodajesz, przy dzieleniu – odejmujesz."],
      trap: "Potęgę potęgi liczysz, mnożąc wykładniki: $(2^2)^b = 2^{2b}$.",
    };
  },
};

export const logCombination: OpenTemplate = {
  id: "p3-log-kombinacja",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const n = r.pick([2, 3, 5]);
    const m = r.pick([3, 5, 7, 11].filter((x) => x !== n));
    const i = r.int(1, 3);
    const j = r.int(0, 3);
    const k = r.int(0, 3);
    const a = n ** i;
    const b = m * n ** j;
    const c = m * n ** k;
    if (b === c || a > 200 || b > 400 || c > 400) return null;
    const value = 2 * i + j - k;
    return {
      prompt: `Oblicz wartość wyrażenia $2\\log_{${n}} ${a} + \\log_{${n}} ${b} - \\log_{${n}} ${c}$.`,
      answers: [String(value)],
      answerLabel: "=",
      hints: ["$2\\log_n a = \\log_n a^2$, a suma i różnica logarytmów to logarytm iloczynu i ilorazu.", `Połącz wszystko w jeden logarytm: $\\log_{${n}} \\frac{${a}^2 \\cdot ${b}}{${c}}$.`],
      solution: [{ step: `$\\log_{${n}} \\frac{${a}^2 \\cdot ${b}}{${c}} = \\log_{${n}} ${n}^{${value}} = ${value}$.`, points: 1 }],
    };
  },
};

export const absIntegerSum: OpenTemplate = {
  id: "p3-wartosc-suma-calkowitych",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const a = r.int(-6, 6);
    const b = r.int(2, 7);
    const strict = r.pick([true, false]);
    if (a === 0) return null;
    const count = strict ? 2 * b - 1 : 2 * b + 1;
    const sum = count * a;
    return {
      prompt: `Oblicz sumę wszystkich liczb całkowitych $x$ spełniających nierówność $|x ${signed(-a)}| ${strict ? "<" : "\\le"} ${b}$.`,
      answers: [String(sum)],
      answerLabel: "S =",
      hints: [`$|x - a| ${strict ? "<" : "\\le"} b$ oznacza, że odległość $x$ od $a$ jest ${strict ? "mniejsza" : "nie większa"} niż $b$.`, "Wypisz liczby całkowite z przedziału – są symetryczne względem środka."],
      solution: [
        {
          step: `$x \\in ${strict ? "(" : "\\langle "}${a - b}, ${a + b}${strict ? ")" : "\\rangle"}$ – liczby całkowite od $${strict ? a - b + 1 : a - b}$ do $${strict ? a + b - 1 : a + b}$ (jest ich $${count}$, średnio $${a}$): suma $${sum}$.`,
          points: 1,
        },
      ],
    };
  },
};

// ── II – wyrażenia algebraiczne ──

export const symmetricSums: OpenTemplate = {
  id: "p3-wzory-a-plus-b",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const x = r.int(-6, 7);
    const y = r.int(-6, 7);
    if (x === y || x === 0 || y === 0) return null;
    const s = x + y;
    const p = x * y;
    const ask = r.pick(["kwadraty", "roznica"] as const);
    const value = ask === "kwadraty" ? s * s - 2 * p : s * s - 4 * p;
    return {
      prompt: `Liczby rzeczywiste $a$ i $b$ spełniają warunki $a + b = ${s}$ oraz $a \\cdot b = ${p}$. Oblicz wartość wyrażenia $${ask === "kwadraty" ? "a^2 + b^2" : "(a - b)^2"}$.`,
      answers: [String(value)],
      answerLabel: ask === "kwadraty" ? "a^2 + b^2 =" : "(a - b)^2 =",
      hints: ["Rozwiń $(a + b)^2$ – pojawi się $a^2 + b^2$ i $2ab$.", ask === "kwadraty" ? "$a^2 + b^2 = (a + b)^2 - 2ab$." : "$(a - b)^2 = (a + b)^2 - 4ab$."],
      solution: [
        { step: ask === "kwadraty" ? `$a^2 + b^2 = (a + b)^2 - 2ab = ${paren(s)}^2 - 2 \\cdot ${paren(p)} = ${value}$.` : `$(a - b)^2 = (a + b)^2 - 4ab = ${paren(s)}^2 - 4 \\cdot ${paren(p)} = ${value}$.`, points: 1 },
      ],
    };
  },
};

// ── III – równania i nierówności ──

export const inequalitySystemCount: OpenTemplate = {
  id: "p3-uklad-nierownosci-liniowych",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const a = r.int(-8, 8);
    const b = r.int(-6, 9);
    const c = r.int(-7, 7);
    const d = r.int(-4, 12);
    // 3x - a > b  ⇔  x > (a + b)/3 ;  2x + c ≤ d  ⇔  x ≤ (d - c)/2
    const lo = (a + b) / 3;
    const hi = (d - c) / 2;
    let count = 0;
    for (let x = Math.floor(lo) + 1; x <= Math.floor(hi); x++) count++;
    if (count < 2 || count > 9) return null;
    return {
      prompt: `Ile liczb całkowitych spełnia jednocześnie nierówności $3x ${signed(-a)} > ${b}$ oraz $2x ${signed(c)} \\le ${d}$?`,
      answers: [String(count)],
      answerLabel: "",
      hints: ["Rozwiąż każdą nierówność osobno.", "Część wspólna to przedział – policz liczby całkowite w środku (uważaj na końce)."],
      solution: [{ step: `$x > ${frac(a + b, 3)}$ oraz $x \\le ${frac(d - c, 2)}$ – w tym przedziale jest $${count}$ liczb całkowitych.`, points: 1 }],
    };
  },
};

export const quadraticIntegerCount: OpenTemplate = {
  id: "p3-nierownosc-kwadratowa-calkowite",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const r1 = r.int(-7, 3);
    const r2 = r1 + r.int(2, 8);
    const k = r.pick([1, 2, 3, -1, -2]);
    // k(x - r1)(x - r2) ≤ 0 (k > 0) albo ≥ 0 (k < 0) – rozwiązania między pierwiastkami
    const B = -k * (r1 + r2);
    const C = k * r1 * r2;
    const poly = joinTerms([term(k, "x^2"), term(B, "x"), String(C)]);
    const count = r2 - r1 + 1;
    return {
      prompt: `Ile liczb całkowitych spełnia nierówność $${poly} ${k > 0 ? "\\le" : "\\ge"} 0$?`,
      answers: [String(count)],
      answerLabel: "",
      hints: ["Znajdź pierwiastki trójmianu.", `Ramiona paraboli ${k > 0 ? "w górę" : "w dół"} – gdzie trójmian jest ${k > 0 ? "niedodatni" : "nieujemny"}?`],
      solution: [{ step: `Pierwiastki $${r1}$ i $${r2}$, rozwiązania: $x \\in \\langle ${r1}, ${r2}\\rangle$ – to $${count}$ liczb całkowitych.`, points: 1 }],
    };
  },
};

export const rationalCross: OpenTemplate = {
  id: "p3-rownanie-wymierne-krzyz",
  difficulty: "zaawansowany",
  make: (r) => {
    const a = r.int(-6, 6);
    const b = r.int(-5, 5);
    const c = r.int(-6, 6);
    const d = r.int(-5, 5);
    if (b === d || a === c) return null;
    // (x + a)(x - d) = (x + c)(x - b)  ⇒  x(a - d - c + b) = ad - cb
    const coef = a - d - c + b;
    const rhs = a * d - c * b;
    if (coef === 0) return null;
    const x = rhs / coef;
    if (x === b || x === d) return null;
    if (Math.abs(coef) > 12 || a === 0 || b === 0 || c === 0 || d === 0) return null;
    const left = `\\frac{x ${signed(a)}}{x ${signed(-b)}}`;
    const right = `\\frac{x ${signed(c)}}{x ${signed(-d)}}`;
    return {
      prompt: `Rozwiąż równanie $${left} = ${right}$. Zapisz obliczenia.`,
      answers: [fracAnswer(rhs, coef)],
      answerLabel: "x =",
      hints: ["Wyznacz dziedzinę – mianowniki nie mogą być zerem.", "Pomnóż „na krzyż” – po wymnożeniu $x^2$ się skróci."],
      solution: [
        { step: `Dziedzina: $x \\ne ${b}$, $x \\ne ${d}$. Mnożenie na krzyż: $(x ${signed(a)})(x ${signed(-d)}) = (x ${signed(c)})(x ${signed(-b)})$.`, points: 1 },
        { step: `$${term(coef, "x")} = ${rhs}$, czyli $x = ${frac(rhs, coef)}$ – należy do dziedziny.`, points: 1 },
      ],
    };
  },
};

// ── IV/V – funkcje ──

export const linearFromTwoValues: OpenTemplate = {
  id: "p3-liniowa-z-dwoch-wartosci",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const a = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const b = r.int(-8, 8);
    const p = r.int(-5, 4);
    const q = p + r.int(1, 5);
    const t = r.int(-6, 8);
    if (t === p || t === q) return null;
    const f = (x: number) => a * x + b;
    return {
      prompt: `Funkcja liniowa $f$ spełnia warunki $f(${p}) = ${f(p)}$ oraz $f(${q}) = ${f(q)}$. Oblicz $f(${t})$.`,
      answers: [String(f(t))],
      answerLabel: `f(${t}) =`,
      hints: ["Współczynnik kierunkowy: $a = \\frac{f(x_2) - f(x_1)}{x_2 - x_1}$.", "Wyznacz $b$, podstawiając jeden z punktów."],
      solution: [{ step: `$a = \\frac{${f(q)} - ${paren(f(p))}}{${q} - ${paren(p)}} = ${a}$, $b = ${b}$, więc $f(${t}) = ${f(t)}$.`, points: 1 }],
    };
  },
};

export const shiftedMinimum: OpenTemplate = {
  id: "p3-przesuniecie-minimum",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const p0 = r.int(-4, 4);
    const q0 = r.int(-6, 6);
    const B = -2 * p0;
    const C = p0 * p0 + q0;
    const dp = r.int(-5, 5);
    const dq = r.int(-6, 6);
    if (dp === 0 || dq === 0) return null;
    const value = q0 + dq;
    return {
      prompt: `Funkcja kwadratowa $f$ jest określona wzorem $f(x) = ${joinTerms(["x^2", term(B, "x"), String(C)])}$. Funkcja $g$ jest określona wzorem $g(x) = f(x ${signed(-dp)}) ${signed(dq)}$. Oblicz najmniejszą wartość funkcji $g$.`,
      answers: [String(value)],
      answerLabel: "g_{\\min} =",
      hints: ["Najmniejsza wartość $f$ to druga współrzędna wierzchołka.", "Przesunięcie w poziomie nie zmienia wartości – liczy się tylko przesunięcie w pionie."],
      solution: [{ step: `$f_{\\min} = q = ${q0}$, a $g$ to $f$ przesunięta o $${dq}$ w pionie: $g_{\\min} = ${value}$.`, points: 1 }],
    };
  },
};

export const exponentialEquation: OpenTemplate = {
  id: "p3-rownanie-wykladnicze",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [base, power] = r.pick([
      [2, 2],
      [2, 3],
      [3, 2],
      [5, 2],
      [2, 4],
    ] as const);
    const big = base ** power;
    const a = r.int(-5, 6);
    const b = r.int(-4, 5);
    if (a === 0 && b === 0) return null;
    // base^(x + a) = big^(x - b) ⇒ x + a = power(x - b) ⇒ x = (a + power·b)/(power - 1)
    const num = a + power * b;
    const den = power - 1;
    return {
      prompt: `Rozwiąż równanie $${base}^{x ${signed(a)}} = ${big}^{x ${signed(-b)}}$.`,
      answers: [fracAnswer(num, den)],
      answerLabel: "x =",
      hints: [`Zapisz $${big}$ jako potęgę liczby $${base}$.`, "Równe potęgi o tej samej podstawie mają równe wykładniki."],
      solution: [{ step: `$${big} = ${base}^{${power}}$: $x ${signed(a)} = ${power}(x ${signed(-b)})$, więc $x = ${frac(num, den)}$.`, points: 1 }],
    };
  },
};

// ── VII – trygonometria ──

export const trigSquareSum: OpenTemplate = {
  id: "p3-tryg-kwadrat-sumy",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [p, q] = r.pick([
      [3, 4],
      [4, 3],
      [5, 12],
      [12, 5],
      [8, 15],
      [15, 8],
      [7, 24],
      [24, 7],
      [1, 2],
      [2, 1],
      [1, 3],
      [3, 1],
    ] as const);
    const sign = r.pick([1, -1]);
    // tg α = p/q, sin α cos α = pq/(p² + q²); (sin α ± cos α)² = 1 ± 2pq/(p² + q²)
    const s = p * p + q * q;
    const num = s + sign * 2 * p * q;
    return {
      prompt: `Kąt $\\alpha$ jest ostry i $\\operatorname{tg}\\alpha = ${frac(p, q)}$. Oblicz wartość wyrażenia $(\\sin\\alpha ${sign > 0 ? "+" : "-"} \\cos\\alpha)^2$.`,
      answers: [fracAnswer(num, s)],
      answerLabel: "=",
      hints: ["Rozwiń kwadrat i użyj jedynki trygonometrycznej.", `Z trójkąta prostokątnego o przyprostokątnych $${p}$ i $${q}$ odczytasz $\\sin\\alpha$ i $\\cos\\alpha$.`],
      solution: [{ step: `$(\\sin\\alpha ${sign > 0 ? "+" : "-"} \\cos\\alpha)^2 = 1 ${sign > 0 ? "+" : "-"} 2\\sin\\alpha\\cos\\alpha = 1 ${sign > 0 ? "+" : "-"} \\frac{${2 * p * q}}{${s}} = ${frac(num, s)}$.`, points: 1 }],
    };
  },
};

// ── VIII – planimetria i geometria analityczna ──

export const arcsTriangle: OpenTemplate = {
  id: "p3-luki-trojkat",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const parts = [r.int(1, 7), r.int(1, 7), r.int(1, 7)];
    const sum = parts[0] + parts[1] + parts[2];
    const max = Math.max(...parts);
    if ((180 * max) % sum !== 0 || new Set(parts).size < 2) return null;
    const angle = (180 * max) / sum;
    return {
      prompt: `Punkty $A$, $B$, $C$ leżą na okręgu i dzielą go na trzy łuki, których długości są w stosunku $${parts.join(" : ")}$. Oblicz miarę największego kąta trójkąta $ABC$ (w stopniach).`,
      answers: [String(angle)],
      answerLabel: "\\alpha_{\\max} =",
      hints: ["Łuki dzielą kąt pełny $360°$ w podanym stosunku.", "Kąt wpisany jest połową kąta środkowego opartego na tym samym łuku."],
      solution: [{ step: `Największy łuk: $\\frac{${max}}{${sum}} \\cdot 360° = ${(360 * max) / sum}°$, kąt wpisany naprzeciw niego: $${angle}°$.`, points: 1 }],
    };
  },
};

export const triangleAreaFromVertices: OpenTemplate = {
  id: "p3-pole-trojkata-wspolrzedne",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const pts = Array.from({ length: 3 }, () => [r.int(-6, 7), r.int(-6, 7)] as const);
    const [[x1, y1], [x2, y2], [x3, y3]] = pts;
    const det = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
    if (det === 0 || Math.abs(det) < 6) return null;
    return {
      prompt: `W kartezjańskim układzie współrzędnych dane są punkty $A = (${x1}, ${y1})$, $B = (${x2}, ${y2})$ i $C = (${x3}, ${y3})$. Oblicz pole trójkąta $ABC$.`,
      answers: [fracAnswer(Math.abs(det), 2)],
      answerLabel: "P =",
      hints: ["Wzór: $P = \\frac{1}{2}|(x_B - x_A)(y_C - y_A) - (x_C - x_A)(y_B - y_A)|$.", "Albo: wpisz trójkąt w prostokąt i odejmij trójkąty prostokątne."],
      solution: [{ step: `$P = \\frac{1}{2}|${paren(x2 - x1)} \\cdot ${paren(y3 - y1)} - ${paren(x3 - x1)} \\cdot ${paren(y2 - y1)}| = ${frac(Math.abs(det), 2)}$.`, points: 1 }],
    };
  },
};

export const circleGeneralRadius: OpenTemplate = {
  id: "p3-okrag-postac-ogolna",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const a = r.int(-6, 6);
    const b = r.int(-6, 6);
    const rad = r.int(1, 8);
    if (a === 0 && b === 0) return null;
    const D = -2 * a;
    const E = -2 * b;
    const F = a * a + b * b - rad * rad;
    const eq = joinTerms(["x^2", "y^2", term(D, "x"), term(E, "y"), String(F)]);
    return {
      prompt: `Okrąg jest opisany równaniem $${eq} = 0$. Oblicz promień tego okręgu.`,
      answers: [String(rad)],
      answerLabel: "r =",
      hints: ["Uzupełnij do pełnych kwadratów: $x^2 + Dx = \\left(x + \\frac{D}{2}\\right)^2 - \\frac{D^2}{4}$.", "Sprowadź równanie do postaci $(x - a)^2 + (y - b)^2 = r^2$."],
      solution: [{ step: `$(x ${signed(-a)})^2 + (y ${signed(-b)})^2 = ${rad * rad}$, więc $r = ${rad}$.`, points: 1 }],
    };
  },
};

// ── IX – stereometria ──

export const pyramidVolume: OpenTemplate = {
  id: "p3-ostroslup-objetosc",
  difficulty: "zaawansowany",
  make: (r) => {
    const k = r.int(1, 5);
    const a = 2 * k;
    const H = r.int(2, 9);
    const b2 = 2 * k * k + H * H;
    const root = Math.sqrt(b2);
    const edge = Number.isInteger(root) ? String(root) : `\\sqrt{${b2}}`;
    const V = a * a * H;
    return {
      prompt: `Podstawą ostrosłupa prawidłowego czworokątnego jest kwadrat o boku $${a}$, a krawędź boczna ma długość $${edge}$. Oblicz objętość tego ostrosłupa. Zapisz obliczenia.`,
      answers: [fracAnswer(V, 3)],
      answerLabel: "V =",
      hints: ["Spodek wysokości to środek kwadratu – odległość od wierzchołka to połowa przekątnej.", "Twierdzenie Pitagorasa: wysokość, połowa przekątnej i krawędź boczna."],
      solution: [
        { step: `Połowa przekątnej podstawy: $\\frac{${a}\\sqrt{2}}{2} = ${k === 1 ? "" : k}\\sqrt{2}$.`, points: 1 },
        { step: `$H^2 = ${b2} - ${2 * k * k} = ${H * H}$, więc $H = ${H}$.`, points: 1 },
        { step: `$V = \\frac{1}{3} \\cdot ${a}^2 \\cdot ${H} = ${frac(V, 3)}$.`, points: 1 },
      ],
    };
  },
};

// ── X – kombinatoryka i prawdopodobieństwo ──

const digitCount = (len: number, test: (n: number) => boolean, distinct: boolean) => {
  let count = 0;
  for (let n = 10 ** (len - 1); n < 10 ** len; n++) {
    if (!test(n)) continue;
    const s = String(n);
    if (distinct && new Set(s).size !== s.length) continue;
    count++;
  }
  return count;
};

export const distinctDigitsCount: ClosedTemplate = {
  id: "p3-cyfry-rozne-warunek",
  difficulty: "zaawansowany",
  make: (r) => {
    const len = r.pick([3, 4]);
    const [name, test] = r.pick([
      ["parzystych", (n: number) => n % 2 === 0],
      ["nieparzystych", (n: number) => n % 2 === 1],
      ["podzielnych przez 5", (n: number) => n % 5 === 0],
    ] as const);
    const correct = digitCount(len, test, true);
    const repeat = digitCount(len, test, false);
    // typowe pomyłki: bez warunku różnych cyfr; zero na początku; „połowa” wszystkich liczb o różnych cyfrach
    const allDistinct = digitCount(len, () => true, true);
    let leadingZero = 0;
    for (let n = 0; n < 10 ** len; n++) {
      const s = String(n).padStart(len, "0");
      if (new Set(s).size === s.length && test(n)) leadingZero++;
    }
    const ratio = name === "podzielnych przez 5" ? 5 : 2;
    const naive = Math.round(allDistinct / ratio);
    const values = [correct, repeat, leadingZero, naive];
    if (new Set(values).size !== 4) return null;
    return {
      prompt: `Wszystkich liczb naturalnych ${len === 3 ? "trzycyfrowych" : "czterocyfrowych"} ${name}, w których zapisie dziesiętnym każda cyfra występuje co najwyżej raz, jest`,
      correct: `$${correct}$`,
      distractors: [`$${repeat}$`, `$${leadingZero}$`, `$${naive}$`],
      explanation: `Zacznij od ostatniej cyfry (ona decyduje o warunku), potem pierwsza cyfra (bez zera i bez użytej), potem pozostałe – wynik $${correct}$.`,
      hints: ["Najpierw wybierz cyfrę jedności – od niej zależy warunek.", "Rozważ osobno przypadek, gdy cyfrą jedności jest $0$ (wtedy pierwsza cyfra ma więcej możliwości)."],
      trap: "Pierwsza cyfra nie może być zerem, a cyfry nie mogą się powtarzać – oba warunki naraz.",
    };
  },
};

export const twoDice: OpenTemplate = {
  id: "p3-dwie-kostki",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const [text, test] = r.pick([
      ["iloczyn wyrzuconych oczek jest podzielny przez $3$", (a: number, b: number) => (a * b) % 3 === 0],
      ["iloczyn wyrzuconych oczek jest podzielny przez $4$", (a: number, b: number) => (a * b) % 4 === 0],
      ["iloczyn wyrzuconych oczek jest podzielny przez $6$", (a: number, b: number) => (a * b) % 6 === 0],
      ["suma wyrzuconych oczek jest większa od $7$", (a: number, b: number) => a + b > 7],
      ["suma wyrzuconych oczek jest większa od $8$", (a: number, b: number) => a + b > 8],
      ["suma wyrzuconych oczek jest podzielna przez $4$", (a: number, b: number) => (a + b) % 4 === 0],
      ["suma wyrzuconych oczek jest podzielna przez $5$", (a: number, b: number) => (a + b) % 5 === 0],
      ["iloczyn wyrzuconych oczek jest liczbą nieparzystą", (a: number, b: number) => (a * b) % 2 === 1],
    ] as const);
    let count = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (test(a, b)) count++;
    return {
      prompt: `Rzucamy dwa razy symetryczną sześcienną kostką do gry. Oblicz prawdopodobieństwo zdarzenia polegającego na tym, że ${text}.`,
      answers: [fracAnswer(count, 36)],
      answerLabel: "P =",
      hints: ["Wszystkich wyników jest $6 \\cdot 6 = 36$.", "Wypisz pary w tabeli $6 \\times 6$ i zaznacz te, które spełniają warunek."],
      solution: [{ step: `$|\\Omega| = 36$, sprzyjających wyników jest $${count}$: $P = ${frac(count, 36)}$.`, points: 1 }],
    };
  },
};

// ── XI – statystyka ──

export const meanAfterAdding: OpenTemplate = {
  id: "p3-srednia-po-dopisaniu",
  difficulty: "zaawansowany",
  format: "short",
  make: (r) => {
    const n = r.int(4, 12);
    const m = r.int(3, 20);
    const delta = r.pick([-2, -1, 1, 2, 3]);
    const m2 = m + delta;
    const x = (n + 1) * m2 - n * m;
    if (x < 0) return null;
    return {
      prompt: `Średnia arytmetyczna $${n}$ liczb jest równa $${m}$. Po dopisaniu do tego zestawu liczby $x$ średnia arytmetyczna ${delta > 0 ? "wzrosła" : "zmalała"} do $${m2}$. Oblicz $x$.`,
      answers: [String(x)],
      answerLabel: "x =",
      hints: ["Suma liczb = średnia × liczba liczb.", `Nowa suma to $${n + 1} \\cdot ${m2}$ – odejmij dawną sumę.`],
      solution: [{ step: `$x = ${n + 1} \\cdot ${m2} - ${n} \\cdot ${m} = ${x}$.`, points: 1 }],
    };
  },
};

// ── XIII – optymalizacja ──

export const productMaximum: OpenTemplate = {
  id: "p3-najwiekszy-iloczyn",
  difficulty: "sredni",
  make: (r) => {
    const s = r.pick([12, 16, 20, 24, 30, 36, 40, 48]);
    const k = r.pick([1, 2, 3]);
    // x · (s - kx) największy dla x = s/(2k), wartość s²/(4k)
    const xNum = s;
    const xDen = 2 * k;
    const best = (s * s) / (4 * k);
    if (!Number.isInteger(best)) return null;
    const second = k === 1 ? "drugiej liczby" : `różnicy liczby $${s}$ i ${k === 2 ? "podwojonej" : "potrojonej"} pierwszej liczby`;
    const prompt =
      k === 1
        ? `Suma dwóch liczb rzeczywistych dodatnich jest równa $${s}$. Oblicz największą możliwą wartość iloczynu tych liczb.`
        : `Rozważamy liczby rzeczywiste $x$ z przedziału $\\left(0, ${frac(s, k)}\\right)$. Oblicz największą wartość iloczynu liczby $x$ i ${second}, czyli wyrażenia $x(${s} - ${k}x)$.`;
    return {
      prompt,
      answers: [String(best)],
      answerLabel: "P_{\\max} =",
      hints: ["Zapisz iloczyn jako funkcję kwadratową jednej zmiennej.", "Ramiona paraboli w dół – największa wartość w wierzchołku."],
      solution: [
        { step: k === 1 ? `Liczby $x$ i $${s} - x$: $P(x) = x(${s} - x) = -x^2 + ${s}x$.` : `$P(x) = x(${s} - ${k}x) = ${term(-k, "x^2")} + ${s}x$.`, points: 1 },
        { step: `Wierzchołek: $x = ${frac(xNum, xDen)}$.`, points: 1 },
        { step: `$P_{\\max} = ${best}$.`, points: 1 },
      ],
    };
  },
};
