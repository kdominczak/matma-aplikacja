/**
 * Mini-wykres trendu do kafla z liczbą: sam kształt zmian, bez osi i podpisów (liczbę niesie kafel).
 * Ostatnie `accent` punktów w kolorze akcentu, wcześniejsze wyciszone – widać, do którego okresu odnosi się zmiana.
 * Ozdobnik dla widzących: wartości są w tekście obok, pełny wykres z tabelą – w Profilu.
 */
export default function Sparkline({ values, accent = 8, className = "h-10" }: { values: number[]; accent?: number; className?: string }) {
  if (values.length < 2) return null;
  const width = 100;
  const height = 32;
  const pad = 5;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = (index: number) => (index / (values.length - 1)) * width;
  // płaska linia (bez zmian) biegnie środkiem, a nie przy krawędzi
  const y = (value: number) => (max === min ? height / 2 : pad + (1 - (value - min) / (max - min)) * (height - 2 * pad));
  const path = (from: number) =>
    values
      .slice(from)
      .map((value, i) => `${i === 0 ? "M" : "L"}${x(from + i).toFixed(2)} ${y(value).toFixed(2)}`)
      .join(" ");
  const accentFrom = Math.max(0, values.length - accent);
  const last = values.length - 1;

  return (
    <span className={`block px-1.5 ${className}`} aria-hidden>
      <span className="relative block h-full">
        {/* rozciągany do szerokości kafla – grubość kreski trzyma `non-scaling-stroke` */}
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="h-full w-full overflow-visible" fill="none">
          <path d={path(0)} stroke="currentColor" strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d={path(accentFrom)} className="stroke-brand" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-2 ring-navy"
          style={{ left: `${x(last)}%`, top: `${(y(values[last]) / height) * 100}%` }}
        />
      </span>
    </span>
  );
}
