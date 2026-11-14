// Czysta logika płatności na stronie (supabase/functions/_shared/stripe.ts): podpis webhooka, formularz Checkout,
// opłacona sesja → Premium, zwroty i pułap sprzedaży działalności nierejestrowanej.
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  capFromEnv,
  checkoutForm,
  DEFAULT_CAPS,
  formatPln,
  isWebPlan,
  paidSession,
  parseSignatureHeader,
  QUARTER_LIMIT_2026,
  revokedPaymentIntent,
  salesBlock,
  verifyStripeSignature,
  WEB_PLANS,
} from "../supabase/functions/_shared/stripe";

const SECRET = "whsec_test_secret";
const USER = "0f8fad5b-d9cb-469f-a165-70867728950e";
const sign = (payload: string, t: number, secret = SECRET) => createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");

describe("podpis webhooka (Stripe-Signature)", () => {
  const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const t = 1_800_000_000;

  it("przyjmuje poprawny podpis (ten sam algorytm co biblioteka Stripe)", async () => {
    expect(await verifyStripeSignature(payload, `t=${t},v1=${sign(payload, t)}`, SECRET, t + 10)).toBe(true);
  });

  it("przy zmianie sekretu wystarczy jeden pasujący podpis v1", async () => {
    const header = `t=${t},v1=${sign(payload, t, "whsec_old")},v1=${sign(payload, t)},v0=zzz`;
    expect(await verifyStripeSignature(payload, header, SECRET, t)).toBe(true);
  });

  it("odrzuca zmienioną treść, inny sekret, brak nagłówka i stary znacznik czasu", async () => {
    const header = `t=${t},v1=${sign(payload, t)}`;
    expect(await verifyStripeSignature(payload.replace("evt_1", "evt_2"), header, SECRET, t)).toBe(false);
    expect(await verifyStripeSignature(payload, header, "whsec_inny", t)).toBe(false);
    expect(await verifyStripeSignature(payload, null, SECRET, t)).toBe(false);
    expect(await verifyStripeSignature(payload, header, "", t)).toBe(false);
    // powtórzenie przechwyconego zdarzenia po 10 minutach
    expect(await verifyStripeSignature(payload, header, SECRET, t + 600)).toBe(false);
  });

  it("czyta nagłówek tylko z t i co najmniej jednym v1", () => {
    expect(parseSignatureHeader("t=5,v1=ab,v1=cd")).toEqual({ timestamp: 5, signatures: ["ab", "cd"] });
    expect(parseSignatureHeader("v1=ab")).toBeNull();
    expect(parseSignatureHeader("t=5,v0=ab")).toBeNull();
    expect(parseSignatureHeader("")).toBeNull();
  });
});

describe("formularz Checkout Session", () => {
  const consentAt = new Date("2026-11-14T10:00:00Z");
  const form = checkoutForm({ plan: "pass", userId: USER, email: "uczen@example.com", appUrl: "https://matma.example", consentAt });

  it("cena i nazwa z cennika serwera, PLN, płatność jednorazowa", () => {
    expect(form.get("mode")).toBe("payment");
    expect(form.get("line_items[0][price_data][currency]")).toBe("pln");
    expect(form.get("line_items[0][price_data][unit_amount]")).toBe(String(WEB_PLANS.pass.amount));
    expect(form.get("line_items[0][price_data][product_data][name]")).toBe(WEB_PLANS.pass.name);
    expect(form.get("line_items[0][quantity]")).toBe("1");
    // metody płatności z panelu Stripe (BLIK, Przelewy24, karta) – nie wpisujemy ich na sztywno
    expect([...form.keys()].some((key) => key.startsWith("payment_method_types"))).toBe(false);
  });

  it("konto, plan i zgoda w metadanych – webhook nadaje Premium bez pytania przeglądarki", () => {
    expect(form.get("client_reference_id")).toBe(USER);
    expect(form.get("metadata[user_id]")).toBe(USER);
    expect(form.get("metadata[plan]")).toBe("pass");
    expect(form.get("metadata[consent_at]")).toBe(consentAt.toISOString());
    expect(form.get("customer_email")).toBe("uczen@example.com");
  });

  it("potwierdzenie e-mail od Stripe zawiera treść zgody i link do regulaminu (trwały nośnik)", () => {
    expect(form.get("payment_intent_data[receipt_email]")).toBe("uczen@example.com");
    const description = form.get("payment_intent_data[description]")!;
    expect(description).toContain(WEB_PLANS.pass.name);
    expect(description).toContain("utratę prawa odstąpienia");
    expect(description).toContain("https://matma.example/regulamin/");
    expect(checkoutForm({ plan: "days30", userId: USER, email: null, appUrl: "https://m.pl", consentAt }).get("payment_intent_data[description]")).toContain("na 30 dni");
  });

  it("powrót na /premium/ strony z wynikiem; sesja wygasa po ponad 30 minutach (minimum Stripe)", () => {
    expect(form.get("success_url")).toBe("https://matma.example/premium/?platnosc=ok");
    expect(form.get("cancel_url")).toBe("https://matma.example/premium/?platnosc=anulowano");
    const expires = Number(form.get("expires_at")) - consentAt.getTime() / 1000;
    expect(expires).toBeGreaterThan(30 * 60);
    expect(expires).toBeLessThanOrEqual(24 * 3600);
  });
});

describe("opłacona sesja → płatność do zapisania", () => {
  const paidAt = new Date("2026-11-14T10:00:00Z");
  const session = {
    id: "cs_test_1",
    client_reference_id: USER,
    metadata: { user_id: USER, plan: "pass", consent_at: "2026-11-14T09:59:00.000Z" },
    amount_total: 8900,
    currency: "pln",
    payment_intent: "pi_1",
    payment_status: "paid",
    livemode: true,
  };

  it("pakiet maturalny działa do końca sezonu, w którym go opłacono", () => {
    const result = paidSession(session, paidAt);
    expect(result).toEqual({
      ok: true,
      payment: {
        sessionId: "cs_test_1",
        userId: USER,
        plan: "pass",
        amount: 8900,
        currency: "pln",
        paymentIntent: "pi_1",
        livemode: true,
        consentAt: "2026-11-14T09:59:00.000Z",
        until: "2027-05-31T22:00:00.000Z",
        days: null,
      },
    });
    // opłacony w maju – do 31 maja tego roku
    const may = paidSession(session, new Date("2027-05-20T10:00:00Z"));
    expect(may.ok && may.payment.until).toBe("2027-05-31T22:00:00.000Z");
  });

  it("plan na dni nie ma daty – doliczenie do trwającego Premium liczy baza", () => {
    const result = paidSession({ ...session, metadata: { ...session.metadata, plan: "days30" }, amount_total: 2900 }, paidAt);
    expect(result.ok && result.payment).toMatchObject({ plan: "days30", until: null, days: 30 });
  });

  it("pomija sesje nieopłacone, bez konta, z obcym planem albo w innej walucie", () => {
    expect(paidSession({ ...session, payment_status: "unpaid" }, paidAt)).toEqual({ ok: false, reason: "not_paid:unpaid" });
    expect(paidSession({ ...session, metadata: { plan: "pass" }, client_reference_id: "ktos" }, paidAt)).toEqual({ ok: false, reason: "no_user" });
    expect(paidSession({ ...session, metadata: { ...session.metadata, plan: "lifetime" } }, paidAt)).toEqual({ ok: false, reason: "no_plan" });
    expect(paidSession({ ...session, currency: "eur" }, paidAt)).toEqual({ ok: false, reason: "bad_amount" });
    expect(paidSession({ ...session, id: undefined }, paidAt)).toEqual({ ok: false, reason: "no_id" });
  });

  it("konto z client_reference_id, gdy metadanych brak (wielkość liter bez znaczenia)", () => {
    const result = paidSession({ ...session, metadata: { plan: "pass" }, client_reference_id: USER.toUpperCase() }, paidAt);
    expect(result.ok && result.payment.userId).toBe(USER);
  });
});

describe("zwroty i spory", () => {
  it("pełny zwrot i spór odbierają Premium, zwrot częściowy – nie", () => {
    expect(revokedPaymentIntent("charge.refunded", { payment_intent: "pi_1", refunded: true })).toBe("pi_1");
    expect(revokedPaymentIntent("charge.refunded", { payment_intent: "pi_1", refunded: false, amount_refunded: 500 })).toBeNull();
    expect(revokedPaymentIntent("charge.dispute.created", { payment_intent: "pi_1" })).toBe("pi_1");
    expect(revokedPaymentIntent("charge.refunded", { refunded: true })).toBeNull();
    expect(revokedPaymentIntent("charge.succeeded", { payment_intent: "pi_1" })).toBeNull();
  });
});

describe("pułap sprzedaży (działalność nierejestrowana)", () => {
  it("domyślny pułap kwartalny zostawia zapas pod limitem 2026", () => {
    expect(QUARTER_LIMIT_2026).toBe(1_081_350); // 225% × 4806 zł
    expect(DEFAULT_CAPS.quarter).toBeLessThan(QUARTER_LIMIT_2026);
  });

  it("blokuje sprzedaż, która przekroczyłaby pułap kwartału albo roku", () => {
    const caps = { quarter: 10_000, year: 30_000 };
    expect(salesBlock({ quarter: 1_100, year: 1_100 }, 8_900, caps)).toBeNull();
    expect(salesBlock({ quarter: 1_101, year: 1_101 }, 8_900, caps)).toBe("quarter");
    expect(salesBlock({ quarter: 0, year: 21_101 }, 8_900, caps)).toBe("year");
  });

  it("pułap z sekretu w złotych, zły zapis → domyślny", () => {
    expect(capFromEnv("10000", 1)).toBe(1_000_000);
    expect(capFromEnv("10 813,50", 1)).toBe(1_081_350);
    expect(capFromEnv("", 7)).toBe(7);
    expect(capFromEnv(undefined, 7)).toBe(7);
    expect(capFromEnv("dużo", 7)).toBe(7);
  });
});

describe("cennik", () => {
  it("ceny w złotych do wyświetlenia", () => {
    expect(formatPln(8900)).toBe("89 zł");
    expect(formatPln(2999)).toBe("29,99 zł");
    expect(formatPln(2905)).toBe("29,05 zł");
  });

  it("rozpoznaje tylko plany z cennika", () => {
    expect(isWebPlan("pass")).toBe(true);
    expect(isWebPlan("days30")).toBe(true);
    expect(isWebPlan("toString")).toBe(false);
    expect(isWebPlan(undefined)).toBe(false);
  });
});
