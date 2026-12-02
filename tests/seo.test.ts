// Opisy stron dla wyszukiwarek: bez LaTeX-a, z nazwą działu i „Matura z matematyki”, w rozsądnej długości.
import { describe, expect, it } from "vitest";
import { allTopics } from "@/data/topics";
import { lessonDescription, plainText } from "@/lib/seo";

describe("opisy stron", () => {
  it("tekst bez LaTeX-a", () => {
    expect(plainText("Wzór $\\frac{a}{b}$, $\\sqrt{2}$ i $\\text{pole}$ **ważne**")).toBe("Wzór a/b, √2 i pole ważne");
    expect(plainText("$x \\le 3$, $\\alpha$")).toBe("x ≤ 3, α");
  });

  it.each(allTopics.filter((t) => t.content).map((t) => [t.id, t] as const))("%s – opis lekcji", (_, topic) => {
    const d = lessonDescription(topic);
    expect(d).toContain(topic.title);
    expect(d).toContain("Matura z matematyki");
    expect(d).not.toMatch(/[$\\{}]/);
    expect(d.length).toBeLessThanOrEqual(230);
  });
});
