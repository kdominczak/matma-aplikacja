import { Capacitor } from "@capacitor/core";
import { refreshPremium } from "@/lib/premium";
export { formatPln, WEB_PLAN_IDS, WEB_PLANS, type WebPlanId } from "../../supabase/functions/_shared/stripe";
import { supabase, SUPABASE_ANON_KEY, SUPABASE_ENABLED, SUPABASE_URL } from "@/lib/supabase";
import type { WebPlanId } from "../../supabase/functions/_shared/stripe";

// Zakup Premium na stronie internetowej (Stripe Checkout: BLIK, Przelewy24, karta) – docs/platnosci-stripe.md.
//
// • Strona prosi funkcję `stripe` o sesję płatności (cenę wybiera serwer) i przechodzi na stronę Stripe.
// • Premium nadaje dopiero podpisany webhook Stripe → baza; po powrocie (/premium/?platnosc=ok) strona tylko
//   czeka, aż account_status() pokaże Premium.
// • Tylko w przeglądarce: w aplikacji na Androida cyfrowe Premium musi iść przez Google Play (zasady sklepu) – tam
//   nie ma ani przycisku, ani linku do płatności na stronie.
// • Włączane zmienną NEXT_PUBLIC_WEB_PAYMENTS=stripe przy buildzie – dopóki konto Stripe nie jest gotowe, ekran
//   Premium mówi „wkrótce” i kieruje do kodów.

export function webCheckoutEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_WEB_PAYMENTS !== "stripe" || !SUPABASE_ENABLED || typeof window === "undefined") return false;
  return !Capacitor.isNativePlatform();
}

export type CheckoutError = "auth" | "email_required" | "sales_paused" | "network" | "failed";

/** Komunikat dla ucznia; każdy mówi, że pieniądze nie zostały pobrane (płatność się nie zaczęła). */
export function checkoutErrorMessage(error: CheckoutError): string {
  switch (error) {
    case "auth":
      return "Sesja wygasła – zaloguj się ponownie i spróbuj jeszcze raz.";
    case "email_required":
      return "Zakup wymaga konta z e-mailem – dzięki temu Premium nie przepadnie po zmianie urządzenia.";
    case "sales_paused":
      return "Sprzedaż przez stronę jest chwilowo wstrzymana. Premium odblokujesz kodem podarunkowym albo poleceniem – napisz do nas, pomożemy.";
    case "network":
      return "Brak połączenia. Sprawdź internet i spróbuj ponownie – pieniądze nie zostały pobrane.";
    default:
      return "Nie udało się otworzyć płatności. Spróbuj ponownie za chwilę – pieniądze nie zostały pobrane.";
  }
}

/** Kod błędu funkcji `stripe` → rodzaj błędu w UI. */
export function checkoutErrorFrom(status: number, code: unknown): CheckoutError {
  if (status === 401) return "auth";
  if (status === 403 || code === "email_required") return "email_required";
  if (status === 409 || code === "sales_paused") return "sales_paused";
  return "failed";
}

/**
 * Sesja płatności → adres strony Stripe. `consent` – zaznaczona zgoda na natychmiastowy dostęp (bez niej serwer odmawia).
 * Nie przechodzi sama – przejście (window.location) robi wywołujący.
 */
export async function createCheckout(plan: WebPlanId, consent: boolean): Promise<{ url: string } | { error: CheckoutError }> {
  const db = await supabase();
  const token = (await db?.auth.getSession())?.data.session?.access_token;
  if (!db || !token) return { error: "auth" };
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/stripe`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, apikey: SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
      body: JSON.stringify({ plan, consent }),
    });
  } catch {
    return { error: "network" };
  }
  const body = (await response.json().catch(() => null)) as { url?: unknown; error?: unknown } | null;
  if (response.ok && typeof body?.url === "string" && body.url.startsWith("https://")) return { url: body.url };
  return { error: checkoutErrorFrom(response.status, body?.error) };
}

const PENDING_KEY = "matma.checkout.before";

/** Przed przejściem do Stripe: do kiedy trwało Premium (0 = brak) – po powrocie czekamy na późniejszą datę. */
export function rememberCheckout(premiumUntil: Date | null) {
  try {
    window.sessionStorage.setItem(PENDING_KEY, String(premiumUntil?.getTime() ?? 0));
  } catch {
    // tryb prywatny bez pamięci sesji – po powrocie wystarczy dowolne aktywne Premium
  }
}

/** Po powrocie: zapamiętana data sprzed płatności (jednorazowo); bez zapisu – 0. */
export function takeCheckoutBefore(): number {
  try {
    const value = Number(window.sessionStorage.getItem(PENDING_KEY) ?? 0);
    window.sessionStorage.removeItem(PENDING_KEY);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

/** Powrót ze strony Stripe: `?platnosc=ok` albo `?platnosc=anulowano` w adresie /premium/. */
export function checkoutReturn(search: string): "ok" | "cancelled" | null {
  const value = new URLSearchParams(search).get("platnosc");
  if (value === "ok") return "ok";
  if (value === "anulowano") return "cancelled";
  return null;
}

/**
 * Po powrocie z płatności: odświeża stan Premium, aż serwer pokaże koniec Premium późniejszy niż przed zakupem
 * (webhook zwykle przychodzi w kilka sekund; Przelewy24 bywa wolniejsze). true = Premium potwierdzone.
 */
export async function waitForWebPremium(
  readUntil: () => Date | null,
  before: number,
  { attempts = 12, delayMs = 2500 }: { attempts?: number; delayMs?: number } = {},
): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    await refreshPremium();
    const until = readUntil();
    if (until && until.getTime() > Math.max(before, Date.now())) return true;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return false;
}
