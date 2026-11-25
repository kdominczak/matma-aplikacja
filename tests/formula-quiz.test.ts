// Quiz ze wzorów: cztery różne opcje, jedna poprawna; pomyłki nie mogą być wzorem o pokrewnej nazwie.
import { describe, expect, it } from "vitest";
import katex from "katex";
import { formulaGroup, topicsOfLevel } from "@/data/topics";
import { buildFormulaQuiz } from "@/lib/formula-quiz";
import { seededRandom } from "@/lib/random";

describe("quiz ze wzorów", () => {
  it.each(["podstawowy", "rozszerzony"] as const)("%s: 30 rund – cztery różne opcje, poprawna na swoim miejscu", (level) => {
    const topics = topicsOfLevel(level);
    const texOf = new Map(topics.flatMap((t) => formulaGroup(t).formulas.map((f) => [`${t.id}/${f.label}`, f.tex] as const)));
    for (let round = 0; round < 30; round++) {
      const quiz = buildFormulaQuiz(topics, seededRandom(`${level}/${round}`));
      expect(quiz).toHaveLength(10);
      for (const item of quiz) {
        expect(item.options).toHaveLength(4);
        expect(new Set(item.options.map((t) => t.replace(/\s+/g, ""))).size).toBe(4);
        expect(item.options[item.correct]).toBe(texOf.get(`${item.topic.id}/${item.label}`));
      }
    }
  });

  it("wszystkie wzory w quizie renderuje KaTeX", () => {
    for (const topic of topicsOfLevel("rozszerzony"))
      for (const f of formulaGroup(topic).formulas) expect(() => katex.renderToString(f.tex, { throwOnError: true }), f.label).not.toThrow();
  });
});
