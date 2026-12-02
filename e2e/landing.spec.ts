// Strona startowa pod „/”: gość widzi ją bez menu aplikacji, „Zacznij za darmo” prowadzi do powitania,
// a uczeń z postępem od razu widzi swój ekran główny (strona startowa schowana przed pierwszym malowaniem).
// Zrzuty: screenshots/start-telefon.png, screenshots/start-komputer.png.
import { expect, test } from "@playwright/test";
import { activeProgress, storageInit } from "./fixtures";

test.beforeEach(async ({ page }) => {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
});

test("gość: strona startowa, potem powitanie", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Matura z matmy");
  await expect(page.getByRole("navigation", { name: "Główna nawigacja" })).toHaveCount(0);
  await page.screenshot({ path: "screenshots/start-telefon.png", fullPage: true });

  await page.getByRole("button", { name: /Zacznij za darmo/ }).first().click();
  await expect(page.getByRole("dialog").getByRole("heading")).toHaveText("15 minut dziennie wystarczy");

  // po „Zacznij” strona startowa już nie wraca
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: /Matura z matmy/ })).toHaveCount(0);
});

test("gość na komputerze – zrzut", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({ path: "screenshots/start-komputer.png", fullPage: true });
});

test("uczeń z postępem: od razu ekran główny, strona startowa niewidoczna", async ({ page }) => {
  const init = storageInit(activeProgress(), "light");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
  }, init);
  await page.goto("/");
  // jeszcze przed hydratacją: klasa z <head> chowa stronę startową
  expect(await page.evaluate(() => document.documentElement.classList.contains("app-user"))).toBe(true);
  await expect(page.getByText("Plan na dziś").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /Matura z matmy/ })).toHaveCount(0);
});
