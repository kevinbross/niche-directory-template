import type { ReactNode } from 'react';
import Link from 'next/link';
import { IconContainer } from '@/components/ui/IconContainer';

interface ServiceCategoryCardProps {
  name: string;
  slug: string;
  icon: ReactNode;
  businessCount: number;
}

export function ServiceCategoryCard({
  name,
  slug,
  icon,
  businessCount,
}: ServiceCategoryCardProps) {
  return (
    <Link href={`/search?service=${encodeURIComponent(slug)}`} className="group block rounded-xl border border-gray-200 border-l-4 border-l-transparent bg-white p-6 text-center transition-all duration-200 hover:border-amber hover:border-l-amber hover:bg-amber-50 hover:shadow-md">
      <div className="flex justify-center">
        <IconContainer size="lg" className="bg-gradient-to-br from-amber-50 to-white group-hover:ring-2 group-hover:ring-amber/10 transition-all duration-200">
          {icon}
        </IconContainer>
      </div>
      <h3 className="mt-3 text-base font-semibold text-text-heading">{name}</h3>
      <p className="mt-1 text-xs text-text-muted">
        {businessCount} verified pros
      </p>
    </Link>
  );
}
