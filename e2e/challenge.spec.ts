// Wyzwanie na ten sam arkusz (src/lib/challenge.ts): link z kodem i wynikiem znajomego → baner na starcie →
// porównanie w podsumowaniu → karta wyniku (obraz 1080×1920) z linkiem do skopiowania i obrazem do zapisania.
// Zrzuty do screenshots/wyzwanie-*.png (w tym sama karta – taka, jaka trafia do relacji).
import { expect, test, type Page } from "@playwright/test";
import { freshProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 }, permissions: ["clipboard-read", "clipboard-write"] });

async function prepare(page: Page) {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  const init = storageInit(freshProgress(), "dark");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
    localStorage.setItem("theme", data.theme);
  }, init);
}

/** Zaczyna arkusz i od razu go kończy (bez odpowiedzi) – do ekranu wyniku. */
async function finishEmpty(page: Page) {
  await page.getByRole("button", { name: /Rozpocznij arkusz/ }).click();
  await page.getByRole("button", { name: "Zakończ", exact: true }).click();
  await page.getByRole("button", { name: "Zakończ i sprawdź" }).click();
  await page.getByRole("button", { name: "Pomiń – licz tylko wyniki końcowe" }).click();
}

test("link-wyzwanie: wynik znajomego na starcie i w podsumowaniu, karta wyniku z kodem i linkiem", async ({ page }) => {
  await prepare(page);
  await page.goto("/arkusz/losowy/?kod=26K3F9A&wyzwanie=62");
  await expect(page.getByRole("note")).toContainText("Wynik do pobicia: 62%");
  await page.screenshot({ path: "screenshots/wyzwanie-start.png" });

  await finishEmpty(page);
  await expect(page.getByText("Wyzwanie: do wyniku znajomego (62%) zabrakło 62 pkt proc.")).toBeVisible();

  // karta wyniku: obraz w formacie relacji (9:16), obok kod arkusza
  await page.getByRole("button", { name: "Udostępnij wynik" }).click();
  const sheet = page.getByRole("dialog", { name: "Karta wyniku" });
  const card = sheet.getByRole("img", { name: /Karta wyniku: 0%/ });
  await expect(card).toBeVisible();
  await expect.poll(() => card.evaluate((img: HTMLImageElement) => `${img.naturalWidth}×${img.naturalHeight}`)).toBe("1080×1920");
  await expect(sheet.getByText("26K3F9A")).toBeVisible();
  await page.screenshot({ path: "screenshots/wyzwanie-karta.png" });

  // obraz do zapisania – ten sam, który idzie do okna udostępniania
  const download = page.waitForEvent("download");
  await sheet.getByRole("button", { name: "Zapisz obraz" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("matezmatyka-wynik-26k3f9a.png");
  await file.saveAs("screenshots/wyzwanie-karta-obraz.png");

  // link: ten sam arkusz z wynikiem do pobicia
  await sheet.getByRole("button", { name: "Kopiuj link" }).click();
  await expect(sheet.getByRole("status")).toHaveText("Link skopiowany.");
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/\/arkusz\/losowy\/\?kod=26K3F9A&wyzwanie=0$/);

  // znajomy otwiera link – ten sam arkusz i wynik do pobicia
  await page.goto(link);
  await expect(page.getByRole("note")).toContainText("Wynik do pobicia: 0%");
  await expect(page.getByText("26K3F9A", { exact: true })).toBeVisible();
});

test("arkusz CKE: wyzwanie z linku, karta bez kodu – link prowadzi do tego samego arkusza", async ({ page }) => {
  await prepare(page);
  await page.goto("/arkusz/cke-2025-maj/?wyzwanie=48");
  await expect(page.getByRole("note")).toContainText("Wynik do pobicia: 48%");

  await finishEmpty(page);
  await page.getByRole("button", { name: "Udostępnij wynik" }).click();
  const sheet = page.getByRole("dialog", { name: "Karta wyniku" });
  await expect(sheet.getByRole("img", { name: /Karta wyniku: 0%/ })).toBeVisible();
  await expect(sheet.getByText("Link w wiadomości otwiera ten sam arkusz z Twoim wynikiem do pobicia.")).toBeVisible();
  await sheet.getByRole("button", { name: "Kopiuj link" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/arkusz\/cke-2025-maj\/\?wyzwanie=0$/);

  const download = page.waitForEvent("download");
  await sheet.getByRole("button", { name: "Zapisz obraz" }).click();
  await (await download).saveAs("screenshots/wyzwanie-karta-cke.png");
});

test("bez linku-wyzwania arkusz zaczyna się jak zwykle; nieprawidłowy wynik w adresie jest pomijany", async ({ page }) => {
  await prepare(page);
  await page.goto("/arkusz/losowy/?kod=26K3F9A");
  await expect(page.getByRole("button", { name: /Rozpocznij arkusz/ })).toBeVisible();
  await expect(page.getByRole("note")).toHaveCount(0);
  await page.goto("/arkusz/losowy/?kod=26K3F9A&wyzwanie=999");
  await expect(page.getByRole("button", { name: /Rozpocznij arkusz/ })).toBeVisible();
  await expect(page.getByRole("note")).toHaveCount(0);
});
