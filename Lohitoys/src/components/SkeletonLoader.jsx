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

  if (type === 'table-row') {
    return items.map(i => (
      <tr key={i}>
        <td className="p-3"><div className="skeleton-shimmer h-4 w-24 rounded" /></td>
        <td className="p-3"><div className="skeleton-shimmer h-4 w-32 rounded" /></td>
        <td className="p-3"><div className="skeleton-shimmer h-4 w-20 rounded" /></td>
        <td className="p-3"><div className="skeleton-shimmer h-4 w-16 rounded" /></td>
      </tr>
    ));
  }

  return null;
};

export default SkeletonLoader;
