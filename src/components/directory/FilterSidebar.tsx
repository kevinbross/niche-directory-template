'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

interface FilterSidebarProps {
  services: Array<{ slug: string; name: string; category: string }>;
  selectedServices: string[];
  selectedCertifications: string[];
  basePath: string;
}

const CERTIFICATION_OPTIONS = [
  { value: 'credentials_verified', label: 'Credentials Verified' },
  { value: 'licensed', label: 'Licensed' },
  { value: 'license_expired', label: 'License Expired' },
  { value: 'not_verified', label: 'Not Verified' },
] as const;

export function FilterSidebar({
  services,
  selectedServices,
  selectedCertifications,
  basePath,
}: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasActiveFilters =
    selectedServices.length > 0 || selectedCertifications.length > 0;

  // Group services by category
  const servicesByCategory = services.reduce<
    Record<string, Array<{ slug: string; name: string }>>
  >((acc, svc) => {
    if (!acc[svc.category]) acc[svc.category] = [];
    acc[svc.category].push({ slug: svc.slug, name: svc.name });
    return acc;
  }, {});

  const handleFilterChange = (
    paramName: string,
    value: string,
    checked: boolean
  ) => {
    const params = new URLSearchParams(searchParams.toString());
    const current =
      params.get(paramName)?.split(',').filter(Boolean) ?? [];
    const updated = checked
      ? [...current, value]
      : current.filter((v) => v !== value);
    if (updated.length > 0) {
      params.set(paramName, updated.join(','));
    } else {
      params.delete(paramName);
    }
    params.delete('page'); // reset pagination on filter change
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
  };

  const clearFilters = () => {
    router.push(basePath, { scroll: false });
  };

  const filterContent = (
    <div className="space-y-6">
      {/* Service type filters */}
      <div>
        <h3 className="text-sm font-semibold text-text-heading mb-3">
          Filter by Service
        </h3>
        <div className="space-y-4">
          {Object.entries(servicesByCategory).map(
            ([category, categoryServices]) => (
              <CategoryGroup
                key={category}
                category={category}
                services={categoryServices}
                selectedServices={selectedServices}
                onToggle={(slug, checked) =>
                  handleFilterChange('service', slug, checked)
                }
              />
            )
          )}
        </div>
      </div>

      {/* Certification filters */}
      <div>
        <h3 className="text-sm font-semibold text-text-heading mb-3">
          Filter by Certification
        </h3>
        <div className="space-y-2">
          {CERTIFICATION_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 text-sm text-text-body cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedCertifications.includes(opt.value)}
                onChange={(e) =>
                  handleFilterChange('cert', opt.value, e.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 accent-amber"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="text-sm font-medium text-amber hover:text-amber/80 transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="mb-4 flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-text-heading shadow-sm lg:hidden"
      >
        <span>
          Filters
          {hasActiveFilters && (
            <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber text-xs font-bold text-white">
              {selectedServices.length + selectedCertifications.length}
            </span>
          )}
        </span>
        <svg
          className={`h-4 w-4 transition-transform ${mobileOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:hidden">
          {filterContent}
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:block">
        {filterContent}
      </div>
    </>
  );
}

// ── CategoryGroup (collapsible) ────────────────────────────────────────────

function CategoryGroup({
  category,
  services,
  selectedServices,
  onToggle,
}: {
  category: string;
  services: Array<{ slug: string; name: string }>;
  selectedServices: string[];
  onToggle: (slug: string, checked: boolean) => void;
}) {
  const [open, setOpen] = useState(true);
  const activeCount = services.filter((s) =>
    selectedServices.includes(s.slug)
  ).length;

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-sm font-semibold text-text-heading mb-2"
      >
        <span>
          {category}
          {activeCount > 0 && (
            <span className="ml-1 text-xs font-normal text-amber">
              ({activeCount})
            </span>
          )}
        </span>
        <svg
          className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      {open && (
        <div className="space-y-2 pl-1">
          {services.map((svc) => (
            <label
              key={svc.slug}
              className="flex items-center gap-2 text-sm text-text-body cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedServices.includes(svc.slug)}
                onChange={(e) => onToggle(svc.slug, e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 accent-amber"
              />
              {svc.name}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
