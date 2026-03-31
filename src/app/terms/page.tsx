import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING ,SITE_NAME } from '@/lib/config';

export async function generateMetadata(): Promise<Metadata> {
  const title = `Terms of Service | ${SITE_NAME}`;
  const description =
    'Terms of Service for SITE_NAME, the trusted directory for service professionals.';

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl('terms'),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl('terms'),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default function TermsOfServicePage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Terms of Service' },
            ]}
          />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            The rules and guidelines for using the directory.
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <p className="text-sm text-text-light">
          Effective date: March 1, 2026
        </p>

        {/* Introduction */}
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-text-heading">Introduction</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              Welcome to our directory. By accessing or using our website at
              yourdomain.com, you agree to be bound by these Terms of
              Service (&ldquo;Terms&rdquo;). If you do not agree to these Terms,
              please do not use the site.
            </p>
          </div>
        </section>

        {/* Service Description */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            What the directory Is
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              the directory is a directory that lists service
              service professionals across the United States. We verify
              credentials and provide a way for homeowners to find and contact
              qualified professionals in their area.
            </p>
            <p>
              <strong>
                the directory is not a service contractor.
              </strong>{' '}
              We do not perform inspections, repairs, installations, or any
              other service work. We are a directory and lead
              referral service only.
            </p>
          </div>
        </section>

        {/* No Guarantee */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            No Guarantee of Work Quality
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              While we verify that listed professionals hold the certifications,
              licenses, and credentials they claim, we do not guarantee the
              quality of any work performed by a listed professional. Credential
              verification confirms that a professional has met certain
              industry or government standards &mdash; it is not a warranty of
              workmanship, timeliness, or customer satisfaction.
            </p>
            <p>
              Any agreement for services is solely between you and the
              professional you contact. the directory is not a party to that
              agreement and has no responsibility for the outcome.
            </p>
          </div>
        </section>

        {/* Lead Forms */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Lead Form Submissions
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              When you submit a contact form on the directory, we transmit your
              information to the specific business you selected. We are acting
              as a communication conduit &mdash; we are not a party to any
              agreement, transaction, or arrangement that may result from your
              inquiry.
            </p>
            <p>
              Your contact information is sent to only the business you chose.
              We do not distribute your information to multiple contractors or
              sell leads.
            </p>
          </div>
        </section>

        {/* Contractor Accounts */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Contractor Accounts
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              Professionals who claim a listing on the directory are responsible
              for the accuracy of the information they provide. This includes
              business contact details, service descriptions, certifications,
              and licensing information.
            </p>
            <p>
              By claiming a listing, you represent that you are authorized to act
              on behalf of the listed business and that the information you
              provide is truthful and current. We reserve the right to remove or
              suspend any listing that contains inaccurate, misleading, or
              fraudulent information.
            </p>
          </div>
        </section>

        {/* Prohibited Use */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Prohibited Use
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>You agree not to:</p>
            <ul className="list-disc space-y-1 pl-6">
              <li>
                Scrape, crawl, or programmatically extract data from
                the directory without written permission
              </li>
              <li>
                Submit false or misleading information through lead forms or
                account registration
              </li>
              <li>
                Impersonate another person or business, or misrepresent your
                affiliation with a business
              </li>
              <li>
                Use the site to harass, spam, or send unsolicited
                communications to listed professionals
              </li>
              <li>
                Attempt to interfere with the proper functioning of the site,
                including introducing malware or conducting denial-of-service
                attacks
              </li>
              <li>
                Post fake reviews or ratings (when review features are
                available)
              </li>
            </ul>
            <p>
              We reserve the right to block access or remove content from anyone
              who violates these terms.
            </p>
          </div>
        </section>

        {/* Intellectual Property */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Intellectual Property
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              The the directory name, logo, design, and original content are
              owned by the site operator. Business listing information is provided
              by the respective businesses and public data sources. You may not
              reproduce, distribute, or create derivative works from our site
              content without written permission.
            </p>
          </div>
        </section>

        {/* Limitation of Liability */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Limitation of Liability
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              To the fullest extent permitted by law, the directory and its
              owners, employees, and affiliates shall not be liable for any
              indirect, incidental, special, consequential, or punitive damages
              arising from your use of the site, your interactions with listed
              professionals, or any services performed by those professionals.
            </p>
            <p>
              The site is provided &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; without warranties of any kind, whether express
              or implied, including but not limited to warranties of
              merchantability, fitness for a particular purpose, or
              non-infringement.
            </p>
          </div>
        </section>

        {/* Indemnification */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Indemnification
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              You agree to indemnify and hold harmless SITE_NAME, its
              owners, employees, and affiliates from any claims, damages,
              losses, or expenses (including reasonable attorney&apos;s fees)
              arising from your use of the site, your violation of these Terms,
              or your interactions with any professional listed on the site.
            </p>
          </div>
        </section>

        {/* Governing Law */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Governing Law
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              These Terms are governed by and construed in accordance with the
              laws of the State of New Jersey, without regard to its conflict of
              law principles. Any disputes arising under these Terms shall be
              resolved in the courts located in the State of New Jersey.
            </p>
          </div>
        </section>

        {/* Changes */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">
            Changes to These Terms
          </h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              We may update these Terms from time to time. When we do, we will
              revise the effective date at the top of this page. Your continued
              use of the directory after changes are posted constitutes your
              acceptance of the updated Terms.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold text-text-heading">Contact Us</h2>
          <div className="mt-4 space-y-4 text-text-body leading-relaxed">
            <p>
              If you have questions about these Terms, contact us at{' '}
              <Link
                href="mailto:legal@yourdomain.com"
                className="text-amber hover:underline"
              >
                legal@yourdomain.com
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
