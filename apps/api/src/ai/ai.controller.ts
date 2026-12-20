import {
  BadRequestException,
  Body,
  Controller,
  Post,
  ServiceUnavailableException,
} from "@nestjs/common";

interface AnalyzeRequest {
  kind: "journal_pattern" | "weekly_report" | "rule_checker";
  content: string;
}

const SYSTEM_PROMPT = `You are a calm, disciplined Forex learning analyst for Bounty Hunter.
Hard rules:
- NEVER give trade signals, buy/sell advice, or price predictions.
- Only analyze mistakes, emotional patterns, rule-following, and vague wording in trading rules.
- Respond in concise Bangla with English trading terms (pip, lot, SL, TP, RR, BOS, FVG).
- Ask reflective questions instead of telling the user what to trade.`;

@Controller("ai")
export class AiController {
  @Post("analyze")
  async analyze(@Body() body: AnalyzeRequest) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        "GROQ_API_KEY is not configured on the server.",
      );
    }
    if (!body?.content?.trim()) {
      throw new BadRequestException("Content is required for analysis.");
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Task: ${body.kind}\n\nData:\n${body.content.slice(0, 6000)}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new ServiceUnavailableException(
        `AI provider request failed (${res.status}).`,
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return {
      ok: true,
      analysis: data.choices?.[0]?.message?.content ?? "",
      disclaimer: "AI analysis only — not trading advice.",
    };
  }
}
