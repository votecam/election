import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import StatsCards from './components/StatsCards';
import SearchAndFilters from './components/SearchAndFilters';
import ReportsTable from './components/ReportsTable';
import SkeletonLoader from './components/SkeletonLoader';
import Icon from '../../common/Icon';
import exportReportsCsv from './components/exportReportsCsv';

const AllReports = () => {
  const [loading, setLoading] = useState(true);
  const [filterLoading, setFilterLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [locationFilter, setLocationFilter] = useState('');
  const [reporterIdFilter, setReporterIdFilter] = useState('');
  const [dateFromFilter, setDateFromFilter] = useState('');
  const [dateToFilter, setDateToFilter] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 50
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    investigating: 0,
    resolved: 0,
    dismissed: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  });
  const [error, setError] = useState(null);

  const fetchIncidents = async (page = 1, isFilterChange = false) => {
    if (isFilterChange) {
      setFilterLoading(true);
    } else {
      setLoading(true);
    }
    setError(null);
    
    // Check authentication before making API call
    if (!apiService.checkAuth()) {
      setError('Your session has expired. Please log in again.');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
      return;
    }
    
    try {
      // Build query parameters for the API call
      const queryParams = {
        page,
        limit: pagination.itemsPerPage,
        status: statusFilter,
        type: typeFilter,
        priority: priorityFilter,
        sortBy,
        sortOrder
      };

      // Add optional parameters if they have values
      if (locationFilter) queryParams.location = locationFilter;
      if (reporterIdFilter) queryParams.reporterId = reporterIdFilter;
      if (dateFromFilter) queryParams.dateFrom = dateFromFilter;
      if (dateToFilter) queryParams.dateTo = dateToFilter;

      const response = await apiService.incidents.getAll(
        queryParams.page,
        queryParams.limit,
        queryParams.status,
        queryParams.type,
        queryParams.priority,
        queryParams.sortBy,
        queryParams.sortOrder,
        queryParams.search,
        queryParams.location,
        queryParams.reporterId,
        queryParams.dateFrom,
        queryParams.dateTo
      );

      if (response && response.data) {
        setReports(response.data.incidents || []);
        setPagination(response.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalItems: 0,
          itemsPerPage: 50
        });
        setStats(response.data.stats || {
          total: 0,
          pending: 0,
          investigating: 0,
          resolved: 0,
          dismissed: 0,
          critical: 0,
          high: 0,
          medium: 0,
          low: 0
        });
      }
    } catch (error) {
      console.error('Error fetching incidents:', error);
      
      // Handle authentication errors specifically
      if (error.message?.includes('Authentication required') || error.message?.includes('Please log in again')) {
        setError('You need to be logged in to view incident reports. Please log in and try again.');
        // Optionally redirect to login after a delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 3000);
      } else {
      setError(error.message || 'Failed to load incidents. Please try again later.');
      }
    } finally {
      if (isFilterChange) {
        setFilterLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  // Initial load
  useEffect(() => {
    fetchIncidents(1, false); // Initial load
  }, []);

  // Filter changes
  useEffect(() => {
    fetchIncidents(1, true); // Reset to first page when filters change
  }, [statusFilter, typeFilter, priorityFilter, sortBy, sortOrder, locationFilter, reporterIdFilter, dateFromFilter, dateToFilter]);

  // Since we're now doing server-side filtering, we use reports directly
  const filteredReports = reports;

  // Handle pagination
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    fetchIncidents(newPage);
  };


  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      <StatsCards stats={stats} loading={loading} />
      
      {error ? (
        <div className="bg-white rounded-sm border border-gray-100 p-8">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <Icon name="warning" className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Incident Reports</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            {error.includes('Server error') && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Icon name="warning" className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-medium text-yellow-800">Server Issue Detected</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      The backend API is experiencing issues. This is likely a temporary server problem. 
                      Please try again in a few minutes or contact your system administrator.
                    </p>
                  </div>
                </div>
              </div>
            )}
            <button
              onClick={() => fetchIncidents(1)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              <Icon name="refresh" className="w-4 h-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <>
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
            loading={filterLoading}
          />
        </>
      )}
    </div>
  );
};

export default AllReports;