"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import CkeGate from "@/components/layout/CkeGate";
import { useShowLanding } from "@/lib/landing";
import Wordmark from "@/components/ui/Wordmark";
import Countdown from "@/components/layout/Countdown";
import GlowBackground from "@/components/layout/GlowBackground";
import Icon, { type IconName } from "@/components/ui/Icon";
import { ThemeSwitcher, ThemeToggle } from "@/components/ui/ThemeToggle";
import { forgetLegacyAiKey } from "@/lib/ai-config";
import { useAppSettings } from "@/lib/app-settings";
import { startPurchases } from "@/lib/purchases";
import { streak, useProgress } from "@/lib/progress";
import { onReminderTap, syncReminders } from "@/lib/reminders";
import { useTutorUnread } from "@/lib/tutor-unread";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Na telefonie w dolnym pasku; pozostałe trafiają do „Więcej”. */
  primary: boolean;
  description: string;
}

const NAV: NavItem[] = [
  { href: "/", label: "Ucz się", icon: "home", primary: true, description: "Plan nauki i dzienne wyzwanie" },
  { href: "/zadania", label: "Zadania", icon: "tasks", primary: true, description: "Zadania maturalne z wybranego działu" },
  { href: "/wzory", label: "Wzory", icon: "book", primary: false, description: "Wszystkie wzory z działów" },
  { href: "/arkusze", label: "Arkusze", icon: "file", primary: true, description: "Próbne matury, losowe arkusze i archiwum CKE" },
  { href: "/korepetytor", label: "Korepetytor", icon: "sparkles", primary: true, description: "Wklej zadanie i rozwiąż je z AI" },
  { href: "/profil", label: "Profil", icon: "user", primary: true, description: "Zdjęcie, statystyki i postępy" },
  { href: "/raport", label: "Raport maturalny", icon: "chart", primary: false, description: "Szacowany wynik i gdzie są Twoje punkty" },
  { href: "/opanowane", label: "Opanowane działy", icon: "checkCircle", primary: false, description: "Które działy masz już opanowane" },
  { href: "/ustawienia", label: "Ustawienia", icon: "settings", primary: false, description: "Cel, motyw, korepetytor AI, dane" },
];

function useActiveHref() {
  // trailingSlash: true → ścieżki mogą kończyć się „/”; działy należą do „Ucz się”, pudełko porażek do „Profilu”
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  if (pathname.startsWith("/bledy")) return "/profil";
  return NAV.find((item) => item.href !== "/" && pathname.startsWith(item.href))?.href ?? "/";
}

/** Zakładka dolnego paska (telefon): Wzory są częścią „Zadań”, raport, opanowane działy i ustawienia – „Profilu”. */
function bottomTab(active: string): string {
  if (active === "/wzory") return "/zadania";
  if (active === "/opanowane" || active === "/raport" || active === "/ustawienia" || active === "/premium") return "/profil";
  return active;
}

export function Logo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-xl font-extrabold text-on-brand shadow-float">
        Σ
      </span>
      <Wordmark className="text-xl text-ink" />
    </Link>
  );
}

/** Nazwa ucznia: imię z profilu albo „Twój profil”. */
export function useDisplayName(): string {
  const settings = useAppSettings();
  return settings?.name.trim() || "Twój profil";
}

/** Awatar: zdjęcie z urządzenia, inaczej inicjał na złotym tle. */
export function ProfileAvatar({ size = "h-10 w-10 text-base" }: { size?: string }) {
  const settings = useAppSettings();
  const name = useDisplayName();
  const photo = settings?.avatar;

  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export: bez optymalizacji obrazów, data URL
      <img src={photo} alt="" aria-hidden className={`shrink-0 rounded-full object-cover shadow-float ${size}`} />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand font-extrabold text-on-brand shadow-float ${size}`}
    >
      {name === "Twój profil" ? <Icon name="user" className="h-1/2 w-1/2" /> : name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/** Pasek nad treścią: logo (telefon), ustawienia i wejście do profilu w prawym górnym rogu. */
function TopBar({ active }: { active: string }) {
  const progress = useProgress();
  const name = useDisplayName();
  const days = progress ? streak(progress) : 0;

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-3 sm:px-6 lg:px-10 lg:pt-6">
      <div className="lg:invisible">
        <Logo />
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle className="lg:hidden" />
        <Link
          href="/ustawienia"
          aria-label="Ustawienia"
          aria-current={active === "/ustawienia" ? "page" : undefined}
          className={`flex h-10 w-10 items-center justify-center rounded-full border bg-card transition-colors ${
            active === "/ustawienia" ? "border-brand text-brand" : "border-line text-muted hover:text-ink"
          }`}
        >
          <Icon name="settings" className="h-5 w-5" />
        </Link>
        <Link
          href="/profil"
          aria-label="Twój profil"
          aria-current={active === "/profil" ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded-full border bg-card p-1 transition-colors sm:pr-4 ${
            active === "/profil" ? "border-brand ring-2 ring-brand/30" : "border-line hover:border-brand/60 dark:hover:border-brand/40"
          }`}
        >
          <ProfileAvatar size="h-9 w-9 text-sm" />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block max-w-36 truncate text-sm font-extrabold text-ink">{name}</span>
            <span className="flex items-center gap-1 text-xs font-semibold text-muted">
              <Icon name="flame" className="h-3 w-3 text-brand" />
              {days > 0 ? `${days} ${days === 1 ? "dzień" : "dni"} z rzędu` : "Zacznij serię"}
            </span>
          </span>
        </Link>
      </div>
    </header>
  );
}

// Po hydratacji (pierwszy ekran jest już w HTML) kolejne ekrany wjeżdżają z animacją.
const neverChanges = () => () => {};
function useHydrated(): boolean {
  return useSyncExternalStore(neverChanges, () => true, () => false);
}

/** Przypomnienia o planie: przeliczane po każdej zmianie postępu; dotknięcie powiadomienia otwiera plan. */
function useReminders() {
  const progress = useProgress();
  const settings = useAppSettings();
  const router = useRouter();
  useEffect(() => {
    if (progress && settings) void syncReminders(progress, settings.reminder);
  }, [progress, settings]);
  useEffect(() => onReminderTap((href) => router.push(href)), [router]);
}

/**
 * Układ aplikacji: na desktopie stały panel boczny, na telefonie dolny pasek.
 * Treść ma własną maksymalną szerokość – na dużych ekranach nie rozciąga się „mobilnie”.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const active = useActiveHref();
  const tab = bottomTab(active);
  // korepetytor odpowiedział, gdy uczeń był na innym ekranie – kropka na zakładce, dopóki tam nie zajrzy
  const tutorUnread = useTutorUnread();
  const hydrated = useHydrated();
  useReminders();
  const pathname = usePathname().replace(/(.)\/$/, "$1");

  useEffect(() => {
    void forgetLegacyAiKey().catch(() => {});
    // zakupy: konto RevenueCat = konto Supabase z e-mailem (logowanie/wylogowanie przełącza je samo)
    return startPurchases();
  }, []);

  // gość pod „/”: strona startowa bez menu aplikacji (src/lib/landing.ts)
  const landing = useShowLanding() && pathname === "/";
  if (landing) return <>{children}</>;

  return (
    // reducedMotion="user": przy systemowym „ogranicz ruch” widoki pojawiają się bez animacji
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh">
        {pathname === "/" && <GlowBackground />}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-line bg-card px-5 py-6 lg:flex">
          <Logo />
          <nav className="mt-10 flex flex-col gap-1" aria-label="Główna nawigacja">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active === item.href ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 font-bold transition-colors ${
                  active === item.href ? "text-brand" : "text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                {/* podświetlenie aktywnej zakładki „przepływa” między pozycjami menu */}
                {active === item.href && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-2xl bg-brand-soft"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon name={item.icon} className="relative h-5 w-5" />
                <span className="relative">{item.label}</span>
                {item.href === "/korepetytor" && tutorUnread && <UnreadDot className="relative ml-auto" />}
              </Link>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-4">
            <ThemeSwitcher />
          </div>
        </aside>

        <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-10 lg:pl-72">
          <div className="bg-navy pt-[env(safe-area-inset-top)]">
            <Countdown />
          </div>
          <TopBar active={active} />
          {/*
            Każdy widok wjeżdża z lekkim uniesieniem i rozjaśnieniem (klucz = ścieżka, więc nowy ekran montuje się
            raz). Bez AnimatePresence i animacji wyjścia: w App Routerze stary widok podmienia się od razu, a
            AnimatePresence przez jedną klatkę trzymał stary kontener z już nową treścią – każdy ekran montował się
            wtedy dwa razy (pilnuje tego e2e/shell.spec.ts).
            Pierwsze wejście do aplikacji bez animacji: treść jest widoczna od razu w HTML.
          */}
          <motion.div
            key={pathname}
            initial={hydrated ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            // krótko jak w systemowych przejściach Androida/iOS – przy szybkim przełączaniu zakładek nic nie „muli”
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <CkeGate>{children}</CkeGate>
          </motion.div>
        </div>

        <nav
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
          aria-label="Główna nawigacja"
        >
          <ul className="mx-auto grid max-w-xl grid-cols-5">
            {NAV.filter((item) => item.primary).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={tab === item.href ? "page" : undefined}
                  className={`press flex flex-col items-center gap-1 py-2.5 text-xs font-bold sm:text-xs ${
                    tab === item.href ? "text-brand" : "text-muted"
                  }`}
                >
                  {/* pigułka pod ikoną aktywnej zakładki „przepływa” między pozycjami (jak w panelu bocznym) */}
                  <span className="relative flex h-7 w-14 items-center justify-center">
                    {tab === item.href && (
                      <motion.span
                        layoutId="tab-active"
                        className="absolute inset-0 rounded-full bg-brand-soft"
                        transition={{ type: "spring", stiffness: 480, damping: 36 }}
                      />
                    )}
                    <Icon name={item.icon} className="relative h-6 w-6" />
                    {item.href === "/korepetytor" && tutorUnread && <UnreadDot className="absolute right-2.5 top-0" />}
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

      </div>
    </MotionConfig>
  );
}

/** Złota kropka „nowa odpowiedź korepetytora” przy zakładce (dla czytników ekranu – tekst). */
function UnreadDot({ className }: { className: string }) {
  return (
    <span className={`h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-card ${className}`}>
      <span className="sr-only">– nowa odpowiedź</span>
    </span>
  );
}

/** Wspólny kontener strony: marginesy i maksymalna szerokość treści. */
export function Page({ children, width = "wide" }: { children: ReactNode; width?: "wide" | "reading" }) {
  const max = width === "wide" ? "max-w-6xl" : "max-w-3xl";
  return (
    <div
      className={`mx-auto flex w-full ${max} flex-col gap-6 px-4 pt-4 sm:px-6 lg:px-10 lg:pt-6`}
    >
      {children}
    </div>
  );
}

/** Nagłówek ekranu: tytuł + podtytuł, opcjonalnie akcja po prawej. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        {/* w jasnym motywie granat → niebieski (biały gradient byłby niewidoczny na jasnym tle) */}
        <h1 className="text-3xl font-extrabold tracking-tight text-ink lg:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
