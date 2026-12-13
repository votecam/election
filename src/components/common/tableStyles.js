// One table look for the whole dashboard: a gray-200 border, no background on
// the header row, gray-200 row dividers.
export const table = {
  wrap: 'overflow-x-auto bg-white border border-gray-200 rounded-sm',
  // Bordered box without its own scroll, for tables that carry a footer
  // (pagination) under a scrolling <div className="overflow-x-auto">.
  box: 'bg-white border border-gray-200 rounded-sm',
  table: 'min-w-full divide-y divide-gray-200',
  thead: '',
  th: 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 whitespace-nowrap',
  tbody: 'divide-y divide-gray-200 bg-white',
  tr: 'hover:bg-gray-50/60',
  td: 'px-4 py-3 text-sm text-gray-700 align-top',
};

export default table;
