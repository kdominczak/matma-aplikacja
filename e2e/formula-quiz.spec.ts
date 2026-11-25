// Quiz ze wzorów na ekranie „Wzory”: 10 pytań, po odpowiedzi „Dalej”, na końcu wynik i „Nowa runda”.
import { expect, test } from "@playwright/test";
import { activeProgress, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

test("quiz ze wzorów – runda do końca", async ({ page }) => {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
  const init = storageInit(activeProgress(), "dark");
  await page.addInitScript((data) => {
    localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
    localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
  }, init);

  await page.goto("/wzory/");
  await page.getByRole("button", { name: /Quiz ze wzorów/ }).click();
  const quiz = page.getByRole("region", { name: "Quiz ze wzorów" });
  await expect(quiz.getByText("Quiz ze wzorów · 1/10")).toBeVisible();
  for (let i = 0; i < 10; i++) {
    await quiz.getByRole("button", { name: "Odpowiedź A" }).click();
    if (i === 0) await page.screenshot({ path: "screenshots/wzory-quiz.png" });
    await quiz.getByRole("button", { name: i < 9 ? "Dalej" : "Wynik" }).click();
  }
  await expect(quiz.getByText(/^\d+\/10$/)).toBeVisible();
  await quiz.getByRole("button", { name: "Nowa runda" }).click();
  await expect(quiz.getByText("Quiz ze wzorów · 1/10")).toBeVisible();
  await quiz.getByRole("button", { name: "Zakończ" }).click();
  await expect(page.getByPlaceholder("Szukaj wzoru, np. pole trójkąta")).toBeVisible();
});
