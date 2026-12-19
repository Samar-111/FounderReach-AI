# FounderReach AI

**Find the right founders. Build meaningful connections. Get closer to your next opportunity.**

FounderReach AI is an open-source, safety-first AI cold-outreach platform for discovering and contacting founders of Indian startups. Inspired by the clarity and usability of Mapped (`mpped.com`), it combines local resume parsing, an explainable 5-factor founder matching engine, factually grounded cold email generation, transparent email verification, and an outreach tracker—built without paid APIs.

**LIVE DEMO: https://cold-emailing-tool.vercel.app/

---

**SCREENSHOTS
<img width="1917" height="967" alt="Screenshot 2026-12-09 192538" src="https://github.com/user-attachments/assets/1f39909a-0b48-4222-9d24-5baf7ace539a" />
<img width="1917" height="966" alt="Screenshot 2026-12-09 192657" src="https://github.com/user-attachments/assets/c16b2762-30b3-429a-9c6c-ffaa5318c4f1" />
<img width="1917" height="970" alt="Screenshot 2026-12-09 192721" src="https://github.com/user-attachments/assets/88ff1ef7-9ef7-4754-a4d4-be78d424b668" />

---

## Core Features

- **Public Homepage (`/`), Sign In (`/login`), & Onboarding (`/signup`)**: Editorial landing experience with interactive product previews, animated ambient backgrounds, local workspace login, and quick access to the pre-seeded demo profile (**Samar Anand**).
- **Dashboard Overview (`/dashboard`)**: Live profile completion, database counts, outreach pipeline summary, top recommended founders, recently saved founders, and upcoming follow-up reminders.
- **My Profile & Resume Onboarding (`/profile`)**: Drag-and-drop PDF/DOCX/TXT resume upload (local Python `pdfplumber`/`pypdf`/`python-docx` with Node `pdf-parse`/`mammoth` fallback) into an editable confirmation workflow.
- **Discover Founders (`/discover`)**: Search, multi-facet filter (industry, city, minimum match score), sort, grid/list toggle, paginate, save, or dismiss across **176 founders** from **90 Indian startups**.
- **Founder Profile & Match Explanation (`/founders/[id]`)**: Displays *"Why this founder is relevant to you"* with a 100-point breakdown (`Skill 30%`, `Domain 25%`, `Projects & Experience 20%`, `Role 15%`, `Location & Stage 10%` + TF-IDF cosine similarity), verified source links, and live DNS MX & syntax checking.
- **Email Drafts Studio (`/drafts`)**: 3-pane composition studio with tone controls (`Professional`, `Friendly`, `Direct`), highlighted connection sentence, grounded `Why this email feels personal` verification chips, word-count guide (80–130 words), copy-to-clipboard, `mailto:` handoff, and strictly gated own-email SMTP test preview.
- **Outreach Tracker (`/tracker`)**: Manage outreach statuses (`Draft`, `Reviewed`, `Test Sent`, `Ready to Send`, `Contacted`, `Replied`, `Follow-up Needed`, `Not Interested`), notes, and follow-up dates.
- **Startup Database Explorer (`/database`)**: Browse all 90+ Indian startups, view completeness scores and verification labels, add startups manually (with duplicate prevention), and import/export CSV datasets.
- **Settings (`/settings`)**: Live inspection of local Ollama connection, SMTP test-send configuration, and dataset verification metrics.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Lucide React, Framer Motion, Recharts
- **Backend:** Next.js API Routes, Zod validation, Node `dns/promises`, Nodemailer
- **Database:** SQLite via Prisma ORM (portable to PostgreSQL / Supabase via `DATABASE_URL`)
- **Resume Parsing:** Python (`pdfplumber`, `pypdf`, `python-docx`) + Node.js (`pdf-parse`, `mammoth`)
- **AI / Matching:** Deterministic weighted scoring + TF-IDF cosine similarity + optional local Ollama (`llama3.2`) with deterministic email generation fallback
- **Testing:** Vitest

---

## Architecture

FounderReach AI is organized as a modular monolithic **Next.js 15 App Router** application backed by **PostgreSQL** via **Prisma ORM**, pairing local document-parsing and matching engines with an interactive editorial UI.

### High-Level System Diagram

```mermaid
flowchart TB
  subgraph Client["Client Layer (Next.js App Router + React 19)"]
    Public["Public Pages<br/>/ , /login , /signup"]
    Workspace["Workspace Pages<br/>/dashboard , /profile , /discover , /saved<br/>/founders/[id] , /drafts , /tracker , /database , /settings"]
    Onboarding["OnboardingContext<br/>(6-step shared state & session sync)"]
    Motion["UI, Framer Motion & Ambient Background System"]
  end

  subgraph API["Next.js API Layer (src/app/api/* — Zod Validated)"]
    AuthAPI["/api/auth & /api/overview & /api/settings"]
    ProfileAPI["/api/profile & /api/resume/parse"]
    DiscoveryAPI["/api/founders/* & /api/startups/*"]
    OutreachAPI["/api/emails/* & /api/outreach/*"]
  end

  subgraph Engines["Domain Engines (src/lib/* & python/*)"]
    Parser["Resume Parser<br/>Python (pdfplumber / pypdf / python-docx)<br/>+ Node fallback (pdf-parse / mammoth)"]
    Matcher["Hybrid Matching Engine<br/>5-Factor Weights (30/25/20/15/10)<br/>+ TF-IDF Cosine Similarity"]
    EmailGen["Cold Email Engine<br/>Optional Local Ollama (llama3.2)<br/>+ Deterministic Fact-Grounded Fallback"]
    Verifier["Email Checker<br/>Regex + Disposable Check + dns.resolveMx"]
  end

  subgraph Data["Persistence Layer (Prisma ORM -> PostgreSQL)"]
    ProfileModels["Profile: User, UserProfile, Education,<br/>Experience, Project, Skill"]
    StartupModels["Directory: Startup, Founder,<br/>FounderSource, FounderEmail"]
    WorkflowModels["Outreach: Match, SavedFounder,<br/>EmailDraft, Outreach, FollowUp"]
  end

  Client --> API
  ProfileAPI --> Parser
  ProfileAPI --> Matcher
  DiscoveryAPI --> Matcher
  DiscoveryAPI --> Verifier
  OutreachAPI --> EmailGen
  API --> Data
```

### Core Architectural Flows

1. **Session & Profile Onboarding (`/login`, `/signup`, `/profile`)**
   - `POST /api/auth` issues an `httpOnly` session cookie isolating each user's workspace from the pre-seeded demo profile.
   - `POST /api/resume/parse` accepts PDF/DOCX/TXT files (`<= 5 MB`), computes a SHA-256 hash, extracts text via `python/parse_resume.py` (with pure-Node `pdf-parse` / `mammoth` fallback for serverless environments), detects low-text scanned PDFs, and returns uncached structured fields (`Cache-Control: no-store`).
   - `OnboardingContext` preserves extracted and edited state across all 6 onboarding steps before `PUT /api/profile` persists relational records and automatically runs `recomputeUserMatches`.

2. **Explainable Founder Matching (`src/lib/matching.ts`, `src/lib/recompute-matches.ts`)**
   - Scores every user–founder pair on a deterministic **100-point rubric**: Skills (`30%`), Domain (`25%`), Experience & Projects (`20%`), Role (`15%`), and Location & Stage (`10%`), blended with TF-IDF cosine similarity.
   - Stores itemized sub-scores and grounded `overlapFacts` / `reasons` in the `Match` table so every recommendation is auditable on `/discover` and `/founders/[id]`.

3. **Fact-Grounded Email Generation & Safety Controls (`src/lib/email-generator.ts`, `src/lib/email-verification.ts`)**
   - Builds cold email drafts from verified profile fields, matched startup attributes, and `overlapFacts`, optionally phrased via local **Ollama** or a deterministic multi-tone fallback (`concise`, `technical`, `curious`, `professional`, `friendly`, `direct`).
   - Email checks validate syntax, disposable domains, and live DNS MX records (`dns/promises`) without mailbox probing.
   - `POST /api/emails/test-send` enforces a hard guard allowing SMTP delivery **only** to the authenticated user's own `UserProfile.email`.

### Database Schema (15 Relational Models)

Defined in [prisma/schema.prisma](./prisma/schema.prisma) for PostgreSQL (`DATABASE_URL` pooled + `DIRECT_URL` direct):

| Domain | Models | Responsibility |
| :--- | :--- | :--- |
| **User & Profile** | `User`, `UserProfile`, `Education`, `Experience`, `Project`, `Skill` | Session user, parsed resume metadata, preferences, education, work history, projects, and categorized skills |
| **Startup Catalog** | `Startup`, `Founder`, `FounderSource`, `FounderEmail` | Researched Indian startups, founder profiles, source attribution links, and email syntax/MX verification records |
| **Matching & Outreach** | `Match`, `SavedFounder`, `EmailDraft`, `Outreach`, `FollowUp` | Per-user explainable scores, bookmarks/notes, grounded drafts, pipeline stage tracking, and follow-up reminders |

### Project Structure

```text
.
├── data/                         # Seed datasets (indian_startups.json, indian_startups.csv)
├── docs/                         # Architecture, data sourcing, methodology & verification docs
├── prisma/
│   ├── schema.prisma             # 15-model PostgreSQL schema
│   └── seed.ts                   # Seeds startups, founders, emails, matches & demo profile
├── python/
│   └── parse_resume.py           # Local PDF/DOCX extraction helper
├── src/
│   ├── app/
│   │   ├── api/                  # REST endpoints (auth, overview, profile, resume, founders, emails, outreach, startups, settings)
│   │   ├── dashboard/            # Overview dashboard
│   │   ├── discover/             # Search, filter & ranked founder discovery
│   │   ├── founders/[id]/        # Founder detail, match breakdown & MX verify
│   │   ├── drafts/               # 3-pane AI cold email composer studio
│   │   ├── tracker/              # Outreach status & follow-up tracker
│   │   ├── database/             # Startup catalog explorer & CSV import/export
│   │   ├── profile/              # 6-step resume onboarding & profile editor
│   │   ├── saved/                # Saved founders list & notes
│   │   ├── settings/             # Ollama, SMTP & dataset status inspection
│   │   └── (page|login|signup)/  # Public landing page & workspace auth routes
│   ├── components/
│   │   ├── background/           # Multi-layer animated ambient background system
│   │   ├── landing/              # Interactive homepage walkthrough previews
│   │   ├── profile/              # Shared 6-step OnboardingContext provider
│   │   └── (AppShell|Badges|motion|ui).tsx
│   └── lib/                      # DB client, matching, email generation/verification, resume parsing, types
└── tests/
    └── core.test.ts              # Vitest unit tests for matching, parsing & email logic
```

For API endpoint contracts and deeper security details, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 20+ and `pnpm` (or `npm`)
- Python 3.10+ (optional; enhances PDF/DOCX extraction via `python/parse_resume.py`, with automatic Node fallback)

### 2. Clone & Install
```bash
git clone https://github.com/Samar-111/-cold-emailing-tool.git
cd -cold-emailing-tool
pnpm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Set your PostgreSQL connection strings in `.env` (for example, a free **Neon** database):
- `DATABASE_URL` — Pooled PostgreSQL connection string (`-pooler`)
- `DIRECT_URL` — Direct PostgreSQL connection string (for `prisma db push`)
- `OLLAMA_BASE_URL` / `OLLAMA_MODEL` — optional local Ollama for email phrasing
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — strictly for **own-email test previews**

### 4. Initialize & Seed Database
```bash
pnpm exec prisma generate
pnpm run db:push
pnpm run db:seed
```
This seeds **90 Indian startups**, **176 founders**, verified source & email status records, pre-computed match scores, and the editable demo profile.

### 5. Run Locally
```bash
pnpm dev
```
Open `http://localhost:3000`.

### 6. Run Tests & Production Build
```bash
pnpm test
pnpm run build
pnpm start
```

---

## Deployment Instructions (Vercel / Free Hosting)

1. Provision a free PostgreSQL database on **Supabase** or **Neon** (SQLite local files are ephemeral on serverless hosts).
2. Update `prisma/schema.prisma` datasource `provider = "postgresql"` if deploying to Postgres, and set `DATABASE_URL` in your hosting environment variables.
3. Run `npx prisma db push && npx tsx prisma/seed.ts` against the hosted database.
4. Deploy the Next.js app to **Vercel** (`vercel --prod`). Note: Pure Node `pdf-parse` and `mammoth` handle resume parsing automatically in serverless environments where Python is absent.

---

## Dataset & Email Verification Overview

- **Startups:** 90 active Indian startups across AI/ML, SaaS, Fintech, Developer Tools, B2B Technology, Edtech, Healthtech, E-commerce, and Climate Tech.
- **Founders:** 176 real founder records sourced from the public Y Combinator directory (`yc-oss` + `ycombinator.com/companies/<slug>`) and official startup websites.
- **Email Verification:**
  - `Publicly listed, not independently verified`: 56 records (64 public emails discovered on official sites)
  - `Inferred` (MX-checked domain pattern): 108 records
  - `Unknown`: 12 records
  - `Verified` (mailbox-verified): 0 (no probing or real outreach emails are sent)

---

## Documentation

- [docs/METHODOLOGY.md](./docs/METHODOLOGY.md) — Full product, data, matching, AI, cost, and trade-off methodology
- [docs/DATA_SOURCING.md](./docs/DATA_SOURCING.md) — Dataset breakdown, sources, and field verification audit
- [docs/EMAIL_VERIFICATION.md](./docs/EMAIL_VERIFICATION.md) — Email discovery, MX verification, and cost per 1,000 founders
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System architecture, database schema, and API reference

---

## Limitations & Safety Policy

- **No real founder emails are sent.** Only own-email SMTP test previews (if configured) and manual copy / `mailto:` workflows are supported.
- **Inferred emails are never labeled verified.**
- **Free technical checks (syntax + DNS MX)** confirm domain mail routing, not individual mailbox deliverability.
