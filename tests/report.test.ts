// Raport maturalny (src/lib/report.ts): punkty dział po dziale to ten sam szacunek co na ekranie głównym,
// rozpisany na działy; historia arkuszy – osobno dla poziomu.
import { describe, expect, it } from "vitest";
import { activeProgress, examAttempts } from "../e2e/fixtures";
import { topics } from "@/data/topics";
import { currentRange } from "@/lib/estimate";
import { LEVEL_POINTS } from "@/lib/exam-weights";
import { attemptSummary, formatPoints, topicPoints } from "@/lib/report";
import type { ExamAttempt } from "@/types/exam";
import type { Progress } from "@/types/progress";

const active = activeProgress() as unknown as Progress;
const fresh = { ...active, statsByDay: {}, topicStats: {}, tests: {}, stats: { ...active.stats, answered: 0, correct: 0 } } as Progress;

describe("punkty dział po dziale", () => {
  it("suma pewnych punktów działów = dolna granica szacunku, suma „w zasięgu” = górna", () => {
    for (const level of ["podstawowy", "rozszerzony"] as const) {
      const rows = topicPoints(active, level);
      const range = currentRange(active, level);
      const percent = (points: number) => Math.round((points / LEVEL_POINTS[level]) * 100);
      expect(percent(rows.reduce((sum, r) => sum + r.secured, 0))).toBe(range.low);
      expect(Math.abs(percent(rows.reduce((sum, r) => sum + r.reach, 0)) - range.high)).toBeLessThanOrEqual(1);
      expect(rows.reduce((sum, r) => sum + r.exam, 0)).toBeCloseTo(LEVEL_POINTS[level], 6);
    }
  });

  it("najpierw działy z największą liczbą punktów do zdobycia; w każdym pewne ≤ w zasięgu ≤ waga", () => {
    const rows = topicPoints(active, "podstawowy");
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].open).toBeGreaterThanOrEqual(rows[i].open);
    for (const row of rows) {
      expect(row.secured).toBeLessThanOrEqual(row.reach + 1e-9);
      expect(row.reach).toBeLessThanOrEqual(row.exam + 1e-9);
      expect(row.open).toBeCloseTo(row.exam - row.secured, 9);
    }
    // ćwiczony dział ma odpowiedzi i jakieś pewne punkty, nieruszony – zero
    const ciagi = rows.find((r) => r.topic.id === "ciagi")!;
    expect(ciagi.answered).toBe(15);
    expect(ciagi.secured).toBeGreaterThan(0);
    expect(rows.filter((r) => r.answered === 0).every((r) => r.secured === 0)).toBe(true);
  });

  it("nowy uczeń: wszystkie punkty do zdobycia, kolejność według wagi działu na maturze", () => {
    const rows = topicPoints(fresh, "podstawowy");
    expect(rows.every((r) => r.secured === 0 && r.answered === 0)).toBe(true);
    for (let i = 1; i < rows.length; i++) expect(rows[i - 1].exam).toBeGreaterThanOrEqual(rows[i].exam);
  });

  it("matura rozszerzona: działy rozszerzenia i podstawy; podstawowa – bez działów rozszerzenia", () => {
    expect(topicPoints(active, "rozszerzony").some((r) => r.topic.id.startsWith("rz-"))).toBe(true);
    expect(topicPoints(active, "podstawowy").every((r) => topics.includes(r.topic))).toBe(true);
  });

  it("punkty w opisie z jedną cyfrą po przecinku", () => {
    expect([4, 5.5, 1.234, 0].map(formatPoints)).toEqual(["4", "5,5", "1,2", "0"]);
  });
});

describe("arkusze", () => {
  it("tylko arkusze danego poziomu, od najnowszego; najlepszy wynik i średnia z ostatnich trzech", () => {
    const summary = attemptSummary(examAttempts() as ExamAttempt[], "podstawowy");
    expect(summary.recent.map((a) => a.percent)).toEqual([62, 48, 26]);
    expect(summary.recent[0].title).toBeTruthy();
    expect(summary.best).toBe(62);
    expect(summary.recentAverage).toBe(45);
    expect(attemptSummary(examAttempts() as ExamAttempt[], "rozszerzony")).toEqual({ recent: [], best: null, recentAverage: null });
  });

  it("próba arkusza, którego już nie ma w aplikacji, jest pomijana", () => {
    const gone = { ...(examAttempts()[0] as ExamAttempt), id: "x", examId: "nie-ma-takiego" };
    expect(attemptSummary([gone], "podstawowy").recent).toEqual([]);
  });
});
