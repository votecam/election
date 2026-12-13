import React, { useState, useEffect } from 'react';
import ManageReportModal from './components/ManageReportModal';
import SearchAndFilters from './components/SearchAndFilters';
import ReportsTable from './components/ReportsTable';
import SkeletonLoader from './components/SkeletonLoader';
import exportReportsCsv from './components/exportReportsCsv';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const actionButton = {
  investigate: 'border-blue-200 text-blue-700 hover:bg-blue-50',
  resolve: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
  dismiss: 'border-gray-200 text-gray-600 hover:bg-gray-50',
  manage: 'border-gray-200 text-gray-700 hover:bg-gray-50',
};

const ManageReports = () => {
  const [allReports, setAllReports] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Manage modal
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const idOf = (report) => report.id || report._id;

  const handleAuthError = (err) => {
    if (err.response?.status === 401 ||
        err.message?.includes('Authentication required') ||
        err.message?.includes('Please log in again') ||
        err.message?.includes('Unauthorized')) {
      setError('Your session has expired. Please log in again.');
      setTimeout(() => { window.location.href = '/login'; }, 3000);
      return true;
    }
    return false;
  };

  const fetchReports = async () => {
    try {
      setTableLoading(true);
      setError(null);
      const response = await apiService.incidents.getAll(
        1, 100, statusFilter, typeFilter, priorityFilter, 'createdAt', 'desc', '', '', '', '', ''
      );
      setAllReports(response?.data?.incidents || []);
    } catch (err) {
      console.error('Error fetching reports:', err);
      if (!handleAuthError(err)) setError(err.message || 'Failed to load reports. Please try again.');
    } finally {
      setTableLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [statusFilter, typeFilter, priorityFilter]);

  // The API filters too; this keeps the list right after a status change
  const filteredReports = allReports.filter(report =>
    (statusFilter === 'all' || report.status?.toLowerCase() === statusFilter) &&
    (priorityFilter === 'all' || report.priority?.toLowerCase() === priorityFilter) &&
    (typeFilter === 'all' || report.type?.toLowerCase() === typeFilter)
  );

  const setReportStatus = (reportId, status) => {
    setAllReports(prev => prev.map(r => (idOf(r) === reportId ? { ...r, status } : r)));
  };

  const flashSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleStatusUpdate = async (report, newStatus) => {
    try {
      setTableLoading(true);
      await apiService.incidents.updateStatus(idOf(report), newStatus, `Status updated to ${newStatus}`);
      setReportStatus(idOf(report), newStatus);
      flashSuccess(`"${report.title}" is now ${newStatus}.`);
    } catch (err) {
      console.error('Error updating report:', err);
      if (!handleAuthError(err)) {
        setError(err.message || 'Failed to update report status. Please try again.');
        setTimeout(() => setError(null), 5000);
      }
    } finally {
      setTableLoading(false);
    }
  };

  const openManage = (report) => {
    setSelectedReport(report);
    setIsManageModalOpen(true);
  };

  // Compact icon buttons (with tooltips) so the row stays on screen
  const renderActions = (report) => {
    const status = report.status?.toLowerCase();
    const btn = (key, label, icon, onClick) => (
      <button
        key={key}
        onClick={onClick}
        title={label}
        aria-label={label}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-sm border bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 ${actionButton[key]}`}
      >
        {icon}
      </button>
    );
    return (
      <>
        {status === 'pending' &&
          btn('investigate', 'Investigate', <Icon name="search" className="h-4 w-4" />, () => handleStatusUpdate(report, 'investigating'))}
        {(status === 'pending' || status === 'investigating') && (
          <>
            {btn('resolve', 'Resolve', <img src="/images/check.png" alt="" className="h-4 w-4" />, () => handleStatusUpdate(report, 'resolved'))}
            {btn('dismiss', 'Dismiss', <Icon name="close" className="h-4 w-4" />, () => handleStatusUpdate(report, 'dismissed'))}
          </>
        )}
        {btn('manage', 'Manage', <Icon name="settings" className="h-4 w-4" />, () => openManage(report))}
      </>
    );
  };

  if (initialLoading) {
    return <SkeletonLoader showStats={false} />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {successMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-sm border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-700">
          <img src="/images/check.png" alt="" className="h-5 w-5" />
          {successMessage}
        </div>
      )}

      <SearchAndFilters
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        actions={
          <button
            onClick={() => exportReportsCsv(filteredReports)}
            disabled={filteredReports.length === 0}
            className="inline-flex items-center px-5 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="download" className="w-5 h-5 mr-2" />
            Export Reports
          </button>
        }
      />

      <ReportsTable
        filteredReports={filteredReports}
        loading={tableLoading}
        error={error}
        renderActions={renderActions}
        showReporter={false}
      />

      <ManageReportModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        report={selectedReport}
        onReportUpdated={(reportId, reportTitle, newStatus) => {
          setReportStatus(reportId, newStatus);
          flashSuccess(`"${reportTitle}" is now ${newStatus}.`);
        }}
      />
    </div>
  );
};

export default ManageReports;
