// Szukanie w treści zadań („Zadania”): słowa bez polskich znaków, LaTeX nie przeszkadza, źródło CKE też się liczy.
import { describe, expect, it } from "vitest";
import { plainTaskText, searchTasks } from "@/lib/task-search";

describe("szukanie zadań", () => {
  it("treść bez LaTeX-a i polskich znaków", () => {
    expect(plainTaskText("Oblicz $\\sqrt{16}$ i $\\text{pole}$ trójkąta")).toBe("oblicz 16 i pole trojkata");
  });

  it("wszystkie słowa zapytania, w dowolnej kolejności, bez polskich znaków", () => {
    const { hits, total } = searchTasks("trapez pole", "podstawowy");
    expect(total).toBeGreaterThan(3);
    expect(hits.every((h) => /trapez/i.test(h.prompt) && /pol/i.test(h.prompt))).toBe(true);
  });

  it("źródło arkusza: „maj 2019” znajduje zadania z matury maj 2019", () => {
    const { hits } = searchTasks("maj 2019", "podstawowy", 50);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.task.id.startsWith("cke-2019-maj-"))).toBe(true);
  });

  it("odmiana: inna końcówka słowa nie przeszkadza", () => {
    expect(searchTasks("kąpielisko", "podstawowy").hits.map((h) => h.task.id)).toContain("cke-2022-grudzien-diagnostyczna-20");
  });

  it("krótkie zapytanie nic nie zwraca (za dużo trafień)", () => {
    expect(searchTasks("ab", "podstawowy").total).toBe(0);
  });

  it("rozszerzenie przeszukuje też działy rozszerzenia", () => {
    expect(searchTasks("pochodna", "rozszerzony").hits.some((h) => h.topic.id.startsWith("rz-"))).toBe(true);
  });
});
