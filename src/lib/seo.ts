import type { Topic } from "@/types/topic";

/** Tekst bez LaTeX-a do opisów stron: „Wzór $a^2 - b^2$” → „Wzór a^2 - b^2”, polecenia (\frac, \sqrt) – bez ukośnika. */
const SYMBOLS: Record<string, string> = {
  cdot: "·", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", pi: "π", alpha: "α", beta: "β", gamma: "γ",
  infty: "∞", Delta: "Δ", in: "∈", cup: "∪", circ: "°", sin: "sin", cos: "cos", tg: "tg", log: "log",
};

export function plainText(text: string): string {
  return text
    .replace(/\$+/g, "")
    .replace(/\\(?:text|mathrm|operatorname)\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2")
    .replace(/\\sqrt\{([^}]*)\}/g, "√$1")
    .replace(/\\(?:left|right|,|;|!)/g, "")
    .replace(/\\([a-zA-Z]+)/g, (_, name: string) => SYMBOLS[name] ?? "")
    .replace(/[{}]/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const levelName = (topic: Topic) => (topic.level === "rozszerzony" ? "poziom rozszerzony" : "poziom podstawowy");

/** Opis lekcji działu dla wyszukiwarek i podglądu linku (≤ ~160 znaków): co jest w środku, z tytułów kroków teorii. */
export function lessonDescription(topic: Topic): string {
  const steps = (topic.content?.theory ?? []).map((s) => plainText(s.title)).filter(Boolean);
  const tail = ` Wzory, pułapki CKE i zadania. Matura z matematyki, ${levelName(topic)}.`;
  // tyle kroków teorii, ile się zmieści – końcówka z „Matura z matematyki” zostaje zawsze (słowa, których szukają uczniowie)
  for (let n = Math.min(3, steps.length); n >= 0; n--) {
    const base = `${topic.title} – lekcja krok po kroku${n > 0 ? `: ${steps.slice(0, n).join(", ")}` : ""}.`;
    if (base.length + tail.length <= 200 || n === 0) return base + tail;
  }
  return tail.trim();
}

/** Opis strony zadań działu. */
export function tasksDescription(topic: Topic, count: number): string {
  return `${count} zadań z działu ${topic.title} – zamknięte i otwarte, z podpowiedziami, rozwiązaniem krok po kroku i zadaniami z arkuszy CKE. Matura z matematyki, ${levelName(topic)}.`;
}
