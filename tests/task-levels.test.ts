// Poziomy w zakładce „Zadania” (src/lib/task-levels.ts): cztery stopnie w dziale, stan każdego poziomu
// i poziom, od którego warto zacząć.
import { describe, expect, it } from "vitest";
import { getTopic, practiceTasks, topics } from "@/data/topics";
import { recommendedLevel, taskLevel, topicLevels } from "@/lib/task-levels";
import { testKey } from "@/lib/stats";
import type { Progress } from "@/types/progress";

function emptyProgress(): Progress {
  return {
    activityByDay: {},
    tests: {},
    target: 30,
    stats: { answered: 0, correct: 0, perfectTests: 0, dailyChallenges: 0, nightSessions: 0, earlySessions: 0, mistakesBeaten: 0, reviewsMastered: 0 },
    achievements: {},
    mistakes: {},
    topicStats: {},
    practice: {},
    reviews: {},
    planDays: {},
    statsByDay: {},
  };
}

const topic = getTopic("ciagi")!;

describe("poziom zadania", () => {
  it("zadania z arkuszy CKE – poziom 4, autorskie według trudności", () => {
    expect(taskLevel({ id: "cke-2024-maj-15", difficulty: "sredni" })).toBe(4);
    expect(taskLevel({ id: "x", difficulty: "podstawowy" })).toBe(1);
    expect(taskLevel({ id: "x", difficulty: "sredni" })).toBe(2);
    expect(taskLevel({ id: "x", difficulty: "zaawansowany" })).toBe(3);
  });

  it("każde zadanie działu ma dokładnie jeden poziom, a liczby się sumują", () => {
    for (const t of topics) {
      const levels = topicLevels(t, null);
      expect(levels.reduce((s, l) => s + l.total, 0), t.id).toBe(practiceTasks(t).length);
      expect(levels.every((l) => l.total > 0)).toBe(true);
    }
  });

  it("dział z zadaniami CKE ma poziom 4 (Maturalny)", () => {
    expect(topicLevels(topic, null).map((l) => l.level)).toContain(4);
  });
});

describe("stan poziomów i zalecany poziom", () => {
  it("bez postępu: nic nie zaczęte, zacznij od poziomu 1", () => {
    const levels = topicLevels(topic, emptyProgress());
    expect(levels.every((l) => l.state === "none")).toBe(true);
    expect(recommendedLevel(levels)).toBe(1);
  });

  it("opanowany poziom 1 (≥ 5 odpowiedzi i ≥ 75%) – zalecany poziom 2", () => {
    const p = emptyProgress();
    p.topicStats[testKey(topic.id, "podstawowy")] = { answered: 12, correct: 12 } as Progress["topicStats"][string];
    const levels = topicLevels(topic, p);
    expect(levels.find((l) => l.level === 1)?.state).toBe("mastered");
    expect(recommendedLevel(levels)).toBe(2);
  });

  it("wszystkie zadania poziomu rozwiązane – poziom opanowany nawet przy niewielu odpowiedziach", () => {
    const p = emptyProgress();
    for (const task of practiceTasks(topic).filter((t) => taskLevel(t) === 1)) {
      p.practice[task.id] = { points: task.points, maxPoints: task.points } as Progress["practice"][string];
    }
    expect(topicLevels(topic, p).find((l) => l.level === 1)?.state).toBe("mastered");
  });

  it("poziom 4: co najmniej 75% zadań CKE rozwiązanych – opanowany; jedno podejście – w toku", () => {
    const cke = practiceTasks(topic).filter((t) => taskLevel(t) === 4);
    const p = emptyProgress();
    p.practice[cke[0].id] = { points: 0, maxPoints: cke[0].points } as Progress["practice"][string];
    expect(topicLevels(topic, p).find((l) => l.level === 4)?.state).toBe("progress");
    for (const task of cke.slice(0, Math.ceil(cke.length * 0.75))) p.practice[task.id] = { points: task.points, maxPoints: task.points } as Progress["practice"][string];
    expect(topicLevels(topic, p).find((l) => l.level === 4)?.state).toBe("mastered");
  });
});
