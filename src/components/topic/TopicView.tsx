"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import CategoryTile from "@/components/topic/CategoryTile";
import { TRAPS_LABEL } from "@/components/quiz/TrapCard";
import FormulaList from "@/components/topic/FormulaList";
import FunctionPlot from "@/components/ui/FunctionPlot";
import Icon from "@/components/ui/Icon";
import MathText from "@/components/ui/MathText";
import InlineCheck from "@/components/topic/InlineCheck";
import { useCkeReady } from "@/components/layout/CkeGate";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { DIFFICULTIES, getTopic, testQuestions } from "@/data/topics";
import { hapticTap } from "@/lib/haptics";
import { plural } from "@/lib/plural";
import { saveLessonCheck, useProgress } from "@/lib/progress";
import { topicTaskProgress } from "@/lib/topic-progress";
import { formatExamPoints, topicExamPoints } from "@/lib/exam-weights";
import type { Progress } from "@/types/progress";
import type { QuizQuestion } from "@/types/quiz";
import type { Topic } from "@/types/topic";

const TABS = [
  { id: "teoria", label: "Teoria" },
  { id: "wzory", label: "Wzory" },
  { id: "zadania", label: "Zadania" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** Pytania „Sprawdź, czy rozumiesz” na końcu teorii – zadania podstawowe działu. */
const END_CHECK_SIZE = 3;

// Zakładka trzymana w #hash. Dawne linki do testów (`#test`) otwierają „Zadania”.
function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function useTab(): [TabId, (tab: TabId) => void] {
  const raw = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const hash = raw === "test" ? "zadania" : raw;
  const tab = TABS.some((t) => t.id === hash) ? (hash as TabId) : "teoria";
  const setTab = (next: TabId) => {
    history.replaceState(null, "", `#${next}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return [tab, setTab];
}

export default function TopicView({ topicId }: { topicId: string }) {
  const topic = getTopic(topicId)!;
  const content = topic.content!;
  const [tab, setTab] = useTab();
  const progress = useProgress();

  return (
    <div className="mx-auto w-full max-w-6xl animate-fade-in px-4 sm:px-6 lg:px-10">
      <div className="flex items-center gap-2 pt-3 pb-2 lg:pt-8">
        <Link href="/" aria-label="Wróć do planu" className="-ml-2 flex min-h-11 items-center gap-1 rounded-full p-2 font-bold text-muted hover:bg-card hover:text-ink">
          <Icon name="back" className="h-5 w-5" />
          <span className="text-sm">Plan nauki</span>
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
          <TopicHero topic={topic} />
          <TaskSummary topic={topic} progress={progress} onOpen={() => setTab("zadania")} />
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="sticky top-[env(safe-area-inset-top)] z-20 -mx-4 bg-surface/90 px-4 pt-3 pb-3 backdrop-blur-lg sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            <div className="grid max-w-md grid-cols-3 rounded-2xl border border-line bg-card p-1 shadow-card" role="tablist">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`min-h-10 rounded-xl py-2 text-sm font-bold transition-colors ${
                    tab === t.id ? "bg-brand text-on-brand shadow-float" : "text-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div key={tab} className="flex max-w-3xl animate-fade-in flex-col gap-4">
            {tab === "teoria" && (
              <>
                {content.theory.map((section, i) => (
                  <article key={section.title} className="card p-5 lg:p-7">
                    <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Krok {i + 1}</p>
                    <h2 className="mt-1 text-xl font-extrabold text-ink">
                      <MathText text={section.title} />
                    </h2>
                    <div className="mt-3 flex flex-col gap-3 leading-relaxed text-body lg:text-[17px]">
                      {section.body.split("\n\n").map((paragraph, j) => (
                        <p key={j}>
                          <MathText text={paragraph} />
                        </p>
                      ))}
                    </div>
                    {section.plot && (
                      <div className="mt-5 rounded-2xl bg-subtle/60 p-3">
                        <FunctionPlot plot={section.plot} />
                      </div>
                    )}
                    {section.example && (
                      <div className="mt-5 rounded-2xl border border-brand/20 bg-brand-soft p-4">
                        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Przykład</p>
                        <p className="mt-1 font-semibold text-ink">
                          <MathText text={section.example.prompt} />
                        </p>
                        {/* kolejne kroki rozwiązania w osobnych linijkach („\n” w danych) */}
                        <div className="mt-2 flex flex-col gap-1.5 text-body">
                          {section.example.solution.split("\n").map((step, k) => (
                            <p key={k}>
                              <MathText text={step} />
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                    {section.check && (
                      <div className="mt-5">
                        <InlineCheck questions={[{ ...section.check, label: topic.title }]} title="Sprawdź ten krok" onComplete={(r) => void saveLessonCheck(r)} />
                      </div>
                    )}
                  </article>
                ))}
                <TopicTraps traps={content.traps} />
                <InlineCheck
                  questions={endCheck(topic)}
                  title="Sprawdź, czy rozumiesz"
                  onComplete={(r) => void saveLessonCheck(r)}
                />
                <NextStep label="Przejdź do wzorów" onClick={() => setTab("wzory")} />
              </>
            )}

            {tab === "wzory" && (
              <>
                <FormulaList formulas={content.formulas} columns />
                <NextStep label="Przejdź do zadań" onClick={() => setTab("zadania")} />
              </>
            )}

            {tab === "zadania" && <TopicTasks topic={topic} progress={progress} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function TopicHero({ topic }: { topic: Topic }) {
  const chips = [
    { icon: "clock" as const, text: `~${topic.studyHours} h nauki` },
    // zamiast „Priorytet S+” – to, co uczeń rozumie: ile punktów dział daje na maturze i jak często się pojawia
    { icon: "target" as const, text: `średnio ${formatExamPoints(topicExamPoints(topic, topic.level ?? "podstawowy"))} na maturze` },
    { icon: "calendar" as const, text: topic.examShare >= 100 ? "na każdej maturze" : `na ${topic.examShare}% matur` },
  ];
  return (
    <section className="relative overflow-hidden rounded-3xl bg-navy p-5 text-white shadow-card lg:p-6">
      <div aria-hidden className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative flex items-start gap-4 lg:flex-col">
        <CategoryTile topic={topic} />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-white/60">
            {topic.category}
          </p>
          <h1 className="text-xl leading-tight font-extrabold text-white lg:text-2xl">{topic.title}</h1>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <span key={chip.text} className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">
                <Icon name={chip.icon} className="h-3.5 w-3.5" />
                {chip.text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pytania na koniec teorii: pierwsze zadania podstawowe działu (bez serc, od razu z wyjaśnieniem). */
function endCheck(topic: Topic): QuizQuestion[] {
  return testQuestions(topic, "podstawowy").slice(0, END_CHECK_SIZE);
}

/** Postęp w zadaniach działu (panel boczny na komputerze; na telefonie – zakładka „Zadania”). */
function TaskSummary({ topic, progress, onOpen }: { topic: Topic; progress: Progress | null; onOpen: () => void }) {
  // liczba zadań obejmuje zadania CKE – do ich wczytania szkielet (lekcja nie czeka na arkusze, a HTML z serwera
  // i pierwszy render w przeglądarce muszą się zgadzać)
  const ready = useCkeReady();
  if (!ready) return <CardSkeleton className="hidden lg:flex" />;
  const { total, solved } = topicTaskProgress(topic, progress);
  return (
    <button onClick={onOpen} className="card hidden flex-col gap-3 p-5 text-left card-hover hover:border-brand/60 dark:hover:border-brand/40 lg:flex">
      <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Zadania z działu</p>
      <p className="text-2xl font-extrabold text-ink tabular-nums">
        {solved}/{total}
        <span className="ml-1 text-sm font-bold text-muted">rozwiązanych</span>
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-subtle">
        <div className="h-full rounded-full bg-good" style={{ width: `${total ? (solved / total) * 100 : 0}%` }} />
      </div>
    </button>
  );
}

/** Najczęstsze haczyki CKE w dziale – stylizowana sekcja na końcu teorii. */
function TopicTraps({ traps }: { traps: string[] }) {
  if (traps.length === 0) return null;
  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-dashed border-brand/40 bg-brand-soft/40 p-5 lg:p-7">
      <div aria-hidden className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-brand/20 blur-2xl" />
      <p className="relative flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-brand">
        <Icon name="alert" className="h-4 w-4" />
        {TRAPS_LABEL}
      </p>
      <h2 className="relative mt-1 text-xl font-extrabold text-ink">Tu CKE lubi zastawiać sidła</h2>
      <ul className="relative mt-3 flex flex-col gap-2.5">
        {traps.map((trap) => (
          <li key={trap} className="flex gap-2.5 rounded-2xl bg-card p-3 text-sm font-semibold text-ink shadow-card">
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span>
              <MathText text={trap} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NextStep({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-2 rounded-2xl bg-cta py-4 font-bold text-on-cta shadow-float btn-hover active:bg-cta-dark sm:max-w-xs"
    >
      {label} <Icon name="arrow" className="h-4 w-4" />
    </button>
  );
}

const LEVEL_STYLE = {
  // trudność to skala uporządkowana – jeden kolor od jasnego do pełnego, a nie trzy różne barwy
  podstawowy: { bar: "bg-brand/40", text: "Proste, na rozgrzewkę" },
  sredni: { bar: "bg-brand/70", text: "Typowe zadania maturalne" },
  zaawansowany: { bar: "bg-brand", text: "Trudniejsze – na wyższy wynik" },
} as const;

/**
 * Zakładka „Zadania”: wszystkie zadania działu (zamknięte i otwarte) w jednym miejscu – bez poziomów do odblokowania.
 * Trudność to tylko informacja; rozwiązywanie w trybie „Zadania” (brudnopis, kalkulator, wzory, punkty za otwarte).
 */
function TopicTasks({ topic, progress }: { topic: Topic; progress: Progress | null }) {
  const ready = useCkeReady();
  if (!ready) return <CardSkeleton />;
  return <TopicTasksReady topic={topic} progress={progress} />;
}

function TopicTasksReady({ topic, progress }: { topic: Topic; progress: Progress | null }) {
  const { total, solved, byDifficulty } = topicTaskProgress(topic, progress);
  return (
    <section className="flex flex-col gap-4">
      <div className="card flex flex-col gap-4 p-5 lg:p-6">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Zadania maturalne z działu</p>
          <p className="mt-1 text-2xl font-extrabold text-ink tabular-nums">
            {solved}/{total} <span className="text-base font-bold text-muted">{plural(solved, "rozwiązane", "rozwiązane", "rozwiązanych")}</span>
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {DIFFICULTIES.map((level) => {
            const stat = byDifficulty[level.id];
            if (stat.total === 0) return null;
            return (
              <li key={level.id}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-bold text-ink">
                    {level.label} <span className="font-semibold text-muted">· {LEVEL_STYLE[level.id].text}</span>
                  </span>
                  <span className="shrink-0 font-bold text-muted tabular-nums">
                    {stat.solved}/{stat.total}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-subtle">
                  <div className={`h-full rounded-full ${LEVEL_STYLE[level.id].bar}`} style={{ width: `${(stat.solved / stat.total) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <Link
          href={`/zadania/${topic.id}`}
          onClick={() => hapticTap()}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta shadow-float btn-hover active:bg-cta-dark"
        >
          {solved === 0 ? "Rozwiąż zadania" : "Rozwiązuj dalej"} <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </div>
      <p className="text-sm text-muted">
        Zadania z brudnopisem, kalkulatorem i wzorami. Otwarte sprawdzamy po wyniku – w arkuszu ocenisz też kroki rozwiązania.
      </p>
    </section>
  );
}
