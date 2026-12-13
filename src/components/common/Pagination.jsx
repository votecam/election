import Icon from './Icon';

// The one pager used under every table and list in the dashboard.
// variant "inside": a footer row inside a bordered table box (border-t only).
// variant "standalone": its own bordered strip, for lists without a box.

// Page numbers with gaps: 1 … 4 5 6 … 12
export const pageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) pages.push('…');
  for (let i = from; i <= to; i++) pages.push(i);
  if (to < total - 1) pages.push('…');
  pages.push(total);
  return pages;
};

const pageButton = (active, disabled) =>
  `inline-flex h-8 min-w-[2rem] items-center justify-center rounded-sm border px-2.5 text-sm font-medium transition-colors ${
    active
      ? 'border-emerald-600 bg-emerald-600 text-white'
      : disabled
        ? 'cursor-not-allowed border-gray-200 bg-white text-gray-300'
        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
  }`;

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
  variant = 'inside',
  className = '',
}) {
  const pages = Math.max(1, totalPages || 1);
  const current = Math.min(Math.max(1, page || 1), pages);
  const from = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, totalItems);
  const go = (p) => {
    if (p >= 1 && p <= pages && p !== current) onPageChange(p);
  };

  const box =
    variant === 'standalone'
      ? 'mt-4 rounded-sm border border-gray-200 bg-white'
      : 'border-t border-gray-200';

  return (
    <div className={`${box} flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-gray-600 ${className}`}>
      <div className="flex items-center gap-3">
        <span>{totalItems === 0 ? 'No results' : `Showing ${from}–${to} of ${totalItems}`}</span>
        {onPageSizeChange && (
          <label className="flex items-center gap-2 text-gray-500">
            <span className="hidden sm:inline">Rows per page</span>
            <span className="relative">
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="cursor-pointer appearance-none rounded-sm border border-gray-200 bg-white py-1 pl-2.5 pr-7 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
            </span>
          </label>
        )}
      </div>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button onClick={() => go(current - 1)} disabled={current === 1} className={pageButton(false, current === 1)} aria-label="Previous page">
          <Icon name="chevron-left" className="h-4 w-4" />
        </button>
        {pageList(current, pages).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-1.5 text-gray-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => go(p)}
              className={pageButton(p === current, false)}
              aria-current={p === current ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}
        <button onClick={() => go(current + 1)} disabled={current === pages} className={pageButton(false, current === pages)} aria-label="Next page">
          <Icon name="chevron-right" className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
