import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AuthInfo from './AuthInfo';
import Alert from '../../common/Alert';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const ResetPassword = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ show: false, type: 'info', message: '' });
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    // Check if we have email and OTP from previous page
    if (location.state && location.state.email && location.state.otp) {
      setEmail(location.state.email);
      setOtp(location.state.otp);
    } else {
      // If missing required data, show error and redirect back to forgot password
      setAlert({
        show: true,
        type: 'error',
        message: 'Missing required information. Please restart the password reset process.'
      });
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/forgot-password');
      }, 3000);
    }
  }, [location, navigate]);

  const { password, confirmPassword } = formData;

  const validatePassword = () => {
    const newErrors = {};
    
    // Check if password is empty
    if (!password) {
      newErrors.password = 'Password is required';
    } 
    // Check password length
    else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }
    // Check for password complexity
    else if (!/(?=.*[a-z])/.test(password)) {
      newErrors.password = 'Password must contain at least one lowercase letter';
    }
    else if (!/(?=.*[A-Z])/.test(password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    }
    else if (!/(?=.*\d)/.test(password)) {
      newErrors.password = 'Password must contain at least one number';
    }
    else if (!/(?=.*[!@#$%^&*])/.test(password)) {
      newErrors.password = 'Password must contain at least one special character (!@#$%^&*)';
    }
    
    // Check if confirm password is empty
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    }
    // Check if passwords match
    else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear specific field error when user types
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const togglePasswordVisibility = (field) => {
    if (field === 'password') {
      setShowPassword(!showPassword);
    } else {
      setShowConfirmPassword(!showConfirmPassword);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password
    if (!validatePassword()) {
      return;
    }
    
    // Ensure we have email and OTP before proceeding
    if (!email || !otp) {
      setAlert({
        show: true,
        type: 'error',
        message: 'Missing required information. Please restart the password reset process.'
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Call the real API for password reset with both password and confirmPassword
      await apiService.auth.resetPassword(email, otp, password, confirmPassword);
      
      // Show success message
      setAlert({
        show: true,
        type: 'success',
        message: 'Password reset successful! Redirecting to login...'
      });
      
      // Navigate to login page after a short delay
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      setAlert({
        show: true,
        type: 'error',
        message: error.message || 'Failed to reset password. Please try again.'
      });
      
      // Auto-hide error alert after 3 seconds
      setTimeout(() => {
        setAlert(prev => ({ ...prev, show: false }));
      }, 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="h-screen flex flex-row-reverse overflow-hidden">
      {/* Right Column - Image Carousel (larger) */}
      <AuthInfo />
      
      {/* Left Column - Reset Password Form (smaller) */}
      <div className="w-full lg:w-2/5 flex items-center justify-center px-8 py-6 bg-gradient-to-br from-gray-50 to-gray-100 relative">
        {/* Logo pinned to the top-left corner */}
        <img src="/images/logo(2).png" alt="VoteCam" className="absolute left-6 top-3 z-10 h-24 w-24 object-contain" />
        {/* Single Fingerprint - Top Left */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-32 -left-40 w-[500px] h-[500px]">
            <img 
              src="/images/fingerprint.svg" 
              alt="Fingerprint" 
              className="w-full h-full object-contain"
              style={{ 
                filter: "invert(23%) sepia(30%) saturate(340%) hue-rotate(165deg) brightness(95%) contrast(85%)", 
                opacity: 0.03,
                mixBlendMode: "multiply" 
              }}
            />
          </div>
          
          {/* Circular SVG Background Pattern */}
          <div className="absolute top-0 -right-[30rem] h-full w-[40rem] flex items-center opacity-40" style={{ pointerEvents: 'none' }}>
            <div className="relative w-[40rem] h-[40rem]">
              <svg width="100%" height="100%" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="dots-pattern-small" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="5" cy="5" r="1" fill="#345554" opacity="0.15" />
                  </pattern>
                </defs>
                
                {/* Only small dot pattern in circle */}
                <circle cx="100" cy="100" r="100" fill="url(#dots-pattern-small)" />
              </svg>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md z-10">
          <div className="flex flex-col items-center mb-8">
            <h2 className="text-3xl font-black text-gray-800">Reset Password</h2>
            <p className="text-gray-700 mt-1 text-lg font-medium">Create a new secure password for your account</p>
          </div>
          
          {/* Alert Component */}
          <Alert 
            type={alert.type} 
            message={alert.message} 
            show={alert.show} 
            onClose={() => setAlert({...alert, show: false})} 
          />
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="password" className="block text-base font-semibold text-gray-700 mb-1">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="lock" className="h-6 w-6 text-gray-600" />
                </div>
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={password}
                  onChange={handleChange}
                  className={`pl-16 w-full px-4 py-3 border ${errors.password ? 'border-red-500' : 'border-gray-300'} rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-lg font-medium bg-white`}
                  style={{ 
                    "--tw-ring-color": "#00694B",
                    "--tw-border-opacity": 1,
                    "--tw-border-color": errors.password ? "rgba(239, 68, 68, var(--tw-border-opacity))" : "rgba(0, 105, 75, var(--tw-border-opacity))"
                  }}
                  placeholder="Enter your new password"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => togglePasswordVisibility('password')}
                >
                  {showPassword ? (
                    <Icon name="eye" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                  ) : (
                    <Icon name="eye-off" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                  )}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
              <p className="mt-1 text-sm text-gray-500">Password must be at least 8 characters long and include uppercase, lowercase, number, and special character</p>
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-base font-semibold text-gray-700 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex w-12 items-center justify-center pointer-events-none">
                  <Icon name="lock" className="h-6 w-6 text-gray-600" />
                </div>
                {/* Vertical separator line */}
                <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={handleChange}
                  className={`pl-16 w-full px-4 py-3 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-lg font-medium bg-white`}
                  style={{ 
                    "--tw-ring-color": "#00694B",
                    "--tw-border-opacity": 1,
                    "--tw-border-color": errors.confirmPassword ? "rgba(239, 68, 68, var(--tw-border-opacity))" : "rgba(0, 105, 75, var(--tw-border-opacity))"
                  }}
                  placeholder="Confirm your new password"
                  required
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => togglePasswordVisibility('confirm')}
                >
                  {showConfirmPassword ? (
                    <Icon name="eye" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                  ) : (
                    <Icon name="eye-off" className="h-6 w-6 text-gray-600 hover:text-gray-800" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
            </div>
            
            <div className="mt-6">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-5 text-white font-semibold rounded-none focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 text-xl disabled:opacity-70 disabled:cursor-not-allowed"
                style={{ 
                  background: "linear-gradient(to right, #00694B, #005941)", 
                  "--tw-ring-color": "#00694B" 
                }}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <Icon name="spinner" className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    Resetting Password...
                  </span>
                ) : 'Reset Password'}
              </button>
            </div>
          </form>
              
          <div className="mt-6 text-center">
            <p className="text-lg text-gray-600 font-medium">
              Remember your password?{' '}
              <a href="#" 
                onClick={handleBackToLogin}
                className="hover:text-emerald-900 font-semibold"
                style={{ color: "#00694B" }}>
                Back to login
              </a>
            </p>
          </div>
          
          <div className="mt-8 border-t border-gray-200 pt-4">
            <p className="text-lg text-center text-gray-600 font-medium">
              © 2025 All rights reserved. Official Electoral Information System.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;