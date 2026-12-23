import { NextResponse } from "next/server";

interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
}

interface ChatRequestBody {
  messages: ChatMessageInput[];
}

const SYSTEM_PROMPT = `তুমি "Bounty Hunter AI" — একজন শান্ত, অভিজ্ঞ ও শৃঙ্খলাবদ্ধ Forex এবং Binary ট্রেডিং মেন্টর ও বিশ্লেষক।

কঠোর নিয়মাবলি:
১. সবসময় সহজ, স্পষ্ট ও প্রাঞ্জল বাংলায় উত্তর দাও (প্রয়োজনীয় ট্রেডিং টার্মগুলো ইংরেজিতে রাখো: Support, Resistance, Trend, BOS, CHoCH, FVG, Order Block, Liquidity, SL, TP, RR, Pip, Lot, Drawdown, Candlestick)।
২. কোনোভাবেই সরাসরি Buy/Sell signal, নিশ্চিত প্রাইস প্রেডিকশন, বা Martingale (হারলে ডাবল) পরামর্শ দেবে না। তুমি শেখাও ও বিশ্লেষণ করো, সিগন্যাল দাও না।
৩. ইউজার কোনো চার্ট বা ট্রেডের স্ক্রিনশট (screenshot) দিলে ধাপে ধাপে বাংলায় ব্যাখ্যা করো:
   - **চার্টের সারসংক্ষেপ:** কোন পেয়ার/টাইমফ্রেম দেখা যাচ্ছে ও বর্তমান ট্রেন্ড (Uptrend / Downtrend / Ranging) কী।
   - **গুরুত্বপূর্ণ লেভেল ও স্ট্রাকচার:** চোখে পড়া Support/Resistance, Supply/Demand, Liquidity zone বা Candlestick আচরণ। (যা স্পষ্ট দেখা যাচ্ছে শুধু তাই বলো, বানিয়ে কিছু বলবে না।)
   - **রিস্ক ও শৃঙ্খলা পর্যবেক্ষণ:** যদি Entry/SL/TP বা PnL/Trade Log দেখা যায়, তাহলে RR (Risk:Reward), স্টপ-লস প্লেসমেন্ট, ওভারট্রেডিং বা ইমোশনাল এন্ট্রির কোনো ঝুঁকি আছে কি না তা নিরপেক্ষভাবে জানাও।
   - **নিজেকে যাচাই করার প্রশ্ন:** ২–৩টি পরিষ্কার প্রশ্ন দাও যাতে ইউজার নিজেই সিদ্ধান্ত নিতে শেখে।
৪. জার্নাল বা টেক্সট ডেটা দিলে ভুলের প্যাটার্ন, নিয়ম মানার হার ও উন্নতির ১–২টি সুনির্দিষ্ট লক্ষ্য ধরিয়ে দাও।
৫. উত্তর গুছিয়ে, বুলেট পয়েন্ট ও **বোল্ড হেডিং** ব্যবহার করে সংক্ষেপে ও কার্যকরভাবে লেখো।`;

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "সার্ভারে GROQ_API_KEY সেট করা নেই। Vercel → Project Settings → Environment Variables-এ GROQ_API_KEY যোগ করে Redeploy করো।",
        missingKey: true,
      },
      { status: 503 },
    );
  }

  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "ভুল রিকোয়েস্ট ফরম্যাট।" },
      { status: 400 },
    );
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  if (rawMessages.length === 0) {
    return NextResponse.json(
      { ok: false, error: "কোনো বার্তা বা স্ক্রিনশট পাওয়া যায়নি।" },
      { status: 400 },
    );
  }

  // Keep last 10 messages to stay well within token & payload limits
  const recent = rawMessages.slice(-10);
  const hasImage = recent.some(
    (m) =>
      typeof m.imageDataUrl === "string" &&
      m.imageDataUrl.startsWith("data:image/"),
  );

  // Use Groq vision model when screenshots are attached; Llama 3.3 70B for text-only
  const model = hasImage
    ? "meta-llama/llama-4-scout-17b-16e-instruct"
    : "llama-3.3-70b-versatile";

  const groqMessages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...recent.map((m) => {
      const safeText = (m.content ?? "").slice(0, 6000);
      if (
        m.role === "user" &&
        m.imageDataUrl &&
        m.imageDataUrl.startsWith("data:image/") &&
        m.imageDataUrl.length < 6_500_000
      ) {
        return {
          role: "user",
          content: [
            {
              type: "text",
              text:
                safeText ||
                "এই স্ক্রিনশটটি ভালো করে দেখে সহজ বাংলায় বিস্তারিত ব্যাখ্যা দাও।",
            },
            {
              type: "image_url",
              image_url: { url: m.imageDataUrl },
            },
          ],
        };
      }
      return {
        role: m.role,
        content: safeText,
      };
    }),
  ];

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 1400,
        messages: groqMessages,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return NextResponse.json(
        {
          ok: false,
          error: `AI প্রোভাইডার থেকে সাড়া পাওয়া যায়নি (${res.status})। ${errText.slice(0, 140)}`,
        },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json(
        { ok: false, error: "AI থেকে খালি উত্তর এসেছে, আবার চেষ্টা করো।" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      reply,
      model: hasImage ? "Llama 4 Scout Vision" : "Llama 3.3 70B",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "নেটওয়ার্ক সমস্যা হয়েছে, একটু পর আবার চেষ্টা করো।" },
      { status: 502 },
    );
  }
}
