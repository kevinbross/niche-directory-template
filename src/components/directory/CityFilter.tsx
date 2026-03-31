'use client';

import { useState } from 'react';
import { CityCard } from '@/components/directory/CityCard';

interface City {
  id: string;
  name: string;
  slug: string;
  businessCount: number;
}

interface CityFilterProps {
  cities: City[];
  stateSlug: string;
}

export function CityFilter({ cities, stateSlug }: CityFilterProps) {
  const [query, setQuery] = useState('');

  const filtered = query.trim()
    ? cities.filter((c) =>
        c.name.toLowerCase().includes(query.trim().toLowerCase())
      )
    : cities;

  return (
    <div>
      <div className="sticky top-0 z-10 bg-white pb-4 pt-2">
        <input
          type="text"
          placeholder="Filter cities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-text-body placeholder:text-text-muted focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
          aria-label="Filter cities"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-text-muted">
          No cities matching &ldquo;{query}&rdquo;
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((city) => (
            <CityCard
              key={city.id}
              name={city.name}
              slug={city.slug}
              stateSlug={stateSlug}
              businessCount={city.businessCount}
            />
          ))}
        </div>
      )}
    </div>
  );
}
