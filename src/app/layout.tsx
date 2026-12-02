import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import BackgroundServices from "@/components/layout/BackgroundServices";
import { PremiumUnlockedHost } from "@/components/premium/PremiumUnlockedModal";
import { LEGAL } from "@/data/legal";
import { LANDING_INIT_SCRIPT } from "@/lib/landing-script";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

// Graphite Glass: Inter – treść i wzory obok tekstu (czytelny przy małych rozmiarach), Outfit – nagłówki i duże liczby
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin", "latin-ext"] });

/** Publiczny adres strony (Cloudflare Pages, docs/wdrozenie-web.md) – podstawa adresów w podglądach linków. */
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;
const DESCRIPTION =
  "Matura z matematyki: zadania z każdego działu, arkusze CKE z kluczem, szacowany wynik na tle progu i korepetytor AI. Poziom podstawowy i rozszerzony.";

const HOME_TITLE = `${LEGAL.appName} – matura z matematyki`;

export const metadata: Metadata = {
  // podstrony podają sam tytuł ekranu („Arkusze”) – nazwa dokleja się tu, w jednym miejscu
  title: { default: HOME_TITLE, template: `%s – ${LEGAL.appName}` },
  description: DESCRIPTION,
  applicationName: LEGAL.appName,
  icons: { apple: "/icons/apple-touch-icon.png" },
  // iPhone: po „Dodaj do ekranu początkowego” – pełny ekran z nazwą marki
  appleWebApp: { capable: true, title: LEGAL.appName, statusBarStyle: "black-translucent" },
  ...(APP_URL
    ? {
        // podgląd linku (Messenger, Discord, WhatsApp) – także linku-wyzwania z kartą wyniku
        metadataBase: new URL(APP_URL),
        openGraph: {
          type: "website",
          locale: "pl_PL",
          siteName: LEGAL.appName,
          title: HOME_TITLE,
          description: DESCRIPTION,
          images: [{ url: "/og.png", width: 1200, height: 630, alt: HOME_TITLE }],
        },
        twitter: { card: "summary_large_image", title: HOME_TITLE, description: DESCRIPTION, images: ["/og.png"] },
      }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // bez blokady powiększania – na stronie internetowej to wymóg dostępności (słabowidzący przybliżają tekst);
  // brudnopis ma własne szczypanie (touch-action na płótnie), a WebView Androida i tak nie powiększa strony
  viewportFit: "cover", // pozwala używać env(safe-area-inset-*) przy notchu
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f19" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: klasę `dark` dokłada skrypt przed hydratacją
    <html lang="pl" className={`${inter.variable} ${outfit.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* uczeń (postęp na urządzeniu) – strona startowa dla gości schowana przed pierwszym malowaniem */}
        <script dangerouslySetInnerHTML={{ __html: LANDING_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full font-sans">
        <BackgroundServices />
        {/* pasek stanu telefonu: grafit w obu motywach, treść przewija się pod nim, a nie pod godziną (w przeglądarce wysokość 0) */}
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[env(safe-area-inset-top)] bg-[#0b0f19]" />
        {children}
        <PremiumUnlockedHost />
      </body>
    </html>
  );
}
