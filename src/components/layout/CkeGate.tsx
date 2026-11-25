"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { PageSkeleton, QuizSkeleton } from "@/components/ui/Skeleton";
import { ckeData, loadCke, subscribeCke } from "@/data/cke/store";

// Arkusze CKE ładują się osobnym plikiem (src/data/cke/store.ts) – zaczynamy od razu po wczytaniu tego modułu,
// równolegle z hydratacją, żeby ekran nie czekał dłużej niż trzeba.
if (typeof window !== "undefined") void loadCke();

/** Strony, które nie korzystają z arkuszy CKE: lekcje (treść widoczna od razu – także dla wyszukiwarek) i dokumenty. */
const WITHOUT_CKE = /^\/(dzial|regulamin|prywatnosc|usun-konto)(\/|$)/;

/** Czy dane CKE są już w pamięci (na serwerze zawsze „nie” – HTML ekranu to szkielet, jak przy wczytywaniu postępu). */
export function useCkeReady(): boolean {
  return useSyncExternalStore(
    subscribeCke,
    () => ckeData() !== null,
    () => false,
  );
}

/**
 * Bramka ekranów korzystających z arkuszy CKE (zadania, plan, arkusze, Pudełko porażek…): do czasu wczytania danych
 * szkielet zamiast treści – funkcje danych (practiceTasks, findQuestion, allExams) widzą wtedy już komplet zadań.
 */
export default function CkeGate({ children, fullscreen = false }: { children: ReactNode; fullscreen?: boolean }) {
  const ready = useCkeReady();
  const pathname = usePathname() ?? "";
  useEffect(() => {
    void loadCke();
  }, []);
  if (ready || WITHOUT_CKE.test(pathname)) return <>{children}</>;
  return fullscreen ? <QuizSkeleton /> : <PageSkeleton />;
}
