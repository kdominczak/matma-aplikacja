import { getExam } from "@/data/exams";
import { DIFFICULTIES, topicsOfLevel } from "@/data/topics";
import { estimateInput } from "@/lib/estimate";
import { topicExamPoints } from "@/lib/exam-weights";
import { expectedScore, pooledAccuracy, reachScore } from "@/lib/mastery";
import { testKey } from "@/lib/stats";
import type { ExamAttempt } from "@/types/exam";
import type { Progress } from "@/types/progress";
import type { Level, Topic } from "@/types/topic";

// Raport maturalny (/raport): gdzie są punkty ucznia – dział po dziale – i jak idą mu arkusze. Te same liczby co
// szacowany wynik (src/lib/estimate.ts): suma „pewnych” punktów działów to dolna granica szacunku, „w zasięgu” – górna.
// Jedna miara, rozpisana na działy – nie osobna prognoza.

export interface TopicPoints {
  topic: Topic;
  /** Średnio tyle punktów daje dział na maturze tego poziomu. */
  exam: number;
  /** Pewne punkty z działu (ostrożna skuteczność × waga). */
  secured: number;
  /** Punkty w zasięgu przy dotychczasowej skuteczności ucznia. */
  reach: number;
  /** Do zdobycia: punkty działu, których uczeń jeszcze nie ma w pewnych. */
  open: number;
  /** Odpowiedzi w dziale (wszystkie poziomy); 0 – dział jeszcze nieruszony. */
  answered: number;
}

/** Działy matury danego poziomu od tych, w których zostało najwięcej punktów do zdobycia. */
export function topicPoints(progress: Progress, level: Level): TopicPoints[] {
  const input = estimateInput(progress);
  const topics = topicsOfLevel(level).filter((topic) => topicExamPoints(topic, level) > 0);
  const pooled = pooledAccuracy(input, topicsOfLevel(level));
  return topics
    .map((topic) => {
      const exam = topicExamPoints(topic, level);
      const secured = exam * expectedScore(input, topic);
      const reach = Math.max(secured, exam * reachScore(input, topic, pooled));
      const answered = DIFFICULTIES.reduce((sum, { id }) => sum + (input.topicStats[testKey(topic.id, id)]?.answered ?? 0), 0);
      return { topic, exam, secured, reach, open: exam - secured, answered };
    })
    .sort((a, b) => b.open - a.open || b.exam - a.exam);
}

export interface AttemptSummary {
  /** Próby arkuszy tego poziomu, od najnowszej. */
  recent: (ExamAttempt & { title: string })[];
  best: number | null;
  /** Średnia z ostatnich (do 3) prób – lepiej niż jedna próba mówi, gdzie uczeń jest teraz. */
  recentAverage: number | null;
}

const RECENT_FOR_AVERAGE = 3;

/** Historia arkuszy na danym poziomie (arkusze bez danych – np. usunięte z aplikacji – pomijamy). */
export function attemptSummary(attempts: ExamAttempt[], level: Level): AttemptSummary {
  const recent = attempts
    .flatMap((attempt) => {
      const exam = getExam(attempt.examId);
      return exam && exam.level === level ? [{ ...attempt, title: exam.title }] : [];
    })
    .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  const last = recent.slice(0, RECENT_FOR_AVERAGE);
  return {
    recent,
    best: recent.length ? Math.max(...recent.map((a) => a.percent)) : null,
    recentAverage: last.length ? Math.round(last.reduce((sum, a) => sum + a.percent, 0) / last.length) : null,
  };
}

/** „1,5 pkt”, „4 pkt” – punkty z działu w opisie (z jedną cyfrą po przecinku). */
export function formatPoints(points: number): string {
  return points.toLocaleString("pl-PL", { maximumFractionDigits: 1, minimumFractionDigits: 0 });
}
