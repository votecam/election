import React, { useState, useRef, useEffect } from 'react';
import apiService from '../../../services/apiService';
import axios from 'axios';
import Icon from '../../common/Icon';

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

const RegisterCandidate = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    party: '',
    partyName: '',
    position: '',
    region: '',
    election_type: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [partyOpen, setPartyOpen] = useState(false);
  const [positionOpen, setPositionOpen] = useState(false);
  const [electionTypeOpen, setElectionTypeOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [errors, setErrors] = useState([]);
  const [alert, setAlert] = useState({
    show: false,
    type: 'error',
    message: ''
  });
  const [parties, setParties] = useState([]);
  const [loadingParties, setLoadingParties] = useState(false);
  
  const partyRef = useRef(null);
  const positionRef = useRef(null);
  const electionTypeRef = useRef(null);
  const topRef = useRef(null);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (partyRef.current && !partyRef.current.contains(event.target)) {
        setPartyOpen(false);
      }
      if (positionRef.current && !positionRef.current.contains(event.target)) {
        setPositionOpen(false);
      }
      if (electionTypeRef.current && !electionTypeRef.current.contains(event.target)) {
        setElectionTypeOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  // Scroll to top when success message appears
  useEffect(() => {
    if (submitSuccess) {
      window.scrollTo(0, 0);
    }
  }, [submitSuccess]);
  
  // Fetch parties on component mount
  useEffect(() => {
    const fetchParties = async () => {
      try {
        setLoadingParties(true);
        // Use apiService.parties.getAll() to fetch parties
        const response = await apiService.parties.getAll();
        
        // Check if the response has the expected data structure
        if (response && response.status === 'success' && Array.isArray(response.data)) {
          // Debug log for party data including logos
          
          setParties(response.data);
        } else {
          console.warn('Unexpected parties data format:', response);
          // In case of empty data
          setParties([]);
        }
      } catch (error) {
        console.error('Error fetching parties:', error);
        setAlert({
          show: true,
          type: 'error',
          message: 'Failed to load parties. Please refresh the page.'
        });
      } finally {
        setLoadingParties(false);
      }
    };
    
    fetchParties();
  }, []);
  
  // Updated function to directly use logo URLs from API
  const getPartyLogo = (logoPath) => {
    // Simply return the logo URL as is
    return logoPath;
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handlePartySelect = (partyId, partyName) => {
    setFormData({
      ...formData,
      party: partyId,
      partyName: partyName // Store the party name separately for display
    });
    setPartyOpen(false);
  };
  
  const handlePositionSelect = (value) => {
    setFormData({
      ...formData,
      position: value
    });
    setPositionOpen(false);
  };
  
  const handleElectionTypeSelect = (value) => {
    setFormData({
      ...formData,
      election_type: value
    });
    setElectionTypeOpen(false);
  };
  
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Store the actual file
      setPhotoFile(file);
      
      // Create a preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Immediately scroll to top when register button is clicked
    scrollToTop();
    
    // Reset any previous errors
    setErrors([]);
    
    // Check if photo is selected
    if (!photoFile) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Candidate photo is required'
      });
      
      // Auto-hide error alert after 5 seconds
      setTimeout(() => {
        setAlert({
          show: false,
          type: 'error',
          message: ''
        });
      }, 5000);
      return;
    }
    
    // Check if election type is selected
    if (!formData.election_type) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Election type is required'
      });
      
      // Auto-hide error alert after 5 seconds
      setTimeout(() => {
        setAlert({
          show: false,
          type: 'error',
          message: ''
        });
      }, 5000);
      return;
    }
    
    setSubmitting(true);
    
    try {
      // Prepare data for API
      const candidateData = {
        ...formData,
        photo: photoFile
      };
      
      // Call API to register candidate
      const registeredCandidate = await apiService.candidates.register(candidateData);
      
      // Log the response
      
      // Handle success
      setSubmitSuccess(true);
      
      // Set success message with candidate details
      setAlert({
        show: true,
        type: 'success',
        message: `${registeredCandidate.name} has been successfully registered as a candidate for ${registeredCandidate.position} in the ${registeredCandidate.election_type} election.`
      });
      
      // Reset form after successful submission
      setFormData({
        fullName: '',
        party: '',
        partyName: '',
        position: '',
        region: '',
        election_type: ''
      });
      setPhotoPreview(null);
      setPhotoFile(null);
      
      // Auto-clear success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
        setAlert({
          show: false,
          type: 'success',
          message: ''
        });
      }, 5000);
    } catch (error) {
      console.error('Registration error:', error);
      console.error('Error details:', {
        message: error.message,
        data: error.response?.data,
        status: error.response?.status
      });
      
      // Extract error details if they exist
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        
        // Check if the response includes validation details
        if (errorData.details && Array.isArray(errorData.details)) {
          setErrors(errorData.details);
        } else if (errorData.message) {
          // If there's just a message, set it as a single error
          setErrors([errorData.message]);
        }
        
        // Set the alert with the error message
        setAlert({
          show: true,
          type: 'error',
          message: errorData.message || 'Failed to register candidate. Please try again.'
        });
      } else {
        // For other types of errors
        setAlert({
          show: true,
          type: 'error',
          message: error.message || 'Failed to register candidate. Please try again.'
        });
      }
      
      // Auto-hide error alert after 5 seconds
      setTimeout(() => {
        setAlert({
          show: false,
          type: 'error',
          message: ''
        });
      }, 5000);
    } finally {
      setSubmitting(false);
    }
  };

  // List of possible positions
  const positions = [
    'Presidential Candidate',
    'Vice Presidential Candidate',
    'Senate Candidate',
    'Governor Candidate',
    'Mayor Candidate',
    'Representative',
    'Councilor',
    'Party Chairman',
    'Regional Delegate',
    'Divisional Officer',
    'MP - Member of Parliament',
    'Senator',
    'Regional Councilor',
    'Other'
  ];

  // List of election types
  const electionTypes = [
    'presidential',
    'parliamentary',
    'municipal',
   
    
  ];

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div ref={topRef} id="top" className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Register New Candidate</h1>
        <div className="w-32 h-0.5 bg-emerald-600 rounded-sm mt-2"></div>
        <p className="text-base text-gray-600 mt-3">Complete the form below to add a candidate to the electoral system</p>
      </div>
      
      {/* Success Message */}
      {(submitSuccess || (alert.show && alert.type === 'success')) && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-emerald-800">
                {alert.type === 'success' && alert.message ? 
                  alert.message : 
                  'Candidate was successfully registered!'}
              </p>
              <p className="mt-1 text-sm text-emerald-700">
                You can now view this candidate in the candidate management section.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Error Messages */}
      {alert.show && alert.type === 'error' && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="x-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-red-800">
                {alert.message}
              </p>
              {errors.length > 0 && (
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
      
     {/* Registration Form */}
<div className="bg-white border border-gray-100 w-full">
  <form onSubmit={handleSubmit} className="p-6 space-y-8">
    {/* Two columns per row layout */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Full Name */}
      <div>
        <label htmlFor="fullName" className="block text-base font-semibold text-gray-700 mb-2">
          Full Name <span className="text-red-600">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 pt-1 flex items-center pointer-events-none">
            <Icon name="user" className="h-6 w-6 text-gray-600" />
          </div>
          {/* Vertical separator line */}
          <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
          <input
            type="text"
            name="fullName"
            id="fullName"
            required
            className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
            style={{ 
              "--tw-ring-color": "#00694B",
              "--tw-border-opacity": 1,
              "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
            }}
            placeholder="Enter candidate's full name"
            value={formData.fullName}
            onChange={handleChange}
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">Enter the candidate's complete legal name</p>
      </div>
      
      {/* Region */}
      <div>
        <label htmlFor="region" className="block text-base font-semibold text-gray-700 mb-2">
          Region <span className="text-red-600">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 pt-1 flex items-center pointer-events-none">
            <Icon name="map-pin" className="h-6 w-6 text-gray-600" />
          </div>
          {/* Vertical separator line */}
          <div className="absolute inset-y-4 left-12 w-px bg-gray-300"></div>
          <input
            type="text"
            name="region"
            id="region"
            required
            className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
            style={{ 
              "--tw-ring-color": "#00694B",
              "--tw-border-opacity": 1,
              "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
            }}
            placeholder="Enter candidate's region"
            value={formData.region}
            onChange={handleChange}
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">Specify the electoral region of the candidate</p>
      </div>
      
      {/* Party Selection */}
      <div>
        <label htmlFor="party" className="block text-base font-semibold text-gray-700 mb-2">
          Political Party <span className="text-red-600">*</span>
        </label>
        <div className="relative" ref={partyRef}>
          <div className="absolute inset-y-0 left-0 pl-3 pb-3 flex items-center pointer-events-none">
            <Icon name="flag" className="h-6 w-6 text-gray-600" />
          </div>
          {/* Vertical separator line */}
          
{/*      */}
          <button
            type="button"
            className={`pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-left focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white ${!formData.partyName && 'text-gray-500'}`}
            style={{ 
              "--tw-ring-color": "#00694B",
              "--tw-border-opacity": 1,
              "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
            }}
            onClick={() => setPartyOpen(!partyOpen)}
          >
            {formData.party && formData.party !== 'other' ? (
              (() => {
                const selectedParty = parties.find(p => p.id === formData.party);
                return selectedParty ? (
                  <div className="flex items-center">
                    <div className="w-5 h-5 mr-2 relative flex-shrink-0">
                      {/* Always show the colored circle with initial as a reliable fallback */}
                      <div 
                        className="absolute inset-0 rounded-full flex items-center justify-center text-white text-xs font-bold bg-opacity-100"
                        style={{ backgroundColor: selectedParty.color || '#00694B' }}
                      >
                        {selectedParty.name.charAt(0).toUpperCase()}
                      </div>
                      {/* Only attempt to load image if logo exists */}
                      {selectedParty.logo && (
                        <img 
                          src={getPartyLogo(selectedParty.logo)}
                          alt={`${formData.partyName} logo`} 
                          className="h-5 w-5 object-contain absolute inset-0 z-10"
                          style={{opacity: 0}} /* Start transparent */
                          onLoad={(e) => {
                            e.target.style.opacity = "1"; /* Make visible if load succeeds */
                            e.target.style.zIndex = "10";
                          }}
                          onError={(e) => {
                            /* Just keep hidden on error, fallback is already visible */
                            console.error(`Failed to load party logo: ${e.target.src}`);
                            e.target.onerror = null;
                          }}
                        />
                      )}
                    </div>
                    <span>{formData.partyName}</span>
                  </div>
                ) : <span>Select a political party</span>;
              })()
            ) : (
              <span>{formData.partyName || 'Select a political party'}</span>
            )}
            <span className="absolute inset-y-0 right-0 flex items-center pr-2">
              <Icon name="chevron-down" className="h-5 w-5 text-gray-400" />
            </span>
          </button>
          <p className="mt-1 text-xs text-gray-500">Select the political affiliation of the candidate</p>
          
          {partyOpen && (
            <div className="absolute z-10 mt-0 w-full bg-white max-h-60 py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-gray-300"
              style={{ maxHeight: '250px', overflowY: 'auto', bottom: 'auto', top: '100%' }}>
              {loadingParties ? (
                <div className="p-2 text-center text-gray-500">Loading parties...</div>
              ) : parties.length > 0 ? (
                <ul>
                  {parties.map((party) => (
                    <li
                      key={party.id}
                      className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 text-gray-900"
                      onClick={() => handlePartySelect(party.id, party.name)}
                    >
                      <div className="flex items-center">
                        {party.logo ? (
                          <div className="w-6 h-6 mr-3 relative flex-shrink-0">
                            {/* Always display the colored circle with initial */}
                            <div 
                              className="absolute inset-0 rounded-full flex items-center justify-center text-white text-xs font-bold bg-opacity-100"
                              style={{ backgroundColor: party.color || '#00694B' }}
                            >
                              {party.name.charAt(0).toUpperCase()}
                            </div>
                            {/* Try to load the image on top */}
                            <img 
                              src={getPartyLogo(party.logo)}
                              alt={`${party.name} logo`} 
                              className="h-6 w-6 object-contain absolute inset-0 z-10"
                              style={{opacity: 0}} /* Start transparent */
                              onLoad={(e) => {
                                e.target.style.opacity = "1"; /* Make visible if load succeeds */
                                e.target.style.zIndex = "10";
                              }}
                              onError={(e) => {
                                /* Just keep hidden on error, fallback is already visible */
                                console.error(`Failed to load party logo in dropdown: ${e.target.src}`);
                                e.target.onerror = null;
                              }}
                            />
                          </div>
                        ) : (
                          <div 
                            className="h-6 w-6 mr-3 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ backgroundColor: party.color || '#00694B' }}
                          >
                            {party.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className={`${formData.party === party.id ? 'font-medium' : ''} truncate`}>
                          {party.name}
                        </span>
                      </div>
                      {formData.party === party.id && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                          <Icon name="check" className="h-5 w-5" />
                        </span>
                      )}
                    </li>
                  ))}
                  <li
                    className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 text-gray-900 border-t border-gray-200"
                    onClick={() => handlePartySelect('other', 'Other')}
                  >
                    <div className="flex items-center">
                      <span className={formData.party === 'other' ? 'font-medium' : ''}>
                        Other
                      </span>
                    </div>
                    {formData.party === 'other' && (
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                        <Icon name="check" className="h-5 w-5" />
                      </span>
                    )}
                  </li>
                </ul>
              ) : (
                <div className="p-2 text-center text-gray-500">No parties available</div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Position Selection */}
      <div>
        <label htmlFor="position" className="block text-base font-semibold text-gray-700 mb-2">
          Position <span className="text-red-600">*</span>
        </label>
        <div className="relative" ref={positionRef}>
          <div className="absolute inset-y-0 left-0 pl-3 pb-3 flex items-center pointer-events-none">
            <Icon name="briefcase" className="h-6 w-6 text-gray-600" />
          </div>
          {/* Vertical separator line */}
    
          <button
            type="button"
            className={`pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-left focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white ${!formData.position && 'text-gray-500'}`}
            style={{ 
              "--tw-ring-color": "#00694B",
              "--tw-border-opacity": 1,
              "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
            }}
            onClick={() => setPositionOpen(!positionOpen)}
          >
            <span>
              {formData.position || 'Select a position'}
            </span>
            <span className="absolute inset-y-0 right-0 flex items-center pr-2">
              <Icon name="chevron-down" className="h-5 w-5 text-gray-400" />
            </span>
          </button>
          <p className="mt-1 text-xs text-gray-500">Select the electoral position the candidate is contesting</p>
          
          {positionOpen && (
            <div className="absolute z-10 mt-0 w-full bg-white max-h-60 py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-gray-300"
              style={{ maxHeight: '250px', overflowY: 'auto', bottom: 'auto', top: '100%' }}>
              <ul>
                {positions.map((position, index) => (
                  <li
                    key={index}
                    className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 text-gray-900"
                    onClick={() => handlePositionSelect(position)}
                  >
                    <div className="flex items-center">
                      <span className={`${formData.position === position ? 'font-medium' : ''} truncate`}>
                        {position}
                      </span>
                    </div>
                    {formData.position === position && (
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                        <Icon name="check" className="h-5 w-5" />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      
      {/* Election Type Selection */}
      <div>
        <label htmlFor="election_type" className="block text-base font-semibold text-gray-700 mb-2">
          Election Type <span className="text-red-600">*</span>
        </label>
        <div className="relative" ref={electionTypeRef}>
          <div className="absolute inset-y-0 left-0 pl-3 pb-3 flex items-center pointer-events-none">
            <Icon name="calendar-check" className="h-6 w-6 text-gray-600" />
          </div>
          {/* Vertical separator line */}
             <button
            type="button"
            className={`pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-left focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white ${!formData.election_type && 'text-gray-500'}`}
            style={{ 
              "--tw-ring-color": "#00694B",
              "--tw-border-opacity": 1,
              "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
            }}
            onClick={() => setElectionTypeOpen(!electionTypeOpen)}
          >
            <span>
              {formData.election_type ? 
                formData.election_type.charAt(0).toUpperCase() + formData.election_type.slice(1) : 
                'Select election type'}
            </span>
            <span className="absolute inset-y-0 right-0 flex items-center pr-2">
              <Icon name="chevron-down" className="h-5 w-5 text-gray-400" />
            </span>
          </button>
          <p className="mt-1 text-xs text-gray-500">Select the type of election this candidate is participating in</p>
          
          {electionTypeOpen && (
            <div className="absolute z-10 mt-0 w-full bg-white max-h-60 py-1 text-base overflow-auto focus:outline-none sm:text-sm border border-gray-300"
              style={{ maxHeight: '250px', overflowY: 'auto', bottom: 'auto', top: '100%' }}>
              <ul>
                {electionTypes.map((type, index) => (
                  <li
                    key={index}
                    className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-emerald-50 text-gray-900"
                    onClick={() => handleElectionTypeSelect(type)}
                  >
                    <div className="flex items-center">
                      <span className={`${formData.election_type === type ? 'font-medium' : ''} truncate`}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </span>
                    </div>
                    {formData.election_type === type && (
                      <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-emerald-600">
                        <Icon name="check" className="h-5 w-5" />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
    
    {/* Photo Upload - Takes full width at bottom */}
    <div className="mt-8 col-span-full">
      <label className="block text-base font-semibold text-gray-700 mb-3">
        Candidate Photo <span className="text-red-600">*</span>
      </label>
      <div className="flex flex-col md:flex-row items-center gap-4">
        <label htmlFor="photo-upload" className="flex-shrink-0 h-32 w-32 bg-gray-100 rounded-full overflow-hidden border border-gray-200 mx-auto md:mx-0 cursor-pointer relative group">
          {photoPreview ? (
            <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex flex-col items-center justify-center h-full w-full text-gray-400">
              <Icon name="user" className="h-12 w-12 text-gray-300" />
              <span className="text-xs mt-1">Add Photo</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Icon name="camera" className="h-10 w-10 text-white" />
          </div>
          <input
            id="photo-upload"
            name="photo-upload"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="sr-only"
            required
          />
        </label>
        <div className="w-full md:flex-1 flex flex-col items-center md:items-start">
          <h4 className="font-medium text-gray-700 mb-1">Candidate's Official Photo</h4>
          <p className="text-sm text-gray-600">
            Click on the image circle to upload a candidate photo
          </p>
          <ul className="mt-2 text-xs text-gray-500 list-disc pl-5 space-y-1">
            <li>Clear, front-facing photo</li>
            <li>Professional appearance</li>
            <li>Plain background preferred</li>
            <li>JPG, PNG or GIF up to 10MB</li>
          </ul>
        </div>
      </div>
    </div>
    
    {/* Form Actions - Improved Layout */}
    <div className="mt-10 flex justify-end space-x-4">
      <button
        type="button"
        className="px-6 py-3 border border-gray-300 rounded-none text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
      >
        Cancel Registration
      </button>
      <button
        type="submit"
        onClick={scrollToTop}
        className={`inline-flex justify-center py-3 px-8 border border-transparent text-base font-medium rounded-none text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 ${
          submitting 
          ? 'bg-emerald-400 cursor-not-allowed' 
          : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
        }`}
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Icon name="spinner" className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
            Processing...
          </>
        ) : (
          'Register Candidate'
        )}
      </button>
    </div>
  </form>
</div>
    </div>
  );
};

export default RegisterCandidate; 