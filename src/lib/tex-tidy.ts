// Porządkowanie LaTeX-u z odpowiedzi AI przed pokazaniem (RichText). Prompt prosi model o czytelny zapis, ale
// przy trudniejszych zadaniach model i tak potrafi zagnieździć ułamki albo zmieścić cały rachunek w jednej linii.
// Filtr zmienia wyłącznie zapis, nigdy wartość: każde przekształcenie jest równoważne matematycznie (nawiasy są
// dokładane wszędzie tam, gdzie kolejność działań mogłaby się zmienić). Gdy czegoś nie rozumie – oddaje wzór bez zmian.

export type TexMode = "inline" | "display";

const FRACTION = /\\[cdt]?frac(?![a-zA-Z])/;

/** Polecenie LaTeX-a od pozycji `at` (`\frac`, `\{`, `\\`); sam `\` na końcu tekstu. */
function commandAt(tex: string, at: number): string {
  return /^\\(?:[a-zA-Z]+|.)/.exec(tex.slice(at))?.[0] ?? "\\";
}

/** Pozycja nawiasu zamykającego grupę `{…}` otwartą w `open`; −1, gdy grupa się nie zamyka. */
function closingBrace(tex: string, open: number): number {
  let depth = 0;
  for (let i = open; i < tex.length; i++) {
    const char = tex[i];
    if (char === "\\") i++; // \{ \} i każde inne polecenie – znak po ukośniku nie otwiera ani nie zamyka grupy
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return i;
  }
  return -1;
}

interface Fraction {
  command: string;
  numerator: string;
  denominator: string;
  end: number;
}

/** Ułamek `\frac{…}{…}` (także \dfrac, \tfrac, \cfrac) od pozycji `at`; `null` – zapis bez klamer albo coś innego. */
function fractionAt(tex: string, at: number): Fraction | null {
  const match = /^\\([cdt]?frac)(?![a-zA-Z])\s*/.exec(tex.slice(at));
  if (!match) return null;
  const numeratorStart = at + match[0].length;
  if (tex[numeratorStart] !== "{") return null;
  const numeratorEnd = closingBrace(tex, numeratorStart);
  if (numeratorEnd === -1) return null;
  let denominatorStart = numeratorEnd + 1;
  while (tex[denominatorStart] === " ") denominatorStart++;
  if (tex[denominatorStart] !== "{") return null;
  const denominatorEnd = closingBrace(tex, denominatorStart);
  if (denominatorEnd === -1) return null;
  return {
    command: match[1],
    numerator: tex.slice(numeratorStart + 1, numeratorEnd),
    denominator: tex.slice(denominatorStart + 1, denominatorEnd),
    end: denominatorEnd + 1,
  };
}

/** Pierwszy „wyraz” od pozycji `from`: polecenie (`\cdot`, `\right)`, `\\`) albo pojedynczy znak; "" na końcu. */
function tokenAfter(tex: string, from: number): string {
  const rest = tex.slice(from).trimStart();
  if (!rest) return "";
  const delimiter = /^\\(?:left|right)\s*(?:\\[a-zA-Z]+|\\.|.)/.exec(rest);
  if (delimiter) return delimiter[0].replace(/\s+/g, "");
  return /^\\(?:[a-zA-Z]+|.)/.exec(rest)?.[0] ?? rest[0];
}

/** Ostatni „wyraz” tekstu (jak `tokenAfter`, ale od końca). */
function tokenBefore(tex: string): string {
  const text = tex.trimEnd();
  if (!text) return "";
  const delimiter = /\\(?:left|right)\s*(?:\\[a-zA-Z]+|\\.|.)$/.exec(text);
  if (delimiter) return delimiter[0].replace(/\s+/g, "");
  return /\\(?:[a-zA-Z]+|.)$/.exec(text)?.[0] ?? text[text.length - 1];
}

// Sąsiedzi, przy których „A : B” bez nawiasów znaczy to samo co ułamek A/B: działania o niższym albo równym
// priorytecie liczone od lewej, relacje, początek i koniec grupy. Wszystko inne (mnożenie bez znaku, potęga,
// dzielenie tuż przed ułamkiem, silnia…) – dostaje nawias.
const RELATIONS = ["=", "<", ">", "\\le", "\\leq", "\\ge", "\\geq", "\\neq", "\\ne", "\\approx", "\\Rightarrow", "\\Leftrightarrow", "\\iff", "\\implies", "\\to"];
const SEPARATORS = [",", ";", "&", "\\\\", "\\quad", "\\qquad", "\\,", "\\;", "\\:"];
const SAFE_BEFORE = new Set(["", "+", "-", "\\pm", "\\mp", "(", "[", "{", "\\left(", "\\left[", "\\cdot", "\\times", ...RELATIONS, ...SEPARATORS]);
const SAFE_AFTER = new Set(["", "+", "-", "\\pm", "\\mp", ")", "]", "}", "\\right)", "\\right]", ".", "\\cdot", "\\times", ":", "\\div", ...RELATIONS, ...SEPARATORS]);

/** Znaki i polecenia z najwyższego poziomu wyrażenia (poza klamrami, nawiasami i parami \left…\right). */
function topLevelTokens(tex: string): string[] {
  const tokens: string[] = [];
  let depth = 0;
  for (let i = 0; i < tex.length; i++) {
    const char = tex[i];
    if (char === "\\") {
      const command = commandAt(tex, i);
      if (depth === 0 && command !== "\\left" && command !== "\\right") tokens.push(command);
      i += command.length - 1;
    } else if (char === "{" || char === "(" || char === "[") depth++;
    else if (char === "}" || char === ")" || char === "]") depth--;
    else if (depth === 0 && char.trim()) tokens.push(char);
  }
  return tokens;
}

/** Czy całe wyrażenie stoi w nawiasie – `(…)` albo `\left(…\right)` zamykanym dopiero na samym końcu. */
function isWrapped(tex: string): boolean {
  const text = tex.trim();
  if (!/^(?:\\left\s*)?\(/.test(text) || !text.endsWith(")")) return false;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === "\\") {
      i += commandAt(text, i).length - 1;
      continue;
    }
    if (char === "(") depth++;
    else if (char === ")" && --depth === 0 && i < text.length - 1) return false;
  }
  return depth === 0;
}

const ADDITIVE = new Set(["+", "-", "\\pm", "\\mp"]);
const DIVISION = new Set([":", "/", "\\div"]);

/** Licznik w zapisie „A : B”: nawias tylko przy sumie, różnicy albo dzieleniu na najwyższym poziomie. */
function numeratorTerm(tex: string): string {
  if (isWrapped(tex)) return tex;
  // minus na samym początku to znak liczby, nie odejmowanie
  const needsBrackets = topLevelTokens(tex).some((token, index) => DIVISION.has(token) || (ADDITIVE.has(token) && index > 0));
  return needsBrackets ? `\\left(${tex}\\right)` : tex;
}

/** Mianownik w zapisie „A : B”: bez nawiasu tylko pojedynczy wyraz (liczba, litera, potęga, jeden ułamek, pierwiastek, nawias). */
function denominatorTerm(tex: string): string {
  const text = tex.trim();
  const fraction = fractionAt(text, 0);
  const single =
    /^\d+(?:(?:[.,]|\{,\})\d+)?$/.test(text) ||
    /^(?:[a-zA-Z]|\\[a-zA-Z]+)(?:[\^_](?:\{[^{}]*\}|[a-zA-Z0-9]))?$/.test(text) ||
    (fraction !== null && fraction.end === text.length) ||
    /^\\sqrt(?:\[[^\]]*\])?\{[^{}]*\}$/.test(text) ||
    isWrapped(text);
  return single ? text : `\\left(${text}\\right)`;
}

/**
 * Ułamki piętrowe → dzielenie w jednej linii: \frac{\frac{a}{b}}{\frac{c}{d}} staje się \frac{a}{b} : \frac{c}{d}
 * (tak zapisuje się to w polskiej szkole). Ułamki bez ułamka w środku zostają nietknięte.
 */
function flattenFractions(tex: string): string {
  let out = "";
  let i = 0;
  while (i < tex.length) {
    const fraction = fractionAt(tex, i);
    if (fraction) {
      const numerator = flattenFractions(fraction.numerator);
      const denominator = flattenFractions(fraction.denominator);
      if (FRACTION.test(numerator) || FRACTION.test(denominator)) {
        const quotient = `${numeratorTerm(numerator.trim())} : ${denominatorTerm(denominator)}`;
        const safe = SAFE_BEFORE.has(tokenBefore(out)) && SAFE_AFTER.has(tokenAfter(tex, fraction.end));
        out += safe ? quotient : `\\left(${quotient}\\right)`;
      } else {
        out += `\\${fraction.command}{${numerator}}{${denominator}}`;
      }
      i = fraction.end;
    } else if (tex[i] === "\\") {
      // polecenie przepisujemy w całości (żeby „\{” nie udawało początku grupy)
      const command = commandAt(tex, i);
      out += command;
      i += command.length;
    } else if (tex[i] === "{") {
      const end = closingBrace(tex, i);
      if (end === -1) throw new Error("niezamknięta grupa");
      out += `{${flattenFractions(tex.slice(i + 1, end))}}`;
      i = end + 1;
    } else {
      out += tex[i];
      i++;
    }
  }
  return out;
}

/** Od ilu znaków łańcuch równości rozbijamy na linie – krótkie „a = b = c” mieści się na ekranie telefonu. */
const CHAIN_MIN_LENGTH = 36;
// przy tych elementach to nie jest zwykły łańcuch „a = b = c” (np. „x = 2 lub x = 3”, nierówności, gotowy układ)
const NOT_A_CHAIN = /\\begin|\\\\|\\text|\\quad|\\qquad|\\lor|\\land|\\vee|\\wedge|\\Rightarrow|\\Leftrightarrow|\\iff|\\implies|\\Longrightarrow|\\(?:le|leq|ge|geq|lt|gt|neq|ne)(?![a-zA-Z])|[<>,;&]/;

/** Długi łańcuch `a = b = c = …` (także z `\approx`) pocięty w miejscach znaku równości; `null` – to nie taki łańcuch. */
function chainParts(tex: string): { parts: string[]; operators: string[] } | null {
  if (tex.length < CHAIN_MIN_LENGTH || NOT_A_CHAIN.test(tex.replace(/\{,\}/g, ""))) return null;
  const parts: string[] = [];
  const operators: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < tex.length; i++) {
    const char = tex[i];
    if (char === "\\") {
      const command = commandAt(tex, i);
      if (command === "\\approx" && depth === 0) {
        parts.push(tex.slice(start, i));
        operators.push("\\approx");
        start = i + command.length;
      }
      i += command.length - 1;
    } else if (char === "{" || char === "(" || char === "[") depth++;
    else if (char === "}" || char === ")" || char === "]") depth--;
    else if (char === "=" && depth === 0) {
      parts.push(tex.slice(start, i));
      operators.push("=");
      start = i + 1;
    }
  }
  parts.push(tex.slice(start));
  if (operators.length < 2 || parts.some((part) => !part.trim())) return null;
  return { parts: parts.map((part) => part.trim()), operators };
}

/**
 * Długi łańcuch równości w bloku → kolejne linie wyrównane do znaku równości („jedno przekształcenie = jedna linia”).
 * Wszystko inne zostaje bez zmian.
 */
function splitChain(tex: string, suffix = ""): string {
  const chain = chainParts(tex);
  if (!chain) return `${tex}${suffix}`;
  const [left, ...rest] = chain.parts;
  const lines = rest.map((part, index) => `${index === 0 ? `${left} ` : ""}&${chain.operators[index]} ${part}${index === rest.length - 1 ? suffix : ""}`);
  return `\\begin{aligned}${lines.join(" \\\\ ")}\\end{aligned}`;
}

/**
 * Ile ułamków ma w liczniku albo mianowniku inny ułamek (na każdej głębokości) – do pomiaru, czy model trzyma się
 * zasady „bez ułamków piętrowych” (scripts/tutor-eval).
 */
export function nestedFractionCount(tex: string): number {
  let count = 0;
  for (let i = tex.indexOf("\\"); i !== -1; i = tex.indexOf("\\", i + 1)) {
    const fraction = fractionAt(tex, i);
    if (fraction && (FRACTION.test(fraction.numerator) || FRACTION.test(fraction.denominator))) count++;
  }
  return count;
}

/** Czy wzór z linijki tekstu to długi rachunek, który lepiej pokazać w osobnym bloku (linia pod linią). */
export function isLongCalculation(tex: string): boolean {
  return chainParts(tex.trim()) !== null;
}

/**
 * Wzór z odpowiedzi AI gotowy do KaTeX-a. `inline` – wzór w zdaniu (małe ułamki, bez \displaystyle, które
 * rozpychało linię), `display` – wzór w osobnym bloku (długie łańcuchy równości dzielone na linie).
 */
export function tidyTex(tex: string, mode: TexMode): string {
  try {
    // „%” w LaTeX-u zaczyna komentarz i ucina resztę wzoru – model ma na myśli procent
    // \dfrac i \cfrac wymuszają duży ułamek także tam, gdzie powinien być mały (w zdaniu, w nawiasie po spłaszczeniu)
    let tidy = tex
      .trim()
      .replace(/(^|[^\\])%/g, "$1\\%")
      .replace(/\\[cd]frac(?![a-zA-Z])/g, "\\frac");
    if (mode === "inline") return flattenFractions(tidy.replace(/\\displaystyle\s*/g, ""));
    // przecinek albo kropka na końcu bloku (koniec zdania) – zostaje na końcu ostatniej linii rachunku
    const last = tidy.at(-1) ?? "";
    const suffix = ".,;:".includes(last) && last && tidy.at(-2) !== "\\" ? last : "";
    if (suffix) tidy = tidy.slice(0, -1).trimEnd();
    return splitChain(flattenFractions(tidy), suffix);
  } catch {
    return tex;
  }
}

/**
 * Wzory `$…$` w linijce tekstu – każdy porządkowany jak wzór w zdaniu. Kropka albo przecinek tuż za wzorem
 * wchodzi do wzoru: wzór jest dla przeglądarki jednym niełamliwym blokiem, więc znak za nim potrafił spaść
 * samotnie do nowej linii („x = 4” … „.”).
 */
export function tidyInlineMath(text: string): string {
  return text.replace(/\$([^$]+)\$(?:([.,;:])(?=\s|$))?/g, (_, tex: string, punctuation?: string) => `$${tidyTex(tex, "inline")}${punctuation ?? ""}$`);
}
