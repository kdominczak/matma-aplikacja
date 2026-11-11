import { Preferences } from "@capacitor/preferences";
import { supabase } from "@/lib/supabase";
import { clearTutorImages } from "@/lib/tutor-images";

// Usunięcie konta (wymóg Google Play i RODO): konto na serwerze razem ze wszystkimi danymi ucznia,
// a potem wszystko z tego urządzenia. Motyw (zwykły localStorage) zostaje – to nie są dane osobowe.

/** Zapasowa kopia postępu w zwykłym localStorage (src/lib/progress.ts). */
const PROGRESS_FALLBACK_KEY = "matma.progress.fallback";

/**
 * Usuwa konto i dane. Rzuca błąd z komunikatem dla ucznia, gdy na serwerze się nie udało –
 * wtedy niczego nie kasujemy na urządzeniu (uczeń może spróbować ponownie).
 * Po sukcesie aplikację trzeba przeładować (stan w pamięci jest nieaktualny).
 */
export async function deleteAccountAndData(): Promise<void> {
  const db = await supabase();
  if (db) {
    const { data } = await db.auth.getSession();
    const userId = data.session?.user.id;
    if (userId) {
      // wszystkie dane ucznia na serwerze kasuje kaskada od auth.users (zdjęć w Storage już nie ma – ranking usunięty)
      const { error } = await db.rpc("delete_my_account");
      if (error) {
        throw new Error(
          error.code ? "Serwer nie usunął konta – spróbuj ponownie za chwilę." : "Brak połączenia z internetem – konto nie zostało usunięte.",
          { cause: error },
        );
      }
      // konto już nie istnieje – czyścimy tylko sesję na urządzeniu
      await db.auth.signOut({ scope: "local" }).catch(() => {});
    }
  }
  await Preferences.clear();
  // zdjęcia z rozmów z korepetytorem leżą poza Preferences (IndexedDB); tekst rozmów skasowało już clear()
  await clearTutorImages().catch(() => {});
  try {
    window.localStorage.removeItem(PROGRESS_FALLBACK_KEY);
    window.sessionStorage.clear();
  } catch {
    // brak dostępu do storage – nic tam nie zostało
  }
}
