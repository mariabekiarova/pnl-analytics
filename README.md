# P&L Financial Analytics
[![Portfolio quality checks](https://github.com/mariabekiarova/pnl-analytics/actions/workflows/playwright.yml/badge.svg)](https://github.com/mariabekiarova/pnl-analytics/actions/workflows/playwright.yml)

A personal software engineering portfolio project for tracking revenue and expenses, understanding profitability, and exploring financial forecasts and hypothetical business scenarios.

## Features

- Revenue and expense tracking, expense categories and category budgets
- Profit, profit margin and cost-to-revenue analysis
- Interactive charts, monthly comparisons and financial summaries
- Financial forecasting and what-if scenario analysis
- Rule-based insights and anomaly detection
- Email/password authentication and single-owner database authorization

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Next.js 16, TypeScript, Tailwind CSS, Recharts |
| Database and authentication | Supabase, PostgreSQL, Supabase Auth |
| Testing | Vitest, Playwright (Chromium) |
| Quality and automation | ESLint, TypeScript, npm audit, GitHub Actions |

## Architecture

```text
Next.js App Router / React dashboard
    |-- UI components and React hooks
    |-- Financial calculations and forecasting utilities
    |-- Supabase client -> Supabase Auth / PostgreSQL REST API
    |                    -> Row-Level Security policies
    `-- AI API routes (disabled in portfolio version)
```

Database access is restricted by PostgreSQL Row-Level Security (RLS) and owner-only policies in the configured private database. The login gate controls the browser interface; database policies, not the client-side gate, enforce database authorization.

## Quality checks

The locally verified test suite contains 29 project-specific automated tests:

| Test category | Passing tests |
| --- | ---: |
| Unit tests for financial metrics and edge cases | 13 |
| Browser smoke tests across application pages | 12 |
| Financial browser tests (summary, forecast, scenario planning) | 3 |
| Unauthenticated dashboard access test | 1 |
| **Total** | **29** |

The browser suite uses synthetic financial records and mocked authentication/API responses. It is not a live database integration or penetration test. The latest local production build and TypeScript check succeeded, and npm audit reported zero known dependency vulnerabilities at the time of verification (13 December 2026).

GitHub Actions is configured to run dependency installation, type checking, unit tests, production build, Chromium browser tests and a dependency audit. The Continuous Integration pipeline has been successfully executed on GitHub Actions.

## Run the automated tests locally

Requires Node.js 24 and npm.

```bash
npm ci --include=dev
npx playwright install chromium
npx vitest run utils/metrics.test.ts
npx playwright test --project=chromium
```

Stop any running Next.js development server before launching Playwright. The browser test configuration starts its own local server on port 3100 using fictional Supabase configuration and intercepted requests. No personal account, production database or paid AI API key is needed for these tests.

## Run the application with your own database

The live dashboard requires a separately configured Supabase project with the financial tables (`categories`, `category_budgets`, `costs`, `month_notes`, `revenues`), an authenticated owner account, and restrictive RLS policies. Complete fresh-database provisioning is not currently automated; the existing database was configured separately. The experimental collaboration migration is not a complete initial schema and is not required for the single-owner version.

Create a local `.env.local` file with your own Supabase project URL and publishable/anon key:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Never put a service-role key or private credentials in client-side environment variables or commit `.env.local`.

```bash
npm ci --include=dev
npm run dev
```

Open `http://localhost:3000/dashboard` and sign in with the account configured in your own Supabase project. Do not use real financial records in a public demo.

## AI integration and scope

An earlier implementation prepared server-side Anthropic Claude API integration for financial advice and report generation. The original implementation is retained as reference examples in `docs/ai-integration/`. Live AI endpoints are intentionally disabled in this portfolio version, the Anthropic SDK has been removed, and live AI generation has not been verified. The financial calculations and forecasts do not require paid AI tokens.

This is a single-owner portfolio application, not a production-ready multi-tenant financial service. A public deployment and live AI functionality are outside the current scope.

