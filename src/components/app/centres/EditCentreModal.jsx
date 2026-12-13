import React, { useState, useEffect } from 'react';
import Icon from '../../common/Icon';

const EditCentreModal = ({ isOpen, onClose, centre, onSave }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    region: '',
    municipalities: '',
    subdivision: '',
    department: '',
    description: '',
    contact_number: '',
    wait_time: '',
    accessibility: [],
    opening_time: {
      from: '08:00',
      to: '17:00'
    },
    responsible: ''
  });

  // Control visibility with animation
  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      // Reset error when modal opens
      setError(null);
    } else {
      setTimeout(() => setIsVisible(false), 300);
    }
  }, [isOpen]);

  // Update form data when centre changes
  useEffect(() => {
    if (centre) {
      setFormData({
        region: centre.region || '',
        municipalities: centre.municipalities || '',
        subdivision: centre.subdivision || '',
        department: centre.department || '',
        description: centre.description || '',
        contact_number: centre.contact_number || '',
        wait_time: centre.wait_time || '',
        accessibility: Array.isArray(centre.accessibility) ? [...centre.accessibility] : [],
        opening_time: {
          from: centre.opening_time?.from || '08:00',
          to: centre.opening_time?.to || '17:00'
        },
        responsible: centre.responsible || ''
      });
    }
  }, [centre]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTimeChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      opening_time: {
        ...prev.opening_time,
        [name]: value
      }
    }));
  };

  const handleAccessibilityChange = (feature, isChecked) => {
    setFormData(prev => {
      if (isChecked) {
        return {
          ...prev,
          accessibility: [...prev.accessibility, feature]
        };
      } else {
        return {
          ...prev,
          accessibility: prev.accessibility.filter(item => item !== feature)
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    
    try {
      await onSave({
        ...centre,
        ...formData
      });
      onClose();
    } catch (error) {
      console.error("Error saving centre:", error);
      setError(error.message || "Failed to save centre. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  const accessibilityOptions = [
    'Wheelchair Access',
    'Parking',
    'Public Transport',
    'Elevator',
    'Restroom Access',
    'Assistance Available',
    'Braille Signage',
    'Sign Language'
  ];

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
          <h2 className="text-2xl font-bold text-gray-800">Edit Centre</h2>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Icon name="close" className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        {centre && (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto h-[calc(100vh-80px)]">
            {/* Error message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Icon name="x-circle" className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-8">
              {/* Basic Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="region" className="block text-base font-semibold text-gray-700 mb-1">
                      Region*
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="building" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      
                      <input
                        type="text"
                        id="region"
                        name="region"
                        value={formData.region}
                        onChange={handleChange}
                        placeholder="E.g. Bioko Norte"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="municipalities" className="block text-base font-semibold text-gray-700 mb-1">
                      Municipality*
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="landmark" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      
                      <input
                        type="text"
                        id="municipalities"
                        name="municipalities"
                        value={formData.municipalities}
                        onChange={handleChange}
                        placeholder="E.g. Malabo"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Location Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Location Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="subdivision" className="block text-base font-semibold text-gray-700 mb-1">
                      Subdivision*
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
                        placeholder="E.g. Zona Este"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="department" className="block text-base font-semibold text-gray-700 mb-1">
                      Department*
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
                        placeholder="E.g. Centro Electoral Principal"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label htmlFor="description" className="block text-base font-semibold text-gray-700 mb-1">
                      Description/Address*
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="map-pin" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                       
                      <textarea
                        name="description"
                        id="description"
                        rows="3"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="E.g. Centro Electoral Nacional de Malabo, cerca del Ministerio de Educación"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      ></textarea>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Operational Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Operational Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        name="wait_time"
                        id="wait_time"
                        value={formData.wait_time}
                        onChange={handleChange}
                        placeholder="E.g. 15 Mins"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                      />
                    </div>
                  </div>
                  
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
                        name="contact_number"
                        id="contact_number"
                        value={formData.contact_number}
                        onChange={handleChange}
                        placeholder="E.g. 683123456"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="responsible" className="block text-base font-semibold text-gray-700 mb-1">
                      Responsible Person*
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="user" className="h-6 w-6 text-gray-600" />
                      </div>
                      
                      {/* Vertical separator line */}
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      
                      <input
                        type="text"
                        name="responsible"
                        id="responsible"
                        value={formData.responsible}
                        onChange={handleChange}
                        placeholder="E.g. Ondoua Zoa Godfroid"
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-base font-semibold text-gray-700 mb-1">
                      Operating Hours
                    </label>
                    <div className="grid grid-cols-2 gap-4">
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
                            name="from"
                            id="from"
                            value={formData.opening_time.from}
                            onChange={handleTimeChange}
                            className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                          />
                        </div>
                      </div>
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
                            name="to"
                            id="to"
                            value={formData.opening_time.to}
                            onChange={handleTimeChange}
                            className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none text-base font-medium bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 ease-in-out"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Accessibility Features Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-200">
                  Accessibility Features
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'Wheelchair Access', label: 'Wheelchair Access', icon: 'wheelchair' },
                    { id: 'Parking', label: 'Accessible Parking', icon: 'parking' },
                    { id: 'Public Transport', label: 'Public Transport', icon: 'bus' },
                    { id: 'Elevator', label: 'Elevator', icon: 'elevator' },
                    { id: 'Restroom Access', label: 'Restroom Access', icon: 'restroom' },
                    { id: 'Assistance Available', label: 'Assistance Available', icon: 'hand-helping' },
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center">
                      <input
                        id={`accessibility-${index}`}
                        type="checkbox"
                        checked={formData.accessibility.includes(feature.id)}
                        onChange={(e) => handleAccessibilityChange(feature.id, e.target.checked)}
                        className="h-5 w-5 border-gray-300 rounded focus:ring-emerald-500"
                        style={{ 
                          "--tw-ring-color": "#00694B",
                          color: "#00694B" 
                        }}
                      />
                      <label htmlFor={`accessibility-${index}`} className="ml-3 flex items-center text-base font-medium text-gray-700">
                        <Icon name={feature.icon} className="mr-2 h-4 w-4 shrink-0 text-gray-500" /> {feature.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Form buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button 
                type="button" 
                onClick={onClose}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium flex-1 sm:flex-none"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium flex-1 sm:flex-none disabled:opacity-70 disabled:cursor-not-allowed"
                style={{ 
                  "--tw-ring-color": "#00694B" 
                }}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <Icon name="spinner" className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                    Saving...
                  </span>
                ) : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditCentreModal; 