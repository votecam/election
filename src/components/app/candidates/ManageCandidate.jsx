import React, { useState, useRef, useEffect } from 'react';
import apiService from '../../../services/apiService';
import axios from 'axios';
import ViewCandidateModal from './ViewCandidateModal';
import EditCandidateModal from './EditCandidateModal';
import Icon from '../../common/Icon';
import DataTable, { RowAction } from '../../common/DataTable';
import PageHeader, { HeaderButton } from '../../common/PageHeader';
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
      <PageHeader
        title="Manage Candidates"
        description="View and manage election candidates across all parties"
        actions={<HeaderButton href="/app/candidates/register" icon="plus">Add Candidate</HeaderButton>}
      />

      <div className="mb-4">
        <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onClear={() => setSearchTerm('')} placeholder="Search candidates by name, party or position" />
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
      
      {error && !loading && (
        <div className="mb-4 flex items-center gap-2 rounded-sm border border-red-200 bg-white px-4 py-3 text-sm text-red-700">
          <Icon name="x-circle" className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {!error && (
        <DataTable
          loading={loading}
          rows={loading ? [] : filteredCandidates}
          empty={{ title: 'No candidates found', text: "Try adjusting your search to find what you're looking for." }}
          pagination={{
            page: pagination.page,
            totalPages: pagination.pages,
            totalItems: pagination.total,
            pageSize: pagination.limit,
            onPageChange: handlePageChange,
          }}
          columns={[
            {
              key: 'n', header: '#', headerClassName: 'w-12',
              render: (_, i) => <span className="text-gray-400">{(pagination.page - 1) * pagination.limit + i + 1}</span>,
            },
            {
              key: 'name', header: 'Candidate',
              render: (c) => (
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
                    {c.candidate_image ? (
                      <img
                        src={getImageUrl(c.candidate_image)}
                        alt={c.name}
                        className="h-full w-full object-cover"
                        onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <Icon name="user" className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <span className="font-medium text-gray-900">{c.name}</span>
                </div>
              ),
            },
            { key: 'party', header: 'Party', className: 'whitespace-nowrap', render: (c) => getPartyBadge(c.party_id) },
            { key: 'position', header: 'Position', hideBelow: 'md' },
            {
              key: 'election_type', header: 'Election type', hideBelow: 'lg',
              render: (c) => (c.election_type ? c.election_type.charAt(0).toUpperCase() + c.election_type.slice(1) : 'N/A'),
            },
            {
              key: 'actions', header: 'Actions', align: 'right',
              render: (c) => (
                <div className="flex justify-end gap-1.5">
                  <RowAction icon="eye" label="View candidate" onClick={() => handleViewCandidate(c)} />
                  <RowAction icon="edit" label="Edit candidate" onClick={() => handleEditCandidate(c)} />
                  <RowAction icon="trash" label="Delete candidate" tone="danger" onClick={() => handleDirectDelete(c.id, c.name)} />
                </div>
              ),
            },
          ]}
        />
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