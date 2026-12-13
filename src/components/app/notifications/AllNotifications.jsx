import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';

const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// "2 min ago", "4 hr ago", "Yesterday, 11:42", "3 days ago", then a date
const timeAgo = (dateString) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (date >= startOfToday) return `${Math.floor(diff / 3600)} hr ago`;

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  if (date >= startOfYesterday) {
    const hhmm = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `Yesterday, ${hhmm}`;
  }

  const days = Math.ceil((startOfToday - date) / 86400000);
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const SkeletonNotificationRow = () => (
  <div className="flex items-start justify-between gap-6 px-5 py-4 animate-pulse">
    <div className="flex-1">
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
      <div className="h-3.5 bg-gray-200 rounded w-2/3"></div>
    </div>
    <div className="flex flex-col items-end gap-2">
      <div className="h-5 bg-gray-200 rounded-full w-16"></div>
      <div className="h-3 bg-gray-200 rounded w-14"></div>
    </div>
  </div>
);

const NotificationRow = ({ notification, onDelete }) => (
  <article className="group flex items-start justify-between gap-6 px-5 py-4">
    <div className="min-w-0 flex-1">
      <h3 className="text-[15px] font-medium text-gray-900 break-words">{notification.title}</h3>
      <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-gray-600">{notification.body}</p>
    </div>
    <div className="flex shrink-0 items-start gap-2">
      <div className="flex flex-col items-end gap-1.5">
        <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-xs font-medium text-emerald-700">
          All users
        </span>
        <span className="whitespace-nowrap text-xs text-gray-500" title={formatDate(notification.createdAt)}>
          {timeAgo(notification.createdAt)}
        </span>
      </div>
      <button
        onClick={() => onDelete(notification.id)}
        aria-label="Delete notification"
        className="rounded-md p-1.5 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 focus:outline-none group-hover:opacity-100"
      >
        <Icon name="trash" className="h-4 w-4" />
      </button>
    </div>
  </article>
);

const AllNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState('newest');
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.notifications.getAll(pagination.page, pagination.limit);

      if (response && response.status === 'success') {
        setNotifications(response.data.notifications || []);
        setPagination(response.data.pagination);
      } else {
        throw new Error(response?.message || 'Failed to fetch notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setError('Failed to load notifications. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [pagination.page]);

  const handleDeleteClick = (id) => {
    setConfirmDelete(id);
  };

  const handleCancelDelete = () => {
    setConfirmDelete(null);
  };

  const handleConfirmDelete = async (id) => {
    try {
      const response = await apiService.notifications.delete(id);

      if (response && response.status === 'success') {
        setDeleteSuccess(true);
        setConfirmDelete(null);
        setNotifications(prev => prev.filter(notification => notification.id !== id));
        setTimeout(() => {
          setDeleteSuccess(false);
        }, 3000);
      } else {
        throw new Error(response?.message || 'Failed to delete notification');
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      setDeleteError(error.message || 'An error occurred while deleting the notification.');
      setTimeout(() => {
        setDeleteError(null);
      }, 3000);
    }
  };

  // Search and sort the current page
  const visibleNotifications = notifications
    .filter((n) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (n.title || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q);
    })
    .sort((a, b) =>
      sortOption === 'oldest'
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-md w-full">
            <div className="flex flex-col items-center text-center">
              <div className="rounded-full bg-red-100 p-3 mb-4">
                <Icon name="trash" className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Notification?</h3>
              <p className="text-gray-600 mb-6">Are you sure you want to delete this notification? This action cannot be undone.</p>
              <div className="flex space-x-3">
                <button
                  onClick={handleCancelDelete}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirmDelete(confirmDelete)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <Icon name="trash" className="mr-1.5 -ml-1 h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar: search and sort on the left, create on the right */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
            placeholder="Search notifications..."
            className="w-full sm:w-72"
          />
          <div className="relative">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="appearance-none py-2 pl-3 pr-10 border border-gray-300 rounded-sm bg-white text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
            />
          </div>
        </div>

        <Link
          to="/app/notifications/create"
          className="inline-flex items-center px-5 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors duration-200"
        >
          <Icon name="plus" className="w-5 h-5 mr-2" />
          Create Notification
        </Link>
      </div>

      {deleteSuccess && (
        <div className="mb-4 bg-green-50 border-l-4 border-green-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-green-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                Notification deleted successfully!
              </p>
            </div>
          </div>
        </div>
      )}

      {deleteError && (
        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="x-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">
                {deleteError}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-gray-100 rounded-sm divide-y divide-gray-100">
          {[...Array(6)].map((_, index) => (
            <SkeletonNotificationRow key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="x-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">
                {error}
              </p>
              <div className="mt-2">
                <button
                  onClick={fetchNotifications}
                  className="text-sm font-medium text-red-600 hover:text-red-800"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-sm p-8 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-gray-100">
            <Icon name="bell" className="h-8 w-8 text-gray-400" />
          </div>
          <h2 className="mt-3 text-lg font-medium text-gray-900">No Notifications Found</h2>
          <p className="mt-2 text-gray-500 max-w-md mx-auto">There are no notifications available at this time. Create your first notification to get started.</p>
          <div className="mt-6">
            <Link
              to="/app/notifications/create"
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              <Icon name="plus" className="w-5 h-5 mr-2 -ml-1" />
              Create Your First Notification
            </Link>
          </div>
        </div>
      ) : visibleNotifications.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-sm p-8 text-center text-sm text-gray-500">
          No notifications match your search
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-sm divide-y divide-gray-100">
          {visibleNotifications.map(notification => (
            <NotificationRow
              key={notification.id}
              notification={notification}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && notifications.length > 0 && pagination.pages > 1 && (
        <div className="mt-4 flex justify-center">
          <nav className="relative z-0 inline-flex -space-x-px" aria-label="Pagination">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={pagination.page === 1}
              className={`relative inline-flex items-center px-2 py-2 rounded-l-md border ${
                pagination.page === 1 ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed' : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              <span className="sr-only">Previous</span>
              <Icon name="chevron-left" className="h-5 w-5" />
            </button>

            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setPagination(prev => ({ ...prev, page }))}
                className={`relative inline-flex items-center px-4 py-2 border ${
                  pagination.page === page
                    ? 'z-10 bg-emerald-50 border-emerald-500 text-emerald-600'
                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
              disabled={pagination.page === pagination.pages}
              className={`relative inline-flex items-center px-2 py-2 rounded-r-md border ${
                pagination.page === pagination.pages ? 'border-gray-300 bg-gray-100 text-gray-400 cursor-not-allowed' : 'border-gray-300 bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              <span className="sr-only">Next</span>
              <Icon name="chevron-right" className="h-5 w-5" />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default AllNotifications;
