import CkeGate from "@/components/layout/CkeGate";
import PlanSession from "@/components/plan/PlanSession";

export const metadata = { title: "Plan na dziś – Matma" };

export default function PlanPage() {
  return (
    <CkeGate fullscreen>
      <PlanSession />
    </CkeGate>
  );
}
