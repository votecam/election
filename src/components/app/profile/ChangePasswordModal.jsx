import React, { useState } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validatePassword = () => {
    const newErrors = {};
    
    // Check if current password is empty
    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    
    // Check if new password is empty
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } 
    // Check new password length
    else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters long';
    }
    // Check for password complexity
    else if (!/(?=.*[a-z])/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one lowercase letter';
    }
    else if (!/(?=.*[A-Z])/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one uppercase letter';
    }
    else if (!/(?=.*\d)/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one number';
    }
    else if (!/(?=.*[!@#$%^&*])/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one special character (!@#$%^&*)';
    }
    
    // Check if confirm password is empty
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    }
    // Check if passwords match
    else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setError(Object.values(newErrors)[0] || '');
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate passwords
      if (!validatePassword()) {
        setLoading(false);
      return;
    }
    
      // Get user email from localStorage
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const userEmail = userData.email;

      if (!userEmail) {
        throw new Error('User email not found. Please log in again.');
      }


      // Call the update password endpoint
      const response = await apiService.auth.updatePassword(
        userEmail,
        formData.currentPassword,
        formData.newPassword
      );


      if (response && response.status === 'success') {
        // Show success message
        const successMessage = response.data.message || 'Password updated successfully';
        
        // Clear form
        setFormData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        
        // Show success message in the modal
        setError({
          type: 'success',
          message: successMessage
        });
        
        // Close modal after showing success message
      setTimeout(() => {
        onClose();
      }, 2000);
      } else {
        throw new Error(response?.data?.message || 'Failed to update password');
      }
    } catch (err) {
      console.error('Password update error:', err);
      
      // Handle different types of errors
      if (err.response) {
        // Server responded with an error
        const errorMessage = err.response.data?.data?.message || err.response.data?.message || 'Server error occurred';
        setError(errorMessage);
      } else if (err.request) {
        // No response received
        setError('No response from server. Please check your connection.');
      } else {
        // Other errors
        setError(err.message || 'Failed to update password');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-[3px]">
      <div className="flex items-center justify-center min-h-screen p-4">
        <div 
          className="relative bg-white w-full max-w-md rounded-none transform transition-all"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-800">Change Password</h3>
            <button 
              type="button" 
              className="text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={onClose}
            >
              <Icon name="close" className="h-6 w-6" />
            </button>
          </div>
          
          <div className="p-6">
            {error && (
              <div className={`mb-6 p-4 ${
                error.type === 'success' ? 'bg-emerald-50 border-l-4 border-emerald-500' : 
                'bg-red-50 border-l-4 border-red-500'
              }`}>
                <div className="flex">
                  <div className="flex-shrink-0">
                    {error.type === 'success' ? (
                      <Icon name="check-circle" className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <Icon name="alert-circle" className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="ml-3">
                    <p className={`text-base font-medium ${error.type === 'success' ? 'text-emerald-800' : 'text-red-800'}`}>
                      {error.message}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              
            <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="current-password" className="block text-base font-semibold text-gray-700 mb-1">
                      Current Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="lock" className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      <input
                        id="current-password"
                      type={showCurrentPassword ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                        style={{ 
                          "--tw-ring-color": "#00694B",
                          "--tw-border-opacity": 1,
                          "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                        }}
                        required
                      />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showCurrentPassword ? (
                        <Icon name="eye-off" className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Icon name="eye" className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  </div>
                  
                  <div>
                    <label htmlFor="new-password" className="block text-base font-semibold text-gray-700 mb-1">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="lock" className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      <input
                        id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                        style={{ 
                          "--tw-ring-color": "#00694B",
                          "--tw-border-opacity": 1,
                          "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                        }}
                        minLength={8}
                        required
                      />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showNewPassword ? (
                        <Icon name="eye-off" className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Icon name="eye" className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">Must be at least 8 characters</p>
                  </div>
                  
                  <div>
                    <label htmlFor="confirm-password" className="block text-base font-semibold text-gray-700 mb-1">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                        <Icon name="shield-check" className="h-5 w-5 text-gray-600" />
                      </div>
                      <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                      <input
                        id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                        className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                        style={{ 
                          "--tw-ring-color": "#00694B",
                          "--tw-border-opacity": 1,
                          "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                        }}
                        required
                      />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    >
                      {showConfirmPassword ? (
                        <Icon name="eye-off" className="h-5 w-5 text-gray-400" />
                      ) : (
                        <Icon name="eye" className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  </div>
                </div>
              
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    className="px-4 py-2 border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-gray-500 transition-all duration-200"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 border border-transparent text-sm font-medium rounded-none text-white focus:outline-none focus:ring-1 focus:ring-offset-1 transition-all duration-300 disabled:opacity-50"
                    style={{ 
                      background: "linear-gradient(to right, #00694B, #005941)",
                      "--tw-ring-color": "#00694B" 
                    }}
                  disabled={loading}
                  >
                  {loading ? (
                      <div className="flex items-center">
                        <Icon name="spinner" className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                        Processing...
                      </div>
                    ) : (
                      'Change Password'
                    )}
                  </button>
                </div>
              </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordModal; 