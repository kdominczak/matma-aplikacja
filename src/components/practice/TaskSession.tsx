"use client";

import { useState } from "react";
import Link from "next/link";
import ClosedAnswer, { type ClosedState } from "@/components/practice/ClosedAnswer";
import OpenAnswer, { type OpenState } from "@/components/practice/OpenAnswer";
import ExplainSheet from "@/components/quiz/ExplainSheet";
import type { ScratchTemplate } from "@/components/scratch/ScratchBoard";
import TaskScratch from "@/components/scratch/TaskScratch";
import FormulaList from "@/components/topic/FormulaList";
import BottomSheet from "@/components/ui/BottomSheet";
import FunctionPlot from "@/components/ui/FunctionPlot";
import TaskImage from "@/components/ui/TaskImage";
import Icon from "@/components/ui/Icon";
import MathText from "@/components/ui/MathText";
import { isCkeTask } from "@/data/cke/store";
import { getDifficulty, type PracticeTask } from "@/data/topics";
import { matchesAnswer } from "@/lib/calc";
import { hapticError, hapticSuccess } from "@/lib/haptics";
import { savePracticeTask, useProgress } from "@/lib/progress";
import { recommendedLevel, taskLevel, type LevelProgress, type TaskLevel } from "@/lib/task-levels";
import { useScratchNotes } from "@/lib/scratch-notes";
import type { PracticeRecord } from "@/types/progress";
import type { FormulaGroup } from "@/types/topic";

type Filter = "all" | "closed" | "open";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Wszystkie" },
  { id: "closed", label: "Zamknięte" },
  { id: "open", label: "Otwarte" },
];

/** Stan zadania na ekranie (odpowiedź w toku, podpowiedzi). */
interface TaskUi {
  closed: ClosedState;
  open: OpenState;
  hints: number;
}

const EMPTY_UI: TaskUi = { closed: { checked: false }, open: { input: "", steps: [], saved: false }, hints: 0 };

function status(record: PracticeRecord | undefined) {
  if (!record) return "new";
  if (record.points === record.maxPoints) return "solved";
  return record.points > 0 ? "partial" : "wrong";
}

const PILL: Record<ReturnType<typeof status>, string> = {
  new: "bg-subtle text-muted",
  solved: "bg-good text-on-good",
  partial: "bg-brand text-on-brand",
  wrong: "bg-bad text-on-bad",
};

export interface SessionTask {
  task: PracticeTask;
  /** Dział do statystyk (null – zadanie spoza działów aplikacji: sprawdzamy, ale nie zapisujemy). */
  topicId: string | null;
  /** Krótki dopisek nad treścią, np. dział i liczba błędów w arkuszu poprawek. */
  note?: string;
}

interface Props {
  title: string;
  exitHref: string;
  exitLabel: string;
  tasks: SessionTask[];
  formulaGroups: FormulaGroup[];
  /** Zadanie otwarte na starcie (np. z `?zadanie=`). */
  startId?: string | null;
  /**
   * Poziomy działu (zakładka „Zadania”): wybór poziomu nad listą zadań, postęp na każdym poziomie i wskazówka,
   * gdy poziom jest opanowany. Bez tego – jedna lista (arkusz poprawek).
   */
  levels?: LevelProgress[];
}

/**
 * Rozwiązywanie listy zadań – jak arkusz: nawigator zadań, treść z brudnopisem, odpowiedź zamknięta lub otwarta.
 * Zadania z działu (`PracticeSession`) i arkusz poprawek z błędów. Wynik zapisuje `savePracticeTask`
 * (poprawna odpowiedź usuwa zadanie z Pudełka porażek).
 */
export default function TaskSession({ title, exitHref, exitLabel, tasks: sessionTasks, formulaGroups: groups, startId = null, levels }: Props) {
  const allTasks = sessionTasks.map((t) => t.task);
  const progress = useProgress();

  const [filter, setFilter] = useState<Filter>("all");
  // poziom na starcie: poziom zadania z `?zadanie=`, inaczej pierwszy nieopanowany
  // (postęp wczytuje się po otwarciu ekranu – zalecany poziom liczymy na bieżąco, dopóki uczeń sam nie wybierze)
  const [chosen, setLevel] = useState<TaskLevel | null>(() => {
    const start = allTasks.find((t) => t.id === startId);
    return start && levels?.length ? taskLevel(start) : null;
  });
  const level: TaskLevel | null = levels?.length ? (chosen ?? recommendedLevel(levels)) : null;
  const levelTasks = level === null ? allTasks : allTasks.filter((t) => taskLevel(t) === level);
  const [currentId, setCurrentId] = useState(() => (allTasks.find((t) => t.id === startId) ?? levelTasks[0] ?? allTasks[0]).id);
  const [ui, setUi] = useState<Record<string, TaskUi>>({});
  const [template, setTemplate] = useState<ScratchTemplate>("grid");
  const [panel, setPanel] = useState<"formulas" | "explain" | null>(null);

  // filtr rodzaju w obrębie poziomu; poziom bez zadań danego rodzaju – cała lista poziomu
  const byKind = levelTasks.filter((t) => filter === "all" || t.kind === filter);
  const tasks = byKind.length > 0 ? byKind : levelTasks;
  const currentLevel = levels?.find((l) => l.level === level);
  const nextLevel = currentLevel ? levels?.find((l) => l.level > currentLevel.level) : undefined;
  const task = tasks.find((t) => t.id === currentId) ?? tasks[0];
  const [notes, setNotes] = useScratchNotes(task.id);
  const index = tasks.indexOf(task);
  const state = ui[task.id] ?? EMPTY_UI;
  const prompt = task.kind === "closed" ? task.question.prompt : task.task.prompt;
  const figure = task.kind === "closed" ? task.question.figure : task.task.figure;
  const hints = (task.kind === "closed" ? task.question.hints : task.task.hints) ?? [];
  const solvedCount = allTasks.filter((t) => status(progress?.practice[t.id]) === "solved").length;
  const next = index + 1 < tasks.length ? () => go(tasks[index + 1]) : null;

  function patch(change: Partial<TaskUi>) {
    setUi((all) => ({ ...all, [task.id]: { ...(all[task.id] ?? EMPTY_UI), ...change } }));
  }

  function go(target: PracticeTask) {
    setCurrentId(target.id);
    setPanel(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function pickLevel(next: TaskLevel) {
    setLevel(next);
    setFilter("all");
    const first = allTasks.find((t) => taskLevel(t) === next && status(progress?.practice[t.id]) !== "solved") ?? allTasks.find((t) => taskLevel(t) === next);
    if (first) go(first);
  }

  const entry = sessionTasks.find((t) => t.task.id === task.id)!;

  async function save(points: number, verified: boolean, chosen?: ClosedState["selected"]) {
    if (!entry.topicId) return;
    await savePracticeTask({
      taskId: task.id,
      topicId: entry.topicId,
      difficulty: task.difficulty,
      kind: task.kind,
      maxPoints: task.points,
      points,
      chosen,
      verified,
    });
  }

  async function checkClosed() {
    if (task.kind !== "closed" || !state.closed.selected) return;
    const correct = state.closed.selected === task.question.correct;
    if (correct) hapticSuccess();
    else hapticError();
    patch({ closed: { ...state.closed, checked: true } });
    await save(correct ? 1 : 0, true, state.closed.selected);
  }

  async function checkOpen() {
    if (task.kind !== "open") return;
    const correct = matchesAnswer(state.open.input, task.task.answers);
    if (correct) {
      hapticSuccess();
      const opened = { ...state.open, verdict: "correct" as const, saved: true };
      patch({ open: opened });
      await save(task.points, true);
    } else {
      hapticError();
      patch({ open: { ...state.open, verdict: "wrong", steps: [], saved: false } });
    }
  }

  async function revealOpen() {
    patch({ open: { ...state.open, verdict: "revealed", saved: true } });
    await save(0, false);
  }

  async function saveSelfAssessment(points: number) {
    patch({ open: { ...state.open, saved: true } });
    await save(points, false);
  }

  const difficultyLabel = getDifficulty(task.difficulty).label;
  const taskLevelInfo = levels?.find((l) => l.level === taskLevel(task));

  return (
    <div className="flex min-h-dvh animate-fade-in flex-col bg-surface pt-[env(safe-area-inset-top)]">
      <header className="sticky top-[env(safe-area-inset-top)] z-20 border-b border-line bg-surface/90 backdrop-blur-lg">
        <div className="mx-auto w-full max-w-6xl px-4 pt-3 pb-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <Link href={exitHref} aria-label={exitLabel} className="-ml-2.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-faint hover:text-ink">
              <Icon name="close" className="h-6 w-6" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-ink">{title}</p>
              <p className="text-xs font-semibold text-muted">
                Rozwiązane {solvedCount}/{allTasks.length}
              </p>
            </div>
            {groups.length > 0 && (
            <button
              onClick={() => setPanel("formulas")}
              className="press flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border-2 border-ink/20 bg-card px-3.5 py-2 text-sm font-extrabold text-ink shadow-card transition-colors hover:border-ink/40"
            >
              <Icon name="book" className="h-4 w-4" />
              Wzory
            </button>
            )}
          </div>

          {levels && levels.length > 1 && (
            <div role="radiogroup" aria-label="Poziom" className={`mt-3 grid gap-1.5 ${levels.length === 4 ? "grid-cols-4" : levels.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
              {levels.map((l) => {
                const active = l.level === level;
                return (
                  <button
                    key={l.level}
                    role="radio"
                    aria-checked={active}
                    onClick={() => pickLevel(l.level)}
                    className={`press flex min-h-14 flex-col items-start justify-between gap-1 rounded-xl border px-2.5 py-2 text-left transition-colors ${
                      active ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand/50"
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1 text-[0.65rem] font-extrabold uppercase tracking-wider text-muted">
                      Poziom {l.level}
                      {l.state === "mastered" && <Icon name="checkCircle" className="h-3.5 w-3.5 text-good" />}
                    </span>
                    <span className={`text-xs font-extrabold leading-tight ${active ? "text-ink" : "text-body"}`}>{l.title}</span>
                    <span className="h-1 w-full overflow-hidden rounded-full bg-subtle" aria-label={`Rozwiązane ${l.solved} z ${l.total}`}>
                      <span className={`block h-full rounded-full ${l.state === "mastered" ? "bg-good" : "bg-brand"}`} style={{ width: `${(l.solved / l.total) * 100}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentLevel && (
            <p className="mt-2 text-xs text-muted">
              {currentLevel.state === "mastered" && nextLevel ? (
                <>
                  <span className="font-bold text-good">Poziom {currentLevel.level} opanowany.</span>{" "}
                  <button onClick={() => pickLevel(nextLevel.level)} className="font-bold text-brand underline">
                    Przejdź do poziomu {nextLevel.level}: {nextLevel.title}
                  </button>
                </>
              ) : currentLevel.state === "mastered" ? (
                <span className="font-bold text-good">
                  {levels?.every((l) => l.state === "mastered")
                    ? "Wszystkie poziomy opanowane – świetna robota. Sprawdź się w arkuszu."
                    : `Poziom ${currentLevel.level} opanowany.`}
                </span>
              ) : (
                <>
                  {currentLevel.description} Rozwiązane {currentLevel.solved}/{currentLevel.total}.
                </>
              )}
            </p>
          )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex gap-1 rounded-xl bg-subtle p-0.5" role="radiogroup" aria-label="Rodzaj zadań">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  role="radio"
                  aria-checked={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-10 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${filter === f.id ? "bg-card text-ink shadow-card" : "text-muted"}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <nav className="-mx-1.5 flex gap-2 overflow-x-auto px-1.5 py-1.5 [scrollbar-width:none]" aria-label="Zadania">
              {tasks.map((t, i) => (
                <button
                  key={t.id}
                  onClick={() => go(t)}
                  aria-current={t.id === task.id ? "step" : undefined}
                  aria-label={`Zadanie ${i + 1} (${t.kind === "closed" ? "zamknięte" : "otwarte"})`}
                  className={`relative flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg px-2 text-xs font-extrabold transition-all ${
                    PILL[status(progress?.practice[t.id])]
                  } ${t.id === task.id ? "ring-2 ring-brand ring-offset-2 ring-offset-surface" : ""}`}
                >
                  {i + 1}
                  {/* kropka zamiast dopisku „O” – „1O” czytało się jak dziesięć */}
                  {t.kind === "open" && <span aria-hidden className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current" />}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main
        key={task.id}
        className={`mx-auto grid w-full max-w-6xl flex-1 animate-fade-in grid-cols-1 content-start gap-5 px-4 pt-5 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-10 lg:pt-8 lg:pb-10 ${
          // zamknięte: przyklejony pasek „Sprawdź/Następne” kończy ekran (brudnopis stoi nad nim); otwarte: miejsce na przycisk brudnopisu
          task.kind === "closed" ? "pb-0" : "pb-28"
        }`}
      >
        {/* telefon: kolumna rozpada się na elementy siatki – odpowiedź zaraz pod treścią, brudnopis na końcu */}
        <div className="flex flex-col gap-4 max-lg:contents">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wide">
            <span className="text-muted">Zadanie {index + 1}</span>
            <span
              className={`rounded-full px-2.5 py-1 ${
                task.kind === "closed" ? "bg-brand-soft text-brand" : "bg-subtle text-body"
              }`}
            >
              {task.kind === "closed" ? "Zamknięte" : "Otwarte"} · {task.points} pkt
            </span>
            {isCkeTask(task) ? (
              // zadanie z prawdziwego arkusza – źródło zamiast poziomu trudności (etykieta: „Matura CKE · maj 2024”)
              <span className="rounded-full bg-navy px-2.5 py-1 text-white">{(task.kind === "closed" ? task.question.label : task.task.label).replace("Matura CKE · ", "CKE · ")}</span>
            ) : (
              <span className="rounded-full bg-subtle px-2.5 py-1 text-muted">{taskLevelInfo ? `Poziom ${taskLevelInfo.level} · ${taskLevelInfo.title}` : difficultyLabel}</span>
            )}
            {entry.note && <span className="normal-case tracking-normal text-muted">{entry.note}</span>}
            {status(progress?.practice[task.id]) === "solved" && (
              <span className="flex items-center gap-1 text-good">
                <Icon name="checkCircle" className="h-3.5 w-3.5" /> Rozwiązane
              </span>
            )}
          </div>

          <section className="card p-5 lg:p-7">
            <p className="text-lg leading-relaxed font-semibold text-ink lg:text-xl">
              <MathText text={prompt} />
            </p>
            {figure && (
              <div className="mt-4 rounded-2xl bg-subtle/60 p-3">
                <FunctionPlot plot={figure} />
              </div>
            )}
            {task.kind === "open" && task.task.image && <TaskImage src={task.task.image} />}
            {hints.length > 0 && (
              <div className="mt-4">
                {state.hints < hints.length && (
                  <button
                    onClick={() => patch({ hints: state.hints + 1 })}
                    className="flex min-h-11 items-center gap-1.5 rounded-xl border border-brand/30 bg-brand-soft px-3 py-2 text-sm font-bold text-brand"
                  >
                    <Icon name="bulb" className="h-4 w-4" />
                    Podpowiedź {state.hints + 1}/{hints.length}
                  </button>
                )}
                {state.hints > 0 && (
                  <ol className="mt-3 flex flex-col gap-2">
                    {hints.slice(0, state.hints).map((hint, i) => (
                      <li key={i} className="flex gap-2.5 rounded-2xl bg-brand-soft p-3 text-sm text-body">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-extrabold text-on-brand">
                          {i + 1}
                        </span>
                        <MathText text={hint} />
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </section>

          <div className="flex flex-col gap-4 max-lg:order-2">
            <TaskScratch
              prompt={prompt}
              items={notes}
              onChange={setNotes}
              template={template}
              onTemplateChange={setTemplate}
              formulaGroups={groups}
              checkable
            />
          </div>
        </div>

        <div className="max-lg:order-1 lg:pt-9">
          {task.kind === "closed" ? (
            <ClosedAnswer
              question={task.question}
              state={state.closed}
              onChange={(closed) => patch({ closed })}
              onCheck={checkClosed}
              onExplain={() => setPanel("explain")}
              onNext={next}
            />
          ) : (
            <OpenAnswer
              task={task.task}
              state={state.open}
              onChange={(open) => patch({ open })}
              onCheck={checkOpen}
              onReveal={revealOpen}
              onSaveSelfAssessment={saveSelfAssessment}
              onNext={next}
            />
          )}
        </div>
      </main>

      {panel === "formulas" && (
        <BottomSheet title={groups.length === 1 ? `Wzory · ${groups[0].title}` : "Wzory"} onClose={() => setPanel(null)}>
          {groups.length === 1 ? (
            <FormulaList formulas={groups[0].formulas} columns />
          ) : (
            <div className="flex flex-col gap-5">
              {groups.map((group) => (
                <section key={group.title} className="flex flex-col gap-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">{group.title}</h3>
                  <FormulaList formulas={group.formulas} columns />
                </section>
              ))}
            </div>
          )}
        </BottomSheet>
      )}

      {panel === "explain" && task.kind === "closed" && state.closed.selected && (
        <ExplainSheet question={task.question} chosen={state.closed.selected} onClose={() => setPanel(null)} />
      )}
    </div>
  );
}
