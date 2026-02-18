# Prediction 2026 Tracker

A full-stack web app that tracks 13 AI predictions for 2026 (from [Marco Sanvido's LinkedIn article](https://www.linkedin.com/pulse/my-predictions-hopes-2026-ai-year-reasoning-machines-sanvido)), with AI agents that scan the internet weekly using Gemini + Google Search grounding, store evidence, and generate weekly/quarterly/annual summaries.

## Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: Vercel Postgres (Neon) via `@vercel/postgres`
- **LLM + Search**: Google Gemini 2.0 Flash with built-in Google Search grounding
- **Icons**: Lucide React
- **Charts**: Recharts
- **Deployment**: Vercel + Cron Jobs (Monday 9am UTC)

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd prediction2026_tracker
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in:
- `POSTGRES_URL` — from Vercel Dashboard → Storage → Postgres (connect to your project)
- `GEMINI_API_KEY` — from [Google AI Studio](https://aistudio.google.com/app/apikey)
- `CRON_SECRET` — run `openssl rand -hex 32`
- `NEXT_PUBLIC_URL` — your deployment URL (e.g., `https://your-app.vercel.app`)

### 3. Choose a database and run locally

See the **Running Locally** section below for database options (SQLite, Docker Postgres, or Neon).

## Running Locally

### Database options

Pick one of the three options below and configure `.env.local` accordingly.

---

#### Option 1: SQLite (simplest — zero setup)

No database server needed. Data is stored in a local `local.db` file.

```bash
cp .env.example .env.local
# .env.example already has DATABASE_PROVIDER=sqlite set — no changes needed
```

Then start the app and seed:

```bash
npm run dev
curl -X POST http://localhost:3000/api/init
```

The `local.db` file is created automatically in the project root. Add it to `.gitignore` if you haven't already.

> SQLite is great for development but not supported in production (Vercel Postgres is used there).

---

#### Option 2: Postgres via Docker

Runs a full Postgres server locally — identical to the production environment.

```bash
# Start Postgres
docker run --name prediction-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=prediction2026 \
  -p 5432:5432 \
  -d postgres
```

Add to `.env.local`:

```env
DATABASE_PROVIDER=postgres
POSTGRES_URL=postgres://postgres:postgres@localhost:5432/prediction2026
```

Then seed:

```bash
npm run dev
curl -X POST http://localhost:3000/api/init
```

To stop/restart the container later:

```bash
docker stop prediction-db
docker start prediction-db
```

---

#### Option 3: Neon free tier (cloud Postgres, no local install)

[Neon](https://neon.tech) provides a free serverless Postgres — works from any machine without Docker.

1. Sign up at [neon.tech](https://neon.tech) and create a project
2. Copy the connection string from the dashboard
3. Add to `.env.local`:

```env
DATABASE_PROVIDER=postgres
POSTGRES_URL=postgres://user:password@host.neon.tech/dbname?sslmode=require
```

Then seed:

```bash
npm run dev
curl -X POST http://localhost:3000/api/init
```

---

### Using the app

Once running at [http://localhost:3000](http://localhost:3000):

1. **Dashboard** (`/`) — Stats, progress chart, all prediction cards. Click **Scan All** to trigger a Gemini web search across every prediction (~1–2 min).
2. **Predictions** (`/predictions`) — Filter by category, sort by progress. Click a card for its detail view.
3. **Prediction detail** (`/predictions/[id]`) — Evidence timeline. Click **Scan This** for a targeted scan (~10 sec).
4. **Summaries** (`/summaries`) — Click **Generate weekly** (or quarterly/annual) to produce an AI-written narrative from all gathered evidence (~15 sec).
5. **Add prediction** (`/predictions/new`) — Add predictions beyond the 13 pre-seeded ones.

### Useful curl commands

```bash
# Verify predictions loaded
curl http://localhost:3000/api/predictions | jq '.[].title'

# Scan a single prediction (id=1)
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"prediction_id": 1}'

# Generate a weekly summary
curl -X POST http://localhost:3000/api/summaries/generate \
  -H "Content-Type: application/json" \
  -d '{"type": "weekly"}'
```

> **Note:** Scans require a valid `GEMINI_API_KEY`. Without it, scan endpoints return an error but the rest of the UI works fine for browsing seeded data.

## Features

- **Dashboard**: Stats overview, progress bar chart, all prediction cards, latest summary
- **Predictions list**: Filter by category, sort by progress/status
- **Prediction detail**: Evidence timeline with links, sentiment badges, progress ring
- **Summaries**: Weekly / Quarterly / Annual AI-generated markdown reports
- **Scan**: One-click or per-prediction Gemini scan with Google Search grounding
- **Cron**: Auto-scan + weekly summary every Monday at 9am UTC

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/predictions` | List all predictions |
| POST | `/api/predictions` | Create a prediction |
| GET | `/api/predictions/[id]` | Get prediction + evidence |
| PUT | `/api/predictions/[id]` | Update prediction |
| DELETE | `/api/predictions/[id]` | Delete prediction |
| POST | `/api/scan` | Scan all (or `{prediction_id}` for one) |
| GET | `/api/summaries` | List summaries (optional `?type=weekly`) |
| POST | `/api/summaries/generate` | Generate summary (`{type}`) |
| POST | `/api/init` | Initialize DB + seed data |
| GET | `/api/cron/weekly` | Cron endpoint (secured by `CRON_SECRET`) |

## Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add a **Postgres** database in Vercel Storage
4. Set env vars: `GEMINI_API_KEY`, `CRON_SECRET`, `NEXT_PUBLIC_URL`
5. Deploy — cron job runs automatically every Monday

## Predictions Tracked

1. World Models Breakthrough
2. Non-Language Model Growth
3. Distributed Learning & Agent Flywheel
4. Convergence: AI + Control Theory + Formal Methods
5. Abstraction of Prompt Engineering
6. New App Distribution via Vibe-Coding
7. Beyond Source-Code Versioning
8. AI-Generated Content Raises Quality Bar
9. Intelligence Moves to Physical World
10. Agent Certifications Emerge
11. Market Correction for AI Hype *(hope)*
12. Regulate M&A Structures in AI *(hope)*
13. Apple + OpenAI Strategic Merger *(bonus)*
