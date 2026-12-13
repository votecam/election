import React, { useState, useRef, useEffect } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const RegisterCentre = () => {
  const [formData, setFormData] = useState({
    region: '',
    municipalities: '',
    subdivision: '',
    department: '',
    contact_number: '',
    wait_time: '',
    accessibility: [],
    opening_time: {
      from: '08:00',
      to: '17:00'
    },
    responsible: ''
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [municipalitiesOpen, setMunicipalitiesOpen] = useState(false);
  const [errors, setErrors] = useState({});
  
  const regionRef = useRef(null);
  const municipalitiesRef = useRef(null);
  const descriptionRef = useRef(null);
  
  useEffect(() => {
    function handleClickOutside(event) {
      if (regionRef.current && !regionRef.current.contains(event.target)) {
        setRegionOpen(false);
      }
      if (municipalitiesRef.current && !municipalitiesRef.current.contains(event.target)) {
        setMunicipalitiesOpen(false);
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Validate the field immediately to provide instant feedback
    validateField(name, value);
  };
  
  // Add a validateField function to check individual fields
  const validateField = (name, value) => {
    let errorMessage = '';
    
    switch (name) {
      case 'region':
        errorMessage = !value.trim() ? 'Region is required' : '';
        break;
      case 'municipalities':
        errorMessage = !value.trim() ? 'Municipality is required' : '';
        break;
      case 'contact_number':
        if (!value.trim()) {
          errorMessage = 'Contact number is required';
        } else if (!/^\d+$/.test(value.trim())) {
          errorMessage = 'Contact number must contain only digits';
        }
        break;
      case 'responsible':
        errorMessage = !value.trim() ? 'Responsible person is required' : '';
        break;
      default:
        break;
    }
    
    setErrors(prev => ({
      ...prev,
      [name]: errorMessage
    }));
    
    return !errorMessage;
  };
  
  const handleTimeChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      opening_time: {
        ...formData.opening_time,
        [name]: value
      }
    });
  };
  
  const handleDayOperationChange = (index, field, value) => {
    const updatedHours = [...formData.hours_of_operation];
    updatedHours[index] = {
      ...updatedHours[index],
      [field]: value
    };
    
    
  };
  
  const handleRegionSelect = (value) => {
    setFormData({
      ...formData,
      region: value
    });
    setRegionOpen(false);
    validateField('region', value);
  };
  
  const handleMunicipalitiesSelect = (value) => {
    setFormData({
      ...formData,
      municipalities: value
    });
    setMunicipalitiesOpen(false);
    validateField('municipalities', value);
  };
  
  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setFormData({
        ...formData,
        accessibility: [...formData.accessibility, value]
      });
    } else {
      setFormData({
        ...formData,
        accessibility: formData.accessibility.filter(item => item !== value)
      });
    }
  };
  
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Validate all fields
    const fields = ['region', 'municipalities', 'contact_number', 'responsible'];
    
    fields.forEach(field => {
      const fieldValue = field === 'region' || field === 'municipalities' ? 
        formData[field] : 
        formData[field]?.toString() || '';
        
      const fieldIsValid = validateField(field, fieldValue);
      if (!fieldIsValid) {
        isValid = false;
      }
    });
    
    // Validate the description textarea
    const description = descriptionRef.current?.value || '';
    if (!description.trim()) {
      setErrors(prev => ({
        ...prev,
        description_details: 'Description is required'
      }));
      isValid = false;
    } else {
      setErrors(prev => ({
        ...prev,
        description_details: ''
      }));
    }
    
    return isValid;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form first
    const isFormValid = validateForm();
    if (!isFormValid) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Please fill all required fields correctly.'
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
      // Get description from textarea
      const description = descriptionRef.current?.value || '';
      
      // Create data object with description from textarea
      const dataToSend = {
        ...formData,
        description: description
      };
      
      // Call the real API endpoint to register the centre
      await apiService.centres.register(dataToSend);
      
      // Show success message
      setSubmitSuccess(true);
      
      // Reset form after successful submission
      setFormData({
        region: '',
        municipalities: '',
        subdivision: '',
        department: '',
        contact_number: '',
        wait_time: '',
        accessibility: [],
        opening_time: {
          from: '08:00',
          to: '17:00'
        },
        responsible: ''
      });
      
      // Reset textarea
      if (descriptionRef.current) {
        descriptionRef.current.value = '';
      }
      
      // Reset errors
      setErrors({});
      
      // Auto-clear success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error) {
      // Handle errors
      setAlert({
        show: true,
        type: 'error',
        message: error.message || 'Failed to register centre. Please try again.'
      });
      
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

  // Add alert state for error messages
  const [alert, setAlert] = useState({
    show: false,
    type: 'error',
    message: ''
  });

  return (
    <div className="w-full">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Register Electoral Centre</h1>
        <div className="flex items-center mt-2">
          <p className="mt-2 text-base text-gray-600">Add a new electoral centre to the system</p>
        </div>
      </header>
      
      {submitSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-emerald-800">
                Electoral centre was successfully registered!
              </p>
            </div>
          </div>
        </div>
      )}
      
      {alert.show && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="alert-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-red-800">
                {alert.message}
              </p>
            </div>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded-lg border border-gray-100 w-full overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Region - Custom Dropdown */}
            <div>
              <label htmlFor="region" className="block text-base font-semibold text-gray-700 mb-1">
                Region
              </label>
              <div className="relative" ref={regionRef}>
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="map" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <div 
                  className={`pl-16 w-full px-4 py-3 border ${errors.region ? 'border-red-500' : regionOpen ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-300'} rounded-none text-base font-medium bg-white flex justify-between items-center cursor-pointer transition-all duration-200 ease-in-out`}
                  onClick={() => setRegionOpen(!regionOpen)}
                >
                  <span className={formData.region ? "text-gray-900 font-medium" : errors.region ? "text-red-500" : "text-gray-500"}>
                    {formData.region || "Select Region"}
                  </span>
                  <Icon name="chevron-down" />
                </div>
                
                {regionOpen && (
                  <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-md overflow-hidden transform origin-top transition-all duration-200 ease-in-out">
                    <div className="py-1 max-h-60 overflow-y-auto">
                      <div 
                        className="px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-gray-500 border-b border-gray-100 flex items-center"
                        onClick={() => handleRegionSelect("")}
                      >
                        <span className="text-gray-400 mr-2">
                          <Icon name="more-vertical" className="h-5 w-5" />
                        </span>
                        Select Region
                      </div>
                      {["Bioko Norte", "Bioko Sur", "Annobón", "Centro Sur", "Kié-Ntem", "Litoral", "Wele-Nzas"].map((region) => (
                        <div 
                          key={region}
                          className={`px-4 py-2.5 cursor-pointer flex items-center justify-between hover:bg-gray-50 ${
                            formData.region === region 
                              ? "text-emerald-700 font-medium" 
                              : "text-gray-700"
                          }`}
                          onClick={() => handleRegionSelect(region)}
                        >
                          <div className="flex items-center">
                            <span className={`flex items-center justify-center h-5 w-5 rounded-full mr-3 ${formData.region === region ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                              {formData.region === region ? (
                                <Icon name="check" className="h-3.5 w-3.5" />
                              ) : (
                                <span className="block h-2 w-2 rounded-full bg-gray-300"></span>
                              )}
                            </span>
                            {region}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {errors.region && (
                <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                  <Icon name="alert-circle" className="w-4 h-4 mr-1" />
                  {errors.region}
                </p>
              )}
            </div>
            
            {/* Municipalities - Custom Dropdown */}
            <div>
              <label htmlFor="municipalities" className="block text-base font-semibold text-gray-700 mb-1">
                Municipalities
              </label>
              <div className="relative" ref={municipalitiesRef}>
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="landmark" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <div 
                  className={`pl-16 w-full px-4 py-3 border ${errors.municipalities ? 'border-red-500' : municipalitiesOpen ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-gray-300'} rounded-none text-base font-medium bg-white flex justify-between items-center cursor-pointer transition-all duration-200 ease-in-out`}
                  onClick={() => setMunicipalitiesOpen(!municipalitiesOpen)}
                >
                  <span className={formData.municipalities ? "text-gray-900 font-medium" : errors.municipalities ? "text-red-500" : "text-gray-500"}>
                    {formData.municipalities || "Select Municipality"}
                  </span>
                  <Icon name="chevron-down" />
                </div>
                
                {municipalitiesOpen && (
                  <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-md overflow-hidden transform origin-top transition-all duration-200 ease-in-out">
                    <div className="py-1 max-h-60 overflow-y-auto">
                      <div 
                        className="px-4 py-2.5 hover:bg-gray-50 cursor-pointer text-gray-500 border-b border-gray-100 flex items-center"
                        onClick={() => handleMunicipalitiesSelect("")}
                      >
                        <span className="text-gray-400 mr-2">
                          <Icon name="more-vertical" className="h-5 w-5" />
                        </span>
                        Select Municipality
                      </div>
                      {["Malabo", "Baney", "Luba", "Riaba", "Moka", "Bata", "Mbini", "Cogo", "Evinayong", "Niefang", "Akurenam"].map((municipality) => (
                        <div 
                          key={municipality}
                          className={`px-4 py-2.5 cursor-pointer flex items-center justify-between hover:bg-gray-50 ${
                            formData.municipalities === municipality 
                              ? "text-emerald-700 font-medium" 
                              : "text-gray-700"
                          }`}
                          onClick={() => handleMunicipalitiesSelect(municipality)}
                        >
                          <div className="flex items-center">
                            <span className={`flex items-center justify-center h-5 w-5 rounded-full mr-3 ${formData.municipalities === municipality ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'}`}>
                              {formData.municipalities === municipality ? (
                                <Icon name="check" className="h-3.5 w-3.5" />
                              ) : (
                                <span className="block h-2 w-2 rounded-full bg-gray-300"></span>
                              )}
                            </span>
                            {municipality}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {errors.municipalities && (
                <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                  <Icon name="alert-circle" className="w-4 h-4 mr-1" />
                  {errors.municipalities}
                </p>
              )}
            </div>
            
            {/* Subdivision Field */}
            <div>
              <label htmlFor="subdivision" className="block text-base font-semibold text-gray-700 mb-1">
                Subdivision
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="building" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <input
                  type="text"
                  id="subdivision"
                  name="subdivision"
                  value={formData.subdivision}
                  onChange={handleChange}
                  placeholder="E.g. Antenne Communale d'Akoeman"
                  className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                />
              </div>
            </div>
            
            {/* Department Field */}
            <div>
              <label htmlFor="department" className="block text-base font-semibold text-gray-700 mb-1">
                Department
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="briefcase" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="E.g. Nyong-et-So'o"
                  className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                />
              </div>
            </div>
            
            {/* Contact Number Field */}
            <div>
              <label htmlFor="contact_number" className="block text-base font-semibold text-gray-700 mb-1">
                Contact Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="phone" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <input
                  type="text"
                  id="contact_number"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  placeholder="E.g. 683123456"
                  className={`pl-16 w-full px-4 py-3 border ${errors.contact_number ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'} rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out`}
                />
              </div>
              {errors.contact_number && (
                <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                  <Icon name="alert-circle" className="w-4 h-4 mr-1" />
                  {errors.contact_number}
                </p>
              )}
            </div>
            
            {/* Wait Time Field */}
            <div>
              <label htmlFor="wait_time" className="block text-base font-semibold text-gray-700 mb-1">
                Wait Time
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="clock" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <input
                  type="text"
                  id="wait_time"
                  name="wait_time"
                  value={formData.wait_time}
                  onChange={handleChange}
                  placeholder="E.g. 15 Mins"
                  className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                />
              </div>
            </div>
            
            {/* Responsible Person Field */}
            <div>
              <label htmlFor="responsible" className="block text-base font-semibold text-gray-700 mb-1">
                Responsible Person
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="user" className="h-6 w-6 text-gray-600" />
                </div>
                
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                
                <input
                  type="text"
                  id="responsible"
                  name="responsible"
                  value={formData.responsible}
                  onChange={handleChange}
                  placeholder="E.g. Ondoua Zoa Godfroid"
                  className={`pl-16 w-full px-4 py-3 border ${errors.responsible ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-emerald-500 focus:border-emerald-500'} rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 transition-all duration-200 ease-in-out`}
                />
              </div>
              {errors.responsible && (
                <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                  <Icon name="alert-circle" className="w-4 h-4 mr-1" />
                  {errors.responsible}
                </p>
              )}
            </div>
          </div>
          
          {/* Accessibility Features */}
          <div>
            <label className="block text-base font-semibold text-gray-700 mb-3">
              Accessibility Features
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'Wheelchair Access', label: 'Wheelchair Access', icon: 'wheelchair' },
                { id: 'Hearing Loop', label: 'Hearing Loop', icon: 'ear' },
                { id: 'Braille Signage', label: 'Braille Signage', icon: 'braille' },
                { id: 'Elevator', label: 'Elevator', icon: 'elevator' },
                { id: 'Accessible Toilet', label: 'Accessible Toilet', icon: 'restroom' },
                { id: 'Parking', label: 'Accessible Parking', icon: 'parking' },
                { id: 'Public Transport', label: 'Public Transport', icon: 'bus' },
              ].map((feature) => (
                <div key={feature.id} className="flex items-center">
                  <input
                    id={feature.id}
                    name={feature.id}
                    type="checkbox"
                    value={feature.id}
                    checked={formData.accessibility.includes(feature.id)}
                    onChange={handleCheckboxChange}
                    className="h-5 w-5 border-gray-300 rounded focus:ring-emerald-500"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      color: "#00694B" 
                    }}
                  />
                  <label htmlFor={feature.id} className="ml-3 flex items-center text-base font-medium text-gray-700">
                    <Icon name={feature.icon} className="mr-2 h-4 w-4 shrink-0 text-gray-500" /> {feature.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
          
          {/* Opening Hours */}
          <div>
            <label className="block text-base font-semibold text-gray-700 mb-3">
              Opening Hours
            </label>
            <div className="grid grid-cols-2 gap-6">
              {/* From Time */}
              <div>
                <label htmlFor="from" className="block text-sm font-medium text-gray-700 mb-1">
                  From
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="clock" className="h-6 w-6 text-gray-600" />
                  </div>
                  
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  
                  <input
                    type="time"
                    id="from"
                    name="from"
                    value={formData.opening_time.from}
                    onChange={handleTimeChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                  />
                </div>
              </div>
              
              {/* To Time */}
              <div>
                <label htmlFor="to" className="block text-sm font-medium text-gray-700 mb-1">
                  To
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="clock" className="h-6 w-6 text-gray-600" />
                  </div>
                  
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  
                  <input
                    type="time"
                    id="to"
                    name="to"
                    value={formData.opening_time.to}
                    onChange={handleTimeChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                  />
                </div>
              </div>
            </div>
          </div>
          
          {/* Description */}
          <div>
            <label htmlFor="description_details" className="block text-base font-semibold text-gray-700 mb-1">
              Description/Location
            </label>
            <textarea
              id="description_details"
              name="description_details"
              rows={4}
              ref={descriptionRef}
              className={`block w-full px-4 py-3 border ${errors.description_details ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:border-emerald-600'} rounded-none focus:outline-none focus:ring-1 duration-300 text-base font-medium bg-white`}
              style={{ 
                "--tw-ring-color": "#00694B",
                "--tw-border-opacity": 1,
                "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
              }}
              placeholder="E.g. Located at Face ancienne Gendarmerie, this centre is easily accessible and provides ample parking. The building is painted white with a green roof."
              required
            />
            {errors.description_details && (
              <p className="mt-1 text-sm text-red-600 font-medium flex items-center">
                <Icon name="alert-circle" className="w-4 h-4 mr-1" />
                {errors.description_details}
              </p>
            )}
          </div>
          
          {/* Submit Button */}
          <div className="pt-6">
            <button
              type="submit"
              className="w-full py-4 px-5 text-white font-semibold rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 text-xl"
              style={{ 
                background: "linear-gradient(to right, #00694B, #005941)", 
                "--tw-ring-color": "#00694B" 
              }}
              disabled={submitting}
            >
              {submitting ? (
                <div className="flex items-center justify-center">
                  <Icon name="spinner" className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                  Registering Centre...
                </div>
              ) : (
                'Register Centre'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterCentre; 