import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const Administrator = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0, // 0-4 where 0 is no password, 1 is weak, 2 is fair, 3 is good, 4 is strong
    label: '',
    color: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Check password strength when password changes
    if (name === 'password') {
      checkPasswordStrength(value);
    }
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const checkPasswordStrength = (password) => {
    if (!password) {
      setPasswordStrength({
        score: 0,
        label: '',
        color: ''
      });
      return;
    }
    
    // Calculate password strength
    let score = 0;
    let label = '';
    let color = '';
    
    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Complexity checks
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    
    // Adjust final score (max 4)
    score = Math.min(4, Math.floor(score * 0.8));
    
    // Set label and color based on score
    switch (score) {
      case 1:
        label = 'Weak';
        color = 'bg-red-500';
        break;
      case 2:
        label = 'Fair';
        color = 'bg-yellow-500';
        break;
      case 3:
        label = 'Good';
        color = 'bg-blue-500';
        break;
      case 4:
        label = 'Strong';
        color = 'bg-green-500';
        break;
      default:
        label = 'Too weak';
        color = 'bg-gray-300';
    }
    
    setPasswordStrength({
      score,
      label,
      color
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*\d)(?=.*[!@#$%^&*])/.test(formData.password)) {
      newErrors.password = 'Password must include a number and special character';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.role) {
      newErrors.role = 'Please select a role';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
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

    try {
      setLoading(true);
      // Call the API to create a new administrator
      const result = await apiService.users.createAdministrator(formData);
      
      setAlert({
        show: true,
        type: 'success',
        message: `Administrator ${result.name} created successfully with ID: ${result.id}`
      });
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: ''
      });
      
      // Clear errors
      setErrors({});
      
      // Reset password strength
      setPasswordStrength({
        score: 0,
        label: '',
        color: ''
      });
      
      // Auto-hide success alert after 5 seconds
      setTimeout(() => {
        setAlert({
          show: false,
          type: 'success',
          message: ''
        });
      }, 5000);
      
      // Navigate after a brief delay
      setTimeout(() => {
        navigate('/app/administrator');
      }, 2000);

    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message: error.message || 'Failed to create administrator'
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
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Administrator Management</h1>
        <p className="mt-2 text-base text-gray-600">Create and manage administrator accounts</p>
      </header>

      {/* Alert Message */}
      {alert.show && (
        <div className={`mb-6 p-4 ${
          alert.type === 'success' ? 'bg-emerald-50 border-l-4 border-emerald-500' : 
          'bg-red-50 border-l-4 border-red-500'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {alert.type === 'success' ? (
                <Icon name="check-circle" className="h-5 w-5 text-emerald-400" />
              ) : (
                <Icon name="x-circle" className="h-5 w-5 text-red-400" />
              )}
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-gray-800">
                {alert.message}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-100 w-full">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">Add New Administrator</h2>
        </div>
        
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Three columns per row layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-base font-semibold text-gray-700 mb-2">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="user" className="h-6 w-6 text-gray-600" />
                  </div>
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      "--tw-border-opacity": 1,
                      "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                    }}
                    placeholder="Enter full name"
                  />
                </div>
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                <p className="mt-1 text-xs text-gray-500">Enter the administrator's full name</p>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-base font-semibold text-gray-700 mb-2">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="mail" className="h-6 w-6 text-gray-600" />
                  </div>
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      "--tw-border-opacity": 1,
                      "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                    }}
                    placeholder="Enter email address"
                  />
                </div>
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                <p className="mt-1 text-xs text-gray-500">Enter a valid email address for the administrator</p>
              </div>

              {/* Role Field */}
              <div>
                <label htmlFor="role" className="block text-base font-semibold text-gray-700 mb-2">
                  Role <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="user" className="h-6 w-6 text-gray-600" />
                  </div>
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  <select
                    id="role"
                    name="role"
                    required
                    value={formData.role}
                    onChange={handleChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white appearance-none"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      "--tw-border-opacity": 1,
                      "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                    }}
                  >
                    <option value="">Select a role</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                  {/* Custom dropdown arrow */}
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <Icon name="chevron-down" className="h-6 w-6 text-gray-600" />
                  </div>
                </div>
                {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
                <p className="mt-1 text-xs text-gray-500">Select the administrator's role</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-base font-semibold text-gray-700 mb-2">
                  Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="lock" className="h-6 w-6 text-gray-600" />
                  </div>
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      "--tw-border-opacity": 1,
                      "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                    }}
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? (
                      <Icon name="eye" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                    ) : (
                      <Icon name="eye-off" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                    )}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                
                {/* Password strength meter */}
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex items-center">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${passwordStrength.color}`} 
                          style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                        ></div>
                      </div>
                      <span className={`ml-2 text-sm font-medium ${
                        passwordStrength.score === 0 ? 'text-gray-500' :
                        passwordStrength.score === 1 ? 'text-red-500' :
                        passwordStrength.score === 2 ? 'text-yellow-500' :
                        passwordStrength.score === 3 ? 'text-blue-500' :
                        'text-green-500'
                      }`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <ul className="mt-1 text-xs text-gray-500 space-y-1">
                      <li className={`${formData.password.length >= 8 ? 'text-green-600' : ''}`}>
                        • At least 8 characters
                      </li>
                      <li className={`${/[A-Z]/.test(formData.password) ? 'text-green-600' : ''}`}>
                        • At least one uppercase letter
                      </li>
                      <li className={`${/[0-9]/.test(formData.password) ? 'text-green-600' : ''}`}>
                        • At least one number
                      </li>
                      <li className={`${/[^A-Za-z0-9]/.test(formData.password) ? 'text-green-600' : ''}`}>
                        • At least one special character
                      </li>
                    </ul>
                  </div>
                )}
                
                {!formData.password && (
                  <p className="mt-1 text-xs text-gray-500">
                    Password must be at least 8 characters and include a number and special character
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label htmlFor="confirmPassword" className="block text-base font-semibold text-gray-700 mb-2">
                  Confirm Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                    <Icon name="lock" className="h-6 w-6 text-gray-600" />
                  </div>
                  {/* Vertical separator line */}
                  <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                    style={{ 
                      "--tw-ring-color": "#00694B",
                      "--tw-border-opacity": 1,
                      "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                    }}
                    placeholder="Confirm password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={toggleConfirmPasswordVisibility}
                  >
                    {showConfirmPassword ? (
                      <Icon name="eye" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                    ) : (
                      <Icon name="eye-off" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
                <p className="mt-1 text-xs text-gray-500">Re-enter your password to confirm</p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2.5 border border-transparent text-sm font-medium rounded-none text-white focus:outline-none focus:ring-1 focus:ring-offset-1 transition-all duration-300 ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500'
                }`}
              >
                {loading ? 'Creating...' : 'Create Administrator'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Administrator; 