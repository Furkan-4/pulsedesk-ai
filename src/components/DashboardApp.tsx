"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Globe,
  Inbox,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import {
  INITIAL_KB_ARTICLES,
  INITIAL_SAVED_CONTENT,
  INITIAL_TICKETS,
} from "@/lib/demo-data";
import { getTranslations } from "@/lib/i18n";
import type {
  GeneratedContentItem,
  KBArticle,
  Locale,
  Ticket,
  TicketCategory,
  TicketChannel,
  TicketPriority,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { ContentStudioView } from "./ContentStudioView";
import { InboxView } from "./InboxView";
import { KnowledgeBaseView } from "./KnowledgeBaseView";
import { OverviewView } from "./OverviewView";
import { ReportsView } from "./ReportsView";

type TabId = "overview" | "inbox" | "studio" | "reports" | "kb";

const STORAGE_KEY = "pulsedesk_ai_sandbox_v1";

interface PersistedState {
  locale: Locale;
  dark: boolean;
  tickets: Ticket[];
  kbArticles: KBArticle[];
  savedContent: GeneratedContentItem[];
}

export function DashboardApp() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [locale, setLocale] = useState<Locale>("en");
  const [dark, setDark] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [kbArticles, setKbArticles] = useState<KBArticle[]>(INITIAL_KB_ARTICLES);
  const [savedContent, setSavedContent] = useState<GeneratedContentItem[]>(INITIAL_SAVED_CONTENT);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(INITIAL_TICKETS[0].id);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Hydrate from localStorage safely
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.locale === "en" || parsed.locale === "tr") setLocale(parsed.locale);
        if (typeof parsed.dark === "boolean") setDark(parsed.dark);
        if (Array.isArray(parsed.tickets) && parsed.tickets.length > 0) setTickets(parsed.tickets);
        if (Array.isArray(parsed.kbArticles) && parsed.kbArticles.length > 0)
          setKbArticles(parsed.kbArticles);
        if (Array.isArray(parsed.savedContent)) setSavedContent(parsed.savedContent);
      }
    } catch {
      // Ignore corrupt storage entries
    } finally {
      setMounted(true);
    }
  }, []);

  // Apply theme class to document root
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Persist state in browser sandbox only
  useEffect(() => {
    if (!mounted) return;
    try {
      const payload: PersistedState = { locale, dark, tickets, kbArticles, savedContent };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [mounted, locale, dark, tickets, kbArticles, savedContent]);

  const t = getTranslations(locale);
  const openTicketCount = tickets.filter((tk) => tk.status === "open").length;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleResetDemo = () => {
    setTickets(INITIAL_TICKETS);
    setKbArticles(INITIAL_KB_ARTICLES);
    setSavedContent(INITIAL_SAVED_CONTENT);
    setSelectedTicketId(INITIAL_TICKETS[0].id);
    setSearchQuery("");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
    showToast(t.resetDone);
  };

  const handleUpdateTicket = (id: string, patch: Partial<Ticket>) => {
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === id ? { ...tk, ...patch, updatedAt: new Date().toISOString() } : tk
      )
    );
  };

  const handleAddMessage = (ticketId: string, body: string, asAiNote: boolean) => {
    const nowIso = new Date().toISOString();
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? {
              ...tk,
              updatedAt: nowIso,
              status: asAiNote ? tk.status : "pending",
              messages: [
                ...tk.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: asAiNote ? "ai_note" : "agent",
                  author: asAiNote ? "PulseDesk AI Note" : "Maya Chen",
                  timestamp: nowIso,
                  body,
                },
              ],
            }
          : tk
      )
    );
  };

  const handleCreateTicket = (input: {
    subject: string;
    customerName: string;
    customerEmail: string;
    company: string;
    category: TicketCategory;
    priority: TicketPriority;
    channel: TicketChannel;
    message: string;
  }) => {
    const nowIso = new Date().toISOString();
    const id = `PD-${4822 + tickets.length}`;
    const newTicket: Ticket = {
      id,
      subject: { en: input.subject, tr: input.subject },
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      company: input.company,
      plan: "Growth",
      channel: input.channel,
      status: "open",
      priority: input.priority,
      category: input.category,
      sentiment: input.priority === "urgent" ? "negative" : "neutral",
      sentimentScore: input.priority === "urgent" ? -35 : 5,
      assignee: "Maya Chen",
      createdAt: nowIso,
      updatedAt: nowIso,
      slaMinutesLeft: input.priority === "urgent" ? 30 : input.priority === "high" ? 90 : 180,
      tags: [input.category, "demo"],
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: "customer",
          author: input.customerName,
          timestamp: nowIso,
          body: input.message,
        },
      ],
    };
    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(id);
    setActiveTab("inbox");
  };

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: "overview", label: t.nav.overview, icon: LayoutDashboard },
    { id: "inbox", label: t.nav.inbox, icon: Inbox, badge: openTicketCount },
    { id: "studio", label: t.nav.studio, icon: Sparkles },
    { id: "reports", label: t.nav.reports, icon: BarChart3 },
    { id: "kb", label: t.nav.kb, icon: BookOpen },
  ];

  const renderNav = (onAfterClick?: () => void) => (
    <nav className="space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveTab(item.id);
              onAfterClick?.();
            }}
            className={cn(
              "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer",
              active
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.badge === "number" && item.badge > 0 && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--surface-muted)] text-[var(--text-muted)]"
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-[var(--surface)] lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-xs">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold tracking-tight">{t.brand}</div>
            <div className="truncate text-[11px] text-[var(--text-muted)]">{t.brandTag}</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNav()}</div>

        <div className="border-t p-4">
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Sandbox Mode</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {locale === "tr"
                ? "Tüm işlemler tarayıcıda izole edilir. API anahtarı sızıntısı riski sıfırdır."
                : "All changes stay isolated in your browser. Zero API key exposure."}
            </p>
            <button
              type="button"
              onClick={handleResetDemo}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              {t.resetDemo}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-[var(--surface)] shadow-xl">
            <div className="flex h-16 items-center justify-between border-b px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <span className="text-sm font-semibold">{t.brand}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNav(() => setMobileMenuOpen(false))}
            </div>
            <div className="border-t p-4">
              <button
                type="button"
                onClick={() => {
                  handleResetDemo();
                  setMobileMenuOpen(false);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.resetDemo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Safe Live Demo Strip */}
        <div className="no-print flex items-center justify-center gap-2 border-b bg-emerald-50/90 px-4 py-1.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{t.demoBanner}</span>
        </div>

        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-[var(--surface)]/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border p-2 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="relative hidden max-w-sm flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== "inbox" && e.target.value.trim()) {
                    setActiveTab("inbox");
                  }
                }}
                placeholder={t.topbar.searchPlaceholder}
                className="w-full rounded-xl border bg-[var(--bg)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher EN / TR */}
            <div className="inline-flex items-center rounded-xl border bg-[var(--bg)] p-0.5 text-xs font-medium">
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[var(--text-muted)] hidden sm:inline" />
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={cn(
                  "rounded-lg px-2.5 py-1 transition-colors cursor-pointer",
                  locale === "en"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("tr")}
                className={cn(
                  "rounded-lg px-2.5 py-1 transition-colors cursor-pointer",
                  locale === "tr"
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                )}
              >
                TR
              </button>
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-[var(--bg)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] cursor-pointer"
              aria-label={dark ? t.topbar.lightMode : t.topbar.darkMode}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("inbox");
                setShowNewTicketModal(true);
              }}
              className="hidden items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] sm:inline-flex cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.topbar.newTicket}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {activeTab === "overview" && (
            <OverviewView
              locale={locale}
              tickets={tickets}
              onOpenTicket={(id) => {
                setSelectedTicketId(id);
                setActiveTab("inbox");
              }}
              onNavigateStudio={() => setActiveTab("studio")}
            />
          )}

          {activeTab === "inbox" && (
            <InboxView
              locale={locale}
              tickets={tickets}
              kbArticles={kbArticles}
              selectedTicketId={selectedTicketId}
              searchQuery={searchQuery}
              onSelectTicket={setSelectedTicketId}
              onUpdateTicket={handleUpdateTicket}
              onAddMessage={handleAddMessage}
              onCreateTicket={handleCreateTicket}
              showNewModal={showNewTicketModal}
              onOpenNewModal={() => setShowNewTicketModal(true)}
              onCloseNewModal={() => setShowNewTicketModal(false)}
            />
          )}

          {activeTab === "studio" && (
            <ContentStudioView
              locale={locale}
              savedItems={savedContent}
              onSaveItem={(item) => setSavedContent((prev) => [item, ...prev])}
              onDeleteItem={(id) =>
                setSavedContent((prev) => prev.filter((item) => item.id !== id))
              }
            />
          )}

          {activeTab === "reports" && <ReportsView locale={locale} tickets={tickets} />}

          {activeTab === "kb" && (
            <KnowledgeBaseView
              locale={locale}
              articles={kbArticles}
              onAddArticle={(article) => setKbArticles((prev) => [article, ...prev])}
            />
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border bg-[var(--surface)] px-4 py-2.5 text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
