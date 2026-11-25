import type { MetadataRoute } from "next";
import { loadCke } from "@/data/cke/store";
import { allExams } from "@/data/exams";
import { allTopics, practiceTasks } from "@/data/topics";

// Mapa strony dla wyszukiwarek: ekrany, które mają sens bez konta (działy z lekcjami i zadaniami, arkusze CKE, wzory,
// dokumenty). Adresy muszą być pełne – bez NEXT_PUBLIC_APP_URL (np. lokalny build) mapa jest pusta.
export const dynamic = "force-static";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!APP_URL) return [];
  await loadCke();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${APP_URL}${path}`, priority });
  return [
    page("/", 1),
    page("/zadania/", 0.9),
    page("/arkusze/", 0.9),
    page("/wzory/", 0.8),
    page("/korepetytor/", 0.7),
    // te same działy, dla których powstają strony (generateStaticParams w dzial/ i zadania/)
    ...allTopics.filter((topic) => topic.content).map((topic) => page(`/dzial/${topic.id}/`, 0.7)),
    ...allTopics.filter((topic) => practiceTasks(topic).length > 0).map((topic) => page(`/zadania/${topic.id}/`, 0.7)),
    // arkusze CKE – to ich szukają maturzyści; próbne arkusze aplikacji są tylko dla historii prób
    ...allExams().filter((exam) => exam.kind === "cke").map((exam) => page(`/arkusz/${exam.id}/`, 0.8)),
    page("/premium/", 0.4),
    page("/regulamin/", 0.2),
    page("/prywatnosc/", 0.2),
    page("/usun-konto/", 0.2),
  ];
}
