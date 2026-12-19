import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const phases = [
  { name: "Foundation", weeks: [1, 2, 3] },
  { name: "Price Action", weeks: [4, 5, 6] },
  { name: "Risk & Psychology", weeks: [7, 8, 9] },
  { name: "SMC", weeks: [10, 11, 12] },
  { name: "Advanced", weeks: [13, 14, 15] },
  { name: "Strategy", weeks: [16, 17, 18] },
  { name: "Forward Test", weeks: [19, 20] },
];

const knownDays = {
  1: { title: "Forex কী ও কারা trade করে", body: "PDF রোডম্যাপের Day 1 পাঠ।", exercise: "EUR/USD সম্পর্কে ৫ লাইন নোট লেখো।" },
  8: { title: "Trading Sessions (Asia/Dhaka)", body: "Sydney, Tokyo, London, New York সেশন পরিচিতি।", exercise: "নিজের সুবিধাজনক session চিহ্নিত করো।" },
  34: { title: "ATR ও Stop Loss", body: "ATR ব্যবহার করে SL দূরত্বের ধারণা।", exercise: "৩টি pair-এ ATR নোট করো।" },
  41: { title: "সাধারণ ট্রেডিং ভুল", body: "FOMO, Revenge, Overtrading শনাক্ত করা।", exercise: "নিজের সম্ভাব্য ভুলের তালিকা লেখো।" },
  47: { title: "Daily Loss Limit নিয়ম", body: "দৈনিক সীমায় পৌঁছালে সেদিনের মতো বন্ধ।", exercise: "নিজের daily ও weekly limit সেট করো।" },
  51: { title: "টানা হার ও আবেগ নিয়ন্ত্রণ", body: "টানা ৩ হারের পর বিরতির গুরুত্ব।", exercise: "ভুলের ট্যাগগুলো রিভিউ করো।" },
  53: { title: "Trading Journal টেমপ্লেট", body: "প্রতিটি ট্রেডের সম্পূর্ণ রেকর্ড রাখা।", exercise: "প্রথম ডেমো ট্রেড জার্নালে তোলো।" },
  54: { title: "Pre-trade Checklist", body: "ট্রেডের আগে ৭টি প্রশ্নের চেকলিস্ট।", exercise: "চেকলিস্ট ছাড়া কোনো ট্রেড না নেওয়া।" },
  102: { title: "Red Folder News নিয়ম", body: "বড় নিউজের ১৫–৩০ মিনিট আগে-পরে বিরতি।", exercise: "সপ্তাহের বড় নিউজগুলো নোট করো।" },
  104: { title: "Weekly Outlook", body: "প্রতি রবিবার সপ্তাহের নিউজ ও বাজার পরিকল্পনা।", exercise: "আসন্ন সপ্তাহের Outlook লেখো।" },
  106: { title: "Currency Correlation", body: "pair গুলোর পারস্পরিক সম্পর্ক।", exercise: "EURUSD বনাম DXY/GBPUSD তুলনা করো।" },
  121: { title: "Monte Carlo ও মানসিক প্রস্তুতি", body: "টানা হার ও drawdown-এর বাস্তব সম্ভাবনা।", exercise: "সিমুলেশন চালিয়ে ফলাফল দেখো।" },
  122: { title: "Backtest Leak খোঁজা", body: "session, pair ও setup মান অনুযায়ী ফল ভাগ।", exercise: "দুর্বলতম ক্ষেত্রটি চিহ্নিত করো।" },
  123: { title: "Overfitting এড়ানো (১)", body: "একবারে একটি মাত্র নিয়ম পরিবর্তন করা।", exercise: "Strategy version v0.1 সংরক্ষণ করো।" },
  124: { title: "Out-of-sample পরীক্ষা", body: "অন্য pair বা সময়ে ৫০ ট্রেডে যাচাই।", exercise: "পরীক্ষার পরিকল্পনা লেখো।" },
  125: { title: "Plan v1.0 ফ্রিজ", body: "নিয়ম চূড়ান্ত করে লক করা।", exercise: "Strategy v1.0 freeze করো।" },
  128: { title: "শূন্য-ট্রেডের সফল দিন (১)", body: "Setup না থাকলে বসে থাকাও শৃঙ্খলা।", exercise: "দিনের check-in সম্পন্ন করো।" },
  134: { title: "শূন্য-ট্রেডের সফল দিন (২)", body: "ধৈর্য ও নিয়ম মানার অনুশীলন।", exercise: "দিনের check-in ও নোট লেখো।" },
  136: { title: "গভীর সাপ্তাহিক Analysis", body: "নিজের জার্নাল ও ভুলের হিটম্যাপ বিশ্লেষণ।", exercise: "সাপ্তাহিক রিপোর্ট লেখো।" },
  137: { title: "টানা ৩ হারের প্রটোকল", body: "টানা ৩ হারলে কী করব — লিখিত পরিকল্পনা।", exercise: "সেটিংসে নিজের পরিকল্পনা সংরক্ষণ করো।" },
  139: { title: "Go-live Readiness যাচাই", body: "৪টি শর্ত ও আইনি সতর্কতা পর্যালোচনা।", exercise: "Go-live checklist যাচাই করো।" },
};

function phaseOfWeek(w) {
  const found = phases.find((p) => p.weeks.includes(w));
  return found ? found.name : "Foundation";
}

const weeks = [];
const days = [];

for (let w = 1; w <= 20; w++) {
  const phase = phaseOfWeek(w);
  weeks.push({
    week_no: w,
    phase,
    title: `Week ${w} — ${phase}`,
    goal: `PDF রোডম্যাপের Week ${w} (${phase}) লক্ষ্য সম্পন্ন করা।`,
    checkpoint_text: `Week ${w}-এর না দেখে ১০ লাইন review লিখে checkpoint পাস করো।`,
  });
  for (let i = 1; i <= 7; i++) {
    const dayNo = (w - 1) * 7 + i;
    const isReview = i === 7;
    const known = knownDays[dayNo];
    days.push({
      day_no: dayNo,
      week_no: w,
      title: known
        ? known.title
        : isReview
          ? `Week ${w} Review & Checkpoint`
          : `Day ${dayNo} — ${phase} পাঠ`,
      body: known
        ? known.body
        : isReview
          ? "এই সপ্তাহের সব পাঠ না দেখে ১০ লাইনে সারসংক্ষেপ লেখো।"
          : "তোমার PDF রোডম্যাপ থেকে এই দিনের পাঠ এখানে যুক্ত করো।",
      exercise: known
        ? known.exercise
        : isReview
          ? "সাপ্তাহিক checkpoint প্রশ্নের উত্তর দাও।"
          : "৩০ মি পড়া · ৬০–৯০ মি practice · ১৫ মি journal।",
      is_review: isReview,
    });
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
fs.writeFileSync(
  path.join(__dirname, "roadmap.json"),
  JSON.stringify({ weeks, days }, null, 2),
);
console.log(`Generated ${weeks.length} weeks and ${days.length} days`);
