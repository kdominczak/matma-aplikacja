import { notFound } from "next/navigation";
import ExamRunner from "@/components/exam/ExamRunner";
import CkeGate from "@/components/layout/CkeGate";
import { loadCke } from "@/data/cke/store";
import { allExams, getExam } from "@/data/exams";

// Static export: plik HTML dla każdego arkusza z listy, innych adresów nie ma.
// Arkusze CKE ładują się osobno (src/data/cke/store.ts) – przy budowaniu stron trzeba je wczytać.
export const dynamicParams = false;

export async function generateStaticParams() {
  await loadCke();
  return allExams().map((exam) => ({ examId: exam.id }));
}

export async function generateMetadata({ params }: PageProps<"/arkusz/[examId]">) {
  const { examId } = await params;
  await loadCke();
  return { title: `${getExam(examId)?.title ?? "Arkusz"} – Matma` };
}

/** Tryb egzaminu – pełny ekran, bez menu aplikacji (jak testy działów). */
export default async function ExamPage({ params }: PageProps<"/arkusz/[examId]">) {
  const { examId } = await params;
  await loadCke();
  if (!getExam(examId)) notFound();
  return (
    <CkeGate fullscreen>
      <ExamRunner examId={examId} />
    </CkeGate>
  );
}
