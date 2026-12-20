import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const weeks = [
  { week_no: 1, phase: "Foundation", title: "সপ্তাহ 1: বাজারের ভাষা ও হিসাব", goal: "Forex কীভাবে কাজ করে এবং pip, lot, leverage, margin-এর হিসাব হাতে কষতে শেখা।", checkpoint_text: "একটা trade-এর pip, lot, pip value ও margin কাগজে হিসাব করে বলতে পারা।" },
  { week_no: 2, phase: "Foundation", title: "সপ্তাহ 2: Session ও Candlestick (বিস্তারিত)", goal: "কোন সময় বাজার নড়ে তা জানা এবং single, double, triple candlestick পুরোপুরি চেনা।", checkpoint_text: "খালি chart দেখে ৫ মিনিটে যেকোনো candle pattern চিনে তার মানে ও context বলতে পারা।" },
  { week_no: 3, phase: "Price Action", title: "সপ্তাহ 3: Trend, Structure ও Support-Resistance", goal: "বাজারের দিক (trend), structure ও SNR zone ঠিকভাবে আঁকা শেখা।", checkpoint_text: "যেকোনো chart খুলে trend, structure ও প্রধান SNR zone ৫ মিনিটে চিহ্নিত করতে পারা।" },
  { week_no: 4, phase: "Price Action", title: "সপ্তাহ 4: Price Action setup ও Multi-Timeframe", goal: "Candle pattern + SNR + trend মিলিয়ে প্রথম trade setup বানানো।", checkpoint_text: "একটা পূর্ণ price action setup (trend → level → candle → entry → SL → TP) নিজের ভাষায় লিখতে পারা।" },
  { week_no: 5, phase: "Price Action", title: "সপ্তাহ 5: Indicator ও Fibonacci", goal: "Indicator-কে সহায়ক হিসেবে ব্যবহার করা এবং Fibonacci দিয়ে confluence বানানো।", checkpoint_text: "Fib + SNR + candle confluence খুঁজে একটা setup-এর যুক্তি ৫ লাইনে লিখতে পারা।" },
  { week_no: 6, phase: "Price Action", title: "সপ্তাহ 6: Technical পাকাপোক্ত করা ও Replay practice", goal: "Replay mode-এ নিয়ম মেনে প্রথম ২০–৩০টা practice trade।", checkpoint_text: "Phase 2-এর পরীক্ষা: ১০টা অজানা chart-এ ৫ মিনিটে analysis ও লিখিত plan, অন্তত ৭টা যুক্তিযুক্ত হওয়া চাই।" },
  { week_no: 7, phase: "Risk & Psychology", title: "সপ্তাহ 7: Risk Management", goal: "টিকে থাকার বিদ্যা: প্রতি trade-এ ঝুঁকি মাপা ও account বাঁচানো।", checkpoint_text: "Position size, RR, expectancy ও drawdown-এর হিসাব না দেখে করতে পারা।" },
  { week_no: 8, phase: "Risk & Psychology", title: "সপ্তাহ 8: Psychology ও Trading Plan", goal: "নিজের আচরণ নিয়ন্ত্রণ ও লিখিত নিয়মে চলা।", checkpoint_text: "লিখিত Trading Plan, Journal template ও Pre-trade checklist তৈরি।" },
  { week_no: 9, phase: "SMC", title: "সপ্তাহ 9: Liquidity", goal: "Liquidity কী, কোথায় জমে ও দাম কীভাবে সেখানে ছোটে তা বোঝা।", checkpoint_text: "যেকোনো chart-এ ৫ মিনিটে প্রধান liquidity pool চিহ্নিত করতে পারা।" },
  { week_no: 10, phase: "SMC", title: "সপ্তাহ 10: SMC Market Structure ও Premium/Discount", goal: "SMC-র structure ভাষা ও dealing range বোঝা।", checkpoint_text: "একটা chart-এ structure, liquidity ও premium/discount মিলিয়ে দিক-পক্ষপাত (bias) বলতে পারা।" },
  { week_no: 11, phase: "SMC", title: "সপ্তাহ 11: Order Block", goal: "Order block চেনা, বৈধ ও অবৈধ পার্থক্য করা।", checkpoint_text: "১০টা OB-র মধ্যে বৈধ কোনগুলো ও কেন, লিখিত যুক্তিসহ বলতে পারা।" },
  { week_no: 12, phase: "SMC", title: "সপ্তাহ 12: FVG ও Imbalance", goal: "Fair Value Gap চেনা ও OB-র সাথে confluence বানানো।", checkpoint_text: "একটা chart-এ sweep → MSS → FVG/OB ক্রম চিনিয়ে ব্যাখ্যা করতে পারা।" },
  { week_no: 13, phase: "SMC", title: "সপ্তাহ 13: Daily Bias, AMD, SMT ও Time", goal: "দিনের দিকনির্দেশ, session model ও সময়ের ভূমিকা বোঝা।", checkpoint_text: "একটা দিনের Bias → Liquidity → Setup-এর গল্প নিজের ভাষায় লিখতে পারা।" },
  { week_no: 14, phase: "SMC", title: "সপ্তাহ 14: Entry Model ও Setup গঠন", goal: "শেখা সব মিলিয়ে নিয়মভিত্তিক entry model বানানো।", checkpoint_text: "একটা সম্পূর্ণ entry model লিখিত নিয়ম আকারে তৈরি, যাতে অন্য কেউ পড়ে একই setup বের করতে পারে।" },
  { week_no: 15, phase: "Advanced", title: "সপ্তাহ 15: Fundamental Analysis", goal: "অর্থনীতির খবর কীভাবে মুদ্রার দাম নাড়ায় তা বোঝা।", checkpoint_text: "Technical ও fundamental মিলিয়ে একটা Weekly Outlook লেখা।" },
  { week_no: 16, phase: "Advanced", title: "সপ্তাহ 16: Intermarket, COT ও Volume Profile", goal: "বাজারগুলোর মধ্যে সম্পর্ক ও বড় প্লেয়ারদের অবস্থান বোঝা।", checkpoint_text: "Technical + fundamental + intermarket মিলিয়ে একটা সম্পূর্ণ Weekly Outlook, এবার আগের চেয়ে গভীরতর।" },
  { week_no: 17, phase: "Strategy", title: "সপ্তাহ 17: নিজের Strategy তৈরি ও Backtest", goal: "১টা সহজ, নিয়মভিত্তিক strategy বেছে ১০০+ trade backtest করা।", checkpoint_text: "১০০+ trade-এর পূর্ণ backtest sheet তৈরি।" },
  { week_no: 18, phase: "Strategy", title: "সপ্তাহ 18: বিশ্লেষণ ও পরিমার্জন", goal: "সংখ্যা দিয়ে strategy-র ভালো-মন্দ বোঝা।", checkpoint_text: "Strategy-র expectancy positive কি না, সংখ্যা দিয়ে বলতে পারা (negative হলেও সেটা সফল গবেষণা)।" },
  { week_no: 19, phase: "Forward Test", title: "সপ্তাহ 19: Demo-তে real-time trading শুরু", goal: "নিয়ম মেনে real-time demo trading, ঠিক যেন আসল টাকা।", checkpoint_text: "প্রথম real-time সপ্তাহের journal ও নিয়ম মানার হার (লক্ষ্য ৯০%+)।" },
  { week_no: 20, phase: "Forward Test", title: "সপ্তাহ 20: মূল্যায়ন ও পরবর্তী পথ", goal: "২ সপ্তাহের forward test-এর মূল্যায়ন করে সিদ্ধান্ত নেওয়া।", checkpoint_text: "২০ সপ্তাহ পূর্ণ! নিজের Strategy, Plan, Journal ও ১০০+ backtest + forward ডেটা নিয়ে তুমি এখন নতুনদের থেকে বহুদূর এগিয়ে।" },
];

const days = [
  // Week 1
  { day_no: 1, week_no: 1, title: "Forex কী ও কারা trade করে", body: "Forex মানে এক দেশের মুদ্রা দিয়ে আরেক দেশের মুদ্রা কেনা-বেচা। বাজারে দিনে ৭ ট্রিলিয়ন ডলারের বেশি লেনদেন হয়, সোম থেকে শুক্র ২৪ ঘণ্টা খোলা। অংশগ্রহণকারী: central bank, বড় bank, hedge fund, কোম্পানি ও retail trader। Retail trader পুরো volume-এর খুবই ছোট অংশ।", exercise: "নিজের ভাষায় ৫ লাইনে লেখো: EUR/USD কিনলে আসলে কী ঘটে?", is_review: false },
  { day_no: 2, week_no: 1, title: "Currency pair: base, quote, major, minor, exotic", body: "EUR/USD = 1.1000 মানে ১ EUR = ১.১০ USD। EUR হলো base, USD হলো quote। Buy করা মানে base কেনা। Major: EURUSD, GBPUSD, USDJPY, USDCHF, AUDUSD, USDCAD, NZDUSD। Minor/Cross: EURGBP, EURJPY ইত্যাদি (USD ছাড়া)। Exotic: USDTRY, USDZAR (spread বেশি, ঝুঁকি বেশি)।", exercise: "৭টা major pair-এর নাম ও কোনটা কোন দেশের মুদ্রা, না দেখে লেখো।", is_review: false },
  { day_no: 3, week_no: 1, title: "Pip, pipette, lot size ও pip value", body: "বেশিরভাগ pair-এ ১ pip = 0.0001 (JPY pair-এ 0.01)। উদাহরণ: EURUSD 1.0850 থেকে 1.0920 হলে = ৭০ pip। Standard lot (1.00) = ১,০০,০০০ unit, pip value ≈ $10। Mini (0.10) = $1, Micro (0.01) = $0.10 প্রতি pip। তাই ৭০ pip-এ ১ lot = $700, ০.১ lot = $70, ০.০১ lot = $7।", exercise: "৫টা আলাদা pip movement ও lot size নিয়ে লাভ-ক্ষতি হিসাব করো (calculator ছাড়া)।", is_review: false },
  { day_no: 4, week_no: 1, title: "Leverage ও margin", body: "Leverage হলো broker-এর দেওয়া 'ধার করা শক্তি'। 1:100 মানে $১,০০০ দিয়ে $১,০০,০০০ পর্যন্ত position। Margin = Position value ÷ Leverage। উদাহরণ: ০.২ lot EURUSD @1.10 = ২০,০০০ EUR = $২২,০০০; leverage 1:100 হলে margin = $২২০। বেশি leverage মানে বেশি লাভ নয়, বেশি দ্রুত account শেষ হওয়ার ঝুঁকি।", exercise: "হিসাব করো: ০.৫ lot EURUSD @1.20, leverage 1:200 হলে margin কত? (উত্তর: $৩০০)", is_review: false },
  { day_no: 5, week_no: 1, title: "Spread, commission, swap ও broker-এর ধরন", body: "Spread = Ask − Bid, এটাই broker-এর খরচ। EURUSD-তে spread ১.২ pip হলে ০.১ lot-এ খরচ ≈ $১.২। Swap হলো রাত পার করলে সুদ-ভিত্তিক charge বা credit। Broker দুই ধরনের: Market Maker ও ECN/STP। Broker বাছার সময় regulation (FCA, ASIC, CySEC) দেখবে।", exercise: "একই pair-এ দুটো broker-এর demo-তে spread তুলনা করে লেখো।", is_review: false },
  { day_no: 6, week_no: 1, title: "Order type ও platform setup", body: "Market: এখনকার দামে। Limit: ভালো দামে অপেক্ষা (Buy Limit দামের নিচে, Sell Limit উপরে)। Stop: break হলে entry (Buy Stop উপরে)। Stop Loss (SL) ক্ষতি সীমিত করে, Take Profit (TP) লাভ লক করে, Trailing stop দামের সাথে SL সরায়।", exercise: "TradingView paper trading ও MT5 demo খোলো। ৫ ধরনের order একটা করে বসিয়ে দেখো।", is_review: false },
  { day_no: 7, week_no: 1, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো। যা বোঝোনি সেটা চিহ্নিত করে আবার পড়ো। বাকি সময় বিশ্রাম নাও, কারণ বিশ্রামও শেখার অংশ।", exercise: "Checkpoint: একটা trade-এর pip, lot, pip value ও margin কাগজে হিসাব করে বলতে পারা।", is_review: true },

  // Week 2
  { day_no: 8, week_no: 2, title: "Trading session ও সময়", body: "চারটা session: Sydney, Tokyo (Asian), London, New York। সবচেয়ে বেশি volume London ও New York overlap-এ। বাংলাদেশ সময়ে মোটামুটি: Asian সকাল ৬টা–দুপুর ২টা, London দুপুর ১–২টা থেকে, New York সন্ধ্যা ৬–৭টা থেকে। (Daylight saving-এ ১ ঘণ্টা এদিক-ওদিক হয়, তাই যাচাই করে নিও।)", exercise: "নিজের সময়ের সাথে কোন session তোমার জন্য সুবিধার, লিখে ফেলো।", is_review: false },
  { day_no: 9, week_no: 2, title: "Chart ও Candlestick-এর গঠন", body: "প্রতিটা candle-এ ৪টা দাম: Open, High, Low, Close। শরীর (body) = open ও close-এর ব্যবধান, সলতে (wick/shadow) = high ও low পর্যন্ত। Bullish candle = close > open, bearish = উল্টো। লম্বা body মানে শক্তি, লম্বা wick মানে প্রত্যাখ্যান (rejection)। Timeframe: M1, M5, M15, H1, H4, D1, W1।", exercise: "একই chart M15, H1, D1-এ খুলে দেখো একই সময়ের candle কেমন বদলায়।", is_review: false },
  { day_no: 10, week_no: 2, title: "Single candlestick pattern", body: "Marubozu: wick নেই, প্রবল momentum। Doji: open≈close, দ্বিধা। Doji-র ধরন: Standard, Long-legged, Dragonfly (নিচে লম্বা wick, bullish ইঙ্গিত), Gravestone (উপরে লম্বা wick, bearish ইঙ্গিত)। Spinning top: ছোট body, দুদিকে wick।", exercise: "১০টা chart-এ প্রতিটা pattern-এর ২টা করে উদাহরণ খুঁজে screenshot রাখো।", is_review: false },
  { day_no: 11, week_no: 2, title: "Hammer পরিবার ও Pin bar", body: "Hammer: downtrend-এর শেষে, ছোট body ও নিচের লম্বা wick (body-র অন্তত ২ গুণ)। Hanging man: uptrend-এর শেষে একই আকৃতি। Inverted hammer ও Shooting star: উপরে লম্বা wick। Pin bar key level-এর কাছে হলে মূল্য আছে, মাঝ-বাজারে হলে নেই।", exercise: "Daily chart-এ ২০টা pin bar খুঁজে দেখো কতগুলো key level-এ ছিল।", is_review: false },
  { day_no: 12, week_no: 2, title: "Double candlestick pattern", body: "Engulfing: দ্বিতীয় candle-এর body আগেরটার পুরো body ঢেকে ফেলে (bullish/bearish)। Harami: ছোট body আগের বড় body-র ভেতরে। Tweezer top/bottom: পরপর দুই candle-এর high বা low সমান। Piercing line ও Dark cloud cover: আগের body-র মাঝের বেশি পর্যন্ত উল্টো চাল।", exercise: "প্রতিটা pattern-এর আদর্শ চেহারা হাতে এঁকে নিজের notebook-এ রাখো।", is_review: false },
  { day_no: 13, week_no: 2, title: "Triple candlestick ও Inside/Outside bar", body: "Morning star (bullish reversal), Evening star (bearish reversal), Three white soldiers / Three black crows (শক্তিশালী ধারাবাহিক চাল)। Inside bar: পুরো candle আগের candle-এর ভেতরে (সংকোচন), Outside bar: আগেরটাকে ঢেকে দেয়।", exercise: "এক পাতার Candlestick Cheat Sheet নিজের হাতে বানাও, এটাই তোমার reference।", is_review: false },
  { day_no: 14, week_no: 2, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো। যা বোঝোনি সেটা চিহ্নিত করে আবার পড়ো।", exercise: "Checkpoint: খালি chart দেখে ৫ মিনিটে যেকোনো candle pattern চিনে তার মানে ও context বলতে পারা।", is_review: true },

  // Week 3
  { day_no: 15, week_no: 3, title: "Trend কী: HH, HL, LH, LL", body: "Uptrend: Higher High (HH) ও Higher Low (HL)। Downtrend: Lower High (LH) ও Lower Low (LL)। এর বাইরে sideways (range)। Swing high/low চেনার সহজ উপায়: মাঝের candle-এর দুপাশে ২টা করে নিচু/উঁচু candle।", exercise: "D1 chart-এ সব swing high-low চিহ্নিত করে trend লেবেল দাও।", is_review: false },
  { day_no: 16, week_no: 3, title: "Market structure: BOS ও CHoCH", body: "BOS (Break of Structure): trend-এর দিকে আগের high/low ভাঙা, trend চলছে। CHoCH (Change of Character): উল্টো দিকে প্রথম structure ভাঙা, trend বদলের প্রথম সংকেত।", exercise: "৫টা chart-এ BOS ও CHoCH-এর জায়গা চিহ্নিত করো।", is_review: false },
  { day_no: 17, week_no: 3, title: "Support ও Resistance (SNR) আঁকা", body: "SNR হলো যেখানে দাম বারবার থেমেছে বা ফিরেছে। নিয়ম: zone আঁকো, সরু রেখা নয় (wick ও body-র মিলিত এলাকা)। Weekly/Daily level আগে আঁকো, তারপর ছোট timeframe।", exercise: "EURUSD-র Weekly ও Daily chart-এ ৩–৫টা key zone আঁকো।", is_review: false },
  { day_no: 18, week_no: 3, title: "Flip zone, Retest ও False breakout", body: "ভাঙার পর resistance support হয়ে যায় (flip)। Retest: ভাঙা level-এ দাম ফিরে এসে পরীক্ষা করে। False breakout (fakeout): level ভেঙে আবার ফিরে ভেতরে ঢুকে যায়। Body দিয়ে close না হলে break ধরো না।", exercise: "৫টা fakeout ও ৫টা true breakout পাশাপাশি রেখে পার্থক্য লেখো।", is_review: false },
  { day_no: 19, week_no: 3, title: "Trendline ও Channel", body: "Trendline আঁকতে অন্তত ২টা touch লাগে, ৩য় touch-এ নিশ্চিত। Uptrend-এ নিচের low-গুলো জুড়ে, downtrend-এ উপরের high-গুলো। Parallel line টানলে channel পাওয়া যায়।", exercise: "৩টা pair-এ trendline ও channel আঁকো, ৩ দিন পর দেখো কাজ করল কি না।", is_review: false },
  { day_no: 20, week_no: 3, title: "Range market ও Breakout", body: "দাম উপরে-নিচে বাঁধা থাকলে range। বাজারের প্রায় ৭০% সময় range বা ধীর গতিতে থাকে, তাই 'কখন trade করব না' শেখাও দরকারি।", exercise: "৩টা range ও তাদের breakout-এর পরের ফল লিখে রাখো।", is_review: false },
  { day_no: 21, week_no: 3, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: যেকোনো chart খুলে trend, structure ও প্রধান SNR zone ৫ মিনিটে চিহ্নিত করতে পারা।", is_review: true },

  // Week 4
  { day_no: 22, week_no: 4, title: "Pin bar setup", body: "Setup: trend-এর দিকে + key SNR-এ + pin bar। Entry: pin bar-এর high ভাঙলে buy। SL: pin bar-এর wick-এর নিচে। TP: পরের key level বা ১:২ RR।", exercise: "Replay mode-এ ১০টা pin bar setup নিয়ে ফল লিখো।", is_review: false },
  { day_no: 23, week_no: 4, title: "Engulfing ও Inside bar setup", body: "Bullish engulfing support-এ ও uptrend-এ হলে ভালো setup। Inside bar-এ দুই পাশে pending order, mother bar-এর high/low ভাঙলে entry।", exercise: "১০টা engulfing setup খুঁজে SL/TP বসিয়ে ফল লিখো।", is_review: false },
  { day_no: 24, week_no: 4, title: "Multi-Timeframe Analysis", body: "ধাপ: Weekly/Daily = দিক ও বড় level, H4/H1 = zone, M15/M5 = entry। নিয়ম: বড় timeframe-এর বিরুদ্ধে trade করবে না।", exercise: "একটা pair-এ W1→D1→H4→H1 হিসেবে top-down note লেখো।", is_review: false },
  { day_no: 25, week_no: 4, title: "Top-down routine drill", body: "প্রতিদিন ৩টা pair-এ ১০ মিনিটে লিখো: Trend কী, key level কোথায়, আজকের plan কী।", exercise: "৩ pair × ১০ মিনিট, notebook-এ লিখে রাখো।", is_review: false },
  { day_no: 26, week_no: 4, title: "Reversal chart pattern", body: "Double top/bottom, Head & Shoulders, Inverse H&S। Neckline break + retest হলে entry। Target = pattern-এর উচ্চতা neckline থেকে প্রক্ষেপ।", exercise: "৫টা H&S বা double top/bottom খুঁজে neckline ও target মাপো।", is_review: false },
  { day_no: 27, week_no: 4, title: "Continuation chart pattern", body: "Flag, Pennant, Triangle (ascending/descending/symmetrical), Wedge। Trend চলার মাঝে বিরতি, breakout-এর দিকে trade।", exercise: "৫টা continuation pattern-এর ফল ও target মিলিয়ে দেখো।", is_review: false },
  { day_no: 28, week_no: 4, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: একটা পূর্ণ price action setup (trend → level → candle → entry → SL → TP) নিজের ভাষায় লিখতে পারা।", is_review: true },

  // Week 5
  { day_no: 29, week_no: 5, title: "Moving Average (SMA, EMA)", body: "EMA 50 ও 200 trend filter ও dynamic support/resistance হিসেবে জনপ্রিয়। Golden/Death cross দেরিতে সংকেত দেয় (lagging)।", exercise: "Chart-এ EMA 50/200 বসিয়ে ১০টা pullback দেখো, দাম কি EMA থেকে ফিরেছে?", is_review: false },
  { day_no: 30, week_no: 5, title: "RSI", body: "RSI (14) ০–১০০ scale। ৭০-এর উপরে overbought, ৩০-এর নিচে oversold। Divergence: দাম নতুন high, RSI নতুন high নয় = শক্তি কমছে।", exercise: "৫টা divergence খুঁজে দেখো তার পর দাম কী করেছে।", is_review: false },
  { day_no: 31, week_no: 5, title: "MACD ও indicator-এর সীমাবদ্ধতা", body: "MACD দুটো EMA-র পার্থক্য ও momentum দেখায়। নিয়ম: সর্বোচ্চ ২টা indicator। Price action ও level-ই মূল।", exercise: "নিজের জন্য সর্বোচ্চ ২টা indicator বেছে লিখো কেন বাছলে।", is_review: false },
  { day_no: 32, week_no: 5, title: "Fibonacci Retracement", body: "গুরুত্বপূর্ণ level: 38.2%, 50%, 61.8%, 78.6%। Fib level + SNR zone + candle pattern একই জায়গায় = confluence।", exercise: "৫টা pullback-এ Fib টেনে দেখো কোন level-এ দাম ফিরল।", is_review: false },
  { day_no: 33, week_no: 5, title: "Fibonacci Extension ও Take Profit", body: "Extension level 127.2%, 161.8% দিয়ে TP-এর আনুমানিক লক্ষ্য ঠিক করা যায়।", exercise: "৫টা trade-এ TP কোথায় বসত Fib extension দিয়ে, লিখে দেখো।", is_review: false },
  { day_no: 34, week_no: 5, title: "ATR, Volatility ও Stop Loss বসানো", body: "ATR (14) গড় দৈনিক বা candle-এর নড়াচড়া দেখায়। উদাহরণ: H1-এ ATR = ১২ pip হলে SL ≈ ১.৫ × ATR = ১৮ pip।", exercise: "৩টা pair-এ ATR দেখে প্রতিটার জন্য আদর্শ SL কত pip, হিসাব করো।", is_review: false },
  { day_no: 35, week_no: 5, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Fib + SNR + candle confluence খুঁজে একটা setup-এর যুক্তি ৫ লাইনে লিখতে পারা।", is_review: true },

  // Week 6
  { day_no: 36, week_no: 6, title: "Pair-এর চরিত্র", body: "EURUSD: মসৃণ, কম spread। GBPUSD: ঝাঁকুনি বেশি। USDJPY: yield সংবেদনশীল। XAUUSD (Gold): খুব volatile। শুরুতে ১–২টা pair-এ দক্ষ হও।", exercise: "নিজের জন্য ২টা pair বাছো ও কারণ লিখো।", is_review: false },
  { day_no: 37, week_no: 6, title: "Entry-র ধরন: Breakout, Pullback, Reversal", body: "Breakout: দ্রুত কিন্তু fakeout ঝুঁকি। Pullback/Retest: সবচেয়ে নতুন-বান্ধব, ভালো RR। Reversal: সবচেয়ে ঝুঁকিপূর্ণ।", exercise: "৩ ধরনের entry-র একটা করে আদর্শ উদাহরণ আঁকো।", is_review: false },
  { day_no: 38, week_no: 6, title: "TradingView Replay mode", body: "ভবিষ্যৎ candle আগে দেখবে না, প্রতিটা trade-এর আগে entry/SL/TP লিখবে।", exercise: "Replay চালু করে ১০টা trade নাও, spreadsheet-এ log রাখো।", is_review: false },
  { day_no: 39, week_no: 6, title: "Replay practice: ২০ trade", body: "আজ আরও ১০টা trade নাও, মোট ২০টা। R মানে ঝুঁকির একক: ১R হারা মানে ১% ক্ষতি, ২R জেতা মানে ২% লাভ।", exercise: "২০ trade-এর win rate ও গড় R হিসাব করো।", is_review: false },
  { day_no: 40, week_no: 6, title: "খালি chart drill", body: "খালি chart-এ ১৫ মিনিটে সবকিছু চিহ্নিত করো: trend, structure, SNR, trendline। পরদিন আসল ঘটনার সাথে মিলিয়ে দেখো।", exercise: "৩টা chart-এ drill করে মিল-অমিলের হিসাব রাখো।", is_review: false },
  { day_no: 41, week_no: 6, title: "নতুনদের সাধারণ ভুল", body: "অতিরিক্ত leverage, SL ছাড়া trade, SL সরানো, overtrading, chasing, news-এ ঢোকা, অনেক indicator, lot বাড়ানো, revenge trade।", exercise: "তোমার সম্ভাব্য ৫টা দুর্বলতা লিখে প্রতিটার প্রতিকার লেখো।", is_review: false },
  { day_no: 42, week_no: 6, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Phase 2-এর পরীক্ষা: ১০টা অজানা chart-এ ৫ মিনিটে analysis ও লিখিত plan, অন্তত ৭টা যুক্তিযুক্ত হওয়া চাই।", is_review: true },

  // Week 7
  { day_no: 43, week_no: 7, title: "১% নিয়ম ও Risk per trade", body: "প্রতি trade-এ account-এর ১% (বড়জোর ২%) ঝুঁকি। $১,০০০ account-এ প্রতি trade-এ সর্বোচ্চ ক্ষতি $১০।", exercise: "তোমার (কাল্পনিক) account-এর জন্য ১% কত টাকা, লিখে রাখো।", is_review: false },
  { day_no: 44, week_no: 7, title: "Position size হিসাব", body: "Lot = ঝুঁকির পরিমাণ ÷ (SL pip × pip value)। উদাহরণ: balance $১,০০০, ঝুঁকি ১% = $১০, SL = ২০ pip → ০.০৫ lot।", exercise: "৫টা আলাদা SL (১০, ২০, ৩০, ৫০, ১০০ pip) নিয়ে lot size বের করো।", is_review: false },
  { day_no: 45, week_no: 7, title: "Risk:Reward ও Breakeven win rate", body: "Breakeven win rate = ১ ÷ (১ + RR)। RR 1:1 → ৫০%, 1:2 → ৩৩.৩%, 1:3 → ২৫%।", exercise: "RR ১:১.৫, ১:২, ১:৩-এর breakeven win rate নিজে হিসাব করো।", is_review: false },
  { day_no: 46, week_no: 7, title: "Expectancy", body: "Expectancy = (Win% × গড় লাভ) − (Loss% × গড় ক্ষতি)। উদাহরণ: ৪০% win, RR ১:২ → +০.২R প্রতি trade।", exercise: "তোমার replay-র ২০ trade-এর expectancy বের করো।", is_review: false },
  { day_no: 47, week_no: 7, title: "Drawdown ও Loss limit", body: "১০% হারলে +১১.১%, ২০% হারলে +২৫%, ৫০% হারলে +১০০%। দৈনিক loss limit ২–৩%, সাপ্তাহিক ৫–৬%।", exercise: "নিজের জন্য দৈনিক ও সাপ্তাহিক loss limit ঠিক করে লিখো।", is_review: false },
  { day_no: 48, week_no: 7, title: "SL, TP, Breakeven, Trailing ও Partial", body: "SL একবার বসালে নিজের হাতে সরিয়ে বড় করবে না। Breakeven: ১R লাভে SL entry-তে আনা। Partial TP: অর্ধেক position ১R বা ২R-এ বন্ধ।", exercise: "৫টা পুরোনো trade-এ partial TP থাকলে ফল কেমন হতো, দেখো।", is_review: false },
  { day_no: 49, week_no: 7, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Position size, RR, expectancy ও drawdown-এর হিসাব না দেখে করতে পারা।", is_review: true },

  // Week 8
  { day_no: 50, week_no: 8, title: "Trader mindset: ফলাফল নয়, প্রক্রিয়া", body: "নিয়ম মেনে নেওয়া trade-ই ভালো trade, ফল যা-ই হোক। সাফল্য মাপা হয় ১০০ trade-এর ফলে, একটার ফলে নয়।", exercise: "লিখো: ‘ভালো trade’-এর সংজ্ঞা কী? ৩টা শর্ত দাও।", is_review: false },
  { day_no: 51, week_no: 8, title: "FOMO, Revenge trading, Overtrading", body: "প্রতিকার: দৈনিক max trade সংখ্যা, দৈনিক loss limit, হারের পর ১ ঘণ্টা বিরতি।", exercise: "তোমার ৩টা ব্যক্তিগত নিয়ম লিখো যা এই তিন ফাঁদ থেকে বাঁচাবে।", is_review: false },
  { day_no: 52, week_no: 8, title: "Trading Plan লেখা", body: "Plan-এ থাকবে: pair ও session, setup-এর শর্ত, entry/SL/TP নিয়ম, ঝুঁকি (১%), দৈনিক max trade, loss limit, কখন trade করবে না।", exercise: "১ পাতার Trading Plan v0.1 লিখে ফেলো।", is_review: false },
  { day_no: 53, week_no: 8, title: "Trading Journal", body: "প্রতিটা trade-এ লিখবে: তারিখ, pair, দিক, entry/SL/TP, lot, ফল (R), screenshot, setup-এর নাম, মানসিক অবস্থা, নিয়ম মেনেছি কি না।", exercise: "Journal template বানাও।", is_review: false },
  { day_no: 54, week_no: 8, title: "Pre-trade checklist", body: "১) বড় timeframe-এর দিক মিলছে? ২) Key level-এ আছি? ৩) Confirmation আছে? ৪) RR ≥ ১:২? ৫) ঝুঁকি ≤ ১%? ৬) News নেই? ৭) আমি শান্ত?", exercise: "নিজের চেকলিস্ট ছাপিয়ে বা লিখে desk-এ রাখো।", is_review: false },
  { day_no: 55, week_no: 8, title: "দৈনিক routine, ঘুম ও স্বাস্থ্য", body: "ক্লান্ত মস্তিষ্ক ভুল করে। ঘুম, ব্যায়াম, খাওয়া ঠিক রাখা trading-এর অংশ।", exercise: "সপ্তাহের একটা সময়সূচি বানাও (পড়া, practice, বিশ্রাম)।", is_review: false },
  { day_no: 56, week_no: 8, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: লিখিত Trading Plan, Journal template ও Pre-trade checklist তৈরি।", is_review: true },

  // Week 9 (SMC)
  { day_no: 57, week_no: 9, title: "SMC-র ভূমিকা ও সৎ কথা", body: "SMC একটা framework, প্রমাণিত সত্য নয়, অনেক জিনিস subjective। তাই প্রতিটা concept নিজে backtest করে যাচাই করবে।", exercise: "লিখো: এই framework-এর ২টা শক্তি ও ২টা দুর্বলতা কী হতে পারে?", is_review: false },
  { day_no: 58, week_no: 9, title: "Buy-side ও Sell-side liquidity", body: "Buy-side: আগের high-এর উপরে। Sell-side: আগের low-এর নিচে। Equal highs/lows, PDH/PDL, PWH/PWL।", exercise: "৫টা chart-এ buy-side ও sell-side liquidity চিহ্নিত করো।", is_review: false },
  { day_no: 59, week_no: 9, title: "Liquidity sweep বনাম Breakout", body: "Sweep: wick দিয়ে বেরিয়ে আবার ভেতরে ফিরে আসে। Breakout: body দিয়ে close করে টিকে থাকে।", exercise: "১০টা sweep ও ১০টা breakout খুঁজে ফল তুলনা করো।", is_review: false },
  { day_no: 60, week_no: 9, title: "Inducement ও Stop hunt", body: "ছোট একটা ফাঁদ-level, যেখানে আগে ঢুকলে stop hunt হয়। ধৈর্য ধরে সেই sweep-এর পর entry খোঁজাই ধারণা।", exercise: "৫টা inducement উদাহরণ খুঁজে screenshot রাখো।", is_review: false },
  { day_no: 61, week_no: 9, title: "Internal ও External structure", body: "External: বড় swing high/low। Internal: তার ভেতরের ছোট চাল।", exercise: "H4 external ও M15 internal structure একই chart-এ আঁকো।", is_review: false },
  { day_no: 62, week_no: 9, title: "Liquidity map practice", body: "৫টা pair-এর H1 chart-এ প্রতিদিন আগে liquidity map আঁকো।", exercise: "১০টা chart-এ map আঁকো ও পরে ফল মেলাও।", is_review: false },
  { day_no: 63, week_no: 9, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: যেকোনো chart-এ ৫ মিনিটে প্রধান liquidity pool চিহ্নিত করতে পারা।", is_review: true },

  // Week 10
  { day_no: 64, week_no: 10, title: "BOS ও CHoCH (SMC দৃষ্টিতে)", body: "Sweep-এর পর CHoCH আসলে সেটা শক্তিশালী reversal সংকেত। Body close দিয়ে break নিশ্চিত করো।", exercise: "৫টা chart-এ sweep → CHoCH ক্রম খুঁজো।", is_review: false },
  { day_no: 65, week_no: 10, title: "MSS ও Displacement", body: "MSS: দিক বদলের নিশ্চিত ভাঙন। Displacement: বড় body-র শক্তিশালী candle যা imbalance রেখে যায়।", exercise: "৫টা displacement সহ ও ৫টা ছাড়া MSS তুলনা করো।", is_review: false },
  { day_no: 66, week_no: 10, title: "Strong ও Weak high/low", body: "যে low ভেঙে high তৈরি হয়েছে সেটা strong low। যে high-এ BOS হয়নি সেটা weak high।", exercise: "৩টা chart-এ strong/weak high-low লেবেল করো।", is_review: false },
  { day_no: 67, week_no: 10, title: "Premium, Discount ও Equilibrium", body: "৫০%-এর উপরের অর্ধেক premium (sell খোঁজা), নিচের অর্ধেক discount (buy খোঁজা)।", exercise: "৫টা range-এ ৫০% টেনে দাম কোথায় ফিরল দেখো।", is_review: false },
  { day_no: 68, week_no: 10, title: "Dealing range ও OTE", body: "OTE (Optimal Trade Entry): Fib-এর ৬২%–৭৯% এলাকা।", exercise: "৫টা setup-এ OTE এলাকা চিহ্নিত করো।", is_review: false },
  { day_no: 69, week_no: 10, title: "Structure practice", body: "পুরো chart-এ external/internal structure, strong/weak high-low, premium/discount আঁকো।", exercise: "১০টা chart-এ পূর্ণ structure map তৈরি করো।", is_review: false },
  { day_no: 70, week_no: 10, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: একটা chart-এ structure, liquidity ও premium/discount মিলিয়ে দিক-পক্ষপাত (bias) বলতে পারা।", is_review: true },

  // Week 11
  { day_no: 71, week_no: 11, title: "Order Block-এর ধারণা", body: "বড় চালের আগের শেষ উল্টো-রঙা candle (বা candle-গুচ্ছ), যেখানে বড় অর্ডার জমা ছিল বলে ধরা হয়।", exercise: "OB ও সাধারণ demand zone-এর সাদৃশ্য নিজের ভাষায় লিখো।", is_review: false },
  { day_no: 72, week_no: 11, title: "Bullish Order Block", body: "বৈধ শর্ত: ১) displacement, ২) structure break, ৩) liquidity sweep-এর পর, ৪) discount zone-এ থাকা।", exercise: "১০টা bullish OB খুঁজে কতগুলো ৪ শর্ত মেনেছে, লিখো।", is_review: false },
  { day_no: 73, week_no: 11, title: "Bearish Order Block", body: "একই শর্ত, শুধু premium zone-এ। Entry: OB-র উপরের দিক ছুঁলে বা ৫০% এলাকায়, SL OB-র বাইরে।", exercise: "১০টা bearish OB-তে entry/SL/TP বসিয়ে ফল দেখো।", is_review: false },
  { day_no: 74, week_no: 11, title: "Mitigation ও Refined OB", body: "Mitigation: দাম OB-তে ফিরে এসে অর্ডার ‘পূরণ’ করে। Refined OB: ছোট timeframe-এ আরও নিখুঁত zone।", exercise: "৫টা OB-তে mitigation ও refined OB চিহ্নিত করো।", is_review: false },
  { day_no: 75, week_no: 11, title: "Breaker Block", body: "ব্যর্থ OB ভেঙে উল্টো দিকে গেলে সেটা পরে উল্টো দিকের zone হয়ে যায়।", exercise: "৫টা breaker block খুঁজে দাম কীভাবে প্রতিক্রিয়া দেখাল লিখো।", is_review: false },
  { day_no: 76, week_no: 11, title: "বৈধ বনাম অবৈধ OB", body: "অবৈধ: displacement নেই, আগেই mitigate করেছে, বিপরীত premium/discount-এ, বড় timeframe-এর বিপরীত।", exercise: "১৫টা OB-কে বৈধ/অবৈধ চিহ্নিত করে ফলাফল মেলাও।", is_review: false },
  { day_no: 77, week_no: 11, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: ১০টা OB-র মধ্যে বৈধ কোনগুলো ও কেন, লিখিত যুক্তিসহ বলতে পারা।", is_review: true },

  // Week 12
  { day_no: 78, week_no: 12, title: "FVG কী", body: "তিন candle-এর মধ্যে প্রথম candle-এর high ও তৃতীয় candle-এর low-এর মাঝে যে ফাঁক থাকে সেটাই Fair Value Gap (imbalance)।", exercise: "১০টা FVG খুঁজে ফাঁকের সীমা চিহ্নিত করো।", is_review: false },
  { day_no: 79, week_no: 12, title: "Bullish ও Bearish FVG", body: "Entry: FVG-তে ঢোকার সময় ৫০% (consequent encroachment) একটা জনপ্রিয় বিন্দু।", exercise: "৫টা bullish ও ৫টা bearish FVG-তে প্রতিক্রিয়া দেখো।", is_review: false },
  { day_no: 80, week_no: 12, title: "Inverse FVG (IFVG)", body: "FVG যদি body দিয়ে ভেঙে যায়, তখন সেটা উল্টো দিকের zone-এ পরিণত হয়।", exercise: "৫টা IFVG খুঁজে পরের চাল দেখো।", is_review: false },
  { day_no: 81, week_no: 12, title: "BISI, SIBI ও Volume Imbalance", body: "BISI = bullish FVG; SIBI = bearish FVG। Volume imbalance = body-র মাঝে ফাঁক কিন্তু wick ওভারল্যাপ করে।", exercise: "প্রতিটা শব্দ নিজের chart-এ একবার করে দেখাও।", is_review: false },
  { day_no: 82, week_no: 12, title: "Balanced Price Range (BPR)", body: "একটা bullish ও একটা bearish FVG একই এলাকায় ওভারল্যাপ করলে সেটাই BPR।", exercise: "৩টা BPR খুঁজে প্রতিক্রিয়া দেখো।", is_review: false },
  { day_no: 83, week_no: 12, title: "OB + FVG confluence", body: "Liquidity sweep → MSS + displacement → OB বা FVG-তে ফেরা (discount/premium-এ)।", exercise: "৫টা পূর্ণ confluence setup খুঁজে ফল লিখো।", is_review: false },
  { day_no: 84, week_no: 12, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: একটা chart-এ sweep → MSS → FVG/OB ক্রম চিনিয়ে ব্যাখ্যা করতে পারা।", is_review: true },

  // Week 13
  { day_no: 85, week_no: 13, title: "Daily Bias ও Draw on Liquidity", body: "১) Weekly/Daily structure, ২) কাছের PDH/PDL বা বড় FVG/OB, ৩) আগের দিনের candle কী বলছে।", exercise: "৫ দিন প্রতিদিন সকালে bias লিখে সন্ধ্যায় মিলাও।", is_review: false },
  { day_no: 86, week_no: 13, title: "Weekly profile ও bias", body: "সোম-মঙ্গল প্রান্ত তৈরি, বুধ-বৃহস্পতি চাল, শুক্রবার সংশোধন — প্রবণতা মাত্র, নিয়ম নয়।", exercise: "গত ৮ সপ্তাহের চার্ট দেখে এই ধারণা কতটা মিলল, লিখো।", is_review: false },
  { day_no: 87, week_no: 13, title: "AMD / Power of 3", body: "Accumulation (জমা), Manipulation (ভুয়া চাল/sweep), Distribution (আসল চাল বিপরীত দিকে)।", exercise: "৫টা দিনে AMD ক্রম খুঁজে চিহ্নিত করো।", is_review: false },
  { day_no: 88, week_no: 13, title: "Asian range, Judas Swing, London Killzone", body: "London Killzone: আনুমানিক ২–৫ AM New York সময় (DST অনুযায়ী যাচাই করো)।", exercise: "১০ দিনের Asian range ও London-এর প্রতিক্রিয়া ছক করো।", is_review: false },
  { day_no: 89, week_no: 13, title: "NY Killzone ও Silver Bullet", body: "NY Killzone: আনুমানিক ৭–১০ AM NY সময়। Silver Bullet: ১০–১১ AM NY সময়ে FVG-ভিত্তিক সংক্ষিপ্ত setup।", exercise: "Time-window-এ ১০টা setup খুঁজে ফল দেখো।", is_review: false },
  { day_no: 90, week_no: 13, title: "SMT Divergence", body: "Correlated pair-এ একটা নতুন high/low করল, অন্যটা করল না, সেটাই SMT।", exercise: "৫টা SMT উদাহরণ খুঁজে ফল মেলাও।", is_review: false },
  { day_no: 91, week_no: 13, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: একটা দিনের Bias → Liquidity → Setup-এর গল্প নিজের ভাষায় লিখতে পারা।", is_review: true },

  // Week 14
  { day_no: 92, week_no: 14, title: "পূর্ণ setup-এর ধাপ", body: "Bias → HTF POI → Liquidity sweep → MSS/CHoCH + displacement → FVG/OB-তে entry → SL → TP।", exercise: "এই ক্রম নিজের ভাষায় ১ পাতায় লিখো।", is_review: false },
  { day_no: 93, week_no: 14, title: "Entry Model 1: Sweep → MSS → FVG", body: "H1/M15-এ liquidity sweep, M5-এ MSS ও displacement, FVG-তে limit entry। SL sweep-এর বাইরে।", exercise: "Replay-তে ১০টা trade নাও।", is_review: false },
  { day_no: 94, week_no: 14, title: "Entry Model 2: OB Retest", body: "HTF-এর বৈধ OB-তে দাম ফিরলে ছোট timeframe-এ CHoCH অপেক্ষা করো, তারপর entry।", exercise: "Replay-তে ১০টা trade নাও।", is_review: false },
  { day_no: 95, week_no: 14, title: "SL ও TP বসানো (SMC)", body: "SL: sweep extreme/OB-র বাইরে + buffer। TP: আগের high/low, equal highs/lows, বড় FVG (RR ≥ 1:2)।", exercise: "পুরোনো ১০টা setup-এ SL/TP নিয়মমতো বসিয়ে RR মাপো।", is_review: false },
  { day_no: 96, week_no: 14, title: "A+ বনাম B setup ও No-trade শর্ত", body: "শুরুতে শুধু A+ নাও। No-trade: বড় news, শুক্রবার বিকেলের পরে, ক্লান্তি, দৈনিক loss limit ছোঁয়া।", exercise: "নিজের A+ ও No-trade শর্তের তালিকা লিখো।", is_review: false },
  { day_no: 97, week_no: 14, title: "Setup practice", body: "আজ Replay-তে ১৫টা trade নাও। প্রতিটা journal-এ লিখে R-এ ফল রাখো।", exercise: "১৫ trade-এর পূর্ণ journal।", is_review: false },
  { day_no: 98, week_no: 14, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: একটা সম্পূর্ণ entry model লিখিত নিয়ম আকারে তৈরি।", is_review: true },

  // Week 15 (Advanced)
  { day_no: 99, week_no: 15, title: "Central bank ও মুদ্রানীতি", body: "Fed (USD), ECB (EUR), BoE (GBP), BoJ (JPY), RBA (AUD)। Hawkish = শক্তিশালী, Dovish = দুর্বল।", exercise: "৫টা প্রধান central bank-এর বর্তমান অবস্থান খুঁজে লিখো।", is_review: false },
  { day_no: 100, week_no: 15, title: "সুদের হার ও মুদ্রাস্ফীতি (CPI)", body: "দাম নড়ে প্রত্যাশা (forecast) ও আসল ফলের ব্যবধানে।", exercise: "গত ৩টা CPI release-এ forecast বনাম actual ও দামের প্রতিক্রিয়া লিখো।", is_review: false },
  { day_no: 101, week_no: 15, title: "NFP, GDP, PMI, Retail Sales", body: "NFP (মাসের প্রথম শুক্রবার) সবচেয়ে বেশি নাড়া দেওয়া news।", exercise: "গত NFP-র দিনে ৫ মিনিট ও ১ ঘণ্টা chart-এ দেখো কী ঘটেছিল।", is_review: false },
  { day_no: 102, week_no: 15, title: "Economic calendar ও news নিয়ম", body: "Red folder (high impact) news-এর ১৫–৩০ মিনিট আগে ও পরে নতুন trade নয়।", exercise: "এই সপ্তাহের সব red folder news তালিকা করো।", is_review: false },
  { day_no: 103, week_no: 15, title: "FOMC, Rate decision ও Speech", body: "সুদ ঘোষণা ও press conference-এ বাজার দুইবার নড়ে। বক্তব্যের সুর (tone) সংখ্যার চেয়ে গুরুত্বপূর্ণ।", exercise: "আগের একটা FOMC দিনের chart replay করে দেখো।", is_review: false },
  { day_no: 104, week_no: 15, title: "Weekly Fundamental Outlook লেখা", body: "প্রতি রবিবার ১ পাতার outlook: প্রধান events, শক্তিশালী/দুর্বল মুদ্রা, কোন pair-এ নজর।", exercise: "এই সপ্তাহের জন্য নিজের প্রথম Weekly Outlook লিখো।", is_review: false },
  { day_no: 105, week_no: 15, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Technical ও fundamental মিলিয়ে একটা Weekly Outlook লেখা।", is_review: true },

  // Week 16
  { day_no: 106, week_no: 16, title: "DXY ও Correlation", body: "DXY উঠলে EURUSD সাধারণত নামে। EURUSD ও GBPUSD একসাথে trade করা মানে ঝুঁকি দ্বিগুণ।", exercise: "৫টা pair-এর correlation matrix দেখে লিখো।", is_review: false },
  { day_no: 107, week_no: 16, title: "US Yield, Gold, Oil ও Risk-on/Risk-off", body: "US bond yield বাড়লে USD সাধারণত শক্তিশালী। Risk-on: AUD, NZD। Risk-off: JPY, CHF, USD, gold।", exercise: "TradingView-তে US10Y, DXY, XAUUSD একসাথে দেখো।", is_review: false },
  { day_no: 108, week_no: 16, title: "COT Report", body: "CFTC প্রতি সপ্তাহে বড় প্লেয়ারদের futures positioning প্রকাশ করে। এটা ধীরগতির বড় ছবির সূচক।", exercise: "একটা currency-র COT chart দেখে net position লিখে।", is_review: false },
  { day_no: 109, week_no: 16, title: "Volume Profile-এর ভূমিকা", body: "Spot forex-এ শুধু tick volume আছে; futures-এ (6E, 6B) ভালো কাজ করে।", exercise: "TradingView-তে Volume Profile (Fixed Range) চালিয়ে দেখো।", is_review: false },
  { day_no: 110, week_no: 16, title: "POC, VAH, VAL, HVN, LVN", body: "POC: সবচেয়ে বেশি volume-এর দাম। Value Area: ~৭০% volume। HVN/LVN।", exercise: "একটা futures chart-এ POC, VAH, VAL চিহ্নিত করো।", is_review: false },
  { day_no: 111, week_no: 16, title: "Order flow-এর ধারণা", body: "Delta ও footprint chart। শুরুতে শুধু ধারণা রাখো।", exercise: "Footprint chart-এর একটা video দেখে ৫ লাইনে সারাংশ লিখো।", is_review: false },
  { day_no: 112, week_no: 16, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Technical + fundamental + intermarket মিলিয়ে সম্পূর্ণ Weekly Outlook।", is_review: true },

  // Week 17 (Strategy & Backtest)
  { day_no: 113, week_no: 17, title: "Strategy বাছাই", body: "একটাই সহজ strategy বাছো (যেমন Price action + SNR + pullback, অথবা Sweep → MSS → FVG)।", exercise: "বাছাই করা strategy-র নাম ও কেন বাছলে, লিখো।", is_review: false },
  { day_no: 114, week_no: 17, title: "Strategy-র নিয়মপত্র লেখা", body: "pair, timeframe, session, bias, setup, entry, SL, TP, ঝুঁকি, no-trade শর্ত। অস্পষ্ট শব্দ (‘মনে হলে’) থাকবে না।", exercise: "১–২ পাতার Strategy Rule Document তৈরি করো।", is_review: false },
  { day_no: 115, week_no: 17, title: "Backtest sheet তৈরি", body: "তারিখ, pair, দিক, entry, SL, TP, ফল (R), setup মান (A+/B), নোট।", exercise: "Backtest sheet বানাও ও ১০টা trade নাও।", is_review: false },
  { day_no: 116, week_no: 17, title: "Backtest: ০–৩০ trade", body: "প্রতিটা সৎভাবে লিখো, খারাপ trade-ও।", exercise: "৩০টা trade সম্পূর্ণ করো।", is_review: false },
  { day_no: 117, week_no: 17, title: "Backtest: ৩০–৬০ trade", body: "এখনই win rate ও গড় R দেখো, কিন্তু নিয়ম বদলিও না।", exercise: "৬০টা trade সম্পূর্ণ করো।", is_review: false },
  { day_no: 118, week_no: 17, title: "Backtest: ১০০+ trade", body: "অন্তত ১০০টা trade সম্পূর্ণ করো, বিভিন্ন বাজার-অবস্থায় (trend, range)।", exercise: "১০০+ trade সম্পূর্ণ করে sheet সংরক্ষণ করো।", is_review: false },
  { day_no: 119, week_no: 17, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: ১০০+ trade-এর পূর্ণ backtest sheet তৈরি।", is_review: true },

  // Week 18
  { day_no: 120, week_no: 18, title: "মূল পরিমাপ: Win rate, গড় R, Expectancy", body: "Expectancy positive ও যথেষ্ট বড় হলে আশাব্যঞ্জক। Negative হলে ঘাবড়ানোর কিছু নেই, এটাই backtest-এর কাজ।", exercise: "তোমার ১০০ trade-এর সব পরিমাপ বের করো।", is_review: false },
  { day_no: 121, week_no: 18, title: "Max drawdown ও Equity curve", body: "Equity curve ও সবচেয়ে বড় পতন ও টানা হার (losing streak)। বাস্তবে এর চেয়েও খারাপ হতে পারে।", exercise: "Equity curve ও সবচেয়ে বড় losing streak বের করো।", is_review: false },
  { day_no: 122, week_no: 18, title: "Leak খোঁজা", body: "Session, pair, setup মান, সপ্তাহের দিন অনুযায়ী ফল ভাগ করো।", exercise: "ফল ৩টা আলাদা দিক থেকে ভাগ করে তুলনা করো।", is_review: false },
  { day_no: 123, week_no: 18, title: "একবারে একটাই নিয়ম পরিবর্তন", body: "Leak পেলে একটা নিয়ম বদলাও, তারপর আবার test করো। একসাথে অনেক পরিবর্তনে overfitting হয়।", exercise: "১টা পরিবর্তন বেছে কারণসহ লিখো ও আবার test করো।", is_review: false },
  { day_no: 124, week_no: 18, title: "Out-of-sample test", body: "পরিবর্তিত strategy অন্য সময়কাল বা অন্য pair-এ test করো।", exercise: "অন্য pair/সময়ে ৫০ trade নিয়ে ফল মেলাও।", is_review: false },
  { day_no: 125, week_no: 18, title: "Plan v1.0 চূড়ান্ত করা", body: "Strategy Rule Document ও Trading Plan চূড়ান্ত করো (v1.0)। এখন থেকে নিয়ম বদলাতে হলে প্রমাণ লাগবে।", exercise: "চূড়ান্ত Plan v1.0 তৈরি করে সংরক্ষণ করো।", is_review: false },
  { day_no: 126, week_no: 18, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: Strategy-র expectancy positive কি না, সংখ্যা দিয়ে বলতে পারা।", is_review: true },

  // Week 19 (Forward Test)
  { day_no: 127, week_no: 19, title: "Demo account-এর নিয়ম", body: "ভবিষ্যতে লাইভে নামানোর সমান টাকা রাখো, ঠিক ১% ঝুঁকি, ঠিক plan-এর নিয়ম।", exercise: "Demo account চালু করে নিয়মগুলো ছাপিয়ে রাখো।", is_review: false },
  { day_no: 128, week_no: 19, title: "Routine দিন ১: সপ্তাহের শুরু", body: "Weekly Outlook, Daily Bias, Liquidity map ও সময়-window ঠিক করো। Setup না এলে trade নয়।", exercise: "Outlook লিখে ১টা সম্ভাব্য setup-এর অপেক্ষায় থাকো।", is_review: false },
  { day_no: 129, week_no: 19, title: "Routine দিন ২: শুধু A+", body: "আজ কেবল A+ setup নাও। কম trade, কিন্তু মানে বেশি।", exercise: "দিনের শেষে journal সম্পূর্ণ করো।", is_review: false },
  { day_no: 130, week_no: 19, title: "Routine দিন ৩: News-এর দিন", body: "Economic calendar আগে দেখো। High-impact news-এর আগে-পরে trade নয়।", exercise: "News-এর সময় চার্টে কী ঘটল, লিখে রাখো।", is_review: false },
  { day_no: 131, week_no: 19, title: "Routine দিন ৪: মধ্য-সপ্তাহের review", body: "এ পর্যন্ত কটা trade, কটায় নিয়ম মেনেছ? কোথায় ভুল?", exercise: "নিয়ম-ভাঙার তালিকা বানিয়ে তার কারণ লিখো।", is_review: false },
  { day_no: 132, week_no: 19, title: "Routine দিন ৫: শুক্রবার ও সপ্তাহ-শেষ", body: "শুক্রবার বিকেলের পর নতুন trade এড়ানো ভালো। সপ্তাহের পরিসংখ্যান তোলো।", exercise: "সাপ্তাহিক পরিসংখ্যান sheet-এ তোলো।", is_review: false },
  { day_no: 133, week_no: 19, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "এই সপ্তাহে যা শিখেছ, না দেখে ১০ লাইনে নিজের ভাষায় লেখো।", exercise: "Checkpoint: প্রথম real-time সপ্তাহের journal ও নিয়ম মানার হার (লক্ষ্য ৯০%+)।", is_review: true },

  // Week 20
  { day_no: 134, week_no: 20, title: "Routine দিন ৬: নিয়মে অবিচল", body: "যে দিনে setup নেই, সেটা ‘শূন্য trade’-এর সফল দিন।", exercise: "আজকের journal-এ মানসিক অবস্থার ঘরটা বিশেষ নজরে পূরণ করো।", is_review: false },
  { day_no: 135, week_no: 20, title: "Routine দিন ৭: দ্বিতীয় সপ্তাহের শুরু", body: "আগের সপ্তাহের ভুলগুলো থেকে একটা উন্নতির লক্ষ্য বেছে নাও।", exercise: "সপ্তাহের একটা ব্যক্তিগত লক্ষ্য লিখে রাখো।", is_review: false },
  { day_no: 136, week_no: 20, title: "Routine দিন ৮: গভীর analysis", body: "কোন setup, কোন সময়ে, কোন pair-এ সবচেয়ে ভালো? কোন ভুল বারবার?", exercise: "ফলাফল ৩টা ভাগে ভাগ করে লিখো।", is_review: false },
  { day_no: 137, week_no: 20, title: "Routine দিন ৯: মানসিক পরীক্ষা", body: "টানা ৩টা হারলে তুমি কী করবে? বিরতি, লিখে বিশ্লেষণ, ঝুঁকি না বাড়ানো।", exercise: "‘টানা ৩ হারের’ লিখিত plan বানাও।", is_review: false },
  { day_no: 138, week_no: 20, title: "পূর্ণ মূল্যায়ন: Forward test", body: "পুরো forward test-এর সংখ্যা backtest-এর সাথে তুলনা করো।", exercise: "সব সংখ্যা একটা summary sheet-এ তোলো।", is_review: false },
  { day_no: 139, week_no: 20, title: "Go-live checklist ও পরবর্তী পথ", body: "১) ২–৩ মাস টানা ডেমোতে positive ফল, ২) আইনি যাচাই, ৩) যে টাকা হারালেও সমস্যা নেই, ৪) প্রথমে খুব ছোট lot।", exercise: "Go-live checklist নিজের ভাষায় লিখে ঘরে রাখো।", is_review: false },
  { day_no: 140, week_no: 20, title: "সাপ্তাহিক Review ও বিশ্রাম", body: "২০ সপ্তাহ পূর্ণ! নিজের Strategy, Plan, Journal ও ১০০+ backtest + forward ডেটা নিয়ে তুমি এখন নতুনদের থেকে বহুদূর এগিয়ে।", exercise: "Checkpoint: পূর্ণ মূল্যায়ন সম্পন্ন করে পরবর্তী ৩ মাসের লক্ষ্য ঠিক করো।", is_review: true },
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outJson = JSON.stringify({ weeks, days }, null, 2);
fs.writeFileSync(path.join(__dirname, "roadmap.json"), outJson);
fs.writeFileSync(
  path.resolve(__dirname, "../../../apps/web/src/data/roadmap.json"),
  outJson,
);
console.log(`Updated real PDF roadmap: ${weeks.length} weeks, ${days.length} days.`);
