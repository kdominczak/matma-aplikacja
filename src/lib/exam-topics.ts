import { ckeTopicOf, onCkeLoaded } from "@/data/cke/store";
import { allTopics, getTopic, practiceTasks } from "@/data/topics";
import type { ExamSheet, ExamTaskResult } from "@/types/exam";
import type { Topic } from "@/types/topic";

/** Wynik arkusza w jednym dziale: punkty zdobyte i możliwe, zadania z tego działu. */
export interface TopicResult {
  topic: Topic;
  points: number;
  maxPoints: number;
  tasks: number;
}

let taskTopics: Map<string, string> | undefined;
onCkeLoaded(() => (taskTopics = undefined));

/** Dział zadania z puli aplikacji (lekcje, szablony, zadania CKE w „Zadaniach”) – budowane raz, przy pierwszym użyciu. */
function topicOfTask(taskId: string): string | undefined {
  if (!taskTopics) {
    taskTopics = new Map();
    for (const topic of allTopics) for (const task of practiceTasks(topic)) if (!taskTopics.has(task.id)) taskTopics.set(task.id, topic.id);
  }
  return taskTopics.get(taskId);
}

/**
 * Wynik arkusza w podziale na działy – od działu, w którym uczeń stracił najwięcej punktów. Arkusz CKE: dział z mapy
 * numerów (`ckeTopicOf`, obejmuje też dowody i „wybór”), arkusz z zadań aplikacji: dział, z którego pochodzi zadanie.
 * Zadania bez działu (nie powinny się zdarzać) są pomijane.
 */
export function topicBreakdown(exam: ExamSheet, results: ExamTaskResult[]): TopicResult[] {
  const byTopic = new Map<string, TopicResult>();
  results.forEach((result) => {
    const index = exam.tasks.findIndex((t) => t.id === result.taskId);
    const topicId = (exam.kind === "cke" && index >= 0 ? ckeTopicOf(exam, index) : undefined) ?? topicOfTask(result.taskId);
    const topic = topicId ? getTopic(topicId) : undefined;
    if (!topic) return;
    const row = byTopic.get(topic.id) ?? { topic, points: 0, maxPoints: 0, tasks: 0 };
    row.points += result.points;
    row.maxPoints += result.maxPoints;
    row.tasks += 1;
    byTopic.set(topic.id, row);
  });
  return [...byTopic.values()].sort((a, b) => b.maxPoints - b.points - (a.maxPoints - a.points) || b.maxPoints - a.maxPoints);
}
