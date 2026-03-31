interface ServiceTagsProps {
  services: Array<{ name: string; slug: string }>;
  maxVisible?: number;
}

export function ServiceTags({ services, maxVisible = 5 }: ServiceTagsProps) {
  const visible = services.slice(0, maxVisible);
  const overflow = services.length - maxVisible;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((service) => (
        <span
          key={service.slug}
          className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 hover:bg-amber-light hover:text-amber-dark transition-colors cursor-default"
        >
          {service.name}
        </span>
      ))}
      {overflow > 0 && (
        <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-500">
          +{overflow} more
        </span>
      )}
    </div>
  );
}
