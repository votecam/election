import React, { useState, useRef, useEffect } from 'react';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';

const UploadGuide = () => {
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const topRef = useRef(null);
  
  // Scroll to top when success message appears
  useEffect(() => {
    if (submitSuccess) {
      window.scrollTo(0, 0);
    }
  }, [submitSuccess]);
  
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      // Show filename as preview
      setFilePreview(file.name);
      // Clear any error message when a new file is selected
      setErrorMessage('');
    }
  };
  
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  
  const resetForm = () => {
    setTitle('');
    setSelectedFile(null);
    setFilePreview(null);
    // Reset the file input field
    const fileInput = document.getElementById('file-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Immediately scroll to top when upload button is clicked
    scrollToTop();
    
    if (!title.trim()) {
      setErrorMessage('Please enter a title for the guide');
      return;
    }
    
    if (!selectedFile) {
      setErrorMessage('Please select a file to upload');
      return;
    }
    
    setSubmitting(true);
    setErrorMessage('');
    
    // Create form data for file upload
    const formData = new FormData();
    formData.append('title', title);
    // The server expects the file field to be named 'file', not 'guide'
    formData.append('file', selectedFile);
    
    // Log for debugging
    
    try {
      // Call API to upload guide
      const response = await apiService.guides.uploadGuide(formData);
      
      // Log success response
      
      setSubmitting(false);
      setSubmitSuccess(true);
      
      // Reset form after successful submission
      resetForm();
      
      // Auto-clear success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
      
    } catch (error) {
      // Log error details
      console.error('Upload error:', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Status code:', error.response.status);
      }
      
      setSubmitting(false);
      setErrorMessage(error.message || 'Failed to upload guide. Please try again.');
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <header>
          <h1 className="text-3xl font-bold text-gray-800">Upload Guide</h1>
          <div className="w-32 h-0.5 bg-emerald-600 rounded-sm mt-2"></div>
          <p className="text-gray-600 text-lg">Upload guide documents to the electoral system</p>
        </header>
      </div>
      
      {/* Success Message */}
      {submitSuccess && (
        <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-500 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-emerald-800">
                Guide was successfully uploaded!
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="alert-circle" className="h-5 w-5 text-red-500" />
            </div>
            <div className="ml-3">
              <p className="text-base font-medium text-red-800">
                {errorMessage}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Upload Form */}
      <div className="bg-white rounded-lg border border-gray-100 w-full overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Guide Title */}
          <div>
            <label htmlFor="title" className="block text-base font-semibold text-gray-700 mb-1">
              Guide Title <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Icon name="type" className="h-6 w-6 text-gray-600" />
              </div>
              {/* Vertical separator line */}
              <div className="absolute inset-y-2 left-12 w-px bg-gray-300"></div>
              <input
                type="text"
                id="title"
                name="title"
                className="pl-16 w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:border-emerald-600 duration-300 text-base font-medium bg-white"
                style={{ 
                  "--tw-ring-color": "#00694B",
                  "--tw-border-opacity": 1,
                  "--tw-border-color": "rgba(0, 105, 75, var(--tw-border-opacity))"
                }}
                placeholder="Enter guide title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>
          
          {/* File Upload */}
          <div>
            <label className="block text-base font-semibold text-gray-700 mb-2" htmlFor="file-upload">
              Upload Guide File <span className="text-red-600">*</span>
            </label>
            <div className="mt-2 flex items-center justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
              <div className="space-y-2 text-center">
                <Icon name="file-text" className="mx-auto h-14 w-14 text-emerald-600" />
                
                <div className="flex flex-wrap justify-center text-base text-gray-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none mx-1"
                  >
                    <span className="text-lg">Upload a file</span>
                    <input 
                      id="file-upload" 
                      name="file-upload" 
                      type="file" 
                      className="sr-only"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                      onChange={handleFileChange}
                      required={!selectedFile}
                      disabled={submitting}
                    />
                  </label>
                  <p className="text-lg mx-1">or drag and drop</p>
                </div>
                
                <p className="text-sm text-gray-500">
                  PDF, Word, PowerPoint, or Excel up to 10MB
                </p>
                
                {filePreview && (
                  <p className="text-base text-emerald-600 mt-2 font-medium">
                    Selected: {filePreview}
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {/* Submit Button */}
          <div className="pt-4">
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
                  Uploading...
                </div>
              ) : (
                'Upload Guide'
              )}
            </button>
          </div>
        </form>

        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Guide Requirements</h3>
          <p className="text-gray-600 mb-4">
            Uploaded guides should follow these guidelines:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'Clear Title', description: 'The document should have a clear, descriptive title' },
              { name: 'Official Format', description: 'Must be in PDF, Word, PowerPoint, or Excel format' },
              { name: 'Size Limit', description: 'File size must be under 10MB' },
              { name: 'Content', description: 'Should contain relevant electoral information' },
            ].map((item) => (
              <div key={item.name} className="flex items-start bg-white p-3 rounded-md border border-gray-100">
                <div className="flex-shrink-0 h-5 w-5 text-emerald-500">
                  <Icon name="check-circle" className="h-5 w-5" />
                </div>
                <div className="ml-2">
                  <p className="text-base font-medium text-gray-700">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadGuide; 