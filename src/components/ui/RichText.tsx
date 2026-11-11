import { Fragment, memo, type ReactNode } from "react";
import katex from "katex";
import MathText from "@/components/ui/MathText";
import { parseRichText, type Piece, type RichBlock } from "@/lib/rich-text";
import { tidyTex } from "@/lib/tex-tidy";

/**
 * Renderer odpowiedzi AI: akapity, listy („- ”, „1. ”), **pogrubienia**, wzory w zdaniu (`$…$`) i rachunki w osobnych
 * blokach (`$$…$$`). Budowę bloków robi `parseRichText` (src/lib/rich-text.ts), wzory porządkuje `tidyTex`
 * (ułamki piętrowe → dzielenie, długie łańcuchy równości → linia pod linią). `streaming` – odpowiedź jeszcze
 * spływa: niedomknięty wzór nie miga surowym zapisem.
 */
export default function RichText({ text, className = "", streaming = false }: { text: string; className?: string; streaming?: boolean }) {
  const blocks = parseRichText(text, { streaming });
  return (
    <div className={`flex min-w-0 flex-col gap-3 leading-relaxed ${className}`}>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: RichBlock }) {
  if (block.kind === "math") return <DisplayMath tex={block.tex} pending={block.pending} />;
  if (block.kind === "paragraph") {
    return (
      <p>
        {block.lines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            <Inline text={line} />
          </Fragment>
        ))}
      </p>
    );
  }
  const items = block.items.map((item, i) => (
    // numer z odpowiedzi – lista przerwana akapitem liczy dalej, a nie od 1
    <li key={i} value={item.number ?? undefined} className="min-w-0 pl-1">
      <Pieces pieces={item.pieces} />
    </li>
  ));
  return block.ordered ? (
    <ol className="flex list-decimal flex-col gap-2 pl-5 marker:font-bold marker:text-brand">{items}</ol>
  ) : (
    <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-muted">{items}</ul>
  );
}

/** Treść kroku listy: linijki tekstu i bloki wzorów w kolejności z odpowiedzi. */
function Pieces({ pieces }: { pieces: Piece[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {pieces.map((piece, i) =>
        piece.kind === "math" ? (
          <DisplayMath key={i} tex={piece.tex} pending={piece.pending} />
        ) : (
          <span key={i} className="block">
            <Inline text={piece.text} />
          </span>
        ),
      )}
    </div>
  );
}

/**
 * Rachunek w osobnym bloku: spokojny panel, wzór od lewej (`fleqn`), długi – przewijany w poziomie zamiast
 * rozpychać dymek. Błędny zapis (model pomylił składnię) – pokazany jako tekst, a nie czerwony komunikat KaTeX-a.
 */
const DisplayMath = memo(function DisplayMath({ tex, pending }: { tex: string; pending: boolean }) {
  let html: string | null = null;
  try {
    html = katex.renderToString(tidyTex(tex, "display"), { displayMode: true, fleqn: true, throwOnError: true });
  } catch {
    html = null;
  }
  if (html === null) {
    if (pending) return <span className="block px-3 text-muted" aria-hidden>…</span>;
    return <code className="block overflow-x-auto whitespace-pre-wrap rounded-xl bg-subtle px-3 py-2 text-sm text-body">{tex}</code>;
  }
  return <div className="rich-math max-w-full overflow-x-auto rounded-xl bg-subtle/70 px-3 py-1.5" dangerouslySetInnerHTML={{ __html: html }} />;
});

function Inline({ text }: { text: string }): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-extrabold text-ink">
        <MathText text={part.slice(2, -2)} />
      </strong>
    ) : (
      <MathText key={i} text={part} />
    ),
  );
}
