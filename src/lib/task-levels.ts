import { isCkeTask } from "@/data/cke/store";
import { practiceTasks, type PracticeTask } from "@/data/topics";
import { levelState, type LevelState } from "@/lib/topic-progress";
import type { Progress } from "@/types/progress";
import type { Difficulty, Topic } from "@/types/topic";

// Poziomy w zakładce „Zadania”: cztery stopnie w każdym dziale – od podstaw do zadań z prawdziwych matur.
// Bez kłódek (decyzja z 29.10.2026: wszystko otwarte), ale z jasną drogą: który poziom robić teraz i ile
// zostało do opanowania. Poziomy 1–3 to trudność zadań autorskich i ta sama miara opanowania co na ekranie
// „Opanowane działy” (levelState); poziom 4 – zadania z arkuszy CKE w tym dziale.

export type TaskLevel = 1 | 2 | 3 | 4;

export interface TaskLevelInfo {
  level: TaskLevel;
  title: string;
  description: string;
  /** Trudność zadań autorskich na tym poziomie (poziom 4 – zadania CKE, bez trudności). */
  difficulty: Difficulty | null;
}

export const TASK_LEVELS: TaskLevelInfo[] = [
  { level: 1, title: "Podstawy", description: "Najprostsze zadania – wzór i jeden krok.", difficulty: "podstawowy" },
  { level: 2, title: "Standard", description: "Typowe zadania maturalne.", difficulty: "sredni" },
  { level: 3, title: "Trudniejsze", description: "Kilka kroków, haczyki, zadania otwarte.", difficulty: "zaawansowany" },
  { level: 4, title: "Maturalny", description: "Zadania z prawdziwych arkuszy CKE.", difficulty: null },
];

/** Poziom zadania: zadania z arkuszy CKE – poziom 4, pozostałe według trudności. */
export function taskLevel(task: Pick<PracticeTask, "id" | "difficulty">): TaskLevel {
  if (isCkeTask(task)) return 4;
  return task.difficulty === "podstawowy" ? 1 : task.difficulty === "sredni" ? 2 : 3;
}

export interface LevelProgress extends TaskLevelInfo {
  total: number;
  /** Zadania rozwiązane w całości (wynik sprawdzony przez aplikację). */
  solved: number;
  state: LevelState;
}

/** Na poziomie 4 (zadania CKE) „opanowany” = co najmniej tyle rozwiązanych zadań. */
export const CKE_LEVEL_MASTERED = 0.75;

const isSolved = (progress: Progress | null, id: string) => {
  const record = progress?.practice[id];
  return Boolean(record && record.points === record.maxPoints);
};

/** Poziomy działu z liczbą zadań i stanem; poziomy bez zadań pomijamy. */
export function topicLevels(topic: Topic, progress: Progress | null): LevelProgress[] {
  const tasks = practiceTasks(topic);
  return TASK_LEVELS.map((info) => {
    const list = tasks.filter((task) => taskLevel(task) === info.level);
    const solved = list.filter((task) => isSolved(progress, task.id)).length;
    let state: LevelState;
    if (info.difficulty && progress) {
      state = levelState(progress, topic.id, info.difficulty);
      // wszystkie zadania poziomu rozwiązane – to też opanowanie, nawet przy małej liczbie odpowiedzi
      if (state !== "mastered" && list.length > 0 && solved === list.length) state = "mastered";
    } else {
      const touched = list.some((task) => progress?.practice[task.id]);
      state = list.length > 0 && solved / list.length >= CKE_LEVEL_MASTERED ? "mastered" : touched ? "progress" : "none";
    }
    return { ...info, total: list.length, solved, state };
  }).filter((level) => level.total > 0);
}

/** Poziom, od którego warto zacząć: pierwszy nieopanowany (gdy wszystkie opanowane – ostatni). */
export function recommendedLevel(levels: LevelProgress[]): TaskLevel {
  return (levels.find((l) => l.state !== "mastered") ?? levels[levels.length - 1])?.level ?? 1;
}

/** Ile poziomów działu jest opanowanych (do kafelka działu). */
export function masteredCount(levels: LevelProgress[]): number {
  return levels.filter((l) => l.state === "mastered").length;
}
