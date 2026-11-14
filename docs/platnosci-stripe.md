# Płatności na stronie – Stripe (działalność nierejestrowana)

Stan na 14.11.2026. Kod jest gotowy i przetestowany, sprzedaż włącza się dopiero po krokach z sekcji 3. **To nie jest porada prawna ani podatkowa.** Opis zebrałem z przepisów i dokumentacji Stripe; punkty oznaczone ⚠️ warto potwierdzić w Krajowej Informacji Skarbowej (sekcja 2.6), zanim sprzedaż urośnie.

## 1. Jak to działa

```
/premium (strona) ── token ucznia, { plan, consent: true } ──▶ funkcja `stripe`
    sprawdza: konto z e-mailem, zgoda, pułap przychodu (web_sales_totals)
    tworzy Checkout Session (cena z WEB_PLANS, PLN) ◀── { url }
przeglądarka ──▶ strona płatności Stripe (BLIK / Przelewy24 / karta) ──▶ /premium/?platnosc=ok
Stripe ── webhook (podpis Stripe-Signature) ──▶ funkcja `stripe`
    checkout.session.completed (paid) / async_payment_succeeded ─▶ record_web_payment → Premium
    charge.refunded (pełny) / charge.dispute.created            ─▶ refund_web_payment → Premium odebrane
/premium po powrocie: odpytuje account_status(), aż Premium się pojawi
```

| Element | Plik |
| --- | --- |
| Cennik, podpis webhooka, formularz Checkout, pułap sprzedaży | `supabase/functions/_shared/stripe.ts` (testy `tests/stripe.test.ts`) |
| Funkcja serwerowa (płatność + webhook) | `supabase/functions/stripe/index.ts` |
| Tabela płatności, Premium z płatności, zwroty, przychód | `supabase/migrations/20261114120000_web_payments.sql` (testy `tests/db/web-payments.test.ts`) |
| Ekran zakupu na stronie | `WebBuySection` w `src/components/premium/PremiumView.tsx`, `src/lib/web-checkout.ts` |
| Ewidencja sprzedaży i limit (SQL do panelu) | `supabase/admin/sprzedaz.sql` |
| Sprzedawca w regulaminie | `LEGAL.seller` w `src/data/legal.ts` |

Zasady:
- **Premium nadaje tylko podpisany webhook.** Powrót przeglądarki na `?platnosc=ok` niczego nie nadaje – strona tylko czeka.
- **Każda płatność to osobny wiersz `web_payments`** (nie kolumna w `entitlements`): synchronizacja Google Play nie skasuje zakupu ze strony, zwrot odbiera dokładnie tę jedną płatność, powtórzony webhook nic nie zmienia (`session_id` unique).
- **Płatności jednorazowe.** Pakiet maturalny działa do 31 maja (`seasonEnd`). „30 dni” dolicza się do końca trwającego Premium (z poleceń, Google Play albo wcześniejszego zakupu). Nic się samo nie odnawia – BLIK i Przelewy24 w Stripe nie obsługują zwykłych płatności cyklicznych.
- **Ceny wybiera serwer** (`WEB_PLANS`): 89 zł pakiet maturalny, 29 zł za 30 dni. ⚠️ To moja propozycja – decyzja produktowa (`docs/blueprint-styczen.md` 1.5). Zmiana ceny = `WEB_PLANS` + `supabase functions deploy stripe --no-verify-jwt` + nowy build strony.
- **W aplikacji na Androida nie ma przycisku ani linku do płatności na stronie** (zasady Google Play). Premium kupione na stronie działa w aplikacji, bo liczy je serwer.
- **Sprzedaż sama się zatrzymuje** przed limitem działalności nierejestrowanej (sekcja 2.2) – uczeń widzi „sprzedaż chwilowo wstrzymana” i drogę do kodów.

## 2. Działalność nierejestrowana – co z niej wynika

### 2.1 Kto jest sprzedawcą

Działalność nierejestrowaną prowadzi **jedna osoba fizyczna** (art. 5 ustawy – Prawo przedsiębiorców). Nie da się jej prowadzić „we dwóch” – wspólna sprzedaż dwóch osób to w praktyce spółka cywilna, a ta wymaga rejestracji. Dlatego:

- sprzedawcą jest **ta osoba, na którą zakładacie konto Stripe** (jej dane, jej rachunek bankowy do wypłat, jej PIT),
- wpiszcie ją w `LEGAL.seller` (`src/data/legal.ts`). Bez tego regulamin pokazuje brak, a `npm run build:web` z `NEXT_PUBLIC_WEB_PAYMENTS=stripe` się nie zacznie,
- warunek: ta osoba **nie prowadziła działalności gospodarczej w ostatnich 60 miesiącach**,
- podział pieniędzy między Was to Wasza umowa wewnętrzna (np. darowizna albo umowa o dzieło) – ⚠️ do ustalenia, ma skutki podatkowe po stronie drugiej osoby.

`LEGAL.controller` (administrator danych, obaj) zostaje bez zmian – to osobna rola z RODO.

### 2.2 Limit przychodu

- **2026: 10 813,50 zł przychodu w kwartale** (225% minimalnego wynagrodzenia 4806 zł). Przychód to kwota należna od kupujących: cena brutto, bez odejmowania prowizji Stripe. Zwrot ją zmniejsza.
- Po przekroczeniu limitu działalność staje się zwykłą działalnością gospodarczą od dnia przekroczenia – trzeba w ciągu 7 dni złożyć wniosek do CEIDG (i od tego dnia płacić ZUS).
- **Pilnuje tego kod:** funkcja `stripe` przed każdą płatnością sumuje opłacone płatności produkcyjne bez zwrotów (`web_sales_totals()`, czas polski) i odmawia, gdy nowa sprzedaż przekroczyłaby pułap. Domyślne pułapy (`DEFAULT_CAPS`):
  - **10 000 zł na kwartał** – 813,50 zł zapasu na płatności już rozpoczęte i na sprzedaż poza stroną (np. kody przedsprzedażowe za przelew – one też są przychodem, a funkcja ich nie widzi!),
  - **20 000 zł na rok** – próg kasy fiskalnej (2.5).
- Zmiana pułapu (w złotych): `supabase secrets set STRIPE_QUARTER_CAP_PLN=… STRIPE_YEAR_CAP_PLN=…`. **Od 1.01.2027 limit zmieni się razem z minimalnym wynagrodzeniem** – sprawdź nową kwotę i popraw `QUARTER_LIMIT_2026`/pułap.
- Ręczne wstrzymanie sprzedaży: `supabase secrets set STRIPE_SALES_PAUSED=1` (wznowienie: `supabase secrets unset STRIPE_SALES_PAUSED`).

### 2.3 Ewidencja sprzedaży

Przy zwolnieniu z VAT trzeba prowadzić **ewidencję sprzedaży za każdy dzień** (art. 109 ust. 1 ustawy o VAT): data, kwota sprzedaży z dnia, narastająco w miesiącu. Gotowe zestawienie: `supabase/admin/sprzedaz.sql`, zapytanie 1 (SQL Editor produkcji → Download CSV). Najprościej: raz w tygodniu dopisać do jednego arkusza (Google Sheets) i trzymać 5 lat. Wystarczy forma elektroniczna.

### 2.4 Podatek dochodowy i VAT

- **PIT:** przychód z działalności nierejestrowanej wykazuje się raz w roku w **PIT-36** (do 30 kwietnia następnego roku), jako „inne źródła”. Koszty to m.in. prowizje Stripe (lista w panelu Stripe → Reports) i np. koszty serwerów, jeśli płaci je sprzedawca. Podatek według skali (12%, kwota wolna 30 000 zł łącznie z innymi dochodami). W ciągu roku bez zaliczek.
- **VAT:** sprzedawca korzysta ze **zwolnienia podmiotowego** (art. 113 ust. 1 – do 200 000 zł sprzedaży rocznie). Nie rejestruje się do VAT, ceny są końcowe (tekst `LEGAL.sellerVatNote` w regulaminie). Sprzedaż usług elektronicznych konsumentom z innych krajów UE poniżej 10 000 euro rocznie rozlicza się jak krajową.
- **ZUS:** brak składek.

### 2.5 Kasa fiskalna ⚠️

Sprzedaż osobom prywatnym do **20 000 zł rocznie** nie wymaga kasy. Powyżej tego progu obowiązek kasy może nie dotyczyć usług elektronicznych opłaconych przez bank lub instytucję płatniczą, jeśli z ewidencji widać, za co i od kogo była płatność – ale to zależy od dokładnego brzmienia rozporządzenia o zwolnieniach z kas. **Dlatego domyślny pułap roczny to 20 000 zł**. Zanim go podniesiesz – zapytaj KIS (2.6).

### 2.6 Gdzie zapytać za darmo

- **Krajowa Informacja Skarbowa:** 22 330 03 30 (komórki), 801 055 055 (stacjonarne), pn–pt 8–18. Pytania: (1) czy przy działalności nierejestrowanej sprzedającej dostęp do aplikacji przez Stripe (BLIK/karta) obowiązuje kasa fiskalna powyżej 20 000 zł; (2) jak udokumentować podział przychodu z drugą osobą.
- Dla pewności na piśmie: **interpretacja indywidualna** (wniosek ORD-IN, 40 zł).
- Rachunek na żądanie kupującego: sprzedawca **musi** go wystawić (art. 87 Ordynacji podatkowej) – wzór: imię i nazwisko sprzedawcy, data, „Dostęp Premium do aplikacji Matma – pakiet …”, kwota, „sprzedawca zwolniony z VAT, art. 113 ust. 1”. Dane płatności: `supabase/admin/sprzedaz.sql`, zapytanie 3.

### 2.7 Prawa konsumenta (już w kodzie)

- **Zgoda na natychmiastowy dostęp i utratę prawa odstąpienia** (art. 38 ust. 1 pkt 13 ustawy o prawach konsumenta) – pole wyboru przed płatnością (`PURCHASE_CONSENT_TEXT`). Serwer bez niej nie tworzy płatności, chwila zgody zapisuje się w metadanych płatności (`consent_at`).
- **Potwierdzenie na trwałym nośniku** (art. 21) – e-mail ze Stripe po płatności. Opis płatności (`receiptDescription`) zawiera nazwę pakietu, okres, potwierdzenie zgody i link do regulaminu. **Wymaga włączenia e-maili w panelu Stripe** (3.1, krok 5).
- Regulamin: § 1 ust. 3 (sprzedawca), § 7 ust. 2–6 (pakiety, płatność, zawarcie umowy, rachunek), § 8 i § 9 (zwroty i reklamacje płatności na stronie). Polityka prywatności: Stripe jako odbiorca, przechowywanie danych o płatnościach 5 lat.
- ⚠️ Kupujący to często osoby niepełnoletnie (16–18 lat). Drobne umowy w bieżących sprawach życia codziennego mogą zawierać same (art. 20 Kodeksu cywilnego); przy 89 zł to raczej mieści się w tej granicy, ale gdy rodzic zgłosi zakup bez zgody – po prostu zwróć pieniądze (zwrot w panelu = Premium odebrane automatycznie).

## 3. Uruchomienie

### 3.1 Konto Stripe

1. dashboard.stripe.com → załóż konto na **osobę, która jest sprzedawcą** (2.1). Kraj: Polska, typ: **Individual / osoba fizyczna**. Stripe poprosi o dane osobowe, PESEL, dokument tożsamości i rachunek bankowy do wypłat.
   ⚠️ Umowa Stripe dla Polski mówi o „business” i jednoosobowych działalnościach. Osoba bez wpisu w CEIDG zwykle przechodzi jako „Individual”, ale **Stripe może odmówić albo wstrzymać wypłaty do weryfikacji**. Plan B – sekcja 5.
2. Dane działalności: adres strony `https://<domena>`, opis: „Dostęp Premium do aplikacji do nauki matematyki przed maturą (korepetytor AI, ocena rozwiązań), płatność jednorazowa”. Opis na wyciągu (statement descriptor): `MATMA PREMIUM`. E-mail wsparcia: `LEGAL.contactEmail`.
3. Settings → Payment methods: włącz **BLIK**, **Przelewy24** i **Cards**. Kod nie wpisuje metod na sztywno – Checkout pokaże te, które są włączone i pasują do PLN.
4. Settings → Branding: ikona, kolor akcentu `#d4af37`, tło `#111827` – strona płatności w kolorach aplikacji.
5. Settings → Customer emails: włącz **Successful payments** i **Refunds**. To jest potwierdzenie zakupu wymagane przez prawo (2.7).
6. Developers → Webhooks → Add endpoint:
   - URL: `https://<projekt>.supabase.co/functions/v1/stripe`
   - zdarzenia: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`, `charge.dispute.created`
   - skopiuj **Signing secret** (`whsec_…`).
   Osobny endpoint w trybie testowym (projekt testowy Supabase) i produkcyjnym.

### 3.2 Baza i funkcja

```sh
npm run db:push:test                       # migracja 20261114120000_web_payments.sql – najpierw test
npx supabase secrets set --project-ref hewatagpzhxhuoaqckih \
  STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... APP_URL=https://<podgląd albo domena>
npx supabase functions deploy stripe --no-verify-jwt --project-ref hewatagpzhxhuoaqckih
# po teście (3.4) to samo na produkcji: db:push:prod, sekrety live (sk_live_…, whsec_… z endpointu live), deploy
```

`--no-verify-jwt` jest konieczne: webhook Stripe nie ma tokenu Supabase (token ucznia funkcja sprawdza sama). `APP_URL` to adres strony bez ukośnika na końcu – tam Stripe odsyła ucznia po płatności (nie bierzemy go z przeglądarki).

### 3.3 Strona

Cloudflare Pages → Settings → Variables: `NEXT_PUBLIC_WEB_PAYMENTS` = `stripe` (Production i Preview), potem Retry deployment. Bez tej zmiennej ekran Premium na stronie mówi „wkrótce” i kieruje do kodów (tak jest teraz). Build sprawdza, czy jest sprzedawca (`LEGAL.seller`).

### 3.4 Test przed produkcją (tryb testowy Stripe, projekt testowy Supabase)

- [ ] Konto z e-mailem → `/premium/` → pakiet → zgoda → „Zapłać 89 zł” → strona Stripe w kolorach aplikacji, BLIK / Przelewy24 / karta.
- [ ] Karta testowa `4242 4242 4242 4242` → powrót → „Premium jest aktywne” w kilka sekund; w `web_payments` wiersz z `consent_at`, w `purchase_events` – `stripe:checkout.session.completed`.
- [ ] BLIK i Przelewy24 w trybie testowym (strona testowa Stripe pozwala wybrać sukces/porażkę) – P24 może przyjść jako `async_payment_succeeded`.
- [ ] Przerwanie płatności → „Płatność przerwana – nic nie zostało pobrane”.
- [ ] E-mail z potwierdzeniem: nazwa pakietu, okres, zdanie o zgodzie, link do regulaminu.
- [ ] Panel Stripe → Refund (pełny) → Premium znika (`refunded_at` ustawione). Zwrot częściowy – Premium zostaje.
- [ ] Panel Stripe → Webhooks → endpoint → „Resend” tego samego zdarzenia → nic się nie dubluje.
- [ ] `STRIPE_QUARTER_CAP_PLN=1` → kolejna próba: „sprzedaż chwilowo wstrzymana”; potem `unset`.
- [ ] W aplikacji na Androida (`npm run android`) ekran Premium **nie** pokazuje płatności na stronie.

## 4. Na co dzień

| Sytuacja | Co zrobić |
| --- | --- |
| Zwrot (odstąpienie, reklamacja, rodzic) | Panel Stripe → Payments → płatność → Refund. Premium odbierze webhook. |
| Spór / chargeback | Premium odbierane automatycznie (`charge.dispute.created`). Odpowiedz w panelu Stripe w terminie. |
| „Zapłaciłem, a nie mam Premium” | `supabase/admin/sprzedaz.sql` zapytanie 3 (po e-mailu) + logi funkcji `stripe` w panelu Supabase. Brak wiersza → panel Stripe → Webhooks → ponów zdarzenie. |
| Płatność bez konta (konto usunięte przed webhookiem) | zapytanie 4 → zwrot w panelu Stripe. |
| Ewidencja | zapytanie 1, co tydzień do arkusza. |
| Prośba o rachunek | 2.6 – wzór rachunku. |
| Koniec kwartału | zapytanie 2 – ile zostało do limitu. |
| Styczeń 2027 | nowy limit kwartalny (minimalne wynagrodzenie 2027) → pułap i `QUARTER_LIMIT_2026`. |

## 5. Plan B, gdy Stripe nie przyjmie osoby bez działalności

1. **Jednoosobowa działalność gospodarcza (CEIDG, online, za darmo).** Kod się nie zmienia – tylko `LEGAL.seller` (firma, NIP) i konto Stripe na firmę. „Ulga na start”: 6 miesięcy bez składek społecznych (składka zdrowotna jest). Przy sprzedaży powyżej limitu i tak tu dojdziecie.
2. **Pośrednik „merchant of record”** (np. Lemon Squeezy, Paddle). To on jest sprzedawcą wobec ucznia: wystawia dokumenty, rozlicza VAT, obsługuje zwroty, a Wy rozliczacie wypłaty od niego. Mniej formalności, wyższe prowizje, BLIK i Przelewy24 zwykle niedostępne. Wymaga nowej funkcji webhooka – baza (`record_web_payment`, `refund_web_payment`) zostaje bez zmian.
3. Do tego czasu – **kody podarunkowe** (`supabase/admin/kody.sql`) sprzedawane ręcznie (przelew, BLIK na telefon). To też przychód do limitu i do ewidencji.
