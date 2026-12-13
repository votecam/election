import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import FeedbackExportModal from './FeedbackExportModal';
import Icon from '../../common/Icon';
import Pagination from '../../common/Pagination';
import SearchInput from '../../common/SearchInput';

// Skeleton feedback item component
const SkeletonFeedbackItem = () => {
  return (
    <div className="w-full border border-gray-100 rounded-sm bg-white">
      <div className="flex items-center justify-between gap-4 px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 flex-shrink-0 bg-gray-200 animate-pulse rounded-full"></div>
          <div className="h-4 bg-gray-200 animate-pulse rounded w-32"></div>
        </div>
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-4 h-4 bg-gray-200 animate-pulse rounded"></div>
          ))}
        </div>
      </div>
      <hr className="border-gray-100" />
      <div className="flex items-start justify-between gap-4 px-5 py-3">
        <div className="flex-1">
          <div className="h-4 bg-gray-200 animate-pulse rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 animate-pulse rounded w-4/6"></div>
        </div>
        <div className="w-20 h-3 bg-gray-200 animate-pulse rounded"></div>
      </div>
    </div>
  );
};

// Skeleton pagination component
const SkeletonPagination = () => {
  return (
    <div className="mt-3 bg-gray-50 px-5 py-3 border border-gray-100 rounded-sm flex items-center justify-between">
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <div className="h-4 bg-gray-200 animate-pulse rounded w-48"></div>
        </div>
        <div>
          <div className="flex space-x-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-8 h-8 bg-gray-200 animate-pulse rounded"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const Feedback = () => {
  const [sortOption, setSortOption] = useState('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });

  // Fetch feedback data from API
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        setLoading(true);
        const response = await apiService.feedback.getAllFeedback(pagination.page, pagination.limit);
        
        if (response.status === 'success' && response.data) {
          setFeedbacks(response.data.feedbacks);
          setPagination(response.data.pagination);
        } else {
          throw new Error('Failed to fetch feedback');
        }
      } catch (error) {
        console.error('Error fetching feedback:', error);
        setError('Unable to load feedback. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, [pagination.page, pagination.limit]);

  // Render star rating
  const renderStars = (rating) => {
    const value = Math.round(Number(rating) || 0);
    return (
      <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Icon
            key={i}
            name="star"
            className={`w-4 h-4 ${i <= value ? 'text-amber-400' : 'text-gray-200'}`}
          />
        ))}
      </div>
    );
  };

  // First letters of the first and last name, e.g. "Jean Paul Mbarga" -> "JM"
  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    const first = parts[0].charAt(0);
    const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
    return (first + last).toUpperCase();
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  // Filter and sort feedback
  const filteredFeedback = feedbacks
    .filter(feedback => {
      // Search term filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        return (
          feedback.body.toLowerCase().includes(searchLower) ||
          feedback.name.toLowerCase().includes(searchLower)
        );
      }
      
      return true;
    })
    .sort((a, b) => {
      // Sort by selected option
      switch (sortOption) {
        case 'date':
          return new Date(b.createdAt) - new Date(a.createdAt); // Recent first
        case 'dateAsc':
          return new Date(a.createdAt) - new Date(b.createdAt); // Oldest first
        case 'rating':
          return b.rating - a.rating; // Highest rating first
        case 'ratingAsc':
          return a.rating - b.rating; // Lowest rating first
        default:
          return 0;
      }
    });

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= pagination.pages) {
      setPagination({
        ...pagination,
        page: newPage
      });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Toolbar: search and sort on the left, export on the right */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search feedback..." className="w-full sm:w-72" />
          <div className="relative">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="appearance-none py-2 pl-3 pr-10 border border-gray-300 rounded-sm bg-white text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="date">Newest First</option>
              <option value="dateAsc">Oldest First</option>
              <option value="rating">Highest Rating</option>
              <option value="ratingAsc">Lowest Rating</option>
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
            />
          </div>
        </div>

        <button
          onClick={() => setShowExportModal(true)}
          disabled={feedbacks.length === 0}
          className="inline-flex items-center px-5 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icon name="export" className="w-5 h-5 mr-2" />
          Export Feedback
        </button>
      </div>

      <div className="bg-white">

        {/* Loading state with skeleton UI */}
        {loading && (
          <>
            <div className="flex flex-col gap-3">
              {[...Array(6)].map((_, index) => (
                <SkeletonFeedbackItem key={index} />
              ))}
            </div>
            <SkeletonPagination />
          </>
        )}
        
        {/* Error state */}
        {error && !loading && (
          <div className="p-8 text-center">
            <Icon name="alert-circle" className="mx-auto h-10 w-10 text-red-500" />
            <p className="mt-3 text-red-500 font-medium">{error}</p>
            <p className="text-sm text-gray-500 mt-1">Please try again later</p>
          </div>
        )}
        
        {/* Feedback list - Modern design with two columns and emerald outline */}
        {!loading && !error && filteredFeedback.length > 0 ? (
          <div className="flex flex-col gap-3">
            {filteredFeedback.map((feedback) => (
              <div
                key={feedback.id}
                className="w-full border border-gray-100 rounded-sm bg-white"
              >
                {/* User: initials + name, rating on the right */}
                <div className="flex items-center justify-between gap-4 px-5 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 flex-shrink-0 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold flex items-center justify-center">
                      {getInitials(feedback.name)}
                    </div>
                    <h3 className="font-medium text-gray-900 truncate">{feedback.name}</h3>
                  </div>
                  {renderStars(feedback.rating)}
                </div>

                <hr className="border-gray-100" />

                {/* Feedback text, date on the right */}
                <div className="flex items-start justify-between gap-4 px-5 py-3">
                  <p className="text-gray-700 flex-1 min-w-0 break-words">{feedback.body}</p>
                  <span className="text-xs text-gray-500 font-medium whitespace-nowrap pt-0.5">
                    {formatDate(feedback.createdAt)}
                  </span>
                </div>

                {/* Admin response - if any */}
                {feedback.reply && (
                  <div className="mx-5 mb-3 pt-3 border-t border-gray-100">
                    <h4 className="text-xs font-medium text-blue-700">Admin Response</h4>
                    <p className="text-sm text-gray-600 mt-1">{feedback.reply}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : !loading && !error ? (
          <div className="p-8 text-center">
            <Icon name="file-text" className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-3 text-gray-500 font-medium">No feedback matching your filters</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your search criteria</p>
          </div>
        ) : null}
        
        {/* Pagination */}
        {!loading && !error && filteredFeedback.length > 0 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.pages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            onPageChange={handlePageChange}
            variant="standalone"
          />
        )}
        

      </div>

      {/* Export Modal */}
      <FeedbackExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        feedbacks={filteredFeedback}
        pagination={pagination}
      />
    </div>
  );
};

export default Feedback; 