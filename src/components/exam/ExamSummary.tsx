"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import FunctionPlot from "@/components/ui/FunctionPlot";
import Icon from "@/components/ui/Icon";
import MathText from "@/components/ui/MathText";
import CkeNotice from "@/components/legal/CkeNotice";
import CountUp from "@/components/ui/CountUp";
import { examSource } from "@/data/exams";
import { findQuestion, type PracticeTask } from "@/data/topics";
import { challengeOutcome } from "@/lib/challenge";
import { formatDuration, formatPicks, PASS_PERCENT, taskFigure, taskNumber, taskPrompt, useExamAttempts } from "@/lib/exam";
import { topicBreakdown } from "@/lib/exam-topics";
import { hapticTap } from "@/lib/haptics";
import { displayKey } from "@/lib/options";
import { addMistakes } from "@/lib/progress";
import type { ExamAttempt, ExamSheet, ExamTaskResult } from "@/types/exam";
import type { OptionKey } from "@/types/quiz";

// wyjaśnienie AI tylko na żądanie – nie obciąża ekranu wyniku
const ExplainSheet = dynamic(() => import("@/components/quiz/ExplainSheet"), { ssr: false });
// karta wyniku (rysowanie na canvasie, udostępnianie) też dopiero po stuknięciu
const ShareResultSheet = dynamic(() => import("@/components/exam/ShareResult"), { ssr: false });

type Filter = "all" | "wrong" | "skipped";

const STATUS = {
  correct: { icon: "checkCircle", label: "Dobrze", style: "bg-good-soft text-good" },
  partial: { icon: "check", label: "Częściowo", style: "bg-brand-soft text-brand" },
  wrong: { icon: "close", label: "Źle", style: "bg-bad-soft text-bad" },
  skipped: { icon: "more", label: "Bez odpowiedzi", style: "bg-subtle text-muted" },
} as const;

/**
 * Podsumowanie arkusza: wynik, czas, lista zadań z omówieniem i dodawanie błędów do Pudełka porażek.
 * `challenge` – wynik znajomego do pobicia (arkusz otwarty z linku-wyzwania); stąd też idzie karta wyniku do udostępnienia.
 */
export default function ExamSummary({ exam, attempt, challenge, onRetry }: { exam: ExamSheet; attempt: ExamAttempt; challenge?: number; onRetry: () => void }) {
  const history = useExamAttempts();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [explain, setExplain] = useState<{ task: PracticeTask & { kind: "closed" }; chosen: OptionKey } | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const duel = challenge === undefined ? null : challengeOutcome(attempt.percent, challenge);

  const passed = attempt.percent >= PASS_PERCENT;
  const count = (status: ExamTaskResult["status"]) => attempt.results.filter((r) => r.status === status).length;
  const previous = history?.filter((a) => a.examId === exam.id && a.id !== attempt.id) ?? [];
  const best = previous.reduce<ExamAttempt | null>((b, a) => (!b || a.percent > b.percent ? a : b), null);

  // do pudełka trafiają błędne zadania zamknięte z bazy aplikacji (pudełko przechowuje wybraną literę)
  const boxable = attempt.results.filter((r) => r.kind === "closed" && r.status === "wrong" && r.given && findQuestion(r.taskId));
  // „Błędne” to wszystko, co nie dało kompletu punktów (także punkty częściowe za kroki)
  const shown = attempt.results.filter((r) => filter === "all" || r.status === filter || (filter === "wrong" && r.status === "partial"));
  const taskById = new Map(exam.tasks.map((t) => [t.id, t]));

  return (
    <div className="min-h-dvh bg-surface pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex w-full max-w-3xl animate-fade-in flex-col gap-6 px-4 pt-6 sm:px-6">
        <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card lg:p-8">
          <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
          <p className="relative text-xs font-extrabold uppercase tracking-widest text-white/60">{exam.title} · wynik</p>
          <div className="relative mt-2 flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="font-display text-6xl font-extrabold tracking-tight text-white tabular-nums">
              <CountUp value={attempt.percent} suffix="%" />
            </p>
            <p className="pb-2 text-lg font-bold text-white/80">
              {attempt.points}/{attempt.maxPoints} pkt
            </p>
          </div>
          <p className={`relative mt-2 flex items-center gap-2 font-bold ${passed ? "text-good" : "text-bad"}`}>
            <Icon name={passed ? "checkCircle" : "alert"} className="h-5 w-5" />
            {passed ? `Zdane – próg to ${PASS_PERCENT}%` : `Do progu ${PASS_PERCENT}% brakuje ${Math.ceil((PASS_PERCENT / 100) * attempt.maxPoints) - attempt.points} pkt`}
          </p>
          <div className="relative mt-5 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${attempt.percent}%` }} />
            <div className="absolute inset-y-0 w-0.5 bg-white/60" style={{ left: `${PASS_PERCENT}%` }} aria-hidden />
          </div>
          <dl className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Czas", value: formatDuration(attempt.durationSec) },
              { label: "Dobrze", value: count("correct") },
              { label: count("partial") > 0 ? "Źle / częściowo" : "Źle", value: count("partial") > 0 ? `${count("wrong")} / ${count("partial")}` : count("wrong") },
              { label: "Pominięte", value: count("skipped") },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/10 px-3 py-2">
                <dt className="text-xs font-bold uppercase tracking-widest text-white/60">{item.label}</dt>
                <dd className="text-lg font-extrabold tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
          {best &&
            (attempt.percent > best.percent ? (
              // rzadka chwila – jedyne miejsce ze złotym rozbłyskiem (zwykłe odpowiedzi: szałwia i cegła)
              <p className="relative mt-4 inline-flex animate-gold-glow items-center gap-2 self-start rounded-full border border-brand/50 bg-brand/15 px-3 py-1.5 text-sm font-bold text-brand">
                <Icon name="trophy" className="h-4 w-4" />
                Nowy rekord · poprzednio {best.percent}%
              </p>
            ) : (
              <p className="relative mt-4 text-sm text-white/70">Twój najlepszy wynik w tym arkuszu: {best.percent}%.</p>
            ))}
          {duel && (
            <p className={`relative mt-4 flex items-start gap-2 text-sm font-bold ${duel.won ? "text-good" : "text-white/80"}`}>
              <Icon name="target" className="mt-0.5 h-4 w-4 shrink-0" />
              {duel.text}
            </p>
          )}
          <button
            onClick={() => {
              hapticTap();
              setSharing(true);
            }}
            className="press relative mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-brand/50 bg-brand/10 px-5 font-bold text-brand hover:bg-brand/15 sm:w-auto"
          >
            <Icon name="share" className="h-5 w-5" />
            Udostępnij wynik
          </button>
        </section>

        {boxable.length > 0 && (
          <section className="flex flex-col gap-3 rounded-3xl border border-bad/30 bg-bad-soft/60 p-5 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-extrabold text-ink">Błędy do powtórki: {boxable.length}</p>
              <p className="text-sm text-muted">
                {added === null
                  ? "Dodaj je do Pudełka porażek – wrócą w treningu, aż rozwiążesz je poprawnie."
                  : `Dodano ${added} ${added === 1 ? "zadanie" : "zadań"} do Pudełka porażek.`}
              </p>
            </div>
            {added === null ? (
              <button
                onClick={async () => {
                  hapticTap();
                  setAdded(await addMistakes(boxable.map((r) => ({ questionId: r.taskId, chosen: r.given as OptionKey }))));
                }}
                className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-bad px-4 font-bold text-on-bad active:opacity-90"
              >
                <Icon name="archive" className="h-4 w-4" /> Dodaj do Pudełka porażek
              </button>
            ) : (
              <Link href="/bledy" className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-4 font-bold text-ink">
                Otwórz pudełko <Icon name="arrow" className="h-4 w-4" />
              </Link>
            )}
          </section>
        )}

        <TopicResults exam={exam} results={attempt.results} />

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-ink">Omówienie zadań</h2>
            <div className="flex gap-1 rounded-xl bg-subtle p-0.5" role="radiogroup" aria-label="Pokaż zadania">
              {(
                [
                  ["all", "Wszystkie"],
                  ["wrong", `Błędne (${count("wrong") + count("partial")})`],
                  ["skipped", `Pominięte (${count("skipped")})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="radio"
                  aria-checked={filter === id}
                  onClick={() => setFilter(id)}
                  className={`min-h-10 rounded-lg px-3 text-xs font-bold transition-colors ${filter === id ? "bg-card text-ink shadow-card" : "text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 && <p className="rounded-3xl border border-dashed border-line p-6 text-center text-sm text-muted">Brak zadań w tej grupie.</p>}

          <ol className="flex flex-col gap-2">
            {shown.map((result) => {
              const task = taskById.get(result.taskId);
              if (!task) return null;
              const status = STATUS[result.status];
              const expanded = open === result.taskId;
              const prompt = taskPrompt(task);
              const figure = taskFigure(task);
              return (
                <li key={result.taskId} className="overflow-hidden rounded-2xl border border-line glass-card shadow-card">
                  <button
                    onClick={() => setOpen(expanded ? null : result.taskId)}
                    aria-expanded={expanded}
                    className="flex min-h-14 w-full items-center gap-3 p-3 text-left"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${status.style}`} aria-label={status.label}>
                      <Icon name={status.icon} className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-ink">
                        Zadanie {taskNumber(exam, result.number - 1)} <span className="font-semibold text-muted">· {result.kind === "open" ? "otwarte" : "zamknięte"}</span>
                      </span>
                      <span className="block truncate text-sm text-muted">
                        <MathText text={prompt} />
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-extrabold text-ink tabular-nums">
                      {result.points}/{result.maxPoints}
                    </span>
                    <Icon name="chevron" className={`h-4 w-4 shrink-0 text-faint transition-transform ${expanded ? "-rotate-90" : "rotate-90"}`} />
                  </button>

                  {expanded && (
                    <div className="flex animate-fade-in flex-col gap-3 border-t border-line p-4 text-sm">
                      <p className="leading-relaxed font-semibold text-ink">
                        <MathText text={prompt} />
                      </p>
                      {figure && (
                        <div className="rounded-2xl bg-subtle/60 p-3">
                          <FunctionPlot plot={figure} />
                        </div>
                      )}
                      {task.kind === "closed" ? (
                        <>
                          <p className="text-body">
                            Twoja odpowiedź: <strong className="text-ink">{result.given ? displayKey(task.question, result.given as OptionKey) : "–"}</strong> · Poprawna:{" "}
                            <strong className="text-good">{displayKey(task.question, task.question.correct)}</strong>{" "}
                            <MathText text={`(${task.question.options[task.question.correct]})`} />
                          </p>
                          <p className="leading-relaxed text-body">
                            <MathText text={task.question.explanation} />
                          </p>
                          {result.status === "wrong" && result.given && (
                            <button
                              onClick={() => setExplain({ task, chosen: result.given as OptionKey })}
                              className="flex min-h-11 w-fit items-center gap-1.5 rounded-xl bg-brand-soft px-3 font-bold text-brand"
                            >
                              <Icon name="sparkles" className="h-4 w-4" /> Wyjaśnij mi ten błąd
                            </button>
                          )}
                        </>
                      ) : task.kind === "choice" ? (
                        <>
                          <p className="text-body">
                            Twoja odpowiedź: <strong className="text-ink">{result.given ?? "–"}</strong> · Poprawna:{" "}
                            <strong className="text-good">{formatPicks(task.choice, task.choice.blanks.map((b) => b.answer))}</strong>
                          </p>
                          <p className="leading-relaxed text-body">
                            <MathText text={task.choice.explanation} />
                          </p>
                        </>
                      ) : (
                        <>
                          {task.task.answers.length > 0 && (
                            <p className="text-body">
                              Twój wynik: <strong className="text-ink">{result.given ?? "–"}</strong> · Poprawny:{" "}
                              <strong className="text-good">{task.task.answers[0].replace(";", "; ")}</strong>
                            </p>
                          )}
                          {result.assessment && (
                            <p className="text-body">
                              Punkty za kroki ({result.assessment.by === "ai" ? "ocena korepetytora AI" : "Twoja samoocena"}):{" "}
                              <strong className="text-ink">
                                {result.points}/{result.maxPoints} pkt
                              </strong>
                            </p>
                          )}
                          <div>
                            <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-muted">Schemat oceniania</p>
                            <ol className="flex flex-col gap-2">
                              {task.task.solution.map((step, i) => {
                                const awarded = result.assessment?.steps[i];
                                return (
                                  <li
                                    key={i}
                                    className={`flex gap-3 rounded-xl p-3 ${awarded ? "border border-good/30 bg-good-soft/60" : "bg-subtle/60"}`}
                                  >
                                    <span className="shrink-0 text-xs font-extrabold text-brand">
                                      {result.assessment ? `${awarded ?? 0}/${step.points}` : `+${step.points}`} pkt
                                    </span>
                                    <span className="min-w-0">
                                      <MathText text={step.step} className="text-body" />
                                      {result.assessment?.reasons?.[i] && (
                                        <span className="mt-1 block text-xs text-muted">AI: {result.assessment.reasons[i]}</span>
                                      )}
                                    </span>
                                  </li>
                                );
                              })}
                            </ol>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onRetry}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta shadow-float btn-hover active:bg-cta-dark"
          >
            <Icon name="refresh" className="h-4 w-4" /> Rozwiąż ponownie
          </button>
          <Link href="/arkusze" className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-card font-bold text-ink">
            Wróć do arkuszy
          </Link>
        </div>

        <div className="flex flex-col gap-1 text-center text-xs text-muted">
          <p>{examSource(exam)}.</p>
          <CkeNotice />
        </div>
      </div>

      {sharing && <ShareResultSheet exam={exam} attempt={attempt} onClose={() => setSharing(false)} />}
      {explain && <ExplainSheet question={explain.task.question} chosen={explain.chosen} onClose={() => setExplain(null)} />}
    </div>
  );
}

const TOPICS_SHOWN = 5;

/** Wynik w działach – od działu z największą stratą punktów, z przejściem do zadań z tego działu. */
function TopicResults({ exam, results }: { exam: ExamSheet; results: ExamTaskResult[] }) {
  const [all, setAll] = useState(false);
  const rows = useMemo(() => topicBreakdown(exam, results), [exam, results]);
  if (rows.length < 2) return null;
  const shown = all ? rows : rows.slice(0, TOPICS_SHOWN);

  return (
    <section className="card flex flex-col gap-3 p-5">
      <div>
        <h2 className="text-xl font-extrabold text-ink">Wynik w działach</h2>
        <p className="mt-1 text-sm text-muted">Najpierw działy z największą stratą punktów – tam powtórka da najwięcej.</p>
      </div>
      <ul className="stagger flex flex-col gap-3">
        {shown.map((row) => {
          const lost = row.maxPoints - row.points;
          const percent = row.maxPoints > 0 ? Math.round((row.points / row.maxPoints) * 100) : 0;
          return (
            <li key={row.topic.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-bold text-ink">
                    <MathText text={row.topic.title} />
                  </p>
                  <p className="shrink-0 text-xs font-bold text-muted tabular-nums">
                    {row.points}/{row.maxPoints} pkt
                  </p>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-subtle">
                  <div className={`bar-grow h-full rounded-full ${lost === 0 ? "bg-good" : "bg-brand"}`} style={{ width: `${percent}%` }} />
                </div>
              </div>
              {lost > 0 ? (
                <Link
                  href={`/zadania/${row.topic.id}`}
                  className="press flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-line bg-card px-3 text-sm font-bold text-ink hover:border-brand/60"
                  aria-label={`Poćwicz dział: ${row.topic.title}`}
                >
                  Poćwicz <Icon name="arrow" className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="flex min-h-11 shrink-0 items-center gap-1 px-3 text-sm font-bold text-good">
                  <Icon name="check" className="h-4 w-4" /> Komplet
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {rows.length > TOPICS_SHOWN && (
        <button onClick={() => setAll((v) => !v)} className="min-h-11 self-start text-sm font-bold text-brand">
          {all ? "Pokaż mniej" : `Pokaż wszystkie działy (${rows.length})`}
        </button>
      )}
    </section>
  );
}
