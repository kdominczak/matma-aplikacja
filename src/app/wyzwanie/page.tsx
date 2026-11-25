import CkeGate from "@/components/layout/CkeGate";
import DailyChallenge from "@/components/quiz/DailyChallenge";

export default function DailyChallengePage() {
  return (
    <CkeGate fullscreen>
      <DailyChallenge />
    </CkeGate>
  );
}
