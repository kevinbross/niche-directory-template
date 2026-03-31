/**
 * Trust bar items displayed below the homepage hero.
 * Each item maps to a Lucide icon name string.
 *
 * TODO: Replace with your niche's trust signals
 */
export const TRUST_BAR_ITEMS = [
  {
    icon: 'Shield' as const,
    label: 'Credentials Verified',
    description: 'Certification checked',
    muted: false,
  },
  {
    icon: 'CheckCircle' as const,
    label: 'License Checked',
    description: 'State license verified',
    muted: false,
  },
  {
    icon: 'DollarSign' as const,
    label: 'Real Pricing Data',
    description: 'Coming Soon',
    muted: true,
  },
  {
    icon: 'AlertTriangle' as const,
    label: 'Scam Prevention',
    description: 'We flag suspicious listings',
    muted: false,
  },
] as const;

/**
 * Mapping of service categories to Lucide icon name strings.
 *
 * TODO: Replace with your niche's categories
 */
export const SERVICE_CATEGORY_ICONS: Record<string, string> = {
  'Category One': 'Wrench',
  'Category Two': 'Settings',
};
