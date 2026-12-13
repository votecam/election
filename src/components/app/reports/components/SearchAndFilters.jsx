import React from 'react';
import Icon from '../../../common/Icon';

const FILTERS = (statusFilter, setStatusFilter, typeFilter, setTypeFilter, priorityFilter, setPriorityFilter) => [
  {
    label: 'Status',
    value: statusFilter,
    onChange: setStatusFilter,
    options: [
      { value: 'all', label: 'All Status' },
      { value: 'pending', label: 'Pending' },
      { value: 'investigating', label: 'Investigating' },
      { value: 'resolved', label: 'Resolved' },
      { value: 'dismissed', label: 'Dismissed' }
    ]
  },
  {
    label: 'Type',
    value: typeFilter,
    onChange: setTypeFilter,
    options: [
      { value: 'all', label: 'All Types' },
      { value: 'bribery_corruption', label: 'Bribery/Corruption' },
      { value: 'ballot_stuffing', label: 'Ballot Stuffing' },
      { value: 'voter_intimidation', label: 'Voter Intimidation' },
      { value: 'violence_threats', label: 'Violence/Threats' },
      { value: 'polling_station_closure', label: 'Polling Station Closure' },
      { value: 'accessibility_issues', label: 'Accessibility Issues' },
      { value: 'equipment_malfunction', label: 'Equipment Malfunction' }
    ]
  },
  {
    label: 'Priority',
    value: priorityFilter,
    onChange: setPriorityFilter,
    options: [
      { value: 'all', label: 'All Priority' },
      { value: 'critical', label: 'Critical' },
      { value: 'high', label: 'High' },
      { value: 'medium', label: 'Medium' },
      { value: 'low', label: 'Low' }
    ]
  }
];

// Toolbar row: filters on the left, optional actions (e.g. Export) on the right.
const SearchAndFilters = ({
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  priorityFilter,
  setPriorityFilter,
  actions
}) => {
  const filters = FILTERS(statusFilter, setStatusFilter, typeFilter, setTypeFilter, priorityFilter, setPriorityFilter);

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {filters.map((filter) => (
          <div key={filter.label} className="relative">
            <select
              aria-label={filter.label}
              value={filter.value}
              onChange={(e) => filter.onChange(e.target.value)}
              className="appearance-none rounded-sm border border-gray-300 bg-white py-2 pl-3 pr-10 text-sm text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            >
              {filter.options.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <Icon
              name="chevron-down"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
            />
          </div>
        ))}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
};

export default SearchAndFilters;
