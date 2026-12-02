"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Capacitor } from "@capacitor/core";
import { LANDING_SKIP_KEY } from "@/lib/landing-script";
import { needsPlacement } from "@/lib/placement";
import { useProgress } from "@/lib/progress";

// Strona startowa dla gości pod „/” (src/components/landing/Landing.tsx): kto nie zaczął jeszcze nauki na tym
// urządzeniu, widzi stronę o aplikacji (jest w HTML-u – dla wyszukiwarek), a uczeń od razu swój ekran główny.
//
// HTML z serwera zawsze zawiera stronę startową. Skrypt w <head> (LANDING_INIT_SCRIPT) dokłada klasę `app-user`,
// gdy na urządzeniu jest postęp albo uczeń już przeszedł dalej – CSS chowa wtedy stronę startową przed pierwszym
// malowaniem (bez mignięcia). Ostatecznie decyduje hook po wczytaniu postępu i wyrównuje klasę.

let showLanding = true;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (next === showLanding) return;
  showLanding = next;
  document.documentElement.classList.toggle("app-user", !next);
  for (const listener of listeners) listener();
}

function skipped(): boolean {
  try {
    return Capacitor.isNativePlatform() || localStorage.getItem(LANDING_SKIP_KEY) !== null;
  } catch {
    return false;
  }
}

/** „Zacznij za darmo” / „Mam konto”: od teraz aplikacja zamiast strony startowej. */
export function skipLanding(): void {
  try {
    localStorage.setItem(LANDING_SKIP_KEY, "1");
  } catch {
    // tryb prywatny – wystarczy stan w pamięci
  }
  set(false);
}

/**
 * Czy pod „/” pokazać stronę startową. Na serwerze i w pierwszym renderze – tak (zgodność z HTML-em),
 * potem decyzja z postępu: gość = nie zaczął nauki (`needsPlacement`) i nie kliknął „Zacznij”.
 */
export function useShowLanding(): boolean {
  const progress = useProgress();
  useEffect(() => {
    if (skipped()) set(false);
    else if (progress) set(needsPlacement(progress));
  }, [progress]);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => showLanding,
    () => true,
  );
}
