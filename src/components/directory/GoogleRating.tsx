interface GoogleRatingProps {
  rating: number | null;
  reviewCount: number | null;
  size?: 'sm' | 'md';
  variant?: 'light' | 'dark';
}

function StarIcon({
  fill,
  className,
}: {
  fill: 'full' | 'half' | 'empty';
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      aria-hidden="true"
    >
      {fill === 'half' ? (
        <>
          <defs>
            <linearGradient id="half-star">
              <stop offset="50%" stopColor="#e87722" />
              <stop offset="50%" stopColor="#d1d5db" />
            </linearGradient>
          </defs>
          <path
            fill="url(#half-star)"
            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
          />
        </>
      ) : (
        <path
          fill={fill === 'full' ? '#e87722' : '#d1d5db'}
          d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
        />
      )}
    </svg>
  );
}

export function GoogleRating({
  rating,
  reviewCount,
  size = 'sm',
  variant = 'light',
}: GoogleRatingProps) {
  if (!rating || !reviewCount) return null;

  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.25 && rating - fullStars < 0.75;
  const extraFull = rating - fullStars >= 0.75;

  const stars: Array<'full' | 'half' | 'empty'> = [];
  for (let i = 0; i < 5; i++) {
    if (i < fullStars + (extraFull ? 1 : 0)) {
      stars.push('full');
    } else if (i === fullStars && hasHalf) {
      stars.push('half');
    } else {
      stars.push('empty');
    }
  }

  const starSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-sm' : 'text-base';
  const ratingColor = variant === 'dark' ? 'text-white' : 'text-text-heading';
  const mutedColor = variant === 'dark' ? 'text-white/70' : 'text-text-muted';

  return (
    <div className={`flex items-center gap-1.5 ${textSize}`}>
      <span className={`font-semibold ${ratingColor}`}>{rating.toFixed(1)}</span>
      <div className="flex items-center" aria-label={`${rating} out of 5 stars`}>
        {stars.map((fill, i) => (
          <StarIcon key={i} fill={fill} className={starSize} />
        ))}
      </div>
      <span className={mutedColor}>
        ({reviewCount.toLocaleString()} reviews)
      </span>
      <span className={mutedColor}>on Google</span>
    </div>
  );
}
