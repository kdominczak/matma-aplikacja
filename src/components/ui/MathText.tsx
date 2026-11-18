import katex from "katex";

type Props = {
  text: string;
  className?: string;
  /** Ułamki i potęgi w pełnym rozmiarze (\displaystyle) – odpowiedzi ABCD, gdzie wzór jest całą treścią. */
  display?: boolean;
};

const PUNCTUATION = /^[.,;:!?)]+/;
const isBlock = (part: string) => part.startsWith("$$") && part.endsWith("$$") && part.length > 4;
const isMath = (part: string) => !isBlock(part) && part.startsWith("$") && part.endsWith("$") && part.length > 2;

/** Pogrubienie `**słowo**` (jak w arkuszach CKE: „**malejący**”, „**odwrotnie**”) – poza wzorami. */
function withBold(text: string, key: number) {
  const pieces = text.split(/\*\*([^*]+)\*\*/g);
  if (pieces.length === 1) return <span key={key}>{text}</span>;
  return (
    <span key={key}>
      {pieces.map((piece, i) => (i % 2 === 1 ? <strong key={i} className="font-bold text-ink">{piece}</strong> : piece))}
    </span>
  );
}

/**
 * Renderuje tekst z wstawkami LaTeX w $...$ (np. "Oblicz $\\sqrt{2}$") i wzorami w osobnym wierszu w $$...$$
 * (wyśrodkowane, pełny rozmiar – nierówność do rozwiązania, układ równań, tabela z `array`).
 * Znak nowej linii łamie wiersz (np. zdania w zadaniach P/F).
 */
export default function MathText({ text, className, display = false }: Props) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);

  return (
    <span className={`whitespace-pre-line ${className ?? ""}`}>
      {parts.map((part, i) => {
        if (isBlock(part)) {
          const html = katex.renderToString(part.slice(2, -2), { throwOnError: false, displayMode: true });
          // blok wzoru: własny wiersz, przewijany w poziomie na wąskim ekranie zamiast wychodzić poza kartę
          return <span key={i} className="my-1 block max-w-full overflow-x-auto overflow-y-hidden" dangerouslySetInnerHTML={{ __html: html }} />;
        }
        if (isMath(part)) {
          const tex = part.slice(1, -1);
          const html = katex.renderToString(display ? `\\displaystyle ${tex}` : tex, {
            throwOnError: false,
          });
          // przecinek albo kropka tuż po wzorze nie może spaść sama do nowej linii – łączy je niełamliwy
          // znak U+2060 (word joiner). Bez `whitespace-nowrap` na całym wzorze: długi wzór dalej łamie się po „=” i „⇒”.
          const glued = parts[i + 1]?.match(PUNCTUATION)?.[0];
          return (
            <span key={i}>
              <span dangerouslySetInnerHTML={{ __html: html }} />
              {glued ? `⁠${glued}` : null}
            </span>
          );
        }
        const glued = isMath(parts[i - 1] ?? "") ? part.match(PUNCTUATION)?.[0] : undefined;
        // pusty wiersz tuż przy bloku wzoru dawałby podwójny odstęp – blok ma już własny margines
        let rest = glued ? part.slice(glued.length) : part;
        if (isBlock(parts[i - 1] ?? "")) rest = rest.replace(/^\n+/, "");
        if (isBlock(parts[i + 1] ?? "")) rest = rest.replace(/\n+$/, "");
        return withBold(rest, i);
      })}
    </span>
  );
}
