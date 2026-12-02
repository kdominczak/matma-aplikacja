import HomeSwitch from "@/components/landing/HomeSwitch";
import { ckeSheets, loadCke } from "@/data/cke/store";
import { extendedTopics, practiceTasks, topics } from "@/data/topics";
import type { LandingStats } from "@/components/landing/Landing";

/** Liczby na stronie startowej – liczone przy budowaniu z prawdziwych danych, nie wpisywane ręcznie. */
async function landingStats(): Promise<LandingStats> {
  await loadCke();
  const sheets = ckeSheets();
  const years = sheets.map((s) => s.year ?? 0).filter(Boolean);
  const ids = new Set([...topics, ...extendedTopics].flatMap((topic) => practiceTasks(topic).map((task) => task.id)));
  return {
    ckeSheets: sheets.length,
    ckeFrom: Math.min(...years),
    ckeTo: Math.max(...years),
    tasks: ids.size,
    basicTopics: topics.length,
    extendedTopics: extendedTopics.length,
  };
}

export default async function Home() {
  return <HomeSwitch stats={await landingStats()} />;
}
