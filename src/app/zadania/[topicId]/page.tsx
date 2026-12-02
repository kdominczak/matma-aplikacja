import { Suspense } from "react";
import { notFound } from "next/navigation";
import CkeGate from "@/components/layout/CkeGate";
import PracticeSession from "@/components/practice/PracticeSession";
import { QuizSkeleton } from "@/components/ui/Skeleton";
import { loadCke } from "@/data/cke/store";
import { allTopics, getTopic, practiceTasks } from "@/data/topics";
import { tasksDescription } from "@/lib/seo";

// Static export: plik HTML dla każdego działu z zadaniami, innych adresów nie ma.
export const dynamicParams = false;

export async function generateStaticParams() {
  await loadCke();
  return allTopics.filter((topic) => practiceTasks(topic).length > 0).map((topic) => ({ topicId: topic.id }));
}

export async function generateMetadata({ params }: PageProps<"/zadania/[topicId]">) {
  await loadCke();
  const topic = getTopic((await params).topicId);
  if (!topic) return {};
  const description = tasksDescription(topic, practiceTasks(topic).length);
  return { title: `${topic.title} – zadania`, description, openGraph: { title: `${topic.title} – zadania`, description } };
}

export default async function PracticeTopicPage({ params }: PageProps<"/zadania/[topicId]">) {
  const { topicId } = await params;
  await loadCke();
  const topic = getTopic(topicId);
  if (!topic || practiceTasks(topic).length === 0) notFound();

  // Suspense: sesja czyta `?zadanie=` w przeglądarce (useSearchParams w statycznym eksporcie)
  return (
    <Suspense fallback={<QuizSkeleton />}>
      <CkeGate fullscreen>
        <PracticeSession topicId={topicId} />
      </CkeGate>
    </Suspense>
  );
}
