import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SERVICE_TYPE, CONTACT_EMAIL } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const title = `About ${SITE_NAME} | Our Mission`;
  const description =
    `${SITE_NAME} is a trust-first directory for ${SERVICE_TYPE} professionals. Learn why we built a directory that verifies credentials before listing, not after complaints.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl('about'),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl('about'),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

// TODO: Replace the content below with your own story and mission statement.

export default function AboutPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'About' },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            About {SITE_NAME}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            Building trust in the {SERVICE_TYPE} industry, one verified
            professional at a time.
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        {/* Our Mission */}
        <section>
          <h2 className="text-2xl font-bold text-text-heading">Our Mission</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            {/* TODO: Replace with your niche-specific mission text */}
            <p>
              Finding a trustworthy {SERVICE_TYPE} professional is harder than it
              should be. Homeowners face an overwhelming mix of search results:
              certified professionals with decades of experience listed right
              alongside unlicensed operators who appeared overnight. There is no
              easy way to tell them apart.
            </p>
            <p>
              {SITE_NAME} was built to fix this. We created a specialized
              directory where every listed professional&apos;s credentials are
              transparent and verification is automatic. Our goal is simple:
              when a homeowner searches for help, they should be able to see
              exactly which certifications a company holds, whether their license
              is current, and how long they have been in business &mdash; before
              they ever pick up the phone.
            </p>
          </div>
        </section>

        {/* How We're Different */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            How We&apos;re Different
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              General home service directories list millions of businesses across
              hundreds of categories. That breadth comes at a cost: they cannot
              deeply verify credentials in any single trade. {SITE_NAME} takes a
              fundamentally different approach.
            </p>
          </div>
          <div className="mt-6 space-y-6">
            <div className="rounded-lg border border-gray-200 bg-gray-warm p-6">
              <h3 className="font-semibold text-text-heading">
                1. We verify before listing, not after complaints
              </h3>
              <p className="mt-2 text-text-body leading-relaxed">
                Most directories list anyone who signs up and only investigate
                when complaints pile up. We cross-reference certification
                databases, state licensing records, and business registrations
                before a professional appears in our directory. If we cannot
                verify credentials, the listing says so clearly.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-warm p-6">
              <h3 className="font-semibold text-text-heading">
                2. We specialize in one trade
              </h3>
              <p className="mt-2 text-text-body leading-relaxed">
                {/* TODO: Replace with your niche-specific specialization text */}
                By focusing on a single trade, we understand the certifications
                that matter, state-specific licensing requirements, and
                industry insurance standards. A general directory treats every
                contractor the same. We know the difference and verify
                accordingly.
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-warm p-6">
              <h3 className="font-semibold text-text-heading">
                3. We do not sell leads to multiple contractors
              </h3>
              <p className="mt-2 text-text-body leading-relaxed">
                On lead-generation platforms, your contact information gets
                sold to three, four, or five contractors who then compete to
                call you first. On {SITE_NAME}, the homeowner chooses which
                professional to contact. Your inquiry goes to one company
                &mdash; the one you selected &mdash; and no one else.
              </p>
            </div>
          </div>
        </section>

        {/* Who We Are */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">Who We Are</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            {/* TODO: Replace with your own founder story */}
            <p>
              {SITE_NAME} was built because no homeowner should have to become
              a detective just to find an honest professional. We spent hours
              vetting companies ourselves &mdash; cross-referencing reviews,
              checking licenses, comparing quotes &mdash; and realized there
              had to be a better way.
            </p>
            <p>
              Have questions or feedback?{' '}
              <Link
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-amber hover:underline"
              >
                Reach out anytime
              </Link>
              . We are building this directory for homeowners and professionals
              alike, and we want to hear from both.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
