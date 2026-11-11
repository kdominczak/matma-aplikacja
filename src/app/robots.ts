import type { MetadataRoute } from "next";

// robots.txt wersji internetowej – plik statyczny z buildu (eksport statyczny: `force-static`).
export const dynamic = "force-static";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(APP_URL ? { sitemap: `${APP_URL}/sitemap.xml`, host: APP_URL } : {}),
  };
}
