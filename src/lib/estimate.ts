import { topicsOfLevel } from "@/data/topics";
import { LEVEL_POINTS, topicExamPoints } from "@/lib/exam-weights";
import { expectedScore, pooledAccuracy, reachScore, type MasteryInput } from "@/lib/mastery";
import { dayKey, parseDay, shiftDays } from "@/lib/stats";
import type { Progress, TopicStat } from "@/types/progress";
import type { Level } from "@/types/topic";

/**
 * Szacowany wynik matury (poziom podstawowy albo rozszerzony, po 50 pkt) – ile punktów uczeń zdobyłby dziś:
 * suma po działach `punkty działu na maturze × oczekiwany odsetek punktów` (src/lib/mastery.ts).
 * Liczą się wszystkie rozwiązane zadania (testy, „Zadania”, arkusze, plan, wyzwanie) i zaliczone testy;
 * samoocena zadań otwartych – nie. Wynik w czasie odtwarzamy z dziennej historii skuteczności (`statsByDay`),
 * więc wykres i bieżąca wartość zawsze liczą się tak samo.
 *
 * Wynik to przedział, nie jedna liczba (`EstimateRange`): dół – „pewne punkty” (ostrożnie, działy niećwiczone = 0),
 * góra – „w zasięgu” (działy ćwiczone: górna granica przedziału ufności, niećwiczone: dotychczasowa skuteczność
 * ucznia). Z każdym rozwiązanym zadaniem dół rośnie, a przedział się zwęża. Bez „szansy zdania” w procentach:
 * nie mamy danych, na których dałoby się ją skalibrować.
 */
const MIN_DAYS = 14;

/** Od ilu odpowiedzi pokazujemy szacunek – wcześniej to szum („2%” po trzech zadaniach) zamiast informacji. */
export const ESTIMATE_MIN_ANSWERS = 20;

/** Ile odpowiedzi brakuje do pierwszego szacunku (0 = szacunek gotowy). */
export function answersToEstimate(progress: Progress): number {
  return Math.max(0, ESTIMATE_MIN_ANSWERS - progress.stats.answered);
}

/** Szacowany wynik w procentach: `low` – pewne punkty (dotychczasowy „szacowany wynik”), `high` – w zasięgu. */
export interface EstimateRange {
  low: number;
  high: number;
}

function rangeFrom(input: MasteryInput, level: Level): EstimateRange {
  const levelTopics = topicsOfLevel(level);
  const pooled = pooledAccuracy(input, levelTopics);
  let low = 0;
  let high = 0;
  for (const topic of levelTopics) {
    const points = topicExamPoints(topic, level);
    low += points * expectedScore(input, topic);
    high += points * reachScore(input, topic, pooled);
  }
  const percent = (points: number) => Math.round((points / LEVEL_POINTS[level]) * 100);
  return { low: percent(low), high: Math.max(percent(low), percent(high)) };
}

/** Skuteczność działów zsumowana z historii dziennej (do wskazanego dnia włącznie). */
function statsUpTo(progress: Progress, day: string): Record<string, TopicStat> {
  const totals: Record<string, TopicStat> = {};
  for (const [date, entries] of Object.entries(progress.statsByDay)) {
    if (date > day) continue;
    for (const [key, [answered, correct]] of Object.entries(entries)) {
      const t = (totals[key] ??= { answered: 0, correct: 0, lastAnswered: date });
      t.answered += answered;
      t.correct += correct;
      if (date > t.lastAnswered) t.lastAnswered = date;
    }
  }
  return totals;
}

/** Zaliczone testy do danego dnia (stare zapisy bez daty – od pierwszego dnia aktywności). */
function testsUpTo(progress: Progress, day: string, fallbackDay: string): Progress["tests"] {
  return Object.fromEntries(Object.entries(progress.tests).filter(([, t]) => (t.passedAt ?? fallbackDay) <= day));
}

/** Dane do szacunku na dziś: zaliczone testy i skuteczność zsumowana z historii dziennej (jak wykres). */
export function estimateInput(progress: Progress): MasteryInput {
  return { tests: progress.tests, topicStats: statsUpTo(progress, dayKey()) };
}

/** Bieżący szacunek jako przedział: pewne punkty – w zasięgu (w procentach). */
export function currentRange(progress: Progress, level: Level = "podstawowy"): EstimateRange {
  return rangeFrom(estimateInput(progress), level);
}

/** Pewne punkty w procentach – dolna granica szacunku (to ją pokazuje wykres i do niej liczy się zmiana w tygodniu). */
export function currentEstimate(progress: Progress, level: Level = "podstawowy"): number {
  return currentRange(progress, level).low;
}

/** Procent wyniku w punktach matury danego poziomu (tak jak cel i wynik na ekranach). */
export function estimatePoints(percent: number, level: Level = "podstawowy"): number {
  return Math.round((percent / 100) * LEVEL_POINTS[level]);
}

export interface EstimatePoint {
  day: string;
  label: string;
  /** Pewne punkty (procent). */
  value: number;
  /** W zasięgu (procent). */
  high: number;
}

/** Dzienna historia szacunku – od pierwszej aktywności (min. 14 ostatnich dni) do dziś. */
export function estimateHistory(progress: Progress, level: Level = "podstawowy"): EstimatePoint[] {
  const activeDays = [
    ...Object.keys(progress.activityByDay),
    ...Object.keys(progress.statsByDay),
    ...Object.values(progress.tests).flatMap((t) => (t.passedAt ? [t.passedAt] : [])),
  ].sort();
  const today = new Date();
  const firstActive = activeDays[0] ?? dayKey(today);
  const windowStart = dayKey(shiftDays(today, -(MIN_DAYS - 1)));
  const start = firstActive < windowStart ? firstActive : windowStart;

  const history: EstimatePoint[] = [];
  for (let date = parseDay(start); dayKey(date) <= dayKey(today); date = shiftDays(date, 1)) {
    const key = dayKey(date);
    const range = rangeFrom({ tests: testsUpTo(progress, key, firstActive), topicStats: statsUpTo(progress, key) }, level);
    history.push({ day: key, label: date.toLocaleDateString("pl-PL", { day: "numeric", month: "short" }), value: range.low, high: range.high });
  }
  return history;
}

/** Gdzie jest cel ucznia względem przedziału (w punktach matury) – jedno zdanie pod paskiem. */
export function goalReading(low: number, high: number, goal: number): string {
  if (low >= goal) return `Cel ${goal} pkt masz już w pewnych punktach.`;
  if (high >= goal) return `Cel ${goal} pkt jest w zasięgu – brakuje jeszcze ${goal - low} pewnych pkt.`;
  return `Cel ${goal} pkt wymaga wyższej skuteczności – dziś w zasięgu jest ${high} pkt.`;
}

/** Próg zdania matury podstawowej względem przedziału (w punktach matury). */
export function passReading(low: number, high: number, pass: number): string {
  if (low >= pass) return `Próg zdania (${pass} pkt) masz w pewnych punktach${low > pass ? `, z zapasem ${low - pass} pkt` : ""}.`;
  if (high >= pass) return `Do progu zdania brakuje ${pass - low} pewnych pkt – próg jest w zasięgu.`;
  return `Próg zdania (${pass} pkt) jest dziś poza zasięgiem – brakuje ${pass - high} pkt.`;
}
