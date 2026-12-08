import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, count, size = 13, showValue = false }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5`}>
      <span className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            strokeWidth={1.4}
            className={star <= rounded ? 'fill-gold text-gold' : 'fill-none text-ink/20'}
          />
        ))}
      </span>
      {showValue && <span className="text-[11px] font-medium text-ink">{(Number(rating) || 0).toFixed(1)}</span>}
      {count !== undefined && count !== null && (
        <span className="text-[11px] text-muted">({count})</span>
      )}
    </span>
  );
}
