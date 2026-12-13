import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import ViewSettingsModal from './ViewSettingsModal';
import EditSettingsModal from './EditSettingsModal';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';

const ManageSettings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeMenu, setActiveMenu] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  const [selectedSetting, setSelectedSetting] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const menuRef = useRef(null);

  useEffect(() => {
    fetchSettings();
  }, [currentPage]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fetchSettings = async () => {
    try {
      setTableLoading(true);
      setError(null);
      const response = await apiService.settings.getAllSettings(currentPage, itemsPerPage);
      if (response.status === 'success') {
        setSettings(response.data.settings);
        setTotalPages(Math.ceil(response.data.total / itemsPerPage));
        setError(null);
      } else {
        setError('Failed to fetch settings');
      }
    } catch (err) {
      setError('Failed to fetch settings. Please try again later.');
      console.error('Error fetching settings:', err);
    } finally {
      setInitialLoading(false);
      setTableLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredSettings = settings.filter(setting =>
    setting.election_category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMenuClick = (id, event) => {
    event.stopPropagation();
    setActiveMenu(activeMenu === id ? null : id);
  };

  const handleView = (setting) => {
    setSelectedSetting(setting);
    setIsViewModalOpen(true);
  };

  const handleEdit = (setting) => {
    setSelectedSetting(setting);
    setIsEditModalOpen(true);
  };

  const handleSave = async (settingId, updatedData) => {
    try {
      await apiService.settings.updateSetting(settingId, updatedData);
      await fetchSettings();
      setSuccessMessage('Setting updated successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      throw new Error('Failed to update setting');
    }
  };

  const handleDelete = async (settingId) => {
    try {
      await apiService.settings.deleteSetting(settingId);
      await fetchSettings();
      setSuccessMessage('Setting deleted successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Failed to delete setting');
    }
  };

  if (initialLoading) {
    return (
      <div className="w-full">
        <header className="mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-0.5 w-32 bg-gray-200 rounded-sm mt-2 animate-pulse"></div>
              <div className="h-4 w-64 bg-gray-200 rounded mt-1 animate-pulse"></div>
            </div>
            <div className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </header>

        <div className="bg-white rounded-md border border-gray-200">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="p-6">
            <div className="h-10 w-full bg-gray-200 rounded animate-pulse mb-4"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 w-full bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <header className="mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Manage Settings</h1>
            <div className="w-32 h-0.5 bg-emerald-600 rounded-sm mt-2"></div>
            <p className="text-gray-600 text-base sm:text-lg mt-1">View and manage all election settings</p>
          </div>
          <Link
            to="/app/settings"
            className="w-full sm:w-auto px-4 sm:px-6 py-2.5 border border-transparent text-sm font-medium rounded-none text-white focus:outline-none focus:ring-1 focus:ring-offset-1 transition-all duration-300 text-center"
            style={{ 
              background: "linear-gradient(to right, #00694B, #005941)",
              "--tw-ring-color": "#00694B" 
            }}
          >
            Back to Settings
          </Link>
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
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

      {successMessage && (
        <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="check-circle" className="h-5 w-5 text-green-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{successMessage}</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-md border border-gray-200">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">All Settings</h2>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <SearchInput value={searchTerm} onChange={handleSearch} placeholder="Search by category..." />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-300">#</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-300">Election Category</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-300">Date</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider border-b-2 border-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSettings.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Icon name="empty" className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="text-lg font-medium text-gray-500">No settings found</p>
                        <p className="text-base text-gray-400 mt-1">Try adjusting your search criteria</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredSettings.map((setting, index) => (
                    <tr key={setting.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {setting.election_category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(setting.date).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleView(setting)}
                            className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                            title="View Setting"
                          >
                            <Icon name="eye" className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(setting)}
                            className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                            title="Edit Setting"
                          >
                            <Icon name="edit" className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(setting.id)}
                            className="p-1.5 rounded-full bg-gray-100 text-red-600 hover:bg-red-50"
                            title="Delete Setting"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex justify-between items-center">
              <div className="text-sm text-gray-700">
                Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, filteredSettings.length)}
                </span> of{' '}
                <span className="font-medium">{filteredSettings.length}</span> results
              </div>
              <nav className="relative z-0 inline-flex rounded-md -space-x-px">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Previous</span>
                  <Icon name="chevron-left" className="h-5 w-5" />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      currentPage === i + 1
                        ? 'z-10 bg-emerald-50 border-emerald-500 text-emerald-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Next</span>
                  <Icon name="chevron-right" className="h-5 w-5" />
                </button>
              </nav>
            </div>
          )}
        </div>
      </div>

      <ViewSettingsModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        settingId={selectedSetting?.id}
        onSettingDeleted={handleDelete}
        setting={selectedSetting}
      />

      <EditSettingsModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        settingId={selectedSetting?.id}
        onSave={handleSave}
      />
    </div>
  );
};

export default ManageSettings; 
