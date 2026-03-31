import { clsx } from 'clsx';

interface CertificationInfo {
  name: string;
  abbreviation: string;
  organization: string;
}

// TODO: Add color mappings for your niche's certification organizations
const orgStyles: Record<string, string> = {
  'Industry Board': 'bg-green text-white',
  State: 'bg-amber text-white',
};

const defaultStyle = 'bg-gray-300 text-gray-600';

export function CertificationBadge({
  certification,
}: {
  certification: CertificationInfo;
}) {
  const className = orgStyles[certification.organization] ?? defaultStyle;
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium',
        className
      )}
    >
      {certification.abbreviation}
    </span>
  );
}

export function CertificationBadges({
  certifications,
  maxVisible,
}: {
  certifications: CertificationInfo[];
  maxVisible?: number;
}) {
  if (certifications.length === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-gray-300 px-3 py-1 text-xs font-medium text-gray-600">
        Not Verified
      </span>
    );
  }

  const visible = maxVisible
    ? certifications.slice(0, maxVisible)
    : certifications;
  const overflow = maxVisible
    ? certifications.length - maxVisible
    : 0;

  return (
    <div className="flex flex-wrap gap-1">
      {visible.map((cert) => (
        <CertificationBadge key={cert.abbreviation} certification={cert} />
      ))}
      {overflow > 0 && (
        <span className="inline-flex items-center rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600">
          +{overflow} more
        </span>
      )}
    </div>
  );
}
