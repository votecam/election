import React, { useState, useEffect } from 'react';
import apiService from '../../../../services/apiService';
import Icon from '../../../common/Icon';
import StatusBadge from '../../../common/StatusBadge';
import PriorityBadge from '../../../common/PriorityBadge';

const ManageReportModal = ({ isOpen, onClose, report, onReportUpdated }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusDescription, setStatusDescription] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);
  const [showStatusForm, setShowStatusForm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      setShowStatusForm(false);
      setSelectedStatus('');
      setStatusDescription('');
      setUpdateError(null);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  // If modal is not open, don't render anything
  if (!isOpen) return null;

  // Handle status update
  const handleStatusUpdate = async () => {
    if (!selectedStatus) return;
    
    try {
      setIsUpdating(true);
      setUpdateError(null);
      
      const incidentId = report.id || report._id;
      const description = statusDescription || `Status updated to ${selectedStatus}`;
      
      await apiService.incidents.updateStatus(incidentId, selectedStatus, description);
      
      // Notify parent component about the update
      if (typeof onReportUpdated === 'function') {
        onReportUpdated(incidentId, report.title, selectedStatus);
      }
      
      setShowStatusForm(false);
      setSelectedStatus('');
      setStatusDescription('');
      onClose();
    } catch (error) {
      console.error("Error updating incident:", error);
      setUpdateError(error.message || 'Failed to update incident');
    } finally {
      setIsUpdating(false);
    }
  };

  // Quick action handlers
  const handleQuickAction = (status, description) => {
    setSelectedStatus(status);
    setStatusDescription(description);
    setShowStatusForm(true);
  };

  const cancelForm = () => {
    setShowStatusForm(false);
    setSelectedStatus('');
    setStatusDescription('');
    setUpdateError(null);
  };

  const status = report?.status?.toLowerCase();
  const actions = [
    status === 'pending' && {
      status: 'investigating', label: 'Investigate', text: 'Escalate for a detailed investigation',
      note: 'Escalated to investigation after initial review', icon: <Icon name="search" className="h-4 w-4 text-blue-600" />,
    },
    status !== 'resolved' && {
      status: 'resolved', label: 'Resolve', text: 'Mark the incident as resolved',
      note: 'Incident resolved after review', icon: <img src="/images/check.png" alt="" className="h-4 w-4" />,
    },
    status !== 'dismissed' && {
      status: 'dismissed', label: 'Dismiss', text: 'Close the report as not valid',
      note: 'Incident dismissed after review', icon: <Icon name="close" className="h-4 w-4 text-red-600" />,
    },
  ].filter(Boolean);

  const field = 'w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15';

  return (
    <div className="relative z-[100]">
      <div
        className={`fixed inset-0 bg-gray-900/30 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        style={{ zIndex: 100 }}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Manage report"
        className={`fixed right-0 top-0 flex h-full w-full max-w-lg flex-col border-l border-gray-200 bg-white transition-transform duration-300 ease-in-out ${
          isVisible ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ zIndex: 101 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Manage report</p>
            <p className="text-sm text-gray-700">Update the status and add a timeline note</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-gray-200 text-gray-500 hover:bg-gray-50"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {!report ? (
            <div className="py-12 text-center">
              <Icon name="warning" className="mx-auto h-10 w-10 text-gray-300" />
              <p className="mt-2 text-sm font-medium text-gray-900">No report selected</p>
            </div>
          ) : (
            <>
              {/* Summary */}
              <section className="rounded-sm border border-gray-200 p-4">
                <h3 className="text-base font-semibold text-gray-900">{report.title}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <StatusBadge status={report.status} />
                  <PriorityBadge priority={report.priority} />
                </div>
                {report.description && <p className="mt-3 text-sm leading-relaxed text-gray-700">{report.description}</p>}
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-gray-200 pt-3 text-xs text-gray-500">
                  <span>Ref <span className="font-medium text-gray-800">#{report.referenceNumber || '–'}</span></span>
                  {report.location && (
                    <span className="inline-flex items-center gap-1">
                      <Icon name="map-pin" className="h-3.5 w-3.5" />
                      <span className="text-gray-800">{report.location}</span>
                    </span>
                  )}
                </div>
              </section>

              {/* Quick actions */}
              {!showStatusForm && (
                <section>
                  <h4 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Quick actions</h4>
                  {actions.length === 0 ? (
                    <p className="text-sm text-gray-500">This report is closed.</p>
                  ) : (
                    <div className="divide-y divide-gray-200 rounded-sm border border-gray-200">
                      {actions.map((a) => (
                        <button
                          key={a.status}
                          type="button"
                          onClick={() => handleQuickAction(a.status, a.note)}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-gray-200">{a.icon}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-gray-900">{a.label}</span>
                            <span className="block text-xs text-gray-500">{a.text}</span>
                          </span>
                          <Icon name="chevron-right" className="h-4 w-4 text-gray-400" />
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* Status form */}
              {showStatusForm && (
                <section className="space-y-4">
                  <div>
                    <label htmlFor="new-status" className="mb-1.5 block text-sm font-medium text-gray-700">New status</label>
                    <div className="relative">
                      <select
                        id="new-status"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className={`${field} h-10 cursor-pointer appearance-none pr-9`}
                      >
                        <option value="">Select status...</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                        <option value="dismissed">Dismissed</option>
                      </select>
                      <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="status-note" className="mb-1.5 block text-sm font-medium text-gray-700">Timeline note</label>
                    <textarea
                      id="status-note"
                      value={statusDescription}
                      onChange={(e) => setStatusDescription(e.target.value)}
                      placeholder="Add a note for the timeline..."
                      rows={4}
                      className={`${field} py-2`}
                    />
                    <p className="mt-1 text-xs text-gray-500">This note is added to the incident timeline.</p>
                  </div>
                  {updateError && (
                    <div className="flex items-center gap-2 rounded-sm border border-red-200 bg-white px-3 py-2 text-sm text-red-700">
                      <Icon name="x-circle" className="h-4 w-4 shrink-0" />
                      {updateError}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>

        {showStatusForm && (
          <div className="flex justify-end gap-2 border-t border-gray-200 px-5 py-3">
            <button
              type="button"
              onClick={cancelForm}
              disabled={isUpdating}
              className="inline-flex h-10 items-center rounded-lg border border-gray-300 bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={isUpdating || !selectedStatus}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating && <Icon name="spinner" className="h-4 w-4 animate-spin" />}
              {isUpdating ? 'Updating...' : 'Update status'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default ManageReportModal;
