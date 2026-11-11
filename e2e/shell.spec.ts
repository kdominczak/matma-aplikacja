// Powłoka aplikacji (AppShell): przejście między zakładkami montuje nowy ekran dokładnie raz.
// Wcześniej AnimatePresence trzymał przez chwilę stary kontener z już nową treścią – każdy ekran renderował się
// i uruchamiał efekty dwa razy (na słabszych telefonach widać to jako przycięcie przy zmianie zakładki).
import { expect, test } from "@playwright/test";
import { activeProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

test("zmiana zakładki montuje nowy ekran raz – w DOM nigdy nie ma dwóch kopii strony", async ({ page }) => {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  const init = storageInit(activeProgress(), "dark");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
    localStorage.setItem("theme", data.theme);
  }, init);
  await page.goto("/zadania/");
  await expect(page.getByRole("heading", { level: 1, name: "Zadania" })).toBeVisible();

  // największa liczba nagłówków <h1> widzianych naraz podczas przejść (każdy ekran ma jeden)
  await page.evaluate(() => {
    const w = window as unknown as { maxHeadings: number };
    w.maxHeadings = document.querySelectorAll("h1").length;
    new MutationObserver(() => {
      w.maxHeadings = Math.max(w.maxHeadings, document.querySelectorAll("h1").length);
    }).observe(document.body, { childList: true, subtree: true });
  });

  const tabs = [
    ["Arkusze", "Arkusze"],
    ["Korepetytor", "Korepetytor AI"],
    ["Profil", "Profil"],
    ["Zadania", "Zadania"],
  ] as const;
  for (const [tab, heading] of tabs) {
    await page.getByRole("link", { name: tab, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
  expect(await page.evaluate(() => (window as unknown as { maxHeadings: number }).maxHeadings)).toBe(1);
});
