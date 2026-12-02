"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon, { type IconName } from "@/components/ui/Icon";
import Wordmark from "@/components/ui/Wordmark";
import { CKE_DISCLAIMER, LEGAL } from "@/data/legal";
import { AI_ENABLED } from "@/lib/ai-config";
import { hapticTap } from "@/lib/haptics";
import { skipLanding } from "@/lib/landing";
import { AI_FREE_DAILY_LIMIT, AI_PREMIUM_DAILY_LIMIT, GRADING_DAILY_LIMIT } from "@/lib/limits";
import { formatPln, WEB_PLANS } from "../../../supabase/functions/_shared/stripe";

export interface LandingStats {
  ckeSheets: number;
  ckeFrom: number;
  ckeTo: number;
  tasks: number;
  basicTopics: number;
  extendedTopics: number;
}

/** Ceny pokazujemy, gdy płatności na stronie są włączone (build z NEXT_PUBLIC_WEB_PAYMENTS=stripe). */
const PAYMENTS = process.env.NEXT_PUBLIC_WEB_PAYMENTS === "stripe";

/** „2437” → „ponad 2400” – liczba z danych, zaokrąglona w dół, żeby nie obiecywać więcej. */
const atLeast = (n: number) => (n >= 1000 ? `ponad ${(Math.floor(n / 100) * 100).toLocaleString("pl-PL")}` : `${n}`);

/**
 * Strona startowa dla gości pod „/” (kto nie zaczął jeszcze nauki na tym urządzeniu – src/lib/landing.ts).
 * Bez menu aplikacji, w HTML-u od razu (wyszukiwarki, podgląd linku). Tylko prawdziwe liczby i funkcje – bez opinii
 * i obietnic wyniku. „Zacznij” prowadzi do powitania aplikacji, „Mam konto” – do logowania w Ustawieniach.
 */
export default function Landing({ stats }: { stats: LandingStats }) {
  const router = useRouter();

  function start() {
    hapticTap();
    skipLanding();
    window.scrollTo({ top: 0 });
  }

  function signIn() {
    hapticTap();
    skipLanding();
    router.push("/ustawienia");
  }

  const features: { icon: IconName; title: string; text: string }[] = [
    {
      icon: "tasks",
      title: "Zadania z każdego działu",
      text: `${atLeast(stats.tasks)} zadań: ${stats.basicTopics} działów podstawy i ${stats.extendedTopics} rozszerzenia. Do każdego działu lekcja krok po kroku, wzory i typowe pułapki CKE.`,
    },
    {
      icon: "file",
      title: "Prawdziwe arkusze CKE",
      text: `${stats.ckeSheets} oficjalnych arkuszy z lat ${stats.ckeFrom}–${stats.ckeTo} z kluczem. Tryb egzaminu na czas, a zadania otwarte ocenisz krokami – tak jak egzaminator.`,
    },
    {
      icon: "target",
      title: "Plan na dziś i szacowany wynik",
      text: "Codziennie kilkanaście minut: powtórki tego, co ucieka, i dział, który da najwięcej punktów. Widzisz, ile punktów masz już pewnych, na tle progu i celu.",
    },
    ...(AI_ENABLED
      ? [
          {
            icon: "sparkles" as const,
            title: "Korepetytor AI",
            text: "Nie wiesz, jak ruszyć? Zapytaj o zadanie, wyślij zdjęcie kartki albo brudnopisu – korepetytor podpowie następny krok, zamiast podać sam wynik.",
          },
        ]
      : []),
  ];

  return (
    <div data-landing className="min-h-dvh bg-surface pt-[env(safe-area-inset-top)]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <span className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-xl font-extrabold text-on-brand shadow-float">Σ</span>
          <Wordmark className="text-xl text-ink" />
        </span>
        <button onClick={signIn} className="flex min-h-11 items-center rounded-2xl border border-line bg-card px-4 text-sm font-bold text-ink hover:border-brand/60">
          Mam konto
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 pb-16 sm:px-6 lg:gap-24">
        {/* ── bohater ── */}
        <section className="relative overflow-hidden rounded-3xl bg-navy px-6 py-10 text-white shadow-card sm:px-10 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 lg:py-16">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Matura z matematyki · podstawa i rozszerzenie</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Matura z matmy – <span className="text-brand">ez</span>, bo krok po kroku.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white/80">
              Lekcje, zadania z każdego działu i oficjalne arkusze CKE w jednym miejscu. Codziennie wiesz, co ćwiczyć, i widzisz, ile punktów masz już
              w zasięgu.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={start}
                className="btn-shine flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta px-6 font-bold text-on-cta shadow-float active:bg-cta-dark"
              >
                Zacznij za darmo <Icon name="arrow" className="h-4 w-4" />
              </button>
              <Link
                href="/arkusze"
                onClick={() => skipLanding()}
                className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/20 px-6 font-bold text-white hover:bg-white/10"
              >
                <Icon name="file" className="h-4 w-4" /> Zobacz arkusze CKE
              </Link>
            </div>
            <p className="mt-4 text-sm text-white/60">Bez zakładania konta. Działa w przeglądarce – na telefonie i komputerze.</p>
          </div>

          {/* ilustracja: przedział szacowanego wyniku na tle progu i celu (jak na ekranie głównym) */}
          <div aria-hidden className="relative mt-10 rounded-3xl border border-white/10 bg-white/5 p-6 lg:mt-0">
            <p className="text-xs font-extrabold uppercase tracking-widest text-white/50">Szacowany wynik</p>
            <p className="mt-2 whitespace-nowrap font-display text-5xl font-extrabold tabular-nums sm:text-6xl">
              24–33 <span className="text-lg font-bold text-white/50 sm:text-xl">/ 50 pkt</span>
            </p>
            <div className="relative mt-6 h-3 rounded-full bg-white/10">
              <div className="absolute inset-y-0 left-0 w-[66%] rounded-full bg-brand/35" />
              <div className="absolute inset-y-0 left-0 w-[48%] rounded-full bg-brand" />
              <div className="absolute -top-1.5 h-6 w-0.5 bg-white/50" style={{ left: "30%" }} />
              <div className="absolute -top-1.5 h-6 w-0.5 bg-white" style={{ left: "60%" }} />
            </div>
            <div className="relative mt-3 h-5 text-sm font-semibold text-white/60">
              <span className="absolute -translate-x-1/2" style={{ left: "30%" }}>
                próg
              </span>
              <span className="absolute -translate-x-1/2" style={{ left: "60%" }}>
                cel
              </span>
            </div>
            <p className="mt-5 text-sm text-white/60">Przykład. Twój wynik policzymy z Twoich odpowiedzi – dół przedziału to punkty, które już masz pewne.</p>
          </div>
        </section>

        {/* ── liczby ── */}
        <section aria-label="W liczbach" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { value: `${stats.ckeSheets}`, label: `arkuszy CKE z kluczem (${stats.ckeFrom}–${stats.ckeTo})` },
            { value: atLeast(stats.tasks), label: "zadań z podpowiedziami i rozwiązaniem" },
            { value: `${stats.basicTopics + stats.extendedTopics}`, label: "działów z lekcją, wzorami i zadaniami" },
          ].map((item) => (
            <div key={item.label} className="card p-5">
              <p className="font-display text-3xl font-extrabold text-ink tabular-nums">{item.value}</p>
              <p className="mt-1 text-sm text-muted">{item.label}</p>
            </div>
          ))}
        </section>

        {/* ── co jest w środku ── */}
        <section className="flex flex-col gap-6" aria-labelledby="features-title">
          <h2 id="features-title" className="text-3xl font-extrabold tracking-tight text-ink">
            Wszystko do matury z matmy
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {features.map((f) => (
              <li key={f.title} className="card flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-ink">{f.title}</h3>
                  <p className="mt-1 text-body">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ── jak to działa ── */}
        <section className="flex flex-col gap-6" aria-labelledby="how-title">
          <h2 id="how-title" className="text-3xl font-extrabold tracking-tight text-ink">
            Jak to działa
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              { title: "Ustaw cel", text: "Wybierz poziom matury i ile punktów chcesz zdobyć. Krótki test na start pokaże, od czego zacząć." },
              { title: "Ucz się po kilkanaście minut", text: "Plan na dziś dobiera powtórki i zadania z działów, które dają najwięcej punktów do Twojego celu." },
              { title: "Sprawdź się na arkuszu", text: "Rozwiąż prawdziwy arkusz CKE na czas. Wynik zobaczysz w podziale na działy – z drogą do poprawy." },
            ].map((step, i) => (
              <li key={step.title} className="card flex flex-col gap-2 p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display font-extrabold text-on-brand">{i + 1}</span>
                <h3 className="text-lg font-extrabold text-ink">{step.title}</h3>
                <p className="text-body">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ── cennik ── */}
        <section className="flex flex-col gap-6" aria-labelledby="price-title">
          <h2 id="price-title" className="text-3xl font-extrabold tracking-tight text-ink">
            Za darmo – naprawdę
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="card flex flex-col gap-3 p-6">
              <p className="text-xs font-extrabold uppercase tracking-widest text-muted">Darmowa</p>
              <p className="font-display text-4xl font-extrabold text-ink">0 zł</p>
              <ul className="flex flex-col gap-2 text-body">
                {[
                  "Wszystkie lekcje, zadania i arkusze CKE",
                  "Plan na dziś, powtórki i szacowany wynik",
                  ...(AI_ENABLED ? [`Korepetytor AI: ${AI_FREE_DAILY_LIMIT} wiadomości dziennie (z kontem)`] : []),
                ].map((line) => (
                  <li key={line} className="flex gap-2">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-good" /> {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card flex flex-col gap-3 border-brand/50 p-6">
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">Premium</p>
              <p className="font-display text-4xl font-extrabold text-ink">
                {PAYMENTS ? `od ${formatPln(WEB_PLANS.days30.amount)}` : "wkrótce"}
              </p>
              <ul className="flex flex-col gap-2 text-body">
                {[
                  ...(AI_ENABLED
                    ? [`Korepetytor AI: do ${AI_PREMIUM_DAILY_LIMIT} wiadomości dziennie`, `Ocena zadań otwartych ze zdjęcia kartki – do ${GRADING_DAILY_LIMIT} dziennie`]
                    : []),
                  ...(PAYMENTS
                    ? [`${formatPln(WEB_PLANS.days30.amount)} za 30 dni albo ${formatPln(WEB_PLANS.pass.amount)} za pakiet do matury`, "Płacisz raz – bez subskrypcji i odnawiania (BLIK, Przelewy24, karta)"]
                    : []),
                ].map((line) => (
                  <li key={line} className="flex gap-2">
                    <Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-brand" /> {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── pytania ── */}
        <section className="flex flex-col gap-4" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-3xl font-extrabold tracking-tight text-ink">
            Pytania
          </h2>
          {[
            {
              q: "Czy muszę zakładać konto?",
              a: "Nie. Uczysz się od razu, a postęp zapisuje się w przeglądarce. Konto (e-mail albo Google) przyda się, gdy chcesz mieć kopię postępu na innym urządzeniu i korzystać z korepetytora AI.",
            },
            {
              q: "Skąd są zadania?",
              a: `Arkusze CKE są przepisane z oficjalnych arkuszy i zasad oceniania, z podaniem sesji i roku. Pozostałe zadania przygotowaliśmy sami według wymagań egzaminu. ${CKE_DISCLAIMER}`,
            },
            {
              q: "Czy jest poziom rozszerzony?",
              a: `Tak – ${stats.extendedTopics} działów rozszerzenia z lekcjami i zadaniami oraz rozszerzone arkusze CKE. Możesz uczyć się do obu matur naraz.`,
            },
            {
              q: "Czy działa na telefonie?",
              a: "Tak – w przeglądarce. Dodaj stronę do ekranu głównego, a otworzy się jak aplikacja, z brudnopisem i kalkulatorem przy zadaniu.",
            },
          ].map((item) => (
            <details key={item.q} className="card group p-5">
              <summary className="flex min-h-6 cursor-pointer list-none items-center justify-between gap-3 font-extrabold text-ink">
                {item.q}
                <Icon name="chevron" className="h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-body">{item.a}</p>
            </details>
          ))}
        </section>

        {/* ── na koniec ── */}
        <section className="flex flex-col items-start gap-4 rounded-3xl bg-navy p-8 text-white sm:items-center sm:text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Zacznij dziś – kilkanaście minut wystarczy.</h2>
          <button
            onClick={start}
            className="btn-shine flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cta px-6 font-bold text-on-cta shadow-float active:bg-cta-dark"
          >
            Zacznij za darmo <Icon name="arrow" className="h-4 w-4" />
          </button>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {LEGAL.appName} · {CKE_DISCLAIMER}
          </p>
          <nav className="flex flex-wrap gap-4" aria-label="Dokumenty">
            <Link href="/regulamin" className="font-bold hover:text-ink">
              Regulamin
            </Link>
            <Link href="/prywatnosc" className="font-bold hover:text-ink">
              Prywatność
            </Link>
            <a href={`mailto:${LEGAL.contactEmail}`} className="font-bold hover:text-ink">
              Kontakt
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
