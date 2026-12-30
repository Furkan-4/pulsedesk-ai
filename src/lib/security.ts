/**
 * Security utilities for safe public demo deployments.
 * No secrets, no external outbound calls, strict input validation and rate limiting.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_STORE_ENTRIES = 2000;
const rateLimitStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  identifier: string,
  limit = 30,
  windowMs = 60_000
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();

  // Opportunistic cleanup to keep memory bounded in long-lived instances
  if (rateLimitStore.size > MAX_STORE_ENTRIES) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) rateLimitStore.delete(key);
    }
  }

  const key = identifier.slice(0, 128);
  const existing = rateLimitStore.get(key);

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSec: Math.ceil(windowMs / 1000) };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  return request.headers.get("x-real-ip")?.trim() || "demo-visitor";
}

export function sanitizePlainText(input: string, maxLength = 4000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export const SECURITY_CONTROLS = [
  {
    id: "sandbox",
    title: { en: "Zero-Risk Sandbox Mode", tr: "Sıfır Riskli Sandbox Modu" },
    description: {
      en: "Public demo runs without external paid API keys or shared database mutations. Visitor actions stay isolated in browser storage.",
      tr: "Canlı demo harici ücretli API anahtarı veya ortak veritabanı değişikliği olmadan çalışır. Ziyaretçi işlemleri tarayıcıda izole kalır.",
    },
  },
  {
    id: "validation",
    title: { en: "Strict Zod Schema Validation", tr: "Katı Zod Şema Doğrulaması" },
    description: {
      en: "Every API route validates request payload types, enum values, and maximum character lengths before processing.",
      tr: "Her API rotası, işleme başlamadan önce istek gövdesi tiplerini, enum değerlerini ve maksimum karakter uzunluklarını doğrular.",
    },
  },
  {
    id: "headers",
    title: { en: "Hardened HTTP Security Headers", tr: "Güçlendirilmiş HTTP Güvenlik Başlıkları" },
    description: {
      en: "Configured with Content-Security-Policy, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy, and Permissions-Policy.",
      tr: "Content-Security-Policy, X-Frame-Options: DENY, X-Content-Type-Options: nosniff, Referrer-Policy ve Permissions-Policy başlıkları aktiftir.",
    },
  },
  {
    id: "ratelimit",
    title: { en: "API Rate Limiting & Abuse Guard", tr: "API Hız Sınırlama ve Kötüye Kullanım Koruması" },
    description: {
      en: "Per-client sliding window limits protect AI simulation endpoints from spam requests and oversized payloads.",
      tr: "İstemci bazlı hız limitleri, AI simülasyon uç noktalarını spam isteklerden ve aşırı büyük yüklerden korur.",
    },
  },
  {
    id: "xss",
    title: { en: "XSS & CSV Formula Injection Protection", tr: "XSS ve CSV Formül Enjeksiyonu Koruması" },
    description: {
      en: "No raw HTML injection (dangerouslySetInnerHTML) is used anywhere, and exported CSV reports neutralize dangerous leading formula characters.",
      tr: "Hiçbir yerde ham HTML enjeksiyonu (dangerouslySetInnerHTML) kullanılmaz; dışa aktarılan CSV raporları zararlı formül karakterlerini etkisizleştirir.",
    },
  },
] as const;
