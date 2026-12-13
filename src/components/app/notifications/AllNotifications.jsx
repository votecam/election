import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

// Move formatDate function outside of components
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Skeleton loader component for notification cards
const SkeletonNotificationCard = () => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="p-5">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="space-y-2 mb-4">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
        <div className="pt-3 mt-2 border-t border-gray-50 flex justify-between">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-6 bg-gray-200 rounded-full w-6"></div>
        </div>
      </div>
    </div>
  );
};

const NotificationCard = ({ notification, onDelete }) => {
  return (
    <article className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-emerald-300">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Icon name="megaphone" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-gray-900" title={notification.title}>
            {notification.title}
          </h3>
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-gray-500">
            <Icon name="clock" className="h-3.5 w-3.5" />
            {notification.time || formatDate(notification.createdAt)}
          </p>
        </div>
        <button
          onClick={() => onDelete(notification.id)}
          aria-label="Delete notification"
          className="-mr-1.5 -mt-1.5 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 focus:bg-red-50 focus:text-red-600 focus:outline-none"
        >
          <Icon name="trash" className="h-[18px] w-[18px]" />
        </button>
      </div>

      <p className="mt-4 line-clamp-4 flex-1 whitespace-pre-line text-sm leading-relaxed text-gray-600">
        {notification.body}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
          <Icon name="users" className="h-4 w-4" />
          Sent to all app users
        </span>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          System
        </span>
      </div>
    </article>
  );
};

const AllNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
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
      // Using the correct endpoint and response structure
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
      // Assuming the API service has a notifications.delete method
      const response = await apiService.notifications.delete(id);
      
      if (response && response.status === 'success') {
        setDeleteSuccess(true);
        setConfirmDelete(null);
        
        // Remove the deleted notification from the state
        setNotifications(prev => prev.filter(notification => notification.id !== id));
        
        // Clear the success message after a few seconds
        setTimeout(() => {
          setDeleteSuccess(false);
        }, 3000);
      } else {
        throw new Error(response?.message || 'Failed to delete notification');
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      setDeleteError(error.message || 'An error occurred while deleting the notification.');
      
      // Clear the error message after a few seconds
      setTimeout(() => {
        setDeleteError(null);
      }, 3000);
    }
  };
  
  // Update time formatting function to handle API response time format
  const formatTime = (timeString) => {
    // If the time is already formatted like "1 minute ago", return as is
    if (timeString && (timeString.includes('ago') || timeString.includes('at'))) {
      return timeString;
    }
    
    // Otherwise format as date
    return formatDate(timeString);
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Delete confirmation modal - outside of cards */}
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

      <header className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">All Notifications</h1>
            <div className="w-32 h-0.5 bg-emerald-600 rounded-sm mt-2"></div>
            <p className="text-gray-600 text-lg mt-2">Manage notifications sent to users and staff</p>
          </div>
          
          <Link
            to="/app/notifications/create"
            className="px-5 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 transition duration-150 flex items-center"
          >
            <Icon name="plus" className="w-5 h-5 mr-1.5" />
            Create Notification
          </Link>
        </div>
      </header>
      
      {deleteSuccess && (
        <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4">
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
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <SkeletonNotificationCard key={index} />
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
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notifications.map(notification => (
            <NotificationCard 
              key={notification.id} 
              notification={notification} 
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Add pagination controls if there's more than one page */}
      {!loading && !error && notifications.length > 0 && pagination.pages > 1 && (
        <div className="mt-6 flex justify-center">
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
            
            {/* Page numbers */}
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