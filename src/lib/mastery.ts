import { DIFFICULTIES } from "@/data/topics";
import { testKey } from "@/lib/stats";
import type { Progress } from "@/types/progress";
import type { Difficulty, Topic } from "@/types/topic";

// Jak dobrze uczeń zna dział – wspólne źródło dla planu na dziś (co ćwiczyć) i szacowanego wyniku (ile punktów).
// Dowody: skuteczność odpowiedzi w dziale na każdym poziomie (testy, „Zadania”, arkusze, plan, wyzwanie)
// i zaliczone testy działów.

/** Udział poziomów w dziale (na maturze podstawowej dominują zadania łatwe i średnie). */
export const LEVEL_WEIGHT: Record<Difficulty, number> = { podstawowy: 0.45, sredni: 0.35, zaawansowany: 0.2 };
/** Skuteczność, od której poziom uznajemy za opanowany (i po ilu odpowiedziach w ogóle oceniamy). */
export const LEVEL_MASTERED = 0.75;
export const MIN_ANSWERS = 5;
/**
 * Ostrożność szacunku: skuteczność liczymy tak, jakby uczeń miał jeszcze tyle błędnych odpowiedzi.
 * 5/5 → 71%, 10/10 → 83%, 30/30 → 94% – pewność rośnie z liczbą rozwiązanych zadań.
 */
export const EVIDENCE = 2;
/** Zaliczony test działu bez odpowiedzi w statystykach (stare zapisy) – liczymy wynik testu z takim zapasem. */
const TEST_CONFIDENCE = 0.8;

export type MasteryInput = Pick<Progress, "tests" | "topicStats">;

export function levelStat(input: MasteryInput, topicId: string, difficulty: Difficulty) {
  const stat = input.topicStats[testKey(topicId, difficulty)];
  return { answered: stat?.answered ?? 0, correct: stat?.correct ?? 0, lastAnswered: stat?.lastAnswered };
}

/** Skuteczność z „wygładzeniem” – 1 dobra odpowiedź na 1 to jeszcze nie 100% pewności. */
export function smoothedAccuracy(answered: number, correct: number): number {
  return (correct + 1) / (answered + 2);
}

/** Opanowanie działu 0–1 (plan na dziś): zaliczone testy albo skuteczność, ważone poziomami. */
export function topicMastery(input: MasteryInput, topic: Topic): number {
  let mastery = 0;
  for (const { id } of DIFFICULTIES) {
    const passed = input.tests[testKey(topic.id, id)];
    const { answered, correct } = levelStat(input, topic.id, id);
    const fromStats = answered === 0 ? 0 : smoothedAccuracy(answered, correct) * Math.min(1, answered / MIN_ANSWERS);
    const level = Math.max(passed && !passed.fromPlacement ? 1 : passed ? 0.6 : 0, fromStats);
    mastery += LEVEL_WEIGHT[id] * Math.min(1, level / LEVEL_MASTERED);
  }
  return Math.min(1, mastery);
}

// ── „W zasięgu”: górna granica szacowanego wyniku ──
// Ostrożny szacunek (`expectedScore`) liczy tylko to, co uczeń pokazał w aplikacji: dział niećwiczony daje 0.
// To dolna granica, nie prognoza – uczeń z 70% skuteczności w ośmiu działach nie zdobędzie zera w pozostałych.
// Górna granica odpowiada na pytanie „ile jest w zasięgu przy mojej obecnej skuteczności”.

/** Przedział ufności 80% (10.–90. percentyl rozkładu normalnego). */
const REACH_Z = 1.2816;
/**
 * Poziom trudności, na którym uczeń nie ma jeszcze odpowiedzi w żadnym dziale: zakładamy ¾ skuteczności z poziomu
 * o stopień łatwiejszego (trudniejsze zadania idą gorzej). To założenie, nie pomiar – znika z pierwszymi odpowiedziami.
 */
const HARDER_STEP = 0.75;

/**
 * Górna granica przedziału ufności Wilsona dla skuteczności `correct/answered`. Przy kilku odpowiedziach szeroka
 * (4/5 → 0,94), z liczbą zadań zbiega do zwykłej skuteczności (40/50 → 0,86) – tak jak pewność.
 */
export function wilsonUpper(answered: number, correct: number, z = REACH_Z): number {
  if (answered <= 0) return 0;
  const p = correct / answered;
  const z2 = z * z;
  const center = p + z2 / (2 * answered);
  const margin = z * Math.sqrt((p * (1 - p)) / answered + z2 / (4 * answered * answered));
  return Math.min(1, (center + margin) / (1 + z2 / answered));
}

/**
 * Skuteczność ucznia na każdym poziomie trudności, zebrana ze wszystkich podanych działów. Tyle zakładamy tam,
 * gdzie jeszcze nie ćwiczył („gdyby nowe działy szły tak jak dotychczasowe”). Poziom bez odpowiedzi dziedziczy
 * z łatwiejszego z obniżką `HARDER_STEP`; gdy dane są tylko z trudniejszych – bierze najbliższy trudniejszy.
 */
export function pooledAccuracy(input: MasteryInput, topics: Topic[]): Record<Difficulty, number> {
  const totals = DIFFICULTIES.map(({ id }) => {
    let answered = 0;
    let correct = 0;
    for (const topic of topics) {
      const stat = levelStat(input, topic.id, id);
      answered += stat.answered;
      correct += stat.correct;
    }
    return { answered, correct };
  });
  const known = totals.map((t) => (t.answered >= MIN_ANSWERS ? smoothedAccuracy(t.answered, t.correct) : null));
  const all = totals.reduce((sum, t) => ({ answered: sum.answered + t.answered, correct: sum.correct + t.correct }), { answered: 0, correct: 0 });
  // za mało odpowiedzi na każdym poziomie z osobna – łączna skuteczność, liczona jak z poziomu podstawowego
  const overall = all.answered > 0 ? smoothedAccuracy(all.answered, all.correct) : 0;

  const out = {} as Record<Difficulty, number>;
  DIFFICULTIES.forEach(({ id }, index) => {
    const own = known[index];
    if (own !== null) {
      out[id] = own;
      return;
    }
    for (let easier = index - 1; easier >= 0; easier--) {
      const base = known[easier];
      if (base !== null) {
        out[id] = base * HARDER_STEP ** (index - easier);
        return;
      }
    }
    const harder = known.slice(index + 1).find((value) => value !== null);
    out[id] = harder ?? overall * HARDER_STEP ** index;
  });
  return out;
}

/**
 * „W zasięgu”: odsetek punktów z działu (0–1) w scenariuszu optymistycznym, ale opartym na wynikach ucznia.
 * Poziom ćwiczony – górna granica przedziału ufności jego skuteczności; poziom niećwiczony – skuteczność ucznia
 * z innych działów na tym poziomie (`pooledAccuracy`). Nigdy mniej niż ostrożny `expectedScore`.
 */
export function reachScore(input: MasteryInput, topic: Topic, pooled: Record<Difficulty, number>): number {
  let score = 0;
  for (const { id } of DIFFICULTIES) {
    const { answered, correct } = levelStat(input, topic.id, id);
    const fromStats = answered === 0 ? pooled[id] : wilsonUpper(answered, correct);
    const passed = input.tests[testKey(topic.id, id)];
    const fromTest = passed && !passed.fromPlacement ? passed.correct / passed.total : 0;
    score += LEVEL_WEIGHT[id] * Math.max(fromStats, fromTest);
  }
  return Math.min(1, score);
}

/**
 * Oczekiwany odsetek punktów z działu na maturze (0–1) – do szacowanego wyniku.
 * Na każdym poziomie: ostrożna skuteczność `correct / (answered + EVIDENCE)`; bez odpowiedzi – 0
 * (dział, którego uczeń nie ćwiczył, nie podnosi wyniku). Zaliczony test daje co najmniej swój wynik z zapasem.
 */
export function expectedScore(input: MasteryInput, topic: Topic): number {
  let score = 0;
  for (const { id } of DIFFICULTIES) {
    const { answered, correct } = levelStat(input, topic.id, id);
    const fromStats = answered === 0 ? 0 : correct / (answered + EVIDENCE);
    const passed = input.tests[testKey(topic.id, id)];
    const fromTest = passed && !passed.fromPlacement ? (passed.correct / passed.total) * TEST_CONFIDENCE : 0;
    score += LEVEL_WEIGHT[id] * Math.max(fromStats, fromTest);
  }
  return Math.min(1, score);
}
