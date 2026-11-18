// Szablony do poziomów 1–2 („Podstawy”, „Standard”) w działach, w których po wprowadzeniu poziomów było tylko po
// 4 zadania na poziomie – 18.11.2026. Sprawdzenie niezależne: tests/templates-poziom3.test.ts (sekcja poziomów 1–2).
import { frac, joinTerms, paren, term, type ClosedTemplate, type OpenTemplate } from "@/data/templates/engine";
import type { Rng } from "@/lib/random";
import type { Plot, Point } from "@/types/plot";

const signed = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const texInterval = (answer: string) => answer.replace(/∞/g, "\\infty").replace("∪", "\\cup");

// ── III – nierówności kwadratowe i równania wymierne ──

export const simpleQuadraticInequality: OpenTemplate = {
  id: "p1-nierownosc-kwadratowa-prosta",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const less = r.pick([true, false]);
    const strict = r.pick([true, false]);
    const sign = less ? (strict ? "<" : "\\le") : strict ? ">" : "\\ge";
    // ramiona w górę: między pierwiastkami (< / ≤) albo na zewnątrz (> / ≥)
    const solve = (lo: number, hi: number) => {
      const [o, c] = strict ? ["(", ")"] : ["[", "]"];
      return less ? `${o}${lo}, ${hi}${c}` : `(-∞, ${lo}${c} ∪ ${o}${hi}, +∞)`;
    };
    if (r.pick([true, false])) {
      const k = r.int(2, 9);
      const answer = solve(-k, k);
      return {
        prompt: `Rozwiąż nierówność $x^2 ${sign} ${k * k}$.`,
        answers: [answer],
        answerLabel: "x \\in",
        hints: [`Pierwiastki równania $x^2 = ${k * k}$ to $-${k}$ i $${k}$.`, `Parabola $y = x^2 - ${k * k}$ ma ramiona w górę – gdzie leży ${less ? "pod" : "nad"} osią $Ox$?`],
        solution: [{ step: `$x^2 - ${k * k} ${sign} 0$, pierwiastki $\\pm ${k}$, ramiona w górę: $x \\in ${texInterval(answer)}$.`, points: 1 }],
      };
    }
    const k = r.pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7]);
    const answer = k < 0 ? solve(k, 0) : solve(0, k);
    return {
      prompt: `Rozwiąż nierówność $x^2 ${signed(-k)}x ${sign} 0$.`,
      answers: [answer],
      answerLabel: "x \\in",
      hints: ["Wyłącz $x$ przed nawias.", `$x(x ${signed(-k)}) ${sign} 0$ – pierwiastki to $0$ i $${k}$.`],
      solution: [{ step: `$x(x ${signed(-k)}) ${sign} 0$, ramiona w górę: $x \\in ${texInterval(answer)}$.`, points: 1 }],
    };
  },
};

export const simpleRationalEquation: OpenTemplate = {
  id: "p1-rownanie-wymierne-zero",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const a = r.pick([1, 2, 3, 4, 5]);
    const root = r.int(-6, 6);
    const b = r.int(-6, 6);
    if (root === -b || b === 0) return null;
    // (a x - a·root)/(x + b) = 0 ⇒ x = root (gdy root ≠ -b)
    const numerator = joinTerms([term(a, "x"), String(-a * root)]);
    return {
      prompt: `Rozwiąż równanie\n\n$$\\frac{${numerator}}{x ${signed(b)}} = 0$$`,
      answers: [String(root)],
      answerLabel: "x =",
      hints: ["Ułamek jest równy zeru, gdy licznik jest zerem, a mianownik – nie.", `Mianownik: $x \\ne ${-b}$.`],
      solution: [{ step: `$${numerator} = 0$, czyli $x = ${root}$ – i $${root} \\ne ${-b}$, więc to jest rozwiązanie.`, points: 1 }],
    };
  },
};

// ── IV – funkcja kwadratowa ──

export const vertexCoordinates: ClosedTemplate = {
  id: "p1-wierzcholek-paraboli",
  difficulty: "podstawowy",
  make: (r) => {
    const a = r.pick([-3, -2, -1, 1, 2, 3]);
    const p = r.int(-5, 5);
    const q = r.int(-9, 9);
    if (p === 0 || q === 0 || p === q || p === -q) return null;
    const b = -2 * a * p;
    const c = a * p * p + q;
    const point = (x: number, y: number) => `$(${x}, ${y})$`;
    return {
      prompt: `Wierzchołkiem paraboli, która jest wykresem funkcji $f(x) = ${joinTerms([term(a, "x^2"), term(b, "x"), String(c)])}$, jest punkt`,
      correct: point(p, q),
      distractors: [point(-p, q), point(p, -q), point(q, p)],
      explanation: `$p = \\frac{-b}{2a} = \\frac{${-b}}{${2 * a}} = ${p}$, $q = f(${p}) = ${q}$.`,
      hints: ["Pierwsza współrzędna wierzchołka: $p = -\\frac{b}{2a}$.", "Druga współrzędna to wartość funkcji w $p$."],
      trap: "$p = -\\frac{b}{2a}$ – łatwo zgubić minus.",
    };
  },
};

// ── VII – trygonometria w trójkącie prostokątnym ──

export const rightTriangleTrig: ClosedTemplate = {
  id: "p1-trojkat-prostokatny-funkcje",
  difficulty: "podstawowy",
  make: (r) => {
    const [x, y, z] = r.pick([
      [3, 4, 5],
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
      [6, 8, 10],
      [9, 12, 15],
    ] as const);
    const fn = r.pick(["sin", "cos", "tg"] as const);
    // α leży naprzeciw przyprostokątnej x
    const value = fn === "sin" ? frac(x, z) : fn === "cos" ? frac(y, z) : frac(x, y);
    const wrong = fn === "sin" ? [frac(y, z), frac(x, y), frac(z, x)] : fn === "cos" ? [frac(x, z), frac(y, x), frac(z, y)] : [frac(y, x), frac(x, z), frac(y, z)];
    const name = fn === "tg" ? "\\operatorname{tg}" : `\\${fn}`;
    return {
      prompt: `W trójkącie prostokątnym przyprostokątne mają długości $${x}$ i $${y}$, a przeciwprostokątna – $${z}$. Kąt $\\alpha$ leży naprzeciw przyprostokątnej o długości $${x}$. Wtedy $${name}\\alpha$ jest równy`,
      correct: `$${value}$`,
      distractors: [`$${wrong[0]}$`, `$${wrong[1]}$`, `$${wrong[2]}$`],
      explanation:
        fn === "sin"
          ? `$\\sin\\alpha = \\frac{\\text{przyprostokątna naprzeciw}}{\\text{przeciwprostokątna}} = ${value}$.`
          : fn === "cos"
            ? `$\\cos\\alpha = \\frac{\\text{przyprostokątna przy kącie}}{\\text{przeciwprostokątna}} = ${value}$.`
            : `$\\operatorname{tg}\\alpha = \\frac{\\text{przyprostokątna naprzeciw}}{\\text{przyprostokątna przy kącie}} = ${value}$.`,
      hints: ["Narysuj trójkąt i zaznacz kąt $\\alpha$ – która przyprostokątna leży naprzeciw, a która przy nim?", "Sinus i cosinus dzielą przez przeciwprostokątną, tangens – przez przyprostokątną przy kącie."],
      trap: "Sinus to przyprostokątna NAPRZECIW kąta, cosinus – PRZY kącie.",
    };
  },
};

// ── VIII – okrąg, równanie okręgu ──

export const centralInscribed: ClosedTemplate = {
  id: "p2-kat-srodkowy-wpisany",
  difficulty: "sredni",
  make: (r) => {
    const inscribed = r.int(12, 85);
    const askInscribed = r.pick([true, false]);
    const central = 2 * inscribed;
    const [given, answer] = askInscribed ? [central, inscribed] : [inscribed, central];
    const others = askInscribed ? [central, 180 - inscribed, 90 - inscribed] : [inscribed, 180 - inscribed, 180 - central];
    if (others.some((o) => o <= 0 || o === answer)) return null;
    const deg = (n: number) => `$${n}°$`;
    return {
      prompt: askInscribed
        ? `Kąt środkowy oparty na łuku $AB$ okręgu ma miarę $${given}°$. Kąt wpisany oparty na tym samym łuku ma miarę`
        : `Kąt wpisany oparty na łuku $AB$ okręgu ma miarę $${given}°$. Kąt środkowy oparty na tym samym łuku ma miarę`,
      correct: deg(answer),
      distractors: [deg(others[0]), deg(others[1]), deg(others[2])],
      explanation: "Kąt środkowy jest dwa razy większy od kąta wpisanego opartego na tym samym łuku.",
      hints: ["Kąt środkowy i wpisany oparte na tym samym łuku – jaka jest między nimi zależność?", "Środkowy $= 2 \\cdot$ wpisany."],
      trap: "To kąt środkowy jest dwa razy większy, nie wpisany.",
    };
  },
};

export const circleThroughPoint: OpenTemplate = {
  id: "p2-okrag-przez-punkt",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const [a, b] = [r.int(-6, 6), r.int(-6, 6)];
    const [x, y] = [r.int(-7, 7), r.int(-7, 7)];
    if (a === x && b === y) return null;
    const r2 = (x - a) ** 2 + (y - b) ** 2;
    return {
      prompt: `Okrąg o środku $S = (${a}, ${b})$ przechodzi przez punkt $P = (${x}, ${y})$. Oblicz kwadrat promienia $r^2$ tego okręgu, czyli prawą stronę jego równania $(x - a)^2 + (y - b)^2 = r^2$.`,
      answers: [String(r2)],
      answerLabel: "r^2 =",
      hints: ["Promień to odległość środka od dowolnego punktu okręgu.", "$r^2 = (x_P - x_S)^2 + (y_P - y_S)^2$."],
      solution: [{ step: `$r^2 = ${paren(x - a)}^2 + ${paren(y - b)}^2 = ${r2}$.`, points: 1 }],
    };
  },
};

// ── V – odczytywanie z wykresu (generowany wykres łamanej) ──

function polyline(r: Rng): Point[] | null {
  const xs = [-5, -3, -1, 1, 3, 5];
  const pts = xs.map((x): Point => [x, r.int(-4, 4)]);
  // bez odcinków poziomych (wtedy f(x) = k miałoby nieskończenie wiele rozwiązań)
  for (let i = 1; i < pts.length; i++) if (pts[i][1] === pts[i - 1][1]) return null;
  return pts;
}

const plotOf = (pts: Point[]): Plot => ({
  x: [-5.5, 5.5],
  y: [-4.5, 4.5],
  lines: [pts],
  dots: [{ at: pts[0] }, { at: pts[pts.length - 1] }],
});

const GRAPH_INTRO = "Na rysunku przedstawiono wykres funkcji $f$ określonej na przedziale $\\langle -5, 5\\rangle$. Wykres jest łamaną, której wierzchołki mają współrzędne całkowite.";

export const graphValue: OpenTemplate = {
  id: "p1-wykres-wartosc",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const pts = polyline(r);
    if (!pts) return null;
    const ask = r.pick(["max", "min", "value"] as const);
    const ys = pts.map((p) => p[1]);
    if (ask === "value") {
      const [x, y] = r.pick(pts);
      return {
        prompt: `${GRAPH_INTRO}\n\nOdczytaj z wykresu i zapisz $f(${x})$.`,
        answers: [String(y)],
        answerLabel: `f(${x}) =`,
        figure: plotOf(pts),
        hints: [`Znajdź na osi $Ox$ liczbę $${x}$ i idź pionowo do wykresu.`, "Odczytaj drugą współrzędną punktu wykresu."],
        solution: [{ step: `Punkt wykresu nad $x = ${x}$ ma drugą współrzędną $${y}$.`, points: 1 }],
      };
    }
    const value = ask === "max" ? Math.max(...ys) : Math.min(...ys);
    return {
      prompt: `${GRAPH_INTRO}\n\nOdczytaj z wykresu ${ask === "max" ? "największą" : "najmniejszą"} wartość funkcji $f$.`,
      answers: [String(value)],
      answerLabel: ask === "max" ? "f_{\\max} =" : "f_{\\min} =",
      figure: plotOf(pts),
      hints: [`Szukaj ${ask === "max" ? "najwyżej" : "najniżej"} położonego punktu wykresu.`, "Wartość funkcji to druga współrzędna (oś $Oy$)."],
      solution: [{ step: `${ask === "max" ? "Najwyższy" : "Najniższy"} punkt wykresu ma drugą współrzędną $${value}$.`, points: 1 }],
    };
  },
};

export const graphLevelCount: OpenTemplate = {
  id: "p2-wykres-liczba-rozwiazan",
  difficulty: "sredni",
  format: "short",
  make: (r) => {
    const pts = polyline(r);
    if (!pts) return null;
    const k = r.int(-3, 3);
    // rozwiązania f(x) = k: wierzchołki na poziomie k + odcinki, które przecinają ten poziom wewnątrz
    let count = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] === k) count++;
      if (i > 0 && (pts[i - 1][1] - k) * (pts[i][1] - k) < 0) count++;
    }
    if (count < 1 || count > 4) return null;
    const zeros = k === 0;
    return {
      prompt: zeros ? `${GRAPH_INTRO}\n\nIle miejsc zerowych ma funkcja $f$?` : `${GRAPH_INTRO}\n\nIle rozwiązań ma równanie $f(x) = ${k}$?`,
      answers: [String(count)],
      figure: plotOf(pts),
      hints: zeros
        ? ["Miejsce zerowe to punkt, w którym wykres przecina oś $Ox$ albo jej dotyka.", "Policz wszystkie punkty wspólne wykresu z osią $Ox$."]
        : [`Wyobraź sobie poziomą prostą $y = ${k}$.`, "Każdy punkt wspólny tej prostej z wykresem to jedno rozwiązanie."],
      solution: [{ step: `Prosta $y = ${k}$ ma z wykresem $${count}$ ${count === 1 ? "punkt wspólny" : "punkty wspólne"}.`, points: 1 }],
    };
  },
};

// ── XIII – optymalizacja ──

export const rectangleMaxArea: OpenTemplate = {
  id: "p1-prostokat-najwieksze-pole",
  difficulty: "podstawowy",
  format: "short",
  make: (r) => {
    const side = r.int(3, 25);
    const perimeter = 4 * side;
    const area = side * side;
    return {
      prompt: `Rozważamy wszystkie prostokąty o obwodzie $${perimeter}$. Oblicz największe możliwe pole takiego prostokąta.`,
      answers: [String(area)],
      answerLabel: "P_{\\max} =",
      hints: [`Boki $x$ i $${perimeter / 2} - x$, pole $P(x) = x(${perimeter / 2} - x)$.`, "Największa wartość funkcji kwadratowej o ramionach w dół – w wierzchołku."],
      solution: [{ step: `$P(x) = x(${perimeter / 2} - x)$, wierzchołek $x = ${side}$: $P_{\\max} = ${area}$ (kwadrat).`, points: 1 }],
    };
  },
};
