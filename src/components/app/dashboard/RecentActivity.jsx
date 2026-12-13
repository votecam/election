import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const RecentActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper to calculate time ago
  const getTimeAgo = (date) => {
    if (!date) return '';
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };

  const fetchActivities = async () => {
    try {
      const response = await apiService.activities.getAll();
      
      if (response && response.data && Array.isArray(response.data)) {
        const activities = response.data.map(activity => ({
          ...activity,
          timestamp: new Date()
        }));

        setActivities(activities);
      } else {
        console.error('Invalid response structure:', response);
        throw new Error('Invalid activities data received');
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching activities:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchActivities();

    // Set up interval to refresh every minute
    const intervalId = setInterval(fetchActivities, 60000);

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Format time display
  const formatTimeAgo = (timeAgo) => {
    if (timeAgo === '0 seconds ago' || timeAgo === '0 second ago') {
      return 'Just now';
    }
    return timeAgo;
  };

  // Icon mapping for different activity types
  const getActivityIcon = (type) => {
    switch(type) {
      case 'notification':
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-emerald-50 text-emerald-600">
            <Icon name="bell" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
      case 'setting':
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-blue-50 text-blue-600">
            <Icon name="settings" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
      case 'centre':
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-indigo-50 text-indigo-600">
            <Icon name="flag" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
      case 'candidate':
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-purple-50 text-purple-600">
            <Icon name="user" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
      case 'user':
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-amber-50 text-amber-600">
            <Icon name="user" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
      default:
        return (
          <div className="p-1.5 sm:p-2 rounded-full bg-gray-50 text-gray-600">
            <Icon name="info" className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-100 p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg border border-gray-100 p-4">
        <div className="text-red-500 text-center">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-100 relative overflow-hidden">
      {/* Enhanced Elegant Watermark */}
      <div className="absolute -bottom-16 -right-16 pointer-events-none z-0 hidden sm:block">
        <div className="w-64 h-64 rounded-full bg-gradient-to-br from-emerald-50 via-emerald-100 to-transparent opacity-30"></div>
      </div>
      <div className="absolute -top-24 -left-24 pointer-events-none z-0 hidden sm:block">
        <div className="w-72 h-72 rounded-full bg-gradient-to-br from-gray-50 via-gray-100 to-transparent opacity-40"></div>
      </div>
      
      {/* Additional decorative dot pattern - Hidden on small screens */}
      <div className="absolute top-10 right-10 pointer-events-none z-0 hidden sm:block">
        <svg width="80" height="80" viewBox="0 0 80 80" opacity="0.07">
          <pattern id="activity-dots" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" />
          </pattern>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#activity-dots)" />
        </svg>
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">Recent Activity</h3>
        </div>
        
        {/* Activity List - No scrolling */}
        <div className="flex-grow">
          {activities.slice(0, 5).map((activity, index) => (
            <div 
              key={index} 
              className={`px-4 sm:px-6 py-3 sm:py-4 ${index !== Math.min(4, activities.length - 1) ? 'border-b border-gray-50' : ''} hover:bg-gray-50/50 transition-colors`}
            >
              <div className="flex items-start">
                {/* Activity icon */}
                <div className="flex-shrink-0 mr-3 sm:mr-4">
                  {getActivityIcon(activity.type)}
                </div>
                
                {/* Activity details */}
                <div className="flex-1 min-w-0">
                  <p className="text-base sm:text-lg font-medium text-gray-800 truncate">{activity.title}</p>
                  <p className="text-sm sm:text-base text-gray-500 mt-0.5 truncate">{activity.description}</p>
                </div>
                
                {/* Date */}
                <div className="ml-2 sm:ml-4 flex-shrink-0">
                  <span className="inline-flex items-center px-2 sm:px-3 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-gray-50 text-gray-600">
                    {formatTimeAgo(activity.timeAgo)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;