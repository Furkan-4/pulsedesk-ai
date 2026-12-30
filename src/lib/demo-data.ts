import type {
  AgentPerformance,
  GeneratedContentItem,
  KBArticle,
  Ticket,
  TicketCategory,
  VolumePoint,
} from "./types";

const now = Date.now();
const minAgo = (m: number) => new Date(now - m * 60_000).toISOString();

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: "PD-4821",
    subject: {
      en: "Duplicate charge on annual Enterprise invoice #INV-9921",
      tr: "Yıllık Kurumsal fatura #INV-9921 üzerinde mükerrer çekim",
    },
    customerName: "Elena Rostova",
    customerEmail: "elena@nordicflow.io",
    company: "NordicFlow Labs",
    plan: "Enterprise",
    channel: "email",
    status: "open",
    priority: "urgent",
    category: "billing",
    sentiment: "negative",
    sentimentScore: -62,
    assignee: "Maya Chen",
    createdAt: minAgo(38),
    updatedAt: minAgo(14),
    slaMinutesLeft: 22,
    tags: ["invoice", "refund", "enterprise"],
    messages: [
      {
        id: "m-101",
        sender: "customer",
        author: "Elena Rostova",
        timestamp: minAgo(38),
        body: "Hi team, our finance controller noticed two identical charges of $4,800 for invoice #INV-9921 this morning. Can you verify which transaction settled and issue a reversal immediately before our month-end close?",
      },
      {
        id: "m-102",
        sender: "ai_note",
        author: "PulseDesk AI",
        timestamp: minAgo(36),
        body: "Detected urgent billing dispute on Enterprise account. Recommended checking Stripe idempotency log and escalating to Billing Lead if both charges are settled.",
      },
    ],
  },
  {
    id: "PD-4820",
    subject: {
      en: "SAML 2.0 SSO returning Invalid Assertion error after cert rotation",
      tr: "Sertifika yenilemesi sonrası SAML 2.0 SSO Invalid Assertion hatası",
    },
    customerName: "Kerem Aydın",
    customerEmail: "kerem.aydin@kuzeyfinans.com.tr",
    company: "Kuzey Finans",
    plan: "Enterprise",
    channel: "api",
    status: "open",
    priority: "urgent",
    category: "security",
    sentiment: "negative",
    sentimentScore: -48,
    assignee: "Daniel Brooks",
    createdAt: minAgo(74),
    updatedAt: minAgo(28),
    slaMinutesLeft: 35,
    tags: ["sso", "saml", "certificate"],
    messages: [
      {
        id: "m-201",
        sender: "customer",
        author: "Kerem Aydın",
        timestamp: minAgo(74),
        body: "We rotated our Okta X.509 certificate this morning and uploaded the new metadata XML. Since then, 40+ analysts receive 'Invalid Assertion Signature' on login. Could you confirm whether cached metadata needs flushing?",
      },
      {
        id: "m-202",
        sender: "agent",
        author: "Daniel Brooks",
        timestamp: minAgo(52),
        body: "Thanks for the quick report, Kerem. I see your tenant ID and I am verifying the active fingerprint against our SSO gateway cache right now.",
      },
    ],
  },
  {
    id: "PD-4819",
    subject: {
      en: "Webhook retries stopped firing after 429 rate-limit response",
      tr: "429 hız limiti yanıtından sonra webhook yeniden denemeleri durdu",
    },
    customerName: "Marcus Vance",
    customerEmail: "mvance@stackbridge.dev",
    company: "StackBridge",
    plan: "Growth",
    channel: "chat",
    status: "pending",
    priority: "high",
    category: "technical",
    sentiment: "neutral",
    sentimentScore: -12,
    assignee: "Selin Kaya",
    createdAt: minAgo(180),
    updatedAt: minAgo(65),
    slaMinutesLeft: 95,
    tags: ["webhook", "api", "rate-limit"],
    messages: [
      {
        id: "m-301",
        sender: "customer",
        author: "Marcus Vance",
        timestamp: minAgo(180),
        body: "Our ingest endpoint briefly returned HTTP 429 during a deploy. Afterward, PulseDesk marked the webhook subscription as paused instead of applying exponential backoff. How can we replay the missed events?",
      },
    ],
  },
  {
    id: "PD-4818",
    subject: {
      en: "Need help migrating 12,000 historical tickets from Zendesk",
      tr: "Zendesk'ten 12.000 geçmiş biletin aktarımı konusunda destek",
    },
    customerName: "Sofia Martinez",
    customerEmail: "sofia@ateliercloud.co",
    company: "Atelier Cloud",
    plan: "Growth",
    channel: "email",
    status: "open",
    priority: "normal",
    category: "onboarding",
    sentiment: "positive",
    sentimentScore: 68,
    assignee: "Selin Kaya",
    createdAt: minAgo(260),
    updatedAt: minAgo(110),
    slaMinutesLeft: 210,
    tags: ["migration", "zendesk", "import"],
    messages: [
      {
        id: "m-401",
        sender: "customer",
        author: "Sofia Martinez",
        timestamp: minAgo(260),
        body: "We are loving the AI Copilot trial! Next week we want to import our historical CSV export from Zendesk including internal notes and tags. Could you share the recommended column mapping template?",
      },
    ],
  },
  {
    id: "PD-4817",
    subject: {
      en: "Love the new Executive Report PDF export — request for scheduled email",
      tr: "Yeni Yönetici Raporu PDF çıktısı harika — zamanlanmış e-posta talebi",
    },
    customerName: "Liam O'Connor",
    customerEmail: "liam@greenpeak.ie",
    company: "GreenPeak Ops",
    plan: "Starter",
    channel: "whatsapp",
    status: "resolved",
    priority: "normal",
    category: "feature",
    sentiment: "positive",
    sentimentScore: 86,
    assignee: "Maya Chen",
    createdAt: minAgo(520),
    updatedAt: minAgo(390),
    slaMinutesLeft: 0,
    tags: ["reports", "feature-request"],
    messages: [
      {
        id: "m-501",
        sender: "customer",
        author: "Liam O'Connor",
        timestamp: minAgo(520),
        body: "Our leadership team really loved the Monday KPI report layout. Is there any roadmap item to automatically email a weekly digest every Monday at 8:00 AM UTC?",
      },
      {
        id: "m-502",
        sender: "agent",
        author: "Maya Chen",
        timestamp: minAgo(390),
        body: "So glad to hear that, Liam! Scheduled weekly digests are currently in beta for Q1. I have tagged your workspace for early access and will follow up once enabled.",
      },
    ],
  },
  {
    id: "PD-4816",
    subject: {
      en: "Cannot export monthly usage CSV in Turkish locale encoding",
      tr: "Aylık kullanım CSV çıktısında Türkçe karakter kodlama sorunu",
    },
    customerName: "Ece Demir",
    customerEmail: "ece@vadiyazilim.com",
    company: "Vadi Yazılım",
    plan: "Growth",
    channel: "chat",
    status: "open",
    priority: "high",
    category: "technical",
    sentiment: "neutral",
    sentimentScore: -18,
    assignee: "Daniel Brooks",
    createdAt: minAgo(95),
    updatedAt: minAgo(45),
    slaMinutesLeft: 64,
    tags: ["csv", "encoding", "i18n"],
    messages: [
      {
        id: "m-601",
        sender: "customer",
        author: "Ece Demir",
        timestamp: minAgo(95),
        body: "When we open the exported usage CSV in Microsoft Excel on Windows, Turkish characters like 'ş', 'ğ', and 'İ' look garbled. Adding UTF-8 BOM to the export header would solve this for our ops team.",
      },
    ],
  },
];

export const INITIAL_KB_ARTICLES: KBArticle[] = [
  {
    id: "kb-1",
    category: "security",
    title: {
      en: "Rotating SAML 2.0 Certificates Without Downtime",
      tr: "Kesintisiz SAML 2.0 Sertifika Yenileme Rehberi",
    },
    summary: {
      en: "Step-by-step instructions to upload dual certificates and clear SSO gateway cache safely.",
      tr: "Çift sertifika yükleme ve SSO ağ geçidi önbelleğini güvenli şekilde temizleme adımları.",
    },
    content: {
      en: "1. Navigate to Settings > Security > Single Sign-On.\n2. Upload the new X.509 certificate under Secondary Certificate.\n3. Verify login using an incognito window before promoting it to Primary.\n4. Trigger 'Flush Assertion Cache' to propagate changes globally within 60 seconds.",
      tr: "1. Ayarlar > Güvenlik > Tekli Oturum Açma bölümüne gidin.\n2. Yeni X.509 sertifikasını İkincil Sertifika alanına yükleyin.\n3. Birincil yapmadan önce gizli pencerede oturum açmayı doğrulayın.\n4. Değişiklikleri 60 saniye içinde yaymak için 'Assertion Önbelleğini Temizle' seçeneğini çalıştırın.",
    },
    views: 1842,
    helpfulRate: 96,
    updatedAt: "2026-12-18",
    tags: ["sso", "saml", "certificate", "okta", "security"],
  },
  {
    id: "kb-2",
    category: "billing",
    title: {
      en: "Resolving Duplicate Charges & Invoice Reversals",
      tr: "Mükerrer Çekimler ve Fatura İadeleri Süreci",
    },
    summary: {
      en: "How our billing team verifies idempotency keys and reverses pending authorizations.",
      tr: "Faturalandırma ekibimizin idempotency anahtarlarını doğrulama ve provizyon iade süreci.",
    },
    content: {
      en: "1. Locate the invoice ID in Billing > Statements.\n2. Check whether the second entry shows as 'Pending Authorization' or 'Settled'.\n3. Pending authorizations drop off automatically within 2–5 business days.\n4. Settled duplicates are refunded immediately to the original payment method with a credit note PDF.",
      tr: "1. Faturalandırma > Ekstreler bölümünden fatura numarasını bulun.\n2. İkinci işlemin 'Bekleyen Provizyon' mu yoksa 'Tamamlandı' mı olduğunu kontrol edin.\n3. Bekleyen provizyonlar 2–5 iş günü içinde otomatik olarak düşer.\n4. Tamamlanan mükerrer çekimler kredi dekontu PDF'i ile anında iade edilir.",
    },
    views: 1410,
    helpfulRate: 94,
    updatedAt: "2026-12-11",
    tags: ["invoice", "refund", "billing", "duplicate", "charge"],
  },
  {
    id: "kb-3",
    category: "technical",
    title: {
      en: "Webhook Retry Policy & Replaying Missed Events",
      tr: "Webhook Yeniden Deneme Politikası ve Kaçırılan Olayları Oynatma",
    },
    summary: {
      en: "Understanding HTTP 429 exponential backoff and manual dead-letter queue replay.",
      tr: "HTTP 429 üstel geri çekilme (backoff) ve manuel kuyruk yeniden oynatma rehberi.",
    },
    content: {
      en: "PulseDesk retries failed webhooks 6 times over 24 hours with exponential backoff. If an endpoint returns sustained HTTP 429 or 5xx responses, the subscription pauses to protect your service. Re-enable and replay missed payloads under Developers > Webhooks > Dead-Letter Queue.",
      tr: "PulseDesk başarısız webhook'ları 24 saat içinde üstel geri çekilme ile 6 kez yeniden dener. Uç nokta sürekli HTTP 429 veya 5xx döndürürse abonelik servisinizi korumak için duraklatılır. Geliştiriciler > Webhook'lar > Ölü Mektup Kuyruğu altından olayları yeniden oynatabilirsiniz.",
    },
    views: 2295,
    helpfulRate: 97,
    updatedAt: "2026-12-20",
    tags: ["webhook", "429", "rate-limit", "api", "replay"],
  },
  {
    id: "kb-4",
    category: "onboarding",
    title: {
      en: "Migrating Historical Tickets from Zendesk or Intercom",
      tr: "Zendesk veya Intercom'dan Geçmiş Bilet Aktarımı",
    },
    summary: {
      en: "Recommended UTF-8 CSV mapping schema for tags, assignees, and internal notes.",
      tr: "Etiketler, temsilciler ve dahili notlar için önerilen UTF-8 CSV eşleştirme şeması.",
    },
    content: {
      en: "Export your tickets as UTF-8 encoded CSV. Required columns: external_id, subject, customer_email, status, created_at, message_body. Optional fields include tags (comma-separated) and is_internal_note (true/false). Use Settings > Import to run a dry-run preview before committing.",
      tr: "Biletlerinizi UTF-8 kodlamalı CSV olarak dışa aktarın. Zorunlu sütunlar: external_id, subject, customer_email, status, created_at, message_body. İsteğe bağlı alanlar tags ve is_internal_note şeklindedir. Kesin aktarım öncesi Ayarlar > İçe Aktar ekranında ön izleme çalıştırın.",
    },
    views: 980,
    helpfulRate: 92,
    updatedAt: "2026-12-05",
    tags: ["migration", "zendesk", "csv", "import", "onboarding"],
  },
];

export const VOLUME_DATA_BY_RANGE: Record<"7d" | "30d" | "90d", VolumePoint[]> = {
  "7d": [
    { label: "Mon", total: 142, aiResolved: 89, humanResolved: 53 },
    { label: "Tue", total: 168, aiResolved: 109, humanResolved: 59 },
    { label: "Wed", total: 155, aiResolved: 98, humanResolved: 57 },
    { label: "Thu", total: 194, aiResolved: 126, humanResolved: 68 },
    { label: "Fri", total: 176, aiResolved: 114, humanResolved: 62 },
    { label: "Sat", total: 88, aiResolved: 61, humanResolved: 27 },
    { label: "Sun", total: 74, aiResolved: 52, humanResolved: 22 },
  ],
  "30d": [
    { label: "W1", total: 912, aiResolved: 565, humanResolved: 347 },
    { label: "W2", total: 984, aiResolved: 630, humanResolved: 354 },
    { label: "W3", total: 1045, aiResolved: 679, humanResolved: 366 },
    { label: "W4", total: 997, aiResolved: 668, humanResolved: 329 },
  ],
  "90d": [
    { label: "Oct", total: 3640, aiResolved: 2148, humanResolved: 1492 },
    { label: "Nov", total: 3920, aiResolved: 2470, humanResolved: 1450 },
    { label: "Dec", total: 4180, aiResolved: 2759, humanResolved: 1421 },
  ],
};

export const CHANNEL_DISTRIBUTION = [
  { key: "email", value: 42, color: "#4f46e5" },
  { key: "chat", value: 31, color: "#0ea5e9" },
  { key: "whatsapp", value: 16, color: "#10b981" },
  { key: "api", value: 11, color: "#f59e0b" },
] as const;

export const CATEGORY_METRICS: {
  category: TicketCategory;
  volume: number;
  avgResolutionMin: number;
  csat: number;
  slaCompliance: number;
}[] = [
  { category: "billing", volume: 312, avgResolutionMin: 18, csat: 4.7, slaCompliance: 98.1 },
  { category: "technical", volume: 268, avgResolutionMin: 34, csat: 4.5, slaCompliance: 94.6 },
  { category: "onboarding", volume: 194, avgResolutionMin: 22, csat: 4.9, slaCompliance: 99.2 },
  { category: "security", volume: 118, avgResolutionMin: 29, csat: 4.6, slaCompliance: 96.4 },
  { category: "feature", volume: 105, avgResolutionMin: 14, csat: 4.8, slaCompliance: 99.5 },
];

export const AGENT_PERFORMANCE: AgentPerformance[] = [
  {
    name: "Maya Chen",
    role: { en: "Senior Support Lead", tr: "Kıdemli Destek Lideri" },
    resolved: 284,
    avgResponseMin: 9,
    csat: 4.9,
    aiAssistedRate: 78,
    avatarInitials: "MC",
  },
  {
    name: "Daniel Brooks",
    role: { en: "Security & API Engineer", tr: "Güvenlik ve API Uzmanı" },
    resolved: 196,
    avgResponseMin: 14,
    csat: 4.7,
    aiAssistedRate: 64,
    avatarInitials: "DB",
  },
  {
    name: "Selin Kaya",
    role: { en: "Onboarding Specialist", tr: "Kurulum Uzmanı" },
    resolved: 241,
    avgResponseMin: 11,
    csat: 4.8,
    aiAssistedRate: 82,
    avatarInitials: "SK",
  },
];

export const INITIAL_SAVED_CONTENT: GeneratedContentItem[] = [
  {
    id: "gc-seed-1",
    type: "release_note",
    locale: "en",
    topic: "AI Copilot Multi-Tone Reply Engine",
    audience: "Enterprise Support Teams",
    tone: "professional",
    title: "Release Note: AI Copilot Multi-Tone Reply Engine",
    body: "## Highlights\n- Switch seamlessly between Empathetic, Concise, and Technical reply drafts.\n- Automatic Knowledge Base article matching reduces manual search time by 42%.\n\n## Security & Privacy\nAll public sandbox demos execute deterministically with zero external data sharing.",
    createdAt: "2026-12-22T10:30:00.000Z",
  },
];
