const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const items = Array.from({ length: count }, (_, i) => i);

  if (type === 'card') {
    return items.map(i => (
      <div key={i} className="bg-white dark:bg-dark-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="skeleton-shimmer h-52" />
        <div className="p-4 space-y-3">
          <div className="skeleton-shimmer h-3 w-20 rounded" />
          <div className="skeleton-shimmer h-5 w-3/4 rounded" />
          <div className="skeleton-shimmer h-3 w-24 rounded" />
          <div className="skeleton-shimmer h-6 w-20 rounded" />
        </div>
      </div>
    ));
  }

  if (type === 'line') {
    return items.map(i => (
      <div key={i} className="skeleton-shimmer h-4 rounded w-full" />
    ));
  }

  if (type === 'order') {
    return items.map(i => (
      <div key={i} className="glass-card p-6 space-y-4">
        <div className="flex justify-between">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-5 w-32 rounded" />
            <div className="skeleton-shimmer h-3 w-20 rounded" />
          </div>
          <div className="skeleton-shimmer h-8 w-24 rounded-full" />
        </div>
        <div className="flex gap-3">
          {[1, 2, 3].map(j => (
            <div key={j} className="skeleton-shimmer h-12 w-32 rounded-xl" />
          ))}
        </div>
      </div>
    ));
  }

  return null;
};

export default SkeletonLoader;
