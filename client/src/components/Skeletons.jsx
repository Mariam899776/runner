export const CardSkeleton = () => (
  <div className="card-surface overflow-hidden">
    <div className="skeleton aspect-[4/3] w-full" />
    <div className="space-y-2 p-4">
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-4 w-2/3" />
      <div className="skeleton h-4 w-1/4" />
    </div>
  </div>
);

export const GridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    {Array.from({ length: count }).map((_, i) => <CardSkeleton key={i} />)}
  </div>
);

export const BlockSkeleton = ({ className = 'h-64' }) => <div className={`skeleton w-full ${className}`} />;
