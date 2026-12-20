"use client";

import {
  BarChart3,
  BookOpen,
  Calculator,
  Compass,
  Map,
  Plus,
  Search,
  Settings,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAppLocale } from "./providers";

interface CommandItem {
  id: string;
  labelBn: string;
  labelEn: string;
  keywords: string;
  href: string;
  icon: typeof Compass;
}

const COMMANDS: CommandItem[] = [
  {
    id: "today",
    labelBn: "আজকের পাঠ (Today)",
    labelEn: "Today's lesson",
    keywords: "today ajker path lesson day",
    href: "/",
    icon: Compass,
  },
  {
    id: "new-trade",
    labelBn: "নতুন ট্রেড যোগ করো",
    labelEn: "New trade",
    keywords: "new trade journal checklist add entry",
    href: "/journal?new=1",
    icon: Plus,
  },
  {
    id: "journal",
    labelBn: "ট্রেডিং জার্নাল",
    labelEn: "Trading journal",
    keywords: "journal trade history log csv",
    href: "/journal",
    icon: BookOpen,
  },
  {
    id: "calculator",
    labelBn: "ক্যালকুলেটর (Position Size, Margin, RR)",
    labelEn: "Calculators",
    keywords: "calculator lot pip margin rr expectancy drawdown risk",
    href: "/tools",
    icon: Calculator,
  },
  {
    id: "roadmap",
    labelBn: "২০ সপ্তাহের ম্যাপ (Roadmap)",
    labelEn: "20-week roadmap map",
    keywords: "roadmap week map checkpoint lock 140",
    href: "/roadmap",
    icon: Map,
  },
  {
    id: "insights",
    labelBn: "ইনসাইটস (Insights)",
    labelEn: "Insights & backtest",
    keywords: "insights stats backtest score",
    href: "/insights",
    icon: BarChart3,
  },
  {
    id: "settings",
    labelBn: "প্রোফাইল ও ঝুঁকির সেটিংস",
    labelEn: "Profile & risk settings",
    keywords: "settings risk balance limit profile",
    href: "/settings",
    icon: Settings,
  },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { locale } = useAppLocale();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => {
      const hay = `${c.labelBn} ${c.labelEn} ${c.keywords}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--separator)] bg-[var(--surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--separator)] px-4 py-3">
          <Search size={18} className="text-[var(--label-3)]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              locale === "bn"
                ? "কমান্ড খোঁজো... (যেমন: ক্যালকুলেটর, নতুন ট্রেড)"
                : "Search commands... (e.g., calculator, new trade)"
            }
            className="no-focus-ring w-full border-0 bg-transparent text-[15px] text-[var(--label)] outline-none placeholder:text-[var(--label-3)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-[var(--label-3)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-[14px] text-[var(--label-3)]">
              {locale === "bn" ? "কিছু পাওয়া যায়নি" : "No matching command"}
            </li>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      router.push(item.href);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-[var(--label)] transition hover:bg-[var(--surface-2)]"
                  >
                    <Icon size={18} className="text-[var(--accent)]" />
                    <span>{locale === "bn" ? item.labelBn : item.labelEn}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
