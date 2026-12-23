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

async function callGroq(apiKey: string, recent: ChatMessageInput[]) {
  const hasImage = recent.some(
    (m) =>
      typeof m.imageDataUrl === "string" &&
      m.imageDataUrl.startsWith("data:image/"),
  );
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
            { type: "image_url", image_url: { url: m.imageDataUrl } },
          ],
        };
      }
      return { role: m.role, content: safeText };
    }),
  ];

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
    return {
      ok: false as const,
      status: 502,
      error: `Groq AI সাড়া দেয়নি (${res.status})। ${errText.slice(0, 140)}`,
    };
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    return {
      ok: false as const,
      status: 502,
      error: "Groq AI থেকে খালি উত্তর এসেছে, আবার চেষ্টা করো।",
    };
  }
  return {
    ok: true as const,
    reply,
    model: hasImage ? "Llama 4 Scout Vision (Groq)" : "Llama 3.3 70B (Groq)",
  };
}

async function callGemini(apiKey: string, recent: ChatMessageInput[]) {
  const contents = recent.map((m) => {
    const parts: Array<
      | { text: string }
      | { inline_data: { mime_type: string; data: string } }
    > = [];
    const safeText = (m.content ?? "").slice(0, 6000);
    if (safeText) {
      parts.push({ text: safeText });
    }
    if (
      m.role === "user" &&
      m.imageDataUrl &&
      m.imageDataUrl.startsWith("data:image/")
    ) {
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(
        m.imageDataUrl,
      );
      if (match && match[1] && match[2]) {
        parts.push({
          inline_data: {
            mime_type: match[1],
            data: match[2],
          },
        });
      }
      if (!safeText) {
        parts.push({
          text: "এই স্ক্রিনশটটি ভালো করে দেখে সহজ বাংলায় বিস্তারিত ব্যাখ্যা দাও।",
        });
      }
    }
    return {
      role: m.role === "assistant" ? "model" : "user",
      parts,
    };
  });

  const modelId = "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 1400,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return {
      ok: false as const,
      status: 502,
      error: `Gemini AI সাড়া দেয়নি (${res.status})। ${errText.slice(0, 140)}`,
    };
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const reply = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!reply) {
    return {
      ok: false as const,
      status: 502,
      error: "Gemini AI থেকে খালি উত্তর এসেছে, আবার চেষ্টা করো।",
    };
  }

  return {
    ok: true as const,
    reply,
    model: "Gemini 2.0 Flash Vision",
  };
}

export async function POST(req: Request) {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const geminiKey =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim() ||
    process.env.Gemini_API_KEY?.trim();

  if (!groqKey && !geminiKey) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "সার্ভারে GROQ_API_KEY বা GEMINI_API_KEY কোনোটিই পাওয়া যায়নি। Vercel → Environment Variables-এ যেকোনো একটি যোগ করে Redeploy করো।",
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

  const recent = rawMessages.slice(-10);

  try {
    const result = groqKey
      ? await callGroq(groqKey, recent)
      : await callGemini(geminiKey!, recent);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status },
      );
    }

    return NextResponse.json({
      ok: true,
      reply: result.reply,
      model: result.model,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "নেটওয়ার্ক সমস্যা হয়েছে, একটু পর আবার চেষ্টা করো।" },
      { status: 502 },
    );
  }
}
