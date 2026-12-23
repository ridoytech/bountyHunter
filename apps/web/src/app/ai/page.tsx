"use client";

import {
  AlertTriangle,
  ArrowUp,
  BarChart3,
  BookOpen,
  ImagePlus,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { calculateBacktestMetrics } from "@bounty/shared";
import { loadTrades } from "@/lib/local-store";
import { useAppLocale } from "@/components/providers";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
  model?: string;
  error?: boolean;
}

const CHAT_KEY = "bh-ai-chat-v1";

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((part, j) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={j} className="font-semibold text-[var(--label)]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={j}>{part}</span>;
    });
    return (
      <div key={i} className={line.trim() === "" ? "h-2.5" : "leading-relaxed"}>
        {rendered}
      </div>
    );
  });
}

function fileToCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AiPage() {
  const { locale } = useAppLocale();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMsg[];
        if (Array.isArray(parsed)) setMessages(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      // Strip heavy base64 images before persisting so localStorage stays lightweight
      const persistable = messages.slice(-24).map((m) => ({
        ...m,
        imageDataUrl: undefined,
      }));
      localStorage.setItem(CHAT_KEY, JSON.stringify(persistable));
    } catch {
      // ignore
    }
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleImageFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setAttachedImage(dataUrl);
      textareaRef.current?.focus();
    } catch {
      // ignore invalid file
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLTextAreaElement>) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) void handleImageFile(file);
        break;
      }
    }
  }

  async function sendMessage(overrideText?: string, overrideImage?: string | null) {
    const text = (overrideText ?? input).trim();
    const img = overrideImage !== undefined ? overrideImage : attachedImage;
    if ((!text && !img) || loading) return;

    const userMsg: ChatMsg = {
      id: crypto.randomUUID(),
      role: "user",
      content:
        text ||
        (locale === "bn"
          ? "এই স্ক্রিনশটটি সহজ বাংলায় ব্যাখ্যা করো।"
          : "Explain this screenshot in clear Bangla."),
      imageDataUrl: img ?? undefined,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setAttachedImage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
            imageDataUrl: m.imageDataUrl,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        model?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.error ?? "AI উত্তর দিতে পারেনি। আবার চেষ্টা করো।",
            error: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.reply!,
            model: data.model,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "সার্ভারের সাথে সংযোগ হয়নি। ইন্টারনেট চেক করে আবার চেষ্টা করো।",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  function sendJournalSummary() {
    const trades = loadTrades();
    if (trades.length === 0) {
      void sendMessage(
        "আমার জার্নালে এখনো কোনো ট্রেড লগ করা হয়নি। শুরুতে কোন ৫টি নিয়ম মেনে জার্নাল রাখা উচিত বাংলায় সংক্ষেপে বলো।",
      );
      return;
    }
    const m = calculateBacktestMetrics(trades);
    const tagCounts: Record<string, number> = {};
    for (const t of trades) {
      for (const tag of t.mistake_tags) {
        tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
      }
    }
    const summary = JSON.stringify(
      {
        totalTrades: m.totalTrades,
        winRatePct: m.winRatePct,
        expectancyR: m.expectancyR,
        maxDrawdownR: m.maxDrawdownR,
        longestLosingStreak: m.longestLosingStreak,
        ruleFollowedPct: m.ruleFollowedPct,
        mistakes: tagCounts,
      },
      null,
      2,
    );
    void sendMessage(
      `আমার ট্রেডিং জার্নালের সারাংশ নিচে দিলাম। ভুলের প্যাটার্ন ও উন্নতির করণীয় সহজ বাংলায় বিশ্লেষণ করো:\n${summary}`,
    );
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setAttachedImage(null);
    try {
      localStorage.removeItem(CHAT_KEY);
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col gap-4">
      {/* Compact GPT-style Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Sparkles size={20} />
          </span>
          <div>
            <h1 className="text-[22px] font-bold leading-tight tracking-tight">
              Bounty Hunter AI
            </h1>
            <p className="text-[12px] text-[var(--label-2)]">
              Vision Screenshot Mentor · বাংলায় চার্ট ও জার্নাল ব্যাখ্যা
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={newChat}
            className="btn-secondary h-9 gap-1.5 text-[12.5px]"
          >
            <SquarePen size={14} />
            <span>New Chat</span>
          </button>
        )}
      </div>

      {/* Borderless GPT-style full-width chat canvas (no outer box!) */}
      <div className="flex flex-1 flex-col">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles size={28} />
            </div>
            <h2 className="mt-4 text-[20px] font-bold">
              {locale === "bn"
                ? "স্ক্রিনশট দাও বা বাংলায় জিজ্ঞেস করো"
                : "Upload a screenshot or ask in Bangla"}
            </h2>
            <p className="mt-1.5 max-w-md text-[13.5px] text-[var(--label-2)]">
              যেকোনো চার্ট বা ট্রেডের স্ক্রিনশট আপলোড (বা সরাসরি <kbd className="rounded bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px]">Ctrl+V</kbd> পেস্ট) করলে সহজ বাংলায় স্ট্রাকচার, রিস্ক ও ভুল বিশ্লেষণ করে দেবে।
            </p>

            <div className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-start gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] p-3.5 text-left transition hover:bg-white/[0.1]"
              >
                <ImagePlus size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="text-[13.5px] font-semibold">চার্ট স্ক্রিনশট বিশ্লেষণ</div>
                  <div className="mt-0.5 text-[12px] text-[var(--label-3)]">
                    ছবি আপলোড করে Trend, S/R ও রিস্ক বুঝে নাও
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={sendJournalSummary}
                className="flex items-start gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] p-3.5 text-left transition hover:bg-white/[0.1]"
              >
                <BarChart3 size={18} className="mt-0.5 shrink-0 text-[var(--positive)]" />
                <div>
                  <div className="text-[13.5px] font-semibold">জার্নাল প্যাটার্ন বিশ্লেষণ</div>
                  <div className="mt-0.5 text-[12px] text-[var(--label-3)]">
                    তোমার লগ করা ট্রেডের ভুল ও উন্নতি খোঁজো
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  void sendMessage(
                    "একটা ভালো Risk:Reward ও Position Sizing নিয়ম সহজ বাংলায় উদাহরণসহ বুঝিয়ে দাও ($15 ও $100 ব্যালেন্সের জন্য)।",
                  )
                }
                className="flex items-start gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] p-3.5 text-left transition hover:bg-white/[0.1]"
              >
                <Sparkles size={18} className="mt-0.5 shrink-0 text-[var(--info)]" />
                <div>
                  <div className="text-[13.5px] font-semibold">মানি ম্যানেজমেন্ট বুঝো</div>
                  <div className="mt-0.5 text-[12px] text-[var(--label-3)]">
                    ছোট ব্যালেন্স বাঁচিয়ে ট্রেড করার নিয়ম
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  void sendMessage(
                    "BOS, CHoCH, FVG এবং Liquidity Sweep — এই ৪টা কনসেপ্ট একদম সহজ বাংলায় উদাহরণসহ ব্যাখ্যা করো।",
                  )
                }
                className="flex items-start gap-3 rounded-xl border border-[var(--separator)] bg-[var(--surface-2)] p-3.5 text-left transition hover:bg-white/[0.1]"
              >
                <BookOpen size={18} className="mt-0.5 shrink-0 text-[var(--caution)]" />
                <div>
                  <div className="text-[13.5px] font-semibold">SMC / Price Action শিখো</div>
                  <div className="mt-0.5 text-[12px] text-[var(--label-3)]">
                    BOS, CHoCH, FVG ও Liquidity সহজ ব্যাখ্যা
                  </div>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto pb-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Sparkles size={15} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-[14px] ${
                    msg.role === "user"
                      ? "bg-[var(--accent)] text-white"
                      : msg.error
                        ? "border border-[var(--negative)]/40 bg-[var(--negative-soft)] text-[var(--negative)]"
                        : "border border-[var(--separator)] bg-[var(--surface-2)] text-[var(--label)]"
                  }`}
                >
                  {msg.imageDataUrl && (
                    <img
                      src={msg.imageDataUrl}
                      alt="Uploaded screenshot"
                      className="mb-2.5 max-h-64 w-auto rounded-xl object-contain"
                    />
                  )}
                  <div className="space-y-0.5">
                    {renderFormattedText(msg.content)}
                  </div>
                  {msg.model && (
                    <div className="mt-2 border-t border-[var(--separator)] pt-1.5 text-[10.5px] text-[var(--label-3)]">
                      {msg.model}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Sparkles size={15} className="animate-pulse" />
                </div>
                <div className="rounded-2xl border border-[var(--separator)] bg-[var(--surface-2)] px-4 py-3 text-[13.5px] text-[var(--label-2)]">
                  বিশ্লেষণ করছি...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {/* Floating GPT-style Composer Bar */}
        <div className="sticky bottom-20 mt-4 pt-2 md:bottom-4">
          {attachedImage && (
            <div className="mb-2.5 inline-flex items-start gap-2 rounded-xl border border-[var(--separator)] bg-[var(--surface-glass)] p-1.5 backdrop-blur-xl">
              <img
                src={attachedImage}
                alt="Preview"
                className="h-16 w-auto rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                aria-label="Remove image"
                className="rounded-lg bg-black/60 p-1 text-white hover:bg-black/80"
              >
                <X size={13} />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2 rounded-2xl border border-[var(--separator)] bg-[var(--surface-glass)] p-2 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                void handleImageFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="স্ক্রিনশট আপলোড করো"
              className="no-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--label-2)] transition hover:bg-white/[0.1] hover:text-[var(--label)]"
            >
              <ImagePlus size={19} />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder="স্ক্রিনশট পেস্ট করো (Ctrl+V) বা বাংলায় প্রশ্ন লিখো..."
              className="no-focus-ring max-h-36 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-[14px] text-[var(--label)] outline-none placeholder:text-[var(--label-3)]"
            />

            <button
              type="button"
              disabled={loading || (!input.trim() && !attachedImage)}
              onClick={() => void sendMessage()}
              className="no-focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:brightness-110 active:scale-95 disabled:opacity-40"
              aria-label="Send message"
            >
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--separator)] bg-[var(--surface)] px-4 py-2.5 text-[11.5px] text-[var(--label-3)]">
        <AlertTriangle size={14} className="mt-0.5 shrink-0 text-[var(--caution)]" />
        <p>
          আউটপুট শুধু শিক্ষামূলক বিশ্লেষণ ও রিভিউয়ের জন্য — কোনো Buy/Sell সিগন্যাল বা আর্থিক পরামর্শ নয়।
        </p>
      </div>
    </div>
  );
}
