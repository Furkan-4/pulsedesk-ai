import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeTicketDeterministic } from "@/lib/ai-engine";
import { checkRateLimit, getClientIdentifier } from "@/lib/security";

const AnalyzeRequestSchema = z.object({
  subject: z.string().min(2).max(200),
  customerName: z.string().min(1).max(120),
  category: z.enum(["billing", "technical", "onboarding", "security", "feature"]),
  priority: z.enum(["urgent", "high", "normal"]),
  locale: z.enum(["en", "tr"]),
  messages: z
    .array(
      z.object({
        sender: z.enum(["customer", "agent", "ai_note"]),
        body: z.string().min(1).max(2500),
      })
    )
    .min(1)
    .max(30),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`analyze:${clientId}`, 25, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded" },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSec),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const result = analyzeTicketDeterministic(parsed.data);

  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
      "X-RateLimit-Remaining": String(rate.remaining),
    },
  });
}
