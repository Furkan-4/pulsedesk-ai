import { INITIAL_KB_ARTICLES } from "./demo-data";
import { sanitizePlainText } from "./security";
import type {
  AIAnalysisResult,
  ContentTemplateType,
  Locale,
  Sentiment,
  TicketCategory,
  TicketPriority,
} from "./types";

/**
 * Safe deterministic AI engine used in public demo mode.
 * Replace or wrap with a real server-side LLM adapter (e.g. Gemini / OpenAI)
 * only on authenticated private deployments.
 */

const NEGATIVE_KEYWORDS = [
  "duplicate",
  "error",
  "invalid",
  "stopped",
  "urgent",
  "immediately",
  "broken",
  "failed",
  "garbled",
  "issue",
  "hata",
  "mükerrer",
  "acil",
  "sorun",
  "durdu",
  "bozuk",
];

const POSITIVE_KEYWORDS = [
  "love",
  "great",
  "awesome",
  "thanks",
  "thank",
  "helpful",
  "loving",
  "harika",
  "teşekkür",
  "mükemmel",
  "memnun",
];

export function analyzeTicketDeterministic(input: {
  subject: string;
  messages: { sender: string; body: string }[];
  category: TicketCategory;
  priority: TicketPriority;
  locale: Locale;
  customerName: string;
}): AIAnalysisResult {
  const combined = sanitizePlainText(
    `${input.subject} ${input.messages.map((m) => m.body).join(" ")}`,
    6000
  ).toLowerCase();

  let score = 0;
  for (const kw of NEGATIVE_KEYWORDS) {
    if (combined.includes(kw)) score -= 18;
  }
  for (const kw of POSITIVE_KEYWORDS) {
    if (combined.includes(kw)) score += 24;
  }
  score = Math.max(-90, Math.min(90, score));

  const sentiment: Sentiment = score <= -15 ? "negative" : score >= 20 ? "positive" : "neutral";
  const riskLevel: "low" | "medium" | "high" =
    input.priority === "urgent" || score <= -45
      ? "high"
      : input.priority === "high" || score <= -15
        ? "medium"
        : "low";

  const etaByPriority: Record<TicketPriority, number> = {
    urgent: 25,
    high: 65,
    normal: 140,
  };

  // Match Knowledge Base articles by tag/category overlap
  const scoredArticles = INITIAL_KB_ARTICLES.map((article) => {
    let matchScore = article.category === input.category ? 3 : 0;
    for (const tag of article.tags) {
      if (combined.includes(tag.toLowerCase())) matchScore += 2;
    }
    return { id: article.id, matchScore };
  })
    .filter((a) => a.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 2)
    .map((a) => a.id);

  const firstName = input.customerName.split(" ")[0] || (input.locale === "tr" ? "Değerli Müşterimiz" : "there");

  const intentMap: Record<TicketCategory, { en: string; tr: string }> = {
    billing: { en: "Invoice Verification & Refund Request", tr: "Fatura Doğrulama ve İade Talebi" },
    security: { en: "SSO / Identity Configuration Incident", tr: "SSO / Kimlik Doğrulama Yapılandırma Sorunu" },
    technical: { en: "API / Platform Troubleshooting", tr: "API / Platform Sorun Giderme" },
    onboarding: { en: "Workspace Setup & Data Migration", tr: "Çalışma Alanı Kurulumu ve Veri Aktarımı" },
    feature: { en: "Product Feedback & Roadmap Request", tr: "Ürün Geri Bildirimi ve Yol Haritası Talebi" },
  };

  const summary =
    input.locale === "tr"
      ? `${input.customerName}, "${sanitizePlainText(input.subject, 120)}" konusuyla ilgili ${intentMap[input.category].tr.toLowerCase()} talebi oluşturdu. Mesaj tonu ${sentiment === "negative" ? "endişeli/acil" : sentiment === "positive" ? "memnun" : "nötr"} görünüyor; öncelik seviyesi "${input.priority}" olarak işaretlendi.`
      : `${input.customerName} submitted a ${intentMap[input.category].en.toLowerCase()} regarding "${sanitizePlainText(input.subject, 120)}". Message tone reads ${sentiment} with "${input.priority}" priority requiring structured follow-up.`;

  const keyPoints =
    input.locale === "tr"
      ? [
          `Kategori: ${intentMap[input.category].tr}`,
          `Risk / Eskalasyon seviyesi: ${riskLevel === "high" ? "Yüksek — öncelikli takip" : riskLevel === "medium" ? "Orta — 1 saat içinde dönüş" : "Düşük — standart SLA"}`,
          scoredArticles.length > 0
            ? `${scoredArticles.length} ilgili Bilgi Bankası makalesi otomatik eşleştirildi.`
            : "Doğrudan uzman yanıtı öneriliyor.",
        ]
      : [
          `Classification: ${intentMap[input.category].en}`,
          `Escalation risk: ${riskLevel.toUpperCase()} — target resolution ~${etaByPriority[input.priority]} min`,
          scoredArticles.length > 0
            ? `${scoredArticles.length} relevant Knowledge Base article(s) auto-matched.`
            : "Manual specialist review recommended.",
        ];

  const suggestedReplies =
    input.locale === "tr"
      ? {
          empathetic: `Merhaba ${firstName}, yaşadığınız aksaklık için gerçekten üzgünüz ve hızlı bildirdiğiniz için teşekkür ederiz. Konuyu hemen öncelikli sıraya aldım ve kayıtlarımızı detaylı olarak inceliyorum. En kısa sürede net çözüm ve durum güncellemesi ile size dönüş yapacağım.`,
          concise: `Merhaba ${firstName}, talebinizi aldık ve incelemeye başladık. Mevcut öncelik seviyesine göre yaklaşık ${etaByPriority[input.priority]} dakika içinde güncel bilgi paylaşacağız.`,
          technical: `Merhaba ${firstName}, ilgili kayıtları ve yapılandırma parametrelerini kontrol ediyorum. İlk doğrulama için zaman damgasını ve varsa hata/istek kimliğini (request ID) paylaşabilirseniz kök neden analizini hemen tamamlayıp çözüm adımlarını iletebilirim.`,
        }
      : {
          empathetic: `Hi ${firstName}, I'm really sorry for the disruption this caused and appreciate you flagging it quickly. I have prioritized this ticket and am reviewing your account logs now. I will follow up shortly with a clear resolution and confirmation.`,
          concise: `Hi ${firstName}, we received your request and are actively investigating. Based on current priority, we will share a concrete update within approximately ${etaByPriority[input.priority]} minutes.`,
          technical: `Hi ${firstName}, I am inspecting the relevant tenant logs and configuration state. If you have an exact UTC timestamp or request ID from the failing call, please share it so I can confirm root cause and provide remediation steps immediately.`,
        };

  return {
    summary,
    keyPoints,
    intent: intentMap[input.category][input.locale],
    sentiment,
    sentimentScore: score,
    riskLevel,
    estimatedResolutionMin: etaByPriority[input.priority],
    suggestedReplies,
    matchedArticleIds: scoredArticles,
    providerMode: "sandbox-deterministic",
    processedAt: new Date().toISOString(),
  };
}

export function generateContentDeterministic(input: {
  type: ContentTemplateType;
  topic: string;
  audience: string;
  tone: "professional" | "friendly" | "executive";
  locale: Locale;
  bullets: string[];
}): { title: string; body: string } {
  const topic = sanitizePlainText(input.topic, 140);
  const audience = sanitizePlainText(input.audience, 100) || (input.locale === "tr" ? "Destek Ekipleri" : "Support Teams");
  const cleanBullets = input.bullets
    .map((b) => sanitizePlainText(b.replace(/^[-*•]\s*/, ""), 180))
    .filter(Boolean)
    .slice(0, 8);

  const defaultBullets =
    input.locale === "tr"
      ? [
          "Ön koşulları ve yetki ayarlarını doğrulayın",
          "Değişikliği önce test ortamında onaylayın",
          "İzleme ve geri alma planını ekiple paylaşın",
        ]
      : [
          "Verify prerequisites and role-based permissions",
          "Validate the workflow in a staging environment first",
          "Document rollback steps and monitoring checks",
        ];

  const items = cleanBullets.length > 0 ? cleanBullets : defaultBullets;
  const formattedBullets = items.map((line) => `- ${line}`).join("\n");

  const opener =
    input.locale === "tr"
      ? input.tone === "friendly"
        ? `Merhaba ${audience}! İşinizi kolaylaştırmak için hazırladığımız güncel rehber:`
        : input.tone === "executive"
          ? `Bu özet, ${audience} için kritik operasyonel etkiyi ve öncelikli adımları içerir.`
          : `Bu doküman, ${audience} için standart uygulama adımlarını ve en iyi pratikleri sunar.`
      : input.tone === "friendly"
        ? `Hi ${audience}! Here is a clear, practical guide to get you up and running quickly:`
        : input.tone === "executive"
          ? `This brief outlines key operational impact, metrics, and recommended actions for ${audience}.`
          : `This guide provides standardized procedures and best practices tailored for ${audience}.`;

  if (input.locale === "tr") {
    switch (input.type) {
      case "help_article":
        return {
          title: `Yardım Merkezi: ${topic}`,
          body: `${opener}\n\n## Genel Bakış\n${topic} yapılandırması, müşteri destek süreçlerinde hız ve güvenlik sağlar.\n\n## Adım Adım Uygulama\n${formattedBullets}\n\n## Sorun Giderme ve Destek\nDeğişiklikler 60 saniye içinde aktif olur. Beklenmeyen bir durum görürseniz PulseDesk AI Gelen Kutusu üzerinden request ID ile kayıt oluşturabilirsiniz.`,
        };
      case "release_note":
        return {
          title: `Sürüm Notu: ${topic}`,
          body: `${opener}\n\n## Yenilikler\n${formattedBullets}\n\n## Güvenlik ve Uyumluluk\nTüm uç noktalar Zod şema doğrulaması ve hız sınırlama politikalarıyla korunmaktadır.\n\n## Etki\n${audience} için manuel işlem yükünde belirgin azalma ve daha hızlı yanıt süreleri hedeflenmektedir.`,
        };
      case "escalation_email":
        return {
          title: `Eskalasyon Bildirimi: ${topic}`,
          body: `Konu: [Öncelikli] ${topic}\n\nMerhaba,\n\n${opener}\n\n### Öne Çıkan Bulgular\n${formattedBullets}\n\n### Sonraki Adım\nTeknik ekip kök neden doğrulamasını sürdürüyor. Bir sonraki durum güncellemesi 30 dakika içinde paylaşılacaktır.\n\nSaygılarımızla,\nPulseDesk AI Destek Ekibi`,
        };
      case "executive_summary":
        return {
          title: `Yönetici Özeti: ${topic}`,
          body: `${opener}\n\n## Temel Metrikler ve Kazanımlar\n- Hedeflenen AI otomasyon katkısı: %64 ilk seviye çözüm\n- Medyan yanıt süresi iyileşmesi: -38%\n- SLA uyum hedefi: %98+\n\n## Stratejik Öneriler\n${formattedBullets}\n\n## Sonuç\nPlanlanan iyileştirmeler ${audience} için ölçülebilir verimlilik ve daha yüksek müşteri memnuniyeti (CSAT) sağlayacaktır.`,
        };
    }
  }

  switch (input.type) {
    case "help_article":
      return {
        title: `Help Center: ${topic}`,
        body: `${opener}\n\n## Overview\nConfiguring ${topic} improves response consistency, operational visibility, and account security.\n\n## Step-by-Step Instructions\n${formattedBullets}\n\n## Troubleshooting\nChanges propagate within 60 seconds. If an unexpected error persists, open a priority ticket in PulseDesk AI with your request ID and UTC timestamp.`,
      };
    case "release_note":
      return {
        title: `Release Note: ${topic}`,
        body: `${opener}\n\n## What's New\n${formattedBullets}\n\n## Security & Reliability\nAll public endpoints enforce strict Zod schema validation, security headers, and per-client rate limiting.\n\n## Impact\nDesigned to streamline workflows and reduce manual overhead for ${audience}.`,
      };
    case "escalation_email":
      return {
        title: `Escalation Update: ${topic}`,
        body: `Subject: [Priority Update] ${topic}\n\nHi Team,\n\n${opener}\n\n### Key Findings\n${formattedBullets}\n\n### Next Steps\nOur engineering lead is actively tracking resolution. You will receive the next status update within 30 minutes.\n\nBest regards,\nPulseDesk AI Support Operations`,
      };
    case "executive_summary":
      return {
        title: `Executive Summary: ${topic}`,
        body: `${opener}\n\n## Key Metrics & Outcomes\n- Tier-1 AI deflection impact: 64% automated resolution\n- Median first-response improvement: -38%\n- Target SLA compliance: 98%+\n\n## Recommended Actions\n${formattedBullets}\n\n## Conclusion\nExecuting these priorities delivers measurable efficiency and sustained CSAT gains for ${audience}.`,
      };
  }
}
