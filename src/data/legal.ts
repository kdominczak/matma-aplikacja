// Dane do regulaminu (/regulamin), polityki prywatności (/prywatnosc) i strony usuwania konta (/usun-konto).
// RODO wymaga wskazania administratora danych i kontaktu; Google Play – nazwy aplikacji i dewelopera
// takiej jak w sklepie. Puste pola strony oznaczają jako brakujące.

export const LEGAL = {
  /**
   * Nazwa marki (od 2.12.2026): w tekście „matEZmatyka”, w adresach i nazwach kont małymi literami („matezmatyka”).
   * Ta sama nazwa w Google Play, gdy aplikacja tam trafi.
   */
  appName: "matEZmatyka",
  /** Administrator danych (współadministratorzy): imiona i nazwiska albo nazwa firmy. */
  controller: "Kacper Domińczak i Oskar Piskulak",
  /** Adres do korespondencji administratora (RODO, art. 13). */
  // do uzupełnienia przed premierą: prawdziwy adres do korespondencji (pusty = strony pokazują brak)
  address: "",
  /**
   * Sprzedawca Premium na stronie internetowej (płatności Stripe) – JEDNA osoba fizyczna prowadząca działalność nierejestrowaną
   * (art. 5 Prawa przedsiębiorców), ta, na którą założone jest konto Stripe: imię i nazwisko. Pusta wartość = brak na stronie
   * regulaminu, a `npm run build:web` z NEXT_PUBLIC_WEB_PAYMENTS=stripe się nie zacznie. Po rejestracji firmy: firma i NIP.
   */
  seller: "",
  /** Informacja podatkowa przy cenach na stronie (działalność nierejestrowana: zwolnienie z VAT, art. 113 ust. 1 ustawy o VAT). */
  sellerVatNote: "Sprzedawca korzysta ze zwolnienia z VAT (art. 113 ust. 1 ustawy o VAT) – podana cena jest ceną końcową.",
  /** E-mail do spraw danych osobowych (wnioski o dostęp, usunięcie, sprzeciw). */
  contactEmail: "matma.aplikacja@gmail.com",
  /** Region serwerów Supabase (Project Settings → General: eu-west-1). */
  serverRegion: "Irlandia (UE)",
  /**
   * Podstawa przekazania danych do USA (Groq, RevenueCat, Cloudflare; Stripe przekazuje dane do Stripe, Inc. w USA na tej samej podstawie) – art. 44–46 RODO. Sprawdzone 11.11.2026 w opublikowanych
   * umowach powierzenia (DPA), które są częścią warunków usług: Groq – standardowe klauzule umowne (SCC, decyzja 2021/914, moduł 2/3),
   * RevenueCat – SCC (moduł 2/3), Cloudflare – SCC oraz certyfikacja EU-U.S. Data Privacy Framework. Nowy dostawca spoza EOG albo zmiana
   * DPA = sprawdzić ponownie. Pusta wartość jest widoczna na stronie jako brak.
   */
  transferBasis:
    "standardowe klauzule umowne przyjęte przez Komisję Europejską (decyzja wykonawcza Komisji (UE) 2021/914, art. 46 ust. 2 lit. c RODO), zawarte w umowach powierzenia przetwarzania danych, które są częścią warunków świadczenia usług tych firm; Cloudflare dodatkowo uczestniczy w programie EU-U.S. Data Privacy Framework, objętym decyzją Komisji Europejskiej stwierdzającą odpowiedni stopień ochrony danych (art. 45 RODO)",
  /** Po ilu dniach znikają automatyczne kopie zapasowe bazy (Supabase – zależnie od planu, maks. 7 dni). */
  backupRetentionDays: 7,
  /** Na odpowiedź na wniosek mailowy RODO daje miesiąc – obiecujemy tyle samo. */
  requestDays: 30,
  /** Data ostatniej zmiany polityki (RRRR-MM-DD). */
  updatedAt: "2026-11-14",
  /** Data ostatniej zmiany regulaminu (RRRR-MM-DD). Zmiana regulaminu = nowa data + informacja w aplikacji z wyprzedzeniem. */
  termsUpdatedAt: "2026-11-14",
  /** Ile dni mamy na odpowiedź na reklamację (ustawa o prawach konsumenta: 14 dni). */
  complaintDays: 14,
};

/** Komunikat przy arkuszach, na ekranie głównym i w Premium – nie sugerujemy powiązania z CKE (zadania CKE podajemy ze źródłem). */
export const CKE_DISCLAIMER = "Aplikacja ma charakter edukacyjny i nie jest powiązana z Centralną Komisją Egzaminacyjną (CKE).";

/**
 * Zgoda przed zakupem Premium (pole wyboru na ekranie Premium, § 7 regulaminu): żądanie natychmiastowego dostępu
 * i przyjęcie do wiadomości utraty prawa odstąpienia (ustawa o prawach konsumenta, art. 38 ust. 1 pkt 13).
 */
export const PURCHASE_CONSENT_TEXT =
  "Chcę, żeby Premium zaczęło działać od razu po zakupie. Wiem, że przez to tracę prawo do odstąpienia od umowy w ciągu 14 dni.";
