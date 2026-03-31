interface ServicesByCategoryProps {
  services: Array<{ id: string; name: string; slug: string; category: string }>;
}

// TODO: Replace with your niche's category order
const CATEGORY_ORDER = ['Category One', 'Category Two'];

export function ServicesByCategory({ services }: ServicesByCategoryProps) {
  // Group services by category
  const grouped = new Map<string, Array<{ id: string; name: string; slug: string; category: string }>>();
  for (const service of services) {
    const list = grouped.get(service.category) ?? [];
    list.push(service);
    grouped.set(service.category, list);
  }

  return (
    <div className="space-y-4">
      {CATEGORY_ORDER.filter((cat) => grouped.has(cat)).map((category) => (
        <div key={category}>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
            {category}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {grouped.get(category)!.map((service) => (
              <span
                key={service.id}
                className="rounded-full bg-gray-100 px-3 py-1 text-sm text-text-body"
              >
                {service.name}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
