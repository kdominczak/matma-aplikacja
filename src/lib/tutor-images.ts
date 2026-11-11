import { useEffect, useState } from "react";

// Zdjęcia z rozmów z korepetytorem. Tekst rozmów leży w Preferences (tutor-chats.ts), a zdjęcia osobno w IndexedDB:
// JPEG 1280 px to 200–450 tys. znaków, a Preferences w przeglądarce dzieli limit localStorage (~5 MB) z postępem
// i brudnopisem – kilka zdjęć mogłoby zablokować zapis postępu. IndexedDB system potrafi wyczyścić (iOS przy braku
// miejsca), więc zdjęcie jest zapisane „na ile się da”: gdy zniknie, dymek pokazuje informację, a tekst rozmowy zostaje.

const DB_NAME = "matma-tutor";
const STORE = "images";
/** Ostatnio wysłane i oglądane zdjęcia w pamięci – widać je od razu, działają też bez IndexedDB. */
const CACHE_SIZE = 12;

const cache = new Map<string, string>();
let opening: Promise<IDBDatabase | null> | null = null;

function remember(id: string, dataUrl: string) {
  cache.delete(id);
  cache.set(id, dataUrl);
  for (const oldest of cache.keys()) {
    if (cache.size <= CACHE_SIZE) break;
    cache.delete(oldest);
  }
}

function open(): Promise<IDBDatabase | null> {
  opening ??= new Promise((resolve) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null); // magazyn zablokowany (np. tryb prywatny) – zostaje pamięć
    }
  });
  return opening;
}

/** Jedna transakcja na magazynie zdjęć; `null`, gdy IndexedDB nie działa albo operacja się nie udała. */
async function transact<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | null> {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, mode);
      const request = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request ? request.result : null);
      tx.onerror = () => resolve(null);
      tx.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Zapisuje zdjęcie wysłane do korepetytora (data URL JPEG). Widać je od razu, zapis na urządzeniu idzie w tle. */
export async function saveTutorImage(id: string, dataUrl: string): Promise<void> {
  remember(id, dataUrl);
  await transact("readwrite", (store) => store.put(dataUrl, id));
}

/** Zdjęcie z rozmowy; `null` – nie ma go już na urządzeniu. */
export async function loadTutorImage(id: string): Promise<string | null> {
  const cached = cache.get(id);
  if (cached) return cached;
  const stored = await transact<unknown>("readonly", (store) => store.get(id));
  if (typeof stored !== "string") return null;
  remember(id, stored);
  return stored;
}

export async function deleteTutorImages(ids: string[]): Promise<void> {
  for (const id of ids) cache.delete(id);
  if (ids.length === 0) return;
  await transact("readwrite", (store) => {
    for (const id of ids) store.delete(id);
  });
}

/**
 * Usuwa zdjęcia, do których nie odwołuje się już żadna rozmowa (usunięta rozmowa, nieudana wysyłka, limit).
 * `used` jest wołane dopiero po odczycie kluczy – zdjęcie dopisane w międzyczasie ma już wtedy swoją rozmowę.
 */
export async function keepOnlyTutorImages(used: () => ReadonlySet<string>): Promise<void> {
  const keys = (await transact("readonly", (store) => store.getAllKeys())) ?? [];
  const keep = used();
  const unused = new Set([...keys.map(String), ...cache.keys()].filter((id) => !keep.has(id)));
  await deleteTutorImages([...unused]);
}

/** Usuwa wszystkie zdjęcia z rozmów (usunięcie konta). */
export async function clearTutorImages(): Promise<void> {
  cache.clear();
  await transact("readwrite", (store) => store.clear());
}

/** Zdjęcie do dymka: adres danych, `null` – nie ma go już na urządzeniu, `undefined` – jeszcze się wczytuje. */
export function useTutorImage(id: string): string | null | undefined {
  const [loaded, setLoaded] = useState<{ id: string; url: string | null } | null>(null);
  useEffect(() => {
    let alive = true;
    void loadTutorImage(id).then((url) => {
      if (alive) setLoaded({ id, url });
    });
    return () => {
      alive = false;
    };
  }, [id]);
  return loaded?.id === id ? loaded.url : cache.get(id);
}
