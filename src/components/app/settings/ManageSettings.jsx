import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import ViewSettingsModal from './ViewSettingsModal';
import EditSettingsModal from './EditSettingsModal';
import Icon from '../../common/Icon';
import Pagination from '../../common/Pagination';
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
  const [totalItems, setTotalItems] = useState(0);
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
        setTotalItems(response.data.total || 0);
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
    String(setting.election_category || '').toLowerCase().includes(searchTerm.toLowerCase())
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

        <div className="bg-white rounded-sm border border-gray-200">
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
            <h1 className="text-3xl font-bold text-gray-900">Manage Settings</h1>
            <p className="text-base text-gray-600 mt-3">View and manage all election settings</p>
          </div>
          <Link
            to="/app/settings"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-10 px-4 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Icon name="chevron-left" className="h-4 w-4" />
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

      <div className="bg-white rounded-sm border border-gray-200">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">All Settings</h2>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <SearchInput value={searchTerm} onChange={handleSearch} placeholder="Search by category..." />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">#</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Election Category</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Date</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">Actions</th>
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

          {settings.length > 0 && (
            <Pagination
              page={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={itemsPerPage}
              onPageChange={setCurrentPage}
            />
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
