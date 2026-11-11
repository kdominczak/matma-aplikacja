import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import type { ScratchCase } from "./cases";

// Zdjęcia brudnopisu do ewaluacji: ten sam kod rysujący co w aplikacji (renderScratch z scratch-export.ts), spakowany
// esbuildem (ścieżki „@/…” z tsconfig.json) i uruchomiony w Chromium z Playwrighta – canvas jak w przeglądarce ucznia.

type RenderScratch = typeof import("@/components/scratch/scratch-export").renderScratch;

/** Zdjęcia (data URL JPEG) dla przypadków ze zdjęciem; kopie zapisuje do `outDir`, żeby dało się je obejrzeć. */
export async function renderScratchCases(cases: ScratchCase[], outDir: string): Promise<Map<string, string>> {
  const bundle = await build({
    stdin: {
      contents: 'import { renderScratch } from "@/components/scratch/scratch-export";\n(window as unknown as { renderScratch: unknown }).renderScratch = renderScratch;',
      resolveDir: process.cwd(),
      loader: "ts",
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    jsx: "automatic",
    tsconfig: join(process.cwd(), "tsconfig.json"),
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "silent",
  });

  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><html><head><meta charset='utf-8'></head><body></body></html>");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const images = new Map<string, string>();
    for (const c of cases) {
      const dataUrl = await page.evaluate(
        ({ items, field }) => (window as unknown as { renderScratch: RenderScratch }).renderScratch(items, field),
        { items: c.items, field: c.field },
      );
      if (!dataUrl) throw new Error(`${c.id}: pusta kartka – nie ma czego wysłać`);
      images.set(c.id, dataUrl);
      writeFileSync(join(outDir, `${c.id}.jpg`), Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64"));
    }
    return images;
  } finally {
    await browser.close();
  }
}
