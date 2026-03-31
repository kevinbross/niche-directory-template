import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface CityCardProps {
  name: string;
  slug: string;
  stateSlug: string;
  businessCount: number;
}

export function CityCard({ name, slug, stateSlug, businessCount }: CityCardProps) {
  return (
    <Link
      href={`/${stateSlug}/${slug}`}
      className="group flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm hover:border-amber hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <div>
        <h3 className="text-base font-semibold text-text-heading">{name}</h3>
        <p className="mt-1 text-base font-bold text-amber">
          {businessCount} {businessCount === 1 ? 'pro' : 'pros'}
        </p>
        {businessCount >= 10 && (
          <div className="mt-2 h-1 w-8 rounded-full bg-amber/40" />
        )}
      </div>
      <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-amber transition-colors" />
    </Link>
  );
}
