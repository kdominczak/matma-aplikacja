import type { MetadataRoute } from "next";
import { LEGAL } from "@/data/legal";

// „Dodaj do ekranu głównego”: strona otwiera się jak aplikacja (bez paska przeglądarki). Ikony – scripts/web-icons.mjs.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${LEGAL.appName} – matura z matematyki`,
    short_name: LEGAL.appName,
    description: "Lekcje, zadania z każdego działu i oficjalne arkusze CKE – nauka do matury z matematyki.",
    lang: "pl",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b0f19",
    theme_color: "#0b0f19",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
