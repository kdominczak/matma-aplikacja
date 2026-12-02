"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import BottomSheet from "@/components/ui/BottomSheet";
import Icon from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Skeleton";
import { challengeLink, resultCard, shareText } from "@/lib/challenge";
import { hapticTap } from "@/lib/haptics";
import { canDownload, copyText, downloadBlob, share } from "@/lib/share";
import { CARD_HEIGHT, CARD_WIDTH, renderResultCard } from "@/lib/share-card";
import type { ExamAttempt, ExamSheet } from "@/types/exam";

// Karta wyniku arkusza do wrzucenia w relację albo wysłania znajomemu: obraz 9:16 z wynikiem i kodem arkusza,
// a w treści wiadomości link, pod którym znajomy rozwiąże ten sam arkusz i zobaczy wynik do pobicia.

type Rendered = { blob: Blob; url: string } | "error" | null;

function useCardImage(exam: ExamSheet, attempt: ExamAttempt): Rendered {
  const card = useMemo(() => resultCard(exam, attempt), [exam, attempt]);
  const [rendered, setRendered] = useState<Rendered>(null);
  useEffect(() => {
    let alive = true;
    let url: string | null = null;
    renderResultCard(card)
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setRendered({ blob, url });
      })
      .catch(() => {
        if (alive) setRendered("error");
      });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [card]);
  return rendered;
}

/** Okno z podglądem karty: udostępnij, zapisz obraz, skopiuj link albo kod. */
export default function ShareResultSheet({ exam, attempt, onClose }: { exam: ExamSheet; attempt: ExamAttempt; onClose: () => void }) {
  const image = useCardImage(exam, attempt);
  const [status, setStatus] = useState<string | null>(null);
  const link = challengeLink(exam, attempt.percent);
  const code = exam.kind === "losowy" && exam.code ? exam.code.toUpperCase() : null;
  const fileName = `matezmatyka-wynik-${(code ?? exam.id).toLowerCase()}.png`;
  const ready = image !== null && image !== "error";

  async function shareCard() {
    void hapticTap();
    const outcome = await share({
      text: shareText(exam, attempt, link),
      title: "Udostępnij wynik",
      image: ready ? { blob: image.blob, fileName } : undefined,
    });
    if (outcome === "copied") setStatus(link ? "Tekst z linkiem jest w schowku – wklej go w wiadomości." : "Tekst z kodem arkusza jest w schowku – wklej go w wiadomości.");
    else if (outcome === "failed") setStatus("Nie udało się udostępnić. Zrób zrzut ekranu karty albo skopiuj link.");
    else if (outcome === "shared") setStatus(null);
  }

  async function copy(text: string, done: string) {
    void hapticTap();
    setStatus((await copyText(text)) ? done : "Nie udało się skopiować – zaznacz i skopiuj ręcznie.");
  }

  return createPortal(
    <BottomSheet title="Karta wyniku" onClose={onClose}>
      <div className="flex flex-col items-center gap-4">
        {image === "error" ? (
          <p className="w-full rounded-2xl bg-subtle p-4 text-sm text-muted">Nie udało się narysować karty na tym urządzeniu. Link i kod arkusza nadal możesz skopiować.</p>
        ) : ready ? (
          // eslint-disable-next-line @next/next/no-img-element -- lokalny obraz z canvasa (blob URL)
          <img
            src={image.url}
            width={CARD_WIDTH}
            height={CARD_HEIGHT}
            alt={`Karta wyniku: ${attempt.percent}% z arkusza ${exam.title}`}
            className="h-auto max-h-[52dvh] w-auto rounded-3xl border border-line shadow-card"
          />
        ) : (
          <Skeleton className="aspect-[9/16] h-[52dvh] max-w-full rounded-3xl" />
        )}

        <p className="text-center text-sm text-muted">
          {code ? (
            <>
              Znajomy rozwiąże dokładnie ten sam arkusz – z kodu <strong className="font-mono font-extrabold tracking-widest text-ink">{code}</strong>
              {link ? " albo z linku w wiadomości" : " w zakładce Arkusze"}.
            </>
          ) : link ? (
            "Link w wiadomości otwiera ten sam arkusz z Twoim wynikiem do pobicia."
          ) : (
            "Znajomy znajdzie ten sam arkusz w zakładce Arkusze."
          )}
        </p>

        <div className="flex w-full flex-col gap-2">
          <button
            onClick={() => void shareCard()}
            disabled={image === null}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta shadow-float btn-hover active:bg-cta-dark disabled:opacity-60"
          >
            <Icon name="share" className="h-5 w-5" />
            Udostępnij
          </button>
          <div className="flex flex-wrap gap-2">
            {ready && canDownload() && (
              <button
                onClick={() => {
                  void hapticTap();
                  downloadBlob(image.blob, fileName);
                  setStatus("Obraz zapisany – wrzuć go w relację albo wyślij znajomym.");
                }}
                className="press flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-4 text-sm font-bold text-ink"
              >
                <Icon name="image" className="h-4 w-4" />
                Zapisz obraz
              </button>
            )}
            {link ? (
              <button
                onClick={() => void copy(link, "Link skopiowany.")}
                className="press flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-4 text-sm font-bold text-ink"
              >
                <Icon name="copy" className="h-4 w-4" />
                Kopiuj link
              </button>
            ) : code ? (
              <button
                onClick={() => void copy(code, "Kod arkusza skopiowany.")}
                className="press flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-card px-4 text-sm font-bold text-ink"
              >
                <Icon name="copy" className="h-4 w-4" />
                Kopiuj kod
              </button>
            ) : null}
          </div>
        </div>
        <p role="status" className="min-h-5 text-center text-sm font-semibold text-muted">
          {status}
        </p>
      </div>
    </BottomSheet>,
    document.body,
  );
}
