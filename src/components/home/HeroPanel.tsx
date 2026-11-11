"use client";

import Link from "next/link";
import { useDisplayName } from "@/components/layout/AppShell";
import { useNow } from "@/components/layout/Countdown";
import LevelSwitch from "@/components/progress/LevelSwitch";
import RangeMeter, { RangeLegend } from "@/components/progress/RangeMeter";
import CountUp from "@/components/ui/CountUp";
import Icon from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Skeleton";
import Sparkline from "@/components/ui/Sparkline";
import { answersToEstimate, currentRange, estimateHistory, estimatePoints, goalReading } from "@/lib/estimate";
import { LEVEL_POINTS } from "@/lib/exam-weights";
import { goalPoints } from "@/lib/goal";
import { LEVEL_LONG, levelTarget } from "@/lib/level";
import type { DailyPlan } from "@/lib/planner";
import { plural } from "@/lib/plural";
import { weekSolved } from "@/lib/progress";
import type { Progress } from "@/types/progress";
import type { Level } from "@/types/topic";

/** Ile dni trendu pokazuje mini-wykres; zmiana liczona jest z ostatnich 7 (wyróżnionych złotem). */
const TREND_DAYS = 14;
const DELTA_DAYS = 7;

/**
 * Panel startowy ekranu głównego – wszystko, co uczeń chce wiedzieć w 3 sekundy: jaki ma dziś szacowany wynik
 * (przedział: pewne punkty – w zasięgu) względem celu, jak zmienił się w tygodniu i czy plan na dziś jest zrobiony.
 * Dni do matury są w pasku nad każdym ekranem (Countdown) – tu ich nie powtarzamy. Przy obu maturach – przełącznik poziomu.
 * Warstwy: grafitowa tafla, złote światło w rogu, kafle ze szkła (bez backdrop-filter – patrz globals.css).
 */
export default function HeroPanel({ progress, plan, level }: { progress: Progress | null; plan: DailyPlan | null; level: Level }) {
  const name = useDisplayName();
  const now = useNow();
  const first = name === "Twój profil" ? null : name.split(/\s+/)[0];

  if (!progress || !plan || now === null) return <Skeleton className="h-72 rounded-[2rem]" />;

  const date = new Date(now).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
  const today = date.charAt(0).toUpperCase() + date.slice(1);
  const week = weekSolved(progress);
  const weekText = week > 0 ? `W tym tygodniu: ${week} ${plural(week, "zadanie", "zadania", "zadań")}.` : "";
  const line =
    plan.round > 0
      ? `Plan na dziś zrobiony – świetna robota! ${weekText}`
      : week > 0
        ? `${weekText} Dziś czeka plan na ok. ${plan.minutes} min.`
        : `Zacznij od planu na dziś – zajmie ok. ${plan.minutes} min.`;

  const goal = goalPoints(levelTarget(progress, level), level);
  const max = LEVEL_POINTS[level];
  const missing = answersToEstimate(progress);
  const collecting = missing > 0;
  const range = collecting ? { low: 0, high: 0 } : currentRange(progress, level);
  const low = estimatePoints(range.low, level);
  const high = estimatePoints(range.high, level);
  const history = collecting ? [] : estimateHistory(progress, level);
  // zmiana pewnych punktów (jak wynik obok), a nie punktów procentowych
  const delta = history.length > DELTA_DAYS ? low - estimatePoints(history[history.length - 1 - DELTA_DAYS].value, level) : 0;
  const trend = history.slice(-TREND_DAYS).map((point) => point.value);

  return (
    <section className="hero-surface relative isolate overflow-hidden rounded-[2rem] p-6 text-white sm:p-8 lg:p-10">
      <div aria-hidden className="hero-light pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full" />

      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/50">{today}</p>
          <h1 className="mt-1 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl">
            {first ? `Cześć, ${first}!` : "Cześć!"}
          </h1>
          <p className="mt-1.5 max-w-md text-white/65">{line}</p>
        </div>
        <LevelSwitch progress={progress} tone="dark" className="w-full sm:w-64" />
      </div>

      <dl className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-[1.7fr_1fr_1fr]">
        <Link
          href="/raport"
          className="hero-tile group col-span-2 lg:col-span-1"
          aria-label={collecting ? "Szacowany wynik: zbieramy dane" : `Szacowany wynik: pewne ${low}, w zasięgu ${high} z ${max} punktów`}
        >
          <div className="flex items-start justify-between">
            <dt className="hero-label">Szacowany wynik</dt>
            <Icon name="arrow" className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-0.5" />
          </div>
          {/* której matury dotyczy wynik – przy obu maturach zmienia się razem z przełącznikiem poziomu */}
          <p className="text-xs text-white/45">{LEVEL_LONG[level]}</p>
          {collecting ? (
            <dd className="mt-1">
              <p className="font-display text-2xl font-extrabold">Zbieramy dane</p>
              <p className="text-sm text-white/55">
                Jeszcze {missing} {plural(missing, "zadanie", "zadania", "zadań")} do pierwszego szacunku.
              </p>
              <div className="mt-4">
                <RangeMeter low={0} high={0} marks={[{ at: (goal / max) * 100, kind: "goal" }]} tone="hero" />
              </div>
            </dd>
          ) : (
            <dd className="mt-1">
              <p className="font-display text-4xl font-extrabold tracking-tight tabular-nums">
                <CountUp value={low} />
                {high > low && (
                  <>
                    <span className="mx-0.5 text-white/40">–</span>
                    <CountUp value={high} />
                  </>
                )}
                <span className="ml-1.5 text-base font-semibold text-white/50">/ {max} pkt</span>
              </p>
              <div className="mt-2">
                <RangeLegend low={low} high={high} tone="hero" />
              </div>
              {/* pasek: pewne punkty, to, co w zasięgu, i kreska celu */}
              <div className="mt-3.5">
                <RangeMeter low={range.low} high={range.high} marks={[{ at: (goal / max) * 100, kind: "goal" }]} tone="hero" />
              </div>
              <p className="mt-3 text-xs text-white/60">{goalReading(low, high, goal)}</p>
            </dd>
          )}
        </Link>

        <div className="hero-tile flex flex-col">
          <dt className="hero-label">Ostatnie {DELTA_DAYS} dni</dt>
          {collecting ? (
            <dd className="mt-1 flex flex-1 flex-col">
              <p className="font-display text-4xl font-extrabold tracking-tight text-white/40">–</p>
              <p className="mt-1 text-xs text-white/45">Trend pojawi się razem z pierwszym szacunkiem.</p>
            </dd>
          ) : (
            <dd className="mt-1 flex flex-1 flex-col">
              <p className={`font-display text-4xl font-extrabold tracking-tight tabular-nums ${delta > 0 ? "text-good" : ""}`}>
                {delta > 0 ? `+${delta}` : delta < 0 ? `−${Math.abs(delta)}` : "0"}
                <span className="ml-1.5 text-base font-semibold text-white/50">pkt</span>
              </p>
              <p className="mt-1 text-xs text-white/45">{delta === 0 ? "pewne punkty bez zmian" : "pewnych punktów"}</p>
              <Sparkline values={trend} accent={DELTA_DAYS + 1} className="mt-auto h-10 pt-2 text-white" />
            </dd>
          )}
        </div>

        <div className="hero-tile">
          <dt className="hero-label">Twój cel</dt>
          <dd className="mt-1 font-display text-4xl font-extrabold tracking-tight tabular-nums">
            {goal}
            <span className="ml-1 text-base font-semibold text-white/50">pkt</span>
          </dd>
          <Link href="/ustawienia#cel" className="mt-1 inline-flex min-h-6 items-center text-xs font-bold text-brand hover:underline">
            Zmień cel
          </Link>
        </div>
      </dl>
    </section>
  );
}
