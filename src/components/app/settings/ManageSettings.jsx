import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import ViewSettingsModal from './ViewSettingsModal';
import EditSettingsModal from './EditSettingsModal';
import Icon from '../../common/Icon';
import DataTable, { RowAction } from '../../common/DataTable';
import PageHeader, { HeaderButton } from '../../common/PageHeader';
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


  return (
    <div className="w-full">
      <PageHeader
        title="Manage Settings"
        description="View and manage all election settings"
        actions={<HeaderButton to="/app/settings" icon="chevron-left" variant="secondary">Back to Settings</HeaderButton>}
      />

      <div className="mb-4">
        <SearchInput value={searchTerm} onChange={handleSearch} onClear={() => setSearchTerm('')} placeholder="Search by category..." />
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-sm border border-red-200 bg-white px-4 py-3 text-sm text-red-700">
          <Icon name="x-circle" className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-sm border border-emerald-200 bg-white px-4 py-3 text-sm text-emerald-700">
          <img src="/images/check.png" alt="" className="h-4 w-4 shrink-0" />
          {successMessage}
        </div>
      )}

      <DataTable
        loading={initialLoading || tableLoading}
        rows={initialLoading ? [] : filteredSettings}
        skeletonRows={3}
        empty={{ title: 'No settings found', text: 'Try adjusting your search.' }}
        pagination={{
          page: currentPage,
          totalPages,
          totalItems,
          pageSize: itemsPerPage,
          onPageChange: setCurrentPage,
        }}
        columns={[
          { key: 'n', header: '#', headerClassName: 'w-12', render: (_, i) => <span className="text-gray-400">{(currentPage - 1) * itemsPerPage + i + 1}</span> },
          { key: 'election_category', header: 'Election category', render: (st) => <span className="font-medium text-gray-900">{st.election_category}</span> },
          {
            key: 'date', header: 'Date', className: 'whitespace-nowrap',
            render: (st) => new Date(st.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
          },
          {
            key: 'actions', header: 'Actions', align: 'right',
            render: (st) => (
              <div className="flex justify-end gap-1.5">
                <RowAction icon="eye" label="View setting" onClick={() => handleView(st)} />
                <RowAction icon="edit" label="Edit setting" onClick={() => handleEdit(st)} />
                <RowAction icon="trash" label="Delete setting" tone="danger" onClick={() => handleDelete(st.id)} />
              </div>
            ),
          },
        ]}
      />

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
