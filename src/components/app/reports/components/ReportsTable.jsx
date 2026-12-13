import React, { useState, useMemo, useEffect } from 'react';
import ViewReportModal from './ViewReportModal';
import Icon from '../../../common/Icon';

const ReportsTable = ({ filteredReports, pagination, onPageChange, loading, error }) => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Get status badge styling
  const getStatusBadge = (status) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'investigating': 'bg-blue-100 text-blue-800',
      'resolved': 'bg-green-100 text-green-800',
      'dismissed': 'bg-red-100 text-red-800',
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Approved': 'bg-green-100 text-green-800',
      'Rejected': 'bg-red-100 text-red-800',
      'Disabled': 'bg-gray-100 text-gray-800'
    };
    return styles[status] || 'bg-gray-100 text-gray-800';
  };

  // Get priority badge styling
  const getPriorityBadge = (priority) => {
    const styles = {
      'critical': 'bg-red-100 text-red-800',
      'high': 'bg-orange-100 text-orange-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'low': 'bg-green-100 text-green-800',
      'High': 'bg-red-100 text-red-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Low': 'bg-green-100 text-green-800'
    };
    return styles[priority] || 'bg-gray-100 text-gray-800';
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format incident type for display
  const formatIncidentType = (type) => {
    if (!type) return 'Unknown';
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedReports = useMemo(() => {
    return filteredReports.slice(startIndex, endIndex);
  }, [filteredReports, startIndex, endIndex]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Reset to first page when filteredReports changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredReports]);

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Incident Reports Overview</h2>
        </div>
        
        {error && (
          <div className="p-4 bg-red-50 border-b border-red-200">
            <div className="flex">
              <div className="flex-shrink-0">
                <Icon name="x-circle" className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[60px]">#</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[300px]">Incident Details</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[120px]">Reporter</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[140px]">Type</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[100px]">Priority</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[100px]">Status</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[120px]">Date & Time</th>
                <th className="px-4 py-3 text-left text-base font-semibold text-gray-600 uppercase tracking-wider min-w-[100px]">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedReports.map((report, index) => (
                <tr key={report._id || report.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-normal">
                    <div className="text-lg font-bold text-gray-800 text-center">
                      {startIndex + index + 1}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <div className="space-y-2">
                      <div className="text-lg font-semibold text-gray-900 leading-tight">{report.title}</div>
                      <div className="text-base text-gray-600 leading-relaxed max-w-md">{report.description}</div>
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="bg-gray-100 px-3 py-1.5 rounded-md text-sm">#{report.referenceNumber}</span>
                        {report.location && (
                          <span className="flex items-center text-gray-500">
                            <Icon name="map-pin" className="w-4 h-4 mr-1 flex-shrink-0" />
                            <span className="truncate max-w-[150px]">{report.location}</span>
                          </span>
                        )}
                        {report.media && report.media.length > 0 && (
                          <div className="flex items-center space-x-3 text-gray-500">
                            {report.media.filter(m => m.type === 'image').length > 0 && (
                              <span className="flex items-center">
                                <Icon name="image" className="w-4 h-4 mr-1 flex-shrink-0" />
                                {report.media.filter(m => m.type === 'image').length} image(s)
                              </span>
                            )}
                            {report.media.filter(m => m.type === 'video').length > 0 && (
                              <span className="flex items-center">
                                <Icon name="video" className="w-4 h-4 mr-1 flex-shrink-0" />
                                {report.media.filter(m => m.type === 'video').length} video(s)
                              </span>
                            )}
                            {report.media.filter(m => m.type === 'audio').length > 0 && (
                              <span className="flex items-center">
                                <Icon name="mic" className="w-4 h-4 mr-1 flex-shrink-0" />
                                {report.media.filter(m => m.type === 'audio').length} voice note(s)
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <div className="text-base font-medium text-gray-900">{report.reporter?.name || 'Anonymous'}</div>
                    {report.reporter?.isAnonymous && (
                      <div className="text-sm text-gray-500 mt-1">Anonymous Report</div>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <div className="text-base text-gray-900 leading-tight">{formatIncidentType(report.type)}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${getPriorityBadge(report.priority)}`}>
                      {report.priority?.charAt(0).toUpperCase() + report.priority?.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${getStatusBadge(report.status)}`}>
                      {report.status?.charAt(0).toUpperCase() + report.status?.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <div className="text-base font-medium text-gray-900">{formatDate(report.createdAt)}</div>
                    <div className="text-sm text-gray-500 mt-1">{report.time}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-normal">
                    <button
                      onClick={() => handleViewReport(report)}
report fix                      className="inline-flex items-center px-4 py-2.5 border border-emerald-300 text-sm font-semibold rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all duration-200"
                    >
                      <Icon name="eye" className="w-4 h-4 mr-2" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      
        {filteredReports.length === 0 && !loading && (
          <div className="text-center py-12">
            <Icon name="file-text" className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No incidents found</h3>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your search criteria or filters.</p>
          </div>
        )}

        {/* Pagination Controls */}
        {filteredReports.length > 0 && totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-700">
                <span>
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredReports.length)} of {filteredReports.length} results
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Previous Button */}
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-2 text-sm font-medium rounded-md border transition-colors ${
                    currentPage === 1
                      ? 'text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed'
                      : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                >
                  Previous
                </button>

                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 text-sm font-medium rounded-md border transition-colors ${
                        page === currentPage
                          ? 'text-white bg-emerald-600 border-emerald-600'
                          : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                {/* Next Button */}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-2 text-sm font-medium rounded-md border transition-colors ${
                    currentPage === totalPages
                      ? 'text-gray-400 bg-gray-100 border-gray-200 cursor-not-allowed'
                      : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* View Report Modal */}
      <ViewReportModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        report={selectedReport}
      />
    </>
  );
};

export default ReportsTable;
