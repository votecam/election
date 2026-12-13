import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { initTranslator, translatePage, showTranslationLoading, hideTranslationLoading } from '../../translator';
import apiService from '../../../../services/apiService';
import Icon from '../../../common/Icon';

const Navbar = ({ toggleSidebar, sidebarOpen }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();
  const [currentPath, setCurrentPath] = useState(location.pathname);
  const navigate = useNavigate();
  const { logout, user, isAdmin } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [unreadFeedbackCount, setUnreadFeedbackCount] = useState(0);
  const [lastFeedbackViewTime, setLastFeedbackViewTime] = useState(
    localStorage.getItem('lastFeedbackViewTime') || new Date().toISOString()
  );

  // Initialize translator on component mount
  useEffect(() => {
    initTranslator();
  }, []);

  // Load saved language preference
  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    if (savedLanguage) {
      const lang = languages.find(l => l.code === savedLanguage);
      if (lang) {
        setCurrentLanguage(lang);
      }
    }
  }, []);

  // Check if screen is mobile on resize
  useEffect(() => {
    const checkIfMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
    };
    
    // Initial check
    checkIfMobile();
    
    // Add event listener
    window.addEventListener('resize', checkIfMobile);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', checkIfMobile);
    };
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownOpen || notificationsOpen || languageOpen) {
        // Check if the click is outside any dropdown content
        if (!event.target.closest('.dropdown-content') && !event.target.closest('.dropdown-trigger')) {
          closeAllDropdowns();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen, notificationsOpen, languageOpen]);

  // Generate breadcrumbs based on current path
  const getBreadcrumbs = () => {
    const path = currentPath;
    const parts = path.split('/').filter(part => part);
    
    // Default breadcrumbs setup - only show Dashboard if user is a limited admin
    const breadcrumbs = [];
    
    // Only add Dashboard breadcrumb for limited admins
    if (isAdmin()) {
      breadcrumbs.push({ name: 'Dashboard', path: '/app/dashboard', current: parts.length === 2 && parts[1] === 'dashboard' });
    }
    
    if (parts.length > 1) {
      // Skip 'app' in the path
      const relevantParts = parts.slice(1);
      
      // Special cases for better naming and hierarchical structure
      if (relevantParts[0] === 'candidates') {
        breadcrumbs.push({ name: 'Candidate Management', path: '/app/candidates', current: relevantParts.length === 1 });
        
        if (relevantParts.length > 1) {
          const action = relevantParts[1];
          if (action === 'register') {
            breadcrumbs.push({ name: 'Register Candidate', path: '/app/candidates/register', current: true });
          } else if (action === 'manage') {
            breadcrumbs.push({ name: 'Manage Candidates', path: '/app/candidates/manage', current: true });
          } else {
            // Format other actions
            const formattedAction = action.charAt(0).toUpperCase() + action.slice(1).replace(/-/g, ' ');
            breadcrumbs.push({ 
              name: `${formattedAction} Candidate`, 
              path: `/app/candidates/${action}`, 
              current: true 
            });
          }
        }
      } 
      else if (relevantParts[0] === 'centres' || relevantParts[0] === 'centers') {
        breadcrumbs.push({ name: 'Centre Management', path: '/app/centres', current: relevantParts.length === 1 });
        
        if (relevantParts.length > 1) {
          const action = relevantParts[1];
          if (action === 'register') {
            breadcrumbs.push({ name: 'Register Centre', path: '/app/centres/register', current: true });
          } else if (action === 'manage') {
            breadcrumbs.push({ name: 'Manage Centres', path: '/app/centres/manage', current: true });
          } else if (action === 'upload') {
            breadcrumbs.push({ name: 'Upload Centre', path: '/app/centres/upload', current: true });
          } else {
            // Format other actions
            const formattedAction = action.charAt(0).toUpperCase() + action.slice(1).replace(/-/g, ' ');
            breadcrumbs.push({ 
              name: `${formattedAction} Centre`, 
              path: `/app/centres/${action}`, 
              current: true 
            });
          }
        }
      }
      else if (relevantParts[0] === 'analytics') {
        breadcrumbs.push({ name: 'Analytics', path: '/app/analytics', current: true });
      }
      else if (relevantParts[0] === 'settings') {
        breadcrumbs.push({ name: 'Settings', path: '/app/settings', current: true });
      }
      else if (relevantParts[0] === 'notifications') {
        breadcrumbs.push({ name: 'Notifications', path: '/app/notifications', current: relevantParts.length === 1 });
        
        if (relevantParts.length > 1) {
          const action = relevantParts[1];
          if (action === 'create') {
            breadcrumbs.push({ name: 'Create Notification', path: '/app/notifications/create', current: true });
          } else if (action === 'all') {
            breadcrumbs.push({ name: 'All Notifications', path: '/app/notifications/all', current: true });
          } else {
            // Format other actions
            const formattedAction = action.charAt(0).toUpperCase() + action.slice(1).replace(/-/g, ' ');
            breadcrumbs.push({ 
              name: `${formattedAction} Notification`, 
              path: `/app/notifications/${action}`, 
              current: true 
            });
          }
        }
      }
      else if (relevantParts[0] !== 'dashboard') {
        // For any other routes not specifically handled
        relevantParts.forEach((part, index) => {
          // Format the part to be title case
          const formattedName = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');
          
          // Build the path progressively
          const currentPath = '/app/' + relevantParts.slice(0, index + 1).join('/');
          
          // Add to breadcrumbs
          breadcrumbs.push({
            name: formattedName,
            path: currentPath,
            current: index === relevantParts.length - 1
          });
        });
      }
    }
    
    return breadcrumbs;
  };
  
  // Update breadcrumbs when path changes
  useEffect(() => {
    setCurrentPath(location.pathname);
  }, [location]);

  const languages = [
    { code: 'en', name: 'English', flag: '/images/usflag.png' },
    { code: 'fr', name: 'Français', flag: '/images/france.png' },
  ];

  // Find current language
  const [currentLanguage, setCurrentLanguage] = useState(languages[0]);

  const closeAllDropdowns = () => {
    setDropdownOpen(false);
    setNotificationsOpen(false);
    setLanguageOpen(false);
  };

  const toggleDropdown = () => {
    if (dropdownOpen) {
      closeAllDropdowns();
    } else {
      closeAllDropdowns();
      setDropdownOpen(true);
    }
  };

  const toggleNotifications = () => {
    if (notificationsOpen) {
      closeAllDropdowns();
    } else {
      closeAllDropdowns();
      setNotificationsOpen(true);
    }
  };

  const toggleLanguage = () => {
    if (languageOpen) {
      closeAllDropdowns();
    } else {
      closeAllDropdowns();
      setLanguageOpen(true);
    }
  };

  const changeLanguage = (language) => {
    setCurrentLanguage(language);
    localStorage.setItem('selectedLanguage', language.code);
    
    // If English is selected, restore original content without reload
    if (language.code === 'en') {
      // Remove any translated content
      document.querySelectorAll('[data-translated]').forEach(el => {
        el.removeAttribute('data-translated');
        if (el.hasAttribute('data-original')) {
          el.textContent = el.getAttribute('data-original');
          el.removeAttribute('data-original');
        }
      });
      // Restore original attributes
      document.querySelectorAll('[data-original-placeholder]').forEach(el => {
        el.setAttribute('placeholder', el.getAttribute('data-original-placeholder'));
        el.removeAttribute('data-original-placeholder');
      });
      document.querySelectorAll('[data-original-title]').forEach(el => {
        el.setAttribute('title', el.getAttribute('data-original-title'));
        el.removeAttribute('data-original-title');
      });
      closeAllDropdowns();
      return;
    }

    // Show loading indicator
    showTranslationLoading();

    // Use the existing translator
    translatePage(language.code)
      .then(() => {
        // Hide loading indicator when translation is complete
        hideTranslationLoading();
      })
      .catch(err => {
        console.error("Translation error:", err);
        hideTranslationLoading();
      });

    closeAllDropdowns();
  };

  const handleLogout = async () => {
    try {
      // Use the logout function from AuthContext (now async)
      await logout();
      // No need to manually navigate, logout function already does that
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };


  // Fetch feedbacks from API here
  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await apiService.feedback.getAllFeedback(1, 10);
        
        if (response?.status === 'success' && response.data) {
          const feedbacksArray = response.data.feedbacks || [];
          
          // Only count feedbacks that came after last view time
          const lastViewTime = new Date(lastFeedbackViewTime);
          const newFeedbacks = feedbacksArray.filter(fb => 
            new Date(fb.createdAt) > lastViewTime
          );
          
          setFeedbacks(feedbacksArray);
          setUnreadFeedbackCount(newFeedbacks.length);
          
        } else {
          setFeedbacks([]);
          setUnreadFeedbackCount(0);
        }
      } catch (err) {
        console.error('Error fetching feedbacks:', err);
        setFeedbacks([]);
        setUnreadFeedbackCount(0);
      }
    };

    fetchFeedbacks();
    // Poll every minute
    const intervalId = setInterval(fetchFeedbacks, 60000);
    return () => clearInterval(intervalId);
  }, [lastFeedbackViewTime]);

  // Update last view time when visiting feedback page
  useEffect(() => {
    if (location.pathname === '/app/feedback') {
      const currentTime = new Date().toISOString();
      setLastFeedbackViewTime(currentTime);
      localStorage.setItem('lastFeedbackViewTime', currentTime);
      setUnreadFeedbackCount(0);
    }
  }, [location.pathname]);

  // Get two most recent feedbacks
  const recentFeedbacks = feedbacks.slice(0, 2);

  // Helper function to format feedback time
  const formatFeedbackTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  // Notification data
  const notifications = [
    {
      id: 1,
      title: "New voter registered",
      description: "District 7, Ward 3", 
      time: "10 minutes ago",
      color: "emerald",
      isNew: true,
      icon: (
        <Icon name="user-plus" className="h-5 w-5" />
      )
    },
    {
      id: 2,
      title: "Election results updated",
      description: "Presidential Election", 
      time: "1 hour ago",
      color: "blue",
      isNew: true,
      icon: (
        <Icon name="monitor" className="h-5 w-5" />
      )
    },
    {
      id: 3,
      title: "System maintenance",
      description: "Scheduled for 10:00 PM", 
      time: "2 hours ago",
      color: "amber",
      isNew: true,
      icon: (
        <Icon name="settings" className="h-5 w-5" />
      )
    }
  ];

  // Helper function for color classes
  const getColorClasses = (color) => {
    const colorMap = {
      emerald: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-600',
        icon: 'text-emerald-500',
      },
      blue: {
        bg: 'bg-blue-50',
        text: 'text-blue-600',
        icon: 'text-blue-500',
      },
      amber: {
        bg: 'bg-amber-50',
        text: 'text-amber-600',
        icon: 'text-amber-500',
      },
    };
    return colorMap[color] || colorMap.emerald;
  };

  // Helper function to get user initials
  const getUserInitials = () => {
    if (!user?.name) return 'U';
    
    const nameParts = user.name.split(' ');
    if (nameParts.length === 1) return nameParts[0].charAt(0).toUpperCase();
    
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  // Get display role
  const getDisplayRole = () => {
    if (!user?.role) return 'User';
    
    const role = user.role;
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="mx-auto px-2 sm:px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left Side - Mobile Hamburger and Logo */}
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="inline-flex items-center justify-center p-1.5 rounded-md text-gray-500 hover:text-emerald-600 focus:outline-none transition-colors lg:hidden"
              aria-expanded={sidebarOpen ? 'true' : 'false'}
            >
              <span className="sr-only">Toggle menu</span>
              <Icon name={sidebarOpen ? 'close' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
          
          {/* Center - Breadcrumbs - Hidden on mobile */}
          <div className="hidden md:block flex-1 mx-4">
            <nav className="text-base" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2">
                {getBreadcrumbs().map((breadcrumb, index) => (
                  <li key={breadcrumb.path} className={index > 0 ? "flex items-center" : ""}>
                    {index > 0 && (
                      <Icon name="chevron-right" className="h-5 w-5 text-gray-400 mx-1" />
                    )}
                    {breadcrumb.current ? (
                      <span className="text-emerald-600 font-medium">{breadcrumb.name}</span>
                    ) : (
                      <Link to={breadcrumb.path} className="text-gray-500 hover:text-gray-700">{breadcrumb.name}</Link>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          {/* Right Side - Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4 md:space-x-5 z-10">
            {/* Language Selector - Visible on all screen sizes */}
            <div className="relative">
              <button
                onClick={toggleLanguage}
                className="dropdown-trigger flex items-center justify-center text-gray-600 hover:text-emerald-600 p-2 rounded-md hover:bg-gray-50 focus:outline-none transition duration-150 ease-in-out border border-transparent hover:border-gray-200"
                aria-expanded={languageOpen ? 'true' : 'false'}
                aria-haspopup="true"
              >
                <span className="sr-only">Change language</span>
                <div className="flex items-center">
                  <div className="h-6 w-6 flex items-center justify-center rounded overflow-hidden">
                    <img src={currentLanguage.flag} alt={currentLanguage.name} className="w-full h-full object-cover" />
                  </div>
                  <Icon name="chevron-down" className="ml-1 h-4 w-4 text-gray-500" />
                </div>
              </button>

              {/* Language Dropdown - Simple & Professional */}
              {languageOpen && (
                <div 
                  className="dropdown-content absolute right-0 mt-1 w-40 rounded-md bg-white ring-1 ring-gray-200 z-50"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="py-1">
                    {languages.map((language) => (
                      <button
                        key={language.code}
                        onClick={() => changeLanguage(language)}
                        className={`w-full text-left flex items-center px-3 py-2 text-sm ${
                          currentLanguage.code === language.code
                            ? 'bg-gray-100 text-gray-900 font-medium'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                        role="menuitem"
                      >
                        <div className="h-5 w-5 rounded overflow-hidden mr-2">
                          <img src={language.flag} alt={language.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="flex-1">{language.name}</span>
                        {currentLanguage.code === language.code && (
                          <Icon name="check" className="h-4 w-4 text-gray-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Feedback Notifications */}
            <div className="relative">
              <button
                onClick={toggleNotifications}
                className="dropdown-trigger p-2 rounded-md text-gray-600 hover:text-emerald-600 hover:bg-gray-50 focus:outline-none relative border border-transparent hover:border-gray-200"
                aria-expanded={notificationsOpen ? 'true' : 'false'}
                aria-haspopup="true"
              >
                <span className="sr-only">View feedback</span>
                <Icon name="chat" className="h-6 w-6" />
                {unreadFeedbackCount > 0 && (
                  <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs font-medium flex items-center justify-center transform -translate-y-1/4 translate-x-1/4">
                    {unreadFeedbackCount}
                  </span>
                )}
              </button>

              {/* Feedback Dropdown */}
              {notificationsOpen && (
                <div className="dropdown-content absolute right-0 mt-2 w-80 overflow-hidden rounded-xl bg-white z-50 border border-gray-200">
                  <div className="bg-white">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                      <h3 className="text-sm font-semibold text-gray-900">Recent feedback</h3>
                      {unreadFeedbackCount > 0 && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {unreadFeedbackCount} new
                        </span>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {recentFeedbacks.length === 0 ? (
                        <div className="py-6 px-3 text-center">
                          <Icon name="chat" className="mx-auto h-8 w-8 text-gray-300" />
                          <p className="mt-1 text-sm text-gray-500">No feedback yet</p>
                        </div>
                      ) : (
                        <ul role="list" className="divide-y divide-gray-100">
                          {recentFeedbacks.map((fb) => (
                            <li key={fb.id || fb._id} className="relative">
                              <div className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                  <Icon name="chat" className="h-4 w-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="line-clamp-2 text-sm text-gray-900">{fb.message || fb.content || fb.body || 'Feedback'}</p>
                                  <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                                    {fb.email && <span className="truncate">{fb.email}</span>}
                                    {fb.email && <span aria-hidden="true">·</span>}
                                    <span className="shrink-0">{formatFeedbackTime(fb.createdAt)}</span>
                                  </p>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="border-t border-gray-200 px-4 py-2.5 text-center">
                      <Link 
                        to="/app/feedback" 
                        onClick={() => {
                          const currentTime = new Date().toISOString();
                          setLastFeedbackViewTime(currentTime);
                          localStorage.setItem('lastFeedbackViewTime', currentTime);
                          setUnreadFeedbackCount(0);
                          setNotificationsOpen(false);
                        }}
                        className="inline-flex items-center text-xs font-medium text-emerald-600 hover:text-emerald-800"
                      >
                        View all
                        <Icon name="chevron-right" className="ml-1 h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={toggleDropdown}
                className="dropdown-trigger flex items-center gap-3 rounded-lg py-1.5 pl-1.5 pr-2 hover:bg-gray-50 focus:outline-none border border-transparent hover:border-gray-200"
                aria-expanded={dropdownOpen ? 'true' : 'false'}
                aria-haspopup="true"
              >
                <span className="sr-only">Open user menu</span>
                <div className="h-9 w-9 shrink-0 rounded-full bg-emerald-50 flex items-center justify-center ring-2 ring-emerald-500 text-sm text-gray-700 font-semibold">
                  {getUserInitials()}
                </div>
                <div className="hidden sm:flex sm:flex-col sm:items-start min-w-0 max-w-44 text-left">
                  <span className="w-full truncate text-sm font-medium text-gray-900">
                    {user?.name || 'User'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {getDisplayRole()}
                  </span>
                </div>
                <Icon
                  name="chevron-down"
                  className={`h-4 w-4 shrink-0 text-gray-500 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>
             
              {/* Profile Dropdown Menu - Simple and clean */}
              {dropdownOpen && (
                <div 
                  className="dropdown-content absolute right-0 mt-2 w-60 overflow-hidden rounded-xl bg-white z-50 border border-gray-200"
                  role="menu"
                  aria-orientation="vertical"
                >
                  <div className="px-3 py-3 border-b border-gray-200">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center ring-2 ring-emerald-500 text-gray-700 font-semibold">
                          {getUserInitials()}
                        </div>
                      </div>
                      <div className="ml-3 min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900" title={user?.name || 'User'}>{user?.name || 'User'}</p>
                        <p className="truncate text-xs text-gray-500" title={user?.email || ''}>{user?.email || getDisplayRole()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="py-1">
                    <Link
                      to="/app/profile"
                      className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      role="menuitem"
                    >
                      <Icon name="user" className="mr-3 h-4 w-4 text-gray-500" />
                      Your Profile
                    </Link>
                    <Link
                      to="/app/settings"
                      className="group flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      role="menuitem"
                    >
                      <Icon name="settings" className="mr-3 h-4 w-4 text-gray-500" />
                      Settings
                    </Link>
                  </div>
                  
                  <div className="border-t border-gray-200 py-1">
                    <button
                      onClick={handleLogout}
                      className="group flex w-full items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      role="menuitem"
                    >
                      <Icon name="logout" className="mr-3 h-4 w-4 text-red-500" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar; 