import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY environment variable");
  return new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });
}

export async function POST(req: NextRequest) {
  try {
    const { companyName, quarter, revenue, growth, churn, wins, challenges, nextQuarterGoals } = await req.json();

    const prompt = `You are an expert business operations analyst. Generate a polished Quarterly Business Review presentation for ${companyName} for ${quarter}.

**Key Metrics:**
- Revenue: ${revenue}
- Growth: ${growth}
- Churn: ${churn}

**Key Wins:** ${wins}
**Challenges:** ${challenges}
**Next Quarter Goals:** ${nextQuarterGoals}

Generate a QBR with these sections:

1. **Executive Summary** — 3-4 sentence overview of the quarter: headline numbers, key wins, and one-sentence outlook
2. **Metrics Dashboard** — Present revenue, growth, and churn with context (vs. prior quarter, vs. target)
3. **Goal Progress** — How did the team perform against stated goals? Use a simple table format
4. **Wins & Highlights** — Top 3-5 wins from the quarter with brief impact analysis
5. **Challenges & Root Cause Analysis** — Top challenges with honest root cause assessment
6. **Lessons Learned** — 3 key takeaways from the quarter
7. **Next Quarter Plan** — Specific, measurable goals for next quarter with owners and deadlines

Format as a professional leadership presentation. Include suggested slide titles.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert business operations and strategy analyst." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content || "No content generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
