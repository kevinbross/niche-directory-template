import Link from 'next/link';

interface NearbyCity {
  name: string;
  slug: string;
  stateSlug: string;
  stateAbbreviation: string;
  businessCount: number;
  distanceMiles: number;
}

interface NearbyCitiesProps {
  cities: NearbyCity[];
}

export function NearbyCities({ cities }: NearbyCitiesProps) {
  if (cities.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-text-heading">Nearby Cities</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cities.map((city) => (
          <Link
            key={`${city.stateSlug}-${city.slug}`}
            href={`/${city.stateSlug}/${city.slug}`}
            className="rounded-lg border border-gray-200 bg-white p-3 hover:border-amber hover:shadow-sm transition-colors"
          >
            <span className="block text-sm font-medium text-text-heading">
              {city.name}, {city.stateAbbreviation}
            </span>
            <span className="mt-1 block text-xs text-text-muted">
              {city.businessCount} {city.businessCount === 1 ? 'pro' : 'pros'} &middot; {Math.round(city.distanceMiles)} mi
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
