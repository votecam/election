import React, { useState, useRef, useEffect } from 'react';
import apiService from '../../../services/apiService';
import axios from 'axios';
import ViewCandidateModal from './ViewCandidateModal';
import EditCandidateModal from './EditCandidateModal';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';

// Create axios instance with base URL from env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const ManageCandidate = () => {
  const [candidates, setCandidates] = useState([]);
  const [parties, setParties] = useState({});  // Changed to an object for party lookup by ID
  const [loading, setLoading] = useState(true);
  const [partyLoading, setPartyLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const menuButtonRefs = useRef({});
  const menuRef = useRef(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  
  // Fetch all parties when component mounts
  useEffect(() => {
    const fetchAllParties = async () => {
      try {
        setPartyLoading(true);
        // Use apiService.parties.getAll() to fetch parties
        const response = await apiService.parties.getAll();
        
        
        // Process party data into a map for easy lookup
        const partiesMap = {};
        
        // Handle the response format from the API
        if (response && response.status === 'success' && Array.isArray(response.data)) {
          response.data.forEach(party => {
            partiesMap[party.id] = {
              id: party.id,
              name: party.name,
              logo: party.logo,
              color: party.color
            };
          });
          setParties(partiesMap);
        } else {
          console.error('Unexpected party data format:', response);
        }
      } catch (error) {
        console.error('Error fetching parties:', error);
      } finally {
        setPartyLoading(false);
      }
    };
    
    fetchAllParties();
  }, []);
  
  // Fetch candidates data from API
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        setLoading(true);
        const response = await apiService.candidates.getAll(pagination.page, pagination.limit);
        
        // Check if response has the expected structure
        if (response && response.candidates) {
          setCandidates(response.candidates);
          setPagination(response.pagination || pagination);
        }
      } catch (error) {
        console.error('Error fetching candidates:', error);
        setError('Failed to load candidates. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCandidates();
  }, [pagination.page, pagination.limit]);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      
      // Only close the menu if the click is outside both the menu and the button that opened it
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
  
  // Get party details by ID
  const getParty = (partyId) => {
    if (!partyId) return { name: 'Unknown', color: '#808080' };
    return parties[partyId] || { name: partyId, color: '#808080', id: partyId };
  };
  
  // Filter candidates client-side for search functionality
  const filteredCandidates = candidates.filter(candidate => {
    const party = getParty(candidate.party_id);
    const matchesSearch = !searchTerm || 
                         candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         candidate.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (party.name && party.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesSearch;
  });
  
  // Get image URL - simplified to use direct URLs from API
  const getImageUrl = (imagePath) => {
    return imagePath; // Return the URL directly without modification
  };

  // Get party badge component
  const getPartyBadge = (partyId) => {
    if (partyLoading) {
      return (
        <div className="flex items-center">
          <div className="w-4 h-4 mr-2 rounded-full border-2 border-t-transparent border-emerald-600 animate-spin"></div>
          <span className="text-sm">Loading party info...</span>
        </div>
      );
    }
    
    const party = getParty(partyId);
    
    return (
      <div className="flex items-center space-x-2">
        {party.logo ? (
          <div className="w-6 h-6 relative">
            {/* Always display the colored circle with initial as fallback */}
            <div 
              className="absolute inset-0 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: party.color || '#808080' }}
            >
              {party.name ? party.name.charAt(0) : partyId.charAt(0)}
            </div>
            {/* Try to load the image on top */}
            <img 
              src={getImageUrl(party.logo)}
              alt={party.name} 
              className="w-6 h-6 rounded-full object-cover absolute inset-0 z-10"
              style={{opacity: 0}} /* Start transparent */
              onLoad={(e) => {
                e.target.style.opacity = "1"; /* Make visible if load succeeds */
              }}
              onError={(e) => {
                /* Keep fallback visible on error */
                console.error(`Failed to load party logo: ${e.target.src}`);
                e.target.onerror = null;
              }}
            />
          </div>
        ) : (
          <div 
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
            style={{ backgroundColor: party.color || '#808080' }}
          >
            {party.name ? party.name.charAt(0) : partyId.charAt(0)}
          </div>
        )}
        <span className="text-sm font-medium">{party.name || partyId}</span>
      </div>
    );
  };

  // Get filter label
  const getFilterLabel = () => {
    switch (statusFilter) {
      case 'all':
        return 'All Statuses';
      case 'active':
        return 'Active Only';
      case 'inactive':
        return 'Inactive Only';
      case 'pending':
        return 'Pending Only';
      default:
        return 'All Statuses';
    }
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= pagination.pages) {
      setPagination({
        ...pagination,
        page: newPage
      });
    }
  };

  // Function to open view modal with selected candidate
  const handleViewCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setIsViewModalOpen(true);
  };

  // Function to open edit modal with selected candidate
  const handleEditCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setIsEditModalOpen(true);
  };

  // Function to handle candidate update
  const handleCandidateUpdated = (updatedCandidate) => {
    // Update the candidates list with the updated candidate
    setCandidates(candidates.map(candidate => 
      candidate.id === updatedCandidate.id ? updatedCandidate : candidate
    ));
    
    // Update selected candidate if it's open in view modal
    if (selectedCandidate && selectedCandidate.id === updatedCandidate.id) {
      setSelectedCandidate(updatedCandidate);
    }
    
    // Show success message
    setSuccessMessage('Candidate updated successfully');
    
    // Clear success message after a delay
    setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
  };

  // Function to handle candidate deletion
  const handleCandidateDeleted = (candidateId) => {
    // Remove the deleted candidate from the list
    setCandidates(candidates.filter(candidate => candidate.id !== candidateId));
    
    // Close view modal
    setIsViewModalOpen(false);
    
    // Show success message
    setSuccessMessage('Candidate deleted successfully');
    
    // Clear success message after a delay
    setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
  };

  // Function to handle direct delete button click
  const handleDirectDelete = (candidateId, candidateName) => {
    setSelectedCandidate({
      id: candidateId,
      name: candidateName
    });
    setShowDeleteConfirmation(true);
  };

  // Confirm delete candidate
  const confirmDeleteCandidate = async () => {
    try {
      setSubmitError(null);
      const candidateName = selectedCandidate.name || 'Unknown';
      
      // Use the apiService to delete the candidate
      await apiService.candidates.deleteCandidate(selectedCandidate.id);
      
      // Remove the deleted candidate from the state
      setCandidates(candidates.filter(c => c.id !== selectedCandidate.id));
      
      // Update pagination if needed
      const newTotalCount = pagination.total - 1;
      const newTotalPages = Math.ceil(newTotalCount / pagination.limit);
      
      // Update pagination state
      setPagination(prev => ({
        ...prev,
        total: newTotalCount,
        pages: newTotalPages
      }));
      
      // Close the delete confirmation
      setShowDeleteConfirmation(false);
      setSelectedCandidate(null);
      
      // Close the view modal if it's open
      setIsViewModalOpen(false);
      
      // Show success message
      setSuccessMessage(`Candidate "${candidateName}" has been deleted successfully.`);
      
      // Clear success message after a delay
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Error deleting candidate:', error);
      setSubmitError(error.message || 'Failed to delete candidate');
    }
  };
  
  // Cancel delete
  const cancelDeleteCandidate = () => {
    setShowDeleteConfirmation(false);
    setSelectedCandidate(null);
  };

  // Skeleton loader component for table rows
  const SkeletonTableRow = () => (
    <tr className="animate-pulse">
      <td className="px-6 py-5 whitespace-nowrap">
        <div className="h-4 w-8 bg-gray-200 rounded"></div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="h-12 w-12 rounded-full bg-gray-200"></div>
      </td>
      <td className="px-6 py-5">
        <div className="h-5 w-36 bg-gray-200 rounded"></div>
      </td>
      <td className="px-6 py-5 whitespace-nowrap">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-full bg-gray-200"></div>
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
        </div>
      </td>
      <td className="px-6 py-5">
        <div className="h-4 w-20 bg-gray-200 rounded"></div>
      </td>
      <td className="px-6 py-5">
        <div className="h-4 w-24 bg-gray-200 rounded"></div>
      </td>
      <td className="px-6 py-5 whitespace-nowrap text-right">
        <div className="flex justify-end">
          <div className="w-8 h-8 rounded-full bg-gray-200"></div>
        </div>
      </td>
    </tr>
  );

  // Skeleton loader for pagination
  const SkeletonPagination = () => (
    <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-4 rounded-lg animate-pulse">
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <div className="h-5 w-64 bg-gray-200 rounded"></div>
        </div>
        <div>
          <nav className="relative z-0 inline-flex rounded-md -space-x-px" aria-label="Pagination">
            <div className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-gray-200 h-10 w-10"></div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-gray-200 h-10 w-10 mx-1"></div>
            ))}
            <div className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-gray-200 h-10 w-10"></div>
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Manage Candidates</h1>
        <p className="text-base text-gray-600 mt-3">View and manage election candidates across all parties</p>
      </div>
      
      {/* Search and filters */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
        <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search candidates by name, party or position" className="w-full md:w-3/4" />
        
        <div className="w-full md:w-auto flex">
          <a 
            href="/app/candidates/register" 
            className="w-full md:inline-flex items-center px-4 py-2 border border-transparent rounded-md text-base font-medium text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            <Icon name="plus" className="-ml-1 mr-2 h-5 w-5" />
            Add Candidate
          </a>
        </div>
      </div>
      
      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 relative">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{successMessage}</p>
            </div>
          </div>
          <button 
            className="absolute top-4 right-4 text-emerald-600 hover:text-emerald-800"
            onClick={() => setSuccessMessage(null)}
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
      )}
      
      {/* Error Message */}
      {submitError && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 relative">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="x-circle" className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-600">{submitError}</p>
            </div>
          </div>
          <button 
            className="absolute top-4 right-4 text-red-600 hover:text-red-800"
            onClick={() => setSubmitError(null)}
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
      </div>
      )}
      
      {/* Skeleton Table */}
      {loading && (
        <div className="overflow-hidden border border-gray-200 rounded-lg">
          <table className="min-w-full divide-y divide-gray-100">
            <thead>
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">#</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Photo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Candidate Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Party</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Position</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Election Type</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {[...Array(5)].map((_, index) => (
                <SkeletonTableRow key={index} />
              ))}
            </tbody>
          </table>
          <SkeletonPagination />
        </div>
      )}
      
      {/* Error state */}
      {error && !loading && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 my-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="x-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Candidates Table */}
      {!loading && !error && (
        <div className="overflow-hidden border border-gray-200 rounded-lg">
          <table className="min-w-full divide-y divide-gray-100">
            <thead>
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">#</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Photo</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Candidate Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Party</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Position</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Election Type</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredCandidates.length > 0 ? (
                filteredCandidates.map((candidate, index) => (
                  <tr key={candidate.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-5 whitespace-nowrap text-base text-gray-500">
                      {(pagination.page - 1) * pagination.limit + index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-12 w-12 rounded-full overflow-hidden bg-gray-100">
                        {candidate.candidate_image ? (
                          <img 
                            src={getImageUrl(candidate.candidate_image)}
                            alt={candidate.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://via.placeholder.com/100?text=Photo";
                            }}
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-gray-200 text-gray-500">
                            <Icon name="user" className="h-6 w-6" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-base font-medium text-gray-900">{candidate.name}</div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      {getPartyBadge(candidate.party_id)}
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-base text-gray-900">{candidate.position}</div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="text-base text-gray-900">{candidate.election_type ? 
                        candidate.election_type.charAt(0).toUpperCase() + candidate.election_type.slice(1) : 
                        'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-right">
                      <div className="flex justify-end">
                        <div className="relative">
                          <button
                            type="button"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white hover:bg-gray-100 focus:outline-none"
                            ref={el => menuButtonRefs.current[candidate.id] = el}
                            onClick={(e) => {
                              e.stopPropagation();
                              // Toggle the active menu
                              const newActiveMenu = activeMenu === candidate.id ? null : candidate.id;
                              setActiveMenu(newActiveMenu);
                            }}
                          >
                            <Icon name="more-vertical" className="h-5 w-5 text-gray-500" />
                          </button>
                          
                          {activeMenu === candidate.id && (
                            <div 
                              ref={menuRef} 
                              className="origin-top-right absolute w-48 rounded-md bg-white focus:outline-none z-50"
                              style={{
                                position: 'fixed',
                                top: menuButtonRefs.current[candidate.id]?.getBoundingClientRect().top - 120,
                                right: window.innerWidth - menuButtonRefs.current[candidate.id]?.getBoundingClientRect().right
                              }}
                            >
                              <div className="py-1 border border-gray-200 rounded-md" role="menu" aria-orientation="vertical">
                                <button
                                  type="button"
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                                  role="menuitem"
                                  onClick={() => {
                                    setActiveMenu(null);
                                    handleViewCandidate(candidate);
                                  }}
                                >
                                  <Icon name="eye" className="h-4 w-4 mr-3 text-gray-500" />
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                                  role="menuitem"
                                  onClick={() => {
                                    setActiveMenu(null);
                                    handleEditCandidate(candidate);
                                  }}
                                >
                                  <Icon name="edit" className="h-4 w-4 mr-3 text-gray-500" />
                                  Edit Candidate
                                </button>
                                <button
                                  type="button"
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 flex items-center"
                                  role="menuitem"
                                  onClick={() => {
                                    setActiveMenu(null);
                                    handleDirectDelete(candidate.id, candidate.name);
                                  }}
                                >
                                  <Icon name="trash" className="h-4 w-4 mr-3 text-red-500" />
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Icon name="empty" className="w-12 h-12 text-gray-300 mb-4" />
                      <p className="text-lg text-gray-500 font-medium">No candidates found</p>
                      <p className="text-base text-gray-400 mt-1">Try adjusting your search or filter to find what you're looking for.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Pagination */}
      {!loading && !error && filteredCandidates.length > 0 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-4 rounded-lg">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-base text-gray-700">
                Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </span> of{' '}
                <span className="font-medium">{pagination.total}</span> candidates
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                    pagination.page === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <span className="sr-only">Previous</span>
                  <Icon name="chevron-left" className="h-5 w-5" />
                </button>
                
                {/* Generate page buttons with ellipsis for large ranges */}
                {(() => {
                  // Function to generate page number buttons
                  const renderPageButton = (pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border ${
                        pagination.page === pageNum
                          ? 'z-10 bg-emerald-50 border-emerald-500 text-emerald-600'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      } text-sm font-medium`}
                    >
                      {pageNum}
                    </button>
                  );
                  
                  // Calculate which page buttons to show
                  const pageButtons = [];
                  
                  // Ensure pages is at least 1
                  const numPages = Math.max(1, pagination.pages);
                  
                  if (numPages <= 7) {
                    // If 7 or fewer pages, show all
                    for (let i = 1; i <= numPages; i++) {
                      pageButtons.push(renderPageButton(i));
                    }
                  } else {
                    // Always show first page
                    pageButtons.push(renderPageButton(1));
                    
                    // Show dots if current page is > 3
                    if (pagination.page > 3) {
                      pageButtons.push(
                        <span key="ellipsis1" className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                          ...
                        </span>
                      );
                    }
                    
                    // Calculate start and end of middle pages
                    let startPage = Math.max(2, pagination.page - 1);
                    let endPage = Math.min(numPages - 1, pagination.page + 1);
                    
                    // Adjust if at the beginning
                    if (pagination.page <= 3) {
                      endPage = Math.min(5, numPages - 1);
                    }
                    
                    // Adjust if at the end
                    if (pagination.page >= numPages - 2) {
                      startPage = Math.max(2, numPages - 4);
                    }
                    
                    // Add middle page buttons
                    for (let i = startPage; i <= endPage; i++) {
                      pageButtons.push(renderPageButton(i));
                    }
                    
                    // Show dots if current page is < (pages - 2)
                    if (pagination.page < numPages - 2) {
                      pageButtons.push(
                        <span key="ellipsis2" className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                          ...
                        </span>
                      );
                    }
                    
                    // Always show last page
                    pageButtons.push(renderPageButton(numPages));
                  }
                  
                  return pageButtons;
                })()}
                
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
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

      {/* View Candidate Modal */}
      <ViewCandidateModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        candidate={selectedCandidate}
        onCandidateDeleted={handleCandidateDeleted}
      />

      {/* Edit Candidate Modal */}
      <EditCandidateModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        candidate={selectedCandidate}
        onCandidateUpdated={handleCandidateUpdated}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="bg-white rounded-lg w-full max-w-md mx-4 overflow-hidden" style={{ pointerEvents: 'auto' }}>
            {/* Header */}
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <Icon name="warning" className="h-6 w-6 text-red-600" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Candidate</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to delete this candidate? This action cannot be undone.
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
                onClick={confirmDeleteCandidate}
              >
                Delete
              </button>
              <button 
                type="button" 
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={cancelDeleteCandidate}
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

export default ManageCandidate; 