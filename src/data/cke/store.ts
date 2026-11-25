import type { PracticeTask } from "@/data/topics";
import type { ExamSheet } from "@/types/exam";

// Arkusze CKE to ponad połowa danych aplikacji (≈ 1 MB kodu), a strony publiczne (lekcje, regulamin) ich nie
// potrzebują. Dlatego moduł z arkuszami (`./index`) ładujemy osobno – dynamicznym importem – a reszta kodu czyta
// go stąd. Ekrany aplikacji czekają na dane bramką `CkeGate` (src/components/layout/CkeGate.tsx), więc w praktyce
// funkcje poniżej zawsze widzą załadowane arkusze; przed załadowaniem zwracają puste listy.
//
// Nie importuj `@/data/cke` (index) w kodzie aplikacji – to wciągnęłoby wszystkie arkusze do wspólnej paczki.
// Tylko typy, ten plik, testy i skrypty.

export interface CkeData {
  sheets: ExamSheet[];
  tasksOfTopic: (topicId: string) => PracticeTask[];
  topicOf: (sheet: ExamSheet, index: number) => string | undefined;
}

let data: CkeData | null = null;
let pending: Promise<CkeData> | null = null;
const listeners = new Set<() => void>();
const resets = new Set<() => void>();

function publish(next: CkeData) {
  data = next;
  // pamięci podręczne zbudowane bez arkuszy (np. indeks pytań) – od nowa
  for (const reset of resets) reset();
  for (const listener of listeners) listener();
}

/** Ładuje arkusze (raz); kolejne wywołania zwracają tę samą obietnicę. */
export function loadCke(): Promise<CkeData> {
  if (data) return Promise.resolve(data);
  pending ??= import("./index").then((mod) => {
    publish({ sheets: mod.CKE_SHEETS, tasksOfTopic: mod.ckeTasksOfTopic, topicOf: mod.ckeTopicOf });
    return data!;
  });
  return pending;
}

/** Załadowane arkusze albo null (jeszcze się ładują). */
export function ckeData(): CkeData | null {
  return data;
}

/** Moduł z pamięcią podręczną zależną od arkuszy rejestruje tu jej wyczyszczenie po załadowaniu. */
export function onCkeLoaded(reset: () => void): void {
  resets.add(reset);
}

/** Subskrypcja dla `useSyncExternalStore`. */
export function subscribeCke(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const ckeSheets = (): ExamSheet[] => data?.sheets ?? [];
export const ckeTasksOfTopic = (topicId: string): PracticeTask[] => data?.tasksOfTopic(topicId) ?? [];
export const ckeTopicOf = (sheet: ExamSheet, index: number): string | undefined => data?.topicOf(sheet, index);
/** Zadanie z arkusza CKE – po prefiksie id, bez ładowania arkuszy. */
export const isCkeTask = (task: { id: string }) => task.id.startsWith("cke-");
