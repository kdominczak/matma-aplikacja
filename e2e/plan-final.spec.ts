// Finisz: w ostatnich 14 dniach przed maturą karta planu na ekranie głównym pokazuje baner i skrót do arkusza.
import { expect, test } from "@playwright/test";
import { activeProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

test("finisz – baner na karcie planu i przejście do arkuszy", async ({ page }) => {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  await page.clock.setFixedTime(new Date("2027-04-28T10:00:00+02:00"));
  const init = storageInit(activeProgress(), "light");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
  }, init);

  await page.goto("/");
  const banner = page.getByText("Finisz przed maturą.");
  await expect(banner).toBeVisible();
  await banner.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "screenshots/plan-finisz.png" });
  await page.getByRole("link", { name: "Arkusz na czas" }).click();
  await expect(page).toHaveURL(/\/arkusze\/?$/);
});
