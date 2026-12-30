"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  BookOpen,
  Loader2,
  Plus,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { getTranslations } from "@/lib/i18n";
import type {
  AIAnalysisResult,
  KBArticle,
  Locale,
  ReplyTone,
  Ticket,
  TicketCategory,
  TicketChannel,
  TicketPriority,
  TicketStatus,
} from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import {
  CategoryTag,
  ChannelChip,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from "./Badges";

interface InboxViewProps {
  locale: Locale;
  tickets: Ticket[];
  kbArticles: KBArticle[];
  selectedTicketId: string | null;
  searchQuery: string;
  onSelectTicket: (id: string) => void;
  onUpdateTicket: (id: string, patch: Partial<Ticket>) => void;
  onAddMessage: (ticketId: string, body: string, asAiNote: boolean) => void;
  onCreateTicket: (input: {
    subject: string;
    customerName: string;
    customerEmail: string;
    company: string;
    category: TicketCategory;
    priority: TicketPriority;
    channel: TicketChannel;
    message: string;
  }) => void;
  showNewModal: boolean;
  onCloseNewModal: () => void;
  onOpenNewModal: () => void;
}

export function InboxView({
  locale,
  tickets,
  kbArticles,
  selectedTicketId,
  searchQuery,
  onSelectTicket,
  onUpdateTicket,
  onAddMessage,
  onCreateTicket,
  showNewModal,
  onCloseNewModal,
  onOpenNewModal,
}: InboxViewProps) {
  const t = getTranslations(locale);
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TicketPriority>("all");
  const [replyText, setReplyText] = useState("");
  const [asInternalNote, setAsInternalNote] = useState(false);

  const [analysisMap, setAnalysisMap] = useState<Record<string, AIAnalysisResult>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [activeTone, setActiveTone] = useState<ReplyTone>("empathetic");

  // New ticket modal state
  const [newSubject, setNewSubject] = useState("");
  const [newCustomer, setNewCustomer] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newCategory, setNewCategory] = useState<TicketCategory>("technical");
  const [newPriority, setNewPriority] = useState<TicketPriority>("high");
  const [newChannel, setNewChannel] = useState<TicketChannel>("email");
  const [newMessage, setNewMessage] = useState("");

  const filteredTickets = tickets.filter((tk) => {
    if (statusFilter !== "all" && tk.status !== statusFilter) return false;
    if (priorityFilter !== "all" && tk.priority !== priorityFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${tk.id} ${tk.subject.en} ${tk.subject.tr} ${tk.customerName} ${tk.company} ${tk.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeTicket =
    tickets.find((tk) => tk.id === selectedTicketId) ?? filteredTickets[0] ?? null;

  useEffect(() => {
    if (!selectedTicketId && filteredTickets[0]) {
      onSelectTicket(filteredTickets[0].id);
    }
  }, [filteredTickets, onSelectTicket, selectedTicketId]);

  const analysisKey = activeTicket ? `${activeTicket.id}:${locale}` : "";
  const activeAnalysis = analysisKey ? analysisMap[analysisKey] : undefined;

  const handleAnalyze = async () => {
    if (!activeTicket) return;
    setAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: activeTicket.subject[locale],
          customerName: activeTicket.customerName,
          category: activeTicket.category,
          priority: activeTicket.priority,
          locale,
          messages: activeTicket.messages.map((m) => ({ sender: m.sender, body: m.body })),
        }),
      });
      if (res.status === 429) {
        setAnalysisError(t.errors.rateLimit);
        return;
      }
      if (!res.ok) {
        setAnalysisError(t.errors.generic);
        return;
      }
      const data: AIAnalysisResult = await res.json();
      setAnalysisMap((prev) => ({ ...prev, [analysisKey]: data }));
    } catch {
      setAnalysisError(t.errors.generic);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSend = () => {
    if (!activeTicket || !replyText.trim()) return;
    onAddMessage(activeTicket.id, replyText.trim(), asInternalNote);
    setReplyText("");
    setAsInternalNote(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newCustomer.trim() || !newMessage.trim()) return;
    onCreateTicket({
      subject: newSubject.trim(),
      customerName: newCustomer.trim(),
      customerEmail: newEmail.trim() || "visitor@example.com",
      company: newCompany.trim() || "Demo Workspace",
      category: newCategory,
      priority: newPriority,
      channel: newChannel,
      message: newMessage.trim(),
    });
    setNewSubject("");
    setNewCustomer("");
    setNewEmail("");
    setNewCompany("");
    setNewMessage("");
    onCloseNewModal();
  };

  const matchedArticles = activeAnalysis
    ? kbArticles.filter((a) => activeAnalysis.matchedArticleIds.includes(a.id))
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.inbox.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{t.inbox.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t.topbar.newTicket}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "open", "pending", "resolved"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
              statusFilter === st
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
            )}
          >
            {t.status[st]}
          </button>
        ))}

        <div className="mx-1 h-4 w-px bg-[var(--border)]" />

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as "all" | TicketPriority)}
          className="rounded-full border bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--accent)]/30"
          aria-label={t.inbox.priorityLabel}
        >
          <option value="all">{t.inbox.priorityLabel}: {t.priority.all}</option>
          <option value="urgent">{t.priority.urgent}</option>
          <option value="high">{t.priority.high}</option>
          <option value="normal">{t.priority.normal}</option>
        </select>
      </div>

      {/* Main 3-Column Split */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Ticket List */}
        <div className="flex max-h-[680px] flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] shadow-xs xl:col-span-4">
          <div className="overflow-y-auto divide-y">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                {t.inbox.noTickets}
              </div>
            ) : (
              filteredTickets.map((tk) => {
                const selected = activeTicket?.id === tk.id;
                return (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => {
                      onSelectTicket(tk.id);
                      setAnalysisError(null);
                    }}
                    className={cn(
                      "w-full p-4 text-left transition-colors cursor-pointer",
                      selected
                        ? "bg-[var(--accent-soft)]/80"
                        : "hover:bg-[var(--surface-muted)]/60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-[var(--text-muted)]">
                        {tk.id}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatRelativeTime(tk.updatedAt, locale)}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug">
                      {tk.subject[locale]}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span className="truncate font-medium">{tk.customerName}</span>
                      <span>{tk.company}</span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={tk.status} locale={locale} />
                      <PriorityBadge priority={tk.priority} locale={locale} />
                      <SentimentBadge sentiment={tk.sentiment} locale={locale} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation Thread */}
        <div className="flex min-h-[540px] max-h-[680px] flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] shadow-xs xl:col-span-5">
          {!activeTicket ? (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-[var(--text-muted)]">
              {t.inbox.selectPrompt}
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="border-b p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {activeTicket.id}
                      </span>
                      <CategoryTag category={activeTicket.category} locale={locale} />
                      <ChannelChip channel={activeTicket.channel} locale={locale} />
                    </div>
                    <h2 className="mt-1 text-base font-semibold leading-snug">
                      {activeTicket.subject[locale]}
                    </h2>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <span className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text)]">{activeTicket.customerName}</strong> ·{" "}
                    {activeTicket.company} ({activeTicket.plan})
                  </span>
                  <div className="ml-auto flex items-center gap-2">
                    <select
                      value={activeTicket.status}
                      onChange={(e) =>
                        onUpdateTicket(activeTicket.id, {
                          status: e.target.value as TicketStatus,
                        })
                      }
                      className="rounded-lg border bg-[var(--surface)] px-2 py-1 text-xs outline-none"
                      aria-label={t.inbox.statusLabel}
                    >
                      <option value="open">{t.status.open}</option>
                      <option value="pending">{t.status.pending}</option>
                      <option value="resolved">{t.status.resolved}</option>
                    </select>
                    <select
                      value={activeTicket.priority}
                      onChange={(e) =>
                        onUpdateTicket(activeTicket.id, {
                          priority: e.target.value as TicketPriority,
                        })
                      }
                      className="rounded-lg border bg-[var(--surface)] px-2 py-1 text-xs outline-none"
                      aria-label={t.inbox.priorityLabel}
                    >
                      <option value="urgent">{t.priority.urgent}</option>
                      <option value="high">{t.priority.high}</option>
                      <option value="normal">{t.priority.normal}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg)]/50 p-4">
                {activeTicket.messages.map((msg) => {
                  const isAgent = msg.sender === "agent";
                  const isAiNote = msg.sender === "ai_note";
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "rounded-2xl border p-3.5 text-sm shadow-2xs",
                        isAiNote
                          ? "border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10"
                          : isAgent
                            ? "ml-6 bg-[var(--surface)] border-emerald-200/70 dark:border-emerald-500/30"
                            : "mr-6 bg-[var(--surface)]"
                      )}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          {isAiNote ? (
                            <Bot className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          ) : (
                            <User className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                          )}
                          {msg.author}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {formatRelativeTime(msg.timestamp, locale)}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed text-[var(--text)]">
                        {msg.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Composer */}
              <div className="border-t bg-[var(--surface)] p-3.5">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  rows={3}
                  maxLength={2500}
                  placeholder={t.inbox.replyPlaceholder}
                  className="w-full resize-none rounded-xl border bg-[var(--bg)] p-3 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
                />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={asInternalNote}
                      onChange={(e) => setAsInternalNote(e.target.checked)}
                      className="rounded border-[var(--border)] text-[var(--accent)]"
                    />
                    {t.inbox.addInternalNote}
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
                      {t.inbox.replyHint}
                    </span>
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={!replyText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {t.inbox.sendReply}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* AI Copilot Panel */}
        <div className="flex max-h-[680px] flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] shadow-xs xl:col-span-3">
          <div className="flex items-center justify-between border-b bg-[var(--accent-soft)]/50 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[var(--accent)] p-1.5 text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold">{t.inbox.copilotTitle}</h3>
                <p className="text-[11px] text-[var(--text-muted)]">{t.inbox.copilotSubtitle}</p>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!activeTicket || analyzing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t.inbox.analyzing}
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.inbox.runAnalysis}
                </>
              )}
            </button>

            {analysisError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                {analysisError}
              </div>
            )}

            {!activeAnalysis ? (
              <div className="rounded-xl border border-dashed p-4 text-xs leading-relaxed text-[var(--text-muted)]">
                {t.inbox.analysisEmpty}
              </div>
            ) : (
              <>
                <div className="space-y-2 rounded-xl border bg-[var(--bg)]/60 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.inbox.summaryHeading}
                  </div>
                  <p className="text-xs leading-relaxed">{activeAnalysis.summary}</p>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--text-muted)]">
                    {activeAnalysis.keyPoints.map((pt, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.inbox.riskLabel}
                    </div>
                    <div
                      className={cn(
                        "mt-1 text-xs font-semibold",
                        activeAnalysis.riskLevel === "high"
                          ? "text-rose-600 dark:text-rose-400"
                          : activeAnalysis.riskLevel === "medium"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400"
                      )}
                    >
                      {activeAnalysis.riskLevel === "high"
                        ? t.inbox.riskHigh
                        : activeAnalysis.riskLevel === "medium"
                          ? t.inbox.riskMedium
                          : t.inbox.riskLow}
                    </div>
                  </div>
                  <div className="rounded-xl border p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {t.inbox.etaLabel}
                    </div>
                    <div className="mt-1 text-xs font-semibold">
                      ~{activeAnalysis.estimatedResolutionMin} {t.reports.minutes}
                    </div>
                  </div>
                </div>

                {/* Smart Reply Drafts */}
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {t.inbox.draftHeading}
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
                    {(["empathetic", "concise", "technical"] as const).map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setActiveTone(tone)}
                        className={cn(
                          "rounded-md py-1 text-[11px] font-medium transition-colors cursor-pointer",
                          activeTone === tone
                            ? "bg-[var(--surface)] text-[var(--text)] shadow-2xs"
                            : "text-[var(--text-muted)] hover:text-[var(--text)]"
                        )}
                      >
                        {tone === "empathetic"
                          ? t.inbox.toneEmpathetic
                          : tone === "concise"
                            ? t.inbox.toneConcise
                            : t.inbox.toneTechnical}
                      </button>
                    ))}
                  </div>
                  <div className="rounded-xl border bg-[var(--bg)]/60 p-3 text-xs leading-relaxed">
                    {activeAnalysis.suggestedReplies[activeTone]}
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyText(activeAnalysis.suggestedReplies[activeTone])}
                    className="w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    {t.inbox.useDraft}
                  </button>
                </div>

                {/* Matched KB */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    <BookOpen className="h-3 w-3" />
                    {t.inbox.matchedKb}
                  </div>
                  {matchedArticles.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">{t.inbox.noMatchedKb}</p>
                  ) : (
                    <div className="space-y-1.5">
                      {matchedArticles.map((art) => (
                        <div
                          key={art.id}
                          className="rounded-lg border bg-[var(--bg)]/60 p-2.5 text-xs"
                        >
                          <div className="font-medium">{art.title[locale]}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {art.helpfulRate}% {t.kb.helpful}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-base font-semibold">{t.inbox.modalTitle}</h2>
              <button
                type="button"
                onClick={onCloseNewModal}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium">{t.inbox.modalSubject}</label>
                <input
                  required
                  maxLength={180}
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.inbox.modalCustomer}</label>
                  <input
                    required
                    maxLength={80}
                    value={newCustomer}
                    onChange={(e) => setNewCustomer(e.target.value)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.inbox.modalCompany}</label>
                  <input
                    maxLength={80}
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t.inbox.modalEmail}</label>
                <input
                  type="email"
                  maxLength={120}
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.inbox.modalCategory}</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-2.5 py-2 text-xs outline-none"
                  >
                    <option value="billing">{t.category.billing}</option>
                    <option value="technical">{t.category.technical}</option>
                    <option value="onboarding">{t.category.onboarding}</option>
                    <option value="security">{t.category.security}</option>
                    <option value="feature">{t.category.feature}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.inbox.modalPriority}</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TicketPriority)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-2.5 py-2 text-xs outline-none"
                  >
                    <option value="urgent">{t.priority.urgent}</option>
                    <option value="high">{t.priority.high}</option>
                    <option value="normal">{t.priority.normal}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.inbox.modalChannel}</label>
                  <select
                    value={newChannel}
                    onChange={(e) => setNewChannel(e.target.value as TicketChannel)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-2.5 py-2 text-xs outline-none"
                  >
                    <option value="email">{t.channel.email}</option>
                    <option value="chat">{t.channel.chat}</option>
                    <option value="whatsapp">{t.channel.whatsapp}</option>
                    <option value="api">{t.channel.api}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t.inbox.modalMessage}</label>
                <textarea
                  required
                  rows={3}
                  maxLength={2000}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onCloseNewModal}
                  className="rounded-xl border px-4 py-2 text-xs font-medium hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  {t.inbox.modalCancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {t.inbox.modalSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
