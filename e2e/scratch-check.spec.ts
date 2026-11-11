// „Sprawdź mój brudnopis”: rysunek z brudnopisu przy zadaniu → podgląd zdjęcia → korepetytor AI w trybie „Sprawdź moje”
// (zdjęcie, treść zadania i notka z zapisem wzorów idą do funkcji `ai`). W arkuszu przycisku nie ma (arkusz bez pomocy).
// Zrzuty do screenshots/brudnopis-sprawdz-*.png.
import { expect, test, type Page } from "@playwright/test";
import { activeProgress, signedInSession, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "x-ai-remaining" };
const sse = (text: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`;

type Sent = { purpose: string; style?: string; messages: { content: string | { type: string; text?: string; image_url?: { url: string } }[] }[] };

async function prepare(page: Page, signedIn: boolean) {
  const sent: Sent[] = [];
  await page.route(/supabase\.co|groq\.com/, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 200, headers: CORS });
    if (!request.url().includes("/functions/v1/ai")) return route.abort();
    sent.push(request.postDataJSON() as Sent);
    return route.fulfill({
      headers: { ...CORS, "Content-Type": "text/event-stream", "x-ai-remaining": "3" },
      body: sse("Odczytałem: $2^5 \\cdot 2^3 = 2^8$. Rachunek jest poprawny – **2 pkt na 2**."),
    });
  });
  const init = storageInit(activeProgress(), "dark");
  const session = signedIn ? signedInSession() : null;
  await page.addInitScript(
    ({ data, session }) => {
      localStorage.setItem("CapacitorStorage.progress.v2", data.progress!);
      localStorage.setItem("CapacitorStorage.settings.v1", data.settings);
      localStorage.setItem("theme", data.theme);
      if (session) localStorage.setItem(session.key, session.value);
    },
    { data: init, session },
  );
  return sent;
}

/** Otwiera brudnopis przy zadaniu (na telefonie – pełny ekran) i rysuje dwie kreski. */
async function drawSomething(page: Page) {
  await page.getByRole("button", { name: /Brudnopis/ }).first().click();
  const board = page.getByLabel("Pole do rysowania");
  await expect(board).toBeVisible();
  const box = (await board.boundingBox())!;
  for (const [from, to] of [
    [[box.x + 40, box.y + 60], [box.x + 200, box.y + 90]],
    [[box.x + 60, box.y + 130], [box.x + 240, box.y + 110]],
  ] as const) {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8);
    await page.mouse.up();
  }
}

test("brudnopis → podgląd zdjęcia → korepetytor sprawdza w trybie „Sprawdź moje”", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  const sent = await prepare(page, true);
  await page.goto("/zadania/potegi-i-pierwiastki/");
  const check = page.getByRole("button", { name: "Sprawdź brudnopis z korepetytorem AI" });

  await page.getByRole("button", { name: /Brudnopis/ }).first().click();
  await expect(check).toBeDisabled(); // pusta kartka – nie ma czego sprawdzać
  await page.getByRole("button", { name: "Gotowe" }).click();
  await drawSomething(page);
  await check.click();

  // podgląd: dokładnie to zdjęcie, które dostanie korepetytor
  const sheet = page.getByRole("dialog", { name: "Sprawdź mój brudnopis" });
  const preview = sheet.getByRole("img", { name: "Zdjęcie brudnopisu, które dostanie korepetytor" });
  await expect(preview).toBeVisible();
  expect(await preview.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(200);
  await sheet.getByLabel(/Coś do dodania/).fill("Nie wiem, czy dobrze dodałem wykładniki.");
  await page.screenshot({ path: "screenshots/brudnopis-sprawdz-podglad.png" });

  await sheet.getByRole("button", { name: "Wyślij do sprawdzenia" }).click();
  await expect(page).toHaveURL(/\/korepetytor\//);
  await expect(page.getByText(/Rachunek jest poprawny/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Powiększ: Załącznik 1" })).toBeVisible();

  // do funkcji `ai`: tryb „Sprawdź moje”, zdjęcie JPEG, treść zadania, uwaga ucznia i notka o brudnopisie
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ purpose: "tutor", style: "sprawdz" });
  const parts = sent[0].messages[0].content as { type: string; text?: string; image_url?: { url: string } }[];
  expect(parts.filter((p) => p.type === "image_url").map((p) => p.image_url!.url.slice(0, 23))).toEqual(["data:image/jpeg;base64,"]);
  const text = parts.find((p) => p.type === "text")!.text!;
  expect(text).toContain("Sprawdź moje rozwiązanie – jest na zdjęciu z brudnopisu.");
  expect(text).toContain("Zadanie:");
  expect(text).toContain("Nie wiem, czy dobrze dodałem wykładniki.");
  expect(text).toContain("brudnopis z aplikacji");
  await page.screenshot({ path: "screenshots/brudnopis-sprawdz-odpowiedz.png" });
});

test("bez konta: zdjęcie czeka w wiadomości, korepetytor pokazuje logowanie", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  const sent = await prepare(page, false);
  await page.goto("/zadania/potegi-i-pierwiastki/");
  await drawSomething(page);
  await page.getByRole("button", { name: "Sprawdź brudnopis z korepetytorem AI" }).click();
  await page.getByRole("dialog", { name: "Sprawdź mój brudnopis" }).getByRole("button", { name: "Dalej – zaloguj się" }).click();
  await expect(page).toHaveURL(/\/korepetytor\//);
  await expect(page.getByRole("region", { name: /Zaloguj się, żeby pisać do korepetytora/ })).toBeVisible();
  expect(sent).toHaveLength(0);
});

test("w arkuszu brudnopis jest bez „Sprawdź” – arkusz rozwiązuje się bez pomocy", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  await prepare(page, true);
  await page.goto("/arkusz/probny-1/");
  await page.getByRole("button", { name: /Rozpocznij arkusz/ }).click();
  await page.getByRole("button", { name: /Brudnopis/ }).first().click();
  await expect(page.getByLabel("Pole do rysowania")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sprawdź brudnopis z korepetytorem AI" })).toHaveCount(0);
});
