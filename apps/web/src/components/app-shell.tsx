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
  HelpCircle,
  Lock,
  LogOut,
  Map,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getDictionary } from "@bounty/shared";
import { CommandPalette } from "./command-palette";
import { useAppLocale, useAuth } from "./providers";
import { ThemeToggle } from "./theme-toggle";

interface NavItem {
  href: string;
  labelBn: string;
  labelEn: string;
  icon: typeof Compass;
  requiresRoadmap?: boolean;
  adminOnly?: boolean;
}

interface NavGroup {
  titleBn: string;
  titleEn: string;
  items: NavItem[];
}

const SIDEBAR_GROUPS: NavGroup[] = [
  {
    titleBn: "প্রতিদিন",
    titleEn: "Daily",
    items: [
      { href: "/", labelBn: "Today (আজকের কাজ)", labelEn: "Today", icon: Compass },
      { href: "/guide", labelBn: "Guide (কীভাবে ব্যবহার)", labelEn: "Guide", icon: HelpCircle },
      { href: "/roadmap", labelBn: "Roadmap (20 Weeks)", labelEn: "Roadmap (20 Weeks)", icon: Map, requiresRoadmap: true },
    ],
  },
  {
    titleBn: "ট্রেডিং",
    titleEn: "Trading",
    items: [
      { href: "/risk", labelBn: "মানি ম্যানেজমেন্ট", labelEn: "Money Management", icon: TrendingUp },
      { href: "/journal", labelBn: "Journal", labelEn: "Journal", icon: BookOpen },
      { href: "/tools", labelBn: "Calculators", labelEn: "Calculators", icon: Wrench },
      { href: "/insights", labelBn: "Insights & Charts", labelEn: "Insights & Charts", icon: BarChart3 },
      { href: "/calendar", labelBn: "News Calendar", labelEn: "News Calendar", icon: Calendar },
    ],
  },
  {
    titleBn: "টুলস ও সেটিংস",
    titleEn: "Tools & Settings",
    items: [
      { href: "/market", labelBn: "ATR & Correlation", labelEn: "ATR & Correlation", icon: Activity },
      { href: "/notes", labelBn: "Notes & Library", labelEn: "Notes & Library", icon: FileText },
      { href: "/plan", labelBn: "Plan & Freeze", labelEn: "Plan & Freeze", icon: ShieldCheck },
      { href: "/go-live", labelBn: "Go-live Score", labelEn: "Go-live Score", icon: ShieldCheck },
      { href: "/ai", labelBn: "AI Analysis", labelEn: "AI Analysis", icon: Sparkles },
      { href: "/learn", labelBn: "Quiz & Backup", labelEn: "Quiz & Backup", icon: GraduationCap },
      { href: "/notifications", labelBn: "Telegram Alerts", labelEn: "Telegram Alerts", icon: Bell, requiresRoadmap: true },
      { href: "/admin", labelBn: "Admin Panel", labelEn: "Admin Panel", icon: Shield, adminOnly: true },
      { href: "/settings", labelBn: "Settings", labelEn: "Settings", icon: Settings },
    ],
  },
];

const mobileNav = [
  { href: "/", key: "today" as const, icon: Compass },
  { href: "/journal", key: "journal" as const, icon: BookOpen },
  { href: "/risk", label: "Plan", icon: TrendingUp },
  { href: "/insights", key: "insights" as const, icon: BarChart3 },
  { href: "/more", key: "more" as const, icon: MoreHorizontal },
];

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Today · Trading Command Center";
  if (pathname.startsWith("/guide")) return "Guide · কীভাবে ব্যবহার করবে";
  if (pathname.startsWith("/roadmap")) return "20-Week Roadmap";
  if (pathname.startsWith("/risk")) return "Money Management & Growth Plan";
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
  if (pathname.startsWith("/admin")) return "Admin Panel";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Bounty Hunter";
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, setLocale } = useAppLocale();
  const { session, authReady, signOut } = useAuth();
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

  const isAdminRoute = pathname.startsWith("/admin");

  // Main login gate (User routes only; Admin manages its own gate)
  useEffect(() => {
    if (!authReady) return;
    if (!session && pathname !== "/login" && !isAdminRoute) {
      router.replace("/login");
    }
  }, [authReady, session, pathname, isAdminRoute, router]);

  if (pathname === "/login" || isAdminRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  if (!authReady || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[14px] text-[var(--label-3)]">
        Loading Bounty Hunter...
      </div>
    );
  }

  const canAccessRoadmap = session.role === "admin" || session.roadmapAllowed;
  const isRestrictedRoute =
    (pathname.startsWith("/roadmap") || pathname.startsWith("/notifications")) &&
    !canAccessRoadmap;

  return (
    <div className="min-h-screen" lang={locale}>
      {/* Desktop FIXED sidebar */}
      <aside className="glass hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-64 md:flex-col md:border-r md:px-3.5 md:py-4">
        <Link href="/" className="mb-5 flex items-center gap-3 px-2">
          <img
            src="/logo.jpg"
            alt="Bounty Hunter"
            className="h-9 w-9 rounded-[11px] object-cover ring-1 ring-white/15"
          />
          <div>
            <div className="text-[16px] font-semibold tracking-tight text-[var(--label)]">
              {t.brand}
            </div>
            <div className="text-[11px] font-medium text-[var(--label-3)]">{t.brandSub}</div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="no-focus-ring mb-5 flex h-9 w-full items-center justify-between rounded-[10px] bg-[var(--surface-2)] px-3 text-[13px] text-[var(--label-3)] transition hover:text-[var(--label)]"
        >
          <span className="flex items-center gap-2">
            <Search size={14} />
            {locale === "bn" ? "খোঁজো..." : "Search..."}
          </span>
          <kbd className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--label-3)]">
            ⌘K
          </kbd>
        </button>

        <nav className="no-scrollbar flex flex-1 flex-col gap-5 overflow-y-auto pr-0.5" aria-label="Primary">
          {SIDEBAR_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => {
              if (item.adminOnly && session.role !== "admin") return false;
              if (item.requiresRoadmap && !canAccessRoadmap) return false;
              return true;
            });
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.titleEn}>
                <div className="mb-1.5 px-2.5 text-[12px] font-medium text-[var(--label-3)]">
                  {locale === "bn" ? group.titleBn : group.titleEn}
                </div>
                <div className="flex flex-col gap-0.5">
                  {visibleItems.map(({ href, labelBn, labelEn, icon: Icon }) => {
                    const active =
                      href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        className={`flex h-9 shrink-0 items-center gap-2.5 rounded-full px-3 text-[13px] font-medium transition ${
                          active
                            ? "border border-white/15 bg-white/[0.12] text-[var(--label)] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                            : "border border-transparent text-[var(--label-2)] hover:bg-white/[0.06] hover:text-[var(--label)]"
                        }`}
                      >
                        <Icon size={16} strokeWidth={active ? 2.1 : 1.75} />
                        <span className="truncate">{locale === "bn" ? labelBn : labelEn}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="mt-3 border-t border-[var(--separator)] pt-3">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold text-[var(--label)]">
                {session.name}
              </div>
              <div className="text-[10px] uppercase text-[var(--label-3)]">
                {session.role === "admin"
                  ? "Admin · Full Access"
                  : canAccessRoadmap
                    ? "Member · Full Access"
                    : "Member · Standard"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.replace("/login");
              }}
              aria-label="Sign out"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
            >
              <LogOut size={14} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="h-8 rounded-lg border border-[var(--separator)] bg-[var(--surface-2)] px-2.5 text-[12px] font-medium text-[var(--label)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Main wrapper offset by fixed sidebar & fixed top bar */}
      <div className="flex min-h-screen flex-1 flex-col pb-24 md:pb-12 md:pl-64 md:pt-14">
        {/* Desktop FIXED top bar */}
        <header className="glass hidden h-14 items-center justify-between border-b px-8 md:fixed md:top-0 md:right-0 md:left-64 md:z-30 md:flex">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)] ring-4 ring-[var(--accent-soft)]" />
            <span className="text-[14px] font-semibold text-[var(--label)]">
              {getPageTitle(pathname)}
            </span>
            {dhakaTime && (
              <span className="rounded-full border border-[var(--separator)] bg-[var(--surface-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--label-2)] tabular">
                Dhaka · {dhakaTime}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/guide"
              className="btn-secondary h-8 gap-1.5 px-2.5 text-[12px]"
            >
              <HelpCircle size={13} />
              <span>Guide</span>
            </Link>
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="btn-secondary h-8 gap-1.5 px-2.5 text-[12px]"
            >
              <Search size={13} />
              <span>⌘K</span>
            </button>
            <Link href="/journal?new=1" className="btn-primary h-8 px-3 text-[12px]">
              <Plus size={14} />
              <span>{locale === "bn" ? "নতুন ট্রেড" : "New trade"}</span>
            </Link>
          </div>
        </header>

        {/* Mobile glass header */}
        <header className="glass sticky top-0 z-20 flex items-center justify-between border-b px-4 py-3 md:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Bounty Hunter"
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-[var(--accent)]/35"
            />
            <span className="text-[15px] font-bold tracking-tight">
              {t.brand}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/guide"
              aria-label="Guide"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label)]"
            >
              <HelpCircle size={16} />
            </Link>
            <button
              type="button"
              onClick={() => setLocale(locale === "bn" ? "en" : "bn")}
              className="h-9 rounded-lg bg-[var(--surface-2)] px-2.5 text-[12px] font-semibold text-[var(--label)]"
            >
              {locale === "bn" ? "EN" : "বাংলা"}
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[780px] flex-1 px-4 pt-6 md:px-8 md:pt-8 lg:max-w-[1080px]">
          {isRestrictedRoute ? (
            <div className="grouped mx-auto max-w-md p-8 text-center">
              <Lock size={28} className="mx-auto mb-3 text-[var(--caution)]" />
              <h1 className="text-[20px] font-bold">
                {locale === "bn" ? "এই ফিচারটি লক করা আছে" : "Feature locked"}
              </h1>
              <p className="mt-2 text-[14px] text-[var(--label-2)]">
                {locale === "bn"
                  ? "১৪০ দিনের Roadmap এবং Telegram Alerts শুধু Admin অনুমোদিত ইউজারদের জন্য। অনুমোদন পেতে Admin-এর সাথে যোগাযোগ করো।"
                  : "The 140-day Roadmap and Telegram Alerts require Admin approval."}
              </p>
              <Link href="/" className="btn-primary mt-5">
                Back to Today
              </Link>
            </div>
          ) : (
            children
          )}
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
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium transition ${
                active ? "text-[var(--accent)]" : "text-[var(--label-3)]"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.2 : 1.75} />
              <span>{"label" in item ? item.label : t.nav[item.key]}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
