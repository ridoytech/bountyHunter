"use client";

import { BookOpen, Compass, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";

const DAILY_STEPS = [
  {
    step: "১",
    title: "Today পেজ খোলো",
    desc: "আজকের পাঠ পড়ো, অনুশীলন করো, নিজের নোট লেখো, তারপর 'Mark day done' চাপো।",
    href: "/",
    color: "var(--accent)",
  },
  {
    step: "২",
    title: "Money Plan ও Calculator দেখো",
    desc: "ট্রেড নেওয়ার আগে কত ডলার রিস্ক নেবে, দিনে কয়টা ট্রেড নিরাপদ এবং lot কত হবে তা হিসাব করো।",
    href: "/risk",
    color: "#f59e0b",
  },
  {
    step: "৩",
    title: "Journal-এ রেকর্ড করো",
    desc: "TradingView বা MT5-এ ডেমো ট্রেড নিলে ৭ প্রশ্নের চেকলিস্ট দিয়ে এখানে লিখে রাখো।",
    href: "/journal",
    color: "#38bdf8",
  },
];

const PAGES = [
  { name: "Today", href: "/", when: "প্রতিদিন", desc: "আজকের পাঠ, অনুশীলন, সেশন ঘড়ি ও রাতের check-in।" },
  { name: "Money Plan ($50→$500)", href: "/risk", when: "ট্রেডের আগে", desc: "তোমার ব্যালেন্স, win rate ও লক্ষ্য অনুযায়ী নিরাপদ রিস্ক ও দৈনিক ট্রেড সীমা বের করে।" },
  { name: "Calculators", href: "/tools", when: "যেকোনো সময়", desc: "Position size, Margin, RR, Breakeven win rate, Expectancy ও Drawdown হিসাব।" },
  { name: "Journal", href: "/journal", when: "সপ্তাহ ৬+", desc: "সব ডেমো ট্রেড, চেকলিস্ট, ভুলের ট্যাগ ও CSV এক্সপোর্ট।" },
  { name: "Insights", href: "/insights", when: "২০+ ট্রেড হলে", desc: "Equity Curve, Win Rate, Monte Carlo ও ভুলের হিটম্যাপ।" },
  { name: "News Calendar", href: "/calendar", when: "সপ্তাহ ১৫+", desc: "বড় লাল নিউজ (CPI, NFP, FOMC) ঢাকার সময়ে ও Weekly Outlook।" },
  { name: "ATR & Correlation", href: "/market", when: "Day 34 / 106", desc: "ATR দিয়ে SL দূরত্ব এবং কোন ২টা pair একসাথে নড়ে।" },
  { name: "Notes & Library", href: "/notes", when: "রেফারেন্স", desc: "নিজের নোট + PDF-এর সোনার নিয়ম, Candlestick sheet ও Red flags।" },
  { name: "Plan & Freeze", href: "/plan", when: "সপ্তাহ ৮ / Day 125", desc: "Trading Plan ভার্সন সেভ ও v1.0 লক করে রাখা।" },
  { name: "Go-live Score", href: "/go-live", when: "Day 139", desc: "আসল টাকায় যাওয়ার আগে ৪টা শর্ত ও বাংলাদেশের আইন যাচাই।" },
  { name: "AI Analysis", href: "/ai", when: "ট্রেড জমে গেলে", desc: "ভুলের প্যাটার্ন ও নিয়মপত্র বিশ্লেষণ (কোনো সিগন্যাল দেয় না)।" },
  { name: "Quiz & Backup", href: "/learn", when: "যেকোনো সময়", desc: "কুইজ, Flashcard, CSV ইমপোর্ট ও পুরো ডেটা JSON ব্যাকআপ।" },
];

export default function GuidePage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-semibold text-[var(--accent)]">
          <Compass size={13} />
          সহজ গাইড
        </span>
        <h1 className="mt-2 text-[30px] font-bold tracking-tight">
          কীভাবে ব্যবহার করবে (Guide)
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          সব পেজ একদিনে ব্যবহার করার জন্য না। নিচের সহজ ৩ ধাপ দিয়ে শুরু করো।
        </p>
      </div>

      {/* Daily 3 steps */}
      <div className="grid gap-3 md:grid-cols-3">
        {DAILY_STEPS.map((s) => (
          <Link
            key={s.step}
            href={s.href}
            className="grouped block p-5 transition hover:border-[var(--accent)]/40"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[15px] font-bold text-white"
              style={{ background: s.color }}
            >
              {s.step}
            </div>
            <h2 className="mt-3 text-[16px] font-bold">{s.title}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--label-2)]">
              {s.desc}
            </p>
          </Link>
        ))}
      </div>

      {/* All pages cheat sheet */}
      <div className="grouped">
        <div className="flex items-center gap-2 border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
          <BookOpen size={16} className="text-[var(--accent)]" />
          <span>কোন পেজ কী কাজের?</span>
        </div>
        {PAGES.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="grouped-row flex-wrap gap-2 hover:bg-[var(--surface-2)]/50"
          >
            <div className="min-w-[180px]">
              <div className="text-[15px] font-semibold text-[var(--accent)]">
                {p.name}
              </div>
              <div className="text-[12px] text-[var(--label-3)]">
                কখন: {p.when}
              </div>
            </div>
            <p className="flex-1 text-[13px] text-[var(--label-2)]">{p.desc}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grouped p-4">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--caution)]">
            <Target size={16} />
            <span>Roadmap ও Telegram কবে দেখাবে?</span>
          </div>
          <p className="mt-1.5 text-[13px] text-[var(--label-2)]">
            Admin Panel থেকে যে ইউজারকে Allow করা হবে শুধু সে-ই ১৪০ দিনের Roadmap ও Telegram Alerts পাবে। বাকি সব টুল সবার জন্য খোলা।
          </p>
        </div>

        <div className="grouped p-4">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--positive)]">
            <ShieldCheck size={16} />
            <span>মনে রাখবে</span>
          </div>
          <p className="mt-1.5 text-[13px] text-[var(--label-2)]">
            এটি শুধু শেখা ও হিসাব রাখার টুল। এখানে কোনো ট্রেড সিগন্যাল বা নিশ্চিত লাভের প্রতিশ্রুতি নেই।
          </p>
        </div>
      </div>
    </div>
  );
}
