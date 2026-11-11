import { useSyncExternalStore } from "react";
import { Preferences } from "@capacitor/preferences";
import { accountState } from "@/lib/account";
import { streamAi, type ChatMessage } from "@/lib/ai";
import { TUTOR_STYLES, type TutorStyle } from "@/lib/ai-prompts";
import { MAX_IMAGES, pdfContext, pdfPageLabel, type Attachment, type PdfAttachment } from "@/lib/attachments";
import { plural } from "@/lib/plural";
import { AccountRequiredError, AiLimitError } from "@/lib/premium";
import { deleteTutorImages, keepOnlyTutorImages, loadTutorImage, saveTutorImage } from "@/lib/tutor-images";
import { setTutorUnread } from "@/lib/tutor-unread";

// Rozmowy z korepetytorem AI – zapamiętane na urządzeniu, żeby zmiana zakładki, wyjście z ekranu ani zamknięcie
// aplikacji niczego nie kasowały. Stan żyje w module (nie w komponencie), więc:
//  • rozmowa, wpisywany tekst i dołączone pliki czekają po powrocie na ekran,
//  • odpowiedź dopisuje się dalej, gdy uczeń przejdzie na inną zakładkę (wiadomość z limitu nie przepada),
//  • każda rozmowa to osobna sesja w historii – można do niej wrócić albo ją usunąć.
// Tekst rozmów leży w Preferences (jak postęp i brudnopis), zdjęcia osobno w IndexedDB (tutor-images.ts).
// Tylko na urządzeniu: serwer nie zapisuje treści rozmów (polityka prywatności), więc nie ma też synchronizacji.

const STORAGE_KEY = "tutor.v1";
const VERSION = 1;
/** Ile rozmów trzymamy – starsze wypadają. */
export const MAX_SESSIONS = 40;
/** Najdłuższa rozmowa; dalej wypadają najstarsze wiadomości. */
const MAX_MESSAGES = 200;
/** Budżet zapisu (tekst wszystkich rozmów). Preferences w przeglądarce to localStorage – ok. 5 MB razem z postępem i brudnopisem. */
export const MAX_CHARS = 800_000;
/** Ile zdjęć zostaje na urządzeniu (najnowsze); starsze dymki pokazują informację, że zdjęcia już nie ma. */
export const MAX_STORED_IMAGES = 60;
/** Do modelu idzie końcówka rozmowy (resztę przycina jeszcze `trimHistory` w ai.ts). */
export const MODEL_HISTORY = 29;
export const MAX_ATTACHMENTS = 3;
export const DEFAULT_PROMPT = "Pomóż mi z tym, co jest w załączniku – wytłumacz krok po kroku.";
/** Po takiej przerwie korepetytor otwiera się od nowej rozmowy (poprzednia czeka w historii). */
export const RESUME_WINDOW_MS = 4 * 60 * 60 * 1000;
const SAVE_DELAY_MS = 400;
/** W trakcie odpowiedzi zapisujemy rzadziej – tekst zmienia się kilkanaście razy na sekundę. */
const STREAM_SAVE_DELAY_MS = 2_000;

export interface TutorMessage {
  role: "user" | "assistant";
  content: string;
  /** Tekst z załączonych PDF-ów – idzie do modelu, w dymku pokazujemy tylko nazwę pliku. */
  context?: string;
  /** Opis załączników do dymka czatu. */
  files?: { name: string; detail: string }[];
  /** Zdjęcia i skany tej wiadomości w magazynie zdjęć (tutor-images.ts). */
  imageIds?: string[];
}

export interface TutorSession {
  id: string;
  /** Konto, na którym toczyła się rozmowa – inne konto na tym samym telefonie jej nie zobaczy. */
  owner: string;
  createdAt: number;
  /** Ostatnia wiadomość – według tego układa się historia. */
  updatedAt: number;
  /** Tryb pomocy z ostatniej wiadomości – wraca po otwarciu rozmowy z historii. */
  style: TutorStyle;
  messages: TutorMessage[];
}

/** To, co uczeń właśnie pisze: tekst, dołączone pliki i tryb pomocy – czeka przy zmianie zakładki (tylko w pamięci). */
export interface TutorDraft {
  text: string;
  attachments: Attachment[];
  style: TutorStyle;
}

/** Nieudana wysyłka: wyczerpany limit (ekran Premium) albo zwykły błąd z komunikatem. */
export interface TutorNotice {
  kind: "limit" | "error";
  message: string;
  /** Wizyta na ekranie, podczas której komunikat jest pokazywany; `null` – czeka na powrót ucznia. */
  visit: number | null;
}

export interface TutorState {
  /** Rozmowy wczytane z urządzenia – wcześniej ekran pokazuje szkielet. */
  loaded: boolean;
  sessions: TutorSession[];
  /** Otwarta rozmowa; `null` – nowa, jeszcze bez wiadomości. */
  activeId: string | null;
  /** Rozmowy, w których korepetytor właśnie odpowiada. */
  streaming: string[];
  draft: TutorDraft;
  notice: TutorNotice | null;
  /** Serwer odmówił, bo sesja nie jest kontem z e-mailem albo Google – ekran pokazuje logowanie. */
  accountRefused: boolean;
}

interface Saved {
  v: typeof VERSION;
  sessions: TutorSession[];
  activeId: string | null;
  /** Kiedy uczeń ostatnio był w otwartej rozmowie (do reguły „po przerwie – nowa rozmowa”). */
  activeAt: number;
}

const EMPTY_DRAFT: TutorDraft = { text: "", attachments: [], style: "naprowadz" };
const INITIAL: TutorState = { loaded: false, sessions: [], activeId: null, streaming: [], draft: EMPTY_DRAFT, notice: null, accountRefused: false };

let state = INITIAL;
let activeAt = 0;
/** Uczeń wybrał rozmowę (albo nową) jeszcze przed wczytaniem zapisu – np. „Dopytaj korepetytora” zaraz po starcie aplikacji. */
let activeChosen = false;
let loading: Promise<void> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
/** Ile ekranów korepetytora jest teraz zamontowanych (0 = uczeń jest gdzie indziej). */
let views = 0;
/** Numer wizyty na ekranie korepetytora – komunikat o nieudanej wysyłce pokazujemy przez jedną wizytę. */
let visit = 0;
/**
 * Wizyta trwa; kończy się chwilę po odmontowaniu ostatniego ekranu, a nie od razu – tryb deweloperski Reacta
 * montuje ekran, odmontowuje i montuje ponownie, i to wciąż jest jedna wizyta.
 */
let visiting = false;
let leaveTimer: ReturnType<typeof setTimeout> | undefined;
let watching = false;
const streams = new Map<string, AbortController>();
const listeners = new Set<() => void>();

function set(change: Partial<TutorState>) {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

/** Konto ucznia; rozmowy prowadzimy i pokazujemy tylko na koncie z e-mailem albo Google (AI wymaga konta). */
function currentOwner(): string | null {
  const account = accountState();
  return account.status === "email" ? account.userId : null;
}

// ── Odczyt i zapis ──

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function readMessage(raw: unknown): TutorMessage | null {
  if (!isRecord(raw) || (raw.role !== "user" && raw.role !== "assistant") || typeof raw.content !== "string") return null;
  const message: TutorMessage = { role: raw.role, content: raw.content };
  if (typeof raw.context === "string" && raw.context) message.context = raw.context;
  if (Array.isArray(raw.imageIds)) {
    const ids = raw.imageIds.filter((id): id is string => typeof id === "string");
    if (ids.length) message.imageIds = ids;
  }
  if (Array.isArray(raw.files)) {
    const files = raw.files.flatMap((f) => (isRecord(f) && typeof f.name === "string" && typeof f.detail === "string" ? [{ name: f.name, detail: f.detail }] : []));
    if (files.length) message.files = files;
  }
  return message;
}

/** Bez pustego dymka na końcu – to odpowiedź, która jeszcze nie przyszła (albo przerwało ją zamknięcie aplikacji). */
function withoutPending(messages: TutorMessage[]): TutorMessage[] {
  let end = messages.length;
  while (end > 0 && messages[end - 1].role === "assistant" && !messages[end - 1].content) end--;
  return end === messages.length ? messages : messages.slice(0, end);
}

function readSession(raw: unknown): TutorSession | null {
  if (!isRecord(raw) || typeof raw.id !== "string" || typeof raw.owner !== "string" || !Array.isArray(raw.messages)) return null;
  const messages = withoutPending(raw.messages.flatMap((m) => readMessage(m) ?? []));
  if (messages.length === 0) return null;
  const updatedAt = typeof raw.updatedAt === "number" ? raw.updatedAt : 0;
  return {
    id: raw.id,
    owner: raw.owner,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : updatedAt,
    updatedAt,
    style: typeof raw.style === "string" && raw.style in TUTOR_STYLES ? (raw.style as TutorStyle) : "naprowadz",
    messages,
  };
}

/** Zapis z urządzenia. Uszkodzone albo obce dane dają pustą historię – nigdy wyjątek. */
export function parseSaved(value: string | null): Saved {
  const empty: Saved = { v: VERSION, sessions: [], activeId: null, activeAt: 0 };
  if (!value) return empty;
  let raw: unknown;
  try {
    raw = JSON.parse(value);
  } catch {
    return empty;
  }
  if (!isRecord(raw) || raw.v !== VERSION || !Array.isArray(raw.sessions)) return empty;
  const sessions = raw.sessions.flatMap((s) => readSession(s) ?? []);
  const activeId = typeof raw.activeId === "string" && sessions.some((s) => s.id === raw.activeId) ? raw.activeId : null;
  return { v: VERSION, sessions, activeId, activeAt: typeof raw.activeAt === "number" ? raw.activeAt : 0 };
}

const chars = (value: unknown) => JSON.stringify(value).length;

/**
 * Historia w granicach limitu: najnowsze rozmowy, a gdy zapis jest za duży – najstarsze wypadają. Rozmowy z `keep`
 * (otwarta i te, w których korepetytor właśnie odpowiada) zostają zawsze. Bez zmian zwraca tę samą tablicę.
 */
export function limitSessions(sessions: TutorSession[], keep: ReadonlySet<string> = new Set(), maxChars = MAX_CHARS): TutorSession[] {
  const byRecency = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
  const list = byRecency.filter((s, i) => i < MAX_SESSIONS || keep.has(s.id));
  let changed = list.length !== sessions.length;
  let total = list.reduce((sum, s) => sum + chars(s), 0);
  for (let i = list.length - 1; i > 0 && total > maxChars; i--) {
    if (keep.has(list[i].id)) continue;
    total -= chars(list[i]);
    list.splice(i, 1);
    changed = true;
  }
  // jedna ogromna rozmowa (kilkanaście długich PDF-ów): tekst PDF-ów ze starszych wiadomości nie jest już potrzebny –
  // do modelu i tak idzie tylko końcówka rozmowy, a w dymku zostaje nazwa pliku
  for (let i = list.length - 1; i >= 0 && total > maxChars; i--) {
    const session = list[i];
    const recent = session.messages.length - 2;
    const messages = session.messages.map((m, index) => {
      if (!m.context || index >= recent || total <= maxChars) return m;
      total -= m.context.length;
      const slim: TutorMessage = { role: m.role, content: m.content };
      if (m.files) slim.files = m.files;
      if (m.imageIds) slim.imageIds = m.imageIds;
      changed = true;
      return slim;
    });
    list[i] = { ...session, messages };
  }
  return changed ? list : sessions;
}

/** Zdjęcia, które zostają na urządzeniu: z najnowszych wiadomości, najwyżej `MAX_STORED_IMAGES`. */
export function storedImageIds(sessions: TutorSession[], max = MAX_STORED_IMAGES): Set<string> {
  const ids = new Set<string>();
  for (const session of [...sessions].sort((a, b) => b.updatedAt - a.updatedAt)) {
    for (let i = session.messages.length - 1; i >= 0; i--) {
      for (const id of session.messages[i].imageIds ?? []) {
        if (ids.size >= max) return ids;
        ids.add(id);
      }
    }
  }
  return ids;
}

function pruneImages() {
  void keepOnlyTutorImages(() => storedImageIds(state.sessions));
}

/** Po dłuższej przerwie korepetytor zaczyna od nowej rozmowy; krótszy powrót odświeża „ostatnio w rozmowie”. */
function resumeOrReset(current: TutorState, now: number): TutorState {
  if (!current.activeId) return current;
  if (now - activeAt > RESUME_WINDOW_MS && !streams.has(current.activeId)) return { ...current, activeId: null };
  activeAt = now;
  return current;
}

function load(): Promise<void> {
  loading ??= Preferences.get({ key: STORAGE_KEY })
    .then(({ value }) => parseSaved(value))
    .catch(() => parseSaved(null))
    .then((saved) => {
      // wybór ucznia sprzed wczytania (nowa rozmowa z zadaniem w polu) ma pierwszeństwo przed zapisaną „otwartą rozmową”
      const known = new Set(state.sessions.map((s) => s.id));
      if (!activeChosen) activeAt = saved.activeAt;
      state = resumeOrReset(
        { ...state, loaded: true, sessions: [...state.sessions, ...saved.sessions.filter((s) => !known.has(s.id))], activeId: activeChosen ? state.activeId : saved.activeId },
        Date.now(),
      );
      listeners.forEach((l) => l());
      pruneImages();
    });
  return loading;
}

async function persist(): Promise<void> {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  // zapis zawsze po wczytaniu – inaczej pierwsza wiadomość nadpisałaby całą historię
  await load();
  const keep = new Set([...streams.keys(), ...(state.activeId ? [state.activeId] : [])]);
  const limited = limitSessions(state.sessions, keep);
  if (limited !== state.sessions) {
    set({ sessions: limited });
    pruneImages();
  }
  const saved: Saved = {
    v: VERSION,
    activeId: state.activeId,
    activeAt,
    sessions: state.sessions.map((s) => ({ ...s, messages: withoutPending(s.messages) })).filter((s) => s.messages.length > 0),
  };
  await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(saved) }).catch(() => {
    // brak miejsca albo magazynu – rozmowa działa dalej w pamięci
  });
}

/** Zapis z opóźnieniem: kolejne zmiany w tym czasie trafiają do tego samego zapisu. */
function scheduleSave(delay = SAVE_DELAY_MS) {
  if (saveTimer !== undefined) return;
  saveTimer = setTimeout(() => void persist(), delay);
}

function saveNow() {
  void persist();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void load();
  // aplikacja schodzi w tło (system może ją zamknąć) – zapisujemy od razu to, co czekało na zapis
  if (!watching && typeof document !== "undefined") {
    watching = true;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && saveTimer !== undefined) saveNow();
    });
  }
  return () => listeners.delete(listener);
}

/** Stan korepetytora: rozmowy, otwarta rozmowa, pisany tekst. Przed wczytaniem `loaded: false`. */
export function useTutorChats(): TutorState {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}

/** Bieżący stan poza Reactem (np. w funkcjach, które kończą się już po zmianie ekranu). */
export function tutorState(): TutorState {
  return state;
}

// ── Widoki stanu ──

/** Rozmowy danego konta, od najnowszej. */
export function sessionsOf(current: Pick<TutorState, "sessions">, owner: string | null): TutorSession[] {
  if (!owner) return [];
  return current.sessions.filter((s) => s.owner === owner).sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Otwarta rozmowa – tylko gdy należy do zalogowanego konta. */
export function activeSession(current: Pick<TutorState, "sessions" | "activeId">, owner: string | null): TutorSession | null {
  if (!owner || !current.activeId) return null;
  return current.sessions.find((s) => s.id === current.activeId && s.owner === owner) ?? null;
}

/** Tytuł do listy: bez urywania wzoru w połowie ($…$ renderuje KaTeX). */
function clipTitle(text: string, max = 120): string {
  if (text.length <= max) return text;
  let cut = text.slice(0, max);
  if ((cut.match(/\$/g)?.length ?? 0) % 2 === 1) cut = cut.slice(0, cut.lastIndexOf("$"));
  cut = cut.trimEnd();
  return cut ? `${cut}…` : `${text.slice(0, max).replace(/\$/g, "")}…`;
}

/** Tytuł rozmowy w historii = pierwsze pytanie ucznia (pierwsza linia); samo zdjęcie albo plik – jego opis. */
export function sessionTitle(session: Pick<TutorSession, "messages">): string {
  const first = session.messages.find((m) => m.role === "user");
  if (!first) return "Rozmowa";
  if (first.content === DEFAULT_PROMPT) return first.files?.[0]?.name ?? (first.imageIds?.length ? "Zadanie ze zdjęcia" : "Rozmowa");
  const line = first.content.split("\n").map((l) => l.trim()).find(Boolean);
  return line ? clipTitle(line.replace(/\s+/g, " ")) : "Rozmowa";
}

export function messagesLabel(count: number): string {
  return `${count} ${plural(count, "wiadomość", "wiadomości", "wiadomości")}`;
}

function startOfDay(time: number): number {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Ile dni kalendarzowych temu (0 = dziś); zaokrąglenie znosi 23- i 25-godzinne doby przy zmianie czasu. */
function daysAgo(time: number, now: number): number {
  return Math.round((startOfDay(now) - startOfDay(time)) / 86_400_000);
}

/** „dziś, 14:32”, „wczoraj, 18:05”, „poniedziałek, 9:10”, „12 paź”. */
export function sessionTimeLabel(time: number, now: number): string {
  const date = new Date(time);
  const clock = date.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" });
  const days = daysAgo(time, now);
  if (days <= 0) return `dziś, ${clock}`;
  if (days === 1) return `wczoraj, ${clock}`;
  if (days < 7) return `${date.toLocaleDateString("pl-PL", { weekday: "long" })}, ${clock}`;
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString("pl-PL", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) });
}

/** Historia w grupach jak w komunikatorach: Dziś, Wczoraj, Ostatnie 7 dni, Starsze (puste grupy pomijamy). */
export function groupSessions(sessions: TutorSession[], now: number): { label: string; sessions: TutorSession[] }[] {
  const groups = [
    { label: "Dziś", sessions: [] as TutorSession[] },
    { label: "Wczoraj", sessions: [] as TutorSession[] },
    { label: "Ostatnie 7 dni", sessions: [] as TutorSession[] },
    { label: "Starsze", sessions: [] as TutorSession[] },
  ];
  for (const session of [...sessions].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const days = daysAgo(session.updatedAt, now);
    groups[days <= 0 ? 0 : days === 1 ? 1 : days < 7 ? 2 : 3].sessions.push(session);
  }
  return groups.filter((g) => g.sessions.length > 0);
}

// ── Wejście na ekran ──

/**
 * Ekran korepetytora jest otwarty (wołaj przy montowaniu; zwraca funkcję na wyjście). Dopóki jest otwarty, nowa
 * odpowiedź nie zapala kropki na zakładce; komunikat o nieudanej wysyłce znika przy kolejnej wizycie.
 */
export function enterTutor(): () => void {
  views++;
  clearTimeout(leaveTimer);
  setTutorUnread(false);
  if (!visiting) {
    visiting = true;
    visit++;
    if (!state.loaded) void load();
    else {
      let next = resumeOrReset(state, Date.now());
      // komunikat spod nieobecności ucznia pokazujemy teraz; ten z poprzedniej wizyty jest już nieaktualny
      if (next.notice) next = { ...next, notice: next.notice.visit === null ? { ...next.notice, visit } : null };
      if (next !== state) set(next);
      if (state.activeId) scheduleSave();
    }
  }
  return () => {
    views--;
    if (views > 0) return;
    leaveTimer = setTimeout(() => {
      visiting = false;
    }, 0);
  };
}

function raise(kind: TutorNotice["kind"], message: string): TutorNotice {
  return { kind, message, visit: views > 0 ? visit : null };
}

// ── Pisana wiadomość ──

export function setTutorDraft(change: Partial<TutorDraft>) {
  set({ draft: { ...state.draft, ...change } });
}

/**
 * Nowa rozmowa (poprzednia zostaje w historii). Z treścią – od razu z gotową wiadomością w polu: sam tekst
 * (np. „Dopytaj korepetytora” przy zadaniu – tryb naprowadzania) albo tekst, załączniki i tryb pomocy
 * (np. „Sprawdź mój brudnopis” – zdjęcie kartki w trybie „Sprawdź moje”).
 */
export function startTutorChat(draft?: string | Partial<TutorDraft>) {
  activeChosen = true;
  const next: TutorDraft =
    draft === undefined
      ? { ...state.draft, attachments: [] }
      : typeof draft === "string"
        ? { text: draft, attachments: [], style: "naprowadz" }
        : { text: draft.text ?? "", attachments: (draft.attachments ?? []).slice(0, MAX_ATTACHMENTS), style: draft.style ?? "naprowadz" };
  set({ activeId: null, notice: null, draft: next });
  scheduleSave();
}

/** Otwiera rozmowę z historii – z trybem pomocy, w którym była prowadzona. */
export function openTutorSession(id: string) {
  const session = state.sessions.find((s) => s.id === id);
  if (!session) return;
  activeAt = Date.now();
  set({ activeId: id, notice: null, draft: { ...state.draft, style: session.style } });
  scheduleSave();
}

function removeSessions(ids: ReadonlySet<string>) {
  for (const id of ids) streams.get(id)?.abort();
  set({
    sessions: state.sessions.filter((s) => !ids.has(s.id)),
    activeId: state.activeId && ids.has(state.activeId) ? null : state.activeId,
  });
  saveNow();
  pruneImages();
}

export function deleteTutorSession(id: string) {
  removeSessions(new Set([id]));
}

/** Usuwa całą historię rozmów danego konta (rozmowy innego konta z tego telefonu zostają). */
export function clearTutorHistory(owner: string) {
  removeSessions(new Set(state.sessions.filter((s) => s.owner === owner).map((s) => s.id)));
}

// ── Wysyłka ──

function userMessage(text: string, files: Attachment[]): { message: TutorMessage; images: { id: string; dataUrl: string }[] } {
  const pdfs = files.filter((a): a is PdfAttachment => a.kind === "pdf");
  const images = files.flatMap((a) => (a.kind === "image" ? [a.dataUrl] : a.scans.map((s) => s.dataUrl))).map((dataUrl) => ({ id: newId(), dataUrl }));
  const message: TutorMessage = { role: "user", content: text || DEFAULT_PROMPT };
  if (images.length) message.imageIds = images.map((image) => image.id);
  // tekst dla modelu: wyciągnięty z PDF-ów i notki do zdjęć (np. dokładny zapis wzorów z brudnopisu) – nie w dymku
  const notes = files.flatMap((a) => (a.kind === "image" && a.note ? [a.note] : []));
  const context = [...pdfs.map(pdfContext), ...notes].join("\n\n");
  if (context) message.context = context;
  if (pdfs.length) message.files = pdfs.map((p) => ({ name: p.name, detail: pdfPageLabel(p) }));
  return { message, images };
}

/**
 * Rozmowa w postaci dla modelu: końcówka historii, a zdjęcia tylko z najnowszych wiadomości (limit obrazów
 * w zapytaniu). Zdjęcia poza limitem albo skasowane z urządzenia model widzi jako notkę „już niewidoczne”.
 */
export async function modelMessages(messages: TutorMessage[]): Promise<ChatMessage[]> {
  const tail = messages.slice(-MODEL_HISTORY);
  const out: ChatMessage[] = [];
  let slots = MAX_IMAGES;
  for (let i = tail.length - 1; i >= 0; i--) {
    const { role, content, context, imageIds = [] } = tail[i];
    const images: string[] = [];
    for (const id of imageIds) {
      if (slots <= 0) break;
      const url = await loadTutorImage(id);
      if (!url) continue;
      images.push(url);
      slots--;
    }
    const message: ChatMessage = { role, content };
    if (context) message.context = context;
    if (images.length) message.images = images;
    if (images.length < imageIds.length) message.hiddenImages = imageIds.length - images.length;
    out.unshift(message);
  }
  return out;
}

/** Odpowiedź dopisuje się do ostatniego dymka rozmowy (ekran może być w tym czasie zamknięty). */
function writeReply(id: string, text: string, done = false) {
  const session = state.sessions.find((s) => s.id === id);
  const last = session?.messages.at(-1);
  if (!session || last?.role !== "assistant") return;
  const messages = [...session.messages.slice(0, -1), { ...last, content: text }];
  set({ sessions: state.sessions.map((s) => (s.id === id ? { ...s, messages, ...(done ? { updatedAt: Date.now() } : {}) } : s)) });
  scheduleSave(STREAM_SAVE_DELAY_MS);
}

/**
 * Wysyła pisaną wiadomość (tekst i załączniki z `draft`) w otwartej rozmowie albo zaczyna nową. Odpowiedź spływa
 * do magazynu także po wyjściu z ekranu. Nieudana wysyłka cofa wiadomość do pola i zostawia komunikat (`notice`).
 */
export async function sendTutorMessage(): Promise<void> {
  // wysyłka spoza ekranu korepetytora (np. „Sprawdź mój brudnopis”) – historia może nie być jeszcze wczytana
  await load();
  const owner = currentOwner();
  const { attachments, style } = state.draft;
  const text = state.draft.text.trim();
  if (!owner || (!text && attachments.length === 0)) return;
  const current = activeSession(state, owner);
  if (current && streams.has(current.id)) return;

  const id = current?.id ?? newId();
  const now = Date.now();
  const { message, images } = userMessage(text, attachments);
  for (const image of images) void saveTutorImage(image.id, image.dataUrl);
  const history = [...(current?.messages ?? []), message];
  const pending: TutorMessage = { role: "assistant", content: "" };
  const session: TutorSession = current
    ? { ...current, style, updatedAt: now, messages: [...history, pending].slice(-MAX_MESSAGES) }
    : { id, owner, createdAt: now, updatedAt: now, style, messages: [message, pending] };

  const controller = new AbortController();
  streams.set(id, controller);
  activeAt = now;
  set({
    sessions: current ? state.sessions.map((s) => (s.id === id ? session : s)) : [session, ...state.sessions],
    activeId: id,
    streaming: [...streams.keys()],
    draft: { ...state.draft, text: "", attachments: [] },
    notice: null,
  });
  scheduleSave();

  let reply = "";
  let failure: unknown = null;
  try {
    reply = await streamAi({ mode: "tutor", messages: await modelMessages(history), style }, (partial) => writeReply(id, partial), controller.signal);
  } catch (error) {
    failure = error ?? new Error("Nie udało się połączyć z korepetytorem.");
  }
  streams.delete(id);
  const streaming = [...streams.keys()];

  // rozmowa usunięta w trakcie odpowiedzi – nie ma czego kończyć
  if (!state.sessions.some((s) => s.id === id)) return set({ streaming });

  if (!failure && reply) {
    set({ streaming });
    writeReply(id, reply, true);
    if (views === 0) setTutorUnread(true);
  } else {
    // nieudana wysyłka albo „stop” przed pierwszym słowem: wiadomość wraca do pola, żeby można ją było poprawić i wysłać
    const sessions = state.sessions.flatMap((s) => {
      if (s.id !== id) return [s];
      const at = s.messages.indexOf(message);
      const messages = at === -1 ? withoutPending(s.messages) : s.messages.slice(0, at);
      return messages.length > 0 ? [{ ...s, messages, updatedAt: current?.updatedAt ?? s.updatedAt }] : [];
    });
    const stillThere = sessions.some((s) => s.id === id);
    const typed = state.draft.text;
    let notice: TutorNotice | null = null;
    if (failure instanceof AiLimitError) notice = raise("limit", failure.message);
    else if (failure instanceof AccountRequiredError) notice = currentOwner() ? raise("error", failure.message) : null;
    else if (failure) notice = raise("error", failure instanceof Error ? failure.message : "Nie udało się połączyć z korepetytorem.");
    else if (!controller.signal.aborted) notice = raise("error", "Korepetytor nie odpowiedział. Spróbuj ponownie.");
    set({
      sessions,
      streaming,
      activeId: stillThere || state.activeId !== id ? state.activeId : null,
      draft: {
        ...state.draft,
        text: typed.trim() ? `${text}\n${typed}` : text,
        attachments: [...attachments, ...state.draft.attachments].slice(0, MAX_ATTACHMENTS),
      },
      notice,
      accountRefused: state.accountRefused || failure instanceof AccountRequiredError,
    });
    void deleteTutorImages(images.map((image) => image.id));
    if (notice && views === 0) setTutorUnread(true);
  }
  saveNow();
  pruneImages();
}

/** „Stop”: przerywa odpowiedź w rozmowie; to, co już przyszło, zostaje. */
export function stopTutorReply(id: string) {
  streams.get(id)?.abort();
}
