import katex from "katex";
import { parseRichText } from "@/lib/rich-text";
import { isLongCalculation, nestedFractionCount, tidyTex } from "@/lib/tex-tidy";

// Ocena zapisu wzorów w odpowiedzi AI: czy model trzyma się zasad z promptu (_shared/chat.ts, BASE) i co zobaczy
// uczeń po naszym filtrze (src/lib/tex-tidy.ts + src/lib/rich-text.ts). Czysta funkcja – testy w tests/tutor-eval.test.ts.

export interface AnswerReport {
  /** Wzory w odpowiedzi: w osobnych blokach ($$…$$, \[…\]) i w zdaniach ($…$, \(…\)). */
  displayFormulas: number;
  inlineFormulas: number;
  /** Ułamki piętrowe w zapisie modelu (zasada: zakazane). */
  nestedFractions: number;
  /** \dfrac, \cfrac, \displaystyle (zasada: zakazane). */
  forcedStyles: number;
  /** \( \) i \[ \] (zasada: tylko dolary). */
  forbiddenDelimiters: number;
  /** Długi łańcuch równości wciśnięty w zdanie (zasada: rachunek w bloku $$…$$). */
  inlineCalculations: number;
  /** Wzory, których KaTeX nie składa w zapisie modelu. */
  katexErrorsRaw: number;
  /** Wzory, których KaTeX nie składa po naszym filtrze – to zobaczyłby uczeń (czerwony zapis zamiast wzoru). */
  katexErrorsShown: number;
  /** Niedomknięty wzór (zostały pojedyncze `$`). */
  unclosedMath: boolean;
}

const renders = (tex: string, displayMode: boolean) => {
  try {
    katex.renderToString(tex, { displayMode, throwOnError: true });
    return true;
  } catch {
    return false;
  }
};

/** Wzory z surowej odpowiedzi (tak, jak napisał je model) i to, co zostało po ich wycięciu. */
export function extractFormulas(text: string): { display: string[]; inline: string[]; rest: string } {
  const display: string[] = [];
  const inline: string[] = [];
  let rest = text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => (display.push(tex.trim()), " "))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex: string) => (display.push(tex.trim()), " "));
  rest = rest
    .replace(/\\\$/g, " ")
    .replace(/\$([^$]+?)\$/g, (_, tex: string) => (inline.push(tex.trim()), " "))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex: string) => (inline.push(tex.trim()), " "));
  return { display, inline, rest };
}

/** Wzory, które pokaże aplikacja (po filtrze), z informacją, czy w bloku. */
function shownFormulas(text: string): { tex: string; display: boolean }[] {
  const out: { tex: string; display: boolean }[] = [];
  const fromLine = (line: string) => {
    for (const match of line.matchAll(/\$([^$]+)\$/g)) out.push({ tex: match[1], display: false });
  };
  for (const block of parseRichText(text)) {
    if (block.kind === "math") out.push({ tex: tidyTex(block.tex, "display"), display: true });
    else if (block.kind === "paragraph") block.lines.forEach(fromLine);
    else
      for (const item of block.items)
        for (const piece of item.pieces) {
          if (piece.kind === "math") out.push({ tex: tidyTex(piece.tex, "display"), display: true });
          else fromLine(piece.text);
        }
  }
  return out;
}

export function analyzeAnswer(text: string): AnswerReport {
  const { display, inline, rest } = extractFormulas(text);
  const all = [...display, ...inline];
  return {
    displayFormulas: display.length,
    inlineFormulas: inline.length,
    nestedFractions: all.reduce((sum, tex) => sum + nestedFractionCount(tex), 0),
    forcedStyles: (text.match(/\\(?:dfrac|cfrac|displaystyle)(?![a-zA-Z])/g) ?? []).length,
    forbiddenDelimiters: (text.match(/\\\(|\\\[/g) ?? []).length,
    inlineCalculations: inline.filter((tex) => isLongCalculation(tex)).length,
    katexErrorsRaw: display.filter((tex) => !renders(tex, true)).length + inline.filter((tex) => !renders(tex, false)).length,
    katexErrorsShown: shownFormulas(text).filter((f) => !renders(f.tex, f.display)).length,
    unclosedMath: rest.includes("$"),
  };
}

/** Naruszenia zasad zapisu (puste – odpowiedź w porządku). `expectBlocks` – pełne rozwiązanie powinno mieć rachunek w bloku. */
export function violations(report: AnswerReport, expectBlocks: boolean): string[] {
  const out: string[] = [];
  if (report.nestedFractions) out.push(`ułamki piętrowe: ${report.nestedFractions}`);
  if (report.forcedStyles) out.push(`\\dfrac/\\displaystyle: ${report.forcedStyles}`);
  if (report.forbiddenDelimiters) out.push(`\\( \\[ zamiast dolarów: ${report.forbiddenDelimiters}`);
  if (report.inlineCalculations) out.push(`rachunek w zdaniu zamiast w bloku: ${report.inlineCalculations}`);
  if (report.katexErrorsShown) out.push(`błędy KaTeX-a widoczne dla ucznia: ${report.katexErrorsShown}`);
  else if (report.katexErrorsRaw) out.push(`błędy KaTeX-a w zapisie modelu (naprawione filtrem): ${report.katexErrorsRaw}`);
  if (report.unclosedMath) out.push("niedomknięty wzór");
  if (expectBlocks && report.displayFormulas === 0) out.push("brak rachunku w bloku $$…$$");
  return out;
}

/** Porównanie wartości z odpowiedzi bez spacji i z „−” jako zwykłym minusem. */
export function normalizeForMatch(text: string): string {
  return text.replace(/[−–]/g, "-").replace(/\s+/g, "");
}
