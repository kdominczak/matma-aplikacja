// Wynik arkusza w działach: każdy punkt arkusza trafia do jakiegoś działu, kolejność – od największej straty.
import { describe, expect, it } from "vitest";
import { allExams, examMaxPoints } from "@/data/exams";
import { topicBreakdown } from "@/lib/exam-topics";
import type { ExamSheet, ExamTaskResult } from "@/types/exam";

const results = (exam: ExamSheet, got: (i: number) => number): ExamTaskResult[] =>
  exam.tasks.map((task, i) => ({ taskId: task.id, number: i + 1, kind: task.kind, status: "wrong", points: got(i), maxPoints: task.points }));

describe("wynik arkusza w działach", () => {
  it.each(allExams().filter((e) => e.kind !== "losowy").map((e) => [e.id, e] as const))("%s – punkty wszystkich zadań są przypisane do działów", (_, exam) => {
    const rows = topicBreakdown(exam, results(exam, () => 0));
    expect(rows.reduce((sum, r) => sum + r.maxPoints, 0)).toBe(examMaxPoints(exam));
    expect(rows.reduce((sum, r) => sum + r.tasks, 0)).toBe(exam.tasks.length);
  });

  it("najpierw dział z największą stratą punktów", () => {
    const exam = allExams().find((e) => e.id === "cke-2024-grudzien-diagnostyczna")!;
    // komplet wszędzie poza zadaniem 30 (optymalizacja, 4 pkt)
    const rows = topicBreakdown(exam, results(exam, (i) => (exam.numbers![i] === "30" ? 0 : exam.tasks[i].points)));
    expect(rows[0].topic.id).toBe("optymalizacja");
    expect(rows[0].maxPoints - rows[0].points).toBe(4);
    expect(rows.slice(1).every((r) => r.points === r.maxPoints)).toBe(true);
  });
});
