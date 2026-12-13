import React, { useState, useMemo, useEffect } from 'react';
import ViewReportModal from './ViewReportModal';
import Icon from '../../../common/Icon';
import StatusBadge from '../../../common/StatusBadge';
import PriorityBadge from '../../../common/PriorityBadge';
import t from '../../../common/tableStyles';

const ITEMS_PER_PAGE = 10;

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatTime = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const formatIncidentType = (type) => {
  if (!type) return 'Unknown';
  return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

const mediaCount = (report, kind) => (report.media || []).filter(m => m.type === kind).length;

// Incident reports table shared by All Reports and Manage Reports.
// `renderActions(report, openView)` lets a page add its own buttons.
const ReportsTable = ({ filteredReports, loading, error, renderActions, showReporter = true }) => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / ITEMS_PER_PAGE));
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedReports = useMemo(
    () => filteredReports.slice(startIndex, endIndex),
    [filteredReports, startIndex, endIndex]
  );

  // Back to page 1 when the list changes (filters)
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredReports]);

  const openView = (report) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  const pageButton = (active, disabled) =>
    `min-w-[2.25rem] px-3 py-1.5 text-sm font-medium rounded-sm border transition-colors ${
      active
        ? 'text-white bg-emerald-600 border-emerald-600'
        : disabled
          ? 'text-gray-300 bg-white border-gray-100 cursor-not-allowed'
          : 'text-gray-700 bg-white border-gray-200 hover:bg-gray-50'
    }`;

  return (
    <>
      {error && (
        <div className="mb-3 flex items-center gap-2 border border-red-200 bg-white rounded-sm px-4 py-3 text-sm text-red-700">
          <Icon name="x-circle" className="h-5 w-5 text-red-500" />
          {error}
        </div>
      )}

      <div className={`${t.wrap} ${loading ? 'opacity-60' : ''}`}>
        <table className={t.table}>
          <thead>
            <tr>
              <th className={`${t.th} w-12`}>#</th>
              <th className={`${t.th} min-w-[240px]`}>Incident</th>
              {showReporter && <th className={t.th}>Reporter</th>}
              <th className={t.th}>Type</th>
              <th className={t.th}>Priority</th>
              <th className={t.th}>Status</th>
              <th className={t.th}>Date</th>
              <th className={`${t.th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className={t.tbody}>
            {paginatedReports.map((report, index) => {
              const images = mediaCount(report, 'image');
              const videos = mediaCount(report, 'video');
              const audio = mediaCount(report, 'audio');
              return (
                <tr key={report._id || report.id} className={t.tr}>
                  <td className={`${t.td} text-gray-400`}>{startIndex + index + 1}</td>
                  <td className={t.td}>
                    <div className="font-medium text-gray-900">{report.title}</div>
                    {report.description && (
                      <div className="mt-0.5 line-clamp-1 max-w-xs text-gray-500">{report.description}</div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                      {report.referenceNumber && (
                        <span className="rounded-sm border border-gray-200 px-1.5 py-0.5 font-medium text-gray-600">
                          #{report.referenceNumber}
                        </span>
                      )}
                      {report.location && report.location !== 'Unknown Location' && (
                        <span className="inline-flex items-center gap-1">
                          <Icon name="map-pin" className="h-3.5 w-3.5" />
                          <span className="max-w-[180px] truncate">{report.location}</span>
                        </span>
                      )}
                      {images > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Icon name="image" className="h-3.5 w-3.5" />{images}
                        </span>
                      )}
                      {videos > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Icon name="video" className="h-3.5 w-3.5" />{videos}
                        </span>
                      )}
                      {audio > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Icon name="mic" className="h-3.5 w-3.5" />{audio}
                        </span>
                      )}
                    </div>
                  </td>
                  {showReporter && (
                    <td className={`${t.td} whitespace-nowrap`}>
                    {report.reporter?.name || report.reporter?.fullDetails?.name || 'Anonymous'}
                  </td>
                  )}
                  <td className={`${t.td} min-w-[120px]`}>{formatIncidentType(report.type)}</td>
                  <td className={t.td}><PriorityBadge priority={report.priority} /></td>
                  <td className={t.td}><StatusBadge status={report.status} /></td>
                  <td className={`${t.td} whitespace-nowrap`}>
                    <div>{formatDate(report.createdAt)}</div>
                    <div className="text-xs text-gray-400">{report.time || formatTime(report.createdAt)}</div>
                  </td>
                  <td className={`${t.td} text-right`}>
                    <div className="flex items-center justify-end gap-1.5">
                      {renderActions ? renderActions(report, openView) : null}
                      <button
                        onClick={() => openView(report)}
                        title="View report"
                        aria-label="View report"
                        className={`inline-flex items-center gap-1.5 rounded-sm border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          renderActions ? 'h-8 w-8 justify-center' : 'px-2.5 py-1.5'
                        }`}
                      >
                        <Icon name="eye" className="h-4 w-4" />
                        {!renderActions && 'View'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredReports.length === 0 && !loading && (
          <div className="py-12 text-center">
            <Icon name="file-text" className="mx-auto h-10 w-10 text-gray-300" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No incidents found</h3>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your filters.</p>
          </div>
        )}
      </div>

      {filteredReports.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
          <span>
            Showing {startIndex + 1} to {Math.min(endIndex, filteredReports.length)} of {filteredReports.length} reports
          </span>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={pageButton(false, currentPage === 1)}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => setCurrentPage(page)} className={pageButton(page === currentPage, false)}>
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={pageButton(false, currentPage === totalPages)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      <ViewReportModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        report={selectedReport}
      />
    </>
  );
};

export default ReportsTable;
