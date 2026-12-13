import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiService from '../../../services/apiService';
import Icon from '../../common/Icon';
import SearchInput from '../../common/SearchInput';
import StatusBadge from '../../common/StatusBadge';
import t from '../../common/tableStyles';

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
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClear={() => setSearchTerm('')}
          placeholder="Search administrators..."
          className="w-full sm:w-72"
        />
        <Link
          to="/app/administrator"
          className="inline-flex items-center px-5 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          <Icon name="plus" className="w-5 h-5 mr-2" />
          Add Admin
        </Link>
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
        <>
          <div className={t.wrap}>
            <table className={t.table}>
              <thead>
                <tr>
                  <th className={`${t.th} w-12`}>#</th>
                  <th className={t.th}>Administrator</th>
                  <th className={t.th}>Role</th>
                  <th className={t.th}>Status</th>
                  <th className={t.th}>Created</th>
                  <th className={`${t.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className={t.tbody}>
                {loading
                  ? [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className={t.td}><div className="h-4 w-4 rounded bg-gray-200" /></td>
                        <td className={t.td}><div className="h-4 w-48 rounded bg-gray-200" /></td>
                        <td className={t.td}><div className="h-4 w-16 rounded bg-gray-200" /></td>
                        <td className={t.td}><div className="h-5 w-16 rounded-full bg-gray-200" /></td>
                        <td className={t.td}><div className="h-4 w-20 rounded bg-gray-200" /></td>
                        <td className={t.td}><div className="ml-auto h-7 w-20 rounded-sm bg-gray-200" /></td>
                      </tr>
                    ))
                  : filteredAdmins.map((admin, index) => (
                      <tr key={admin.id} className={t.tr}>
                        <td className={`${t.td} text-gray-400`}>{index + 1}</td>
                        <td className={t.td}>
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
                              {initials(admin.name)}
                            </span>
                            <div className="min-w-0">
                              <div className="font-medium text-gray-900">{admin.name}</div>
                              <div className="text-gray-500">{admin.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className={`${t.td} whitespace-nowrap`}>{roleLabel(admin.role)}</td>
                        <td className={t.td}>
                          <StatusBadge status={admin.isEnabled === false ? 'disabled' : 'active'} />
                        </td>
                        <td className={`${t.td} whitespace-nowrap`}>{formatDate(admin.createdAt)}</td>
                        <td className={`${t.td} text-right`}>
                          {admin.isEnabled === false ? (
                            <button
                              onClick={() => setEnabled(admin, true)}
                              disabled={busyId === admin.id}
                              className="rounded-sm border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                            >
                              Enable
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirm(admin)}
                              disabled={busyId === admin.id}
                              className="rounded-sm border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                              Disable
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>

            {!loading && filteredAdmins.length === 0 && (
              <div className="py-12 text-center">
                <Icon name="users" className="mx-auto h-10 w-10 text-gray-300" />
                <p className="mt-2 text-sm font-medium text-gray-900">No administrators found</p>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm ? 'Try a different search.' : 'Create the first administrator to get started.'}
                </p>
              </div>
            )}
          </div>

          {!loading && filteredAdmins.length > 0 && (
            <p className="mt-3 text-sm text-gray-500">
              {filteredAdmins.length} of {admins.length} administrator{admins.length === 1 ? '' : 's'}
            </p>
          )}
        </>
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
