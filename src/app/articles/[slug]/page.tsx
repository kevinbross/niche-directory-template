import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { ArticleCTA } from '@/components/articles/ArticleCTA';
import {
  buildCanonicalUrl,
  defaultOpenGraph,
  buildArticleJsonLd,
} from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME } from '@/lib/config';
import {
  getArticleBySlug,
  getAllArticleSlugs,
  getAllArticles,
} from '@/lib/articles';

export async function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  return {
    title: article.metaTitle,
    description: article.metaDescription,
    alternates: {
      canonical: buildCanonicalUrl('articles', article.slug),
    },
    openGraph: {
      ...defaultOpenGraph,
      title: article.metaTitle,
      description: article.metaDescription,
      url: buildCanonicalUrl('articles', article.slug),
      type: 'article',
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

function getRelatedArticles(currentSlug: string) {
  return getAllArticles()
    .filter((a) => a.slug !== currentSlug)
    .slice(0, 3);
}

// ── Article Content Components ──────────────────────────────────────────────
// TODO: Add a case for each article slug defined in src/lib/articles.ts
// Each article is a React component that returns the article body HTML.

function getArticleContent(slug: string) {
  switch (slug) {
    case 'how-to-avoid-scams':
      return <ArticleHowToAvoidScams />;
    default:
      return null;
  }
}

// ── Example Article: How to Avoid Common Scams ─────────────────────────────
// TODO: Replace with your niche's consumer protection articles

function ArticleHowToAvoidScams() {
  return (
    <div className="space-y-6 text-text-body leading-relaxed">
      <p>
        Finding a trustworthy professional should not require detective work.
        Unfortunately, every industry has its share of bad actors. Here is how
        to protect yourself from the most common scams.
      </p>

      <h2 className="text-xl font-bold text-text-heading sm:text-2xl">
        Red Flag #1: Prices That Are Too Good to Be True
      </h2>
      <p>
        If someone offers a service at a fraction of the going rate, ask
        yourself how they plan to make money. Often, a low introductory price
        is a gateway to high-pressure upselling once they are in your home.
      </p>

      <h2 className="text-xl font-bold text-text-heading sm:text-2xl">
        Red Flag #2: High-Pressure Sales Tactics
      </h2>
      <p>
        Any company that will not let you think overnight, get a second
        opinion, or provide a written estimate is not acting in your interest.
        Legitimate professionals understand that informed customers make the
        best clients.
      </p>

      <h2 className="text-xl font-bold text-text-heading sm:text-2xl">
        Red Flag #3: No Verifiable Credentials
      </h2>
      <p>
        Ask for proof of licensing, insurance, and industry certifications.
        A legitimate professional will have these readily available and will
        not be offended that you asked.
      </p>

      <h2 className="text-xl font-bold text-text-heading sm:text-2xl">
        How to Protect Yourself
      </h2>
      <ul className="ml-4 list-disc space-y-2 pl-4">
        <li>Always get at least two or three estimates before committing.</li>
        <li>Check credentials independently &mdash; do not take their word for it.</li>
        <li>Never pay the full amount upfront. A reasonable deposit is normal; full payment before work begins is not.</li>
        <li>Get everything in writing: scope of work, timeline, and total cost.</li>
        <li>Trust your instincts. If something feels off, it probably is.</li>
      </ul>
    </div>
  );
}

// ── Article Detail Page ─────────────────────────────────────────────────────

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const content = getArticleContent(slug);
  if (!content) notFound();

  const relatedArticles = getRelatedArticles(slug);

  const jsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.metaDescription,
    slug: article.slug,
    publishDate: article.publishDate,
    updatedDate: article.updatedDate,
    author: article.author,
  });

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Articles', href: '/articles' },
              { label: article.title },
            ]}
          />
          <div className="flex items-center gap-3 text-xs text-white/60">
            <span className="rounded-full bg-amber/20 px-2 py-0.5 font-medium text-amber-light">
              {article.category}
            </span>
            <span>{article.readingTime}</span>
            <span>{article.publishDate}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-sm text-white/60">
            By {article.author}
          </p>
        </div>
      </section>

      {/* Article Body */}
      <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        {content}

        {/* CTA */}
        <div className="mt-12">
          <ArticleCTA />
        </div>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="border-t border-gray-200 bg-gray-warm py-12">
          <div className="mx-auto max-w-4xl px-4">
            <h2 className="text-xl font-bold text-text-heading">
              Related Articles
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((related) => (
                <Link
                  key={related.slug}
                  href={`/articles/${related.slug}`}
                  className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <span className="text-xs font-medium text-amber-dark">
                    {related.category}
                  </span>
                  <h3 className="mt-1 font-semibold text-text-heading">
                    {related.title}
                  </h3>
                  <p className="mt-2 text-sm text-text-muted line-clamp-2">
                    {related.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
