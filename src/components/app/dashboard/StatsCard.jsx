import React, { useState, useEffect } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const StatCard = ({ title, value, icon, iconBg, iconColor, loading }) => {
  return (
    <div 
      className="bg-white rounded-md border border-gray-200 hover:border-emerald-100 transition-all duration-300 focus-within:ring-2 focus-within:ring-emerald-500 relative overflow-hidden"
      tabIndex="0"
      role="region"
      aria-label={`${title} statistics card showing ${value}`}
    >
      {/* Large gray background decorative icon */}
      <div className="absolute right-[-35px] bottom-[-50px] opacity-[0.06] pointer-events-none" aria-hidden="true">
        <div className="w-36 h-36">
          {React.cloneElement(icon, { className: "w-full h-full text-gray-500" })}
        </div>
      </div>
          
      <div className="p-6 relative z-10">
        <div className="flex items-start">
          {/* Left side - Icon with title */}
          <div className="flex items-center">
            <div 
              className={`w-14 h-14 rounded-md flex items-center justify-center ${iconBg}`}
              aria-hidden="true"
            >
            {icon}
            </div>
            <div className="ml-5">
              <h3 className="text-lg font-medium text-gray-700">{title}</h3>
              {loading ? (
                <div className="w-16 h-9 bg-gray-200 rounded animate-pulse mt-1"></div>
              ) : (
                <p className="text-3xl font-bold text-emerald-800 mt-1">{value}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdvancedStatsCard = () => {
  const [stats, setStats] = useState({
    candidates: 0,
    centers: 0,
    feedback: 0,
    users: 0,
    reports: 0,
    admins: 0
  });
  
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        // Fetch candidates count using the candidates API - get total count from pagination
        try {
          const candidatesResponse = await apiService.candidates.getAll(1, 1); // Just get 1 item to get pagination info
          if (candidatesResponse && candidatesResponse.pagination && candidatesResponse.pagination.total) {
            setStats(prev => ({ ...prev, candidates: candidatesResponse.pagination.total }));
          } else if (candidatesResponse && candidatesResponse.candidates) {
            // Fallback: if no pagination, try to get a larger sample
            const largeResponse = await apiService.candidates.getAll(1, 1000);
            if (largeResponse && largeResponse.candidates) {
              setStats(prev => ({ ...prev, candidates: largeResponse.candidates.length }));
            }
          }
        } catch (candidatesError) {
          console.error('Error fetching candidates data:', candidatesError);
        }
        
        // Fetch centers count - get total count from pagination
        try {
          const centersResponse = await apiService.centres.getAllCentres(1, 1); // Just get 1 item to get pagination info
          if (centersResponse && centersResponse.pagination && centersResponse.pagination.total) {
            setStats(prev => ({ ...prev, centers: centersResponse.pagination.total }));
          } else if (centersResponse && centersResponse.centres) {
            // Fallback: if no pagination, try to get a larger sample
            const largeResponse = await apiService.centres.getAllCentres(1, 1000);
            if (largeResponse && largeResponse.centres) {
              setStats(prev => ({ ...prev, centers: largeResponse.centres.length }));
            }
          }
        } catch (centersError) {
          console.error('Error fetching centers data:', centersError);
        }
        
        // Fetch feedback count - get total count from pagination
        try {
          const feedbackResponse = await apiService.feedback.getAllFeedback(1, 1); // Just get 1 item to get pagination info
          if (feedbackResponse && feedbackResponse.data && feedbackResponse.data.pagination && feedbackResponse.data.pagination.total) {
            setStats(prev => ({ ...prev, feedback: feedbackResponse.data.pagination.total }));
          } else if (feedbackResponse && feedbackResponse.data && feedbackResponse.data.feedbacks) {
            // Fallback: if no pagination, try to get a larger sample
            const largeResponse = await apiService.feedback.getAllFeedback(1, 1000);
            if (largeResponse && largeResponse.data && largeResponse.data.feedbacks) {
              setStats(prev => ({ ...prev, feedback: largeResponse.data.feedbacks.length }));
            }
          }
        } catch (feedbackError) {
          console.error('Error fetching feedback data:', feedbackError);
        }
        
        // Fetch citizens count - get total count from pagination
        try {
          const citizensResponse = await apiService.users.getAllCitizens(1, 1); // Just get 1 item to get pagination info
          
          if (citizensResponse && citizensResponse.data && citizensResponse.data.pagination && citizensResponse.data.pagination.total) {
            setStats(prev => ({ ...prev, users: citizensResponse.data.pagination.total }));
          } else if (citizensResponse && citizensResponse.data && citizensResponse.data.users) {
            // Fallback: if no pagination, try to get a larger sample
            const largeResponse = await apiService.users.getAllCitizens(1, 1000);
            if (largeResponse && largeResponse.data && largeResponse.data.users) {
              setStats(prev => ({ ...prev, users: largeResponse.data.users.length }));
            }
          }
        } catch (citizensError) {
          console.error('Error fetching citizens data:', citizensError);
        }
        
        // Fetch reports count - get total count from pagination
        try {
          const reportsResponse = await apiService.incidents.getAll(1, 1); // Just get 1 item to get pagination info
          
          if (reportsResponse && reportsResponse.data && reportsResponse.data.pagination && reportsResponse.data.pagination.total) {
            setStats(prev => ({ ...prev, reports: reportsResponse.data.pagination.total }));
          } else if (reportsResponse && reportsResponse.data && reportsResponse.data.incidents) {
            // Fallback: if no pagination, try to get a larger sample
            const largeResponse = await apiService.incidents.getAll(1, 1000);
            if (largeResponse && largeResponse.data && largeResponse.data.incidents) {
              setStats(prev => ({ ...prev, reports: largeResponse.data.incidents.length }));
            }
          }
        } catch (reportsError) {
          console.error('Error fetching reports data:', reportsError);
        }
        
        // Admin accounts count from the API
        try {
          const adminsResult = await apiService.users.getAdmins(1, 1);
          const adminTotal = adminsResult.pagination?.total ?? adminsResult.data.length;
          setStats(prev => ({ ...prev, admins: adminTotal }));
        } catch (adminsError) {
          console.error('Error fetching admins data:', adminsError);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, []);
  
  return (
    <div className="space-y-6">
      {/* First row - Original 3 stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Candidates Card */}
        <StatCard 
          title="Total Candidates" 
          value={stats.candidates.toString()} 
          iconBg="bg-emerald-100"
          iconColor="text-emerald-700"
          loading={loading}
          icon={
            <Icon name="users" className="h-6 w-6 text-emerald-700" />
          }
        />
        
        {/* Total Polling Centers Card */}
        <StatCard 
          title="Polling Centers" 
          value={stats.centers.toString()} 
          iconBg="bg-blue-100"
          iconColor="text-blue-700"
          loading={loading}
          icon={
            <Icon name="building" className="h-6 w-6 text-blue-700" />
          }
        />
        
        {/* Total Feedback Card */}
        <StatCard 
          title="Feedback Received" 
          value={stats.feedback.toString()} 
          iconBg="bg-amber-100"
          iconColor="text-amber-700"
          loading={loading}
          icon={
            <Icon name="feedback" className="h-6 w-6 text-amber-700" />
          }
        />
      </div>
      
      {/* Second row - New 3 stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Citizens Card */}
        <StatCard 
          title="Total Citizens" 
          value={stats.users.toString()} 
          iconBg="bg-purple-100"
          iconColor="text-purple-700"
          loading={loading}
          icon={
            <Icon name="citizens" className="h-6 w-6 text-purple-700" />
          }
        />
        
        {/* Total Reports Card */}
        <StatCard 
          title="Total Reports" 
          value={stats.reports.toString()} 
          iconBg="bg-red-100"
          iconColor="text-red-700"
          loading={loading}
          icon={
            <Icon name="report" className="h-6 w-6 text-red-700" />
          }
        />
        
        {/* Total Admins Card */}
        <StatCard 
          title="Total Admins" 
          value={stats.admins.toString()} 
          iconBg="bg-indigo-100"
          iconColor="text-indigo-700"
          loading={loading}
          icon={
            <Icon name="user-shield" className="h-6 w-6 text-indigo-700" />
          }
        />
      </div>
    </div>
  );
};

export default AdvancedStatsCard;