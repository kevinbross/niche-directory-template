import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPattern } from '@/components/ui/HeroPattern';
import { Breadcrumbs } from '@/components/directory/Breadcrumbs';
import { buildCanonicalUrl, defaultOpenGraph } from '@/lib/seo';
import { ALLOW_INDEXING, SITE_NAME, SERVICE_TYPE } from '@/lib/config';
import { getAllArticles } from '@/lib/articles';

export async function generateMetadata(): Promise<Metadata> {
  const title = `Consumer Protection Articles & Guides | ${SITE_NAME}`;
  const description =
    `Expert guides on industry safety, common scams, and how to find a trustworthy ${SERVICE_TYPE} professional. Protect yourself with knowledge from ${SITE_NAME}.`;

  return {
    title,
    description,
    alternates: {
      canonical: buildCanonicalUrl('articles'),
    },
    openGraph: {
      ...defaultOpenGraph,
      title,
      description,
      url: buildCanonicalUrl('articles'),
    },
    ...(!ALLOW_INDEXING && { robots: { index: false, follow: false } }),
  };
}

export default function ArticlesPage() {
  const articles = getAllArticles();

  return (
    <main>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-navy-dark via-navy to-navy-light py-12 sm:py-16">
        <HeroPattern />
        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <Breadcrumbs
            items={[{ label: 'Home', href: '/' }, { label: 'Articles' }]}
          />
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Consumer Protection &amp; Industry Guides
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-white/70">
            {/* TODO: Customize article section description for your niche */}
            Practical guides to help consumers avoid scams, understand
            industry credentials, and make informed decisions.
          </p>
        </div>
      </section>

      {/* Article Cards */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <div className="space-y-4">
          {articles.map((article) => (
            <Link
              key={article.slug}
              href={`/articles/${article.slug}`}
              className="block rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <span className="rounded-full bg-amber/10 px-2 py-0.5 font-medium text-amber-dark">
                  {article.category}
                </span>
                <span>{article.readingTime}</span>
              </div>
              <h2 className="mt-2 text-lg font-bold text-text-heading sm:text-xl">
                {article.title}
              </h2>
              <p className="mt-2 text-sm text-text-body leading-relaxed">
                {article.excerpt}
              </p>
              <span className="mt-3 inline-block text-sm font-medium text-amber hover:text-amber-dark">
                Read article &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
