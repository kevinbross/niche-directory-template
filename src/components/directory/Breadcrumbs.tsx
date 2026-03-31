import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex items-center text-sm text-text-muted">
      {items.map((item, index) => (
        <span key={index} className="flex items-center">
          {index > 0 && <ChevronRight className="mx-1 inline h-3.5 w-3.5 text-gray-400" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-amber">
              {item.label}
            </Link>
          ) : (
            <span className="text-text-body">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
