-- Sprzedaż na stronie (Stripe) – ewidencja i pilnowanie limitu działalności nierejestrowanej. docs/platnosci-stripe.md
-- Uruchamiaj w SQL Editorze projektu PRODUKCYJNEGO (tylko odczyt). Kwoty w złotych, czas polski, bez płatności testowych.
--
-- Ewidencja sprzedaży (działalność nierejestrowana, art. 109 ust. 1 ustawy o VAT): za każdy dzień, w którym była sprzedaż,
-- kwota sprzedaży z tego dnia i narastająco od początku miesiąca. Przepisz/eksportuj (Download CSV) na koniec każdego dnia
-- sprzedaży albo przynajmniej regularnie – ewidencję prowadzi się na bieżąco. Zwrot pomniejsza sprzedaż w dniu zwrotu.

-- 1) Ewidencja dzienna (bieżący i poprzedni miesiąc)
with ruch as (
  select (paid_at at time zone 'Europe/Warsaw')::date as dzien, amount as grosze
  from public.web_payments where livemode
  union all
  select (refunded_at at time zone 'Europe/Warsaw')::date, -amount
  from public.web_payments where livemode and refunded_at is not null
),
dni as (
  select dzien, sum(grosze) as grosze from ruch
  where dzien >= date_trunc('month', (now() at time zone 'Europe/Warsaw') - interval '1 month')
  group by dzien
)
select
  dzien as "data",
  to_char(grosze / 100.0, 'FM999G990D00') as "sprzedaż dnia (zł)",
  to_char(sum(grosze) over (partition by date_trunc('month', dzien) order by dzien) / 100.0, 'FM999G990D00') as "narastająco w miesiącu (zł)"
from dni
order by dzien;

-- 2) Limit: przychód w kwartale i w roku (to samo liczy funkcja `stripe` przed każdą płatnością – web_sales_totals)
select
  to_char(quarter / 100.0, 'FM999G990D00') as "kwartał (zł)",
  to_char(1081350 / 100.0, 'FM999G990D00') as "limit kwartału 2026 (zł)",
  to_char(year / 100.0, 'FM999G990D00') as "rok (zł)"
from public.web_sales_totals();

-- 3) Pojedyncze płatności z ostatnich 60 dni (do reklamacji, zwrotów i rachunków na żądanie)
select
  to_char(paid_at at time zone 'Europe/Warsaw', 'YYYY-MM-DD HH24:MI') as zaplacono,
  plan,
  to_char(amount / 100.0, 'FM990D00') as "kwota (zł)",
  payment_intent,
  user_id,
  (select u.email from auth.users u where u.id = w.user_id) as email,
  to_char(premium_until at time zone 'Europe/Warsaw', 'YYYY-MM-DD') as premium_do,
  refunded_at is not null as zwrot,
  refund_reason
from public.web_payments w
where livemode and paid_at > now() - interval '60 days'
order by paid_at desc;

-- 4) Płatności bez konta. Konto usunięte PRZED webhookiem (premium nie zostało nadane – w logach funkcji „płatność bez konta”)
--    → zwróć w panelu Stripe (Payments → payment_intent → Refund). Konto usunięte później przez ucznia → nic nie rób.
select paid_at, plan, amount, payment_intent from public.web_payments where user_id is null and refunded_at is null order by paid_at desc;
