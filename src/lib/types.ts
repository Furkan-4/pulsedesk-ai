export type Locale = "en" | "tr";

export type TicketStatus = "open" | "pending" | "resolved";
export type TicketPriority = "urgent" | "high" | "normal";
export type TicketChannel = "email" | "chat" | "whatsapp" | "api";
export type Sentiment = "positive" | "neutral" | "negative";
export type TicketCategory = "billing" | "technical" | "onboarding" | "security" | "feature";
export type ReplyTone = "empathetic" | "concise" | "technical";

export type ContentTemplateType =
  | "help_article"
  | "release_note"
  | "escalation_email"
  | "executive_summary";

export interface LocalizedText {
  en: string;
  tr: string;
}

export interface TicketMessage {
  id: string;
  sender: "customer" | "agent" | "ai_note";
  author: string;
  timestamp: string;
  body: string;
  locale?: Locale;
}

export interface Ticket {
  id: string;
  subject: LocalizedText;
  customerName: string;
  customerEmail: string;
  company: string;
  plan: "Starter" | "Growth" | "Enterprise";
  channel: TicketChannel;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  sentiment: Sentiment;
  sentimentScore: number; // -100 to 100
  assignee: string;
  createdAt: string;
  updatedAt: string;
  slaMinutesLeft: number;
  tags: string[];
  messages: TicketMessage[];
}

export interface KBArticle {
  id: string;
  category: TicketCategory;
  title: LocalizedText;
  summary: LocalizedText;
  content: LocalizedText;
  views: number;
  helpfulRate: number;
  updatedAt: string;
  tags: string[];
}

export interface AgentPerformance {
  name: string;
  role: LocalizedText;
  resolved: number;
  avgResponseMin: number;
  csat: number;
  aiAssistedRate: number;
  avatarInitials: string;
}

export interface VolumePoint {
  label: string;
  total: number;
  aiResolved: number;
  humanResolved: number;
}

export interface AIAnalysisResult {
  summary: string;
  keyPoints: string[];
  intent: string;
  sentiment: Sentiment;
  sentimentScore: number;
  riskLevel: "low" | "medium" | "high";
  estimatedResolutionMin: number;
  suggestedReplies: Record<ReplyTone, string>;
  matchedArticleIds: string[];
  providerMode: "sandbox-deterministic";
  processedAt: string;
}

export interface GeneratedContentItem {
  id: string;
  type: ContentTemplateType;
  locale: Locale;
  topic: string;
  audience: string;
  tone: "professional" | "friendly" | "executive";
  title: string;
  body: string;
  createdAt: string;
}
