// Zakup na stronie po stronie klienta (src/lib/web-checkout.ts): błędy funkcji `stripe`, powrót ze Stripe, włącznik.
import { describe, expect, it } from "vitest";
import { checkoutErrorFrom, checkoutErrorMessage, checkoutReturn, webCheckoutEnabled, type CheckoutError } from "@/lib/web-checkout";

describe("błędy funkcji stripe → komunikat", () => {
  it("kody HTTP i błędów serwera", () => {
    expect(checkoutErrorFrom(401, "auth")).toBe("auth");
    expect(checkoutErrorFrom(403, "email_required")).toBe("email_required");
    expect(checkoutErrorFrom(409, "sales_paused")).toBe("sales_paused");
    expect(checkoutErrorFrom(400, "consent_required")).toBe("failed");
    expect(checkoutErrorFrom(502, "stripe")).toBe("failed");
  });

  it("każdy błąd przed płatnością mówi uczniowi, co zrobić", () => {
    const errors: CheckoutError[] = ["auth", "email_required", "sales_paused", "network", "failed"];
    for (const error of errors) expect(checkoutErrorMessage(error).length).toBeGreaterThan(20);
    expect(checkoutErrorMessage("failed")).toContain("nie zostały pobrane");
  });
});

describe("powrót ze strony płatności", () => {
  it("rozpoznaje sukces i przerwanie, resztę pomija", () => {
    expect(checkoutReturn("?platnosc=ok")).toBe("ok");
    expect(checkoutReturn("?platnosc=anulowano")).toBe("cancelled");
    expect(checkoutReturn("?platnosc=cokolwiek")).toBeNull();
    expect(checkoutReturn("")).toBeNull();
  });
});

describe("włącznik", () => {
  it("bez NEXT_PUBLIC_WEB_PAYMENTS=stripe i poza przeglądarką płatność na stronie jest wyłączona", () => {
    expect(webCheckoutEnabled()).toBe(false);
  });
});
