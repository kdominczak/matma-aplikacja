import { isLongCalculation, tidyInlineMath } from "@/lib/tex-tidy";

// Odpowiedź AI → bloki do pokazania (RichText): akapity, listy (numerowane z zachowaną numeracją), wzory w osobnych
// blokach. Celowo bez pełnego markdownu – prompt prosi model tylko o te elementy. Czysta funkcja (bez Reacta),
// żeby dało się ją sprawdzić testami.
//
// Wzory: `$…$` w zdaniu, `$$…$$` (także \[…\]) w osobnym bloku. Długi łańcuch przekształceń zapisany przez model
// w zdaniu („$\Delta = … = … = 9$”) też trafia do bloku – w jednej linii był nieczytelny. Blok wzoru tuż pod
// krokiem listy należy do tego kroku (wcięty pod numerem), a nie przerywa numeracji.

/** Wzór w osobnym bloku. `pending` – odpowiedź jeszcze spływa, a blok nie ma zamykającego `$$`. */
export interface MathPiece {
  kind: "math";
  tex: string;
  pending: boolean;
}

/** Linijka tekstu z wzorami w `$…$` i **pogrubieniami** (wzory już uporządkowane – `tidyInlineMath`). */
export interface TextPiece {
  kind: "text";
  text: string;
}

export type Piece = TextPiece | MathPiece;

export interface ListItem {
  /** Numer z odpowiedzi („3.” → 3) – lista przerwana akapitem albo wzorem liczy dalej, a nie od 1. */
  number: number | null;
  pieces: Piece[];
}

export type RichBlock =
  | { kind: "paragraph"; lines: string[] }
  | MathPiece
  | { kind: "list"; ordered: boolean; items: ListItem[] };

type ListBlock = Extract<RichBlock, { kind: "list" }>;
type Line = TextPiece | MathPiece | { kind: "blank" };

const ORDERED = /^\s*(\d+)[.)]\s+/;
const BULLET = /^\s*[-*•]\s+/;

/**
 * Tekst na kawałki: zwykły tekst i wzory w osobnych blokach. Wzór w zdaniu zostaje w tekście (jako `$…$`), chyba
 * że to długi rachunek. Niedomknięty wzór na końcu: podczas strumieniowania – blok „pending” albo ucięty tekst,
 * po zakończeniu – zwykły tekst (lepiej pokazać zapis niż zgubić treść).
 */
function segments(text: string, streaming: boolean): (TextPiece | MathPiece)[] {
  const out: (TextPiece | MathPiece)[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer) out.push({ kind: "text", text: buffer });
    buffer = "";
  };
  let i = 0;
  while (i < text.length) {
    if (text.startsWith("\\$", i)) {
      buffer += "\\$";
      i += 2;
      continue;
    }
    if (text.startsWith("$$", i)) {
      const end = text.indexOf("$$", i + 2);
      if (end === -1) {
        if (streaming) {
          flush();
          out.push({ kind: "math", tex: text.slice(i + 2), pending: true });
        } else buffer += text.slice(i);
        return [...out, ...(buffer ? [{ kind: "text" as const, text: buffer }] : [])];
      }
      const tex = text.slice(i + 2, end).trim();
      if (tex) {
        flush();
        out.push({ kind: "math", tex, pending: false });
      }
      i = end + 2;
      continue;
    }
    if (text[i] === "$") {
      const end = text.indexOf("$", i + 1);
      if (end === -1) {
        // „$\frac{1” w trakcie pisania – ucinamy do czasu zamknięcia wzoru, zamiast mignąć surowym zapisem
        if (!streaming) buffer += text.slice(i);
        break;
      }
      const tex = text.slice(i + 1, end);
      if (isLongCalculation(tex)) {
        flush();
        out.push({ kind: "math", tex: tex.trim(), pending: false });
      } else buffer += `$${tex}$`;
      i = end + 1;
      continue;
    }
    buffer += text[i];
    i++;
  }
  flush();
  return out;
}

/**
 * Znak interpunkcyjny tuż za wzorem w bloku („$$x = 9$$, więc…”) przechodzi do wzoru – inaczej następna linia
 * zaczynałaby się od samotnego przecinka. Tak też składa się wzory w podręcznikach.
 */
function glueTrailingPunctuation(pieces: (TextPiece | MathPiece)[]): (TextPiece | MathPiece)[] {
  return pieces.map((piece, index) => {
    const before = pieces[index - 1];
    if (piece.kind === "math" && !piece.pending) {
      const next = pieces[index + 1];
      const mark = next?.kind === "text" ? /^[ \t]*([.,;:])(?=\s|$)/.exec(next.text) : null;
      return mark ? { ...piece, tex: `${piece.tex}${mark[1]}` } : piece;
    }
    if (piece.kind === "text" && before?.kind === "math" && !before.pending) return { ...piece, text: piece.text.replace(/^[ \t]*[.,;:](?=\s|$)/, "") };
    return piece;
  });
}

/** Kawałki na linie: tekst dzielony po znakach nowej linii, wzór w bloku zawsze w osobnej linii. */
function lines(text: string, streaming: boolean): Line[] {
  const out: Line[] = [];
  for (const piece of glueTrailingPunctuation(segments(text, streaming))) {
    if (piece.kind === "math") {
      out.push(piece);
      continue;
    }
    piece.text.split("\n").forEach((line, index, all) => {
      const trimmed = line.trim();
      // pusty fragment tuż przy wzorze („Mamy:\n$$…$$\nwięc”) to tylko koniec linii, nie odstęp między akapitami
      if (trimmed) out.push({ kind: "text", text: trimmed });
      else if (index > 0 && index < all.length - 1) out.push({ kind: "blank" });
    });
  }
  return out;
}

/** Czy dalej (po pustych liniach) zaczyna się kolejny krok listy tego samego rodzaju. */
function listContinues(all: Line[], from: number, ordered: boolean): boolean {
  for (let i = from; i < all.length; i++) {
    const line = all[i];
    if (line.kind === "blank") continue;
    return line.kind === "text" && (ordered ? ORDERED.test(line.text) : BULLET.test(line.text) && !ORDERED.test(line.text));
  }
  return false;
}

/** Odpowiedź AI jako bloki do pokazania. `streaming` – odpowiedź jeszcze spływa (niedomknięte wzory nie migają). */
export function parseRichText(raw: string, { streaming = false }: { streaming?: boolean } = {}): RichBlock[] {
  const text = raw
    .replace(/\r\n?/g, "\n")
    // modele piszą też \[ \] i \( \) – sprowadzamy do $$ $$ i $ $
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, tex: string) => `$$${tex}$$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, tex: string) => `$${tex.trim()}$`);
  const all = lines(text, streaming);

  const blocks: RichBlock[] = [];
  // lista jest „otwarta”, dopóki jest ostatnim blokiem – akapit albo osobny wzór ją zamyka
  const openList = (): ListBlock | null => {
    const last = blocks.at(-1);
    return last?.kind === "list" ? last : null;
  };
  let paragraph: string[] | null = null;
  let afterBlank = false;

  for (let i = 0; i < all.length; i++) {
    const line = all[i];
    if (line.kind === "blank") {
      paragraph = null;
      afterBlank = true;
      continue;
    }
    const open = openList();
    if (line.kind === "math") {
      paragraph = null;
      const item = open?.items.at(-1);
      // wzór pod krokiem listy należy do kroku – także po pustej linii, jeśli lista ciągnie się dalej
      if (open && item && (!afterBlank || listContinues(all, i + 1, open.ordered))) item.pieces.push(line);
      else blocks.push(line);
      afterBlank = false;
      continue;
    }

    const ordered = ORDERED.exec(line.text);
    const marker = ordered ?? BULLET.exec(line.text);
    if (marker) {
      paragraph = null;
      const isOrdered = ordered !== null;
      let list = open;
      if (!list || list.ordered !== isOrdered) {
        list = { kind: "list", ordered: isOrdered, items: [] };
        blocks.push(list);
      }
      const rest = line.text.slice(marker[0].length).trim();
      list.items.push({ number: ordered ? Number(ordered[1]) : null, pieces: rest ? [{ kind: "text", text: tidyInlineMath(rest) }] : [] });
    } else if (open && !afterBlank) {
      // dalszy ciąg kroku („1. Liczymy deltę\nczyli…”)
      open.items.at(-1)!.pieces.push({ kind: "text", text: tidyInlineMath(line.text) });
    } else {
      if (!paragraph) {
        paragraph = [];
        blocks.push({ kind: "paragraph", lines: paragraph });
      }
      paragraph.push(tidyInlineMath(line.text));
    }
    afterBlank = false;
  }
  return blocks;
}
