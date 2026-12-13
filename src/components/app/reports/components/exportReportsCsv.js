// Download the given incident reports as a CSV file (opens in Excel).
const COLUMNS = [
  ['Reference', r => r.referenceNumber],
  ['Title', r => r.title],
  ['Description', r => r.description],
  ['Type', r => r.type],
  ['Priority', r => r.priority],
  ['Status', r => r.status],
  ['Reporter', r => r.reporter?.name || r.reporter?.fullDetails?.name || 'Anonymous'],
  ['Location', r => r.location],
  ['Created', r => (r.createdAt ? new Date(r.createdAt).toISOString() : '')],
];

const cell = (value) => {
  const text = value === null || value === undefined ? '' : String(value);
  // Neutralise spreadsheet formulas and quote everything
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export default function exportReportsCsv(reports, fileName = 'incident-reports') {
  const rows = [COLUMNS.map(([h]) => cell(h)).join(',')];
  reports.forEach(r => rows.push(COLUMNS.map(([, get]) => cell(get(r))).join(',')));
  const blob = new Blob(['﻿' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileName}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
