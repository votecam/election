import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Transition } from '@headlessui/react';
import Icon from '../../common/Icon';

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

const EditCandidateModal = ({ isOpen, onClose, candidate, onCandidateUpdated }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [parties, setParties] = useState([]);
  const [loadingParties, setLoadingParties] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [partyError, setPartyError] = useState(null);
  const [isPartyDropdownOpen, setIsPartyDropdownOpen] = useState(false);
  const [isElectionTypeDropdownOpen, setIsElectionTypeDropdownOpen] = useState(false);
  const partyDropdownRef = useRef(null);
  const electionTypeDropdownRef = useRef(null);
  
  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    region: '',
    party_id: '',
    election_type: '',
    candidate_image: null
  });

  // Validation errors state
  const [errors, setErrors] = useState({
    name: null,
    position: null,
    region: null,
    party_id: null,
    election_type: null
  });

  // List of election types
  const electionTypes = [
    'presidential',
    'parliamentary',
    'legislative',
    'local',
    'municipal',
    'regional',
    'referendum'
  ];

  // Update visibility when isOpen changes
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setSubmitError(null);
      setSuccessMessage(null);
      
      // Fetch parties if needed
      fetchParties();
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  // Initialize or update form data when candidate prop changes
  useEffect(() => {
    if (candidate && isOpen) {
      setFormData({
        name: candidate.name || '',
        position: candidate.position || '',
        region: candidate.region || '',
        party_id: candidate.party_id || '',
        election_type: candidate.election_type || '',
        candidate_image: candidate.candidate_image || null
      });
      
      // Set photo preview if candidate has an image
      if (candidate.candidate_image) {
        setPhotoPreview(getImageUrl(candidate.candidate_image));
      } else {
        setPhotoPreview(null);
      }
      
      // Reset photo file
      setPhotoFile(null);
      
      // Reset validation errors
      setErrors({
        name: null,
        position: null,
        region: null,
        party_id: null,
        election_type: null
      });
    }
  }, [candidate, isOpen]);

  // Fetch all parties
  const fetchParties = async () => {
    try {
      setLoadingParties(true);
      setPartyError(null);
      const response = await api.get('/party/get-parties');
      
      // Log the response for debugging
      
      if (response.data && response.data.status === 'success' && Array.isArray(response.data.data)) {
        // Debug log for party data including logos
        
        // Set parties from the response
        setParties(response.data.data);
      } else {
        console.error('Unexpected party data format:', response.data);
        setPartyError('Could not parse party data');
        setParties([]);
      }
    } catch (error) {
      console.error('Error fetching parties:', error);
      setPartyError('Failed to load parties');
      setParties([]);
    } finally {
      setLoadingParties(false);
    }
  };

  // Get image URL with proper format
  const getImageUrl = (imagePath) => {
    // Simply return the image URL without any modifications
      return imagePath;
  };

  // Function to handle form input changes
  const handleChange = e => {
    const { name, value, type, files } = e.target;

    // For file inputs, set the file object and create a preview URL
    if (type === 'file') {
      if (files.length > 0) {
        const file = files[0];
        setFormData({
          ...formData,
          [name]: file,
          [`${name}_preview`]: URL.createObjectURL(file)
        });
        
        // Clear specific error when user fixes it
        if (errors[name]) {
          setErrors({
            ...errors,
            [name]: null
          });
        }
      }
    } else {
      // For regular inputs, just set the value
      setFormData({
        ...formData,
        [name]: value
      });
      
      // Clear specific error when user fixes it
    if (errors[name]) {
        setErrors({
          ...errors,
          [name]: null
        });
      }
    }
  };

  // Handle photo upload
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setPhotoFile(file);
    
    // Update formData with the new photo
    setFormData(prev => ({
      ...prev,
      candidate_image: file
    }));
    
    // Clear photo upload error if any
    if (errors.candidate_image) {
      setErrors((prev) => ({ ...prev, candidate_image: null }));
    }
  };

  // Remove photo preview and file
  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    
    // If editing an existing candidate, this will remove the current photo
    setFormData((prev) => ({ ...prev, candidate_image: null }));
  };

  // Validate form before submission
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Required fields
    if (!formData.name.trim()) {
      newErrors.name = 'Candidate name is required';
      isValid = false;
    }
    
    if (!formData.position.trim()) {
      newErrors.position = 'Position is required';
      isValid = false;
    }
    
    if (!formData.election_type?.trim()) {
      newErrors.election_type = 'Election type is required';
      isValid = false;
    }
    
    // Update errors state
    setErrors(newErrors);
    return isValid;
  };

  // Function to handle form submission
  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);
    
    // Validate form
    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }
    
    // Prepare form data for submission with multipart/form-data
    const data = new FormData();
    
    // Append all form fields to the FormData
    data.append('name', formData.name);
    data.append('position', formData.position);
    data.append('election_type', formData.election_type);
    
    // Only append party_id if it exists and has a value
    if (formData.party_id) {
      data.append('party_id', formData.party_id);
    }
    
    // Only append candidate_image if it's a File object (not a string URL)
    if (formData.candidate_image && typeof formData.candidate_image !== 'string') {
      data.append('candidate_image', formData.candidate_image);
    } else if (photoFile) {
      // If user selected a new photo through the file input
      data.append('candidate_image', photoFile);
    }
    
    try {
      // Make direct API call to the correct endpoint
      const response = await api.put(
        `/candidate/update-candidate/${candidate.id}`,
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      
      // Check if response is successful
      if (response.data && response.data.status === 'success') {
        // Handle success
        setSuccessMessage('Candidate updated successfully! Your changes have been saved.');
        
        // Notify parent component about the update
        if (typeof onCandidateUpdated === 'function') {
          onCandidateUpdated(response.data.data);
        }
        
        // Close modal after a short delay to show the success message
        setTimeout(() => {
          onClose(true); // Close modal and indicate refresh needed
        }, 1500);
      } else {
        // Handle error in response
        throw new Error(response.data?.message || 'Failed to update candidate');
      }
    } catch (error) {
      console.error('Error updating candidate:', error);
      setSubmitError(error.message || 'Unable to update candidate. Please check your information and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close party dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (partyDropdownRef.current && !partyDropdownRef.current.contains(event.target)) {
        setIsPartyDropdownOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // If modal is not open, don't render anything
  if (!isOpen) return null;

  return (
    <div className="relative z-[200]">
      {/* Backdrop with blur effect */}
      <div 
        className={`fixed inset-0 bg-emerald-600/30 backdrop-blur-sm transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        style={{ zIndex: 200 }}
      />

      {/* Modal container - slide from right with more width */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-3xl bg-white transform transition-transform duration-300 ease-in-out ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ zIndex: 201 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-emerald-50">
          <h2 className="text-2xl font-bold text-gray-800">Edit Candidate</h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Icon name="close" className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Form content */}
        <div className="p-6 overflow-y-auto h-[calc(100vh-80px)]">
          <form onSubmit={handleSubmit}>
            {/* Success message */}
            <Transition
              show={!!successMessage}
              enter="transition-opacity duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-300"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Icon name="check-circle" className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{successMessage}</p>
                  </div>
                </div>
              </div>
            </Transition>

            {/* Error message */}
            <Transition
              show={!!submitError}
              enter="transition-opacity duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity duration-300"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Icon name="x-circle" className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{submitError}</p>
                    <p className="text-sm mt-1">Please check your information and try again.</p>
                  </div>
                </div>
              </div>
            </Transition>

            {/* Candidate photo */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                Candidate Photo
              </h3>
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border-2 border-gray-200">
                  {photoPreview ? (
                    <img 
                      src={photoPreview} 
                      alt="Candidate" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/150?text=Photo";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-500">
                      <Icon name="user" className="h-10 w-10" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <label className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none cursor-pointer">
                      <Icon name="image" className="h-5 w-5 mr-2 text-gray-500" />
                      Choose Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                    </label>
                    
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center px-4 py-2 border border-red-300 rounded-lg text-sm font-medium text-red-600 bg-white hover:bg-red-50 focus:outline-none"
                      >
                        <Icon name="trash" className="h-5 w-5 mr-2 text-red-500" />
                        Remove Photo
                      </button>
                    )}
                  </div>
                  
                  {errors.candidate_image && (
                    <p className="mt-2 text-sm text-red-600">{errors.candidate_image}</p>
                  )}
                  
                  <p className="mt-2 text-xs text-gray-500">
                    Upload a clear photo of the candidate. Recommended size: 300x300px. Max size: 2MB. Formats: JPG, PNG.
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Information Section */}
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Candidate name */}
                  <div>
                    <label htmlFor="name" className="block text-base font-semibold text-gray-700 mb-1">
                Candidate Name <span className="text-red-600">*</span>
              </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="user" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter candidate's full name"
                        className={`pl-16 w-full px-4 py-3 border ${
                          errors.name ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                        } rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out`}
                        required
              />
                    </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            {/* Position */}
                  <div>
                    <label htmlFor="position" className="block text-base font-semibold text-gray-700 mb-1">
                Position <span className="text-red-600">*</span>
              </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="briefcase" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      
              <input
                type="text"
                id="position"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder="Enter candidate's position"
                        className={`pl-16 w-full px-4 py-3 border ${
                          errors.position ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                        } rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out`}
                        required
              />
                    </div>
              {errors.position && (
                <p className="mt-1 text-sm text-red-600">{errors.position}</p>
              )}
            </div>
                </div>
              </div>
            </div>

            {/* Location Information Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                Additional Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Party */}
                <div>
                  <label htmlFor="party_id" className="block text-base font-semibold text-gray-700 mb-1">
                    Party
                  </label>
                  <div className="relative" ref={partyDropdownRef}>
                    <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                      <Icon name="flag" className="h-6 w-6 text-gray-600" />
                    </div>
                    
                    {/* Vertical separator line */}
                    <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                    
                {loadingParties ? (
                      <div className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white flex items-center">
                        <Icon name="spinner" className="animate-spin mr-2 h-4 w-4 text-emerald-500" />
                        Loading parties...
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsPartyDropdownOpen(!isPartyDropdownOpen)}
                        className={`pl-16 w-full px-4 py-3 border ${
                          errors.party_id || partyError ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                        } rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out text-left flex items-center`}
                      >
                        {formData.party_id ? (
                          <div className="flex items-center space-x-2">
                            {(() => {
                              const selectedParty = parties.find(p => p.id == formData.party_id);
                              return selectedParty?.logo ? (
                                <div className="w-5 h-5 mr-2 relative">
                                  <div 
                                    className="absolute inset-0 rounded-full flex items-center justify-center text-white text-xs font-bold bg-opacity-100"
                                    style={{ backgroundColor: selectedParty.color || '#00694B' }}
                                  >
                                    {selectedParty.name.charAt(0).toUpperCase()}
                                  </div>
                                  <img 
                                    src={getImageUrl(selectedParty.logo)}
                                    alt={`${selectedParty.name} logo`} 
                                    className="h-5 w-5 mr-2 object-contain absolute inset-0 z-10"
                                    onLoad={(e) => {
                                      e.target.style.zIndex = "10";
                                    }}
                                    onError={(e) => {
                                      console.error(`Failed to load party logo: ${e.target.src}`);
                                      e.target.onerror = null;
                                      e.target.style.display = 'none';
                                    }}
                                  />
                                </div>
                              ) : selectedParty ? (
                                <div 
                                  className="h-5 w-5 mr-2 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                  style={{ backgroundColor: selectedParty.color || '#00694B' }}
                                >
                                  {selectedParty.name.charAt(0).toUpperCase()}
                                </div>
                              ) : null;
                            })()}
                            <span>
                              {(() => {
                                const selectedParty = parties.find(p => p.id == formData.party_id);
                                return selectedParty ? selectedParty.name : 'Select a party';
                              })()}
                            </span>
                  </div>
                ) : (
                          <span className="text-gray-500">Select a party</span>
                        )}
                        
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                          <Icon name="chevron-down" className="h-5 w-5 text-gray-400" />
                        </span>
                      </button>
                    )}
                    
                    {/* Party dropdown menu */}
                    {isPartyDropdownOpen && !loadingParties && (
                      <div 
                        ref={(el) => {
                          if (el) {
                            el.style.bottom = '100%';
                            el.style.top = 'auto';
                            el.style.marginBottom = '4px';
                            el.style.marginTop = '0';
                          }
                        }}
                        className="absolute z-10 w-full bg-white max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm"
                        style={{ maxHeight: '250px' }}
                      >
                        {parties.length > 0 ? (
                          <ul className="py-1">
                            {parties.map(party => (
                              <li
                                key={party.id}
                                className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 ${
                                  formData.party_id == party.id ? 'bg-emerald-50 text-emerald-700' : 'text-gray-900'
                                }`}
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, party_id: party.id }));
                                  setIsPartyDropdownOpen(false);
                                  if (errors.party_id) {
                                    setErrors(prev => ({ ...prev, party_id: null }));
                                  }
                                }}
                              >
                                <div className="flex items-center">
                                  {party.logo && (
                                    <div className="w-6 h-6 mr-3 relative">
                                      <div 
                                        className="absolute inset-0 rounded-full flex items-center justify-center text-white text-xs font-bold bg-opacity-100"
                                        style={{ backgroundColor: party.color || '#00694B' }}
                                      >
                                        {party.name.charAt(0).toUpperCase()}
                                      </div>
                                      <img 
                                        src={getImageUrl(party.logo)}
                                        alt={`${party.name} logo`} 
                                        className="h-6 w-6 mr-3 object-contain absolute inset-0 z-10"
                                        onLoad={(e) => {
                                          e.target.style.zIndex = "10";
                                        }}
                                        onError={(e) => {
                                          console.error(`Failed to load party logo in dropdown: ${e.target.src}`);
                                          e.target.onerror = null;
                                          e.target.style.display = 'none';
                                        }}
                                      />
                                    </div>
                                  )}
                                  {!party.logo && (
                                    <div 
                                      className="h-6 w-6 mr-3 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                      style={{ backgroundColor: party.color || '#00694B' }}
                                    >
                                      {party.name.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <span className={formData.party_id == party.id ? 'font-medium' : 'font-normal'}>
                        {party.name}
                                  </span>
                                </div>
                                
                                {formData.party_id == party.id && (
                                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                                    <Icon name="check" className="h-5 w-5" />
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="py-2 px-3 text-gray-700">No parties available</div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {errors.party_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.party_id}</p>
                  )}
                  
                  {partyError && !errors.party_id && (
                    <div className="flex items-center mt-1">
                      <p className="text-sm text-red-600">{partyError}</p>
                      <button 
                        type="button"
                        onClick={() => fetchParties()}
                        className="ml-2 text-sm text-emerald-600 hover:text-emerald-700 underline"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Election Type */}
                <div>
                  <label htmlFor="election_type" className="block text-base font-semibold text-gray-700 mb-1">
                    Election Type <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                      <Icon name="calendar-check" className="h-6 w-6 text-gray-600" />
                    </div>
                    
                    {/* Vertical separator line */}
                    <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                    
                    <button
                      type="button"
                      onClick={() => setIsElectionTypeDropdownOpen(!isElectionTypeDropdownOpen)}
                      className={`pl-16 w-full px-4 py-3 border ${
                        errors.election_type ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'
                      } rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out text-left flex items-center`}
                    >
                      {formData.election_type ? (
                        <span className="text-gray-900 capitalize">{formData.election_type}</span>
                      ) : (
                        <span className="text-gray-500">Select election type</span>
                      )}
                      
                      <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Icon name="chevron-down" className="h-5 w-5 text-gray-400" />
                      </span>
                    </button>
                    
                    {isElectionTypeDropdownOpen && (
                      <div 
                        ref={electionTypeDropdownRef}
                        className="absolute z-10 w-full bg-white rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm"
                        style={{
                          bottom: '100%',
                          top: 'auto',
                          marginBottom: '4px',
                          maxHeight: '250px'
                        }}
                      >
                        {electionTypes.map((type) => (
                          <div
                            key={type}
                            className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 ${
                              formData.election_type === type ? 'bg-emerald-50 text-emerald-700' : 'text-gray-900'
                            }`}
                            onClick={() => {
                              setFormData({ ...formData, election_type: type });
                              setIsElectionTypeDropdownOpen(false);
                              if (errors.election_type) {
                                setErrors(prev => ({ ...prev, election_type: null }));
                              }
                            }}
                          >
                            <span className="capitalize">{type}</span>
                            {formData.election_type === type && (
                              <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                                <Icon name="check" className="h-5 w-5" />
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.election_type && (
                    <p className="mt-1 text-sm text-red-600">{errors.election_type}</p>
                )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium flex-1 sm:flex-none"
              >
                Cancel
              </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium flex-1 sm:flex-none disabled:opacity-70 disabled:cursor-not-allowed"
                style={{ 
                  "--tw-ring-color": "#00694B" 
                }}
                >
                  {isSubmitting ? (
                  <span className="flex items-center justify-center">
                      <Icon name="spinner" className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                      Saving Changes...
                  </span>
                ) : 'Save Changes'}
                </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditCandidateModal; 