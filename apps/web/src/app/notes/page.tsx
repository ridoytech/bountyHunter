"use client";

import { BookOpen, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useAppLocale } from "@/components/providers";

interface NoteItem {
  id: string;
  title: string;
  body: string;
  tag: string;
  dayNo?: number;
  createdAt: string;
}

const NOTES_KEY = "bh-notes-v1";

const GOLDEN_RULES = [
  { n: "১", t: "মূলধন আগে", d: "লাভ পরের কথা। টিকে থাকলে সুযোগ আসবেই।" },
  { n: "২", t: "SL ছাড়া trade নয়", d: "একবার বসালে ক্ষতির দিকে সরানো যাবে না।" },
  { n: "৩", t: "১% নিয়ম", d: "প্রতি trade-এ ঝুঁকি ১%, বড়জোর ২%।" },
  { n: "৪", t: "RR ≥ ১:২", d: "এর কম হলে trade বাদ।" },
  { n: "৫", t: "দৈনিক/সাপ্তাহিক limit", d: "২–৩% ও ৫–৬% ছুঁলে সেদিন/সপ্তাহ বন্ধ।" },
  { n: "৬", t: "ধার বা দরকারি টাকা নয়", d: "যে টাকা হারালে জীবন আটকায়, তা কখনো নয়।" },
  { n: "৭", t: "ক্ষতির পর revenge নয়", d: "টানা ৩ হারে ১ ঘণ্টা বিরতি বা দিন শেষ।" },
  { n: "৮", t: "Journal প্রতিদিন", d: "যা মাপা হয় না, তা উন্নতি করা যায় না।" },
];

const CANDLE_CHEAT = [
  { name: "Marubozu", meaning: "Wick নেই, প্রবল momentum" },
  { name: "Doji (Dragonfly / Gravestone)", meaning: "দ্বিধা / প্রত্যাখ্যান (key level-এ confirm দেখো)" },
  { name: "Hammer / Pin Bar", meaning: "Downtrend শেষে নিচে লম্বা wick (body-র ≥ 2x)" },
  { name: "Engulfing", meaning: "দ্বিতীয় candle আগের body পুরো ঢেকে ফেলে" },
  { name: "Morning / Evening Star", meaning: "৩-ক্যান্ডেল reversal pattern" },
  { name: "Inside / Outside Bar", meaning: "সংকোচন (breakout অপেক্ষা) বা ঢেকে ফেলা" },
];

const RESOURCES = [
  { name: "BabyPips", topic: "Basic থেকে শুরু — School of Pipsology" },
  { name: "Rayner Teo", topic: "Price action, risk, psychology (hype কম)" },
  { name: "The Trading Channel", topic: "Price action ও chart pattern" },
  { name: "No Nonsense Forex", topic: "Swing/price action ও বাস্তববাদী দৃষ্টিভঙ্গি" },
  { name: "Trading in the Zone (Mark Douglas)", topic: "মনস্তত্ত্বের সেরা বই" },
  { name: "Japanese Candlestick Charting (Steve Nison)", topic: "Candlestick-এর মূল বই" },
];

const RED_FLAGS = [
  "‘গ্যারান্টিড প্রফিট’, ‘৯০%+ win rate’, ‘ধনী হও দ্রুত’ প্রতিশ্রুতি",
  "শুধু জেতা trade দেখায়, হারগুলো দেখায় না",
  "Lamborghini, বিলাসী জীবনযাপনের ছবি ও ‘আমার সাথে trade করো’ চাপ",
  "Signal, copy-trading বা account-management-এর নামে টাকা চায়",
  "Risk management নিয়ে কিছুই বলে না",
  "Telegram/WhatsApp VIP group-এ টাকা দিয়ে ঢোকার প্রলোভন",
];

type Tab = "notes" | "rules" | "candles" | "resources";

export default function NotesPage() {
  const { locale } = useAppLocale();
  const [tab, setTab] = useState<Tab>("notes");
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("Research");
  const [dayNo, setDayNo] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw) setNotes(JSON.parse(raw) as NoteItem[]);
    } catch {
      // ignore
    }
  }, []);

  function addNote(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const item: NoteItem = {
      id: crypto.randomUUID(),
      title: title.trim(),
      body: body.trim(),
      tag,
      dayNo: dayNo ? Number(dayNo) : undefined,
      createdAt: new Date().toISOString(),
    };
    const next = [item, ...notes];
    setNotes(next);
    localStorage.setItem(NOTES_KEY, JSON.stringify(next));
    setTitle("");
    setBody("");
    setDayNo("");
  }

  function removeNote(id: string) {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    localStorage.setItem(NOTES_KEY, JSON.stringify(next));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
          {locale === "bn" ? "রিসার্চ নোট ও লাইব্রেরি" : "Notes & Library"}
        </h1>
        <p className="mt-1 text-[14px] text-[var(--label-2)]">
          {locale === "bn"
            ? "নিজের নোট + PDF-এর সোনার নিয়ম, Cheat Sheet ও রিসোর্স"
            : "Personal notes + Golden Rules, Candlestick Cheat Sheet & Resources"}
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[var(--separator)] bg-[var(--surface)] p-1.5">
        {(
          [
            { id: "notes", label: "My Notes" },
            { id: "rules", label: "সোনার নিয়ম" },
            { id: "candles", label: "Candlestick Sheet" },
            { id: "resources", label: "Resources & Red Flags" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition ${
              tab === t.id
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--label-2)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "notes" && (
        <div className="space-y-5">
          <form onSubmit={addNote} className="grouped space-y-3 p-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={locale === "bn" ? "নোটের শিরোনাম..." : "Note title..."}
              className="input-field h-10 text-[14px]"
              required
            />
            <textarea
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Markdown / notes..."
              className="textarea-field text-[14px]"
            />
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Tag"
                className="input-field h-10 w-36 text-[13px]"
              />
              <input
                type="number"
                min={1}
                max={140}
                value={dayNo}
                onChange={(e) => setDayNo(e.target.value)}
                placeholder="Day #"
                className="input-field h-10 w-24 text-[13px] tabular"
              />
              <button type="submit" className="btn-primary h-10">
                <Plus size={15} />
                <span>Add note</span>
              </button>
            </div>
          </form>

          {notes.length === 0 ? (
            <div className="grouped p-8 text-center text-[14px] text-[var(--label-3)]">
              <BookOpen size={22} className="mx-auto mb-2 opacity-40" />
              {locale === "bn" ? "এখনো কোনো নোট নেই।" : "No notes yet."}
            </div>
          ) : (
            <div className="space-y-3">
              {notes.map((n) => (
                <div key={n.id} className="grouped p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-[16px] font-semibold">{n.title}</h3>
                      <div className="mt-0.5 text-[12px] text-[var(--label-3)]">
                        #{n.tag} {n.dayNo ? `· Day ${n.dayNo}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNote(n.id)}
                      className="rounded-lg p-1.5 text-[var(--label-3)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {n.body && (
                    <p className="mt-2 whitespace-pre-line text-[14px] text-[var(--label-2)]">
                      {n.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "rules" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {GOLDEN_RULES.map((r) => (
            <div key={r.n} className="grouped p-4">
              <div className="text-[15px] font-bold">
                {r.n}. {r.t}
              </div>
              <p className="mt-1 text-[14px] text-[var(--label-2)]">{r.d}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "candles" && (
        <div className="grouped">
          {CANDLE_CHEAT.map((c) => (
            <div key={c.name} className="grouped-row">
              <span className="font-semibold">{c.name}</span>
              <span className="text-right text-[13px] text-[var(--label-2)]">
                {c.meaning}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "resources" && (
        <div className="space-y-5">
          <div className="grouped">
            <div className="border-b border-[var(--separator)] px-4 py-3 text-[14px] font-semibold">
              কোথা থেকে শিখবে
            </div>
            {RESOURCES.map((r) => (
              <div key={r.name} className="grouped-row">
                <span className="font-medium">{r.name}</span>
                <span className="text-right text-[13px] text-[var(--label-2)]">
                  {r.topic}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[var(--negative)]/40 bg-[var(--negative-soft)] p-5">
            <div className="mb-2 flex items-center gap-2 font-semibold text-[var(--negative)]">
              <ShieldAlert size={18} />
              <span>Red flag: যে শিক্ষক বা channel এড়াবে</span>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-[14px] text-[var(--label)]">
              {RED_FLAGS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
