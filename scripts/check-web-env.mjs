// Sprawdzenie zmiennych przed buildem wersji internetowej (Cloudflare Pages: polecenie budowania `npm run build:web`).
// Zmienne NEXT_PUBLIC_* trafiają do kodu przy buildzie – brak albo literówka wychodzi dopiero u ucznia, dlatego build
// strony bez nich się nie zaczyna. Wczytuje .env* tak jak Next.js (@next/env), więc lokalnie działa też .env.production.local.
import { readFileSync } from "node:fs";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), false);

const errors = [];
const warnings = [];

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
if (!appUrl) {
  errors.push("NEXT_PUBLIC_APP_URL – publiczny adres strony, np. https://matezmatyka.pl (bez ukośnika na końcu).");
} else {
  let url = null;
  try {
    url = new URL(appUrl);
  } catch {
    errors.push(`NEXT_PUBLIC_APP_URL „${appUrl}” to nie jest adres URL.`);
  }
  if (url) {
    if (url.protocol !== "https:") errors.push(`NEXT_PUBLIC_APP_URL musi zaczynać się od https:// (jest „${appUrl}”).`);
    if (/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) errors.push("NEXT_PUBLIC_APP_URL nie może wskazywać na localhost – linki-wyzwania trafiają do znajomych.");
    if (appUrl.endsWith("/") || url.pathname !== "/" || url.search || url.hash) {
      errors.push(`NEXT_PUBLIC_APP_URL to sam adres strony, bez ścieżki i ukośnika na końcu (jest „${appUrl}”, powinno być „${url.origin}”).`);
    }
    if (url.hostname.endsWith(".pages.dev")) warnings.push("NEXT_PUBLIC_APP_URL wskazuje na adres *.pages.dev – po podpięciu domeny zmień go na domenę, żeby linki nie zmieniły się po starcie.");
  }
}

for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]) {
  if (!process.env[name]) errors.push(`${name} – bez niego strona nie ma konta, kopii postępu ani korepetytora AI.`);
}
if (process.env.NEXT_PUBLIC_SUPABASE_URL && !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(process.env.NEXT_PUBLIC_SUPABASE_URL)) {
  warnings.push(`NEXT_PUBLIC_SUPABASE_URL „${process.env.NEXT_PUBLIC_SUPABASE_URL}” nie wygląda jak adres projektu Supabase (https://<projekt>.supabase.co).`);
}
if (process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY) warnings.push("NEXT_PUBLIC_REVENUECAT_ANDROID_KEY jest ustawiony – na stronie i tak nie działa (zakupy tylko w aplikacji na Androida); można go usunąć z ustawień strony.");
if (!process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID) warnings.push("Brak NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID – na stronie nie będzie logowania przez Google (zostaje e-mail).");
if (process.env.GROQ_API_KEY) warnings.push("GROQ_API_KEY jest w zmiennych buildu – nie jest tu potrzebny (klucz Groq jest tylko w sekretach Supabase). Usuń go z ustawień strony.");

const webPayments = process.env.NEXT_PUBLIC_WEB_PAYMENTS ?? "";
if (webPayments && webPayments !== "stripe") errors.push(`NEXT_PUBLIC_WEB_PAYMENTS „${webPayments}” – dozwolona wartość to „stripe” (albo brak zmiennej = bez sprzedaży na stronie).`);
if (webPayments === "stripe") {
  // sprzedaż na stronie wymaga sprzedawcy w regulaminie (dane z src/data/legal.ts) – bez niego umowa nie wskazuje, z kim ją zawierasz
  const legal = readFileSync("src/data/legal.ts", "utf8");
  if (/\bseller:\s*""/.test(legal)) errors.push("NEXT_PUBLIC_WEB_PAYMENTS=stripe, ale w src/data/legal.ts brak sprzedawcy (`seller`) – uzupełnij go przed włączeniem płatności (docs/platnosci-stripe.md).");
}

// RODO (art. 13): administrator podaje adres do korespondencji – strona pod własną domeną nie wychodzi z luką w polityce
// prywatności; podgląd *.pages.dev tylko ostrzega
if (/\baddress:\s*""/.test(readFileSync("src/data/legal.ts", "utf8"))) {
  const message = "w src/data/legal.ts brak adresu do korespondencji (`address`) – polityka prywatności i regulamin pokazują lukę.";
  if (appUrl && !appUrl.includes(".pages.dev")) errors.push(`Strona pod domeną ${appUrl}, ale ${message}`);
  else warnings.push(`Brak adresu: ${message}`);
}

for (const warning of warnings) console.warn(`⚠ ${warning}`);
if (errors.length) {
  console.error(`\nBuild strony przerwany – ustaw zmienne (Cloudflare Pages → Settings → Variables and Secrets, albo .env.production.local):\n${errors.map((e) => `  ✗ ${e}`).join("\n")}\n`);
  process.exit(1);
}
console.log(`✓ Zmienne strony w porządku – adres: ${appUrl}`);
