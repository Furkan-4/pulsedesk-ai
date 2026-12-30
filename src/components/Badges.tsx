"use client";

import type {
  Locale,
  Sentiment,
  TicketCategory,
  TicketChannel,
  TicketPriority,
  TicketStatus,
} from "@/lib/types";
import { getTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Mail, MessageSquare, PhoneCall, Webhook } from "lucide-react";

export function StatusBadge({ status, locale }: { status: TicketStatus; locale: Locale }) {
  const t = getTranslations(locale);
  const styles: Record<TicketStatus, string> = {
    open: "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30",
    pending:
      "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
    resolved:
      "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        styles[status]
      )}
    >
      {t.status[status]}
    </span>
  );
}

export function PriorityBadge({ priority, locale }: { priority: TicketPriority; locale: Locale }) {
  const t = getTranslations(locale);
  const styles: Record<TicketPriority, string> = {
    urgent:
      "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
    high: "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:ring-orange-500/30",
    normal:
      "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        styles[priority]
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          priority === "urgent" ? "bg-rose-500" : priority === "high" ? "bg-orange-500" : "bg-slate-400"
        )}
      />
      {t.priority[priority]}
    </span>
  );
}

export function SentimentBadge({ sentiment, locale }: { sentiment: Sentiment; locale: Locale }) {
  const t = getTranslations(locale);
  const styles: Record<Sentiment, string> = {
    positive: "text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/15",
    neutral: "text-slate-600 bg-slate-100 dark:text-slate-300 dark:bg-slate-500/15",
    negative: "text-rose-700 bg-rose-50 dark:text-rose-300 dark:bg-rose-500/15",
  };
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium", styles[sentiment])}>
      {t.sentiment[sentiment]}
    </span>
  );
}

export function CategoryTag({ category, locale }: { category: TicketCategory; locale: Locale }) {
  const t = getTranslations(locale);
  return (
    <span className="inline-flex items-center rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
      {t.category[category]}
    </span>
  );
}

export function ChannelChip({ channel, locale }: { channel: TicketChannel; locale: Locale }) {
  const t = getTranslations(locale);
  const Icon =
    channel === "email"
      ? Mail
      : channel === "chat"
        ? MessageSquare
        : channel === "whatsapp"
          ? PhoneCall
          : Webhook;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
      <Icon className="h-3.5 w-3.5" />
      {t.channel[channel]}
    </span>
  );
}
