// Ewaluacja zapisu wzorów w odpowiedziach AI (korepetytor, wyjaśnienia) i czytania zdjęć brudnopisu – na żywym modelu.
//
//   GROQ_API_KEY=gsk_... npm run tutor:eval            – wszystkie przypadki prosto do Groq, z promptami i modelami
//                                                         z supabase/functions/_shared (klucz tylko w terminalu, nigdy w .env)
//   npm run tutor:eval -- --suchy                        – bez zapytań: zdjęcia brudnopisu, zapytania i analiza na próbkach
//   MATMA_TOKEN=<JWT> npm run tutor:eval -- --przez-funkcje   – przez wdrożoną funkcję `ai` (pełna ścieżka produkcyjna,
//                                                         zużywa limit konta – najlepiej konto testowe z Premium)
//   --tylko id1,id2   --limit 5   --bez-zdjec   --przerwa 3000 (ms między zapytaniami; przy 429 skrypt sam czeka)
//
// Mierzy (scripts/tutor-eval/analyze.ts): ułamki piętrowe, \dfrac/\displaystyle, \( \[, rachunki wciśnięte w zdanie,
// brak bloku $$…$$ w pełnym rozwiązaniu, błędy KaTeX-a (w zapisie modelu i po naszym filtrze – to widzi uczeń),
// a przy zdjęciach – czy model odczytał wartości z kartki i wskazał błąd. Zmiana promptu = pomiar przed i po.
// Raport z pełnymi odpowiedziami i zdjęciami: test-results/tutor-eval/<data>/.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkMessage, scratchNote } from "@/components/scratch/scratch-export";
import { chatRequest, type ChatPurpose } from "../../supabase/functions/_shared/chat";
import { analyzeAnswer, normalizeForMatch, violations, type AnswerReport } from "./analyze";
import { ALL_CASES, SCRATCH_CASES, type EvalCase } from "./cases";
import { renderScratchCases } from "./render";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dry = flag("--suchy");
const viaFunction = flag("--przez-funkcje");
const withImages = !flag("--bez-zdjec");
const only = option("--tylko") ? new Set(option("--tylko")!.split(",")) : null;
const limit = option("--limit") ? Number(option("--limit")) : Infinity;
const pauseMs = option("--przerwa") ? Number(option("--przerwa")) : 3_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const OUT = join("test-results", "tutor-eval", stamp);

function env(name: string): string | undefined {
  if (process.env[name]) return process.env[name]!.trim().replace(/^["']|["']$/g, "");
  try {
    const line = readFileSync(".env.local", "utf8").split(/\r?\n/).find((l) => l.startsWith(`${name}=`));
    return line?.slice(name.length + 1).trim().replace(/^"|"$/g, "");
  } catch {
    return undefined;
  }
}

/** Zapytanie jak z aplikacji: `purpose` i dane (prompt, model i limit tokenów dokłada chatRequest – jak serwer). */
function requestFor(c: EvalCase, images: Map<string, string>): { purpose: ChatPurpose; body: Record<string, unknown> } {
  if (c.kind === "explain") return { purpose: "explain", body: { question: c.question } };
  if (c.kind === "tutor") return { purpose: "tutor", body: { style: c.style, messages: [{ role: "user", content: c.text }] } };
  // jak „Sprawdź mój brudnopis”: wiadomość z treścią zadania + notka zdjęcia (context) i samo zdjęcie
  const text = `${checkMessage(c.task, "")}\n\n${scratchNote(c.items)}`;
  const url = images.get(c.id);
  const content = url ? [{ type: "text", text }, { type: "image_url", image_url: { url } }] : text;
  return { purpose: "tutor", body: { style: "sprawdz", messages: [{ role: "user", content }] } };
}

async function withRetry(send: () => Promise<Response>, label: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await send();
    const busy = res.status === 429 || (res.status === 502 && (await res.clone().json().catch(() => null))?.status === 429);
    if (!busy || attempt >= 4) return res;
    const retryAfter = Number(res.headers.get("retry-after"));
    const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5_000 * 2 ** attempt;
    console.log(`   (${label}: limit zapytań, czekam ${Math.round(wait / 1000)} s)`);
    await sleep(wait);
  }
}

async function askGroq(purpose: ChatPurpose, body: Record<string, unknown>): Promise<{ text: string; model: string }> {
  const key = env("GROQ_API_KEY");
  if (!key) throw new Error("Brak GROQ_API_KEY (export GROQ_API_KEY=gsk_... w terminalu) – albo --suchy, albo --przez-funkcje z MATMA_TOKEN.");
  const request = chatRequest(purpose, body);
  if (!request) throw new Error(`${purpose}: zapytanie odrzucone przez chatRequest (niepoprawne dane przypadku)`);
  // dokładnie to, co wysyła funkcja `ai` (supabase/functions/ai/index.ts), tylko bez strumieniowania
  const payload = { ...request.extra, model: request.model, messages: request.messages, max_completion_tokens: request.maxTokens, stream: false };
  const res = await withRetry(
    () =>
      fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    "Groq",
  );
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  return { text: (json.choices?.[0]?.message?.content as string) ?? "", model: request.model };
}

async function askFunction(purpose: ChatPurpose, body: Record<string, unknown>): Promise<{ text: string; model: string }> {
  const url = env("NEXT_PUBLIC_SUPABASE_URL");
  const anon = env("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  const token = env("MATMA_TOKEN");
  if (!url || !anon || !token) throw new Error("Tryb --przez-funkcje potrzebuje NEXT_PUBLIC_SUPABASE_URL/ANON_KEY (.env.local) i MATMA_TOKEN.");
  const res = await withRetry(
    () =>
      fetch(`${url}/functions/v1/ai`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, apikey: anon, "Content-Type": "application/json" },
        body: JSON.stringify({ purpose, ...body }),
      }),
    "funkcja ai",
  );
  if (!res.ok) throw new Error(`Funkcja ai ${res.status}: ${(await res.text()).slice(0, 300)}`);
  let text = "";
  for (const line of (await res.text()).split("\n")) {
    const data = line.startsWith("data:") ? line.slice(5).trim() : "";
    if (!data || data === "[DONE]") continue;
    text += JSON.parse(data).choices?.[0]?.delta?.content ?? "";
  }
  return { text, model: chatRequest(purpose, body)?.model ?? "?" };
}

interface Result {
  id: string;
  kind: EvalCase["kind"];
  model: string;
  seconds: number;
  answer: string;
  report: AnswerReport;
  problems: string[];
  /** Zdjęcia: czy odczytał wartości z kartki i (gdy był) wskazał błąd. */
  reading?: { read: boolean; flagged: boolean | null };
}

function readingCheck(c: EvalCase, answer: string): Result["reading"] {
  if (c.kind !== "scratch") return undefined;
  const normalized = normalizeForMatch(answer);
  return {
    read: c.mustMention.every((value) => normalized.includes(normalizeForMatch(value))),
    flagged: c.hasError ? /błąd|błęd|pomyłk|niepoprawn|źle|powinn/i.test(answer) : null,
  };
}

/** Próbki do trybu --suchy: pokazują, że analiza łapie złamane zasady (bez zapytań do modelu). */
const SAMPLES = {
  "próbka – złamane zasady": "Liczymy: $\\frac{\\dfrac{1}{2}}{\\dfrac{3}{4}} = \\frac{2}{3}$ oraz \\(x = 2\\), a delta $\\Delta = 5^2 - 4 \\cdot 1 \\cdot 4 = 25 - 16 = 9$.",
  "próbka – w porządku": "1. Liczymy deltę:\n$$\\Delta = 25 - 16 = 9$$\n2. Pierwiastki: $x_1 = 1$, $x_2 = 4$.",
};

async function main() {
  const cases = ALL_CASES.filter((c) => !only || only.has(c.id)).slice(0, limit);
  mkdirSync(OUT, { recursive: true });
  const scratchCases = SCRATCH_CASES.filter((c) => cases.includes(c));
  const images = withImages && scratchCases.length ? await renderScratchCases(scratchCases, OUT) : new Map<string, string>();
  if (images.size) console.log(`Zdjęcia brudnopisu (${images.size}): ${OUT}`);

  if (dry) {
    console.log("\nTryb --suchy: bez zapytań do modelu.\n");
    for (const c of cases) {
      const { purpose, body } = requestFor(c, images);
      const request = chatRequest(purpose, body);
      if (!request) throw new Error(`${c.id}: chatRequest odrzucił zapytanie`);
      console.log(`  ${c.id.padEnd(28)} ${purpose.padEnd(8)} ${request.model.padEnd(22)} ${Math.round(JSON.stringify(request.messages).length / 1024)} KB`);
    }
    for (const [name, text] of Object.entries(SAMPLES)) {
      const problems = violations(analyzeAnswer(text), true);
      console.log(`\n${name}: ${problems.length ? problems.join("; ") : "bez uwag"}`);
    }
    return;
  }

  const results: Result[] = [];
  for (const [index, c] of cases.entries()) {
    if (index > 0) await sleep(pauseMs);
    const { purpose, body } = requestFor(c, images);
    const started = Date.now();
    const { text, model } = await (viaFunction ? askFunction(purpose, body) : askGroq(purpose, body));
    const report = analyzeAnswer(text);
    const problems = violations(report, c.kind !== "scratch" && c.expectBlocks);
    const reading = readingCheck(c, text);
    const result: Result = { id: c.id, kind: c.kind, model, seconds: (Date.now() - started) / 1000, answer: text, report, problems, reading };
    results.push(result);
    const extra = reading ? ` · odczyt ${reading.read ? "✓" : "✗"}${reading.flagged === null ? "" : ` · błąd wskazany ${reading.flagged ? "✓" : "✗"}`}` : "";
    console.log(
      `${problems.length ? "✗" : "✓"} ${c.id.padEnd(28)} ${result.seconds.toFixed(1).padStart(5)} s  bloki ${report.displayFormulas}, wzory ${report.inlineFormulas}${extra}${problems.length ? `\n     ${problems.join("; ")}` : ""}`,
    );
  }

  const n = results.length;
  const count = (pick: (r: AnswerReport) => number) => {
    const hits = results.filter((r) => pick(r.report) > 0);
    return `${hits.length} odp. (${hits.reduce((sum, r) => sum + pick(r.report), 0)} razy)`;
  };
  const pct = (x: number, of: number) => `${x}/${of} (${of ? Math.round((x / of) * 100) : 0}%)`;
  const clean = results.filter((r) => r.problems.length === 0).length;
  const scratch = results.filter((r) => r.reading);
  const flaggedCases = scratch.filter((r) => r.reading!.flagged !== null);
  const models = [...new Set(results.map((r) => r.model))].join(", ");
  const summary = [
    `Odpowiedzi: ${n} (${viaFunction ? "przez funkcję ai" : "prosto do Groq"}; modele: ${models})`,
    `Zgodne z zasadami zapisu: ${pct(clean, n)}`,
    `  ułamki piętrowe: ${count((r) => r.nestedFractions)}`,
    `  \\dfrac / \\cfrac / \\displaystyle: ${count((r) => r.forcedStyles)}`,
    `  \\( \\[ zamiast dolarów: ${count((r) => r.forbiddenDelimiters)}`,
    `  rachunek w zdaniu zamiast w bloku: ${count((r) => r.inlineCalculations)}`,
    `  brak bloku $$ w pełnym rozwiązaniu: ${results.filter((r) => r.problems.includes("brak rachunku w bloku $$…$$")).length} odp.`,
    `  błędy KaTeX-a: w zapisie modelu ${count((r) => r.katexErrorsRaw)}, widoczne dla ucznia ${count((r) => r.katexErrorsShown)}`,
    scratch.length
      ? `Zdjęcia brudnopisu: odczytane wartości ${pct(scratch.filter((r) => r.reading!.read).length, scratch.length)}, wskazany błąd ${pct(flaggedCases.filter((r) => r.reading!.flagged).length, flaggedCases.length)}`
      : "",
  ].filter(Boolean);
  console.log(`\n${summary.join("\n")}`);

  const markdown = [
    `# tutor:eval – ${stamp}`,
    "",
    ...summary.map((line) => (line.startsWith("  ") ? `- ${line.trim()}` : line)),
    "",
    ...results.flatMap((r) => [
      `## ${r.problems.length ? "✗" : "✓"} ${r.id}`,
      "",
      `Model: ${r.model} · ${r.seconds.toFixed(1)} s${r.problems.length ? ` · ${r.problems.join("; ")}` : ""}`,
      "",
      "```",
      r.answer,
      "```",
      "",
    ]),
  ].join("\n");
  writeFileSync(join(OUT, "raport.md"), markdown);
  writeFileSync(join(OUT, "wyniki.json"), JSON.stringify(results, null, 2));
  console.log(`\nRaport z odpowiedziami: ${join(OUT, "raport.md")}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
