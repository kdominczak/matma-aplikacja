"use client";

import { useSearchParams } from "next/navigation";
import TaskSession from "@/components/practice/TaskSession";
import { formulaGroup, getTopic, practiceTasks } from "@/data/topics";
import { useProgress } from "@/lib/progress";
import { taskLevel, topicLevels } from "@/lib/task-levels";

/** Zadania z jednego działu (zakładka „Zadania”) – ułożone w cztery poziomy, od podstaw do zadań z matur CKE. */
export default function PracticeSession({ topicId }: { topicId: string }) {
  const topic = getTopic(topicId)!;
  const progress = useProgress();
  // `?zadanie=<id>` – karta „Kontynuuj” otwiera dokładnie to zadanie, na którym uczeń skończył
  const startId = useSearchParams().get("zadanie");
  // kolejność: poziomami, w obrębie poziomu jak w danych (zadania lekcji, warianty, potem CKE od najnowszych)
  const tasks = [...practiceTasks(topic)].sort((a, b) => taskLevel(a) - taskLevel(b));
  return (
    <TaskSession
      title={topic.title}
      exitHref="/zadania"
      exitLabel="Wróć do listy działów"
      tasks={tasks.map((task) => ({ task, topicId: topic.id }))}
      formulaGroups={[formulaGroup(topic)]}
      startId={startId}
      levels={topicLevels(topic, progress)}
    />
  );
}
