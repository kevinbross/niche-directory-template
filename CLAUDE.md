# Niche Directory Template

## Overview
Generic template for building SEO-optimized niche service directories.
Derived from TrustedHearth (chimney/fireplace) and TrulyLevel (foundation repair) production builds.

## Tech Stack
- Next.js 15 App Router, React 19, TypeScript strict
- Tailwind CSS 4 (CSS-first config)
- Drizzle ORM + Neon serverless PostgreSQL + PostGIS 3.5
- JWT auth (jose + bcryptjs), defense-in-depth pattern
- Resend for email, Render for hosting

## Key Patterns
- All public pages are pure server components (zero client JS for SEO)
- ISR with persistent disk on Render
- PostGIS ST_DWithin for proximity search
- Middleware protects only /dashboard/:path* (never catch directory routes)
- Non-httpOnly cookie for Header login state detection
- Site branding driven by src/lib/config.ts (SITE_NAME, SERVICE_TYPE, etc.)

## Customization Points
See README.md for the full list of files to customize per niche.

## Directory Structure
- `src/app/` -- Next.js App Router pages
- `src/components/` -- React components (layout, directory, auth, ui, icons)
- `src/db/` -- Database schema, queries, seed data
- `src/lib/` -- Config, content generation, SEO, auth, email, articles
- `scripts/` -- Import and maintenance scripts
- `e2e/` -- Playwright E2E tests
- `drizzle/` -- Database migrations
- `public/` -- Static assets (favicon, icons, images)
