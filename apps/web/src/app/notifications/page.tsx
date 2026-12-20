"use client";

import { Bell, Copy, Send } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAppLocale } from "@/components/providers";

interface NotifPrefs {
  telegramLinked: boolean;
  linkCode: string;
  dailyEnabled: boolean;
  dailyTime: string;
  journalEnabled: boolean;
  journalTime: string;
  weeklyEnabled: boolean;
  weeklyDay: string;
  lossAlertEnabled: boolean;
  quietStart: string;
  quietEnd: string;
}

const KEY = "bh-notif-prefs-v1";

function generateCode() {
  return `BH-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export default function NotificationsPage() {
  const { locale } = useAppLocale();
  const [prefs, setPrefs] = useState<NotifPrefs>({
    telegramLinked: false,
    linkCode: "BH-READY1",
    dailyEnabled: true,
    dailyTime: "09:00",
    journalEnabled: true,
    journalTime: "22:00",
    weeklyEnabled: true,
    weeklyDay: "sunday",
    lossAlertEnabled: true,
    quietStart: "23:30",
    quietEnd: "07:00",
  });
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        setPrefs(JSON.parse(raw) as NotifPrefs);
      } else {
        setPrefs((p) => ({ ...p, linkCode: generateCode() }));
      }
    } catch {
      // ignore
    }
  }, []);

  function save(e: FormEvent) {
    e.preventDefault();
    localStorage.setItem(KEY, JSON.stringify(prefs));
    setSavedMsg(locale === "bn" ? "নোটিফিকেশন সেটিংস সংরক্ষিত।" : "Notification preferences saved.");
    setTimeout(() => setSavedMsg(null), 3000);
  }

  function copyCode() {
    navigator.clipboard?.writeText(`/start ${prefs.linkCode}`).catch(() => undefined);
    setSavedMsg("Copied linking command!");
    setTimeout(() => setSavedMsg(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          Phase 5 · Telegram
        </span>
        <h1 className="mt-2 text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "Telegram নোটিফিকেশন" : "Telegram Alerts"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "প্রতিদিনের পাঠ, রাতের জার্নাল/check-in ও সাপ্তাহিক স্কোর রিমাইন্ডার।"
            : "Daily lesson, night journal check-in, weekly summary & loss-limit alerts."}
        </p>
      </div>

      {/* One-time Bot Linking */}
      <div className="grouped p-5">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <Send size={17} className="text-[var(--accent)]" />
          <span>{locale === "bn" ? "Telegram Bot সংযোগ (একবারের লিংকিং কোড)" : "Link Telegram Bot"}</span>
        </div>
        <p className="mt-1.5 text-[13px] text-[var(--label-2)]">
          {locale === "bn"
            ? "তোমার Telegram bot-এ নিচের কমান্ডটি পাঠাও (Bot token শুধু Render সার্ভারে থাকে):"
            : "Send this one-time command to your Telegram bot (bot token lives server-side only on Render):"}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] px-4 py-2.5 text-[15px] font-semibold tabular text-[var(--accent)]">
            /start {prefs.linkCode}
          </code>
          <button type="button" onClick={copyCode} className="btn-secondary h-10">
            <Copy size={14} />
            <span>Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setPrefs({ ...prefs, linkCode: generateCode() })}
            className="btn-secondary h-10"
          >
            New code
          </button>
        </div>
      </div>

      <form onSubmit={save} className="space-y-4">
        <div className="grouped">
          <div className="grouped-row">
            <label className="flex items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={prefs.dailyEnabled}
                onChange={(e) => setPrefs({ ...prefs, dailyEnabled: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{locale === "bn" ? "প্রতিদিনের পাঠ রিমাইন্ডার" : "Daily lesson reminder"}</span>
            </label>
            <input
              type="time"
              value={prefs.dailyTime}
              onChange={(e) => setPrefs({ ...prefs, dailyTime: e.target.value })}
              className="input-field h-9 w-32 text-[13px] tabular"
            />
          </div>

          <div className="grouped-row">
            <label className="flex items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={prefs.journalEnabled}
                onChange={(e) => setPrefs({ ...prefs, journalEnabled: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{locale === "bn" ? "রাতে জার্নাল ও শূন্য-দিন check-in" : "Night journal / zero-trade check-in"}</span>
            </label>
            <input
              type="time"
              value={prefs.journalTime}
              onChange={(e) => setPrefs({ ...prefs, journalTime: e.target.value })}
              className="input-field h-9 w-32 text-[13px] tabular"
            />
          </div>

          <div className="grouped-row">
            <label className="flex items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={prefs.weeklyEnabled}
                onChange={(e) => setPrefs({ ...prefs, weeklyEnabled: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{locale === "bn" ? "সাপ্তাহিক স্কোর সামারি (রবিবার)" : "Weekly score summary (Sunday)"}</span>
            </label>
            <span className="text-[12px] text-[var(--label-3)]">Sunday</span>
          </div>

          <div className="grouped-row">
            <label className="flex items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                checked={prefs.lossAlertEnabled}
                onChange={(e) => setPrefs({ ...prefs, lossAlertEnabled: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>{locale === "bn" ? "Daily loss limit ও cooldown শেষের বার্তা" : "Daily loss limit & cooldown-end alert"}</span>
            </label>
          </div>
        </div>

        {/* Quiet hours */}
        <div className="grouped p-5">
          <div className="mb-3 flex items-center gap-2 text-[14px] font-semibold">
            <Bell size={16} className="text-[var(--label-2)]" />
            <span>{locale === "bn" ? "শান্ত সময় (ঘুমের সময় নোটিফিকেশন নয়)" : "Quiet hours (Asia/Dhaka)"}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <div>
              <label className="mb-1 block text-[12px] text-[var(--label-3)]">From</label>
              <input
                type="time"
                value={prefs.quietStart}
                onChange={(e) => setPrefs({ ...prefs, quietStart: e.target.value })}
                className="input-field h-10 text-[14px] tabular"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[var(--label-3)]">To</label>
              <input
                type="time"
                value={prefs.quietEnd}
                onChange={(e) => setPrefs({ ...prefs, quietEnd: e.target.value })}
                className="input-field h-10 text-[14px] tabular"
              />
            </div>
          </div>
        </div>

        {savedMsg && (
          <div className="rounded-xl bg-[var(--positive-soft)] px-4 py-3 text-[14px] text-[var(--positive)]">
            {savedMsg}
          </div>
        )}

        <button type="submit" className="btn-primary">
          {locale === "bn" ? "সেটিংস সংরক্ষণ করো" : "Save preferences"}
        </button>
      </form>
    </div>
  );
}
