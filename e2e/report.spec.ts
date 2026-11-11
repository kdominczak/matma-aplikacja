// Raport maturalny (/raport): wejście z ekranu głównego i z Profilu, przedział wyniku, działy według punktów
// do zdobycia, arkusze. Nowy uczeń – „Zbieramy dane”, ale działy już uszeregowane według wagi na maturze.
import { expect, test, type Page } from "@playwright/test";
import { activeProgress, examAttempts, freshProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

async function prepare(page: Page, progress: object, attempts: object[] = []) {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  const init = { ...storageInit(progress, "dark"), attempts: attempts.length ? JSON.stringify(attempts) : null };
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
    localStorage.setItem("theme", data.theme);
    if (data.attempts) localStorage.setItem("CapacitorStorage.exam-attempts.v1", data.attempts);
  }, init);
}

test("aktywny uczeń: z kafla wyniku do raportu – przedział, najbliższy krok, działy i arkusze", async ({ page }) => {
  await prepare(page, activeProgress(), examAttempts());
  await page.goto("/");
  await page.getByRole("link", { name: /Szacowany wynik: pewne/ }).click();
  await expect(page).toHaveURL(/\/raport\//);
  await expect(page.getByRole("heading", { level: 1, name: "Raport maturalny" })).toBeVisible();
  // dolny pasek: raport należy do Profilu
  await expect(page.getByRole("link", { name: "Profil", exact: true })).toHaveAttribute("aria-current", "page");

  const hero = page.getByRole("region", { name: "Szacowany wynik" });
  await expect(hero).toContainText("pewne 7 pkt");
  await expect(hero).toContainText("w zasięgu 33 pkt");
  await expect(hero).toContainText("próg zdania 15 pkt");

  // najbliższy krok prowadzi do zadań działu z największą liczbą punktów do zdobycia
  const next = page.getByRole("link", { name: /Najwięcej zyskasz tutaj/ });
  await expect(next).toHaveAttribute("href", /\/zadania\/[a-z-]+\/$/);

  const topics = page.getByRole("region", { name: "Gdzie są Twoje punkty" }).getByRole("listitem");
  await expect(topics).toHaveCount(8);
  await page.getByRole("button", { name: /Pokaż wszystkie działy \(25\)/ }).click();
  await expect(topics).toHaveCount(25);
  await expect(page.getByRole("link", { name: /^Ciągi: pewne/ })).toHaveAttribute("href", "/zadania/ciagi/");

  const attempts = page.getByRole("region", { name: "Arkusze" });
  await expect(attempts).toContainText("62%");
  await expect(attempts.getByRole("listitem")).toHaveCount(3);
  await page.screenshot({ path: "screenshots/raport.png", fullPage: true });

  // ten sam raport z Profilu
  await page.goto("/profil/");
  await page.getByRole("link", { name: /Raport maturalny/ }).click();
  await expect(page).toHaveURL(/\/raport\//);
});

test("nowy uczeń: „Zbieramy dane”, działy według wagi, zachęta do pierwszego arkusza", async ({ page }) => {
  await prepare(page, freshProgress());
  await page.goto("/raport/");
  await expect(page.getByRole("region", { name: "Szacowany wynik" })).toContainText("Zbieramy dane");
  await expect(page.getByRole("region", { name: "Gdzie są Twoje punkty" }).getByText("jeszcze nieruszony").first()).toBeVisible();
  await expect(page.getByText("Jeszcze bez arkusza")).toBeVisible();
  await expect(page.getByText("Wynik w czasie")).toHaveCount(0);
});
