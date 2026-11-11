"use client";

import { useState } from "react";
import Link from "next/link";
import { Page, PageHeader } from "@/components/layout/AppShell";
import { useNow } from "@/components/layout/Countdown";
import EstimateChart from "@/components/progress/EstimateChart";
import LevelSwitch, { useActiveLevel } from "@/components/progress/LevelSwitch";
import RangeMeter, { RangeLegend, type MeterMark } from "@/components/progress/RangeMeter";
import CountUp from "@/components/ui/CountUp";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { answersToEstimate, currentRange, estimatePoints, goalReading, passReading } from "@/lib/estimate";
import { PASS_PERCENT, useExamAttempts } from "@/lib/exam";
import { LEVEL_POINTS } from "@/lib/exam-weights";
import { goalPoints } from "@/lib/goal";
import { LEVEL_LONG, levelTarget } from "@/lib/level";
import { daysToMatura } from "@/lib/matura";
import { plural } from "@/lib/plural";
import { useProgress } from "@/lib/progress";
import { attemptSummary, formatPoints, topicPoints, type TopicPoints } from "@/lib/report";
import type { ExamAttempt } from "@/types/exam";
import type { Progress } from "@/types/progress";
import type { Level } from "@/types/topic";

/** Ile działów widać od razu – reszta po „Pokaż wszystkie” (najwięcej punktów do zdobycia jest u góry). */
const TOP_TOPICS = 8;
const RECENT_ATTEMPTS = 5;

/**
 * Raport maturalny: szacowany wynik (przedział) na tle progu i celu, gdzie są punkty – dział po dziale – wynik
 * w czasie i arkusze. Wszystko dla poziomu z przełącznika. Liczby te same co na ekranie głównym (src/lib/report.ts).
 */
export default function ReportView() {
  const progress = useProgress();
  const { level } = useActiveLevel(progress);
  const now = useNow();
  if (!progress || now === null) return <PageSkeleton cards={4} />;
  const today = new Date(now).toLocaleDateString("pl-PL", { day: "numeric", month: "long" });

  return (
    <Page width="reading">
      <PageHeader title="Raport maturalny" subtitle={`${LEVEL_LONG[level]} · stan na ${today}. Gdzie są Twoje punkty i co da ich najwięcej.`} />
      <LevelSwitch progress={progress} className="sm:max-w-sm" />
      <ScoreHero progress={progress} level={level} now={now} />
      <TopicPointsSection progress={progress} level={level} />
      <TrendSection progress={progress} level={level} />
      <AttemptsSection level={level} />
    </Page>
  );
}

function ScoreHero({ progress, level, now }: { progress: Progress; level: Level; now: number }) {
  const max = LEVEL_POINTS[level];
  const goal = goalPoints(levelTarget(progress, level), level);
  const missing = answersToEstimate(progress);
  const range = missing > 0 ? { low: 0, high: 0 } : currentRange(progress, level);
  const low = estimatePoints(range.low, level);
  const high = estimatePoints(range.high, level);
  const pass = level === "podstawowy" ? Math.ceil((PASS_PERCENT / 100) * max) : null;
  const marks: MeterMark[] = [...(pass !== null ? [{ at: PASS_PERCENT, kind: "pass" as const }] : []), { at: (goal / max) * 100, kind: "goal" as const }];
  const { answered, correct } = progress.stats;
  const days = daysToMatura(now, level);

  return (
    <section className="hero-surface relative isolate overflow-hidden rounded-[2rem] p-6 text-white sm:p-8" aria-label="Szacowany wynik">
      <div aria-hidden className="hero-light pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full" />
      <p className="hero-label relative">Szacowany wynik</p>
      {missing > 0 ? (
        <div className="relative mt-1">
          <p className="font-display text-3xl font-extrabold">Zbieramy dane</p>
          <p className="mt-1 text-sm text-white/60">
            Jeszcze {missing} {plural(missing, "zadanie", "zadania", "zadań")} do pierwszego szacunku. Poniżej widać, ile punktów daje każdy dział – od tych
            najważniejszych.
          </p>
        </div>
      ) : (
        <div className="relative mt-1">
          <p className="font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
            <CountUp value={low} />
            {high > low && (
              <>
                <span className="mx-1 text-white/35">–</span>
                <CountUp value={high} />
              </>
            )}
            <span className="ml-2 text-lg font-semibold text-white/50">/ {max} pkt</span>
          </p>
          <div className="mt-3">
            <RangeLegend low={low} high={high} tone="hero" />
          </div>
        </div>
      )}
      <div className="relative mt-4">
        <RangeMeter low={range.low} high={range.high} marks={marks} tone="hero" />
      </div>
      <p className="relative mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/55">
        {pass !== null && (
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-0.5 rounded-full bg-white/45" aria-hidden />
            próg zdania {pass} pkt
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-0.5 rounded-full bg-white" aria-hidden />
          Twój cel {goal} pkt
        </span>
      </p>
      {missing === 0 && (
        <p className="relative mt-4 text-sm font-semibold text-white/85">
          {pass !== null ? `${passReading(low, high, pass)} ` : ""}
          {goalReading(low, high, goal)}
        </p>
      )}

      <dl className="relative mt-6 grid grid-cols-3 gap-2">
        {[
          { label: "do matury", value: `${days}`, unit: plural(days, "dzień", "dni", "dni") },
          { label: "rozwiązane zadania", value: `${answered}`, unit: "" },
          { label: "skuteczność", value: answered > 0 ? `${Math.round((correct / answered) * 100)}` : "–", unit: answered > 0 ? "%" : "" },
        ].map((tile) => (
          <div key={tile.label} className="hero-tile p-3!">
            <dd className="font-display text-2xl font-extrabold">
              {tile.value}
              {tile.unit && <span className="ml-1 text-sm font-semibold text-white/50">{tile.unit}</span>}
            </dd>
            <dt className="mt-0.5 text-xs text-white/55">{tile.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Gdzie są punkty: działy od tych, w których zostało najwięcej do zdobycia, z najbliższym krokiem na górze. */
function TopicPointsSection({ progress, level }: { progress: Progress; level: Level }) {
  const [all, setAll] = useState(false);
  const rows = topicPoints(progress, level);
  const shown = all ? rows : rows.slice(0, TOP_TOPICS);
  const next = rows[0];

  return (
    <section className="flex flex-col gap-3" aria-labelledby="report-topics">
      <div>
        <h2 id="report-topics" className="text-xl font-extrabold text-ink">
          Gdzie są Twoje punkty
        </h2>
        <p className="text-sm text-muted">Działy od tych, w których zostało najwięcej punktów do zdobycia. Waga działu – średnio z prawdziwych matur.</p>
      </div>

      {next && (
        <Link
          href={`/zadania/${next.topic.id}/`}
          className="card card-hover press flex items-center gap-4 border-brand/40 p-5 hover:border-brand/60 dark:hover:border-brand/40"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-on-brand">
            <Icon name="target" className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-extrabold uppercase tracking-widest text-brand">Najwięcej zyskasz tutaj</span>
            <span className="block font-extrabold text-ink">{next.topic.title}</span>
            <span className="block text-sm text-muted">
              Do zdobycia ok. {formatPoints(next.open)} z {formatPoints(next.exam)} pkt
              {next.answered === 0 ? " – dział jeszcze nieruszony" : ""}
            </span>
          </span>
          <Icon name="arrow" className="h-5 w-5 shrink-0 text-brand" />
        </Link>
      )}

      <div className="card p-2 sm:p-3">
        <ul className="flex flex-col">
          {shown.map((row) => (
            <TopicRow key={row.topic.id} row={row} />
          ))}
        </ul>
        {rows.length > TOP_TOPICS && (
          <button onClick={() => setAll((v) => !v)} className="mt-1 min-h-11 w-full rounded-2xl text-sm font-bold text-brand hover:bg-subtle">
            {all ? "Pokaż mniej" : `Pokaż wszystkie działy (${rows.length})`}
          </button>
        )}
        {/* legenda pasków – kolor niesie znaczek, opis jest zwykłym tekstem */}
        <p className="flex flex-wrap gap-x-4 gap-y-1 px-3 pt-2 pb-1 text-xs font-semibold text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />
            pewne punkty
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand/35" aria-hidden />w zasięgu
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-subtle ring-1 ring-line" aria-hidden />
            do zdobycia
          </span>
        </p>
      </div>
    </section>
  );
}

/** Wiersz działu: nazwa, pasek (pewne · w zasięgu · do zdobycia) i liczby; na wąskim ekranie pasek pod nazwą. */
function TopicRow({ row }: { row: TopicPoints }) {
  const secured = (row.secured / row.exam) * 100;
  const reach = (row.reach / row.exam) * 100;
  return (
    <li>
      <Link
        href={`/zadania/${row.topic.id}/`}
        aria-label={`${row.topic.title}: pewne ${formatPoints(row.secured)} z ${formatPoints(row.exam)} pkt, w zasięgu ${formatPoints(row.reach)}`}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 rounded-2xl px-3 py-3 transition-colors hover:bg-subtle sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto]"
      >
        <span className="min-w-0">
          <span className="block truncate font-bold text-ink">{row.topic.title}</span>
          <span className="block text-xs text-muted">{row.answered === 0 ? "jeszcze nieruszony" : `${row.answered} ${plural(row.answered, "odpowiedź", "odpowiedzi", "odpowiedzi")}`}</span>
        </span>
        <span className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <RangeMeter low={secured} high={reach} />
        </span>
        <span className="text-right text-sm text-muted tabular-nums sm:col-start-3 sm:row-start-1">
          <strong className="font-extrabold text-ink">{formatPoints(row.secured)}</strong> z {formatPoints(row.exam)} pkt
        </span>
      </Link>
    </li>
  );
}

function TrendSection({ progress, level }: { progress: Progress; level: Level }) {
  if (answersToEstimate(progress) > 0) return null;
  return (
    <section className="flex flex-col gap-3" aria-labelledby="report-trend">
      <h2 id="report-trend" className="text-xl font-extrabold text-ink">
        Wynik w czasie
      </h2>
      <div className="card p-5 lg:p-6">
        <EstimateChart progress={progress} level={level} />
      </div>
    </section>
  );
}

function AttemptsSection({ level }: { level: Level }) {
  const attempts = useExamAttempts();
  const summary = attemptSummary(attempts ?? [], level);
  // próg 30% tylko na maturze podstawowej
  const withPass = level === "podstawowy";

  return (
    <section className="flex flex-col gap-3" aria-labelledby="report-attempts">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="report-attempts" className="text-xl font-extrabold text-ink">
          Arkusze
        </h2>
        <Link href="/arkusze" className="-my-2 flex min-h-11 shrink-0 items-center gap-1 text-sm font-bold text-brand">
          Wszystkie arkusze <Icon name="chevron" className="h-4 w-4" />
        </Link>
      </div>
      {summary.recent.length === 0 ? (
        <EmptyState icon="file" title="Jeszcze bez arkusza" action={{ label: "Rozwiąż arkusz", href: "/arkusze" }}>
          Arkusz na czas mówi o wyniku najwięcej – szacunek z zadań to dopiero przybliżenie.
        </EmptyState>
      ) : (
        <div className="card flex flex-col gap-4 p-5">
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "prób", value: String(summary.recent.length) },
              { label: "najlepszy", value: `${summary.best}%` },
              { label: "ostatnie 3 · średnio", value: `${summary.recentAverage}%` },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-subtle py-2.5">
                <dd className="font-display text-2xl font-extrabold text-ink">{item.value}</dd>
                <dt className="text-xs text-muted">{item.label}</dt>
              </div>
            ))}
          </dl>
          <ul className="flex flex-col gap-3">
            {summary.recent.slice(0, RECENT_ATTEMPTS).map((attempt) => (
              <AttemptRow key={attempt.id} attempt={attempt} pass={withPass} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function AttemptRow({ attempt, pass }: { attempt: ExamAttempt & { title: string }; pass: boolean }) {
  const date = new Date(attempt.finishedAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
      <span className="min-w-0">
        <span className="block truncate text-sm font-bold text-ink">{attempt.title}</span>
        <span className="block text-xs text-muted">
          {date} · {attempt.points}/{attempt.maxPoints} pkt
        </span>
      </span>
      <span className="text-right font-display text-lg font-extrabold text-ink tabular-nums">{attempt.percent}%</span>
      <span className="col-span-2">
        <RangeMeter low={attempt.percent} high={attempt.percent} marks={pass ? [{ at: PASS_PERCENT, kind: "pass" }] : []} />
      </span>
    </li>
  );
}
