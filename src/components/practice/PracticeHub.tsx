"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/AppShell";
import CategoryTile from "@/components/topic/CategoryTile";
import LearningPath from "@/components/topic/LearningPath";
import Icon from "@/components/ui/Icon";
import LevelSwitch, { useActiveLevel } from "@/components/progress/LevelSwitch";
import { extendedTopics, practiceTasks, topics } from "@/data/topics";
import { hapticTap } from "@/lib/haptics";
import { useProgress } from "@/lib/progress";
import { matchesQuery } from "@/lib/search";
import { searchTasks, type TaskHit } from "@/lib/task-search";
import MathText from "@/components/ui/MathText";
import { masteredCount, recommendedLevel, topicLevels } from "@/lib/task-levels";
import type { Progress } from "@/types/progress";
import type { Category, Topic } from "@/types/topic";

const CATEGORIES: (Category | "Wszystkie")[] = ["Wszystkie", "Liczby", "Algebra", "Funkcje", "Geometria", "Statystyka"];

type View = "zadania" | "lekcje";


/** Widok w adresie (?widok=lekcje) – skróty z ekranu głównego i Profilu otwierają od razu lekcje, „wstecz” wraca do nich. */
function useView(): [View, (view: View) => void] {
  const router = useRouter();
  const view: View = useSearchParams().get("widok") === "lekcje" ? "lekcje" : "zadania";
  return [view, (next) => router.replace(next === "lekcje" ? "/zadania/?widok=lekcje" : "/zadania/", { scroll: false })];
}

/**
 * Zakładka „Zadania”: wszystkie działy dostępne od razu. Dwa widoki: zadania z działów (zamknięte i otwarte)
 * oraz ścieżka lekcji z testami na trzech poziomach (ułożona według celu ucznia).
 */
export default function PracticeHub() {
  const progress = useProgress();
  const [view, setView] = useView();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Wszystkie");
  const [query, setQuery] = useState("");
  const { level } = useActiveLevel(progress);
  const needle = query.trim();
  // treść zadań: od 3 znaków (krótsze zapytania pasują do setek zadań)
  const taskResults = useMemo(() => (view === "zadania" ? searchTasks(needle, level) : { hits: [], total: 0 }), [needle, level, view]);
  // szukanie przeszukuje wszystkie kategorie – uczeń szuka działu po nazwie, nie po grupie
  const fits = (t: Topic) =>
    practiceTasks(t).length > 0 && (needle ? matchesQuery(`${t.title} ${t.category}`, needle) : category === "Wszystkie" || t.category === category);
  // rozszerzenie: najpierw działy rozszerzenia, pod nimi podstawa (arkusz rozszerzony sprawdza też wymagania podstawowe)
  const groups: { title: string | null; list: Topic[] }[] =
    level === "rozszerzony"
      ? [
          { title: "Rozszerzenie", list: extendedTopics.filter(fits) },
          { title: "Podstawa – też na arkuszu rozszerzonym", list: topics.filter(fits) },
        ]
      : [{ title: null, list: topics.filter(fits) }];

  return (
    <Page>
      <PageHeader
        title="Zadania"
        subtitle="Zadania i lekcje z każdego działu – z brudnopisem i kalkulatorem."
        action={
          <Link
            href="/wzory"
            className="press flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl border-2 border-ink/20 bg-card px-3.5 py-2 text-sm font-extrabold text-ink shadow-card transition-colors hover:border-ink/40"
          >
            <Icon name="book" className="h-4 w-4" />
            Wzory
          </Link>
        }
      />

      <LevelSwitch progress={progress} className="sm:max-w-sm" />

      <div role="tablist" aria-label="Widok" className="grid grid-cols-2 gap-1 rounded-2xl bg-subtle p-1">
        {(
          [
            ["zadania", "Zadania"],
            ["lekcje", "Lekcje i testy"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => {
              hapticTap();
              setView(id);
            }}
            className={`min-h-11 rounded-xl text-sm font-bold transition-colors ${view === id ? "bg-card text-ink shadow-card" : "text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "lekcje" ? (
        <LearningPath progress={progress} level={level} />
      ) : (
        <>
          <label className="relative block sm:max-w-sm">
            <span className="sr-only">Szukaj działu</span>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj działu lub zadania, np. trapez"
              enterKeyHint="search"
              className="min-h-11 w-full rounded-2xl border border-line bg-card py-2.5 pr-4 pl-10 text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
          </label>
          {!needle && (
            <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Kategorie">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={`min-h-11 shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                    category === c ? "border-brand bg-brand text-on-brand shadow-float" : "border-line bg-card text-muted hover:text-ink"
                  }`}
                >
                  {c}
                </button>
              ))}
            </nav>
          )}
          {needle && groups.every((g) => g.list.length === 0) && taskResults.total === 0 && (
            <p className="card p-5 text-center text-sm text-muted">
              Nie ma działu ani zadania „{query.trim()}”. Spróbuj innego słowa albo zajrzyj do{" "}
              <Link href="/wzory" className="font-bold text-brand">
                wzorów
              </Link>
              .
            </p>
          )}

          {groups
            .filter((g) => g.list.length > 0)
            .map((group) => (
              <section key={group.title ?? "all"} className="flex flex-col gap-3">
                {group.title && <h2 className="text-xs font-extrabold uppercase tracking-widest text-brand">{group.title}</h2>}
                <div className="stagger grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.list.map((topic) => (
                    <TopicTasksCard key={topic.id} topic={topic} progress={progress} />
                  ))}
                </div>
              </section>
            ))}

          {taskResults.total > 0 && <TaskResults hits={taskResults.hits} total={taskResults.total} progress={progress} />}
        </>
      )}
    </Page>
  );
}

/** Pierwszy akapit treści bez stałych poleceń CKE („Dokończ zdanie…”, „Oceń prawdziwość…”) – po nim uczeń poznaje zadanie. */
function promptLead(prompt: string): string {
  const paragraphs = prompt.split("\n\n");
  return paragraphs.find((p) => !/^(Dokończ zdani|Oceń prawdziwość|Uzupełnij (zdani|tabel))/.test(p)) ?? paragraphs[0];
}

/** Zadania pasujące do zapytania – prowadzą prosto do zadania w dziale (`?zadanie=`). */
function TaskResults({ hits, total, progress }: { hits: TaskHit[]; total: number; progress: Progress | null }) {
  return (
    <section className="flex flex-col gap-3" aria-label="Znalezione zadania">
      <h2 className="text-xs font-extrabold uppercase tracking-widest text-brand">
        Zadania z tym słowem: {total}
        {total > hits.length ? ` (pokazujemy ${hits.length} – doprecyzuj)` : ""}
      </h2>
      <ul className="stagger grid grid-cols-1 gap-3 md:grid-cols-2">
        {hits.map(({ task, topic, prompt, label }) => {
          const record = progress?.practice[task.id];
          const solved = record && record.points === record.maxPoints;
          return (
            <li key={task.id} className="min-w-0">
              <Link
                href={`/zadania/${topic.id}?zadanie=${encodeURIComponent(task.id)}`}
                onClick={() => hapticTap()}
                className="card flex h-full min-w-0 flex-col gap-2 overflow-hidden p-4 card-hover hover:border-brand/60 dark:hover:border-brand/40"
              >
                <p className="flex items-center gap-2 text-xs font-bold text-muted">
                  <span className="min-w-0 truncate">
                    {topic.title}
                    {label?.startsWith("Matura CKE") || label?.startsWith("CKE") ? ` · ${label.replace(/^(Matura )?CKE · /, "CKE · ")}` : ""}
                  </span>
                  {solved && <Icon name="checkCircle" className="h-4 w-4 shrink-0 text-good" />}
                </p>
                <div className="line-clamp-3 text-sm text-body">
                  <MathText text={promptLead(prompt)} />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Kolor kafelka poziomu: opanowany – sukces, zaczęty – akcent, nie zaczęty – neutralny. */
const LEVEL_PILL = { mastered: "bg-good text-on-good", progress: "bg-brand-soft text-brand", none: "bg-subtle text-muted" } as const;

function TopicTasksCard({ topic, progress }: { topic: Topic; progress: Progress | null }) {
  const tasks = practiceTasks(topic);
  const levels = topicLevels(topic, progress);
  const now = levels.find((l) => l.level === recommendedLevel(levels));
  const allMastered = levels.length > 0 && masteredCount(levels) === levels.length;
  const solved = tasks.filter((t) => {
    const record = progress?.practice[t.id];
    return record && record.points === record.maxPoints;
  }).length;

  return (
    <Link
      href={`/zadania/${topic.id}`}
      onClick={() => hapticTap()}
      className="card group flex flex-col gap-3 p-4 card-hover hover:border-brand/60 dark:hover:border-brand/40"
    >
      <div className="flex items-center gap-3">
        <CategoryTile topic={topic} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{topic.category}</p>
          <p className="leading-snug font-extrabold text-ink">{topic.title}</p>
        </div>
        <Icon name="chevron" className="h-5 w-5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
      </div>
      {/* poziomy 1–4: kolor mówi, co opanowane, a podpis – od którego poziomu zacząć */}
      <div className="flex items-center gap-1.5">
        {levels.map((l) => (
          <span
            key={l.level}
            title={`Poziom ${l.level} · ${l.title}: ${l.solved}/${l.total}`}
            className={`flex h-7 min-w-7 items-center justify-center rounded-lg text-xs font-extrabold ${LEVEL_PILL[l.state]} ${
              l.level === now?.level && !allMastered ? "ring-2 ring-brand ring-offset-1 ring-offset-card" : ""
            }`}
          >
            {l.state === "mastered" ? <Icon name="check" className="h-3.5 w-3.5" /> : l.level}
          </span>
        ))}
        <span className="ml-1 min-w-0 truncate text-xs font-semibold text-muted">
          {allMastered ? "Wszystkie poziomy opanowane" : now ? `Teraz: poziom ${now.level} · ${now.title}` : ""}
        </span>
      </div>
      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
          <div className="h-full rounded-full bg-good transition-all duration-500" style={{ width: `${(solved / tasks.length) * 100}%` }} />
        </div>
        <p className="mt-1 text-xs font-semibold text-muted">
          Rozwiązane: {solved}/{tasks.length}
        </p>
      </div>
    </Link>
  );
}
