import Icon from './Icon';

// Priority shown as our own icon + label (no pill), e.g. a red double chevron
// for Critical, a grey chevron down for Low.
const PRIORITY = {
  critical: { icon: 'priority-critical', color: 'text-red-600', label: 'Critical' },
  high: { icon: 'priority-high', color: 'text-orange-500', label: 'High' },
  medium: { icon: 'priority-medium', color: 'text-amber-500', label: 'Medium' },
  low: { icon: 'priority-low', color: 'text-emerald-600', label: 'Low' },
};

export default function PriorityBadge({ priority, className = '' }) {
  const key = String(priority || '').toLowerCase();
  const p = PRIORITY[key];
  if (!p) return <span className={`text-sm text-gray-400 ${className}`}>—</span>;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-sm text-gray-700 ${className}`}>
      <Icon name={p.icon} className={`h-4 w-4 ${p.color}`} strokeWidth={2.25} />
      {p.label}
    </span>
  );
}
