/**
 * FilterBar Component
 * -------------------
 * Tab-style filter for switching between notification status views
 * and a severity filter dropdown.
 */

import React from 'react';
import { Log } from '../../../../../logging_middleware/index';
import type { NotificationStatus, NotificationSeverity } from '../hooks/useNotifications';

export type FilterStatus = 'all' | NotificationStatus;
export type FilterSeverity = 'all' | NotificationSeverity;

interface FilterBarProps {
  activeStatus: FilterStatus;
  activeSeverity: FilterSeverity;
  counts: Record<FilterStatus, number>;
  onStatusChange: (status: FilterStatus) => void;
  onSeverityChange: (severity: FilterSeverity) => void;
}

const STATUS_TABS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
  { value: 'archived', label: 'Archived' },
];

const SEVERITY_OPTIONS: { value: FilterSeverity; label: string }[] = [
  { value: 'all', label: 'All Severities' },
  { value: 'info', label: 'Info' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
];

const FilterBar: React.FC<FilterBarProps> = ({
  activeStatus,
  activeSeverity,
  counts,
  onStatusChange,
  onSeverityChange,
}) => {
  const handleStatus = (status: FilterStatus) => {
    Log('frontend', 'info', 'component', `FilterBar: status filter changed to "${status}"`);
    onStatusChange(status);
  };

  const handleSeverity = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as FilterSeverity;
    Log('frontend', 'info', 'component', `FilterBar: severity filter changed to "${val}"`);
    onSeverityChange(val);
  };

  return (
    <div className="filter-bar" role="toolbar" aria-label="Notification filters">
      {/* Status tabs */}
      <div className="filter-tabs" role="tablist" aria-label="Filter by status">
        {STATUS_TABS.map(tab => (
          <button
            key={tab.value}
            id={`filter-tab-${tab.value}`}
            role="tab"
            aria-selected={activeStatus === tab.value}
            className={`filter-tab ${activeStatus === tab.value ? 'active' : ''}`}
            onClick={() => handleStatus(tab.value)}
          >
            {tab.label}
            {counts[tab.value] > 0 && (
              <span className="tab-count">{counts[tab.value]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Severity select */}
      <div className="filter-select-wrap">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="filter-icon" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
        </svg>
        <select
          id="severity-filter-select"
          className="filter-select"
          value={activeSeverity}
          onChange={handleSeverity}
          aria-label="Filter by severity"
        >
          {SEVERITY_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default FilterBar;
