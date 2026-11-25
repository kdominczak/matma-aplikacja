import { practiceTasks, topicsOfLevel, type PracticeTask } from "@/data/topics";
import { foldText } from "@/lib/search";
import { onCkeLoaded } from "@/data/cke/store";
import type { Level, Topic } from "@/types/topic";

export interface TaskHit {
  task: PracticeTask;
  topic: Topic;
  /** Treść zadania (z LaTeX-em – do wyświetlenia). */
  prompt: string;
  /** Etykieta źródła, np. „Matura CKE · maj 2024”. */
  label?: string;
}

/** Treść do wyszukiwania: bez poleceń LaTeX-a i znaków składni, ze złożonymi polskimi literami. */
export function plainTaskText(text: string): string {
  return foldText(
    text
      .replace(/\\(?:text|mathrm|operatorname)\{([^}]*)\}/g, " $1 ")
      .replace(/\\[a-zA-Z]+/g, " ")
      .replace(/[${}^_\\*]/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

const indexes = new Map<Level, { hit: TaskHit; text: string }[]>();
onCkeLoaded(() => indexes.clear());

function index(level: Level) {
  const cached = indexes.get(level);
  if (cached) return cached;
  const seen = new Set<string>();
  const list: { hit: TaskHit; text: string }[] = [];
  for (const topic of topicsOfLevel(level)) {
    for (const task of practiceTasks(topic)) {
      if (seen.has(task.id)) continue;
      seen.add(task.id);
      const prompt = task.kind === "closed" ? task.question.prompt : task.task.prompt;
      const label = task.kind === "closed" ? task.question.label : task.task.label;
      list.push({ hit: { task, topic, prompt, label }, text: plainTaskText(`${prompt} ${label ?? ""}`) });
    }
  }
  indexes.set(level, list);
  return list;
}

/** Krótsze zapytania dają setki trafień – szukamy w treści od 3 znaków. */
export const MIN_TASK_QUERY = 3;

/** Zadania z działów poziomu, których treść (albo źródło, np. „maj 2019”) zawiera wszystkie słowa zapytania. */
export function searchTasks(query: string, level: Level, limit = 20): { hits: TaskHit[]; total: number } {
  // odmiana: końcówka samogłoskowa dłuższego słowa odpada („kąpielisko” znajdzie „kąpieliska”, „trójkąta” – „trójkąt”)
  const words = foldText(query)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length > 4 ? word.replace(/[aeiouy]+$/, "") : word));
  if (words.join("").length < MIN_TASK_QUERY) return { hits: [], total: 0 };
  const found = index(level).filter((entry) => words.every((word) => entry.text.includes(word)));
  return { hits: found.slice(0, limit).map((entry) => entry.hit), total: found.length };
}
