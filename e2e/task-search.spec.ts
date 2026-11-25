// Szukanie w „Zadaniach”: słowo z treści zadania pokazuje listę zadań, stuknięcie otwiera dokładnie to zadanie.
import { expect, test } from "@playwright/test";
import { activeProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

test("szukanie zadania po treści i przejście do zadania", async ({ page }) => {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  const init = storageInit(activeProgress(), "light");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
  }, init);

  await page.goto("/zadania/");
  await page.getByPlaceholder("Szukaj działu lub zadania, np. trapez").fill("kąpielisko");
  await expect(page.getByRole("heading", { name: /Zadania z tym słowem: \d+/ })).toBeVisible();
  await page.screenshot({ path: "screenshots/zadania-szukaj.png" });

  await page.getByRole("region", { name: "Znalezione zadania" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/zadania\/optymalizacja\/?\?zadanie=cke-2022-grudzien-diagnostyczna-20/);
  await expect(page.getByText(/kąpieliska/).first()).toBeVisible();
});
