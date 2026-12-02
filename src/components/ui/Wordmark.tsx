/** Napis marki: „mat” i „matyka” w kolorze tekstu, „EZ” w złocie (akcent marki). Do czytników – pełna nazwa. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold tracking-tight ${className}`} aria-label="matEZmatyka">
      <span aria-hidden>
        mat<span className="text-brand">EZ</span>matyka
      </span>
    </span>
  );
}
