# Cloud & DevOps Freelance Portfolio

An independent Cloud & DevOps engineer portfolio built with **Astro**, **Tailwind CSS**, **TypeScript** (strict mode), **MDX Content Collections**, and an **automated client review sync pipeline**.

> **Note on placeholder content:** The default engineer persona (`Daniel Hale`), case study metrics, and seeded client reviews are realistic editable placeholders designed for immediate customization.

---

## Project Structure

```text
.
├── .github/workflows/
│   └── sync-reviews.yml        # Daily cron + manual trigger to sync reviews & open a PR
├── public/
│   ├── favicon.svg
│   ├── og-default.svg
│   └── robots.txt
├── scripts/
│   └── sync-reviews.ts         # Normalizes & Zod-validates reviews into src/data/reviews.json
├── src/
│   ├── components/             # UI sections, ThemeToggle, ArchitectureDiagram, ContactSection
│   ├── config/site.ts          # Profile bio, services, core stack, outcomes, FAQs, contact config
│   ├── content/
│   │   ├── case-studies/       # MDX case studies with frontmatter metrics & diagrams
│   │   └── writing/            # Optional engineering notes (MDX)
│   ├── content.config.ts       # Astro Content Layer Zod schemas
│   ├── data/reviews.json       # Seeded & auto-synced client testimonials
│   ├── layouts/BaseLayout.astro
│   ├── lib/reviews.ts          # Shared Zod schema for reviews.json + sync script
│   ├── pages/                  # /, /case-studies, /case-studies/[slug], /about, /contact, /writing
│   └── styles/global.css       # Tailwind v4 theme variables & editorial prose styles
└── .env.example
```

---

## Quick Start

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — Start local Astro dev server
- `npm run build` — Build static production output to `dist/` (includes `sitemap-index.xml`)
- `npm run preview` — Preview the built `dist/` folder locally
- `npm run check` — Run Astro & TypeScript diagnostics
- `npm run sync:reviews` — Run the automated client review sync script

---

## Customizing Your Portfolio

### 1. Profile, Services, Stack & FAQs
Edit `src/config/site.ts` to update:
- Name, availability badge, email, Cal.com/Calendly scheduling URL, GitHub/LinkedIn links
- Hero outcome metrics (`HERO_OUTCOMES`)
- Services & engagement models (`SERVICES`)
- Core stack badges (`CORE_STACK`)
- Prospective client FAQs (`CLIENT_FAQS`)

### 2. Contact Form Endpoint
Copy `.env.example` to `.env` and set `PUBLIC_CONTACT_FORM_ENDPOINT` to your Formspree, Web3Forms, or custom Resend endpoint:

```env
PUBLIC_CONTACT_FORM_ENDPOINT=https://formspree.io/f/your-form-id
```

If using Web3Forms, also set `PUBLIC_WEB3FORMS_ACCESS_KEY`.

### 3. Adding MDX Case Studies
Create a new `.mdx` file under `src/content/case-studies/` matching the Zod schema in `src/content.config.ts`:

```mdx
---
title: 'Your Case Study Title'
clientType: 'Series A SaaS'
role: 'Lead Cloud Consultant'
timeline: '4 weeks'
stack: ['AWS EKS', 'Terraform', 'GitHub Actions']
tags: ['AWS', 'Kubernetes', 'Terraform']
summary: 'Concise 1–2 sentence summary of problem and outcome.'
metrics:
  - label: 'Monthly Spend'
    value: '-35%'
    note: 'Before -> After context'
featured: true
publishedAt: 2026-12-01
placeholderNote: false
---

## Context & Problem
...
```

> **Note:** Astro 7 uses `src/content.config.ts` (Content Layer API with `glob()` loader). If you add new `tags`, you can also include them in `CASE_STUDY_TAGS` inside `src/content.config.ts` so they appear in the `/case-studies` filter bar.

---

## Automated Review Sync Pipeline

`scripts/sync-reviews.ts` fetches reviews from your configured source, normalizes fields, validates them against `ReviewsFileSchema` (`src/lib/reviews.ts`), and writes `src/data/reviews.json`.

### Supported Sources (`REVIEW_SOURCE`)
- `webhook`: Fetches JSON from `REVIEW_WEBHOOK_URL` (optional `REVIEW_WEBHOOK_TOKEN` Bearer header).
- `google`: Fetches reviews from Google Places API v1 using `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID`.
- `clutch`: Fetches JSON from `CLUTCH_PROFILE_URL` (optional `CLUTCH_API_TOKEN`).
- `linkedin`: Reads a local JSON export from `LINKEDIN_EXPORT_PATH` (default `data/linkedin-recommendations.json`).

### Graceful Fallback
If credentials are missing, the upstream endpoint fails, or zero valid reviews are returned, `scripts/sync-reviews.ts` logs a warning and **leaves the existing `src/data/reviews.json` untouched** with exit code `0`, so CI builds never break.

### GitHub Actions Automation
`.github/workflows/sync-reviews.yml` runs daily at `06:00 UTC` (and via manual `workflow_dispatch`). To enable it:
1. Set `REVIEW_SOURCE` in **Repository Variables**.
2. Add the matching credentials (`REVIEW_WEBHOOK_URL`, `GOOGLE_PLACES_API_KEY`, etc.) in **Repository Secrets**.
3. Ensure GitHub Actions has permission to create Pull Requests (`Settings -> Actions -> General -> Workflow permissions`).
