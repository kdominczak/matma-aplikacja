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
  const exam = getExam(examId);
  if (!exam) return { title: "Arkusz" };
  const description =
    exam.kind === "cke"
      ? `${exam.title} – ${exam.subtitle ?? "oficjalny arkusz CKE"}. Rozwiąż na czas w przeglądarce: klucz odpowiedzi, ocena zadań otwartych krokami i wynik w podziale na działy.`
      : `${exam.title} – arkusz w układzie matury z matematyki, na czas, z wynikiem w podziale na działy.`;
  return { title: exam.title, description, openGraph: { title: exam.title, description } };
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
