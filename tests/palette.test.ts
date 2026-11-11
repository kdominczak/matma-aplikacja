// Paleta „Graphite Glass”: komponenty używają tokenów motywu (brand, good, bad, ink, muted, subtle…),
// a nie gotowych barw Tailwinda (rose, amber, emerald, orange, violet…). Tokeny mają wartości dla obu motywów
// i dla grafitowych paneli (globals.css) – gotowa barwa to zwykle zły kontrast w jednym z nich i trzeci akcent.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const HUES = "red|rose|pink|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia";
const UTILITIES = "text|bg|border|ring|from|to|via|fill|stroke|decoration|outline|shadow|accent|divide|caret|placeholder";
const OFF_PALETTE = new RegExp(`\\b(?:${UTILITIES})-(?:${HUES})-\\d{2,3}\\b`, "g");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

it("w kodzie aplikacji nie ma barw spoza palety – błąd i sukces to bad/good, akcent to brand", () => {
  const found = sources("src").flatMap((file) => [...readFileSync(file, "utf8").matchAll(OFF_PALETTE)].map((match) => `${file.replace(/\\/g, "/")}: ${match[0]}`));
  expect(found).toEqual([]);
});
