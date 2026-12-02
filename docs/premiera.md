# Premiera matEZmatyka – strona internetowa

Stan na 2.12.2026. Najpierw tylko strona (Cloudflare Pages), aplikacja mobilna później. Kod jest gotowy; poniżej wszystko, co trzeba zrobić na kontach i w panelach – po kolei. Szczegóły techniczne: `docs/wdrozenie-web.md` (strona), `docs/wdrozenie.md` (Supabase), `docs/platnosci-stripe.md` (płatności).

Legenda: **[Ty]** – wymaga Twojego konta albo decyzji, **[Claude]** – zrobię w terminalu, gdy dasz znać.

## 1. Teraz (bez domeny)

1. **[Ty] Wznów projekty Supabase.** Oba (produkcja `nnpgwnxfqsjsdgtitobe` i test `hewatagpzhxhuoaqckih`) są wstrzymane – darmowy plan usypia projekt po 7 dniach bez ruchu. Panel Supabase → projekt → **Restore**. Decyzja: przed premierą przejść na **Pro (25 $/mies.)** – projekt nie zaśnie, są codzienne kopie bazy i wyższe limity. Na darmowym planie przy realnym ruchu uczniów projekt nie zaśnie, ale nie ma kopii zapasowych.
2. **[Claude] Produkcja Supabase** po wznowieniu: migracje (`npm run db:status`, potem `db:push:test` → `db:push:prod`), funkcje (`ai`, `stripe`), maile z nową nazwą (`npm run auth:emails -- --push test`, potem `prod`). Każdy krok na produkcji – po Twoim „ok”.
3. **[Claude] `main` ← `web-first`** – czyste przesunięcie (bez konfliktów), Cloudflare buduje produkcję z `main`. Przed tym uprzedź Oskara.
4. **[Ty] Uzupełnij dane w `src/data/legal.ts`**: adres administratora do korespondencji (`address` – teraz pusty, bo poprzedni był wymyślony; RODO art. 13 – bez niego `build:web` pod domeną się nie zacznie, podgląd `*.pages.dev` tylko ostrzega), e-mail kontaktowy (docelowo `kontakt@matezmatyka.pl`), dane sprzedawcy (`seller` – imię i nazwisko osoby z kontem Stripe; bez nich płatności się nie włączą).
5. **[Ty] Prawnik**: regulamin (`/regulamin`) i polityka prywatności (`/prywatnosc`) to projekty – do przejrzenia przed sprzedażą.

## 2. Domena (np. `matezmatyka.pl`)

1. **[Ty]** Kup domenę; najprościej od razu w Cloudflare (Registrar) – DNS i HTTPS bez konfiguracji.
2. **[Ty]** Cloudflare → Workers & Pages → Create → Pages → Connect to Git → to repozytorium. Ustawienia i zmienne: `docs/wdrozenie-web.md` §1–2 (`NEXT_PUBLIC_APP_URL=https://matezmatyka.pl`).
3. **[Ty]** Pages → Custom domains → domena.
4. **[Ty]** Supabase → Authentication → URL Configuration: Site URL i Redirect URLs na domenę (`docs/wdrozenie-web.md` §4).
5. **[Ty]** Google Cloud → ekran zgody OAuth: nazwa **matEZmatyka**, logo (`public/icons/icon-512.png`), domena; klient „Web”: origin `https://matezmatyka.pl`.
6. **[Ty]** Poczta na domenie (np. Cloudflare Email Routing → przekierowanie `kontakt@` na Gmaila; nadawca maili z kodem – SMTP, `scripts/auth-emails/`).
7. **[Ty, opcjonalnie]** Cloudflare Web Analytics – liczy odwiedziny bez cookies (bez banera). Włączenie w panelu Pages, kod nie jest potrzebny.

## 3. Płatności (etap 3 – gdy będzie konto Stripe)

Konto Stripe → klucz `sk_test_…` dla Claude → test całej ścieżki na projekcie testowym (`docs/platnosci-stripe.md` §3.4) → klucze live i `NEXT_PUBLIC_WEB_PAYMENTS=stripe` w Cloudflare. Do tego czasu strona pokazuje Premium jako „wkrótce”.

## 4. Dzień premiery

- [ ] Wdrożenie z `main` zielone, strona pod domeną, `https://matezmatyka.pl/sitemap.xml` i `/robots.txt` z właściwym adresem.
- [ ] Nowe konto e-mailem (kod przychodzi, nazwa matEZmatyka w temacie), logowanie Google.
- [ ] Gość: strona startowa → „Zacznij za darmo” → powitanie → plan; uczeń po odświeżeniu – od razu ekran główny.
- [ ] Arkusz CKE do końca, wynik w działach, karta wyniku – link prowadzi na domenę.
- [ ] Korepetytor: pytanie z kontem (limit 5 dziennie).
- [ ] Telefon: „Dodaj do ekranu głównego” – ikona Σ, otwiera się bez paska przeglądarki.
- [ ] Podgląd linku (Messenger/WhatsApp): obraz i tytuł matEZmatyka.
- [ ] Google Search Console: dodaj domenę i mapę strony.

## 5. Pierwsze 48 godzin

- Supabase → Logs (auth, funkcje `ai`/`stripe`), Reports – błędy i limity.
- Groq – zużycie i limity (korepetytor); w razie awarii działa zapasowy dostawca `FALLBACK_*`, jeśli ustawiony.
- Zgłoszenia na e-mail kontaktowy.
- Cofnięcie: Cloudflare Pages → Deployments → poprzednie wdrożenie → **Rollback** (sekundy).

## Znane ograniczenia na start

- Tylko lokalnie (Windows): Next.js zapisuje pliki wstępnego ładowania ekranów z ukośnikiem Windowsa (`__next.!KGFwcCk\arkusze\__PAGE__.txt` zamiast `__next.!KGFwcCk.arkusze.__PAGE__.txt`), więc w lokalnym podglądzie konsola pokazuje 404. Cloudflare buduje na Linuksie – tam nazwy są poprawne. Next.js 16.4.6 od 2.12.2026.
- Wydajność (Lighthouse, telefon, z kompresją jak na Cloudflare): strona startowa 70, dostępność 100, SEO 100; najcięższa jest lista arkuszy (czeka na dane arkuszy CKE).
