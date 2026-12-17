import { Star } from 'lucide-react';

export default function StarRating({ value = 0, count, size = 14, showValue = true }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Rated ${value} out of 5`}>
      <span className="inline-flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            width={size}
            height={size}
            className={i <= rounded ? 'fill-accent text-accent' : 'text-white/25'}
            strokeWidth={1.5}
          />
        ))}
      </span>
      {showValue && <span className="text-xs text-white/60">{value ? value.toFixed(1) : 'New'}{count ? ` (${count})` : ''}</span>}
    </span>
  );
}
