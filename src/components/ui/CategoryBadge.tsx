interface CategoryBadgeProps {
  services: Array<{ category: string }>;
  variant?: 'default' | 'light';
}

/**
 * Displays "Specialist" if >50% of services are in a primary category,
 * otherwise "Also Offers Additional Services".
 *
 * TODO: Update the primary category check for your niche.
 */
export function CategoryBadge({ services, variant = 'default' }: CategoryBadgeProps) {
  if (services.length === 0) return null;

  // TODO: Replace 'category-one' with your primary service category slug
  const primaryCategoryCount = services.filter(
    (s) => s.category === 'category-one'
  ).length;

  const isSpecialist = primaryCategoryCount / services.length > 0.5;

  const label = isSpecialist
    ? 'Specialist'
    : 'Also Offers Additional Services';

  const styles = variant === 'light'
    ? 'bg-white/20 text-white'
    : 'bg-gray-100 text-gray-600';

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles}`}>
      {label}
    </span>
  );
}
