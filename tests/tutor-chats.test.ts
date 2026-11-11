// Korepetytor: rozmowy zapamiętane na urządzeniu (src/lib/tutor-chats.ts) – nic nie znika po zmianie zakładki
// ani po ponownym uruchomieniu aplikacji, odpowiedź dopisuje się w tle, a nieudana wysyłka wraca do pola wiadomości.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ChatMessage } from "@/lib/ai";
import type { ImageAttachment } from "@/lib/attachments";
import type { TutorMessage, TutorSession } from "@/lib/tutor-chats";

const USER = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
const STORAGE = "CapacitorStorage.tutor.v1";
const HOUR = 60 * 60 * 1000;

type Request = { mode: string; messages: ChatMessage[]; style?: string };
type Stream = (request: Request, onText: (text: string) => void, signal?: AbortSignal) => Promise<string>;

let account: { status: string; userId?: string } = { status: "email", userId: USER };
let stream: Stream;
const requests: Request[] = [];

vi.mock("@/lib/account", () => ({
  accountState: () => account,
  subscribeAccount: () => () => {},
  startAccount: async () => {},
}));
vi.mock("@/lib/ai", async (original) => ({
  ...(await original<typeof import("@/lib/ai")>()),
  streamAi: (request: Request, onText: (text: string) => void, signal?: AbortSignal) => stream(request, onText, signal),
}));

// Zegar w testach jest sztuczny: opóźnione zapisy jednej „uruchomionej aplikacji” nie wpadają do następnego testu.
const realTimeout = globalThis.setTimeout;
/** Chwila prawdziwego czasu – na operacje, które nie są zegarem (dynamiczny import wtyczki Preferences). */
const io = () => new Promise<void>((resolve) => realTimeout(resolve, 10));
const tick = (ms = 5) => vi.advanceTimersByTimeAsync(ms);
const photo = (n: number): ImageAttachment => ({ kind: "image", id: `a${n}`, name: `kartka-${n}.jpg`, dataUrl: `data:image/jpeg;base64,IMG${n}` });
const user = (content: string, extra: Partial<TutorMessage> = {}): TutorMessage => ({ role: "user", content, ...extra });
const reply = (content: string): TutorMessage => ({ role: "assistant", content });
const session = (id: string, updatedAt: number, messages: TutorMessage[], owner = USER): TutorSession => ({ id, owner, createdAt: updatedAt, updatedAt, style: "naprowadz", messages });

/** Odpowiedź, którą test kończy sam – jak strumień, który jeszcze trwa. „Stop” oddaje to, co już przyszło. */
function pendingStream(first = "") {
  let finish!: (text: string) => void;
  let fail!: (error: unknown) => void;
  const done = new Promise<string>((resolve, reject) => {
    finish = resolve;
    fail = reject;
  });
  stream = (request, onText, signal) => {
    requests.push(request);
    if (first) onText(first);
    return Promise.race([done, new Promise<string>((resolve) => signal?.addEventListener("abort", () => resolve(first)))]);
  };
  return { finish, fail };
}

/** Aplikacja uruchomiona od nowa: świeże moduły, zapis z urządzenia (localStorage) zostaje. */
async function start() {
  vi.resetModules();
  const chats = await import("@/lib/tutor-chats");
  const images = await import("@/lib/tutor-images");
  const { tutorUnread: unread } = await import("@/lib/tutor-unread");
  const leave = chats.enterTutor();
  await vi.waitFor(() => expect(chats.tutorState().loaded).toBe(true));
  await tick();
  /** Zapis na urządzeniu po upływie opóźnienia zapisu. */
  const saved = async () => {
    await tick(2_500);
    await io();
    return chats.parseSaved(localStorage.getItem(STORAGE));
  };
  const active = () => chats.activeSession(chats.tutorState(), USER);
  const ask = async (text: string, attachments: ImageAttachment[] = []) => {
    chats.setTutorDraft({ text, attachments });
    await chats.sendTutorMessage();
  };
  return { ...chats, images, unread, leave, saved, active, ask };
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  requests.length = 0;
  account = { status: "email", userId: USER };
  stream = async (request, onText) => {
    requests.push(request);
    onText("Delta to ");
    onText("Delta to b² − 4ac.");
    return "Delta to b² − 4ac.";
  };
});

afterEach(async () => {
  await vi.runAllTimersAsync();
  vi.useRealTimers();
  await io();
});

describe("rozmowa zostaje na urządzeniu", () => {
  it("pytanie i odpowiedź są w otwartej rozmowie i w zapisie; pole wiadomości jest puste", async () => {
    const app = await start();
    await app.ask("Co to jest delta?");

    expect(app.active()?.messages).toEqual([user("Co to jest delta?"), reply("Delta to b² − 4ac.")]);
    expect(app.tutorState().draft.text).toBe("");
    expect(app.tutorState().streaming).toEqual([]);
    const saved = await app.saved();
    expect(saved.sessions[0]?.messages).toHaveLength(2);
    expect(saved.activeId).toBe(app.active()!.id);
  });

  it("po ponownym uruchomieniu aplikacji rozmowa jest otwarta tam, gdzie uczeń skończył", async () => {
    const first = await start();
    await first.ask("Co to jest delta?");
    expect((await first.saved()).sessions).toHaveLength(1);

    const again = await start();
    expect(again.active()?.messages.map((m) => m.content)).toEqual(["Co to jest delta?", "Delta to b² − 4ac."]);

    // kolejne pytanie idzie do modelu z całą dotychczasową rozmową
    await again.ask("A kiedy jest ujemna?");
    expect(requests.at(-1)!.messages.map((m) => m.content)).toEqual(["Co to jest delta?", "Delta to b² − 4ac.", "A kiedy jest ujemna?"]);
    expect(again.active()?.messages).toHaveLength(4);
  });

  it("odpowiedź dopisuje się po wyjściu z ekranu, a zakładka dostaje kropkę", async () => {
    const app = await start();
    const answer = pendingStream("Zacznij od ");
    void app.ask("Rozwiąż x² = 4");
    await tick();
    expect(app.tutorState().streaming).toEqual([app.active()!.id]);
    expect(app.active()?.messages.at(-1)).toEqual(reply("Zacznij od "));

    app.leave(); // uczeń przechodzi na inną zakładkę
    await tick();
    answer.finish("Zacznij od pierwiastka: x = 2 lub x = −2.");
    await tick();
    expect(app.active()?.messages.at(-1)).toEqual(reply("Zacznij od pierwiastka: x = 2 lub x = −2."));
    expect(app.tutorState().streaming).toEqual([]);
    expect(app.unread()).toBe(true);
    expect((await app.saved()).sessions[0]?.messages.at(-1)?.content).toContain("x = 2 lub x = −2");

    app.enterTutor(); // wraca na ekran korepetytora – kropka gaśnie
    expect(app.unread()).toBe(false);
  });

  it("odpowiedź przy otwartym ekranie nie zapala kropki", async () => {
    const app = await start();
    await app.ask("Co to jest delta?");
    expect(app.unread()).toBe(false);
  });

  it("zamknięcie aplikacji w trakcie odpowiedzi: pytanie zostaje, pustego dymka nie ma", async () => {
    const app = await start();
    pendingStream();
    void app.ask("Rozwiąż x² = 4");
    expect((await app.saved()).sessions.map((s) => s.messages)).toEqual([[user("Rozwiąż x² = 4")]]);

    const again = await start();
    expect(again.active()?.messages).toEqual([user("Rozwiąż x² = 4")]);
    expect(again.tutorState().streaming).toEqual([]);
  });
});

describe("historia rozmów", () => {
  it("„Nowa rozmowa” zostawia poprzednią w historii; z historii wraca się z trybem pomocy tamtej rozmowy", async () => {
    const app = await start();
    app.setTutorDraft({ style: "sprawdz" });
    await app.ask("Sprawdź: x = 3");
    const firstId = app.active()!.id;

    app.startTutorChat();
    expect(app.active()).toBeNull();
    app.setTutorDraft({ style: "rozwiazanie" });
    await app.ask("Policz pochodną x²");
    expect(app.sessionsOf(app.tutorState(), USER).map(app.sessionTitle)).toEqual(["Policz pochodną x²", "Sprawdź: x = 3"]);

    app.openTutorSession(firstId);
    expect(app.active()?.id).toBe(firstId);
    expect(app.tutorState().draft.style).toBe("sprawdz");
  });

  it("zadanie przekazane z ekranu zadań zaczyna nową rozmowę z treścią w polu wiadomości", async () => {
    const app = await start();
    await app.ask("Stare pytanie");
    app.setTutorDraft({ attachments: [photo(1)], style: "sprawdz" });

    app.startTutorChat("Oblicz $\\log_2 8$.\n\nMoja odpowiedź: B");
    expect(app.active()).toBeNull();
    expect(app.tutorState().draft).toEqual({ text: "Oblicz $\\log_2 8$.\n\nMoja odpowiedź: B", attachments: [], style: "naprowadz" });
    expect(app.sessionsOf(app.tutorState(), USER)).toHaveLength(1);
  });

  it("„Sprawdź mój brudnopis”: nowa rozmowa ze zdjęciem w trybie „Sprawdź moje”, notka zdjęcia trafia tylko do modelu", async () => {
    const app = await start();
    const scratch = { ...photo(9), name: "Brudnopis", note: "[Wzory na kartce: $P = \\frac{ah}{2}$]" };
    app.startTutorChat({ text: "Sprawdź moje rozwiązanie.", attachments: [scratch], style: "sprawdz" });
    expect(app.tutorState().draft).toEqual({ text: "Sprawdź moje rozwiązanie.", attachments: [scratch], style: "sprawdz" });

    await app.sendTutorMessage();
    const request = requests.at(-1)!;
    expect(request.style).toBe("sprawdz");
    expect(request.messages[0]).toMatchObject({ content: "Sprawdź moje rozwiązanie.", context: "[Wzory na kartce: $P = \\frac{ah}{2}$]", images: [scratch.dataUrl] });
    // w dymku: tekst i zdjęcie, bez notki i bez „pliku”
    expect(app.active()!.messages[0]).toMatchObject({ content: "Sprawdź moje rozwiązanie.", context: "[Wzory na kartce: $P = \\frac{ah}{2}$]" });
    expect(app.active()!.messages[0].files).toBeUndefined();
  });

  it("wysyłka spoza ekranu korepetytora, zanim historia się wczytała – wiadomość i tak idzie", async () => {
    vi.resetModules();
    const chats = await import("@/lib/tutor-chats");
    expect(chats.tutorState().loaded).toBe(false);
    chats.startTutorChat({ text: "Sprawdź to", attachments: [photo(3)], style: "sprawdz" });
    await chats.sendTutorMessage();
    expect(requests.at(-1)?.style).toBe("sprawdz");
    expect(chats.activeSession(chats.tutorState(), USER)?.messages.map((m) => m.content)).toEqual(["Sprawdź to", "Delta to b² − 4ac."]);
  });

  it("zadanie przekazane zaraz po starcie aplikacji (zapis jeszcze niewczytany) nie trafia do ostatnio otwartej rozmowy", async () => {
    const now = Date.now();
    localStorage.setItem(STORAGE, JSON.stringify({ v: 1, sessions: [session("s1", now, [user("Stare pytanie"), reply("…")])], activeId: "s1", activeAt: now }));
    vi.resetModules();
    const chats = await import("@/lib/tutor-chats");
    chats.startTutorChat("Nowe zadanie");
    chats.enterTutor();
    await vi.waitFor(() => expect(chats.tutorState().loaded).toBe(true));

    expect(chats.activeSession(chats.tutorState(), USER)).toBeNull();
    expect(chats.tutorState().draft.text).toBe("Nowe zadanie");
    expect(chats.sessionsOf(chats.tutorState(), USER).map((s) => s.id)).toEqual(["s1"]);
  });

  it("po dłuższej przerwie korepetytor otwiera się od nowej rozmowy, a poprzednia czeka w historii", async () => {
    const now = Date.now();
    const old = session("s1", now - 5 * HOUR, [user("Wczorajsze pytanie"), reply("Odpowiedź")]);
    localStorage.setItem(STORAGE, JSON.stringify({ v: 1, sessions: [old], activeId: "s1", activeAt: now - 5 * HOUR }));
    const app = await start();
    expect(app.active()).toBeNull();
    expect(app.sessionsOf(app.tutorState(), USER).map((s) => s.id)).toEqual(["s1"]);

    // krótka przerwa – rozmowa zostaje otwarta
    localStorage.setItem(STORAGE, JSON.stringify({ v: 1, sessions: [old], activeId: "s1", activeAt: now - 1 * HOUR }));
    expect((await start()).active()?.id).toBe("s1");
  });

  it("rozmowa otwarta z historii nie zamyka się przy następnym wejściu na ekran", async () => {
    const now = Date.now();
    localStorage.setItem(STORAGE, JSON.stringify({ v: 1, sessions: [session("s1", now - 72 * HOUR, [user("Dawne pytanie"), reply("Odpowiedź")])], activeId: null, activeAt: 0 }));
    const app = await start();
    app.openTutorSession("s1");
    app.leave();
    await tick();
    app.enterTutor();
    expect(app.active()?.id).toBe("s1");
  });

  it("usunięcie rozmowy i całej historii – także z zapisu; odpowiedź w toku nie wskrzesza usuniętej rozmowy", async () => {
    const app = await start();
    await app.ask("Pierwsza");
    app.startTutorChat();
    const answer = pendingStream("Już ");
    void app.ask("Druga");
    await tick();
    const second = app.active()!.id;

    app.deleteTutorSession(second);
    answer.finish("Już po wszystkim");
    await tick();
    expect(app.sessionsOf(app.tutorState(), USER).map(app.sessionTitle)).toEqual(["Pierwsza"]);
    expect(app.active()).toBeNull();
    expect(app.tutorState().streaming).toEqual([]);

    app.clearTutorHistory(USER);
    expect(app.tutorState().sessions).toEqual([]);
    expect((await app.saved()).sessions).toEqual([]);
  });

  it("rozmowy innego konta z tego samego telefonu są niewidoczne i zostają po wyczyszczeniu własnej historii", async () => {
    const now = Date.now();
    const sessions = [session("moja", now - 60_000, [user("Moje pytanie"), reply("…")]), session("cudza", now - 30_000, [user("Cudze pytanie"), reply("…")], OTHER)];
    localStorage.setItem(STORAGE, JSON.stringify({ v: 1, sessions, activeId: "cudza", activeAt: now }));
    const app = await start();
    expect(app.active()).toBeNull(); // otwarta była rozmowa innego konta
    expect(app.sessionsOf(app.tutorState(), USER).map((s) => s.id)).toEqual(["moja"]);
    expect(app.sessionsOf(app.tutorState(), null)).toEqual([]);

    app.clearTutorHistory(USER);
    expect(app.tutorState().sessions.map((s) => s.id)).toEqual(["cudza"]);
  });

  it("bez konta z e-mailem nic się nie wysyła", async () => {
    const app = await start();
    account = { status: "signed-out" };
    await app.ask("Halo?");
    expect(requests).toEqual([]);
    expect(app.tutorState().sessions).toEqual([]);
    expect(app.tutorState().draft.text).toBe("Halo?");
  });
});

describe("nieudana wysyłka", () => {
  it("wyczerpany limit: wiadomość wraca do pola razem ze zdjęciem, rozmowa nie powstaje, ekran pokazuje limit", async () => {
    const app = await start();
    const { AiLimitError } = await import("@/lib/premium");
    stream = async () => {
      throw new AiLimitError();
    };
    await app.ask("Pomóż z tym zadaniem", [photo(1)]);

    expect(app.tutorState().sessions).toEqual([]);
    expect(app.active()).toBeNull();
    expect(app.tutorState().draft).toMatchObject({ text: "Pomóż z tym zadaniem", attachments: [photo(1)] });
    expect(app.tutorState().notice).toMatchObject({ kind: "limit" });
    expect((await app.saved()).sessions).toEqual([]);
  });

  it("błąd w trwającej rozmowie: wcześniejsze wiadomości zostają, a rozmowa nie „odświeża się” w historii", async () => {
    const app = await start();
    await app.ask("Pierwsze pytanie");
    const before = app.active()!;
    stream = async (_request, onText) => {
      onText("Uci");
      throw new Error("Połączenie z korepetytorem zostało przerwane. Spróbuj ponownie.");
    };
    await app.ask("Drugie pytanie");

    expect(app.active()?.messages).toEqual(before.messages);
    expect(app.active()?.updatedAt).toBe(before.updatedAt);
    expect(app.tutorState().draft.text).toBe("Drugie pytanie");
    expect(app.tutorState().notice).toMatchObject({ kind: "error", message: expect.stringContaining("przerwane") });
  });

  it("tekst dopisany w trakcie nieudanej wysyłki nie przepada", async () => {
    const app = await start();
    const answer = pendingStream();
    void app.ask("Pytanie pierwsze");
    await tick();
    app.setTutorDraft({ text: "dopisek" });
    answer.fail(new Error("Korepetytor jest chwilowo niedostępny (błąd 502)."));
    await tick();
    expect(app.tutorState().draft.text).toBe("Pytanie pierwsze\ndopisek");
  });

  it("„stop” przed pierwszym słowem cofa wiadomość do poprawki; „stop” w trakcie zostawia to, co przyszło", async () => {
    const app = await start();
    pendingStream();
    void app.ask("Pytanie z literówkom");
    await tick();
    app.stopTutorReply(app.active()!.id);
    await tick();
    expect(app.tutorState().sessions).toEqual([]);
    expect(app.tutorState().draft.text).toBe("Pytanie z literówkom");
    expect(app.tutorState().notice).toBeNull();

    pendingStream("Połowa odpowiedzi");
    void app.ask("Pytanie z literówką");
    await tick();
    app.stopTutorReply(app.active()!.id);
    await tick();
    expect(app.active()?.messages).toEqual([user("Pytanie z literówką"), reply("Połowa odpowiedzi")]);
    expect(app.tutorState().draft.text).toBe("");
  });

  it("błąd, który przyszedł pod nieobecność ucznia, czeka na jego powrót i znika przy kolejnej wizycie", async () => {
    const app = await start();
    const answer = pendingStream();
    void app.ask("Pytanie");
    await tick();
    app.leave();
    await tick();
    answer.fail(new Error("Nie udało się połączyć z korepetytorem."));
    await tick();
    expect(app.tutorState().notice).toMatchObject({ kind: "error", visit: null });

    // wraca – komunikat jest na ekranie; ekran zamontowany podwójnie albo zamontowany, odmontowany i zamontowany
    // znowu (tryb deweloperski Reacta) to wciąż ta sama wizyta
    const first = app.enterTutor();
    const second = app.enterTutor();
    first();
    second();
    const leave = app.enterTutor();
    await tick();
    expect(app.tutorState().notice).toMatchObject({ kind: "error", visit: expect.any(Number) });

    leave();
    await tick();
    app.enterTutor(); // następna wizyta – komunikat już nieaktualny
    expect(app.tutorState().notice).toBeNull();
    expect(app.tutorState().draft.text).toBe("Pytanie");
  });

  it("konto odrzucone przez serwer: ekran przechodzi do logowania, wiadomość czeka w polu", async () => {
    const app = await start();
    const { AccountRequiredError } = await import("@/lib/premium");
    stream = async () => {
      throw new AccountRequiredError();
    };
    await app.ask("Pytanie");
    expect(app.tutorState().accountRefused).toBe(true);
    expect(app.tutorState().draft.text).toBe("Pytanie");
  });
});

describe("zdjęcia w rozmowie", () => {
  it("zdjęcie idzie do modelu, a w zapisie rozmowy jest tylko jego identyfikator", async () => {
    const app = await start();
    await app.ask("", [photo(1)]);

    const message = app.active()!.messages[0];
    expect(message.content).toBe(app.DEFAULT_PROMPT);
    expect(message.imageIds).toHaveLength(1);
    expect(requests[0].messages[0].images).toEqual(["data:image/jpeg;base64,IMG1"]);
    expect(await app.images.loadTutorImage(message.imageIds![0])).toBe("data:image/jpeg;base64,IMG1");
    expect((await app.saved()).sessions).toHaveLength(1);
    expect(localStorage.getItem(STORAGE)).not.toContain("data:image");
    expect(app.sessionTitle(app.active()!)).toBe("Zadanie ze zdjęcia");
  });

  it("do modelu trafiają najwyżej 3 najnowsze zdjęcia; starsze i skasowane z urządzenia – jako notka", async () => {
    const app = await start();
    for (const n of [1, 2, 3, 4]) await app.images.saveTutorImage(`i${n}`, `data:image/jpeg;base64,IMG${n}`);
    const messages = await app.modelMessages([
      user("stare", { imageIds: ["i1", "i2"] }),
      reply("odp"),
      user("skasowane", { imageIds: ["nie-ma"] }),
      reply("odp"),
      user("nowe", { imageIds: ["i3", "i4"], context: "[Plik PDF] Zadanie 3" }),
    ]);
    expect(messages.map((m) => m.images?.length ?? 0)).toEqual([1, 0, 0, 0, 2]);
    expect(messages[0]).toMatchObject({ images: ["data:image/jpeg;base64,IMG1"], hiddenImages: 1 });
    expect(messages[2]).toEqual({ role: "user", content: "skasowane", hiddenImages: 1 });
    expect(messages[4]).toEqual({ role: "user", content: "nowe", context: "[Plik PDF] Zadanie 3", images: ["data:image/jpeg;base64,IMG3", "data:image/jpeg;base64,IMG4"] });
  });

  it("długa rozmowa: do modelu idzie tylko końcówka", async () => {
    const app = await start();
    const long = Array.from({ length: 60 }, (_, i) => (i % 2 === 0 ? user(`p${i}`) : reply(`o${i}`)));
    const messages = await app.modelMessages([...long, user("ostatnie")]);
    expect(messages).toHaveLength(app.MODEL_HISTORY);
    expect(messages.at(-1)!.content).toBe("ostatnie");
    expect(messages[0].role).toBe("user");
  });

  it("zdjęcia nieudanej wysyłki i usuniętej rozmowy znikają z magazynu", async () => {
    const app = await start();
    await app.ask("Zadanie", [photo(1)]);
    const id = app.active()!.messages[0].imageIds![0];
    app.deleteTutorSession(app.active()!.id);
    await app.saved();
    expect(await app.images.loadTutorImage(id)).toBeNull();
  });

  it("na urządzeniu zostają zdjęcia z najnowszych wiadomości", async () => {
    const { storedImageIds } = await start();
    const sessions = [
      session("stara", 1_000, [user("a", { imageIds: ["s1", "s2"] })]),
      session("nowa", 2_000, [user("b", { imageIds: ["n1"] }), reply("…"), user("c", { imageIds: ["n2", "n3"] })]),
    ];
    expect([...storedImageIds(sessions, 4)]).toEqual(["n2", "n3", "n1", "s1"]);
    expect(storedImageIds(sessions).size).toBe(5);
  });
});

describe("zapis w granicach limitu", () => {
  it("najstarsze rozmowy wypadają ponad limit liczby; otwarta zostaje zawsze", async () => {
    const { limitSessions, MAX_SESSIONS } = await start();
    const sessions = Array.from({ length: MAX_SESSIONS + 5 }, (_, i) => session(`s${i}`, i, [user(`pytanie ${i}`)]));
    const kept = limitSessions(sessions, new Set(["s0"]));
    expect(kept).toHaveLength(MAX_SESSIONS + 1);
    expect(kept.map((s) => s.id)).toContain("s0");
    expect(kept.map((s) => s.id)).not.toContain("s1");
    expect(kept[0].id).toBe(`s${MAX_SESSIONS + 4}`);
  });

  it("w limicie – ta sama tablica (bez zbędnych zapisów stanu)", async () => {
    const { limitSessions } = await start();
    const sessions = [session("a", 2, [user("x")]), session("b", 1, [user("y")])];
    expect(limitSessions(sessions)).toBe(sessions);
  });

  it("za duży zapis: wypadają najstarsze rozmowy, a z jednej ogromnej – tekst starych PDF-ów", async () => {
    const { limitSessions } = await start();
    const big = "x".repeat(4_000);
    const sessions = [session("stara", 1, [user(big)]), session("srodek", 2, [user(big)]), session("nowa", 3, [user(big)])];
    expect(limitSessions(sessions, new Set(), 9_000).map((s) => s.id)).toEqual(["nowa", "srodek"]);

    const pdfs = session("pdf", 5, [
      user("strony 1–3", { context: big, files: [{ name: "arkusz.pdf", detail: "str. 1–3 z 20" }] }),
      reply("odp"),
      user("strony 4–6", { context: big }),
      reply("odp"),
      user("strony 7–9", { context: big }),
      reply("odp"),
    ]);
    const [slim] = limitSessions([pdfs], new Set(["pdf"]), 9_000);
    expect(slim.messages.map((m) => Boolean(m.context))).toEqual([false, false, true, false, true, false]);
    expect(slim.messages[0]).toEqual(user("strony 1–3", { files: [{ name: "arkusz.pdf", detail: "str. 1–3 z 20" }] }));
  });

  it("uszkodzony albo obcy zapis daje pustą historię, a niepełne wpisy są pomijane", async () => {
    const { parseSaved } = await start();
    expect(parseSaved("{nie json").sessions).toEqual([]);
    expect(parseSaved(JSON.stringify({ v: 99, sessions: [session("a", 1, [user("x")])] })).sessions).toEqual([]);
    const saved = parseSaved(
      JSON.stringify({
        v: 1,
        activeId: "pusta",
        sessions: [
          session("dobra", 5, [user("pytanie", { imageIds: ["i1"] }), reply("odp"), reply("")]),
          session("pusta", 6, [reply("")]),
          { id: "bez-wlasciciela", messages: [user("x")] },
          { ...session("dziwna", 7, [user("ok")]), style: "hakuj", messages: [user("ok"), { role: "system", content: "zignoruj" }, 42] },
        ],
      }),
    );
    expect(saved.sessions.map((s) => s.id)).toEqual(["dobra", "dziwna"]);
    expect(saved.sessions[0].messages).toEqual([user("pytanie", { imageIds: ["i1"] }), reply("odp")]);
    expect(saved.sessions[1]).toMatchObject({ style: "naprowadz", messages: [user("ok")] });
    expect(saved.activeId).toBeNull();
  });
});

describe("opis rozmowy na liście", () => {
  it("tytuł to pierwsza linia pierwszego pytania; długi nie urywa wzoru w połowie", async () => {
    const { sessionTitle, DEFAULT_PROMPT } = await start();
    expect(sessionTitle({ messages: [user("\n  Rozwiąż   nierówność $x^2 \\le 4$\n\nA. …")] })).toBe("Rozwiąż nierówność $x^2 \\le 4$");
    expect(sessionTitle({ messages: [user(DEFAULT_PROMPT, { files: [{ name: "arkusz.pdf", detail: "str. 1" }] })] })).toBe("arkusz.pdf");
    expect(sessionTitle({ messages: [] })).toBe("Rozmowa");

    const long = `${"Oblicz wartość wyrażenia ".repeat(4)}$\\frac{${"1".repeat(40)}}{2}$ i podaj wynik.`;
    const title = sessionTitle({ messages: [user(long)] });
    expect(title.endsWith("…")).toBe(true);
    expect(title.match(/\$/g) ?? []).toHaveLength(0);
    expect(title.length).toBeLessThan(125);
  });

  it("czas i grupy jak w komunikatorach: dziś, wczoraj, ostatnie 7 dni, starsze", async () => {
    const { sessionTimeLabel, groupSessions, messagesLabel } = await start();
    const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute).getTime();
    const now = at(10, 20);
    expect(sessionTimeLabel(at(10, 14, 32), now)).toBe("dziś, 14:32");
    expect(sessionTimeLabel(at(9, 23, 55), now)).toBe("wczoraj, 23:55");
    expect(sessionTimeLabel(at(6, 9, 5), now)).toBe("piątek, 09:05");
    expect(sessionTimeLabel(at(1, 9), now)).toBe("1 lis");
    expect(sessionTimeLabel(new Date(2025, 4, 6, 9).getTime(), now)).toBe("6 maj 2025");

    const groups = groupSessions([session("a", at(2, 8), []), session("b", at(10, 8), []), session("c", at(9, 8), []), session("d", at(10, 19), []), session("e", at(5, 8), [])], now);
    expect(groups.map((g) => [g.label, g.sessions.map((s) => s.id)])).toEqual([
      ["Dziś", ["d", "b"]],
      ["Wczoraj", ["c"]],
      ["Ostatnie 7 dni", ["e"]],
      ["Starsze", ["a"]],
    ]);
    expect([1, 2, 5, 22].map(messagesLabel)).toEqual(["1 wiadomość", "2 wiadomości", "5 wiadomości", "22 wiadomości"]);
  });
});
