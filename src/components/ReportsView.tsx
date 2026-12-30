"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, FileJson, Printer, ShieldCheck } from "lucide-react";
import { AGENT_PERFORMANCE, CATEGORY_METRICS } from "@/lib/demo-data";
import { getTranslations } from "@/lib/i18n";
import type { Locale, Ticket } from "@/lib/types";
import { downloadTextFile, escapeCsvCell } from "@/lib/utils";

interface ReportsViewProps {
  locale: Locale;
  tickets: Ticket[];
}

export function ReportsView({ locale, tickets }: ReportsViewProps) {
  const t = getTranslations(locale);

  const chartData = CATEGORY_METRICS.map((row) => ({
    name: t.category[row.category],
    sla: row.slaCompliance,
    volume: row.volume,
  }));

  const handleExportCsv = () => {
    const header = [
      "Ticket ID",
      "Subject",
      "Customer",
      "Company",
      "Plan",
      "Channel",
      "Category",
      "Priority",
      "Status",
      "Sentiment",
      "Assignee",
    ]
      .map(escapeCsvCell)
      .join(",");

    const rows = tickets.map((tk) =>
      [
        tk.id,
        tk.subject[locale],
        tk.customerName,
        tk.company,
        tk.plan,
        tk.channel,
        tk.category,
        tk.priority,
        tk.status,
        tk.sentiment,
        tk.assignee,
      ]
        .map(escapeCsvCell)
        .join(",")
    );

    // UTF-8 BOM ensures Excel opens Turkish characters (ş, ğ, İ) cleanly
    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    downloadTextFile(`pulsedesk-report-${locale}.csv`, csvContent, "text/csv;charset=utf-8");
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      locale,
      mode: "sandbox-demo",
      categoryMetrics: CATEGORY_METRICS,
      agentPerformance: AGENT_PERFORMANCE,
      ticketsCount: tickets.length,
      tickets: tickets.map((tk) => ({
        id: tk.id,
        subject: tk.subject[locale],
        company: tk.company,
        status: tk.status,
        priority: tk.priority,
        category: tk.category,
        sentiment: tk.sentiment,
      })),
    };
    downloadTextFile(
      `pulsedesk-report-${locale}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.reports.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{t.reports.subtitle}</p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border bg-[var(--surface)] px-3.5 py-2 text-xs font-medium shadow-xs transition-colors hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t.reports.exportCsv}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border bg-[var(--surface)] px-3.5 py-2 text-xs font-medium shadow-xs transition-colors hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <FileJson className="h-3.5 w-3.5" />
            {t.reports.exportJson}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            {t.reports.printPdf}
          </button>
        </div>
      </div>

      {/* SLA Chart */}
      <div className="rounded-2xl border bg-[var(--surface)] p-5 shadow-xs">
        <h2 className="text-sm font-semibold">{t.reports.slaChartTitle}</h2>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis
                domain={[88, 100]}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v: number) => `${v}%`}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--text)",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="sla" name="SLA %" fill="#6366f1" radius={[8, 8, 0, 0]} maxBarSize={54} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Category Table */}
        <div className="rounded-2xl border bg-[var(--surface)] shadow-xs overflow-hidden">
          <div className="border-b px-5 py-4">
            <h2 className="text-sm font-semibold">{t.reports.categoryPerfTitle}</h2>
            <p className="text-xs text-[var(--text-muted)]">{t.reports.categoryPerfDesc}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-[var(--surface-muted)]/60 text-xs font-medium text-[var(--text-muted)]">
                  <th className="px-5 py-3">{t.reports.colCategory}</th>
                  <th className="px-5 py-3">{t.reports.colVolume}</th>
                  <th className="px-5 py-3">{t.reports.colAvgTime}</th>
                  <th className="px-5 py-3">{t.reports.colCsat}</th>
                  <th className="px-5 py-3">{t.reports.colSla}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {CATEGORY_METRICS.map((row) => (
                  <tr key={row.category} className="hover:bg-[var(--surface-muted)]/40">
                    <td className="px-5 py-3 font-medium">{t.category[row.category]}</td>
                    <td className="px-5 py-3 font-mono text-xs">{row.volume}</td>
                    <td className="px-5 py-3 text-xs text-[var(--text-muted)]">
                      {row.avgResolutionMin} {t.reports.minutes}
                    </td>
                    <td className="px-5 py-3 font-medium text-amber-600 dark:text-amber-400">
                      {row.csat.toFixed(1)}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-emerald-600 dark:text-emerald-400">
                      {row.slaCompliance}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Agent Leaderboard */}
        <div className="rounded-2xl border bg-[var(--surface)] shadow-xs overflow-hidden">
          <div className="border-b px-5 py-4">
            <h2 className="text-sm font-semibold">{t.reports.agentTitle}</h2>
            <p className="text-xs text-[var(--text-muted)]">{t.reports.agentDesc}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-[var(--surface-muted)]/60 text-xs font-medium text-[var(--text-muted)]">
                  <th className="px-5 py-3">{t.reports.colAgent}</th>
                  <th className="px-5 py-3">{t.reports.colResolved}</th>
                  <th className="px-5 py-3">{t.reports.colCsat}</th>
                  <th className="px-5 py-3">{t.reports.colAiAssist}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {AGENT_PERFORMANCE.map((agent) => (
                  <tr key={agent.name} className="hover:bg-[var(--surface-muted)]/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                          {agent.avatarInitials}
                        </div>
                        <div>
                          <div className="font-medium">{agent.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">{agent.role[locale]}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs">{agent.resolved}</td>
                    <td className="px-5 py-3 font-medium text-amber-600 dark:text-amber-400">
                      {agent.csat.toFixed(1)}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                          <div
                            className="h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${agent.aiAssistedRate}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {agent.aiAssistedRate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border bg-[var(--surface)] px-4 py-3 text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>{t.reports.footerNote}</span>
      </div>
    </div>
  );
}
