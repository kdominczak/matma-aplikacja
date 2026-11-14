# Wersja internetowa – Cloudflare Pages (web-first)

Stan na 11.11.2026. Od tej daty najpierw strona internetowa, aplikacja w Google Play później. Strona to ten sam kod co aplikacja (eksport statyczny `out/`), bez serwera: konto, kopia postępu i AI idą prosto do Supabase.

## 1. Projekt w Cloudflare Pages

Workers & Pages → Create → Pages → **Connect to Git** → to repozytorium.

| Ustawienie | Wartość |
| --- | --- |
| Production branch | `main` (pozostałe gałęzie budują się jako podglądy) |
| Build command | `npm run build:web` |
| Build output directory | `out` |
| Root directory | puste |
| Node.js | z pliku `.node-version` (22) – Cloudflare czyta go sam |

`npm run build:web` najpierw sprawdza zmienne (`scripts/check-web-env.mjs`) i przerywa build z opisem, czego brakuje – literówka w adresie nie wyjdzie dopiero u ucznia.

## 2. Zmienne (Settings → Variables and Secrets)

| Zmienna | Production | Preview |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | `https://<domena>` – bez ukośnika na końcu | **ta sama domena** – linki z kart wyniku zawsze prowadzą na stronę główną, także z podglądów |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://nnpgwnxfqsjsdgtitobe.supabase.co` | projekt testowy `https://hewatagpzhxhuoaqckih.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | klucz anon produkcji | klucz anon projektu testowego |
| `NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID` | klient OAuth „Web” (bez niego – tylko e-mail) | jak w Production |
| `NEXT_PUBLIC_WEB_PAYMENTS` | `stripe`, gdy sprzedaż na stronie jest gotowa (`docs/platnosci-stripe.md`); bez niej – „wkrótce” i kody | jak w Production (podgląd płaci w trybie testowym projektu testowego) |

Nie dodawaj: `GROQ_API_KEY` (klucz Groq jest tylko w sekretach Supabase) ani `NEXT_PUBLIC_REVENUECAT_ANDROID_KEY` (na stronie zakupy nie działają). Zmienne `NEXT_PUBLIC_*` wchodzą do kodu przy buildzie – po zmianie: Deployments → Retry deployment.

Lokalnie ten sam build: zmienne w `.env.production.local` (plik w `.gitignore`), potem `npm run build:web`. Zwykły `npm run build` (aplikacja na telefon, testy E2E) adresu nie wymaga – bez niego aplikacja na telefonie udostępnia sam kod arkusza.

## 3. Domena

Custom domains → Set up a custom domain → rekordy DNS w Cloudflare, HTTPS automatycznie. Dopóki domeny nie ma, można ustawić `NEXT_PUBLIC_APP_URL` na adres `*.pages.dev` (build ostrzega) – po podpięciu domeny zmień i zbuduj ponownie, zanim ktokolwiek zacznie udostępniać linki.

## 4. Logowanie na stronie (Supabase i Google)

1. Supabase → Authentication → URL Configuration: **Site URL** = `https://<domena>`, **Redirect URLs**: `https://<domena>/**` (Google wraca na stronę, z której uczeń się logował). Podglądy z logowaniem: dodaj też `https://*.<projekt>.pages.dev/**` w projekcie testowym.
2. Google Cloud → klient OAuth „Web”: Authorized JavaScript origins += `https://<domena>`; Authorized redirect URI bez zmian – `https://<projekt>.supabase.co/auth/v1/callback` (`docs/konto.md`).
3. Kody e-mail (OTP) nie potrzebują przekierowań – działają od razu.

## 5. Funkcja `ai` przed pierwszymi uczniami

Strona wysyła prompty po nowemu (wzory w blokach, „Sprawdź mój brudnopis”), ale prompt narzuca serwer – wdróż funkcję razem ze stroną:

```sh
GROQ_API_KEY=gsk_... npm run tutor:eval      # pomiar nowego promptu (raport: test-results/tutor-eval/)
npx supabase functions deploy ai --project-ref hewatagpzhxhuoaqckih   # test
npx supabase functions deploy ai                                        # produkcja
```

## 6. Co jest w buildzie strony

- `public/_headers` → `out/_headers`: HSTS, `nosniff`, zakaz osadzania w ramkach, `Referrer-Policy`, `Permissions-Policy` (kamera tylko dla strony), rok cache dla `/_next/static/*`.
- `robots.txt` i `sitemap.xml` (działy, zadania, arkusze CKE, wzory, dokumenty – ok. 90 adresów) – generowane przy buildzie z `NEXT_PUBLIC_APP_URL` (`src/app/robots.ts`, `src/app/sitemap.ts`).
- Podgląd linku (Messenger, Discord, WhatsApp): `og:title`, `og:description`, obraz `public/og.png` 1200×630. Nowy obraz po zmianie wyglądu albo hasła: `npm run build && npm run og:image`.
- Limity Pages (plan darmowy): 20 000 plików, 25 MiB na plik – eksport ma ok. 1200 plików, największy kilka MB.

## 7. Po wdrożeniu – lista kontrolna

- [ ] `https://<domena>/` się ładuje; `curl -I https://<domena>/` pokazuje `strict-transport-security`.
- [ ] Logowanie e-mailem i przez Google, wiadomość do korepetytora, odpowiedź ze wzorami w blokach.
- [ ] Arkusz → „Udostępnij wynik” → „Kopiuj link” → link `https://<domena>/arkusz/…?wyzwanie=…` otwiera ten sam arkusz z banerem wyzwania.
- [ ] Podgląd linku: wklej adres w komunikatorze – widać obraz z `og.png`.
- [ ] `https://<domena>/robots.txt` i `/sitemap.xml`; domena w Google Search Console, wysłana mapa strony.
- [ ] `/prywatnosc/` bez „[do uzupełnienia]” (podstawa przekazania danych jest w `src/data/legal.ts`).

## 8. Ograniczenia wersji internetowej (11.11.2026)

- **Zakup Premium na stronie** (14.11.2026): Stripe Checkout – BLIK, Przelewy24, karta, płatności jednorazowe; sprzedawca – osoba z działalnością nierejestrowaną. Kod gotowy, włączenie: `docs/platnosci-stripe.md` (konto Stripe, sekrety, webhook, `NEXT_PUBLIC_WEB_PAYMENTS=stripe`, sprzedawca w `LEGAL.seller`). Do tego czasu ekran Premium mówi „wkrótce” i kieruje do kodów (`supabase/admin/kody.sql`).
- **Przypomnienia** (powiadomienia lokalne) działają tylko w aplikacji.
- **Dane bez konta** leżą w pamięci przeglądarki – wyczyszczenie danych strony je kasuje; ekran ustawień zachęca do konta (kopia w chmurze).
- **Udostępnianie karty wyniku**: w przeglądarkach telefonów systemowe okno (Web Share z obrazem), na komputerze link do schowka i „Zapisz obraz”.
