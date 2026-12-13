import React, { useState, useRef, useEffect } from 'react';
import ViewCentreModal from './ViewCentreModal';
import EditCentreModal from './EditCentreModal';
import apiService from '../../../services/apiService';
import axios from 'axios';
import Icon from '../../common/Icon';
import DataTable, { RowAction } from '../../common/DataTable';
import PageHeader, { HeaderButton } from '../../common/PageHeader';
import SearchInput from '../../common/SearchInput';

// Create an axios instance with the correct base URL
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

const ManageCentre = () => {
  // State for centres data
  const [centres, setCentres] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  
  // Pagination state
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  
  // State for the view modal
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCentre, setSelectedCentre] = useState(null);
  
  // State for the edit modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [centreToEdit, setCentreToEdit] = useState(null);
  
  // State for delete confirmation
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [centreToDelete, setCentreToDelete] = useState(null);
  
  // Fetch centres from API
  const fetchCentres = async (page = 1) => {
    try {
      setTableLoading(true);
      setError(null);
      
      const data = await apiService.centres.getAllCentres(page);
      
      // Process centres data to ensure it's renderable
      const processedCentres = (data.centres || []).map(centre => {
        // Create a new object to avoid mutation
        const processedCentre = { ...centre };
        
        // Handle potential GeoJSON location object
        if (processedCentre.location && typeof processedCentre.location === 'object') {
          // If location is a GeoJSON object, convert to string representation
          if (processedCentre.location.type && processedCentre.location.coordinates) {
            processedCentre.locationDisplay = `${processedCentre.location.type} (${processedCentre.location.coordinates.join(', ')})`;
            processedCentre.location = processedCentre.locationDisplay;
          } else {
            // For other object types, convert to JSON string
            processedCentre.location = JSON.stringify(processedCentre.location);
          }
        }
        
        // Handle accessibility array
        if (Array.isArray(processedCentre.accessibility)) {
          processedCentre.accessibilityDisplay = processedCentre.accessibility.join(', ');
        } else {
          processedCentre.accessibilityDisplay = 'None';
        }
        
        // Handle opening time object
        if (processedCentre.opening_time && typeof processedCentre.opening_time === 'object') {
          processedCentre.openingTimeDisplay = `${processedCentre.opening_time.from} - ${processedCentre.opening_time.to}`;
        } else {
          processedCentre.openingTimeDisplay = 'Not specified';
        }
        
        // Ensure other fields have default values if they're undefined
        processedCentre.name = processedCentre.name || 'Unnamed Centre';
        processedCentre.region = processedCentre.region || 'Unknown Region';
        processedCentre.municipalities = processedCentre.municipalities || 'Unknown Municipality';
        processedCentre.subdivision = processedCentre.subdivision || 'Unknown Subdivision';
        processedCentre.department = processedCentre.department || 'Unknown Department';
        processedCentre.description = processedCentre.description || 'No description';
        processedCentre.contact_number = processedCentre.contact_number || 'N/A';
        processedCentre.wait_time = processedCentre.wait_time || 'Unknown';
        // processedCentre.stations = processedCentre.stations || 0;
        // processedCentre.status = processedCentre.status || 'unknown';
        
        return processedCentre;
      });
      
      setCentres(processedCentres);
      setPagination(data.pagination || { 
        total: 0, 
        page: 1, 
        limit: 10, 
        pages: 0 
      });
    } catch (err) {
      console.error('Error fetching centres:', err);
      setError(err.message || 'Failed to load centres. Please try again.');
      // Keep the previous data if we have it
      setCentres(prev => prev.length ? prev : []);
    } finally {
      setInitialLoading(false);
      setTableLoading(false);
    }
  };
  
  // Fetch centres on component mount
  useEffect(() => {
    fetchCentres(1);
  }, []);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      
      // Also close any open action menus when clicking outside
      const menuButtons = document.querySelectorAll('[id^="action-menu-"]');
      const clickedOnMenu = Array.from(menuButtons).some(el => el.contains(event.target));
      
      if (!clickedOnMenu) {
        setOpenMenuId(null);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);
  
  // Handle page change
  const handlePageChange = (newPage) => {
    // Make sure the page is within bounds
    if (newPage > 0 && newPage <= pagination.pages) {
      fetchCentres(newPage);
    }
  };
  
  // Handle search and filter
  const filteredCentres = centres.filter(centre => {
    const matchesSearch = centre.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         centre.region?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         centre.municipalities?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         centre.subdivision?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         centre.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  // Handle opening/closing menu
  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  // Determine if menu should display above (for bottom rows)
  const getMenuPosition = (centreId, index, total) => {
    // If in the last 2 rows, show menu above
    return index >= total - 2 ? { bottom: '100%', right: 0 } : { top: '100%', right: 0 };
  };

  // Handle opening the view modal
  const handleViewCentre = (centre) => {
    // Add onEdit and onDelete methods to the centre object
    const centreWithHandlers = {
      ...centre,
      onEdit: handleEditCentre,
      onDelete: handleDeleteCentre
    };
    
    setSelectedCentre(centreWithHandlers);
    setIsViewModalOpen(true);
  };

  // Handle closing the view modal
  const handleCloseViewModal = () => {
    setIsViewModalOpen(false);
    setTimeout(() => setSelectedCentre(null), 300); // Clear data after animation
  };

  // Handle opening the edit modal
  const handleEditCentre = (centre) => {
    setCentreToEdit(centre);
    setIsEditModalOpen(true);
    setOpenMenuId(null); // Close the action menu
  };
  
  // Handle closing the edit modal
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setTimeout(() => setCentreToEdit(null), 300); // Clear data after animation
  };
  
  // Handle saving edited centre
  const handleSaveCentre = async (updatedCentre) => {
    try {
      setError(null);
      // Start loading state for edit operation
      setTableLoading(true);
      
      // Call the API to update the centre
      await apiService.centres.updateCentre(updatedCentre.id, {
        name: updatedCentre.name,
        region: updatedCentre.region,
        municipalities: updatedCentre.municipalities,
        subdivision: updatedCentre.subdivision,
        department: updatedCentre.department,
        description: updatedCentre.description,
        contact_number: updatedCentre.contact_number,
        wait_time: updatedCentre.wait_time,
        accessibility: updatedCentre.accessibility,
        opening_time: updatedCentre.opening_time
      });
      
      // Update the centres array in state
    setCentres(centres.map(centre => 
      centre.id === updatedCentre.id ? updatedCentre : centre
    ));
      
      // Show success message
      showSuccessMessage(`Centre "${updatedCentre.name}" has been updated successfully.`);
      
      // Stop loading
      setTableLoading(false);
    } catch (error) {
      console.error('Error updating centre:', error);
      // Handle the error
      const errorMsg = error.message || 'Failed to update centre';
      setError(errorMsg);
      scrollToTop(); // Scroll to top so user can see the error
      setTableLoading(false);
    }
  };

  // Handle delete centre
  const handleDeleteCentre = (centre) => {
    setCentreToDelete(centre);
    setShowDeleteConfirmation(true);
    setError(null); // Clear any previous errors
  };

  // Scroll to top utility function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Show success message with auto-dismiss
  const showSuccessMessage = (message) => {
    setSuccessMessage(message);
    scrollToTop(); // Scroll to top so user can see the message
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setSuccessMessage(null);
    }, 5000);
  };

  // Direct delete without view modal - for row delete buttons
  const handleDirectDelete = async (centreId, centreName) => {
    try {
      // Don't set loading state to avoid showing loader
      setError(null);
      
      // Use the specific delete endpoint format with correct path
      await api.delete(`/centre/delete-centre/${centreId}`);
      
      // Remove the deleted centre from the state
      setCentres(prevCentres => prevCentres.filter(c => c.id !== centreId));
      
      // Update pagination if needed (if this was the last item on a page)
      const newTotalCount = pagination.total - 1;
      const newTotalPages = Math.ceil(newTotalCount / pagination.limit);
      
      // Just update the pagination state, don't reload the data
      setPagination(prev => ({
        ...prev,
        total: newTotalCount,
        pages: newTotalPages
      }));
      
      // Only fetch if actually needed, and with the tableLoading indicator
      if ((pagination.page > newTotalPages && newTotalPages > 0) || 
          (newTotalCount === 0) || 
          (filteredCentres.length === 1 && pagination.page > 1)) {
        // If we're on a page that no longer exists, go to the last page (but with minimal loading)
        if (pagination.page > newTotalPages && newTotalPages > 0) {
          fetchCentres(newTotalPages);
        } else if (newTotalCount === 0) {
          // If no items left, reset to page 1
          fetchCentres(1);
        } else if (filteredCentres.length === 1 && pagination.page > 1) {
          // If this was the last item on this page (and not page 1), go to previous page
          fetchCentres(pagination.page - 1);
        }
      }
      
      // Show success message and scroll to top
      showSuccessMessage(`Centre "${centreName}" has been deleted successfully.`);
    } catch (error) {
      console.error('Error deleting centre:', error);
      // Handle the specific API error response format
      const errorMsg = error.response?.data?.message || 'Failed to delete centre';
      setError(errorMsg);
      scrollToTop(); // Scroll to top so user can see the error
    }
  };
  
  // Confirm delete centre
  const confirmDeleteCentre = async () => {
    try {
      setError(null);
      const centreName = centreToDelete.name || 'Unknown';
      
      // Use the specific delete endpoint format with correct path
      await api.delete(`/centre/delete-centre/${centreToDelete.id}`);
      
      // Remove the deleted centre from the state
      setCentres(centres.filter(c => c.id !== centreToDelete.id));
      
      // Update pagination if needed
      const newTotalCount = pagination.total - 1;
      const newTotalPages = Math.ceil(newTotalCount / pagination.limit);
      
      // Just update the pagination state, don't reload the data
      setPagination(prev => ({
        ...prev,
        total: newTotalCount,
        pages: newTotalPages
      }));
      
      // Only fetch if actually needed, and with the tableLoading indicator
      if ((pagination.page > newTotalPages && newTotalPages > 0) || 
          (newTotalCount === 0) || 
          (filteredCentres.length === 1 && pagination.page > 1)) {
        // If we're on a page that no longer exists, go to the last page (but with minimal loading)
        if (pagination.page > newTotalPages && newTotalPages > 0) {
          fetchCentres(newTotalPages);
        } else if (newTotalCount === 0) {
          // If no items left, reset to page 1
          fetchCentres(1);
        } else if (filteredCentres.length === 1 && pagination.page > 1) {
          // If this was the last item on this page (and not page 1), go to previous page
          fetchCentres(pagination.page - 1);
        }
      }
      
      // Close the delete confirmation
      setShowDeleteConfirmation(false);
      setCentreToDelete(null);
      
      // Close the view modal if it's open
      setIsViewModalOpen(false);
      
      // Show success message and scroll to top
      showSuccessMessage(`Centre "${centreName}" has been deleted successfully.`);
    } catch (error) {
      console.error('Error deleting centre:', error);
      // Handle the specific API error response format
      const errorMsg = error.response?.data?.message || 'Failed to delete centre';
      setError(errorMsg);
      scrollToTop();
    }
  };
  
  // Cancel delete
  const cancelDeleteCentre = () => {
    setShowDeleteConfirmation(false);
    setCentreToDelete(null);
  };

  const notice = (tone, text, onClose) => (
    <div className={`mb-4 flex items-center gap-2 rounded-sm border bg-white px-4 py-3 text-sm ${tone === 'error' ? 'border-red-200 text-red-700' : 'border-emerald-200 text-emerald-700'}`}>
      {tone === 'error'
        ? <Icon name="x-circle" className="h-4 w-4 shrink-0" />
        : <img src="/images/check.png" alt="" className="h-4 w-4 shrink-0" />}
      <span className="flex-1">{text}</span>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="text-gray-400 hover:text-gray-600">
          <Icon name="close" className="h-4 w-4" />
        </button>
      )}
    </div>
  );

  const columns = [
    {
      key: 'n', header: '#', headerClassName: 'w-12',
      render: (_, i) => <span className="text-gray-400">{(pagination.page - 1) * pagination.limit + i + 1}</span>,
    },
    {
      key: 'region', header: 'Region / Description',
      render: (c) => (
        <div className="max-w-md">
          <div className="font-medium text-gray-900">{c.region}</div>
          {c.description && <div className="mt-0.5 line-clamp-2 text-gray-500">{c.description}</div>}
          <div className="mt-0.5 text-gray-500 md:hidden">{c.municipalities}</div>
        </div>
      ),
    },
    { key: 'municipalities', header: 'Municipality', hideBelow: 'md' },
    { key: 'subdivision', header: 'Subdivision', hideBelow: 'lg', render: (c) => c.subdivision || '–' },
    { key: 'wait_time', header: 'Wait time', hideBelow: 'xl', className: 'whitespace-nowrap', render: (c) => c.wait_time || '–' },
    {
      key: 'actions', header: 'Actions', align: 'right',
      render: (c) => (
        <div className="flex justify-end gap-1.5">
          <RowAction icon="eye" label="View centre" onClick={() => handleViewCentre(c)} />
          <RowAction icon="edit" label="Edit centre" onClick={() => handleEditCentre(c)} />
          <RowAction icon="trash" label="Delete centre" tone="danger" onClick={() => handleDirectDelete(c.id, c.name)} />
        </div>
      ),
    },
  ];

  return (
    <div className="w-full">
      <PageHeader
        title="Manage Centres"
        description="View and manage polling centres across all regions"
        actions={<HeaderButton href="/app/centres/register" icon="plus">Add New Centre</HeaderButton>}
      />

      <div className="mb-4">
        <SearchInput value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onClear={() => setSearchTerm('')} placeholder="Search centres by name, region, municipality or location" />
      </div>

      {error && notice('error', error)}
      {successMessage && notice('success', successMessage, () => setSuccessMessage(null))}

      <DataTable
        columns={columns}
        rows={initialLoading ? [] : filteredCentres}
        loading={initialLoading || tableLoading}
        empty={{ title: 'No centres found', text: 'Try adjusting your search.' }}
        pagination={{
          page: pagination.page,
          totalPages: pagination.pages,
          totalItems: pagination.total,
          pageSize: pagination.limit,
          onPageChange: handlePageChange,
        }}
      />

      {/* View Centre Modal */}
      {isViewModalOpen && (
        <ViewCentreModal 
          isOpen={isViewModalOpen}
          onClose={handleCloseViewModal}
          centre={selectedCentre}
          onCentreDeleted={(deletedId, centreName) => {
            // Update the centres list by removing the deleted centre
            setCentres(prevCentres => prevCentres.filter(c => c.id !== deletedId));
            // Show success message
            showSuccessMessage(`Centre "${centreName || 'Unknown'}" has been deleted successfully.`);
            // Close the modal
            setIsViewModalOpen(false);
          }}
        />
      )}
      
      {/* Edit Centre Modal */}
      {isEditModalOpen && (
        <EditCentreModal 
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          centre={centreToEdit}
          onSave={handleSaveCentre}
        />
      )}
      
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
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Centre</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to delete this centre? This action cannot be undone.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button 
                type="button" 
                className="w-full inline-flex justify-center rounded-md border border-transparent px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm"
                onClick={confirmDeleteCentre}
              >
                Delete
              </button>
              <button 
                type="button" 
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={cancelDeleteCentre}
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

export default ManageCentre; 