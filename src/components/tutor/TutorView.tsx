"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Page, PageHeader } from "@/components/layout/AppShell";
import { TypingDots } from "@/components/quiz/ExplainSheet";
import AiLimitCard from "@/components/premium/AiLimitCard";
import AccountGate from "@/components/settings/AccountGate";
import HistorySheet, { RecentChats } from "@/components/tutor/ChatHistory";
import ImageViewer from "@/components/ui/ImageViewer";
import Icon from "@/components/ui/Icon";
import MathText from "@/components/ui/MathText";
import RichText from "@/components/ui/RichText";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAccount } from "@/lib/account";
import { AI_ENABLED } from "@/lib/ai-config";
import { TUTOR_STYLES, type TutorStyle } from "@/lib/ai-prompts";
import {
  imageCount,
  isImage,
  isPdf,
  MAX_IMAGES,
  parsePageRange,
  pdfHasContent,
  pdfPageLabel,
  prepareImage,
  preparePdf,
  setPdfRange,
  type Attachment,
  type ImageAttachment,
  type PdfAttachment,
} from "@/lib/attachments";
import { useExamAttempts } from "@/lib/exam";
import { hapticTap } from "@/lib/haptics";
import { AI_FREE_DAILY_LIMIT, AI_PREMIUM_DAILY_LIMIT, isPremium, usePremium } from "@/lib/premium";
import { useProgress } from "@/lib/progress";
import {
  activeSession,
  enterTutor,
  MAX_ATTACHMENTS,
  sendTutorMessage,
  sessionsOf,
  setTutorDraft,
  startTutorChat,
  stopTutorReply,
  tutorState,
  useTutorChats,
  type TutorMessage,
  type TutorSession,
} from "@/lib/tutor-chats";
import { useTutorImage } from "@/lib/tutor-images";
import { tutorSuggestions, type TutorSuggestion } from "@/lib/tutor-suggestions";

const NO_MESSAGES: TutorMessage[] = [];
/** Bliżej końca strony niż tyle pikseli = uczeń czyta na bieżąco i ekran idzie za odpowiedzią. */
const FOLLOW_DISTANCE = 160;

// Czat renderujemy dopiero w przeglądarce – rozmowy czekają w pamięci urządzenia (src/lib/tutor-chats.ts).
const noop = () => () => {};
function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Konto, którego rozmowy pokazujemy (korepetytor działa tylko na koncie z e-mailem albo Google). */
function useOwner(): string | null {
  const account = useAccount();
  return account.status === "email" ? account.userId : null;
}

export default function TutorView() {
  const isClient = useIsClient();
  const owner = useOwner();
  const [historyOpen, setHistoryOpen] = useState(false);
  const ready = AI_ENABLED && isClient;

  return (
    <Page width="reading">
      <PageHeader
        title="Korepetytor AI"
        subtitle="Masz zadanie, którego nie umiesz ruszyć? Zrób mu zdjęcie albo wklej treść – naprowadzę Cię, pokażę rozwiązanie albo sprawdzę Twoje."
        action={ready && owner ? <HistoryButton owner={owner} onOpen={() => setHistoryOpen(true)} /> : undefined}
      />
      {!AI_ENABLED ? (
        <p className="card p-5 text-sm text-muted">Korepetytor AI nie jest dostępny w tej wersji aplikacji.</p>
      ) : (
        isClient && (
          <>
            <Chat onHistory={() => setHistoryOpen(true)} />
            <AiQuotaLine />
          </>
        )
      )}
      {ready && owner && historyOpen && <HistorySheet owner={owner} onClose={() => setHistoryOpen(false)} />}
    </Page>
  );
}

/** Wejście do historii rozmów – w nagłówku, widoczne od pierwszej zapisanej rozmowy. */
function HistoryButton({ owner, onOpen }: { owner: string; onOpen: () => void }) {
  const count = sessionsOf(useTutorChats(), owner).length;
  if (count === 0) return null;
  return (
    <button
      onClick={onOpen}
      aria-label={`Historia rozmów (${count})`}
      title="Historia rozmów"
      className="press flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-card text-sm font-bold text-muted hover:text-ink sm:px-4"
    >
      <Icon name="history" className="h-5 w-5" />
      <span className="hidden sm:inline">Historia</span>
    </button>
  );
}

/** „Zostały 3 z 5 wiadomości na dziś” pod czatem – limit nie zaskakuje ucznia. */
function AiQuotaLine() {
  const premium = usePremium();
  if (premium.status !== "ready") return null;
  const left = Math.max(0, premium.aiLimit - premium.aiUsed);
  return (
    <p className="-mt-3 text-center text-xs text-muted">
      {isPremium(premium) ? `Premium – do ${AI_PREMIUM_DAILY_LIMIT} wiadomości dziennie` : `Zostało ${left} z ${premium.aiLimit} wiadomości na dziś`} ·{" "}
      <Link href="/premium" className="font-bold underline">
        {isPremium(premium) ? "szczegóły" : "więcej z Premium"}
      </Link>
    </p>
  );
}

function Chat({ onHistory }: { onHistory: () => void }) {
  const account = useAccount();
  const owner = account.status === "email" ? account.userId : null;
  const tutor = useTutorChats();
  const session = activeSession(tutor, owner);
  const sessionId = session?.id ?? null;
  const messages = session?.messages ?? NO_MESSAGES;
  const streaming = sessionId !== null && tutor.streaming.includes(sessionId);
  const { text: input, attachments, style } = tutor.draft;
  // serwer odmówił (np. stara sesja anonimowa) – logowanie, dopóki uczeń nie ma konta z e-mailem albo Google
  const needsAccount = account.status === "signed-out" || account.status === "anonymous" || (tutor.accountRefused && account.status !== "email");
  // rozmowy i konto wczytują się z urządzenia – do tego czasu szkielet zamiast pustego czatu
  const ready = tutor.loaded && account.status !== "loading";
  const [fileError, setFileError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Czy ekran idzie za odpowiedzią – przewinięcie w górę (czytanie wcześniejszych wiadomości) to wyłącza. */
  const follow = useRef(true);
  /** Rozmowa, którą już pokazaliśmy – nowo otwarta od razu ląduje na końcu, bez animacji. */
  const shown = useRef<string | null>(null);

  // przed pierwszym malowaniem: po dłuższej przerwie od razu pusty ekran startowy, bez mignięcia starej rozmowy
  useLayoutEffect(() => enterTutor(), []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < last - 4) follow.current = false;
      if (document.documentElement.scrollHeight - y - window.innerHeight < FOLLOW_DISTANCE) follow.current = true;
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const opened = shown.current !== sessionId;
    shown.current = sessionId;
    if (!ready || messages.length === 0) return;
    if (opened) follow.current = true;
    if (!follow.current) return;
    const calm = opened || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // na sam koniec strony: pole wiadomości (przyklejone do dołu) stoi wtedy pod ostatnim dymkiem, a nie na nim
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: calm ? "auto" : "smooth" });
  }, [messages, sessionId, ready]);

  async function addFiles(files: File[]) {
    if (files.length === 0 || preparing) return;
    setFileError(null);
    setPreparing(true);
    try {
      for (const file of files) {
        // z magazynu, nie z renderu: lista rośnie w trakcie pętli, a uczeń mógł w tym czasie zmienić ekran
        const current = tutorState().draft.attachments;
        if (current.length >= MAX_ATTACHMENTS) throw new Error(`Możesz dołączyć najwyżej ${MAX_ATTACHMENTS} pliki do jednej wiadomości.`);
        const slots = MAX_IMAGES - current.reduce((n, a) => n + imageCount(a), 0);
        let added: Attachment;
        if (isPdf(file)) {
          added = await preparePdf(file, slots);
          if (!pdfHasContent(added)) {
            throw new Error(`„${file.name}” to skan bez tekstu, a limit ${MAX_IMAGES} obrazów jest już zajęty – usuń któreś zdjęcie.`);
          }
        } else if (isImage(file)) {
          if (slots <= 0) throw new Error(`Korepetytor przyjmuje najwyżej ${MAX_IMAGES} obrazy na wiadomość (zdjęcia + skany z PDF-ów).`);
          added = await prepareImage(file, file.name);
        } else {
          throw new Error(`„${file.name}” – obsługuję tylko zdjęcia i pliki PDF.`);
        }
        setTutorDraft({ attachments: [...tutorState().draft.attachments, added] });
      }
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "Nie udało się dodać pliku.");
    } finally {
      setPreparing(false);
    }
  }

  function removeAttachment(id: string) {
    setTutorDraft({ attachments: tutorState().draft.attachments.filter((a) => a.id !== id) });
  }

  async function changeRange(pdf: PdfAttachment, from: number, to: number) {
    setFileError(null);
    setPreparing(true);
    try {
      const slots = MAX_IMAGES - attachments.reduce((n, a) => n + (a.id === pdf.id ? 0 : imageCount(a)), 0);
      const updated = await setPdfRange(pdf, from, to, slots);
      setTutorDraft({ attachments: tutorState().draft.attachments.map((a) => (a.id === pdf.id ? updated : a)) });
    } catch {
      setFileError("Nie udało się odczytać tych stron.");
    } finally {
      setPreparing(false);
    }
  }

  function send() {
    if ((!input.trim() && attachments.length === 0) || streaming || preparing) return;
    setFileError(null);
    follow.current = true;
    void sendTutorMessage();
  }

  function stop() {
    if (sessionId) stopTutorReply(sessionId);
  }

  function newChat() {
    setFileError(null);
    startTutorChat();
  }

  function applySuggestion(suggestion: TutorSuggestion) {
    void hapticTap();
    setTutorDraft({ text: suggestion.text, style: suggestion.style });
    inputRef.current?.focus();
  }

  // pole rośnie razem z tekstem (do ok. 8 linii), zamiast ucinać wklejone zadanie
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [input, ready, needsAccount]);

  if (!ready) return <ChatSkeleton />;

  const notice = tutor.notice;
  const error = fileError ?? (notice?.kind === "error" ? notice.message : null);

  return (
    <div className="flex flex-col gap-4">
      {needsAccount ? null : messages.length === 0 ? (
        <StartPanel
          onCamera={() => cameraRef.current?.click()}
          onFiles={() => fileRef.current?.click()}
          onSuggestion={applySuggestion}
          onHistory={onHistory}
          recent={sessionsOf(tutor, owner)}
          busy={preparing}
        />
      ) : (
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-widest text-muted">Rozmowa</p>
          <button onClick={newChat} className="flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted hover:text-ink">
            <Icon name="pencil" className="h-4 w-4" />
            Nowa rozmowa
          </button>
        </div>
      )}

      <ol className="flex flex-col gap-4" aria-live="polite">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <li key={i} className="ml-auto flex max-w-[85%] flex-col items-end gap-2">
              <SentAttachments message={m} />
              {/* wklejone zadania mają wzory w $…$ – w dymku jak wzory, a nie surowy LaTeX */}
              <p className="min-w-0 max-w-full overflow-x-auto rounded-3xl rounded-br-lg bg-brand px-4 py-3 text-on-brand shadow-float">
                <MathText text={m.content} />
              </p>
            </li>
          ) : (
            <li key={i} className="flex max-w-[95%] gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon name="sparkles" className="h-4 w-4" />
              </span>
              <div className="card min-w-0 rounded-tl-lg px-4 py-3 text-body">
                {m.content ? <RichText text={m.content} streaming={streaming && i === messages.length - 1} /> : <TypingDots />}
              </div>
            </li>
          ),
        )}
      </ol>

      {notice?.kind === "limit" && <AiLimitCard />}
      {error && (
        <p role="alert" className="rounded-2xl border border-bad/30 bg-bad-soft p-3 text-sm font-semibold text-bad">
          {error}
        </p>
      )}

      {needsAccount ? (
        <AccountGate
          title="Zaloguj się, żeby pisać do korepetytora"
          text={`Korepetytor AI działa na koncie – ${AI_FREE_DAILY_LIMIT} wiadomości dziennie za darmo. Konto zakładasz w kilka sekund przez Google albo e-mail, a postęp trafia do kopii w chmurze.`}
        />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void addFiles([...e.dataTransfer.files]);
          }}
          className={`sticky bottom-[calc(5.5rem+env(safe-area-inset-bottom))] flex flex-col gap-2 rounded-3xl border bg-card p-2 shadow-card transition-colors lg:bottom-6 ${
            dragging ? "border-brand ring-2 ring-brand/30" : "border-line"
          }`}
        >
          {(attachments.length > 0 || preparing) && (
            <div className="flex flex-wrap gap-2 px-1 pt-1">
              {attachments.map((a) =>
                a.kind === "image" ? (
                  <ImageChip key={a.id} image={a} onRemove={() => removeAttachment(a.id)} />
                ) : (
                  <PdfChip
                    key={a.id}
                    pdf={a}
                    disabled={preparing}
                    onRemove={() => removeAttachment(a.id)}
                    onRange={(from, to) => changeRange(a, from, to)}
                  />
                ),
              )}
              {preparing && (
                <span className="flex h-14 items-center gap-2 rounded-2xl bg-subtle px-3 text-xs font-bold text-muted">
                  <TypingDots />
                  Czytam plik…
                </span>
              )}
            </div>
          )}

          <div role="radiogroup" aria-label="Jak mam pomóc?" className="grid grid-cols-3 gap-1 px-1 pt-1">
            {(Object.keys(TUTOR_STYLES) as TutorStyle[]).map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={style === id}
                title={TUTOR_STYLES[id].hint}
                onClick={() => setTutorDraft({ style: id })}
                className={`min-h-9 rounded-full px-2 text-xs font-bold transition-colors ${
                  style === id ? "bg-brand text-on-brand" : "bg-subtle text-muted hover:text-ink"
                }`}
              >
                {TUTOR_STYLES[id].label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-1">
            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(e) => {
                void addFiles([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf,.pdf"
              multiple
              hidden
              onChange={(e) => {
                void addFiles([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={preparing || attachments.length >= MAX_ATTACHMENTS}
              aria-label="Dołącz zdjęcie lub PDF"
              title="Dołącz zdjęcie lub PDF"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-muted transition-colors hover:bg-subtle hover:text-ink disabled:opacity-40"
            >
              <Icon name="paperclip" className="h-5 w-5" />
            </button>
            <label htmlFor="tutor-input" className="sr-only">
              Wiadomość do korepetytora
            </label>
            <textarea
              id="tutor-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setTutorDraft({ text: e.target.value })}
              onPaste={(e) => {
                const files = [...e.clipboardData.files];
                if (files.length === 0) return;
                e.preventDefault();
                void addFiles(files);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Napisz albo wklej zadanie…"
              className="max-h-60 min-h-11 flex-1 resize-none overflow-y-auto bg-transparent px-2 py-2.5 text-ink placeholder:text-faint focus:outline-none"
            />
            {streaming ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Zatrzymaj odpowiedź"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-subtle text-ink"
              >
                <Icon name="stop" className="h-4 w-4" filled />
              </button>
            ) : (
              <button
                type="submit"
                disabled={(!input.trim() && attachments.length === 0) || preparing}
                aria-label="Wyślij"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-on-brand shadow-float transition-colors active:bg-brand-dark disabled:bg-subtle disabled:text-faint disabled:shadow-none"
              >
                <Icon name="send" className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>
      )}
      <p className="-mt-2 text-center text-xs text-muted">
        Korepetytor może się pomylić – sprawdzaj obliczenia. Do {MAX_IMAGES} zdjęć na wiadomość.
      </p>
    </div>
  );
}

/** Zarys ekranu startowego na czas wczytywania rozmów z urządzenia. */
function ChatSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Wczytywanie…</span>
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-24 rounded-3xl" />
        <Skeleton className="h-24 rounded-3xl" />
      </div>
      <Skeleton className="h-20 rounded-3xl" />
      <Skeleton className="h-28 rounded-3xl" />
    </div>
  );
}

/**
 * Pusty czat: najpierw to, z czym uczeń przychodzi naprawdę – zdjęcie albo wklejone zadanie – potem powrót do
 * ostatnich rozmów i „Twoje zadania” (ostatni arkusz, Pudełko porażek, najsłabszy dział).
 */
function StartPanel({
  onCamera,
  onFiles,
  onSuggestion,
  onHistory,
  recent,
  busy,
}: {
  onCamera: () => void;
  onFiles: () => void;
  onSuggestion: (s: TutorSuggestion) => void;
  onHistory: () => void;
  recent: TutorSession[];
  busy: boolean;
}) {
  const progress = useProgress();
  const attempts = useExamAttempts();
  const suggestions = progress ? tutorSuggestions(progress, attempts ?? []) : [];

  return (
    <section className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onCamera}
          disabled={busy}
          className="flex min-h-24 flex-col items-start justify-between gap-2 rounded-3xl bg-brand p-4 text-left text-on-brand shadow-float btn-hover active:bg-brand-dark disabled:opacity-60"
        >
          <Icon name="camera" className="h-6 w-6" />
          <span>
            <span className="block font-extrabold">Zrób zdjęcie zadania</span>
            <span className="block text-xs text-on-brand/80">z zeszytu, książki, arkusza</span>
          </span>
        </button>
        <button
          onClick={onFiles}
          disabled={busy}
          className="card card-hover flex min-h-24 flex-col items-start justify-between gap-2 p-4 text-left hover:border-brand/60 dark:hover:border-brand/40 disabled:opacity-60"
        >
          <Icon name="image" className="h-6 w-6 text-brand" />
          <span>
            <span className="block font-extrabold text-ink">Z galerii albo PDF</span>
            <span className="block text-xs text-muted">zrzut ekranu, skan, arkusz</span>
          </span>
        </button>
      </div>

      <RecentChats sessions={recent} onAll={onHistory} />

      {suggestions.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Twoje zadania</p>
          {suggestions.map((s) => (
            <button
              key={s.id}
              onClick={() => onSuggestion(s)}
              className="card card-hover flex items-center gap-3 p-4 text-left hover:border-brand/60 dark:hover:border-brand/40"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-brand">{s.source}</span>
                <MathText text={s.title} className="line-clamp-1 font-bold text-ink" />
                <span className="block text-xs text-muted">{TUTOR_STYLES[s.style].hint}</span>
              </span>
              <Icon name="chevron" className="h-4 w-4 shrink-0 text-faint" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-card text-muted shadow-card hover:text-ink"
    >
      <Icon name="close" className="h-3.5 w-3.5" />
    </button>
  );
}

function ImageChip({ image, onRemove }: { image: ImageAttachment; onRemove: () => void }) {
  return (
    <span className="relative">
      <ZoomableImage src={image.dataUrl} alt={image.name} className="h-14 w-14 rounded-2xl border border-line object-cover" />
      <RemoveButton label={`Usuń ${image.name}`} onClick={onRemove} />
    </span>
  );
}

/** Miniatura zdjęcia – po stuknięciu otwiera się na cały ekran. */
function ZoomableImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Powiększ: ${alt}`} className="press block shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- lokalny data URL */}
        <img src={src} alt={alt} className={className} />
      </button>
      {open && <ImageViewer src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}

function PdfChip({
  pdf,
  disabled,
  onRemove,
  onRange,
}: {
  pdf: PdfAttachment;
  disabled: boolean;
  onRemove: () => void;
  onRange: (from: number, to: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const parsed = parsePageRange(value, pdf.pageCount);

  function apply() {
    if (!parsed) return;
    onRange(parsed.from, parsed.to);
    setEditing(false);
  }

  return (
    <span className="relative flex h-14 max-w-full items-center gap-2.5 rounded-2xl border border-line bg-subtle py-2 pl-3 pr-4">
      <Icon name="file" className="h-5 w-5 shrink-0 text-muted" />
      <span className="min-w-0">
        <span className="block max-w-44 truncate text-sm font-bold text-ink">{pdf.name}</span>
        {editing ? (
          <span className="flex items-center gap-1">
            <input
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  apply();
                }
                if (e.key === "Escape") setEditing(false);
              }}
              placeholder={`np. 3-5 (1–${pdf.pageCount})`}
              aria-label="Zakres stron"
              className="w-28 rounded-lg border border-line bg-card px-1.5 py-0.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-brand/40"
            />
            <button type="button" disabled={!parsed} onClick={apply} className="rounded-lg px-1.5 py-0.5 text-xs font-bold text-brand disabled:text-faint">
              OK
            </button>
          </span>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setValue(pdf.from === pdf.to ? String(pdf.from) : `${pdf.from}-${pdf.to}`);
              setEditing(true);
            }}
            title="Zmień zakres stron"
            className="text-xs font-semibold text-muted underline decoration-dotted underline-offset-2 hover:text-ink"
          >
            {pdfPageLabel(pdf)}
          </button>
        )}
      </span>
      <RemoveButton label={`Usuń ${pdf.name}`} onClick={onRemove} />
    </span>
  );
}

function SentAttachments({ message }: { message: TutorMessage }) {
  if (!message.imageIds?.length && !message.files?.length) return null;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {message.files?.map((f, i) => (
        <span key={i} className="flex items-center gap-2 rounded-2xl border border-line bg-card px-3 py-2 shadow-card">
          <Icon name="file" className="h-4 w-4 shrink-0 text-muted" />
          <span className="min-w-0">
            <span className="block max-w-48 truncate text-sm font-bold text-ink">{f.name}</span>
            <span className="block text-xs text-muted">{f.detail}</span>
          </span>
        </span>
      ))}
      {message.imageIds?.map((id, i) => <SentImage key={id} id={id} alt={`Załącznik ${i + 1}`} />)}
    </div>
  );
}

/** Zdjęcie z rozmowy, czytane z urządzenia; gdy system je skasował – informacja zamiast pustego miejsca. */
function SentImage({ id, alt }: { id: string; alt: string }) {
  const url = useTutorImage(id);
  if (url === undefined) return <Skeleton className="h-28 w-28" />;
  if (url === null) {
    return (
      <span className="flex h-28 w-28 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line bg-subtle p-2 text-center text-xs font-semibold text-muted">
        <Icon name="image" className="h-5 w-5 text-faint" />
        Zdjęcie nie jest już zapisane
      </span>
    );
  }
  return <ZoomableImage src={url} alt={alt} className="h-28 w-28 rounded-2xl border border-line object-cover shadow-card" />;
}
