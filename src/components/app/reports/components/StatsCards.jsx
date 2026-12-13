import React from 'react';
import Icon from '../../../common/Icon';

// Compact count tiles: white, thin border, small icon, label and number.
const Tile = ({ title, value, icon, loading }) => (
  <div className="rounded-sm border border-gray-100 bg-white px-4 py-3" role="region" aria-label={`${title}: ${value}`}>
    <div className="flex items-center gap-2 text-sm text-gray-500">
      {icon}
      <span>{title}</span>
    </div>
    {loading ? (
      <div className="mt-2 h-7 w-12 animate-pulse rounded bg-gray-200"></div>
    ) : (
      <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
    )}
  </div>
);

const StatsCards = ({ stats, loading }) => {
  const n = (key) => String(stats?.[key] || 0);

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <Tile title="Total" value={n('total')} loading={loading}
        icon={<Icon name="file-text" className="h-4 w-4 text-emerald-600" />} />
      <Tile title="Pending" value={n('pending')} loading={loading}
        icon={<span className="h-2 w-2 rounded-full bg-amber-500" />} />
      <Tile title="Investigating" value={n('investigating')} loading={loading}
        icon={<span className="h-2 w-2 rounded-full bg-blue-500" />} />
      <Tile title="Resolved" value={n('resolved')} loading={loading}
        icon={<img src="/images/check.png" alt="" className="h-4 w-4" />} />
      <Tile title="Dismissed" value={n('dismissed')} loading={loading}
        icon={<span className="h-2 w-2 rounded-full bg-gray-400" />} />
    </div>
  );
};

export default StatsCards;
