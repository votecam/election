// One table look for the whole dashboard: a thin border, no background on the
// header row, light row dividers.
export const table = {
  wrap: 'overflow-x-auto bg-white border border-gray-100 rounded-sm',
  table: 'min-w-full divide-y divide-gray-100',
  thead: '',
  th: 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 whitespace-nowrap',
  tbody: 'divide-y divide-gray-100 bg-white',
  tr: 'hover:bg-gray-50/60',
  td: 'px-4 py-3 text-sm text-gray-700 align-top',
};

export default table;
