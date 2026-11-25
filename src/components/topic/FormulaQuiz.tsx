"use client";

import { useState } from "react";
import Formula from "@/components/ui/Formula";
import Icon from "@/components/ui/Icon";
import { buildFormulaQuiz, type FormulaQuizItem } from "@/lib/formula-quiz";
import { hapticError, hapticSuccess, hapticTap } from "@/lib/haptics";
import type { Topic } from "@/types/topic";

/**
 * Szybki quiz z karty wzorów: nazwa wzoru i cztery zapisy – który jest poprawny? Runda 10 pytań, bez zapisu
 * w postępie (to rozgrzewka przed zadaniami, nie miara opanowania działu). Pomyłki pokazują dobry zapis od razu.
 */
export default function FormulaQuiz({ topics, onClose }: { topics: Topic[]; onClose: () => void }) {
  // losowanie dopiero po stuknięciu „Quiz” (komponent montuje się w przeglądarce) – nie przy renderze serwera
  const [items, setItems] = useState<FormulaQuizItem[]>(() => buildFormulaQuiz(topics, Math.random));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<FormulaQuizItem[]>([]);
  const done = index >= items.length;
  const item = items[index];

  function choose(i: number) {
    if (chosen !== null) return;
    setChosen(i);
    if (i === item.correct) {
      hapticSuccess();
      setScore((s) => s + 1);
    } else {
      hapticError();
      setMissed((m) => [...m, item]);
    }
  }

  function next() {
    hapticTap();
    setChosen(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    hapticTap();
    setItems(buildFormulaQuiz(topics, Math.random));
    setIndex(0);
    setChosen(null);
    setScore(0);
    setMissed([]);
  }

  return (
    <section className="card flex flex-col gap-4 p-5" aria-label="Quiz ze wzorów">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
          Quiz ze wzorów{done ? "" : ` · ${index + 1}/${items.length}`}
        </p>
        <button onClick={onClose} className="flex min-h-11 items-center gap-1 text-sm font-bold text-muted hover:text-ink">
          <Icon name="close" className="h-4 w-4" /> Zakończ
        </button>
      </div>

      {done ? (
        <div className="flex flex-col gap-4">
          <p className="font-display text-4xl font-extrabold text-ink tabular-nums">
            {score}/{items.length}
          </p>
          <p className="text-sm text-muted">
            {score === items.length ? "Komplet – te wzory masz w małym palcu." : "Wzory do przypomnienia – zerknij na nie jeszcze raz, zanim wrócisz do zadań:"}
          </p>
          {missed.length > 0 && (
            <ul className="flex flex-col gap-2">
              {missed.map((m) => (
                <li key={`${m.topic.id}/${m.label}`} className="rounded-2xl border border-line px-4 py-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">
                    {m.label} · {m.topic.title}
                  </p>
                  <Formula tex={m.options[m.correct]} className="mt-1 text-ink" />
                </li>
              ))}
            </ul>
          )}
          <button onClick={restart} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta btn-shine active:bg-cta-dark">
            <Icon name="refresh" className="h-4 w-4" /> Nowa runda
          </button>
        </div>
      ) : (
        <>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{item.topic.title}</p>
            <h2 className="mt-1 text-lg font-extrabold text-ink">Który zapis to: {item.label}?</h2>
          </div>
          <ul className="flex flex-col gap-2">
            {item.options.map((tex, i) => {
              const state = chosen === null ? "idle" : i === item.correct ? "good" : i === chosen ? "bad" : "dim";
              return (
                <li key={i}>
                  <button
                    onClick={() => choose(i)}
                    disabled={chosen !== null}
                    aria-label={`Odpowiedź ${String.fromCharCode(65 + i)}`}
                    className={`press flex min-h-12 w-full min-w-0 items-center overflow-x-auto rounded-2xl border px-4 py-3 text-left transition-colors ${
                      state === "good"
                        ? "animate-settle border-good bg-good-soft"
                        : state === "bad"
                          ? "animate-shake border-bad bg-bad-soft"
                          : state === "dim"
                            ? "border-line opacity-60"
                            : "border-line bg-card hover:border-brand/60"
                    }`}
                  >
                    <Formula tex={tex} className="text-ink" />
                  </button>
                </li>
              );
            })}
          </ul>
          {chosen !== null && (
            <button onClick={next} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta active:bg-cta-dark">
              {index + 1 < items.length ? "Dalej" : "Wynik"} <Icon name="arrow" className="h-4 w-4" />
            </button>
          )}
        </>
      )}
    </section>
  );
}
