import Link from 'next/link';
import { clsx } from 'clsx';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  extraParams?: Record<string, string>;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  extraParams,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageHref = (page: number) => {
    const params = new URLSearchParams(extraParams);
    if (page > 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-text-body hover:bg-gray-50 transition-colors"
        >
          Previous
        </Link>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={pageHref(p)}
          aria-current={p === currentPage ? 'page' : undefined}
          className={clsx(
            'rounded-lg px-3 py-2 text-sm',
            p === currentPage
              ? 'bg-navy font-medium text-white shadow-sm'
              : 'border border-gray-200 font-medium text-text-body hover:bg-gray-50 transition-colors'
          )}
        >
          {p}
        </Link>
      ))}
      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-text-body hover:bg-gray-50 transition-colors"
        >
          Next
        </Link>
      )}
    </nav>
  );
}
