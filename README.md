# PulseDesk AI — Bilingual AI Customer Support, Content & Reporting Suite

**PulseDesk AI** is a production-ready **Next.js 15 + TypeScript + Tailwind CSS** SaaS dashboard designed to showcase modern full-stack engineering, AI workflow UX, bilingual localization (**English & Turkish**), and **safe public demo security**.

---

## Key Features

- **Support Operations Overview**: Interactive KPI cards, AI vs. human resolution area charts (`7d` / `30d` / `90d`), channel distribution donut chart, AI operational summary, and priority SLA attention queue.
- **3-Column AI Support Inbox**: Filterable ticket list (status, priority, search), full conversation thread, status/priority updates, new ticket creation, and an **AI Copilot** sidebar powered by a validated API (`/api/ai/analyze`) that generates:
  - Executive summary & key points
  - Intent, sentiment, churn/escalation risk & ETA
  - 3-tone smart reply drafts (*Empathetic*, *Concise*, *Technical*)
  - Auto-matched Knowledge Base articles
- **AI Content Studio**: Generate structured bilingual *Help Center Articles*, *Release Notes*, *Escalation Emails*, and *Executive Summaries* via `/api/ai/generate`. Copy, download as `.md`, or save to the in-browser library.
- **Analytics & Executive Reports**: Category performance table, SLA compliance bar chart, team AI-assisted leaderboard, **UTF-8 CSV export** (Excel-safe for Turkish characters), **JSON export**, and print/PDF-ready layout.
- **Knowledge Base & Security Architecture**: Searchable self-service articles, custom article creation, and a live breakdown of the security controls protecting the demo.
- **Full EN / TR Switching + Light / Dark Mode**: Instant language and theme switching persisted in `localStorage`.

---

## Security-First Public Demo Design

This project is intentionally built to be deployed publicly (e.g. on **Vercel**) with **zero risk** to the owner:

1. **Zero API Cost / No Secret Exposure**: Runs in deterministic sandbox mode by default — no external paid AI API keys are required or exposed to the browser.
2. **Isolated Visitor State**: All mutations (replies, new tickets, saved content, KB articles) live strictly in the visitor's browser `localStorage` with a one-click **Reset Demo** button. One visitor cannot break or pollute another visitor's view.
3. **Strict Input Validation (`Zod`)**: Both `/api/ai/analyze` and `/api/ai/generate` validate types, enums, array sizes, and max character lengths.
4. **Rate Limiting**: Per-client sliding-window limits prevent spam/abuse on API endpoints (`HTTP 429`).
5. **Hardened HTTP Headers**: Configured in `next.config.ts` (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`).
6. **XSS & CSV Formula Injection Protection**: Zero `dangerouslySetInnerHTML` usage; exported CSV files neutralize dangerous formula prefixes (`=`, `+`, `-`, `@`).

> **Connecting a Real LLM (Private Deployments Only)**: Replace or wrap the deterministic functions in `src/lib/ai-engine.ts` inside an authenticated server route, and set keys in server-only environment variables (see `.env.example`).

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Verification

```bash
npm run typecheck
npm run build
npm run start
```

---

## Deploy to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new).
2. Keep the default **Next.js** build settings — **no environment variables are required**.
3. Click **Deploy**.

