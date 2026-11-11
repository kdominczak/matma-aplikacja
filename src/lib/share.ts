import { Capacitor } from "@capacitor/core";

// Udostępnianie z aplikacji: obraz (karta wyniku) z tekstem albo sam tekst.
//  • telefon (Capacitor): systemowe okno udostępniania – WebView Androida nie ma `navigator.share`, więc idzie to
//    przez wtyczki Share i Filesystem (obraz trafia najpierw do pamięci podręcznej aplikacji),
//  • przeglądarka w telefonie: Web Share z plikiem,
//  • komputer i starsze przeglądarki: tekst do schowka, a obraz do pobrania przyciskiem „Zapisz obraz”.

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

export interface SharePayload {
  text: string;
  /** Tytuł okna udostępniania (Android). */
  title?: string;
  image?: { blob: Blob; fileName: string };
}

const cancelled = (error: unknown) => error instanceof Error && (error.name === "AbortError" || /cancel/i.test(error.message));

async function toBase64(blob: Blob): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Nie udało się odczytać obrazu."));
    reader.readAsDataURL(blob);
  });
  return dataUrl.slice(dataUrl.indexOf(",") + 1);
}

/** Systemowe okno udostępniania w aplikacji na telefonie (wtyczki ładowane tylko tam). */
async function shareNative({ text, title, image }: SharePayload): Promise<ShareOutcome> {
  const { Share } = await import("@capacitor/share");
  let files: string[] | undefined;
  if (image) {
    const { Directory, Filesystem } = await import("@capacitor/filesystem");
    const saved = await Filesystem.writeFile({ path: image.fileName, data: await toBase64(image.blob), directory: Directory.Cache });
    files = [saved.uri];
  }
  await Share.share({ text, dialogTitle: title, ...(files ? { files } : {}) });
  return "shared";
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Udostępnia kartę z tekstem (albo sam tekst). Zwraca, co się stało: „shared” – otwarto okno udostępniania,
 * „copied” – nie było jak udostępnić, tekst jest w schowku, „cancelled” – uczeń zamknął okno, „failed” – nic nie wyszło.
 */
export async function share(payload: SharePayload): Promise<ShareOutcome> {
  try {
    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Share") && (!payload.image || Capacitor.isPluginAvailable("Filesystem"))) {
      return await shareNative(payload);
    }
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      const file = payload.image ? new File([payload.image.blob], payload.image.fileName, { type: payload.image.blob.type || "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: payload.text, title: payload.title });
        return "shared";
      }
      // bez pliku: sam tekst z linkiem (obraz zostaje do zapisania przyciskiem)
      await navigator.share({ text: payload.text, title: payload.title });
      return "shared";
    }
  } catch (error) {
    if (cancelled(error)) return "cancelled";
    // okno udostępniania zawiodło – niżej zostaje schowek
  }
  return (await copyText(payload.text)) ? "copied" : "failed";
}

/** Czy ta platforma potrafi zapisać obraz zwykłym pobraniem (przeglądarka; w aplikacji na telefonie – nie). */
export function canDownload(): boolean {
  return !Capacitor.isNativePlatform();
}

/** Pobiera obraz jako plik (przeglądarka). */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
