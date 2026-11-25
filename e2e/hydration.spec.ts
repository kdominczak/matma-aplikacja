// Kluczowe strony bez błędów w przeglądarce (np. React #418 – HTML z serwera inny niż pierwszy render). Arkusze CKE
// ładują się osobno (src/data/cke/store.ts): wszystko, co od nich zależy, musi czekać na `CkeGate`/`useCkeReady`.
import { expect, test } from "@playwright/test";

for (const path of ["/", "/zadania/", "/zadania/ciagi/", "/arkusze/", "/arkusz/cke-2024-maj/", "/dzial/ciagi/", "/wzory/", "/profil/", "/plan/", "/regulamin/", "/bledy/"]) {
  test(`bez błędów strony: ${path}`, async ({ page }) => {
    await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    await page.goto(path);
    await page.waitForTimeout(1500);
    expect(errors).toEqual([]);
  });
}
