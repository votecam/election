import Icon from './Icon';
import Pagination from './Pagination';
import t from './tableStyles';

// The one table used across the dashboard: white box, gray-200 border and
// row lines, plain header, skeleton rows while loading, an empty state, and
// the shared pager as its footer.
//
// columns: [{ key, header, render(row, index), align, hideBelow, className, headerClassName }]
//   align: 'left' (default) | 'center' | 'right'
//   hideBelow: 'md' | 'lg' | 'xl' hides the column on smaller screens
// pagination: props for <Pagination /> (omit for no pager)

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' };
const HIDE = { md: 'hidden md:table-cell', lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' };

const cellClass = (col) => [ALIGN[col.align || 'left'], HIDE[col.hideBelow] || ''].join(' ');

export default function DataTable({
  columns,
  rows,
  rowKey = (row, i) => row.id ?? row._id ?? i,
  loading = false,
  skeletonRows = 5,
  empty = {},
  pagination,
  minWidth,
  onRowClick,
}) {
  const showSkeleton = loading && rows.length === 0;

  return (
    <div className={t.box}>
      <div className="relative overflow-x-auto">
        <table className={t.table} style={minWidth ? { minWidth } : undefined}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`${t.th} ${cellClass(col)} ${col.headerClassName || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`${t.tbody} ${loading && !showSkeleton ? 'opacity-60' : ''}`}>
            {showSkeleton &&
              Array.from({ length: skeletonRows }).map((_, r) => (
                <tr key={`sk-${r}`}>
                  {columns.map((col, c) => (
                    <td key={col.key} className={`${t.td} ${cellClass(col)}`}>
                      <div
                        className={`h-4 animate-pulse rounded-sm bg-gray-100 ${col.align === 'right' ? 'ml-auto' : ''}`}
                        style={{ width: c === 0 ? '1.5rem' : `${45 + ((r * 13 + c * 17) % 45)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))}

            {!showSkeleton &&
              rows.map((row, i) => (
                <tr
                  key={rowKey(row, i)}
                  className={`${t.tr} ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`${t.td} ${cellClass(col)} ${col.className || ''}`}>
                      {col.render ? col.render(row, i) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>

        {!loading && rows.length === 0 && (
          <div className="px-6 py-12 text-center">
            <Icon name={empty.icon || 'empty'} className="mx-auto h-10 w-10 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">{empty.title || 'Nothing here yet'}</h3>
            {empty.text && <p className="mt-1 text-sm text-gray-500">{empty.text}</p>}
          </div>
        )}
      </div>

      {pagination && (showSkeleton || rows.length > 0) && <Pagination {...pagination} />}
    </div>
  );
}

// Small square icon button for row actions (view, edit, delete...).
export function RowAction({ icon, label, onClick, tone = 'default', children }) {
  const tones = {
    default: 'text-gray-600 hover:bg-gray-50',
    danger: 'text-red-600 hover:bg-red-50',
    success: 'text-emerald-700 hover:bg-emerald-50',
  };
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      title={label}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${tones[tone]}`}
    >
      {children || <Icon name={icon} className="h-4 w-4" />}
    </button>
  );
}
