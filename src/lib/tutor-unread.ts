import { useSyncExternalStore } from "react";

// Kropka na zakładce „Korepetytor”: odpowiedź (albo błąd wysyłki) pojawiła się, gdy uczeń był na innym ekranie.
// Osobny, lekki moduł – czyta go AppShell na każdym ekranie, bez wciągania całego magazynu rozmów (tutor-chats.ts).

let unread = false;
const listeners = new Set<() => void>();

export function setTutorUnread(value: boolean) {
  if (unread === value) return;
  unread = value;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Czy w korepetytorze czeka coś, czego uczeń jeszcze nie widział. */
export function tutorUnread(): boolean {
  return unread;
}

export function useTutorUnread(): boolean {
  return useSyncExternalStore(subscribe, tutorUnread, () => false);
}
