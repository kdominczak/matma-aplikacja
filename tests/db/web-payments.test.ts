// Płatności na stronie (migracja 20261114120000_web_payments.sql): Premium z płatności Stripe, idempotencja webhooka,
// zwroty, niezależność od Google Play (RevenueCat) i przychód do limitu działalności nierejestrowanej.
import { beforeEach, describe, expect, it } from "vitest";
import { createTestDb, userId, type TestDb } from "./harness";

let t: TestDb;
const A = userId(31);
const B = userId(32);

beforeEach(async () => {
  t = await createTestDb();
  await t.createUser(A);
  await t.createUser(B);
});

interface Pay {
  session: string;
  user: string | null;
  plan?: string;
  amount?: number;
  intent?: string | null;
  livemode?: boolean;
  until?: string | null;
  days?: number | null;
}

/** Wywołanie jak z funkcji `stripe` (service_role). */
async function record(p: Pay) {
  const rows = await t.as<{ until: string | null }>(
    "service_role",
    null,
    `select public.record_web_payment($1, $2, $3, $4, 'pln', $5, $6, now(), $7, $8, 'checkout.session.completed') as until`,
    [p.session, p.user, p.plan ?? "pass", p.amount ?? 8900, p.intent ?? null, p.livemode ?? true, p.until ?? null, p.days ?? null],
  );
  return rows[0].until ? new Date(rows[0].until) : null;
}

const premiumOf = async (id: string) => {
  const rows = await t.as<{ premium_until: string | null }>("authenticated", id, `select premium_until from public.account_status()`);
  return rows[0].premium_until ? new Date(rows[0].premium_until) : null;
};

const totals = async () =>
  (await t.as<{ quarter: string; year: string }>("service_role", null, `select * from public.web_sales_totals()`)).map((r) => ({
    quarter: Number(r.quarter),
    year: Number(r.year),
  }))[0];

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
const DAY = 86_400_000;

describe("Premium z płatności na stronie", () => {
  it("opłacony pakiet daje Premium do końca sezonu – widać je w account_status i w limicie AI", async () => {
    const seasonEnd = inDays(200);
    const until = await record({ session: "cs_1", user: A, until: seasonEnd, intent: "pi_1" });
    expect(until!.getTime()).toBe(Date.parse(seasonEnd));
    expect((await premiumOf(A))!.getTime()).toBe(until!.getTime());
    const quota = await t.as<{ premium: boolean }>("authenticated", A, `select * from public.consume_ai_quota()`);
    expect(quota[0].premium).toBe(true);
    expect(await premiumOf(B)).toBeNull();
  });

  it("ten sam webhook drugi raz (albo completed + async_payment_succeeded) nic nie dopisuje", async () => {
    const first = await record({ session: "cs_1", user: A, plan: "days30", amount: 2900, days: 30, intent: "pi_1" });
    const second = await record({ session: "cs_1", user: A, plan: "days30", amount: 2900, days: 30, intent: "pi_1" });
    expect(second!.getTime()).toBe(first!.getTime());
    expect(await t.admin(`select 1 from public.web_payments`)).toHaveLength(1);
    expect(await totals()).toEqual({ quarter: 2900, year: 2900 });
  });

  it("dni dolicza się do trwającego Premium z każdego źródła (kody, Google Play, wcześniejszy zakup)", async () => {
    await t.admin(`select public.grant_premium($1, 10, 'admin')`, [A]);
    const until = await record({ session: "cs_1", user: A, plan: "days30", amount: 2900, days: 30 });
    expect(Math.round((until!.getTime() - Date.now()) / DAY)).toBe(40);
    const again = await record({ session: "cs_2", user: A, plan: "days30", amount: 2900, days: 30 });
    expect(Math.round((again!.getTime() - Date.now()) / DAY)).toBe(70);
  });

  it("zwrot odbiera Premium tylko z tej płatności i zmniejsza przychód; drugi zwrot nic nie robi", async () => {
    await record({ session: "cs_1", user: A, until: inDays(100), intent: "pi_1" });
    await record({ session: "cs_2", user: A, plan: "days30", amount: 2900, days: 30, intent: "pi_2" });
    const refund = (intent: string) =>
      t.as<{ user: string | null }>("service_role", null, `select public.refund_web_payment($1, 'refund') as user`, [intent]);

    expect((await refund("pi_1"))[0].user).toBe(A);
    // została płatność 30-dniowa doliczona do pakietu: 100 + 30 dni
    expect(Math.round(((await premiumOf(A))!.getTime() - Date.now()) / DAY)).toBe(130);
    expect(await totals()).toEqual({ quarter: 2900, year: 2900 });
    expect((await refund("pi_1"))[0].user).toBeNull();
    await refund("pi_2");
    expect(await premiumOf(A)).toBeNull();
    expect(await totals()).toEqual({ quarter: 0, year: 0 });
  });

  it("synchronizacja Google Play (nadpisuje purchase_until) nie kasuje zakupu ze strony – i odwrotnie", async () => {
    const web = await record({ session: "cs_1", user: A, until: inDays(100) });
    await t.as("service_role", null, `select public.set_purchase_premium($1, null, null, 'EXPIRATION')`, [A]);
    expect((await premiumOf(A))!.getTime()).toBe(web!.getTime());

    await t.as("service_role", null, `select public.set_purchase_premium($1, $2, 'monthly', 'RENEWAL')`, [B, inDays(30)]);
    await record({ session: "cs_2", user: B, intent: "pi_2", until: inDays(10) });
    await t.as("service_role", null, `select public.refund_web_payment('pi_2', 'refund')`);
    expect(Math.round(((await premiumOf(B))!.getTime() - Date.now()) / DAY)).toBe(30);
  });

  it("konto usunięte przed webhookiem: płatność zapisana bez konta (do zwrotu), liczy się do przychodu", async () => {
    const ghost = userId(99);
    expect(await record({ session: "cs_1", user: ghost, until: inDays(100) })).toBeNull();
    expect(await t.admin(`select user_id from public.web_payments`)).toEqual([{ user_id: null }]);
    expect(await totals()).toEqual({ quarter: 8900, year: 8900 });
  });

  it("usunięcie konta zostawia płatność (dowód sprzedaży) bez powiązania z osobą", async () => {
    await record({ session: "cs_1", user: A, until: inDays(100) });
    await t.admin(`delete from auth.users where id = $1`, [A]);
    expect(await t.admin(`select user_id, amount from public.web_payments`)).toEqual([{ user_id: null, amount: 8900 }]);
    expect(await totals()).toEqual({ quarter: 8900, year: 8900 });
  });

  it("płatność bez okresu Premium jest odrzucana", async () => {
    expect(
      await t.errorCode("service_role", null, `select public.record_web_payment('cs_x', $1, 'pass', 8900, 'pln', null, true, now(), null, null, 'x')`, [A]),
    ).toBe("22023");
  });
});

describe("przychód do limitu działalności nierejestrowanej", () => {
  it("liczy tylko płatności produkcyjne z bieżącego kwartału i roku (czas polski)", async () => {
    await record({ session: "cs_live", user: A, until: inDays(100) });
    await record({ session: "cs_test", user: A, until: inDays(100), livemode: false });
    await record({ session: "cs_old_q", user: B, until: inDays(100) });
    await record({ session: "cs_last_year", user: B, until: inDays(100) });
    // jedna płatność na początku roku (poprzedni kwartał, chyba że dziś jest I kwartał), jedna rok temu
    await t.admin(
      `update public.web_payments set paid_at = (date_trunc('year', now() at time zone 'Europe/Warsaw') + interval '1 hour') at time zone 'Europe/Warsaw' where session_id = 'cs_old_q'`,
    );
    await t.admin(`update public.web_payments set paid_at = now() - interval '400 days' where session_id = 'cs_last_year'`);
    const firstQuarter = (await t.admin<{ q: number }>(`select extract(quarter from now() at time zone 'Europe/Warsaw')::int as q`))[0].q === 1;
    expect(await totals()).toEqual({ quarter: firstQuarter ? 17_800 : 8_900, year: 17_800 });
  });
});

describe("dostęp", () => {
  it("uczeń nie zapisze płatności, nie odwoła jej, nie odczyta tabeli ani przychodu", async () => {
    expect(
      await t.errorCode("authenticated", A, `select public.record_web_payment('cs_x', $1, 'pass', 8900, 'pln', null, true, now(), now() + interval '1 year', null, 'x')`, [A]),
    ).toBe("42501");
    expect(await t.errorCode("authenticated", A, `select public.refund_web_payment('pi_1', 'refund')`)).toBe("42501");
    expect(await t.errorCode("authenticated", A, `select * from public.web_sales_totals()`)).toBe("42501");
    expect(await t.errorCode("authenticated", A, `select * from public.web_payments`)).toBe("42501");
    expect(await t.errorCode("anon", null, `select * from public.web_sales_totals()`)).toBe("42501");
  });
});
