"use client";

import {
  BarChart3,
  BookOpen,
  Compass,
  LayoutGrid,
  MoreHorizontal,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getDictionary } from "@bounty/shared";
import { useAppLocale } from "./providers";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { href: "/", key: "today" as const, icon: Compass },
  { href: "/journal", key: "journal" as const, icon: BookOpen },
  { href: "/tools", key: "tools" as const, icon: Wrench },
  { href: "/insights", key: "insights" as const, icon: BarChart3 },
  { href: "/more", key: "more" as const, icon: MoreHorizontal },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale } = useAppLocale();
  const t = getDictionary(locale);

  if (pathname === "/login") {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="min-h-screen md:flex" lang={locale}>
      {/* Desktop sidebar */}
      <aside className="glass hidden md:flex md:w-64 md:flex-col md:border-r md:sticky md:top-0 md:h-screen md:px-4 md:py-6">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/10"
          />
          <div>
            <div className="text-[17px] font-bold tracking-tight text-[var(--label)]">
              {t.brand}
            </div>
            <div className="text-[12px] text-[var(--label-2)]">{t.brandSub}</div>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
          {navItems.map(({ href, key, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.1 : 1.75} />
                <span>{t.nav[key]}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--separator)] pt-4">
          <button
            type="button"
            onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
            className="h-9 rounded-lg bg-[var(--surface-2)] px-3 text-[13px] font-medium text-[var(--label)]"
          >
            {locale === "bn" ? "EN" : "বাংলা"}
          </button>
          <ThemeToggle />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col pb-24 md:pb-10">
        {/* Mobile glass header */}
        <header className="glass sticky top-0 z-20 flex items-center justify-between border-b px-4 py-3 md:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Bounty Hunter"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/10"
            />
            <span className="text-[16px] font-semibold tracking-tight">
              {t.brand}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="h-9 rounded-lg bg-[var(--surface-2)] px-2.5 text-[12px] font-medium text-[var(--label)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[720px] flex-1 px-4 pt-6 md:px-8 md:pt-10 lg:max-w-[960px]">
          {children}
          <footer className="mt-10 pb-4 text-center text-[12px] text-[var(--label-3)]">
            <LayoutGrid className="mx-auto mb-1.5 opacity-40" size={14} />
            <p>{t.disclaimer}</p>
          </footer>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile tabs"
        className="glass fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 md:hidden"
      >
        {navItems.map(({ href, key, icon: Icon }) => {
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
              <Icon size={22} strokeWidth={active ? 2.2 : 1.75} />
              <span>{t.nav[key]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
