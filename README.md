# Niche Directory Template

A production-ready template for building SEO-optimized niche service directories. Built with Next.js 15, Drizzle ORM, Neon/PostGIS, and Tailwind CSS 4.

## What's Included
- Directory pages (Homepage -> State -> City -> Business Listing)
- PostGIS proximity search with radius selector
- JWT auth + contractor claim flow + dashboard
- Lead capture with email notifications (Resend)
- SEO infrastructure (dynamic sitemap, JSON-LD, meta tags, breadcrumbs)
- ISR with Render persistent disk support
- Playwright E2E test patterns
- CSV import pipeline with deduplication

## Quick Start
1. Click "Use this template" on GitHub
2. Clone your new repo
3. `npm install`
4. Copy `.env.example` to `.env` and fill in your values
5. Customize (see below)

## What to Customize
- `src/lib/config.ts` -- Site name, description, service type
- `src/app/globals.css` -- Brand colors (navy = primary dark, amber = accent)
- `src/db/seed/taxonomy.ts` -- Your niche's service categories and services
- `src/db/seed/businesses.ts` -- Your seed data and certifications
- `src/lib/constants.ts` -- Service category icons, trust signals
- `src/lib/content.ts` -- State/city description templates
- `src/lib/articles.ts` -- Consumer protection articles
- `src/components/icons/SiteIcon.tsx` -- Your brand icon
- `src/components/layout/Header.tsx` -- Header branding (update HEADER_SITE_NAME)
- `src/components/layout/Footer.tsx` -- Footer branding
- `src/components/directory/TrustBar.tsx` -- Trust signal labels
- `src/components/directory/ServicesByCategory.tsx` -- Category display order
- `src/components/ui/CategoryBadge.tsx` -- Primary category logic
- `src/components/ui/CertificationBadge.tsx` -- Certification org color mapping
- `public/` -- Favicon, OG images, category icons

## Tech Stack
- **Framework:** Next.js 15 (App Router) + React 19
- **Database:** PostgreSQL via Neon serverless + PostGIS
- **ORM:** Drizzle ORM
- **Styling:** Tailwind CSS 4
- **Auth:** JWT (jose + bcryptjs)
- **Email:** Resend
- **Hosting:** Render (with ISR cache persistence)
- **Testing:** Playwright

## Architecture Decisions
- All public pages are server components (zero JS for SEO)
- Defense-in-depth auth (middleware for UX, server-side guards for security)
- Stateless JWT sessions (30-day httpOnly cookie)
- PostGIS for proximity search (native to Neon)
- ISR with persistent disk on Render for cache durability
- Non-httpOnly cookie for Header login state detection (client component)

## Database Setup
1. Create a Neon database with PostGIS enabled
2. Set `DATABASE_URL` in `.env`
3. Run `npm run db:push` to apply the schema
4. Run `npm run db:seed` to seed with example data

## Deployment
Designed for Render with standalone output mode. Set environment variables and deploy.

## License
MIT
