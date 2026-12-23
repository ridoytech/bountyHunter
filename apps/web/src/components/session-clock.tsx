"use client";

import { Clock, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppLocale } from "./providers";

interface SessionDef {
  id: string;
  name: string;
  tz: string;
  openHour: number;
  closeHour: number;
  kind: "session" | "killzone";
}

const SESSIONS: SessionDef[] = [
  { id: "sydney", name: "Sydney", tz: "Australia/Sydney", openHour: 8, closeHour: 17, kind: "session" },
  { id: "tokyo", name: "Tokyo (Asian)", tz: "Asia/Tokyo", openHour: 9, closeHour: 18, kind: "session" },
  { id: "london", name: "London", tz: "Europe/London", openHour: 8, closeHour: 17, kind: "session" },
  { id: "ny", name: "New York", tz: "America/New_York", openHour: 8, closeHour: 17, kind: "session" },
  { id: "london-kz", name: "London Killzone", tz: "America/New_York", openHour: 2, closeHour: 5, kind: "killzone" },
  { id: "ny-kz", name: "NY Killzone", tz: "America/New_York", openHour: 7, closeHour: 10, kind: "killzone" },
  { id: "silver-bullet", name: "Silver Bullet", tz: "America/New_York", openHour: 10, closeHour: 11, kind: "killzone" },
];

function getLocalDayHourMinutes(
  date: Date,
  timeZone: string,
): { day: string; h: number; m: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const day = parts.find((p) => p.type === "weekday")?.value ?? "";
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { day, h, m };
}

function getSessionStatus(def: SessionDef, now: Date) {
  const { day, h, m } = getLocalDayHourMinutes(now, def.tz);
  const isWeekend = day === "Sat" || day === "Sun";
  const curMin = h * 60 + m;
  const openMin = def.openHour * 60;
  const closeMin = def.closeHour * 60;
  const isOpen = !isWeekend && curMin >= openMin && curMin < closeMin;
  let minsUntilChange: number;
  if (isWeekend) {
    minsUntilChange = 0;
  } else if (isOpen) {
    minsUntilChange = closeMin - curMin;
  } else if (curMin < openMin) {
    minsUntilChange = openMin - curMin;
  } else {
    minsUntilChange = 24 * 60 - curMin + openMin;
  }
  const hrs = Math.floor(minsUntilChange / 60);
  const rem = minsUntilChange % 60;
  return {
    isOpen,
    isWeekend,
    countdown: isWeekend ? "Weekend" : `${hrs}h ${rem}m`,
    localTime: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
  };
}

export function SessionClock() {
  const { locale } = useAppLocale();
  const [now, setNow] = useState(() => new Date());
  const [fav, setFav] = useState<string>("london");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bh-fav-session");
      if (saved) setFav(saved);
    } catch {
      // ignore
    }
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const dhakaTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  function toggleFav(id: string) {
    setFav(id);
    try {
      localStorage.setItem("bh-fav-session", id);
    } catch {
      // ignore
    }
  }

  return (
    <section className="grouped p-5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock size={18} className="text-[var(--accent)]" />
          <h3 className="text-[15px] font-semibold">
            {locale === "bn" ? "সেশন ঘড়ি (DST স্বয়ংক্রিয়)" : "Session Clock (DST-safe)"}
          </h3>
        </div>
        <span className="text-[13px] font-medium text-[var(--label-2)] tabular">
          Dhaka · {dhakaTime}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {SESSIONS.map((def) => {
          const st = getSessionStatus(def, now);
          const isFav = fav === def.id;
          return (
            <div
              key={def.id}
              className="flex items-center justify-between rounded-xl border border-[var(--separator)] bg-[var(--surface-2)]/60 px-3 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    background: st.isOpen ? "var(--positive)" : "var(--label-3)",
                  }}
                />
                <div>
                  <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                    <span>{def.name}</span>
                    {def.kind === "killzone" && (
                      <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[var(--accent)]">
                        KZ
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--label-3)] tabular">
                    {st.isWeekend
                      ? locale === "bn"
                        ? "মার্কেট বন্ধ (সাপ্তাহিক ছুটি)"
                        : "Market closed (Weekend)"
                      : st.isOpen
                        ? locale === "bn"
                          ? `চলছে · শেষ ${st.countdown}`
                          : `Live · ends in ${st.countdown}`
                        : locale === "bn"
                          ? `শুরু ${st.countdown} পর`
                          : `Opens in ${st.countdown}`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleFav(def.id)}
                aria-label={`Favorite ${def.name}`}
                className="p-1 text-[var(--label-3)] hover:text-[var(--caution)]"
              >
                <Star
                  size={15}
                  fill={isFav ? "var(--caution)" : "none"}
                  color={isFav ? "var(--caution)" : "currentColor"}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
