import type { ReactNode } from 'react';

interface EmptyStateProps {
  heading: string;
  body: string;
  cta?: ReactNode;
}

export function EmptyState({ heading, body, cta }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      {/* SVG illustration: map pin with magnifying glass concept, navy + amber two-tone */}
      <svg
        width="160"
        height="160"
        viewBox="0 0 160 160"
        fill="none"
        aria-hidden="true"
        role="presentation"
        className="mb-6"
      >
        {/* Map pin body */}
        <path
          d="M80 20c-22 0-40 18-40 40 0 30 40 60 40 60s40-30 40-60c0-22-18-40-40-40zm0 54a14 14 0 1 1 0-28 14 14 0 0 1 0 28z"
          fill="#1a2332"
          opacity="0.15"
        />
        <path
          d="M80 24c-20 0-36 16-36 36 0 27 36 54 36 54s36-27 36-54c0-20-16-36-36-36zm0 50a14 14 0 1 1 0-28 14 14 0 0 1 0 28z"
          fill="#1a2332"
          opacity="0.8"
        />
        {/* Magnifying glass */}
        <circle cx="108" cy="108" r="20" stroke="#e87722" strokeWidth="4" fill="none" opacity="0.9" />
        <line x1="122" y1="122" x2="140" y2="140" stroke="#e87722" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
        {/* Decorative dots */}
        <circle cx="30" cy="40" r="3" fill="#e87722" opacity="0.2" />
        <circle cx="130" cy="30" r="2" fill="#1a2332" opacity="0.15" />
        <circle cx="25" cy="110" r="2.5" fill="#e87722" opacity="0.15" />
      </svg>

      <h2 className="text-xl font-bold text-text-heading">{heading}</h2>
      <p className="mt-2 max-w-md text-sm text-text-muted">{body}</p>
      {cta && <div className="mt-6">{cta}</div>}
    </div>
  );
}
