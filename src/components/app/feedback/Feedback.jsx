import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import FeedbackExportModal from './FeedbackExportModal';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';

// Skeleton feedback item component
const SkeletonFeedbackItem = () => {
  return (
    <div className="border-l-2 border-gray-200 bg-white">
      <div className="px-5 py-4">
        {/* Header row with name, date and rating */}
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-start">
            {/* Name with avatar skeleton */}
            <div className="flex items-center">
              <div className="w-9 h-9 flex-shrink-0 bg-gray-200 animate-pulse mr-3 rounded"></div>
              <div>
                <div className="h-4 bg-gray-200 animate-pulse rounded w-24 mb-2"></div>
                <div className="flex items-center mt-1 space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="w-4 h-4 bg-gray-200 animate-pulse rounded"></div>
                  ))}
                  <div className="w-8 h-3 bg-gray-200 animate-pulse rounded ml-2"></div>
                </div>
              </div>
            </div>
          </div>
          <div className="w-16 h-3 bg-gray-200 animate-pulse rounded"></div>
        </div>
        
        {/* Feedback content skeleton */}
        <div className="mt-3 pl-12">
          <div className="h-4 bg-gray-200 animate-pulse rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 animate-pulse rounded w-5/6 mb-2"></div>
          <div className="h-4 bg-gray-200 animate-pulse rounded w-4/6"></div>
        </div>
      </div>
    </div>
  );
};

// Skeleton pagination component
const SkeletonPagination = () => {
  return (
    <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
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
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon name="star" />
      );
    }
    return (
      <div className="flex space-x-0.5">{stars}</div>
    );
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
      {/* Header with emerald underline */}
      <header className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">User Feedback</h1>
            <div className="w-40 h-0.5 bg-emerald-600 mt-2 mb-3"></div>
            <p className="text-base text-gray-600">What our users are saying about the platform</p>
          </div>
          
          {/* Export Button */}
          <button
            onClick={() => setShowExportModal(true)}
            disabled={feedbacks.length === 0}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="export" className="w-5 h-5 mr-3" />
            Export Feedback
          </button>
        </div>
      </header>
      
      <div className="bg-white border-t border-b border-gray-200 md:border">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center flex-wrap gap-4">
          <h2 className="text-xl font-semibold text-gray-800">Feedback</h2>
          
          {/* Search and filter controls */}
          <div className="flex flex-wrap gap-3 items-center">
            {/* Search input */}
            <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search feedback..." className="w-full sm:w-64" />
            
            {/* Sort options */}
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="py-2 px-3 border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              <option value="date">Newest First</option>
              <option value="dateAsc">Oldest First</option>
              <option value="rating">Highest Rating</option>
              <option value="ratingAsc">Lowest Rating</option>
            </select>
          </div>
        </div>
        
        {/* Loading state with skeleton UI */}
        {loading && (
          <>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFeedback.map((feedback) => (
              <div 
                key={feedback.id} 
                className="border-l-2 border-emerald-600 bg-white hover:bg-gray-50 transition-colors duration-150"
              >
                <div className="px-5 py-4">
                  {/* Header row with name, date and rating */}
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-start">
                      {/* Name with first letter avatar */}
                      <div className="flex items-center">
                        <div className="w-9 h-9 flex-shrink-0 bg-emerald-50 text-emerald-700 font-semibold flex items-center justify-center mr-3">
                          {feedback.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{feedback.name}</h3>
                          <div className="flex items-center mt-1 space-x-2">
                          {renderStars(feedback.rating)}
                            <span className="text-xs text-gray-500 font-medium">{feedback.rating}/5</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">{formatDate(feedback.createdAt)}</span>
                  </div>
                  
                  {/* Feedback content */}
                  <div className="mt-3 pl-12">
                    <p className="text-gray-700">{feedback.body}</p>
                    
                    {/* Admin response - if any */}
                    {feedback.reply && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-start">
                          <div className="w-7 h-7 flex-shrink-0 bg-blue-50 text-blue-600 font-semibold text-xs flex items-center justify-center mr-2">
                            A
                          </div>
                          <div>
                            <h4 className="text-xs font-medium text-blue-700">Admin Response</h4>
                            <p className="text-sm text-gray-600 mt-1">{feedback.reply}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  </div>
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
        {!loading && !error && pagination.pages > 1 && (
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                  pagination.page === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                  pagination.page === pagination.pages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                  <span className="font-medium">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </span> of{' '}
                  <span className="font-medium">{pagination.total}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium ${
                      pagination.page === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <span className="sr-only">Previous</span>
                    <Icon name="chevron-left" className="h-5 w-5" />
                  </button>
                  
                  {/* Page numbers */}
                  {[...Array(pagination.pages).keys()].map(page => (
                    <button
                      key={page + 1}
                      onClick={() => handlePageChange(page + 1)}
                      className={`relative inline-flex items-center px-4 py-2 border ${
                        pagination.page === page + 1
                          ? 'z-10 bg-emerald-50 border-emerald-500 text-emerald-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      } text-sm font-medium`}
                    >
                      {page + 1}
                    </button>
                  ))}
                  
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium ${
                      pagination.page === pagination.pages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <span className="sr-only">Next</span>
                    <Icon name="chevron-right" className="h-5 w-5" />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
        
        {!loading && !error && filteredFeedback.length > 0 && pagination.pages <= 1 && (
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-sm text-gray-500">
            Showing {filteredFeedback.length} of {pagination.total} feedback items
          </div>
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