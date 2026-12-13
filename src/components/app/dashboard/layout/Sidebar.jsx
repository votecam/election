import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import Icon from '../../../common/Icon';

const Sidebar = ({ isOpen, toggleSidebar, collapsed = false, setCollapsed = () => {} }) => {
  const location = useLocation();
  const { user, hasPermission, isAdmin, isSuperAdmin, logout } = useAuth();
  
  // Debug: Let's see what roles we're actually getting
  
  const [expandedMenus, setExpandedMenus] = useState({
    dashboard: true,
    elections: false,
    voters: false,
    reports: false,
    settings: false,
    notifications: false,
    centres: false,
    candidates: false,
    guides: false,
    administrators: false,
  });

  const toggleMenu = (menu) => {
    // Close all menus first, then toggle the selected one
    const allClosed = Object.keys(expandedMenus).reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {});
    
    // If the menu was already open, it will remain closed
    // If it was closed, it will be the only one open
    setExpandedMenus({
      ...allClosed,
      [menu]: !expandedMenus[menu]
    });
  };

  const isActive = (path) => {
    // Special case for dashboard
    if (path === '/dashboard' || path === '/app/dashboard') {
      return location.pathname === '/app' || 
             location.pathname === '/app/dashboard';
    }
    
    // Special case for analytics
    if (path === '/analytics' || path === '/app/analytics') {
      return location.pathname === '/app/analytics';
    }
    
    // Special case for feedback
    if (path === '/feedback' || path === '/app/feedback') {
      return location.pathname === '/app/feedback';
    }
    
    // Special case for administrator
    if (path === '/administrator' || path === '/app/administrator') {
      return location.pathname === '/app/administrator';
    }
    
    // Special case for settings
    if (path === '/settings' || path === '/app/settings') {
      return location.pathname === '/app/settings';
    }

    // Special case for notifications
    if (path === '/notifications' || path === '/app/notifications') {
      return location.pathname === '/app/notifications';
    }
    
    // Special case for guides upload as default
    if (path === '/app/guides/upload') {
      return location.pathname === '/app/guides/upload' || 
             location.pathname === '/app/guides';
    }
    
    // For exact path matching
    if (path.startsWith('/app/')) {
      // Exact match for all specific paths
      return location.pathname === path;
    }
    
    // Fallback - should not be reached with proper routes
    return false;
  };
  
  // Check if a parent menu should be active based on child routes
  const isMenuActive = (pathPrefix) => {
    // If we're on the exact path of a child item, don't highlight the parent
    if (isChildItemActive(pathPrefix)) {
      return false;
    }
    // Otherwise, highlight parent if we're on a path that matches the prefix
    return location.pathname.startsWith(pathPrefix);
  };
  
  // Check if any child item of a dropdown is active
  const isChildItemActive = (parentPath) => {
    if (parentPath === '/app/centres') {
      return isActive('/app/centres/register') || 
             isActive('/app/centres/upload') || 
             isActive('/app/centres/manage-polling');
    }
    if (parentPath === '/app/settings') {
      return isActive('/app/settings') || isActive('/app/settings/manage');
    }
    if (parentPath === '/app/candidates') {
      return isActive('/app/candidates/register') || 
             isActive('/app/candidates/manage');
    }
    if (parentPath === '/app/guides') {
      return isActive('/app/guides/upload') ||
             isActive('/app/guides/manage');
    }
    if (parentPath === '/app/notifications') {
      return isActive('/app/notifications/create') ||
             isActive('/app/notifications/all');
    }
    if (parentPath === '/app/reports') {
      return isActive('/app/reports/all') ||
             isActive('/app/reports/manage');
    }
    if (parentPath === '/app/administrators') {
      return isActive('/app/administrator') ||
             isActive('/app/administrators/all');
    }
    return false;
  };
  
  // Auto-expand menu when its child is active
  useEffect(() => {
    // Check if we're on a centres route
    if (location.pathname.includes('/app/centres/')) {
      setExpandedMenus(prev => ({ ...prev, centres: true }));
    }
    
    // Check if we're on a candidates route
    if (location.pathname.includes('/app/candidates/')) {
      setExpandedMenus(prev => ({ ...prev, candidates: true }));
    }
    
    // Check if we're on a guides route
    if (location.pathname.includes('/app/guides/')) {
      setExpandedMenus(prev => ({ ...prev, guides: true }));
    }

    // Check if we're on a notifications route
    if (location.pathname.includes('/app/notifications/')) {
      setExpandedMenus(prev => ({ ...prev, notifications: true }));
    }

    // Check if we're on a reports route
    if (location.pathname.includes('/app/reports/')) {
      setExpandedMenus(prev => ({ ...prev, reports: true }));
    }

    // Check if we're on an administrators route
    if (location.pathname.includes('/app/administrators/') || location.pathname === '/app/administrator') {
      setExpandedMenus(prev => ({ ...prev, administrators: true }));
    }
  }, [location.pathname]);
  
  // Handle responsive behavior
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Collapsed icon rail (desktop only)
  const mini = collapsed && !isMobile;

  // Clicking a group while collapsed opens the sidebar with that group expanded
  const openMenu = (menu) => {
    if (mini) {
      setCollapsed(false);
      setExpandedMenus(prev => ({ ...prev, [menu]: true }));
      return;
    }
    toggleMenu(menu);
  };

  // Handle menu item click - close sidebar on mobile
  const handleMenuItemClick = () => {
    if (isMobile && isOpen) {
      toggleSidebar();
    }
  };
  
  // Get user initials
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
    <div>
      {/* Overlay for mobile when sidebar is open - with blur effect */}
      {isOpen && isMobile && (
        <div 
          className="fixed inset-0 z-[35] bg-gray-900/30 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        ></div>
      )}

      {/* Sidebar */}
      <div 
        className={`fixed inset-0 left-0 z-40 ${mini ? 'w-20' : 'w-80'} ${
          // On mobile, translate based on isOpen state
          isMobile ? (isOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0'
        } transition-[width,transform] duration-300 ease-in-out overflow-hidden`}
        aria-label="Main navigation"
        role="navigation"
      >
        {/* Cleaner gradient background */}
        <div className="absolute inset-0" style={{ 
          background: "linear-gradient(145deg, #003528 0%, #00382a 100%)",
          opacity: 1
        }}>
          {/* Add subtle grid pattern overlay with extremely reduced visibility */}
          <div className="absolute inset-0 opacity-[0.01]">
            <div className="w-full h-full" style={{ 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.3) 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }}></div>
          </div>
        </div>

        {/* Sidebar content container */}
        <div className="relative h-full flex flex-col text-emerald-50">
          {/* Sidebar Header - Modernized */}
          <div className={`flex items-center h-16 border-b border-white/20 w-full ${mini ? 'justify-center px-0' : 'justify-between px-6'}`}>
            {/* Logo */}
            <div className={`flex items-center ${mini ? 'hidden' : ''}`}>
              <img 
                src="/images/logo_admin2.png" 
                alt="Electoral System Logo" 
                className="h-10 w-auto object-contain"
              />
            </div>
            
            {/* Desktop collapse / expand, inline with the logo */}
            {!isMobile && (
              <button
                type="button"
                onClick={() => setCollapsed(!collapsed)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}
                title={mini ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                <Icon name={mini ? 'sidebar-expand' : 'sidebar-collapse'} className="h-6 w-6" />
              </button>
            )}

            {/* Mobile close button */}
            {isMobile && (
              <button 
                onClick={toggleSidebar}
                className="text-white hover:text-white focus:outline-none focus:ring-2 focus:ring-white p-1.5 ml-auto rounded-lg hover:bg-white/15 transition-colors"
                aria-label="Close sidebar"
                aria-expanded={isOpen}
              >
                <Icon name="close" className="h-6 w-6" />
              </button>
            )}
          </div>
          
          {/* Add custom styles in the component */}
          <style>{`
            /* Only show focus styles for keyboard navigation, not for mouse clicks */
            .focus-visible-only:focus:not(:focus-visible) {
              outline: none;
            }

            .focus-visible-only:focus-visible {
              outline: 2px solid rgba(0, 74, 54, 0.8);
              outline-offset: 2px;
            }

            /* Custom elegant scrollbar for sidebar */
            .elegant-scrollbar::-webkit-scrollbar {
              width: 4px;
            }
            
            .elegant-scrollbar::-webkit-scrollbar-track {
              background: transparent;
            }
            
            .elegant-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(255, 255, 255, 0.3);
              border-radius: 20px;
            }
            
            .elegant-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(255, 255, 255, 0.5);
            }

            /* For Firefox */
            .elegant-scrollbar {
              scrollbar-width: thin;
              scrollbar-color: rgba(255, 255, 255, 0.3) transparent;
            }
          `}</style>

          {/* Sidebar Menu - Updated with professional styling */}
          <nav className={`flex-1 ${mini ? 'px-4' : 'px-5'} py-4 overflow-y-auto elegant-scrollbar`} aria-label="Sidebar navigation">
            <ul className="space-y-1.5">
              {/* Dashboard - Updated with new home icon */}
              {/* Dashboard - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                  <Link 
                    to="/app/dashboard"
                    onClick={handleMenuItemClick}
                    className={`flex items-center px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isActive('/dashboard') 
                        ? 'bg-white/80 text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-current={isActive('/dashboard') ? 'page' : undefined}
                  >
                    <div className={`flex items-center justify-center w-6 h-6 ${isActive('/dashboard') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                      <Icon name="dashboard" className="h-5 w-5" />
                    </div>
                    <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Dashboard</span>
                  </Link>
                </li>
              )}
             
              
              {/* Centre Management - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                  <div>
                    <button
                      onClick={() => openMenu('centres')}
                      className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                        isMenuActive('/app/centres') 
                          ? 'bg-white text-gray-800 font-medium' 
                          : 'text-white hover:bg-white/10'
                      } rounded-lg focus:outline-none`}
                      aria-expanded={expandedMenus.centres}
                      aria-controls="centres-menu"
                    >
                      <div className="flex items-center">
                        <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/centres') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                          <Icon name="building" className="h-5 w-5" />
                        </div>
                        <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Centre Management</span>
                      </div>
                      {!mini && <Icon name="chevron-down" />}
                    </button>
                    
                    {!mini && expandedMenus.centres && (
                      <ul id="centres-menu" className="mt-1.5 pl-9 space-y-1">
                        <li>
                          <Link 
                            to="/app/centres/register"
                            onClick={handleMenuItemClick}
                            className={`flex items-center px-3 py-1.5 focus-visible-only ${
                              isActive('/app/centres/register') 
                                ? 'bg-white/80 text-gray-800 font-medium' 
                                : 'text-white hover:bg-white/10'
                            } transition-colors duration-200 rounded-lg focus:outline-none`}
                            aria-current={isActive('/app/centres/register') ? 'page' : undefined}
                          >
                            <Icon name="plus-square" className="h-5 w-5 mr-2" />
                            <span className="text-base">Register Centre</span>
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/app/centres/upload"
                            onClick={handleMenuItemClick}
                            className={`flex items-center px-3 py-1.5 focus-visible-only ${
                              isActive('/app/centres/upload') 
                                ? 'bg-white/80 text-gray-800 font-medium' 
                                : 'text-white hover:bg-white/10'
                            } transition-colors duration-200 rounded-lg focus:outline-none`}
                            aria-current={isActive('/app/centres/upload') ? 'page' : undefined}
                          >
                            <Icon name="upload" className="h-5 w-5 mr-2" />
                            <span className="text-base">Upload Centre</span>
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/app/centres/manage-polling"
                            onClick={handleMenuItemClick}
                            className={`flex items-center px-3 py-1.5 focus-visible-only ${
                              isActive('/app/centres/manage-polling') 
                                ? 'bg-white/80 text-gray-800 font-medium' 
                                : 'text-white hover:bg-white/10'
                            } transition-colors duration-200 rounded-lg focus:outline-none`}
                            aria-current={isActive('/app/centres/manage-polling') ? 'page' : undefined}
                          >
                            <Icon name="building" className="h-5 w-5 mr-2" />
                            <span className="text-base">Manage Centre</span>
                          </Link>
                        </li>
                      </ul>
                  )}
                </div>
              </li>
              )}
              
              {/* Candidate Management - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <div>
                  <button
                    onClick={() => openMenu('candidates')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isMenuActive('/app/candidates') 
                        ? 'bg-white text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.candidates}
                    aria-controls="candidates-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/candidates') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="users" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Candidate Management</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.candidates && (
                    <ul id="candidates-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/candidates/register"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/candidates/register') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/candidates/register') ? 'page' : undefined}
                        >
                          <Icon name="user-plus" className="h-5 w-5 mr-2" />
                          <span className="text-base">Register Candidate</span>
                        </Link>
                      </li>
                  
                      <li>
                        <Link 
                          to="/app/candidates/manage"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/candidates/manage') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/candidates/manage') ? 'page' : undefined}
                        >
                          <Icon name="users" className="h-5 w-5 mr-2" />
                          <span className="text-base">Manage Candidates</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              )}

              {/* Citizens - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <Link 
                  to="/app/users"
                  onClick={handleMenuItemClick}
                  className={`flex items-center px-3 py-2 transition-all duration-200 group focus-visible-only ${
                    isActive('/users') 
                      ? 'bg-white/80 text-gray-800 font-medium' 
                      : 'text-white hover:bg-white/10'
                  } rounded-lg focus:outline-none`}
                  aria-current={isActive('/users') ? 'page' : undefined}
                >
                  <div className={`flex items-center justify-center w-6 h-6 ${isActive('/users') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                    <Icon name="citizens" className="h-5 w-5" />
                  </div>
                  <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Citizens</span>
                </Link>
              </li>
              )}

     
              {/* Guide Management - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <div>
                  <button
                    onClick={() => openMenu('guides')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isMenuActive('/app/guides') 
                        ? 'bg-white text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.guides}
                    aria-controls="guides-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/guides') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="book-open" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Guide Management</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.guides && (
                    <ul id="guides-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/guides/upload"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/guides/upload') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/guides/upload') ? 'page' : undefined}
                        >
                          <Icon name="upload" className="h-5 w-5 mr-2" />
                          <span className="text-base">Upload Guide</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/app/guides/manage"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/guides/manage') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/guides/manage') ? 'page' : undefined}
                        >
                          <Icon name="file-text" className="h-5 w-5 mr-2" />
                          <span className="text-base">Manage Guides</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              )}
               
              {/* Analytics - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <Link 
                  to="/app/analytics"
                  onClick={handleMenuItemClick}
                  className={`flex items-center px-3 py-2 transition-all duration-200 group focus-visible-only ${
                    isActive('/analytics') 
                      ? 'bg-white/80 text-gray-800 font-medium' 
                      : 'text-white hover:bg-white/10'
                  } rounded-lg focus:outline-none`}
                  aria-current={isActive('/analytics') ? 'page' : undefined}
                >
                  <div className={`flex items-center justify-center w-6 h-6 ${isActive('/analytics') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                    <Icon name="chart-pie" className="h-5 w-5" />
                  </div>
                  <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Analytics</span>
                </Link>
              </li>
              )}
              
              {/* Administrators - Dropdown Menu - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <div>
                  <button
                    onClick={() => openMenu('administrators')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isMenuActive('/app/administrators') 
                        ? 'bg-white text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.administrators}
                    aria-controls="administrators-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/administrators') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="user-shield" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Administrators</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.administrators && (
                    <ul id="administrators-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/administrator"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/administrator') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/administrator') ? 'page' : undefined}
                        >
                          <Icon name="user-plus" className="h-5 w-5 mr-2" />
                          <span className="text-base">Add/Create Admin</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/app/administrators/all"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/administrators/all') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/administrators/all') ? 'page' : undefined}
                        >
                          <Icon name="user-shield" className="h-5 w-5 mr-2" />
                          <span className="text-base">View All Admins</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              )}
              
              {/* Feedback - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <Link 
                  to="/app/feedback"
                  onClick={handleMenuItemClick}
                  className={`flex items-center px-3 py-2 transition-all duration-200 group focus-visible-only ${
                    isActive('/feedback') 
                      ? 'bg-white/80 text-gray-800 font-medium' 
                      : 'text-white hover:bg-white/10'
                  } rounded-lg focus:outline-none`}
                  aria-current={isActive('/feedback') ? 'page' : undefined}
                >
                  <div className={`flex items-center justify-center w-6 h-6 ${isActive('/feedback') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                    <Icon name="feedback" className="h-5 w-5" />
                  </div>
                  <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Feedback</span>
                </Link>
              </li>
              )}
              
              {/* Reports - Dropdown Menu - Available for everyone */}
              <li>
                <div>
                  <button
                    onClick={() => openMenu('reports')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isMenuActive('/app/reports') 
                        ? 'bg-white text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.reports}
                    aria-controls="reports-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/reports') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="report" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Citizens Reports</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.reports && (
                    <ul id="reports-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/reports/all"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/reports/all') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/reports/all') ? 'page' : undefined}
                        >
                          <Icon name="report" className="h-5 w-5 mr-2" />
                          <span className="text-base">All Reports</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/app/reports/manage"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/reports/manage') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/reports/manage') ? 'page' : undefined}
                        >
                          <Icon name="sliders" className="h-5 w-5 mr-2" />
                          <span className="text-base">Manage Reports</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              
              {/* Notifications - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <div>
                  <button
                    onClick={() => openMenu('notifications')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only ${
                      isMenuActive('/app/notifications') 
                        ? 'bg-white text-gray-800 font-medium' 
                        : 'text-white hover:bg-white/10'
                    } rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.notifications}
                    aria-controls="notifications-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/notifications') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="bell" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Notifications</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.notifications && (
                    <ul id="notifications-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/notifications/create"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/notifications/create') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/notifications/create') ? 'page' : undefined}
                        >
                          <Icon name="plus-square" className="h-5 w-5 mr-2" />
                          <span className="text-base">Create Notification</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/app/notifications/all"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/notifications/all') 
                              ? 'bg-white/80 text-gray-800 font-medium' 
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/notifications/all') ? 'page' : undefined}
                        >
                          <Icon name="bell" className="h-5 w-5 mr-2" />
                          <span className="text-base">All Notifications</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              )}
              
              {/* Settings - Show only for Limited Admin */}
              {isAdmin() && (
                <li>
                <div>
                  <button
                    onClick={() => openMenu('settings')}
                    className={`w-full flex items-center justify-between px-3 py-2 transition-all duration-200 group focus-visible-only text-white hover:bg-white/10 rounded-lg focus:outline-none`}
                    aria-expanded={expandedMenus.settings}
                    aria-controls="settings-menu"
                  >
                    <div className="flex items-center">
                      <div className={`flex items-center justify-center w-6 h-6 ${isMenuActive('/app/settings') ? 'text-gray-800' : 'text-white group-hover:text-white'}`}>
                        <Icon name="settings" className="h-5 w-5" />
                      </div>
                      <span className={`ml-3 font-medium text-lg whitespace-nowrap ${mini ? 'hidden' : ''}`}>Settings</span>
                    </div>
                    {!mini && <Icon name="chevron-down" />}
                  </button>
                  
                  {!mini && expandedMenus.settings && (
                    <ul id="settings-menu" className="mt-1.5 pl-9 space-y-1">
                      <li>
                        <Link 
                          to="/app/settings"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/settings') && location.pathname === '/app/settings'
                              ? 'bg-white/80 text-gray-800 font-medium'
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/settings') && location.pathname === '/app/settings' ? 'page' : undefined}
                        >
                          <Icon name="plus-square" className="h-5 w-5 mr-2" />
                          <span className="text-base">Add Settings</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/app/settings/manage"
                          onClick={handleMenuItemClick}
                          className={`flex items-center px-3 py-1.5 focus-visible-only ${
                            isActive('/app/settings/manage')
                              ? 'bg-white/80 text-gray-800 font-medium'
                              : 'text-white hover:bg-white/10'
                          } transition-colors duration-200 rounded-lg focus:outline-none`}
                          aria-current={isActive('/app/settings/manage') ? 'page' : undefined}
                        >
                          <Icon name="sliders" className="h-5 w-5 mr-2" />
                          <span className="text-base">Manage Settings</span>
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              </li>
              )}
         
            </ul>
          </nav>

          {/* Sign out, pinned to the bottom of the sidebar */}
          <div className={`shrink-0 border-t border-white/15 ${mini ? 'px-4' : 'px-5'} py-3`}>
            <button
              type="button"
              onClick={() => logout()}
              className="flex w-full items-center rounded-lg px-3 py-2 text-white transition-colors duration-200 hover:bg-white/10 focus-visible-only focus:outline-none"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                <Icon name="logout" className="h-5 w-5" />
              </span>
              <span className={`ml-3 text-lg font-medium ${mini ? 'hidden' : ''}`}>Logout</span>
            </button>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
          
          