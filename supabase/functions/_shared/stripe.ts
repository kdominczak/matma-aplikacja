// Czysta logika płatności na stronie (Stripe Checkout) – bez Deno API i bez SDK Stripe, żeby dało się ją testować
// w Vitest (tests/stripe.test.ts). Używa jej funkcja `stripe`; ceny i nazwy planów czyta też ekran Premium na stronie.
//
// Zasady (docs/platnosci-stripe.md):
// • tylko płatności jednorazowe (BLIK, Przelewy24, karta) – nic się samo nie odnawia,
// • cenę i plan wybiera serwer z WEB_PLANS – klient wysyła tylko id planu,
// • Premium nadaje dopiero podpisany webhook (checkout.session.completed z payment_status=paid albo
//   checkout.session.async_payment_succeeded), nigdy powrót przeglądarki na stronę,
// • sprzedaż zatrzymuje się sama przed limitem przychodu działalności nierejestrowanej (salesBlock).

import { seasonEnd } from "./purchase.ts";

export type WebPlanId = "pass" | "days30";

export interface WebPlan {
  /** Cena brutto w groszach (sprzedawca zwolniony z VAT – cena końcowa). */
  amount: number;
  /** Nazwa na stronie płatności Stripe i w potwierdzeniu e-mail. */
  name: string;
  /** null = do końca sezonu maturalnego (seasonEnd), liczba = tyle dni od zakupu (doliczane do trwającego Premium). */
  days: number | null;
}

/** Cennik strony. Zmiana ceny = zmiana tutaj + `supabase functions deploy stripe` + nowa wersja strony. */
export const WEB_PLANS: Record<WebPlanId, WebPlan> = {
  pass: { amount: 8900, name: "matEZmatyka Premium – pakiet maturalny", days: null },
  days30: { amount: 2900, name: "matEZmatyka Premium – 30 dni", days: 30 },
};

export const WEB_PLAN_IDS = Object.keys(WEB_PLANS) as WebPlanId[];

export function isWebPlan(value: unknown): value is WebPlanId {
  return typeof value === "string" && Object.hasOwn(WEB_PLANS, value);
}

/** 8900 → „89 zł”, 2999 → „29,99 zł”. */
export function formatPln(grosze: number): string {
  const zl = Math.floor(grosze / 100);
  const gr = grosze % 100;
  return gr === 0 ? `${zl} zł` : `${zl},${String(gr).padStart(2, "0")} zł`;
}

// ── Limit przychodu (działalność nierejestrowana) ──

/**
 * Limit przychodu działalności nierejestrowanej w kwartale: 225% minimalnego wynagrodzenia (od 2026 r.).
 * 2026: 225% × 4806 zł = 10 813,50 zł. Zmienia się co rok – sekret STRIPE_QUARTER_CAP_PLN nadpisuje domyślny pułap.
 */
export const QUARTER_LIMIT_2026 = 1_081_350;

/**
 * Domyślne pułapy sprzedaży (grosze). Kwartał – z zapasem na płatności rozpoczęte, a jeszcze niezaksięgowane
 * (kilkanaście naraz) i na sprzedaż poza stroną. Rok – próg zwolnienia z kasy fiskalnej (20 000 zł sprzedaży dla osób
 * prywatnych w roku); powyżej trzeba sprawdzić zwolnienie dla usług elektronicznych albo mieć kasę (docs/platnosci-stripe.md).
 */
export const DEFAULT_CAPS = { quarter: 1_000_000, year: 2_000_000 };

/** Pułap z sekretu w złotych („10000”, „10 000,50”); pusty/zły → domyślny. */
export function capFromEnv(value: string | undefined, fallback: number): number {
  if (!value?.trim()) return fallback;
  const zl = Number(value.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(zl) && zl >= 0 ? Math.round(zl * 100) : fallback;
}

/** Czy nowa sprzedaż przekroczyłaby pułap – wtedy funkcja odmawia (409 sales_paused) zamiast przyjąć płatność. */
export function salesBlock(
  totals: { quarter: number; year: number },
  amount: number,
  caps: { quarter: number; year: number },
): "quarter" | "year" | null {
  if (totals.quarter + amount > caps.quarter) return "quarter";
  if (totals.year + amount > caps.year) return "year";
  return null;
}

// ── Checkout Session ──

export interface CheckoutInput {
  plan: WebPlanId;
  userId: string;
  email: string | null;
  /** Adres strony bez ukośnika na końcu (sekret APP_URL) – tam Stripe odsyła ucznia. */
  appUrl: string;
  /** Chwila zaznaczenia zgody na natychmiastowy dostęp (utrata prawa odstąpienia) – dowód w metadanych płatności. */
  consentAt: Date;
}

/**
 * Formularz POST /v1/checkout/sessions (API Stripe przyjmuje application/x-www-form-urlencoded).
 * Bez payment_method_types: metody (BLIK, Przelewy24, karta) włącza się w panelu Stripe – Checkout pokaże te, które
 * pasują do PLN. Cena jako price_data z WEB_PLANS, więc nie trzeba trzymać produktów w panelu w zgodzie z kodem.
 */
export function checkoutForm(input: CheckoutInput): URLSearchParams {
  const plan = WEB_PLANS[input.plan];
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("locale", "pl");
  form.set("client_reference_id", input.userId);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "pln");
  form.set("line_items[0][price_data][unit_amount]", String(plan.amount));
  form.set("line_items[0][price_data][product_data][name]", plan.name);
  form.set("metadata[user_id]", input.userId);
  form.set("metadata[plan]", input.plan);
  form.set("metadata[consent_at]", input.consentAt.toISOString());
  // opis trafia do potwierdzenia płatności, które Stripe wysyła e-mailem – to potwierdzenie umowy na trwałym nośniku
  // razem z treścią zgody (ustawa o prawach konsumenta, art. 21 ust. 1 i art. 38 ust. 1 pkt 13)
  form.set("payment_intent_data[description]", receiptDescription(input.plan, input.appUrl));
  form.set("payment_intent_data[metadata][user_id]", input.userId);
  form.set("payment_intent_data[metadata][plan]", input.plan);
  if (input.email) {
    form.set("customer_email", input.email);
    form.set("payment_intent_data[receipt_email]", input.email);
  }
  form.set("success_url", `${input.appUrl}/premium/?platnosc=ok`);
  form.set("cancel_url", `${input.appUrl}/premium/?platnosc=anulowano`);
  // sesja ważna ~35 min (Stripe wymaga min. 30) – porzucone płatności nie wiszą dobę z nieaktualną ceną
  form.set("expires_at", String(Math.floor(input.consentAt.getTime() / 1000) + 35 * 60));
  form.set(
    "custom_text[submit][message]",
    "Premium zaczyna działać od razu po płatności – zgodnie z Twoją zgodą nie przysługuje prawo odstąpienia od umowy (regulamin, § 8).",
  );
  return form;
}

/** Opis płatności w potwierdzeniu e-mail: co kupiono, do kiedy działa i potwierdzenie zgody (bez prawa odstąpienia). */
export function receiptDescription(plan: WebPlanId, appUrl: string): string {
  const what = WEB_PLANS[plan].days === null ? "ważny do 31 maja (koniec sezonu maturalnego)" : `na ${WEB_PLANS[plan].days} dni`;
  return (
    `${WEB_PLANS[plan].name}, ${what}. Przed płatnością zażądałeś(-aś) dostępu od razu i przyjąłeś(-ęłaś) do wiadomości utratę ` +
    `prawa odstąpienia od umowy (art. 38 ust. 1 pkt 13 ustawy o prawach konsumenta). Regulamin: ${appUrl}/regulamin/`
  );
}

/** Fragment obiektu Checkout Session z webhooka. */
export interface StripeCheckoutSession {
  id?: string;
  object?: string;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
  amount_total?: number | null;
  currency?: string | null;
  payment_intent?: string | null;
  payment_status?: string;
  livemode?: boolean;
  created?: number;
}

export interface WebPayment {
  sessionId: string;
  userId: string;
  plan: WebPlanId;
  amount: number;
  currency: string;
  paymentIntent: string | null;
  livemode: boolean;
  consentAt: string | null;
  /** Koniec Premium dla pakietu sezonowego; null przy planie na dni (liczy baza – doliczenie do trwającego Premium). */
  until: string | null;
  days: number | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Opłacona sesja → płatność do zapisania; powód odmowy, gdy sesja nie jest opłacona albo nie pochodzi z naszej strony.
 * `paidAt` – chwila zaksięgowania (pakiet sezonowy kupiony 31 maja wieczorem działa do 31 maja, nie rok dłużej).
 */
export function paidSession(session: StripeCheckoutSession, paidAt: Date): { ok: true; payment: WebPayment } | { ok: false; reason: string } {
  if (!session.id) return { ok: false, reason: "no_id" };
  if (session.payment_status !== "paid") return { ok: false, reason: `not_paid:${session.payment_status ?? "?"}` };
  const userId = (session.metadata?.user_id ?? session.client_reference_id ?? "").toLowerCase();
  if (!UUID.test(userId)) return { ok: false, reason: "no_user" };
  const plan = session.metadata?.plan;
  if (!isWebPlan(plan)) return { ok: false, reason: "no_plan" };
  if (session.currency !== "pln" || !session.amount_total || session.amount_total <= 0) return { ok: false, reason: "bad_amount" };
  const days = WEB_PLANS[plan].days;
  return {
    ok: true,
    payment: {
      sessionId: session.id,
      userId,
      plan,
      amount: session.amount_total,
      currency: session.currency,
      paymentIntent: session.payment_intent ?? null,
      livemode: Boolean(session.livemode),
      consentAt: session.metadata?.consent_at ?? null,
      until: days === null ? seasonEnd(paidAt).toISOString() : null,
      days,
    },
  };
}

/** Fragment obiektu Charge (charge.refunded) i Dispute (charge.dispute.created). */
export interface StripeChargeLike {
  object?: string;
  payment_intent?: string | null;
  amount?: number;
  amount_refunded?: number;
  refunded?: boolean;
}

/** Czy zdarzenie odbiera Premium: pełny zwrot albo spór (chargeback). Zwrot częściowy – Premium zostaje. */
export function revokedPaymentIntent(type: string, object: StripeChargeLike): string | null {
  if (!object.payment_intent) return null;
  if (type === "charge.dispute.created") return object.payment_intent;
  if (type === "charge.refunded" && object.refunded) return object.payment_intent;
  return null;
}

// ── Podpis webhooka (nagłówek Stripe-Signature) ──

/** „t=1700000000,v1=abc…,v1=def…” → znacznik czasu i podpisy v1 (przy zmianie sekretu Stripe wysyła dwa). */
export function parseSignatureHeader(header: string | null): { timestamp: number; signatures: string[] } | null {
  if (!header) return null;
  let timestamp = NaN;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const [key, value] = part.split("=", 2).map((s) => s?.trim());
    if (key === "t") timestamp = Number(value);
    else if (key === "v1" && value) signatures.push(value);
  }
  return Number.isFinite(timestamp) && signatures.length > 0 ? { timestamp, signatures } : null;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
  return Array.from(signature, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Weryfikacja podpisu jak w bibliotece Stripe: HMAC-SHA256(sekret, `${t}.${surowa treść}`) w hex, porównany w stałym
 * czasie, i znacznik czasu nie starszy niż `toleranceSec` (ochrona przed powtórzeniem przechwyconego zdarzenia).
 * `payload` musi być dokładnie tym tekstem, który przyszedł – nie JSON.stringify po parsowaniu.
 */
export async function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  nowSec: number,
  toleranceSec = 300,
): Promise<boolean> {
  const parsed = parseSignatureHeader(header);
  if (!parsed || !secret) return false;
  if (Math.abs(nowSec - parsed.timestamp) > toleranceSec) return false;
  const expected = await hmacHex(secret, `${parsed.timestamp}.${payload}`);
  return parsed.signatures.some((signature) => constantTimeEqual(signature, expected));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
