import type { Locale } from "./schemas.js";

export const dictionary = {
  bn: {
    brand: "Bounty Hunter",
    brandSub: "Forex Mastery OS",
    tagline: "আবেগে নয়, নিয়মে trade করো।",
    disclaimer:
      "এটি শিক্ষামূলক টুল। কোনো trade signal বা আর্থিক পরামর্শ দেয় না। সব হিসাব demo ও backtest ডেটার জন্য।",
    nav: {
      today: "Today",
      journal: "Journal",
      tools: "Tools",
      insights: "Insights",
      more: "More",
    },
    auth: {
      title: "সাইন ইন",
      subtitle: "তোমার Bounty Hunter একাউন্টে ঢোকো।",
      emailLabel: "ইমেইল",
      passwordLabel: "পাসওয়ার্ড",
      signInBtn: "সাইন ইন",
      signUpBtn: "নতুন একাউন্ট",
      magicLinkBtn: "Magic link পাঠাও",
      magicLinkSent: "তোমার ইমেইলে লগইন লিংক পাঠানো হয়েছে। ইনবক্স চেক করো।",
      signOutBtn: "সাইন আউট",
    },
    today: {
      emptyTitle: "Phase 0 ভিত্তি প্রস্তুত",
      emptySubtitle:
        "তোমার ১৪০ দিনের Forex রোডম্যাপ এখানে দেখা যাবে। Phase 1-এ প্রতিদিনের পাঠ ও checkpoint লকিং যোগ হবে।",
      dayPrefix: "Day",
      of140: "of 140",
      weekPrefix: "Week",
      setupProfileBtn: "ঝুঁকির সেটিংস ঠিক করো",
      apiWaking: "সার্ভার জেগে উঠছে...",
      apiOnline: "API চালু",
    },
    settings: {
      title: "প্রোফাইল ও ঝুঁকির সেটিংস",
      displayName: "নাম",
      startDate: "শুরুর তারিখ (Day 1)",
      timezone: "টাইমজোন",
      balanceDemo: "কাল্পনিক Account balance ($)",
      riskPct: "ঝুঁকি প্রতি ট্রেড (%)",
      dailyLossLimit: "দৈনিক loss limit (%)",
      weeklyLossLimit: "সাপ্তাহিক loss limit (%)",
      cooldownMinutes: "টানা ৩ হারের পর বিরতি (মিনিট)",
      saveBtn: "সংরক্ষণ করো",
      savedToast: "সেটিংস সংরক্ষিত হয়েছে",
      riskRuleNote:
        "ডিফল্ট নিয়ম: প্রতি ট্রেডে ১% (সর্বোচ্চ ২%), দৈনিক loss limit ২–৩%, সাপ্তাহিক ৫–৬%।",
    },
    common: {
      loading: "লোড হচ্ছে...",
      retry: "আবার চেষ্টা করো",
      errorGeneric: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।",
      phaseBadge: "Phase 0 · ভিত্তি",
    },
  },
  en: {
    brand: "Bounty Hunter",
    brandSub: "Forex Mastery OS",
    tagline: "Trade by rules, not emotion.",
    disclaimer:
      "Educational tool only. No trade signals or financial advice. All figures use demo and backtest data.",
    nav: {
      today: "Today",
      journal: "Journal",
      tools: "Tools",
      insights: "Insights",
      more: "More",
    },
    auth: {
      title: "Sign in",
      subtitle: "Access your Bounty Hunter workspace.",
      emailLabel: "Email",
      passwordLabel: "Password",
      signInBtn: "Sign in",
      signUpBtn: "Create account",
      magicLinkBtn: "Send magic link",
      magicLinkSent: "Login link sent. Check your inbox.",
      signOutBtn: "Sign out",
    },
    today: {
      emptyTitle: "Phase 0 Foundation ready",
      emptySubtitle:
        "Your 140-day Forex roadmap starts here. Daily lessons and week locking arrive in Phase 1.",
      dayPrefix: "Day",
      of140: "of 140",
      weekPrefix: "Week",
      setupProfileBtn: "Configure risk settings",
      apiWaking: "Server is waking up...",
      apiOnline: "API online",
    },
    settings: {
      title: "Profile & risk settings",
      displayName: "Display name",
      startDate: "Start date (Day 1)",
      timezone: "Timezone",
      balanceDemo: "Demo account balance ($)",
      riskPct: "Risk per trade (%)",
      dailyLossLimit: "Daily loss limit (%)",
      weeklyLossLimit: "Weekly loss limit (%)",
      cooldownMinutes: "Cooldown after 3 losses (minutes)",
      saveBtn: "Save settings",
      savedToast: "Settings saved",
      riskRuleNote:
        "Default rules: 1% risk per trade (max 2%), daily loss limit 2–3%, weekly 5–6%.",
    },
    common: {
      loading: "Loading...",
      retry: "Try again",
      errorGeneric: "Something went wrong. Please try again.",
      phaseBadge: "Phase 0 · Foundation",
    },
  },
} as const;

export function getDictionary(locale: Locale) {
  return dictionary[locale];
}
