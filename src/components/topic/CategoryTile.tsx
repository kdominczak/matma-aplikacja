import type { Topic } from "@/types/topic";

/**
 * Kafelek z symbolem działu. Jeden wygląd dla wszystkich kategorii (złoto na miękkim tle) – kategorię mówi podpis
 * nad nazwą działu, a nie osobny kolor (paleta ma jeden akcent).
 */
export default function CategoryTile({ topic, muted = false }: { topic: Topic; muted?: boolean }) {
  const style = muted ? "bg-subtle text-faint" : "bg-brand-soft text-brand";
  const size = topic.icon.length > 3 ? "text-xs" : "text-base";
  return (
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-extrabold ${size} ${style}`}>
      {topic.icon}
    </span>
  );
}
