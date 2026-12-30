"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Bot,
  Clock,
  Inbox,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CHANNEL_DISTRIBUTION, VOLUME_DATA_BY_RANGE } from "@/lib/demo-data";
import { getTranslations } from "@/lib/i18n";
import type { Locale, Ticket } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ChannelChip, PriorityBadge, StatusBadge } from "./Badges";

interface OverviewViewProps {
  locale: Locale;
  tickets: Ticket[];
  onOpenTicket: (ticketId: string) => void;
  onNavigateStudio: () => void;
}

export function OverviewView({
  locale,
  tickets,
  onOpenTicket,
  onNavigateStudio,
}: OverviewViewProps) {
  const t = getTranslations(locale);
  const [range, setRange] = useState<"7d" | "30d" | "90d">("7d");

  const openCount = tickets.filter((tk) => tk.status === "open").length;
  const volumeData = VOLUME_DATA_BY_RANGE[range];
  const periodTotal = volumeData.reduce((acc, p) => acc + p.total, 0);
  const periodAi = volumeData.reduce((acc, p) => acc + p.aiResolved, 0);
  const aiRate = periodTotal > 0 ? Math.round((periodAi / periodTotal) * 100) : 0;

  const urgentTickets = tickets
    .filter((tk) => tk.status !== "resolved")
    .sort((a, b) => {
      const weight = { urgent: 0, high: 1, normal: 2 };
      return weight[a.priority] - weight[b.priority];
    })
    .slice(0, 4);

  const kpis = [
    {
      label: t.overview.kpiTotal,
      value: periodTotal.toLocaleString(locale === "tr" ? "tr-TR" : "en-US"),
      delta: "+12.4%",
      positive: true,
      sub: `${openCount} ${t.status.open.toLowerCase()}`,
      icon: Inbox,
      iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
    },
    {
      label: t.overview.kpiResponse,
      value: locale === "tr" ? "11 dk" : "11 min",
      delta: "-24.8%",
      positive: true,
      sub: t.overview.kpiVsLast,
      icon: Clock,
      iconBg: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
    },
    {
      label: t.overview.kpiAiRate,
      value: `${aiRate}%`,
      delta: "+6.2%",
      positive: true,
      sub: t.overview.kpiVsLast,
      icon: Bot,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
    },
    {
      label: t.overview.kpiCsat,
      value: "4.8 / 5",
      delta: "+0.2",
      positive: true,
      sub: t.overview.kpiVsLast,
      icon: Star,
      iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t.overview.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{t.overview.subtitle}</p>
        </div>

        <div className="inline-flex items-center rounded-xl border bg-[var(--surface)] p-1 shadow-xs">
          {(["7d", "30d", "90d"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                range === r
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text)]"
              )}
            >
              {r === "7d" ? t.overview.range7d : r === "30d" ? t.overview.range30d : t.overview.range90d}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const DeltaIcon = kpi.delta.startsWith("-") ? TrendingDown : TrendingUp;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border bg-[var(--surface)] p-5 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  {kpi.label}
                </p>
                <div className={cn("rounded-xl p-2", kpi.iconBg)}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight">{kpi.value}</div>
              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
                    kpi.positive
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                  )}
                >
                  <DeltaIcon className="h-3 w-3" />
                  {kpi.delta}
                </span>
                <span className="text-[var(--text-muted)]">{kpi.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Operational Summary Banner */}
      <div className="rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-indigo-50 via-white to-sky-50 p-5 dark:border-indigo-500/30 dark:from-indigo-500/10 dark:via-[var(--surface)] dark:to-sky-500/10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-xl bg-[var(--accent)] p-2 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">{t.overview.aiInsightsTitle}</h2>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
                {t.overview.aiInsightsBody}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateStudio}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            {t.overview.goToStudio}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Volume Chart */}
        <div className="rounded-2xl border bg-[var(--surface)] p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold">{t.overview.volumeChartTitle}</h2>
              <p className="text-xs text-[var(--text-muted)]">{t.overview.volumeChartDesc}</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                {t.overview.aiResolved}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                {t.overview.humanResolved}
              </span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="aiFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="humanFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="aiResolved"
                  name={t.overview.aiResolved}
                  stroke="#6366f1"
                  strokeWidth={2.2}
                  fill="url(#aiFill)"
                />
                <Area
                  type="monotone"
                  dataKey="humanResolved"
                  name={t.overview.humanResolved}
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fill="url(#humanFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Channel Donut */}
        <div className="rounded-2xl border bg-[var(--surface)] p-5 shadow-xs">
          <h2 className="text-sm font-semibold">{t.overview.channelChartTitle}</h2>
          <p className="text-xs text-[var(--text-muted)]">{t.overview.channelChartDesc}</p>

          <div className="mt-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CHANNEL_DISTRIBUTION.map((c) => ({
                    ...c,
                    name: t.channel[c.key],
                  }))}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {CHANNEL_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => `${value}%`}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text)",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2.5">
            {CHANNEL_DISTRIBUTION.map((entry) => (
              <div key={entry.key} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {t.channel[entry.key]}
                </span>
                <span className="font-semibold text-[var(--text-muted)]">{entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Attention Queue */}
      <div className="rounded-2xl border bg-[var(--surface)] shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">{t.overview.urgentQueueTitle}</h2>
            <p className="text-xs text-[var(--text-muted)]">{t.overview.urgentQueueDesc}</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b bg-[var(--surface-muted)]/60 text-xs font-medium text-[var(--text-muted)]">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">{t.inbox.modalSubject}</th>
                <th className="px-5 py-3">{t.inbox.customer}</th>
                <th className="px-5 py-3">{t.inbox.priorityLabel}</th>
                <th className="px-5 py-3">{t.inbox.statusLabel}</th>
                <th className="px-5 py-3">{t.overview.slaLeft}</th>
                <th className="px-5 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {urgentTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="transition-colors hover:bg-[var(--surface-muted)]/40"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-[var(--text-muted)]">
                    {ticket.id}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium leading-snug">{ticket.subject[locale]}</div>
                    <div className="mt-1">
                      <ChannelChip channel={ticket.channel} locale={locale} />
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <div className="text-sm font-medium">{ticket.customerName}</div>
                    <div className="text-xs text-[var(--text-muted)]">{ticket.company}</div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <PriorityBadge priority={ticket.priority} locale={locale} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <StatusBadge status={ticket.status} locale={locale} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={cn(
                        "font-mono text-xs font-medium",
                        ticket.slaMinutesLeft <= 30 ? "text-rose-600 dark:text-rose-400" : "text-[var(--text-muted)]"
                      )}
                    >
                      {ticket.slaMinutesLeft}m
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenTicket(ticket.id)}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      {t.overview.openInInbox}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
