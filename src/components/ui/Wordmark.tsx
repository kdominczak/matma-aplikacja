/** Napis marki: „mat” i „matyka” w kolorze tekstu, „EZ” w złocie (akcent marki). Czytnik ekranu czyta pełną nazwę. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-extrabold tracking-tight ${className}`}>
      <span className="sr-only">matEZmatyka</span>
      <span aria-hidden>
        mat<span className="text-brand">EZ</span>matyka
      </span>
    </span>
  );
}
