// The one status badge used across the dashboard: small, white background,
// coloured border and text. Finished states (resolved, active, approved...)
// show the check.png tick; the rest show a coloured dot.

const TONES = {
  green: { badge: 'border-emerald-200 text-emerald-700', dot: 'bg-emerald-500' },
  amber: { badge: 'border-amber-200 text-amber-700', dot: 'bg-amber-500' },
  blue: { badge: 'border-blue-200 text-blue-700', dot: 'bg-blue-500' },
  red: { badge: 'border-red-200 text-red-700', dot: 'bg-red-500' },
  gray: { badge: 'border-gray-200 text-gray-600', dot: 'bg-gray-400' },
};

const STATUS_TONE = {
  pending: 'amber',
  investigating: 'blue',
  inprogress: 'blue',
  resolved: 'green',
  dismissed: 'gray',
  active: 'green',
  enabled: 'green',
  approved: 'green',
  verified: 'green',
  completed: 'green',
  published: 'green',
  open: 'green',
  inactive: 'gray',
  disabled: 'gray',
  closed: 'gray',
  draft: 'gray',
  rejected: 'red',
  failed: 'red',
  suspended: 'red',
};

const DONE = new Set(['resolved', 'active', 'enabled', 'approved', 'verified', 'completed', 'published']);

const normalise = (value) => String(value || '').toLowerCase().replace(/[\s_-]+/g, '');

const pretty = (value) => {
  const text = String(value || '').replace(/[_-]+/g, ' ').trim().toLowerCase();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'Unknown';
};

export default function StatusBadge({ status, label, tone, className = '' }) {
  const key = normalise(status);
  const colours = TONES[tone || STATUS_TONE[key] || 'gray'];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-white px-2 py-0.5 text-xs font-medium ${colours.badge} ${className}`}
    >
      {DONE.has(key) ? (
        <img src="/images/check.png" alt="" className="h-3.5 w-3.5" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${colours.dot}`} aria-hidden="true" />
      )}
      {label || pretty(status)}
    </span>
  );
}
