"use client";

import Dashboard from "@/components/home/Dashboard";
import Landing, { type LandingStats } from "@/components/landing/Landing";
import { useShowLanding } from "@/lib/landing";

/** „/”: gość – strona startowa, uczeń – ekran główny (decyzja i bez-mignięcia w src/lib/landing.ts). */
export default function HomeSwitch({ stats }: { stats: LandingStats }) {
  return useShowLanding() ? <Landing stats={stats} /> : <Dashboard />;
}
