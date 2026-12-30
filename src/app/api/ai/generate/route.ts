import { NextResponse } from "next/server";
import { z } from "zod";
import { generateContentDeterministic } from "@/lib/ai-engine";
import { checkRateLimit, getClientIdentifier } from "@/lib/security";

const GenerateRequestSchema = z.object({
  type: z.enum(["help_article", "release_note", "escalation_email", "executive_summary"]),
  topic: z.string().min(3).max(160),
  audience: z.string().max(120).optional().default(""),
  tone: z.enum(["professional", "friendly", "executive"]).default("professional"),
  locale: z.enum(["en", "tr"]),
  bullets: z.array(z.string().max(200)).max(10).optional().default([]),
});

export async function POST(request: Request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`generate:${clientId}`, 20, 60_000);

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

  const parsed = GenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const generated = generateContentDeterministic(parsed.data);

  return NextResponse.json(
    {
      ...generated,
      providerMode: "sandbox-deterministic",
      generatedAt: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    }
  );
}
