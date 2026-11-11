"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { useNow } from "@/components/layout/Countdown";
import BottomSheet from "@/components/ui/BottomSheet";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyState from "@/components/ui/EmptyState";
import Icon from "@/components/ui/Icon";
import MathText from "@/components/ui/MathText";
import { hapticTap } from "@/lib/haptics";
import {
  clearTutorHistory,
  deleteTutorSession,
  groupSessions,
  MAX_SESSIONS,
  messagesLabel,
  openTutorSession,
  sessionsOf,
  sessionTimeLabel,
  sessionTitle,
  useTutorChats,
  type TutorSession,
} from "@/lib/tutor-chats";

// Historia rozmów z korepetytorem: skrót „Ostatnie rozmowy” na pustym ekranie czatu i okno ze wszystkimi rozmowami.
// Rozmowy są tylko na urządzeniu (src/lib/tutor-chats.ts) – stąd też się je usuwa.

const keepOpen = () => {};

/** Tytuł (pierwsze pytanie ucznia) i pod spodem: kiedy, ile wiadomości, czy były zdjęcia. */
function SessionSummary({ session, now, status }: { session: TutorSession; now: number | null; status?: string }) {
  const photos = session.messages.some((m) => m.imageIds?.length);
  return (
    <span className="min-w-0 flex-1">
      <MathText text={sessionTitle(session)} className="line-clamp-2 font-bold leading-snug text-ink" />
      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
        {photos && <Icon name="image" className="h-3.5 w-3.5 shrink-0 text-faint" />}
        <span className="truncate">
          {status ? <span className="font-bold text-brand">{status} · </span> : null}
          {now === null ? "" : `${sessionTimeLabel(session.updatedAt, now)} · `}
          {messagesLabel(session.messages.length)}
        </span>
      </span>
    </span>
  );
}

/** Pusty ekran czatu: trzy ostatnie rozmowy, do których można wrócić jednym stuknięciem. */
export function RecentChats({ sessions, onAll }: { sessions: TutorSession[]; onAll: () => void }) {
  const now = useNow();
  if (sessions.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Ostatnie rozmowy</p>
        {sessions.length > 3 && (
          <button onClick={onAll} className="-my-2 min-h-11 text-sm font-bold text-brand">
            Wszystkie ({sessions.length})
          </button>
        )}
      </div>
      {sessions.slice(0, 3).map((session) => (
        <button
          key={session.id}
          onClick={() => {
            void hapticTap();
            openTutorSession(session.id);
          }}
          className="card card-hover flex items-center gap-3 p-4 text-left hover:border-brand/60 dark:hover:border-brand/40"
        >
          <SessionSummary session={session} now={now} />
          <Icon name="chevron" className="h-4 w-4 shrink-0 text-faint" />
        </button>
      ))}
    </div>
  );
}

/** Wszystkie rozmowy, pogrupowane po dniach; każdą można otworzyć albo usunąć. */
export default function HistorySheet({ owner, onClose }: { owner: string; onClose: () => void }) {
  const tutor = useTutorChats();
  const now = useNow();
  const sessions = sessionsOf(tutor, owner);
  const groups = now === null ? [] : groupSessions(sessions, now);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  function open(id: string) {
    void hapticTap();
    openTutorSession(id);
    onClose();
  }

  return createPortal(
    <>
      {/* przy otwartym potwierdzeniu Escape i „wstecz” zamykają tylko je, nie całe okno */}
      <BottomSheet title="Historia rozmów" onClose={clearing ? keepOpen : onClose}>
        {sessions.length === 0 ? (
          <EmptyState icon="message" title="Brak zapisanych rozmów">
            Każda rozmowa z korepetytorem zapisuje się tutaj sama – wrócisz do niej, kiedy zechcesz.
          </EmptyState>
        ) : (
          <div className="flex flex-col gap-5">
            {groups.map((group) => (
              <section key={group.label} className="flex flex-col gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-muted">{group.label}</h3>
                <ul className="flex flex-col gap-2">
                  {group.sessions.map((session) => {
                    const current = session.id === tutor.activeId;
                    const status = tutor.streaming.includes(session.id) ? "korepetytor pisze" : current ? "otwarta" : undefined;
                    return (
                      <li key={session.id} className={`flex items-center gap-1 rounded-2xl border bg-card pr-1 ${current ? "border-brand/50" : "border-line"}`}>
                        {confirming === session.id ? (
                          <div className="flex min-h-16 flex-1 items-center justify-between gap-2 py-2 pl-4 pr-1" role="group" aria-label="Potwierdź usunięcie rozmowy">
                            <p className="text-sm font-bold text-ink">Usunąć tę rozmowę?</p>
                            <span className="flex shrink-0 gap-2">
                              <button onClick={() => setConfirming(null)} className="min-h-11 rounded-xl bg-subtle px-3 text-sm font-bold text-body">
                                Anuluj
                              </button>
                              <button
                                onClick={() => {
                                  deleteTutorSession(session.id);
                                  setConfirming(null);
                                }}
                                className="min-h-11 rounded-xl bg-bad px-3 text-sm font-bold text-on-bad"
                              >
                                Usuń
                              </button>
                            </span>
                          </div>
                        ) : (
                          <>
                            <button onClick={() => open(session.id)} className="press flex min-h-16 min-w-0 flex-1 items-center py-3 pl-4 pr-2 text-left">
                              <SessionSummary session={session} now={now} status={status} />
                            </button>
                            <button
                              onClick={() => setConfirming(session.id)}
                              aria-label={`Usuń rozmowę: ${sessionTitle(session)}`}
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-faint transition-colors hover:bg-subtle hover:text-bad"
                            >
                              <Icon name="trash" className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <div className="flex flex-col items-start gap-1 border-t border-line pt-4">
              <p className="text-xs text-muted">
                Rozmowy i zdjęcia są zapisane tylko na tym urządzeniu – najwyżej {MAX_SESSIONS} ostatnich rozmów. Nie trafiają do kopii postępu w chmurze.
              </p>
              <button onClick={() => setClearing(true)} className="-ml-1 min-h-11 px-1 text-sm font-bold text-bad">
                Usuń całą historię
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
      {clearing && (
        <ConfirmDialog
          title="Usunąć całą historię rozmów?"
          confirmLabel="Usuń wszystko"
          icon="trash"
          onCancel={() => setClearing(false)}
          onConfirm={() => {
            clearTutorHistory(owner);
            setClearing(false);
          }}
        >
          Znikną wszystkie rozmowy z korepetytorem i dołączone do nich zdjęcia. Tego nie da się cofnąć – postęp nauki zostaje bez zmian.
        </ConfirmDialog>
      )}
    </>,
    document.body,
  );
}
