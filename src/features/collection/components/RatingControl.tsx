const RATING_COLORS: Record<number, string> = {
  1:  '#ef4444',
  2:  '#f97316',
  3:  '#fb923c',
  4:  '#fbbf24',
  5:  '#facc15',
  6:  '#a3e635',
  7:  '#84cc16',
  8:  '#22c55e',
  9:  '#16a34a',
  10: '#15803d',
};

interface Props {
  rating: number | null;
  onChange: (value: number | null) => void;
  size?: 'sm' | 'md';
}

export function RatingControl({ rating, onChange, size = 'md' }: Props) {
  const dim = size === 'sm' ? 'w-5 h-5 text-xs' : 'w-6 h-6 text-xs';
  const showAll = rating === null;

  const buttons = showAll
    ? Array.from({ length: 10 }, (_, i) => i + 1)
    : [rating];

  return (
    <div className="flex gap-0.5">
      {buttons.map((n) => {
        const color = RATING_COLORS[n];
        return (
          <button
            key={n}
            onClick={() => onChange(rating === n ? null : n)}
            style={{ backgroundColor: color, color: '#fff' }}
            className={`${dim} rounded font-medium transition-opacity hover:opacity-80`}
            title={`Rate ${n}`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
