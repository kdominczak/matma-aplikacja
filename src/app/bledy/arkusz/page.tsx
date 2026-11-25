import CkeGate from "@/components/layout/CkeGate";
import MistakeSheetView from "@/components/mistakes/MistakeSheetView";

export const metadata = { title: "Arkusz poprawek z błędów – Matma" };

export default function MistakeSheetPage() {
  return (
    <CkeGate fullscreen>
      <MistakeSheetView />
    </CkeGate>
  );
}
