// Korepetytor: bez konta – logowanie na miejscu; z kontem – start od zadania ucznia (zdjęcie / wklejenie / Twoje
// zadania), tryby pomocy, pole rośnie z tekstem. Rozmowa nie znika po zmianie zakładki ani ponownym uruchomieniu,
// odpowiedź dochodzi w tle, a wszystkie rozmowy są w historii. Zrzuty do screenshots/korepetytor-*.png.
import { expect, test, type Page } from "@playwright/test";
import { activeProgress, signedInSession, storageInit } from "./fixtures";

test.use({ viewport: { width: 375, height: 812 } });

async function open(page: Page, signedIn: boolean) {
  await page.route(/supabase\.co|groq\.com/, (route) => route.abort());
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
  await page.goto("/korepetytor/");
}

test("bez konta: zamiast pola wiadomości logowanie (AI działa na koncie)", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  await open(page, false);
  await expect(page.getByRole("region", { name: /Zaloguj się, żeby pisać do korepetytora/ })).toBeVisible();
  await expect(page.getByLabel("Wiadomość do korepetytora")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Wyślij kod na e-mail|Zaloguj się/ }).first()).toBeVisible();
  await page.screenshot({ path: "screenshots/korepetytor-bez-konta.png", fullPage: true });
});

test("z kontem: ekran startowy, tryby pomocy i długie zadanie bez ucinania", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  await open(page, true);

  await expect(page.getByRole("button", { name: /Zrób zdjęcie zadania/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Z galerii albo PDF/ })).toBeVisible();
  await expect(page.getByText("Wytłumacz deltę")).toHaveCount(0);
  await page.screenshot({ path: "screenshots/korepetytor-start.png", fullPage: true });

  // „Twoje zadania” wklejają treść i ustawiają tryb
  const suggestion = page.getByText("Twoje zadania");
  if (await suggestion.isVisible()) {
    await page.getByRole("button", { name: /Pudełko porażek|zad\. \d|Najsłabszy dział/ }).first().click();
    await expect(page.getByLabel("Wiadomość do korepetytora")).not.toHaveValue("");
  }

  await page.getByRole("radio", { name: "Sprawdź moje" }).click();
  await expect(page.getByRole("radio", { name: "Sprawdź moje" })).toHaveAttribute("aria-checked", "true");

  const input = page.getByLabel("Wiadomość do korepetytora");
  await input.fill("Rozwiąż nierówność x^2 - 5x + 4 <= 0.\nMoje rozwiązanie:\ndelta = 9\nx1 = 1, x2 = 4\nx należy do <1, 4>\nSuma liczb całkowitych = 10");
  const height = await input.evaluate((el) => el.getBoundingClientRect().height);
  expect(height).toBeGreaterThan(100); // 6 linii widać od razu
  await page.screenshot({ path: "screenshots/korepetytor-pisanie.png" });
});

// ── Rozmowa zapamiętana na urządzeniu (src/lib/tutor-chats.ts) ──

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "x-ai-remaining" };
const sse = (text: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`;

/**
 * Atrapa funkcji `ai`: na n-te pytanie odpowiada „Odpowiedź nr n…”, a w `asked` zostawia rozmowę, którą dostała.
 * `hold` – odpowiedź czeka, aż test ją zwolni (uczeń zdąży zmienić zakładkę).
 */
async function mockAi(page: Page, hold?: Promise<void>, answer?: (n: number) => string) {
  const asked: string[][] = [];
  await page.route(/supabase\.co/, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") return route.fulfill({ status: 200, headers: CORS });
    if (!request.url().includes("/functions/v1/ai")) return route.abort();
    const body = request.postDataJSON() as { messages: { content: unknown }[] };
    asked.push(body.messages.map((m) => (typeof m.content === "string" ? m.content : "[obraz]")));
    const reply = answer?.(asked.length) ?? `Odpowiedź nr ${asked.length}: zacznij od delty.`;
    await hold;
    return route.fulfill({ headers: { ...CORS, "Content-Type": "text/event-stream", "x-ai-remaining": "4" }, body: sse(reply) });
  });
  return asked;
}

async function ask(page: Page, text: string) {
  await page.getByLabel("Wiadomość do korepetytora").fill(text);
  await page.getByRole("button", { name: "Wyślij" }).click();
}

/** Powrót na zakładkę „Korepetytor” – czekamy na jego nagłówek, zanim sprawdzimy treść rozmowy. */
async function backToTutor(page: Page) {
  await page.getByRole("link", { name: /Korepetytor/ }).click();
  await expect(page.getByRole("heading", { name: "Korepetytor AI" })).toHaveCount(1);
}

test("rozmowa nie znika: zmiana zakładki, ponowne uruchomienie, dalszy ciąg z całą historią", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  await open(page, true);
  const asked = await mockAi(page);
  const input = page.getByLabel("Wiadomość do korepetytora");

  await ask(page, "Jak rozwiązać x^2 - 5x + 4 = 0?");
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  await expect(input).toHaveValue("");

  // inna zakładka i powrót: rozmowa i niewysłany tekst czekają
  await input.fill("a co, gdy delta jest ujemna");
  await page.getByRole("link", { name: "Zadania", exact: true }).click();
  await expect(page).toHaveURL(/\/zadania\//);
  await backToTutor(page);
  await expect(page.getByText("Jak rozwiązać x^2 - 5x + 4 = 0?")).toBeVisible();
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  await expect(input).toHaveValue("a co, gdy delta jest ujemna");

  // aplikacja uruchomiona od nowa – rozmowa jest zapisana na urządzeniu
  await page.reload();
  await expect(page.getByText("Jak rozwiązać x^2 - 5x + 4 = 0?")).toBeVisible();
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();

  // kolejne pytanie idzie do korepetytora z całą dotychczasową rozmową
  await ask(page, "A gdy delta jest ujemna?");
  await expect(page.getByText("Odpowiedź nr 2: zacznij od delty.")).toBeVisible();
  expect(asked[1]).toEqual(["Jak rozwiązać x^2 - 5x + 4 = 0?", "Odpowiedź nr 1: zacznij od delty.", "A gdy delta jest ujemna?"]);
  await page.screenshot({ path: "screenshots/korepetytor-rozmowa.png" });
});

test("historia rozmów: nowa rozmowa zostawia poprzednią, powrót z listy, usuwanie", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  await open(page, true);
  await mockAi(page);

  await ask(page, "Jak rozwiązać x^2 - 5x + 4 = 0?");
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  await page.getByRole("button", { name: "Nowa rozmowa" }).click();

  // pusty ekran: zdjęcie zadania, a pod spodem powrót do ostatniej rozmowy
  await expect(page.getByRole("button", { name: /Zrób zdjęcie zadania/ })).toBeVisible();
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toHaveCount(0);
  await expect(page.getByText("Ostatnie rozmowy")).toBeVisible();
  await ask(page, "Wytłumacz ciąg arytmetyczny");
  await expect(page.getByText("Odpowiedź nr 2: zacznij od delty.")).toBeVisible();
  await page.getByRole("button", { name: "Nowa rozmowa" }).click();
  await page.screenshot({ path: "screenshots/korepetytor-ostatnie-rozmowy.png", fullPage: true });

  // okno historii: obie rozmowy, od najnowszej
  await page.getByRole("button", { name: /Historia rozmów/ }).click();
  const sheet = page.getByRole("dialog", { name: "Historia rozmów" });
  await expect(sheet.getByRole("button", { name: /^(Jak rozwiązać|Wytłumacz ciąg)/ })).toHaveText([/Wytłumacz ciąg arytmetyczny/, /Jak rozwiązać/]);
  await expect(sheet.getByText(/dziś, \d\d:\d\d · 2 wiadomości/).first()).toBeVisible();
  await page.screenshot({ path: "screenshots/korepetytor-historia.png" });

  // powrót do starszej rozmowy
  await sheet.getByRole("button", { name: /^Jak rozwiązać/ }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  await expect(page.getByText("Odpowiedź nr 2: zacznij od delty.")).toHaveCount(0);

  // usunięcie otwartej rozmowy (z potwierdzeniem) – zostaje druga; potem cała historia
  await page.getByRole("button", { name: /Historia rozmów/ }).click();
  await sheet.getByRole("button", { name: /Usuń rozmowę: Jak rozwiązać/ }).click();
  await sheet.getByRole("button", { name: "Usuń", exact: true }).click();
  await expect(sheet.getByRole("button", { name: /^Jak rozwiązać/ })).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: /^Wytłumacz ciąg/ })).toBeVisible();
  await sheet.getByRole("button", { name: "Usuń całą historię" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Usuń wszystko" }).click();
  await expect(sheet.getByText("Brak zapisanych rozmów")).toBeVisible();

  // po ponownym uruchomieniu historia jest pusta – usunięcie zapisało się na urządzeniu
  await page.reload();
  await expect(page.getByRole("button", { name: /Zrób zdjęcie zadania/ })).toBeVisible();
  await expect(page.getByText("Ostatnie rozmowy")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Historia rozmów/ })).toHaveCount(0);
});

test("odpowiedź dochodzi w tle: uczeń zmienia zakładkę, na „Korepetytorze” zapala się kropka", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  let release = () => {};
  const hold = new Promise<void>((resolve) => (release = resolve));
  await open(page, true);
  await mockAi(page, hold);

  await ask(page, "Jak rozwiązać x^2 - 5x + 4 = 0?");
  await expect(page.getByLabel("Korepetytor pisze…")).toBeVisible();
  await page.getByRole("link", { name: "Zadania", exact: true }).click();
  await expect(page).toHaveURL(/\/zadania\//);
  await expect(page.getByRole("link", { name: /Korepetytor/ })).not.toContainText("nowa odpowiedź");

  release();
  await expect(page.getByRole("link", { name: /Korepetytor/ })).toContainText("nowa odpowiedź");
  await page.screenshot({ path: "screenshots/korepetytor-kropka.png" });

  await backToTutor(page);
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Korepetytor/ })).not.toContainText("nowa odpowiedź");
});

test("zdjęcie w rozmowie jest zapisane na urządzeniu i wraca po ponownym uruchomieniu", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  // 1×1 px PNG – wystarczy, żeby aplikacja przygotowała zdjęcie (createImageBitmap + JPEG)
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
  await open(page, true);
  const asked = await mockAi(page);

  await page.locator('input[type="file"][multiple]').setInputFiles({ name: "zadanie.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("button", { name: "Powiększ: zadanie.png" })).toBeVisible();
  await page.getByRole("button", { name: "Wyślij" }).click();
  await expect(page.getByText("Odpowiedź nr 1: zacznij od delty.")).toBeVisible();
  expect(asked[0]).toEqual(["[obraz]"]);

  await page.reload();
  await expect(page.getByRole("button", { name: "Powiększ: Załącznik 1" })).toBeVisible();
  // tekst rozmowy leży w Preferences bez zdjęć – zdjęcia są osobno (IndexedDB)
  const stored = await page.evaluate(() => localStorage.getItem("CapacitorStorage.tutor.v1") ?? "");
  expect(stored).toContain("Odpowiedź nr 1");
  expect(stored).not.toContain("data:image");
});

test("wzory w odpowiedzi: rachunki w blokach pod krokami, ułamek piętrowy jako dzielenie, bez błędów KaTeX-a", async ({ page }) => {
  test.skip(!signedInSession(), "build bez Supabase – korepetytor wyłączony");
  // tak model potrafi odpisać przy trudniejszym zadaniu: ułamek piętrowy z \dfrac i cały rachunek w jednym zdaniu
  const answer = [
    "Sprawdźmy to krok po kroku.",
    "",
    "1. Upraszczamy ułamek piętrowy:",
    "$$\\frac{\\dfrac{1}{2} + \\dfrac{1}{3}}{\\dfrac{5}{6}} = \\frac{5}{6} : \\frac{5}{6} = 1$$",
    "",
    "2. Liczymy deltę: $\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9$, więc są dwa pierwiastki.",
    "",
    "3. Odpowiedź: $x = 1$ lub $x = 4$.",
  ].join("\n");
  await open(page, true);
  await mockAi(page, undefined, () => answer);
  await ask(page, "Rozwiąż równanie $x^2 - 5x + 4 = 0$");

  const reply = page.locator("li").filter({ hasText: "Sprawdźmy to krok po kroku." });
  await expect(reply.locator("ol > li")).toHaveCount(3);
  // dwa rachunki w blokach: z kroku 1 i długi łańcuch z kroku 2 (był w zdaniu)
  await expect(reply.locator(".rich-math")).toHaveCount(2);
  await expect(reply.locator(".rich-math").nth(1).locator(".katex-display")).toBeVisible();
  await expect(page.locator(".katex-error")).toHaveCount(0);
  await expect(reply.getByText("$$")).toHaveCount(0);
  // zapis, z którego KaTeX złożył pierwszy blok (adnotacja dla czytników ekranu): bez ułamka piętrowego i \dfrac,
  // ułamek piętrowy jako dzielenie, długi łańcuch równości – linia pod linią
  const tex = (await reply.locator(".rich-math").first().locator("annotation").textContent()) ?? "";
  expect(tex).not.toContain("dfrac");
  expect(tex).toContain("\\left(\\frac{1}{2} + \\frac{1}{3}\\right) : \\frac{5}{6}");
  expect(tex).toContain("\\begin{aligned}");
  // wklejone zadanie w dymku ucznia – złożone jako wzór, a nie surowy LaTeX
  await expect(page.locator("li").filter({ hasText: "Rozwiąż równanie" }).locator(".katex")).toHaveCount(1);
  await page.screenshot({ path: "screenshots/korepetytor-wzory.png", fullPage: true });
});
