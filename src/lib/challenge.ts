import { ckeSessionLabel, examHref, examKindLabel, examMaxPoints } from "@/data/exams";
import { LEGAL } from "@/data/legal";
import { PASS_PERCENT } from "@/lib/exam";
import type { ExamAttempt, ExamSheet } from "@/types/exam";

// Wyzwanie na ten sam arkusz: uczeń udostępnia wynik z kodem arkusza i linkiem, znajomy otwiera ten sam arkusz
// i widzi wynik do pobicia. Bez serwera – arkusz losowy odtwarza się z kodu, pozostałe mają stały adres.
// Wynik w linku to deklaracja znajomego: nikt go nie sprawdza i nigdzie się nie zapisuje (to zabawa, nie ranking).

/** Publiczny adres wersji webowej (np. „https://matezmatyka.pl”) – z niego powstają linki wysyłane z aplikacji na telefonie. */
const CONFIGURED_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "").trim().replace(/\/+$/, "");

/** Parametr adresu z wynikiem do pobicia (w procentach). */
export const CHALLENGE_PARAM = "wyzwanie";

type ExamRef = Pick<ExamSheet, "id" | "kind" | "code">;

/** Adres arkusza w aplikacji (`examHref`); kod arkusza losowego wielkimi literami – tak jak na karcie wyniku. */
export function examPath(exam: ExamRef): string {
  return examHref({ ...exam, code: exam.code?.toUpperCase() });
}

/**
 * Adres, pod którym aplikację otworzy znajomy. W aplikacji na telefonie strona działa pod „https://localhost”,
 * więc link powstaje tylko z `NEXT_PUBLIC_APP_URL`; w przeglądarce wystarczy bieżący adres. `null` – nie mamy
 * czego wysłać (zostaje sam kod arkusza).
 */
export function publicOrigin(env: { configured?: string; native: boolean; origin?: string } = runtime()): string | null {
  if (env.configured) return env.configured;
  if (env.native || !env.origin || !/^https?:\/\//.test(env.origin)) return null;
  return env.origin;
}

function runtime(): { configured: string; native: boolean; origin?: string } {
  if (typeof window === "undefined") return { configured: CONFIGURED_URL, native: false };
  const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return { configured: CONFIGURED_URL, native: capacitor?.isNativePlatform?.() === true, origin: window.location.origin };
}

/** Link do arkusza; z `percent` – z wynikiem do pobicia. `null`, gdy nie znamy publicznego adresu aplikacji. */
export function challengeLink(exam: ExamRef, percent?: number, origin: string | null = publicOrigin()): string | null {
  if (!origin) return null;
  const path = examPath(exam);
  if (percent === undefined) return `${origin}${path}`;
  return `${origin}${path}${path.includes("?") ? "&" : "?"}${CHALLENGE_PARAM}=${clampPercent(percent)}`;
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

/** Wynik do pobicia z adresu („?wyzwanie=62”); `null` – brak albo coś innego niż liczba 0–100. */
export function parseChallenge(search: string): number | null {
  const raw = new URLSearchParams(search).get(CHALLENGE_PARAM);
  if (raw === null || !/^\d{1,3}$/.test(raw.trim())) return null;
  const value = Number(raw);
  return value <= 100 ? value : null;
}

/** Jak wypadł uczeń na tle wyniku do pobicia – jedno zdanie do podsumowania arkusza. */
export function challengeOutcome(percent: number, target: number): { won: boolean; text: string } {
  if (percent > target) return { won: true, text: `Wyzwanie wygrane: ${percent}% wobec ${target}% znajomego.` };
  if (percent === target) return { won: false, text: `Remis w wyzwaniu: oboje macie ${target}%.` };
  return { won: false, text: `Wyzwanie: do wyniku znajomego (${target}%) zabrakło ${target - percent} pkt proc.` };
}

/** Nazwa arkusza, po której znajomy znajdzie go w zakładce Arkusze. */
export function examName(exam: Pick<ExamSheet, "kind" | "title" | "level">): string {
  const level = exam.level === "rozszerzony" ? "poziom rozszerzony" : "poziom podstawowy";
  return exam.kind === "losowy" ? `${examKindLabel(exam)} · ${level}` : `${exam.title} · ${level}`;
}

/** Treść do wysłania razem z kartą (albo zamiast niej): wynik, jak znaleźć arkusz i link, jeśli jest. */
export function shareText(exam: Pick<ExamSheet, "id" | "kind" | "code" | "title" | "level">, attempt?: Pick<ExamAttempt, "percent">, link: string | null = challengeLink(exam, attempt?.percent)): string {
  const where = exam.kind === "losowy" && exam.code ? `kod arkusza: ${exam.code.toUpperCase()}` : `arkusz: ${exam.title}`;
  const lead = attempt
    ? `Mam ${attempt.percent}% z arkusza maturalnego z matematyki w aplikacji ${LEGAL.appName}. Pobijesz mnie? Ten sam arkusz – ${where}.`
    : `Rozwiąż ze mną arkusz maturalny z matematyki w aplikacji ${LEGAL.appName} – ${where}.`;
  return link ? `${lead}\n${link}` : lead;
}

/** Dane do karty wyniku (obraz 9:16 do relacji) – sam tekst, rysuje je `share-card.ts`. */
export interface ResultCard {
  /** „ARKUSZ LOSOWY · UKŁAD MATURY 2026”, „MATURA CKE · MAJ 2025”. */
  kicker: string;
  level: string;
  percent: number;
  points: string;
  /** „Próg 30% zdany” / „Do progu 30% brakuje 3 pkt”; `null` – matura rozszerzona nie ma progu. */
  pass: { passed: boolean; text: string } | null;
  stats: { label: string; value: string }[];
  /** Jak znaleźć ten sam arkusz: kod (arkusz losowy) albo nazwa. */
  find: { label: string; value: string; code: boolean };
  /** Adres aplikacji bez „https://” (gdy go znamy). */
  site: string | null;
  disclaimer: string;
}

/** Adres do pokazania na karcie, bez „https://”; lokalny (podgląd deweloperski) nikomu nic nie mówi – wtedy brak. */
function siteLabel(origin: string | null): string | null {
  if (!origin) return null;
  const host = origin.replace(/^https?:\/\//, "");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? null : host;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h} h ${String(m).padStart(2, "0")} min` : `${Math.max(1, m)} min`;
}

export function resultCard(exam: ExamSheet, attempt: ExamAttempt, origin: string | null = publicOrigin()): ResultCard {
  const count = (status: ExamAttempt["results"][number]["status"]) => attempt.results.filter((r) => r.status === status).length;
  const maxPoints = attempt.maxPoints || examMaxPoints(exam);
  const passPoints = Math.ceil((PASS_PERCENT / 100) * maxPoints);
  const kicker =
    exam.kind === "cke"
      ? exam.series
        ? `CKE · ${ckeSessionLabel(exam)}`
        : `Matura CKE · ${exam.session ?? "maj"} ${exam.year ?? ""}`.trimEnd()
      : exam.kind === "losowy"
        ? `Arkusz losowy${exam.layoutYear ? ` · układ matury ${exam.layoutYear}` : ""}`
        : exam.title;
  return {
    kicker,
    level: exam.level === "rozszerzony" ? "Poziom rozszerzony" : "Poziom podstawowy",
    percent: attempt.percent,
    points: `${attempt.points}/${maxPoints} pkt`,
    pass:
      exam.level === "rozszerzony"
        ? null
        : attempt.percent >= PASS_PERCENT
          ? { passed: true, text: `Próg ${PASS_PERCENT}% zdany` }
          : { passed: false, text: `Do progu ${PASS_PERCENT}% brakuje ${passPoints - attempt.points} pkt` },
    stats: [
      { label: "Czas", value: formatTime(attempt.durationSec) },
      { label: "Dobrze", value: String(count("correct")) },
      { label: "Zadań", value: String(attempt.results.length) },
    ],
    find:
      exam.kind === "losowy" && exam.code
        ? { label: "Kod arkusza", value: exam.code.toUpperCase(), code: true }
        : { label: "Ten sam arkusz", value: exam.title, code: false },
    site: siteLabel(origin),
    disclaimer: exam.kind === "cke" ? "Aplikacja edukacyjna, niepowiązana z CKE." : "",
  };
}
