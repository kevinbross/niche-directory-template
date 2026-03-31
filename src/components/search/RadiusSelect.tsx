'use client';

import { useRouter, useSearchParams } from 'next/navigation';

const RADIUS_OPTIONS = [
  { value: '25', label: '25 miles' },
  { value: '50', label: '50 miles' },
  { value: '100', label: '100 miles' },
];

interface RadiusSelectProps {
  currentRadius: number;
}

export function RadiusSelect({ currentRadius }: RadiusSelectProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('radius', e.target.value);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 text-sm text-text-muted">
      <span>Search radius:</span>
      <select
        value={String(currentRadius)}
        onChange={handleChange}
        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-text-body focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
      >
        {RADIUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
