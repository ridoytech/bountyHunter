"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useAppLocale } from "./providers";

export function PwaRegister() {
  const { locale } = useAppLocale();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setOffline(!navigator.onLine);
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-[var(--caution)] px-4 py-2 text-[13px] font-medium text-black">
      <WifiOff size={15} />
      <span>
        {locale === "bn"
          ? "অফলাইন। পরিবর্তন সংরক্ষিত থাকবে, ইন্টারনেট এলে সিঙ্ক হবে।"
          : "Offline. Changes stay saved locally until you reconnect."}
      </span>
    </div>
  );
}
