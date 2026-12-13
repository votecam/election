import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../../services/apiService';
import { FileTypeIcon, fileTypeFromPath } from '../../common/Icon';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';

const ManageGuide = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMenu, setActiveMenu] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  
  const menuButtonRefs = useRef({});
  const menuRef = useRef(null);
  
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [guideToDelete, setGuideToDelete] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [successAlert, setSuccessAlert] = useState({ show: false, message: '' });
  
  // Fetch guides from API
  useEffect(() => {
    fetchGuides();
  }, [pagination.page]);
  
  const fetchGuides = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.guides.getGuides(pagination.page, pagination.limit);
      
      if (response && response.status === 'success' && response.data) {
        setGuides(response.data.guides || []);
        setPagination(response.data.pagination || pagination);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      console.error('Failed to fetch guides:', err);
      setError(err.message || 'Failed to fetch guides. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      // Close action menu
      if (activeMenu !== null && 
          menuRef.current && 
          !menuRef.current.contains(event.target) &&
          menuButtonRefs.current[activeMenu] && 
          !menuButtonRefs.current[activeMenu].contains(event.target)) {
        setActiveMenu(null);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeMenu]);
  
  // Calculate dropdown position
  const getDropdownPosition = (id) => {
    if (!menuButtonRefs.current[id]) return {};
    
    const button = menuButtonRefs.current[id];
    const rect = button.getBoundingClientRect();
    const dropdownWidth = 160;
    const dropdownHeight = 130; // Approximate height of dropdown

    // Check if the dropdown would go beyond the bottom of the viewport
    const viewportHeight = window.innerHeight;
    const belowSpace = viewportHeight - rect.bottom;
    const aboveSpace = rect.top;
    
    // Check if there's more space above or below
    if (belowSpace < dropdownHeight && aboveSpace > belowSpace) {
      // Position above if there's not enough space below
      return {
        position: 'fixed',
        bottom: `${viewportHeight - rect.top + window.scrollY + 5}px`,
        left: `${rect.left + window.scrollX - 100}px`,
        width: `${dropdownWidth}px`
      };
    } else {
      // For items near the right edge, place dropdown to the left
      const viewportWidth = window.innerWidth;
      const rightSpace = viewportWidth - rect.right;
      
      if (rightSpace < dropdownWidth + 10) {
        return {
          position: 'fixed',
          top: `${rect.top + window.scrollY}px`,
          right: `${viewportWidth - rect.left + 10}px`,
          width: `${dropdownWidth}px`
        };
      }
      
      // Default: position to the right
      return {
        position: 'fixed',
        top: `${rect.top + window.scrollY}px`,
        left: `${rect.right + window.scrollX + 5}px`,
        width: `${dropdownWidth}px`
      };
    }
  };
  
  // Handle search
  const filteredGuides = guides.filter(guide => {
    return guide.title.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Handle guide actions
  const handleViewGuide = (guide, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (guide.file_path) {
      // Open the file in a new window using the correct API URL
      const viewUrl = `https://api.votecam.org/uploads/guides/${guide.file_path.split('/').pop()}`;
      window.open(viewUrl, '_blank');
    }
    setActiveMenu(null);
  };
  
  const handleDownloadGuide = (guide, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Instead of using an anchor tag, use the Fetch API
    if (guide.file_path) {
      // Log the download attempt
      alert(`Download functionality for "${guide.title}" will be implemented in a future update.`);
      
      // In a real implementation, you would use fetch to get the file and save it
      // fetch(import.meta.env.VITE_API_URL + guide.file_path)
      //   .then(response => response.blob())
      //   .then(blob => {
      //     const url = window.URL.createObjectURL(blob);
      //     const a = document.createElement('a');
      //     a.style.display = 'none';
      //     a.href = url;
      //     a.download = guide.title || 'guide';
      //     document.body.appendChild(a);
      //     a.click();
      //     window.URL.revokeObjectURL(url);
      //   });
    }
    setActiveMenu(null);
  };
  
  // Handle guide deletion
  const confirmDeleteGuide = async () => {
    if (!guideToDelete) return;
    try {
      setSubmitError(null);
      setLoading(true);
      await apiService.guides.deleteGuide(guideToDelete.id);
      setGuides(guides.filter(g => g.id !== guideToDelete.id));
      setShowDeleteConfirmation(false);
      setGuideToDelete(null);
      await fetchGuides();
      setSuccessAlert({ show: true, message: `Guide "${guideToDelete.title}" deleted successfully.` });
      setTimeout(() => setSuccessAlert({ show: false, message: '' }), 4000);
    } catch (err) {
      setSubmitError(err.message || 'Failed to delete guide');
    } finally {
      setLoading(false);
    }
  };
  const cancelDeleteGuide = () => {
    setShowDeleteConfirmation(false);
    setGuideToDelete(null);
    setSubmitError(null);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // File-type icon (PDF, Word, Excel, PowerPoint) for a guide
  const getFileIcon = (filePath) => <FileTypeIcon type={fileTypeFromPath(filePath)} className="h-8 w-8" />;
  
  // Skeleton loader component for table rows
  const GuideSkeleton = () => {
    return (
      <>
        {[...Array(5)].map((_, index) => (
          <tr key={index} className="animate-pulse">
            <td className="px-3 py-4 whitespace-nowrap">
              <div className="h-4 w-4 bg-gray-200 rounded-full mx-auto"></div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center">
                <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center bg-gray-200 rounded-md"></div>
                <div className="ml-3 w-full">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
            </td>
            <td className="px-3 py-4 whitespace-nowrap text-center">
              <div className="h-5 w-5 bg-gray-200 rounded-full mx-auto"></div>
            </td>
          </tr>
        ))}
      </>
    );
  };
  
  // Error state
  if (error && guides.length === 0) {
    return (
      <div className="w-full">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
          <header>
            <h1 className="text-3xl font-bold text-gray-800">Manage Guides</h1>
            <div className="w-24 h-0.5 bg-emerald-600 rounded-sm mt-1"></div>
            <p className="text-sm text-gray-600 mt-2">View and manage guide documents</p>
          </header>
        </div>
        
        <div className="bg-white p-8 rounded-md border border-gray-200">
          <div className="text-center">
            <div className="rounded-full h-12 w-12 bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Icon name="alert-circle" className="h-6 w-6 text-red-600" />
            </div>
            <p className="text-red-600 font-medium mb-2">Error loading guides</p>
            <p className="text-gray-500 mb-4">{error}</p>
            <button 
              onClick={fetchGuides}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
        <header>
          <h1 className="text-3xl font-bold text-gray-800">Manage Guides</h1>
          <div className="w-24 h-0.5 bg-emerald-600 rounded-sm mt-1"></div>
          <p className="text-sm text-gray-600 mt-2">View and manage guide documents</p>
        </header>
        
        <div className="mt-4 md:mt-0">
          <Link
            to="/app/guides/upload"
            className="inline-flex items-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-none text-white focus:outline-none focus:ring-1 focus:ring-offset-1 transition-all duration-300"
            style={{ 
              background: "linear-gradient(to right, #00694B, #005941)",
              "--tw-ring-color": "#00694B" 
            }}
          >
            <Icon name="upload" className="h-5 w-5 mr-2" />
            Upload New Guide
          </Link>
        </div>
      </div>
      
      {/* Search */}
      <div className="mb-6">
        <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search guides by title" />
      </div>
      
      {successAlert.show && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-emerald-800">
                {successAlert.message}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Guides Table */}
      <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-medium text-gray-700 uppercase w-16">
                  #
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-sm font-medium text-gray-700 uppercase">
                  Guide Title
                </th>
                <th scope="col" className="px-6 py-3.5 text-left text-sm font-medium text-gray-700 uppercase">
                  Upload Date
                </th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-medium text-gray-700 uppercase w-20">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && guides.length === 0 ? (
                <GuideSkeleton />
              ) : filteredGuides.length > 0 ? (
                filteredGuides.map((guide, index) => (
                  <tr key={guide.id} className="hover:bg-gray-50">
                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 min-w-64">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center">
                          {getFileIcon(guide.file_path)}
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-semibold text-gray-900">
                            {guide.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(guide.createdAt)}
                    </td>
                    <td className="px-3 py-4 whitespace-nowrap text-center relative">
                      <button
                        ref={el => menuButtonRefs.current[guide.id] = el}
                        onClick={() => setActiveMenu(activeMenu === guide.id ? null : guide.id)}
                        className="text-gray-500 hover:text-emerald-600 focus:outline-none"
                      >
                        <Icon name="more-vertical" className="h-5 w-5" />
                      </button>
                      
                      {activeMenu === guide.id && (
                        <div
                          ref={menuRef}
                          className="fixed bg-white border border-gray-200 rounded-md z-50"
                          style={getDropdownPosition(guide.id)}
                        >
                          <div className="py-1">
                            <button
                              className="flex items-center w-full text-left px-4 py-2.5 text-sm text-emerald-600 hover:bg-gray-100"
                              onClick={async () => {
                                if (guide.file_path) {
                                  try {
                                    const response = await fetch(`https://api.votecam.org/uploads/guides/${guide.file_path.split('/').pop()}`, { 
                                      method: 'GET',
                                      headers: {
                                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                                      }
                                    });
                                    if (!response.ok) throw new Error('Failed to download file');
                                    const blob = await response.blob();
                                    let filename = guide.file_path.split('/').pop() || guide.title || 'guide';
                                    const url = window.URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.style.display = 'none';
                                    a.href = url;
                                    a.download = filename;
                                    document.body.appendChild(a);
                                    a.click();
                                    window.URL.revokeObjectURL(url);
                                    document.body.removeChild(a);
                                  } catch (err) {
                                    console.error('Download error:', err);
                                    alert('Failed to download file.');
                                  }
                                }
                              }}
                            >
                              <Icon name="download" className="mr-2 h-4 w-4 text-emerald-600" />
                              Download
                            </button>
                            <button
                              className="flex items-center w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-gray-100"
                              onClick={() => {
                                setGuideToDelete(guide);
                                setShowDeleteConfirmation(true);
                                setActiveMenu(null);
                              }}
                            >
                              <Icon name="trash" className="mr-2 h-4 w-4 text-red-600" />
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Icon name="file-text" className="h-10 w-10 text-gray-400 mb-3" />
                      <p>No guides found matching your search criteria.</p>
                      {!searchTerm && (
                        <Link 
                          to="/app/guides/upload"
                          className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none"
                        >
                          Upload Your First Guide
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Pagination would go here */}
      {pagination.pages > 1 && (
        <div className="mt-4 flex justify-center">
          <nav className="flex items-center">
            <button
              onClick={() => setPagination({...pagination, page: Math.max(1, pagination.page - 1)})}
              disabled={pagination.page === 1}
              className={`px-3 py-1 rounded-l-md border ${
                pagination.page === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Previous
            </button>
            {Array.from({length: pagination.pages}, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setPagination({...pagination, page})}
                className={`px-3 py-1 border-t border-b ${
                  pagination.page === page
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setPagination({...pagination, page: Math.min(pagination.pages, pagination.page + 1)})}
              disabled={pagination.page === pagination.pages}
              className={`px-3 py-1 rounded-r-md border ${
                pagination.page === pagination.pages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Next
            </button>
          </nav>
        </div>
      )}

      {showDeleteConfirmation && guideToDelete && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="bg-white rounded-lg w-full max-w-md mx-4 overflow-hidden" style={{ pointerEvents: 'auto' }}>
            {/* Header */}
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <Icon name="warning" className="h-6 w-6 text-red-600" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Guide</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to delete the guide "{guideToDelete.title}"? This action cannot be undone.
                    </p>
                    {submitError && (
                      <div className="mt-3 p-2 bg-red-50 rounded border border-red-200">
                        <p className="text-sm text-red-600">{submitError}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                className="w-full inline-flex justify-center rounded-md border border-transparent px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
                onClick={confirmDeleteGuide}
              >
                Delete
              </button>
              <button 
                type="button" 
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={cancelDeleteGuide}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageGuide; 