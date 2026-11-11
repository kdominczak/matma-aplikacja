import { plural } from "@/lib/plural";
import { currentWeek, dayKey, longestStreak, streak } from "@/lib/stats";
import type { Progress } from "@/types/progress";

/**
 * Seria dni: liczba i pasek bieżącego tygodnia (opcjonalnie z rekordem – w profilu). Spokojnie, w kolorach motywu:
 * złoty odcinek = dzień z nauką, obrys = dziś jeszcze bez zadań. Bez płomienia i pomarańczu (to nie gra z życiami).
 */
export default function WeekStreak({ progress, className = "", showRecord = false }: { progress: Progress; className?: string; showRecord?: boolean }) {
  const days = streak(progress);
  const week = currentWeek(progress);
  const record = longestStreak(progress);
  // seria liczy się do wczoraj, a dziś jeszcze nic – jedno zadanie ją ratuje
  const atRisk = days > 0 && !progress.activityByDay[dayKey()];
  const hint = atRisk ? "Dziś jeszcze bez zadań – jedno wystarczy, żeby utrzymać serię." : "Codziennie trochę. Na maturze dużo.";

  return (
    <div className={`card p-5 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Seria dni</p>
        {showRecord && record > 0 && (
          <p className="text-xs font-semibold text-muted">
            rekord: {record} {plural(record, "dzień", "dni", "dni")}
          </p>
        )}
      </div>
      <p className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink">
        {days > 0 ? `${days} ${plural(days, "dzień", "dni", "dni")} z rzędu` : "Zacznij serię dziś"}
      </p>
      <ol className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {week.map((day) => (
          <li key={day.key} className="flex flex-col items-center gap-1.5">
            <span
              aria-hidden
              className={`h-2.5 w-full rounded-full transition-colors ${day.active ? "bg-brand" : day.isToday ? "bg-brand/15 ring-1 ring-brand/60 ring-inset" : "bg-subtle"}`}
            />
            <span className={`text-xs font-bold ${day.isToday ? "text-ink" : "text-muted"}`}>
              {day.label}
              <span className="sr-only">{day.active ? " – nauka" : day.isToday ? " – dziś, jeszcze bez nauki" : " – bez nauki"}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className={`mt-3 text-xs ${atRisk ? "font-bold text-brand" : "text-muted"}`}>{hint}</p>
    </div>
  );
}
