# AI LifeOS — Personal Intelligence Platform

**AI LifeOS** is a personal operating system that unifies an AI assistant, finance tracker, study tool, project & GitHub tracker, productivity system, and intelligence dashboard — connected through a Google Gemini-powered multi-agent AI orchestrator with cross-module verification.

---

## 🌟 Key Architecture & Modules

1. **AI Assistant & Command Palette (`⌘K` / `Ctrl+K`)**
   - Natural language conversational assistant powered by a 5-stage Multi-Agent Orchestrator.
   - Global Cmd+K command palette accessible anywhere in the app.
   - Dynamic tool planning (`query_finance`, `query_study`, `query_projects`, `query_calendar`, `query_habits_tasks`).
   - Secondary verification pass to audit plans for calendar conflicts and budget limits before responding.
   - Persistent long-term memory store for user preferences and recurring patterns.

2. **Finance Module**
   - Real-time tracking of expenses, income, subscriptions, and category budgets.
   - Spending prediction engine: Trend-based linear burn rate and month-end forecast.
   - Anomaly detection: Flags statistical spending outliers and deviation spikes.

3. **Study Module**
   - PDF upload (10MB limit for free tier safety) with automated text extraction.
   - Gemini-powered generation of executive summaries, conceptual principles, flashcards, and MCQs.
   - Interactive 3D flip flashcard deck with Spaced Repetition scoring (SM-2 style intervals).
   - Weak-topic detection matrix and 5-day personalized adaptive study schedule.

4. **Projects & GitHub Module**
   - GitHub REST API repository synchronization (issues, branch status, stars).
   - Gemini AI Goal Breakdown: Deconstructs high-level engineering goals into milestone roadmaps.
   - Issue velocity calculator and burndown completion date predictor.

5. **Productivity Module**
   - AI-Prioritized Task Matrix (Eisenhower P1-P4 + AI Urgency Score 0-100).
   - Habit tracker with streak engines and one-click check-ins.
   - Interactive Pomodoro focus timer with auto-logging to telemetry.
   - Calendar sync with conflict detection.

6. **Intelligence Dashboard & Daily Insight Engine**
   - LifeOS Health & Momentum Score (0-100).
   - Plain-language AI cross-module behavioral correlations synthesized from the unified `events` bus.
   - Proactive risk alerts (Overspending risk, Missed habits, Upcoming exam deadlines).
   - Scheduled daily background insight cron job.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts, Canvas-Confetti.
- **Backend**: Node.js, Express, TypeScript, Multer, PDF-Parse, Node-Cron.
- **Database & Auth**: PostgreSQL via Supabase (Multi-tenant RLS schema with `user_id` on every table) + Local Resilient Datastore.
- **AI Orchestrator**: Google Gemini API (Flash models, free tier) with Groq fallback provider architecture.

---

## 🚀 Quick Start Guide

### 1. Backend Setup

```bash
cd backend
npm install
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:3000`.

---

## 🧪 Testing the End-to-End Required Flow

To run the automated verification script:

```bash
cd backend
npx tsx src/testOrchestrator.ts
```

This tests the exact user requirement:
*"I have an exam Friday and ₹2,000 left for this month. Plan my week."*
- Calls `query_study`, `query_finance`, `query_calendar` in parallel.
- Verifies against calendar conflicts and budget limits.
- Persists telemetry to the `events` table and returns a synthesized daily plan.
