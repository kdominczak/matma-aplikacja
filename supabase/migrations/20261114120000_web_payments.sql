-- Płatności na stronie (Stripe Checkout → funkcja serwerowa `stripe` → record_web_payment). docs/platnosci-stripe.md
--
-- Trzecie źródło Premium obok premium_until (polecenia, kody) i purchase_until (Google Play przez RevenueCat).
-- Zakup na stronie NIE pisze do entitlements: każda płatność to wiersz web_payments z własną datą końca Premium,
-- a premium_until_of() bierze największą z nieodwołanych. Dzięki temu:
--   • synchronizacja RevenueCat (nadpisuje purchase_until) nie skasuje zakupu ze strony i odwrotnie,
--   • zwrot jednej płatności odbiera dokładnie ją (refund_web_payment), reszta zostaje,
--   • ten sam webhook przysłany dwa razy nic nie zmienia (session_id unique),
--   • suma przychodu w kwartale i w roku (web_sales_totals) pilnuje limitu działalności nierejestrowanej.
--
-- Wiersze płatności zostają po usunięciu konta (user_id → null, bez e-maila i danych płatnika): to dowód sprzedaży
-- do ewidencji i podatku (Ordynacja podatkowa – 5 lat) i podstawa limitu przychodu. Dane płatnika ma Stripe.
-- Wszystko tylko dla service_role (funkcja `stripe`) – uczeń widzi wynik wyłącznie przez account_status().

create table if not exists public.web_payments (
  id bigint generated always as identity primary key,
  -- id Checkout Session (cs_…) – jedna sesja = jedna płatność, powtórzony webhook nic nie dopisze
  session_id text not null unique,
  payment_intent text unique,
  user_id uuid references auth.users (id) on delete set null,
  plan text not null,
  amount integer not null check (amount > 0),
  currency text not null default 'pln',
  livemode boolean not null default false,
  -- chwila zaznaczenia zgody na natychmiastowy dostęp i utratę prawa odstąpienia (z metadanych sesji)
  consent_at timestamptz,
  paid_at timestamptz not null default now(),
  premium_until timestamptz not null,
  refunded_at timestamptz,
  refund_reason text
);

create index if not exists web_payments_user_idx on public.web_payments (user_id) where refunded_at is null;
create index if not exists web_payments_paid_idx on public.web_payments (paid_at);
alter table public.web_payments enable row level security;
revoke all on public.web_payments from anon, authenticated;

-- Koniec Premium z trzech źródeł (null = nigdy nie miał). greatest() pomija null.
create or replace function public.premium_until_of(p_user uuid)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(
    (select greatest(e.premium_until, e.purchase_until) from public.entitlements e where e.user_id = p_user),
    (select max(w.premium_until) from public.web_payments w where w.user_id = p_user and w.refunded_at is null)
  )
$$;

revoke all on function public.premium_until_of(uuid) from public, anon, authenticated;

-- Opłacona płatność ze strony. p_until – koniec pakietu sezonowego; p_days – plan na dni, doliczany do trwającego
-- Premium (z dowolnego źródła), żeby kupione dni nie przepadły pod poleceniami albo innym zakupem.
-- Konto usunięte w trakcie płatności: płatność zostaje zapisana bez konta (do zwrotu), wynik null.
-- Zwraca koniec Premium konta po zapisie.
create or replace function public.record_web_payment(
  p_session text,
  p_user uuid,
  p_plan text,
  p_amount integer,
  p_currency text,
  p_payment_intent text,
  p_livemode boolean,
  p_consent_at timestamptz,
  p_until timestamptz,
  p_days integer,
  p_event text
)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := p_user;
  v_until timestamptz;
  v_existing uuid;
begin
  if p_until is null and coalesce(p_days, 0) <= 0 then
    raise exception 'Płatność bez okresu Premium' using errcode = '22023';
  end if;
  -- ta sama sesja drugi raz (webhook ponowiony, completed + async_payment_succeeded) – bez zmian
  select w.user_id into v_existing from public.web_payments w where w.session_id = p_session;
  if found then
    return case when v_existing is null then null else public.premium_until_of(v_existing) end;
  end if;

  if v_user is not null and not exists (select 1 from auth.users u where u.id = v_user) then
    v_user := null;
  end if;
  -- równoległe webhooki tego samego konta liczą doliczenie po kolei
  if v_user is not null then
    perform pg_advisory_xact_lock(hashtext('web_payments:' || v_user::text));
  end if;

  v_until := coalesce(
    p_until,
    greatest(now(), coalesce(case when v_user is null then null else public.premium_until_of(v_user) end, now())) + make_interval(days => p_days)
  );

  insert into public.web_payments (session_id, payment_intent, user_id, plan, amount, currency, livemode, consent_at, premium_until)
  values (p_session, p_payment_intent, v_user, p_plan, p_amount, p_currency, coalesce(p_livemode, false), p_consent_at, v_until)
  on conflict (session_id) do nothing;

  if v_user is null then
    return null;
  end if;
  insert into public.purchase_events (user_id, event_type, product, purchase_until)
  values (v_user, 'stripe:' || coalesce(p_event, 'payment'), 'web_' || p_plan, v_until);
  return public.premium_until_of(v_user);
end;
$$;

revoke all on function public.record_web_payment(text, uuid, text, integer, text, text, boolean, timestamptz, timestamptz, integer, text)
  from public, anon, authenticated;
grant execute on function public.record_web_payment(text, uuid, text, integer, text, text, boolean, timestamptz, timestamptz, integer, text)
  to service_role;

-- Pełny zwrot albo spór (chargeback): płatność przestaje dawać Premium i nie liczy się do przychodu.
-- Zwraca konto, którego dotyczyła (null = nieznana płatność albo już odwołana).
create or replace function public.refund_web_payment(p_payment_intent text, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_plan text;
begin
  update public.web_payments w
     set refunded_at = now(), refund_reason = p_reason
   where w.payment_intent = p_payment_intent and w.refunded_at is null
  returning w.user_id, w.plan into v_user, v_plan;
  if v_user is not null then
    insert into public.purchase_events (user_id, event_type, product, purchase_until)
    values (v_user, 'stripe:' || coalesce(p_reason, 'refund'), 'web_' || v_plan, null);
  end if;
  return v_user;
end;
$$;

revoke all on function public.refund_web_payment(text, text) from public, anon, authenticated;
grant execute on function public.refund_web_payment(text, text) to service_role;

-- Przychód ze strony (grosze, płatności produkcyjne bez zwróconych) w bieżącym kwartale i roku, czas polski.
-- Funkcja `stripe` sprawdza go przed każdą nową płatnością (limit działalności nierejestrowanej).
create or replace function public.web_sales_totals()
returns table (quarter bigint, year bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(sum(w.amount) filter (
      where (w.paid_at at time zone 'Europe/Warsaw') >= date_trunc('quarter', now() at time zone 'Europe/Warsaw')
    ), 0)::bigint,
    coalesce(sum(w.amount), 0)::bigint
  from public.web_payments w
  where w.livemode and w.refunded_at is null
    and (w.paid_at at time zone 'Europe/Warsaw') >= date_trunc('year', now() at time zone 'Europe/Warsaw')
$$;

revoke all on function public.web_sales_totals() from public, anon, authenticated;
grant execute on function public.web_sales_totals() to service_role;
