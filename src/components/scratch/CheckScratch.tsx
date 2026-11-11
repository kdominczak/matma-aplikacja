"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { checkMessage, scratchAttachment, type ScratchField } from "@/components/scratch/scratch-export";
import BottomSheet from "@/components/ui/BottomSheet";
import Icon from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAccount } from "@/lib/account";
import type { ImageAttachment } from "@/lib/attachments";
import { hapticTap } from "@/lib/haptics";
import { isPremium, usePremium } from "@/lib/premium";
import { sendTutorMessage, startTutorChat } from "@/lib/tutor-chats";
import type { ScratchItem } from "@/types/scratch";

// „Sprawdź mój brudnopis”: podgląd dokładnie tego zdjęcia, które dostanie korepetytor (biała kartka, kadr na
// rysunek), opcjonalna uwaga ucznia i wysyłka w trybie „Sprawdź moje”. Odpowiedź spływa w korepetytorze
// (src/lib/tutor-chats.ts) – rozmowa zostaje w historii razem ze zdjęciem. W arkuszu tego przycisku nie ma.

type Image = ImageAttachment | "empty" | null;

export default function CheckScratchSheet({ items, prompt, field, onClose }: { items: ScratchItem[]; prompt?: string; field: ScratchField; onClose: () => void }) {
  const router = useRouter();
  const account = useAccount();
  const premium = usePremium();
  const [image, setImage] = useState<Image>(null);
  const [comment, setComment] = useState("");
  const signedIn = account.status === "email";
  const left = premium.status === "ready" && !isPremium(premium) ? Math.max(0, premium.aiLimit - premium.aiUsed) : null;

  // rysowanie po pierwszym malowaniu okna – szkielet pojawia się od razu
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setImage(scratchAttachment(items, field) ?? "empty");
      } catch {
        setImage("empty");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [items, field]);

  function send() {
    if (!image || image === "empty") return;
    void hapticTap();
    startTutorChat({ text: checkMessage(prompt, comment), attachments: [image], style: "sprawdz" });
    // bez konta wiadomość czeka w polu – korepetytor pokaże logowanie, a po nim wystarczy „Wyślij”
    if (signedIn) void sendTutorMessage();
    onClose();
    router.push("/korepetytor");
  }

  return createPortal(
    <BottomSheet title="Sprawdź mój brudnopis" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Korepetytor AI dostanie to zdjęcie i treść zadania. Oceni rozwiązanie jak egzaminator: co jest dobrze, gdzie jest pierwszy błąd i ile punktów
          dostałbyś na maturze.
        </p>

        {image === null ? (
          <Skeleton className="h-48 w-full rounded-2xl" />
        ) : image === "empty" ? (
          <p className="rounded-2xl bg-subtle p-4 text-sm text-muted">Na kartce nie ma jeszcze nic do sprawdzenia – zapisz rozwiązanie w brudnopisie.</p>
        ) : (
          <div className="flex justify-center rounded-2xl border border-line bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- lokalny obraz z canvasa (data URL) */}
            <img src={image.dataUrl} alt="Zdjęcie brudnopisu, które dostanie korepetytor" className="max-h-[38dvh] w-auto max-w-full object-contain" />
          </div>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
          Coś do dodania? (opcjonalnie)
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            maxLength={500}
            placeholder="np. Nie wiem, czy dobrze wyznaczyłem dziedzinę."
            className="resize-none rounded-2xl border border-line bg-surface px-4 py-3 text-base font-normal text-ink placeholder:text-faint focus:border-brand focus:outline-none"
          />
        </label>

        <button
          onClick={send}
          disabled={!image || image === "empty"}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-cta font-bold text-on-cta shadow-float btn-hover active:bg-cta-dark disabled:opacity-60"
        >
          <Icon name="sparkles" className="h-5 w-5" />
          {signedIn ? "Wyślij do sprawdzenia" : "Dalej – zaloguj się"}
        </button>
        <p className="text-center text-xs text-muted">
          {!signedIn
            ? "Korepetytor działa na koncie – zalogujesz się w kilka sekund, a zdjęcie poczeka w wiadomości."
            : left !== null
              ? `To 1 wiadomość z dziennego limitu – zostało ${left} z ${premium.aiLimit}.`
              : "Tryb „Sprawdź moje” – ocena jak na maturze."}
        </p>
      </div>
    </BottomSheet>,
    document.body,
  );
}
