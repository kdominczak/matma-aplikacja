import { notFound } from "next/navigation";
import TopicView from "@/components/topic/TopicView";
import { allTopics, getTopic } from "@/data/topics";
import { lessonDescription } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return allTopics.filter((topic) => topic.content).map((topic) => ({ topicId: topic.id }));
}

export async function generateMetadata({ params }: PageProps<"/dzial/[topicId]">) {
  const topic = getTopic((await params).topicId);
  if (!topic) return {};
  const description = lessonDescription(topic);
  return { title: `${topic.title} – lekcja`, description, openGraph: { title: `${topic.title} – lekcja`, description } };
}

export default async function TopicPage({ params }: PageProps<"/dzial/[topicId]">) {
  const { topicId } = await params;
  if (!getTopic(topicId)?.content) notFound();

  return <TopicView topicId={topicId} />;
}
