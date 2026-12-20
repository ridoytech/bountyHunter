"use client";

import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  GraduationCap,
  Map,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getDictionary } from "@bounty/shared";
import { CommandPalette } from "./command-palette";
import { useAppLocale } from "./providers";
import { ThemeToggle } from "./theme-toggle";

const mobileNav = [
  { href: "/", key: "today" as const, icon: Compass },
  { href: "/journal", key: "journal" as const, icon: BookOpen },
  { href: "/tools", key: "tools" as const, icon: Wrench },
  { href: "/insights", key: "insights" as const, icon: BarChart3 },
  { href: "/more", key: "more" as const, icon: MoreHorizontal },
];

const sidebarNav = [
  { href: "/", labelBn: "Today", labelEn: "Today", icon: Compass },
  { href: "/roadmap", labelBn: "Roadmap (20 Weeks)", labelEn: "Roadmap (20 Weeks)", icon: Map },
  { href: "/journal", labelBn: "Journal", labelEn: "Journal", icon: BookOpen },
  { href: "/tools", labelBn: "Calculators & Tools", labelEn: "Calculators & Tools", icon: Wrench },
  { href: "/insights", labelBn: "Insights", labelEn: "Insights", icon: BarChart3 },
  { href: "/calendar", labelBn: "News Calendar", labelEn: "News Calendar", icon: Calendar },
  { href: "/market", labelBn: "ATR & Correlation", labelEn: "ATR & Correlation", icon: Activity },
  { href: "/ai", labelBn: "AI Analysis", labelEn: "AI Analysis", icon: Sparkles },
  { href: "/learn", labelBn: "Quiz & Backup", labelEn: "Quiz & Backup", icon: GraduationCap },
  { href: "/notes", labelBn: "Notes & Library", labelEn: "Notes & Library", icon: FileText },
  { href: "/plan", labelBn: "Plan & Freeze", labelEn: "Plan & Freeze", icon: ShieldCheck },
  { href: "/go-live", labelBn: "Go-live Score", labelEn: "Go-live Score", icon: ShieldCheck },
  { href: "/notifications", labelBn: "Telegram Alerts", labelEn: "Telegram Alerts", icon: Bell },
  { href: "/settings", labelBn: "Settings", labelEn: "Settings", icon: Settings },
];

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Today · 140-Day Mastery Plan";
  if (pathname.startsWith("/roadmap")) return "20-Week Roadmap";
  if (pathname.startsWith("/journal")) return "Trading Journal";
  if (pathname.startsWith("/tools")) return "Calculators & Tools";
  if (pathname.startsWith("/insights")) return "Insights & Backtest";
  if (pathname.startsWith("/calendar")) return "Economic Calendar & Outlook";
  if (pathname.startsWith("/market")) return "ATR & Correlation Matrix";
  if (pathname.startsWith("/ai")) return "AI Analysis (Groq)";
  if (pathname.startsWith("/learn")) return "Quiz, Flashcards & Backup";
  if (pathname.startsWith("/notes")) return "Notes & Library";
  if (pathname.startsWith("/plan")) return "Strategy Plan & Freeze";
  if (pathname.startsWith("/go-live")) return "Go-live Readiness";
  if (pathname.startsWith("/notifications")) return "Telegram Alerts";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Bounty Hunter";
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale } = useAppLocale();
  const t = getDictionary(locale);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [dhakaTime, setDhakaTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      setDhakaTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date()),
      );
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (pathname === "/login") {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="min-h-screen" lang={locale}>
      {/* Desktop FIXED sidebar — never scrolls away */}
      <aside className="glass hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-64 md:flex-col md:border-r md:px-4 md:py-5">
        <Link href="/" className="mb-6 flex items-center gap-3 px-2">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/10"
          />
          <div>
            <div className="text-[16px] font-bold tracking-tight text-[var(--label)]">
              {t.brand}
            </div>
            <div className="text-[12px] text-[var(--label-3)]">{t.brandSub}</div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="mb-5 flex h-10 w-full items-center justify-between rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] px-3 text-[13px] text-[var(--label-2)] transition hover:text-[var(--label)]"
        >
          <span className="flex items-center gap-2">
            <Search size={15} />
            {locale === "bn" ? "খোঁজো..." : "Quick search..."}
          </span>
          <kbd className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--label-3)]">
            ⌘K
          </kbd>
        </button>

        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--label-3)]">
          Workspace
        </div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Primary">
          {sidebarNav.map(({ href, labelBn, labelEn, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex h-10 shrink-0 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                }`}
              >
                <Icon size={18} strokeWidth={active ? 2.1 : 1.75} />
                <span>{locale === "bn" ? labelBn : labelEn}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--separator)] pt-4">
          <button
            type="button"
            onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
            className="h-9 rounded-lg border border-[var(--separator)] bg-[var(--surface-2)] px-3 text-[13px] font-medium text-[var(--label)]"
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
          <ThemeToggle />
        </div>
      </aside>

      {/* Main wrapper offset by fixed sidebar & fixed top bar on desktop */}
      <div className="flex min-h-screen flex-1 flex-col pb-24 md:pb-12 md:pl-64 md:pt-16">
        {/* Desktop FIXED top bar — never scrolls away */}
        <header className="glass hidden h-16 items-center justify-between border-b px-8 md:fixed md:top-0 md:right-0 md:left-64 md:z-30 md:flex">
          <div className="flex items-center gap-3">
            <span className="text-[15px] font-semibold text-[var(--label)]">
              {getPageTitle(pathname)}
            </span>
            {dhakaTime && (
              <span className="rounded-full border border-[var(--separator)] bg-[var(--surface-2)] px-2.5 py-1 text-[12px] font-medium text-[var(--label-2)] tabular">
                Dhaka · {dhakaTime}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="btn-secondary h-9 gap-2 px-3 text-[13px]"
            >
              <Search size={14} />
              <span>⌘K</span>
            </button>
            <Link href="/journal?new=1" className="btn-primary h-9 px-3.5 text-[13px]">
              <Plus size={15} />
              <span>{locale === "bn" ? "নতুন ট্রেড" : "New trade"}</span>
            </Link>
            <Link
              href="/notifications"
              aria-label="Telegram Alerts"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Bell size={16} />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Settings size={16} />
            </Link>
          </div>
        </header>

        {/* Mobile glass header */}
        <header className="glass sticky top-0 z-20 flex items-center justify-between border-b px-4 py-3 md:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Bounty Hunter"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/10"
            />
            <span className="text-[16px] font-bold tracking-tight">
              {t.brand}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Search commands"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label)]"
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="h-10 rounded-lg bg-[var(--surface-2)] px-2.5 text-[12px] font-semibold text-[var(--label)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[760px] flex-1 px-4 pt-6 md:px-8 md:pt-8 lg:max-w-[1060px]">
          {children}
          <footer className="mt-12 border-t border-[var(--separator)] pt-5 text-center text-[12px] text-[var(--label-3)]">
            <p>{t.disclaimer}</p>
          </footer>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile tabs"
        className="glass fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 md:hidden"
      >
        {mobileNav.map(({ href, key, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition ${
                active ? "text-[var(--accent)]" : "text-[var(--label-3)]"
              }`}
            >
              <Icon size={21} strokeWidth={active ? 2.2 : 1.75} />
              <span>{t.nav[key]}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
