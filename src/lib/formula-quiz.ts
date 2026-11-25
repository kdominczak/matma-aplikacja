import { formulaGroup } from "@/data/topics";
import { shuffled } from "@/lib/random";
import { foldText } from "@/lib/search";
import type { Formula, Topic } from "@/types/topic";

/** Pytanie quizu ze wzorów: nazwa wzoru i cztery zapisy do wyboru (jeden poprawny). */
export interface FormulaQuizItem {
  label: string;
  topic: Topic;
  options: string[];
  correct: number;
}

export const FORMULA_QUIZ_SIZE = 10;

/** Te same wzory zapisane inaczej (spacje) nie mogą być dwiema opcjami. */
const sameTex = (a: string, b: string) => a.replace(/\s+/g, "") === b.replace(/\s+/g, "");

/** Nazwa bez dopisku w nawiasie: „Suma ciągu arytmetycznego (z różnicą)” → „suma ciagu arytmetycznego”. */
const base = (label: string) => foldText(label.replace(/\s*\([^)]*\)/g, "")).trim();

/**
 * Pokrewne nazwy („Pole trójkąta” i „Pole trójkąta równobocznego”, wzór i jego wariant „(z różnicą)”) – taki wzór
 * mógłby też być dobrą odpowiedzią, więc nie nadaje się na błędną opcję.
 */
const related = (a: string, b: string) => base(a).startsWith(base(b)) || base(b).startsWith(base(a));

/**
 * Runda quizu: losowe wzory z działów poziomu, do każdego trzy błędne zapisy – najpierw z tego samego działu
 * (podobne wzory, np. pole i obwód koła – tu łatwo o pomyłkę), brakujące z innych działów.
 */
export function buildFormulaQuiz(topics: Topic[], random: () => number, size = FORMULA_QUIZ_SIZE): FormulaQuizItem[] {
  const all = topics.flatMap((topic) => formulaGroup(topic).formulas.map((formula) => ({ formula, topic })));
  const picked = shuffled(all, random).slice(0, size);
  return picked.map(({ formula, topic }) => {
    const distinct = (f: Formula) => !related(f.label, formula.label) && !sameTex(f.tex, formula.tex);
    const near = shuffled(formulaGroup(topic).formulas.filter(distinct), random);
    const far = shuffled(
      all.filter((x) => x.topic !== topic && distinct(x.formula)).map((x) => x.formula),
      random,
    );
    const wrong: string[] = [];
    for (const f of [...near, ...far]) {
      if (wrong.length === 3) break;
      if (!wrong.some((t) => sameTex(t, f.tex))) wrong.push(f.tex);
    }
    const options = shuffled([formula.tex, ...wrong], random);
    return { label: formula.label, topic, options, correct: options.indexOf(formula.tex) };
  });
}
