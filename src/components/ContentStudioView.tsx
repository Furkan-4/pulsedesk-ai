"use client";

import { useState } from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { getTranslations } from "@/lib/i18n";
import type {
  ContentTemplateType,
  GeneratedContentItem,
  Locale,
} from "@/lib/types";
import { downloadTextFile } from "@/lib/utils";

interface ContentStudioViewProps {
  locale: Locale;
  savedItems: GeneratedContentItem[];
  onSaveItem: (item: GeneratedContentItem) => void;
  onDeleteItem: (id: string) => void;
}

export function ContentStudioView({
  locale,
  savedItems,
  onSaveItem,
  onDeleteItem,
}: ContentStudioViewProps) {
  const t = getTranslations(locale);
  const [templateType, setTemplateType] = useState<ContentTemplateType>("help_article");
  const [topic, setTopic] = useState(
    locale === "tr"
      ? "Kurumsal Ekipler için SAML 2.0 Sertifika Yenileme"
      : "SAML 2.0 Certificate Rotation for Enterprise Teams"
  );
  const [audience, setAudience] = useState(
    locale === "tr" ? "BT Yöneticileri" : "IT Administrators & Security Leads"
  );
  const [tone, setTone] = useState<"professional" | "friendly" | "executive">("professional");
  const [outputLocale, setOutputLocale] = useState<Locale>(locale);
  const [bulletsText, setBulletsText] = useState("");

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ title: string; body: string; locale: Locale } | null>(
    null
  );
  const [copied, setCopied] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setError(t.errors.validation);
      return;
    }
    setGenerating(true);
    setError(null);
    setSavedFlag(false);
    try {
      const bullets = bulletsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: templateType,
          topic: topic.trim(),
          audience: audience.trim(),
          tone,
          locale: outputLocale,
          bullets,
        }),
      });
      if (res.status === 429) {
        setError(t.errors.rateLimit);
        return;
      }
      if (!res.ok) {
        setError(t.errors.generic);
        return;
      }
      const data = await res.json();
      setResult({ title: data.title, body: data.body, locale: outputLocale });
    } catch {
      setError(t.errors.generic);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(`# ${result.title}\n\n${result.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!result) return;
    downloadTextFile(
      `pulsedesk-${templateType}-${result.locale}.md`,
      `# ${result.title}\n\n${result.body}\n`,
      "text/markdown;charset=utf-8"
    );
  };

  const handleSave = () => {
    if (!result) return;
    onSaveItem({
      id: `gc-${Date.now()}`,
      type: templateType,
      locale: result.locale,
      topic: topic.trim(),
      audience: audience.trim(),
      tone,
      title: result.title,
      body: result.body,
      createdAt: new Date().toISOString(),
    });
    setSavedFlag(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t.studio.title}</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">{t.studio.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Builder Form */}
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-2xl border bg-[var(--surface)] p-5 shadow-xs lg:col-span-5"
        >
          <h2 className="text-sm font-semibold">{t.studio.configTitle}</h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.studio.templateLabel}</label>
            <select
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value as ContentTemplateType)}
              className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="help_article">{t.studio.templates.help_article}</option>
              <option value="release_note">{t.studio.templates.release_note}</option>
              <option value="escalation_email">{t.studio.templates.escalation_email}</option>
              <option value="executive_summary">{t.studio.templates.executive_summary}</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.studio.topicLabel}</label>
            <input
              required
              minLength={3}
              maxLength={160}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t.studio.topicPlaceholder}
              className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.studio.audienceLabel}</label>
            <input
              maxLength={120}
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder={t.studio.audiencePlaceholder}
              className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium">{t.studio.toneLabel}</label>
              <select
                value={tone}
                onChange={(e) =>
                  setTone(e.target.value as "professional" | "friendly" | "executive")
                }
                className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="professional">{t.studio.tones.professional}</option>
                <option value="friendly">{t.studio.tones.friendly}</option>
                <option value="executive">{t.studio.tones.executive}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium">{t.studio.langLabel}</label>
              <select
                value={outputLocale}
                onChange={(e) => setOutputLocale(e.target.value as Locale)}
                className="w-full rounded-xl border bg-[var(--bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="en">English (EN)</option>
                <option value="tr">Türkçe (TR)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">{t.studio.bulletsLabel}</label>
            <textarea
              rows={4}
              maxLength={1200}
              value={bulletsText}
              onChange={(e) => setBulletsText(e.target.value)}
              placeholder={t.studio.bulletsPlaceholder}
              className="w-full resize-none rounded-xl border bg-[var(--bg)] p-3 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={generating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.studio.generating}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {t.studio.generateBtn}
              </>
            )}
          </button>
        </form>

        {/* Output Preview */}
        <div className="flex flex-col rounded-2xl border bg-[var(--surface)] shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4">
            <h2 className="text-sm font-semibold">{t.studio.outputTitle}</h2>
            {result && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? t.studio.copiedBtn : t.studio.copyBtn}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.studio.downloadMd}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savedFlag}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {savedFlag ? <Check className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                  {savedFlag ? t.studio.savedBtn : t.studio.saveBtn}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-5">
            {!result ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center text-sm text-[var(--text-muted)]">
                <FileText className="mb-2 h-8 w-8 opacity-40" />
                {t.studio.outputEmpty}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold tracking-tight">{result.title}</h3>
                  <span className="rounded-md bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-semibold uppercase text-[var(--text-muted)]">
                    {result.locale}
                  </span>
                </div>
                <pre className="whitespace-pre-wrap rounded-xl border bg-[var(--bg)]/60 p-4 font-sans text-sm leading-relaxed text-[var(--text)]">
                  {result.body}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Saved Content Library */}
      <div className="rounded-2xl border bg-[var(--surface)] shadow-xs overflow-hidden">
        <div className="border-b px-5 py-4">
          <h2 className="text-sm font-semibold">{t.studio.libraryTitle}</h2>
        </div>
        {savedItems.length === 0 ? (
          <div className="p-6 text-sm text-[var(--text-muted)]">{t.studio.libraryEmpty}</div>
        ) : (
          <div className="grid gap-4 p-5 md:grid-cols-2">
            {savedItems.map((item) => (
              <div key={item.id} className="flex flex-col rounded-xl border bg-[var(--bg)]/50 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--accent)]">
                      {item.locale} · {t.studio.templates[item.type]}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 cursor-pointer"
                    aria-label={t.studio.deleteBtn}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-muted)]">
                  {item.body}
                </p>
                <div className="mt-3 pt-2 border-t flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setResult({ title: item.title, body: item.body, locale: item.locale })
                    }
                    className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {locale === "tr" ? "Önizle" : "Preview"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
