// Arkusze CKE (≈ 1 MB kodu) ładują się osobnym plikiem: kod aplikacji czyta je przez src/data/cke/store.ts.
// Zwykły import `@/data/cke` (index) w kodzie aplikacji wciągnąłby je z powrotem do paczki każdej strony.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("arkusze CKE poza wspólną paczką", () => {
  it("kod aplikacji nie importuje @/data/cke (tylko typy i store)", () => {
    const offenders = files("src")
      .filter((path) => !path.includes(join("data", "cke")))
      .filter((path) => /^import (?!type )[^;]*from "@\/data\/cke(\/index)?";/m.test(readFileSync(path, "utf8")));
    expect(offenders).toEqual([]);
  });
});
