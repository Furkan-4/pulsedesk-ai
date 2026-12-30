"use client";

import { useState } from "react";
import { BookOpen, Lock, Plus, Search, ShieldCheck, X } from "lucide-react";
import { getTranslations } from "@/lib/i18n";
import { SECURITY_CONTROLS } from "@/lib/security";
import type { KBArticle, Locale, TicketCategory } from "@/lib/types";
import { CategoryTag } from "./Badges";

interface KnowledgeBaseViewProps {
  locale: Locale;
  articles: KBArticle[];
  onAddArticle: (article: KBArticle) => void;
}

export function KnowledgeBaseView({
  locale,
  articles,
  onAddArticle,
}: KnowledgeBaseViewProps) {
  const t = getTranslations(locale);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [category, setCategory] = useState<TicketCategory>("technical");
  const [titleEn, setTitleEn] = useState("");
  const [titleTr, setTitleTr] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  const filtered = articles.filter((a) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return `${a.title.en} ${a.title.tr} ${a.summary.en} ${a.summary.tr} ${a.tags.join(" ")}`
      .toLowerCase()
      .includes(q);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() || !summary.trim() || !content.trim()) return;
    onAddArticle({
      id: `kb-${Date.now()}`,
      category,
      title: { en: titleEn.trim(), tr: titleTr.trim() || titleEn.trim() },
      summary: { en: summary.trim(), tr: summary.trim() },
      content: { en: content.trim(), tr: content.trim() },
      views: 1,
      helpfulRate: 100,
      updatedAt: new Date().toISOString().slice(0, 10),
      tags: [category, "custom"],
    });
    setTitleEn("");
    setTitleTr("");
    setSummary("");
    setContent("");
    setShowModal(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.kb.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{t.kb.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {t.kb.addArticle}
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.kb.searchKb}
          className="w-full rounded-xl border bg-[var(--surface)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Articles Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((art) => (
          <article
            key={art.id}
            className="flex flex-col rounded-2xl border bg-[var(--surface)] p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <CategoryTag category={art.category} locale={locale} />
              <span className="text-[11px] text-[var(--text-muted)]">{art.updatedAt}</span>
            </div>
            <h2 className="mt-3 flex items-start gap-2 text-base font-semibold leading-snug">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              {art.title[locale]}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              {art.summary[locale]}
            </p>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--bg)]/70 p-3 font-sans text-xs leading-relaxed text-[var(--text)]">
              {art.content[locale]}
            </pre>
            <div className="mt-auto pt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>
                {art.views.toLocaleString(locale === "tr" ? "tr-TR" : "en-US")} {t.kb.views}
              </span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {art.helpfulRate}% {t.kb.helpful}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Security Architecture Card */}
      <section className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-[var(--surface)] to-[var(--surface)] p-6 shadow-xs dark:border-emerald-500/30 dark:from-emerald-500/10">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-600 p-2 text-white shadow-xs">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              {t.kb.securitySectionTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {t.kb.securitySectionDesc}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY_CONTROLS.map((ctrl) => (
            <div
              key={ctrl.id}
              className="rounded-xl border bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {t.kb.badgeProtected}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold">{ctrl.title[locale]}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {ctrl.description[locale]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Add Article Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border bg-[var(--surface)] shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-base font-semibold">{t.kb.modalTitle}</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
              <div>
                <label className="mb-1 block text-xs font-medium">{t.kb.modalCategory}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TicketCategory)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-xs outline-none"
                >
                  <option value="billing">{t.category.billing}</option>
                  <option value="technical">{t.category.technical}</option>
                  <option value="onboarding">{t.category.onboarding}</option>
                  <option value="security">{t.category.security}</option>
                  <option value="feature">{t.category.feature}</option>
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.kb.modalTitleEn}</label>
                  <input
                    required
                    maxLength={140}
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t.kb.modalTitleTr}</label>
                  <input
                    maxLength={140}
                    value={titleTr}
                    onChange={(e) => setTitleTr(e.target.value)}
                    className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t.kb.modalSummary}</label>
                <input
                  required
                  maxLength={220}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{t.kb.modalContent}</label>
                <textarea
                  required
                  rows={4}
                  maxLength={2500}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border px-4 py-2 text-xs font-medium hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  {t.kb.modalCancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  {t.kb.modalSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
