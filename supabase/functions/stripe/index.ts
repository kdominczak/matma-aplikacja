// Funkcja serwerowa „stripe” (Supabase Edge Function, Deno): płatności na stronie internetowej. Dwa wejścia:
//
// 1. Płatność – strona /premium wysyła token ucznia (Bearer <JWT Supabase>) i { plan, consent: true }.
//    Funkcja sprawdza konto (z e-mailem, nie anonimowe), limit przychodu działalności nierejestrowanej i tworzy
//    Stripe Checkout Session z ceną z WEB_PLANS. Odpowiedź { url } → przeglądarka przechodzi na stronę płatności Stripe.
// 2. Webhook Stripe – nagłówek Stripe-Signature (podpis sekretem STRIPE_WEBHOOK_SECRET). Opłacona sesja → Premium
//    (record_web_payment), pełny zwrot / spór → odebranie Premium z tej płatności (refund_web_payment).
//
// Premium włącza wyłącznie podpisany webhook – powrót przeglądarki na /premium/?platnosc=ok niczego nie nadaje.
//
// Wdrożenie (docs/platnosci-stripe.md):
//   supabase secrets set STRIPE_SECRET_KEY=sk_... STRIPE_WEBHOOK_SECRET=whsec_... APP_URL=https://<domena>
//   supabase functions deploy stripe --no-verify-jwt
// (--no-verify-jwt, bo webhook nie ma tokenu Supabase; token ucznia sprawdzamy sami przez auth.getUser).
// Opcjonalnie: STRIPE_SALES_PAUSED=1 (wstrzymanie sprzedaży), STRIPE_QUARTER_CAP_PLN / STRIPE_YEAR_CAP_PLN (pułapy w zł).

import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.117.3";
import {
  capFromEnv,
  checkoutForm,
  DEFAULT_CAPS,
  isWebPlan,
  paidSession,
  revokedPaymentIntent,
  salesBlock,
  verifyStripeSignature,
  WEB_PLANS,
  type StripeChargeLike,
  type StripeCheckoutSession,
} from "../_shared/stripe.ts";

const STRIPE_API = "https://api.stripe.com/v1";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (request.method !== "POST") return json(405, { error: "method" });

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY")?.trim();
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")?.trim();
  const appUrl = Deno.env.get("APP_URL")?.trim().replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!stripeKey || !webhookSecret || !appUrl || !serviceKey) {
    console.error("stripe: brak sekretów STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET / APP_URL / SUPABASE_SERVICE_ROLE_KEY");
    return json(500, { error: "config" });
  }
  const db = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false } });

  try {
    const signature = request.headers.get("Stripe-Signature");
    if (signature !== null) return await webhook(db, await request.text(), signature, webhookSecret);
    return await checkout(db, request, stripeKey, appUrl);
  } catch (cause) {
    console.error("stripe:", String(cause));
    return json(500, { error: "internal" }); // przy webhooku Stripe ponowi zdarzenie
  }
});

// ── 1. płatność ──

async function checkout(db: SupabaseClient, request: Request, stripeKey: string, appUrl: string): Promise<Response> {
  const auth = request.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json(401, { error: "auth" });
  const { data, error } = await db.auth.getUser(auth.slice("Bearer ".length));
  if (error || !data.user) return json(401, { error: "auth" });
  // Premium przypisane do e-maila – na koncie anonimowym przepadłoby razem z przeglądarką
  if (data.user.is_anonymous || !data.user.email) return json(403, { error: "email_required" });

  const body = (await request.json().catch(() => null)) as { plan?: unknown; consent?: unknown } | null;
  const plan = body?.plan;
  if (!isWebPlan(plan)) return json(400, { error: "bad_plan" });
  // bez zgody na natychmiastowy dostęp (utrata prawa odstąpienia) nie sprzedajemy – tak samo jak w aplikacji
  if (body?.consent !== true) return json(400, { error: "consent_required" });

  if (Deno.env.get("STRIPE_SALES_PAUSED") === "1") return json(409, { error: "sales_paused" });
  const { data: totalsRows, error: totalsError } = await db.rpc("web_sales_totals");
  if (totalsError) throw new Error(`web_sales_totals ${totalsError.code} ${totalsError.message}`);
  const totals = (Array.isArray(totalsRows) ? totalsRows[0] : totalsRows) as { quarter: number | string; year: number | string };
  const caps = {
    quarter: capFromEnv(Deno.env.get("STRIPE_QUARTER_CAP_PLN"), DEFAULT_CAPS.quarter),
    year: capFromEnv(Deno.env.get("STRIPE_YEAR_CAP_PLN"), DEFAULT_CAPS.year),
  };
  const blocked = salesBlock({ quarter: Number(totals.quarter), year: Number(totals.year) }, WEB_PLANS[plan].amount, caps);
  if (blocked) {
    console.warn("stripe: sprzedaż wstrzymana – pułap", blocked, totals);
    return json(409, { error: "sales_paused" });
  }

  const form = checkoutForm({ plan, userId: data.user.id, email: data.user.email, appUrl, consentAt: new Date() });
  const response = await fetch(`${STRIPE_API}/checkout/sessions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${stripeKey}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const session = (await response.json().catch(() => null)) as { url?: string; error?: { message?: string } } | null;
  if (!response.ok || !session?.url) {
    console.error("stripe: Checkout Session", response.status, session?.error?.message ?? "");
    return json(502, { error: "stripe" });
  }
  console.log("stripe: checkout", plan, data.user.id);
  return json(200, { url: session.url });
}

// ── 2. webhook ──

interface StripeEvent {
  id?: string;
  type?: string;
  created?: number;
  data?: { object?: unknown };
}

async function webhook(db: SupabaseClient, payload: string, signature: string, secret: string): Promise<Response> {
  if (!(await verifyStripeSignature(payload, signature, secret, Math.floor(Date.now() / 1000)))) {
    return json(400, { error: "signature" });
  }
  const event = JSON.parse(payload) as StripeEvent;
  const type = event.type ?? "";
  const object = event.data?.object;

  if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
    const session = object as StripeCheckoutSession;
    // płatność, która dojdzie później (Przelewy24 bywa asynchroniczne) – poczekamy na async_payment_succeeded
    if (type === "checkout.session.completed" && session.payment_status !== "paid") {
      console.log("stripe: płatność w toku", session.id, session.payment_status);
      return json(200, { ok: true, pending: true });
    }
    const result = paidSession(session, new Date((event.created ?? Date.now() / 1000) * 1000));
    if (!result.ok) {
      // nie z naszej strony (np. link płatności z panelu) albo nieopłacona – nic do nadania, nie ponawiaj
      console.warn("stripe: sesja pominięta", session.id, result.reason);
      return json(200, { ok: true, skipped: result.reason });
    }
    const p = result.payment;
    const { data, error } = await db.rpc("record_web_payment", {
      p_session: p.sessionId,
      p_user: p.userId,
      p_plan: p.plan,
      p_amount: p.amount,
      p_currency: p.currency,
      p_payment_intent: p.paymentIntent,
      p_livemode: p.livemode,
      p_consent_at: p.consentAt,
      p_until: p.until,
      p_days: p.days,
      p_event: type,
    });
    if (error) throw new Error(`record_web_payment ${error.code} ${error.message}`);
    if (data === null) console.warn("stripe: płatność bez konta (usunięte?) – do zwrotu", p.sessionId, p.paymentIntent);
    else console.log("stripe: Premium", p.plan, p.userId, data);
    return json(200, { ok: true });
  }

  if (type === "checkout.session.async_payment_failed") {
    console.log("stripe: płatność odrzucona", (object as StripeCheckoutSession).id);
    return json(200, { ok: true });
  }

  if (type === "charge.refunded" || type === "charge.dispute.created") {
    const intent = revokedPaymentIntent(type, object as StripeChargeLike);
    if (!intent) {
      console.log("stripe: zwrot częściowy – Premium zostaje", type);
      return json(200, { ok: true });
    }
    const reason = type === "charge.refunded" ? "refund" : "dispute";
    const { data, error } = await db.rpc("refund_web_payment", { p_payment_intent: intent, p_reason: reason });
    if (error) throw new Error(`refund_web_payment ${error.code} ${error.message}`);
    console.log("stripe:", reason, intent, data ?? "bez konta / już odwołana");
    return json(200, { ok: true });
  }

  return json(200, { ok: true, ignored: type });
}
