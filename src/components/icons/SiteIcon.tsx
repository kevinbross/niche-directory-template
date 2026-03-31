// TODO: Replace with your brand icon
// This is a generic shield/checkmark icon as a placeholder.

interface SiteIconProps {
  className?: string;
}

export function SiteIcon({ className = 'h-6 w-6' }: SiteIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      role="presentation"
    >
      {/* Shield shape */}
      <path
        d="M12 2L3 7v5c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"
        fill="currentColor"
        opacity="0.2"
      />
      <path
        d="M12 2L3 7v5c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      {/* Checkmark */}
      <path
        d="M9 12l2 2 4-4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Keep backward-compatible export for any files still importing FlameIcon
export { SiteIcon as FlameIcon };
