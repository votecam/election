import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';
import StatusBadge from '../../common/StatusBadge';
import DataTable from '../../common/DataTable';
import PageHeader, { HeaderButton } from '../../common/PageHeader';

const PAGE_SIZE = 10;

const roleLabel = (role) => {
  const r = String(role || '').toUpperCase();
  if (r === 'SUPER_ADMIN' || r === 'SUPERADMIN') return 'Super admin';
  if (r === 'ADMIN') return 'Admin';
  return role || '—';
};

const formatDate = (dateString) => {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

const ManageAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null); // admin to disable

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiService.users.getAdmins(1, 100);
      setAdmins(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const q = searchTerm.trim().toLowerCase();
  const filteredAdmins = admins.filter(a =>
    !q || (a.name || '').toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q)
  );
  const pagedAdmins = filteredAdmins.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const flash = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const setEnabled = async (admin, isEnabled) => {
    try {
      setBusyId(admin.id);
      await apiService.users.setAdminEnabled(admin.id, isEnabled);
      setAdmins(prev => prev.map(a => (a.id === admin.id ? { ...a, isEnabled } : a)));
      flash('success', `${admin.name} is now ${isEnabled ? 'active' : 'disabled'}.`);
    } catch (err) {
      flash('error', err.message);
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <PageHeader
        title="Administrators"
        description="Dashboard accounts and who can sign in"
        actions={<HeaderButton to="/app/administrator" icon="plus">Add Admin</HeaderButton>}
      />

      <div className="mb-4">
        <SearchInput
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
          onClear={() => { setSearchTerm(''); setPage(1); }}
          placeholder="Search administrators..."
        />
      </div>

      {message && (
        <div className={`mb-4 flex items-center gap-2 rounded-sm border bg-white px-4 py-3 text-sm font-medium ${
          message.type === 'success' ? 'border-emerald-200 text-emerald-700' : 'border-red-200 text-red-700'
        }`}>
          {message.type === 'success'
            ? <img src="/images/check.png" alt="" className="h-5 w-5" />
            : <Icon name="x-circle" className="h-5 w-5 text-red-500" />}
          {message.text}
        </div>
      )}

      {error ? (
        <div className="rounded-sm border border-gray-200 bg-white p-8 text-center">
          <Icon name="warning" className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-2 text-sm font-medium text-gray-900">{error}</p>
          <button onClick={fetchAdmins} className="mt-3 text-sm font-medium text-emerald-700 hover:text-emerald-800">
            Try again
          </button>
        </div>
      ) : (
        <DataTable
          loading={loading}
          rows={loading ? [] : pagedAdmins}
          empty={{ icon: 'users', title: 'No administrators found', text: searchTerm ? 'Try a different search.' : 'Create the first administrator to get started.' }}
          pagination={{
            page,
            totalPages: Math.max(1, Math.ceil(filteredAdmins.length / PAGE_SIZE)),
            totalItems: filteredAdmins.length,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
          }}
          columns={[
            { key: 'n', header: '#', headerClassName: 'w-12', render: (_, i) => <span className="text-gray-400">{(page - 1) * PAGE_SIZE + i + 1}</span> },
            {
              key: 'name', header: 'Administrator',
              render: (admin) => (
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
                    {initials(admin.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="font-medium text-gray-900">{admin.name}</div>
                    <div className="text-gray-500">{admin.email}</div>
                  </div>
                </div>
              ),
            },
            { key: 'role', header: 'Role', className: 'whitespace-nowrap', render: (admin) => roleLabel(admin.role) },
            { key: 'status', header: 'Status', render: (admin) => <StatusBadge status={admin.isEnabled === false ? 'disabled' : 'active'} /> },
            { key: 'createdAt', header: 'Created', hideBelow: 'md', className: 'whitespace-nowrap', render: (admin) => formatDate(admin.createdAt) },
            {
              key: 'actions', header: 'Actions', align: 'right',
              render: (admin) => admin.isEnabled === false ? (
                <button
                  onClick={() => setEnabled(admin, true)}
                  disabled={busyId === admin.id}
                  className="h-8 rounded-sm border border-emerald-200 bg-white px-2.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                >
                  Enable
                </button>
              ) : (
                <button
                  onClick={() => setConfirm(admin)}
                  disabled={busyId === admin.id}
                  className="h-8 rounded-sm border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Disable
                </button>
              ),
            },
          ]}
        />
      )}

      {/* Disable confirmation */}
      {confirm && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-gray-900/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-lg font-medium text-gray-900">Disable {confirm.name}?</h3>
            <p className="mt-2 text-sm text-gray-600">
              They will not be able to sign in to the dashboard until an admin enables the account again.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirm(null)}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => setEnabled(confirm, false)}
                disabled={busyId === confirm.id}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Disable
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAdmins;
