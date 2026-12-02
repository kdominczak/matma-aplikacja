// Bez importów Reacta – używane w serwerowym layout.tsx (logika: src/lib/landing.ts).

/** Uczeń kliknął „Zacznij” albo „Mam konto” – strony startowej już nie pokazujemy (localStorage, na stałe). */
export const LANDING_SKIP_KEY = "landing.skip";
/** Postęp zapisany przez Capacitor Preferences w przeglądarce (src/lib/progress.ts, klucz „progress.v2”). */
const PROGRESS_STORAGE = "CapacitorStorage.progress.v2";

/**
 * Wstrzykiwany do <head>: na urządzeniu ucznia (postęp, pominięta strona startowa, aplikacja mobilna) dokłada klasę
 * `app-user` – CSS chowa wtedy stronę startową dla gości przed pierwszym malowaniem.
 */
export const LANDING_INIT_SCRIPT = `try{var c=window.Capacitor;if((c&&c.isNativePlatform&&c.isNativePlatform())||localStorage.getItem("${LANDING_SKIP_KEY}")||localStorage.getItem("${PROGRESS_STORAGE}"))document.documentElement.classList.add("app-user")}catch(e){}`;
