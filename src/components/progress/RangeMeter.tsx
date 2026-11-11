// Szacowany wynik jako przedział (src/lib/estimate.ts): pełne złoto – pewne punkty, jaśniejsze – w zasięgu.
// Jeden wygląd na ekranie głównym (grafitowy panel) i w Profilu (karta w kolorach motywu).

type Tone = "hero" | "card";

export interface MeterMark {
  /** Pozycja na pasku w procentach wyniku. */
  at: number;
  /** „goal” – cel ucznia (mocna kreska), „pass” – próg zdania (słabsza). */
  kind: "goal" | "pass";
}

const TRACK: Record<Tone, string> = { hero: "bg-white/10", card: "bg-subtle" };
const MARK: Record<Tone, Record<MeterMark["kind"], string>> = {
  hero: { goal: "bg-white", pass: "bg-white/45" },
  card: { goal: "bg-ink", pass: "bg-faint" },
};

/** Pasek przedziału: `low`–`high` w procentach wyniku, kreski w miejscach celu i progu. Opis liczbowy daje otoczenie. */
export default function RangeMeter({ low, high, marks = [], tone = "card" }: { low: number; high: number; marks?: MeterMark[]; tone?: Tone }) {
  const clamp = (value: number) => Math.min(100, Math.max(0, value));
  return (
    <div className={`relative h-2.5 rounded-full ${TRACK[tone]}`} aria-hidden>
      <span className="bar-grow absolute inset-y-0 left-0 rounded-full bg-brand/35" style={{ width: `${clamp(high)}%` }} />
      <span className="bar-grow absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${clamp(low)}%` }} />
      {marks.map((mark) => (
        <span key={mark.kind} className={`absolute -inset-y-1 w-0.5 rounded-full ${MARK[tone][mark.kind]}`} style={{ left: `${clamp(mark.at)}%` }} />
      ))}
    </div>
  );
}

/** Legenda paska: kolor niesie znaczek, liczby są zwykłym tekstem. */
export function RangeLegend({ low, high, tone = "card" }: { low: number; high: number; tone?: Tone }) {
  const label = tone === "hero" ? "text-white/60" : "text-muted";
  const value = tone === "hero" ? "text-white" : "text-ink";
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold ${label}`}>
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />
        pewne <strong className={`font-extrabold ${value}`}>{low} pkt</strong>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-brand/35" aria-hidden />
        w zasięgu <strong className={`font-extrabold ${value}`}>{high} pkt</strong>
      </span>
    </p>
  );
}
