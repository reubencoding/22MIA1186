/**
 * NotificationCard Component
 * --------------------------
 * Renders a single notification with severity styling,
 * relative timestamps, and action buttons.
 */

import React, { useState } from 'react';
import { Log } from '../../../../../logging_middleware/index';
import type { Notification, NotificationSeverity, NotificationStatus } from '../hooks/useNotifications';

interface NotificationCardProps {
  notification: Notification;
  onRead: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function formatRelativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getSeverityLabel(severity: NotificationSeverity): string {
  const map: Record<NotificationSeverity, string> = {
    info: 'Info',
    warning: 'Warning',
    error: 'Error',
    success: 'Success',
  };
  return map[severity];
}

function getSeverityIcon(severity: NotificationSeverity): React.ReactNode {
  switch (severity) {
    case 'success':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="severity-icon">
          <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
        </svg>
      );
    case 'warning':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="severity-icon">
          <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
        </svg>
      );
    case 'error':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="severity-icon">
          <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
        </svg>
      );
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="severity-icon">
          <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
        </svg>
      );
  }
}

function getStatusLabel(status: NotificationStatus): string {
  const map: Record<NotificationStatus, string> = {
    unread: 'Unread',
    read: 'Read',
    archived: 'Archived',
  };
  return map[status];
}

// ──────────────────────────────────────────────
// Component
// ──────────────────────────────────────────────

const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onRead,
  onArchive,
  onDelete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { id, title, message, severity, status, createdAt } = notification;

  const handleToggle = () => {
    setIsExpanded(prev => !prev);
    if (status === 'unread') {
      Log('frontend', 'info', 'component', `NotificationCard: expanding unread card ${id}`);
      onRead(id);
    }
  };

  const handleArchive = (e: React.MouseEvent) => {
    e.stopPropagation();
    Log('frontend', 'info', 'component', `NotificationCard: archiving notification ${id}`);
    onArchive(id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    Log('frontend', 'info', 'component', `NotificationCard: deleting notification ${id}`);
    onDelete(id);
  };

  return (
    <article
      className={`notification-card severity-${severity} status-${status} ${isExpanded ? 'expanded' : ''}`}
      aria-label={`${getSeverityLabel(severity)} notification: ${title}`}
    >
      {/* Unread pulse dot */}
      {status === 'unread' && <span className="unread-dot" aria-hidden="true" />}

      <button
        id={`notification-toggle-${id}`}
        className="card-header"
        onClick={handleToggle}
        aria-expanded={isExpanded}
      >
        <span className={`severity-pill severity-pill--${severity}`}>
          {getSeverityIcon(severity)}
          {getSeverityLabel(severity)}
        </span>

        <span className="card-title">{title}</span>

        <span className="card-meta">
          <span className={`status-chip status-chip--${status}`}>{getStatusLabel(status)}</span>
          <time dateTime={createdAt} className="card-time">{formatRelativeTime(createdAt)}</time>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`chevron ${isExpanded ? 'rotated' : ''}`}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {isExpanded && (
        <div className="card-body" role="region" aria-label="Notification details">
          <p className="card-message">{message}</p>
          <footer className="card-footer">
            {status !== 'archived' && (
              <button
                id={`archive-btn-${id}`}
                className="btn btn-sm btn-outline"
                onClick={handleArchive}
                aria-label={`Archive notification: ${title}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8 4m0 0l-8-4m8 4v10M4 7l8-4 8 4" />
                </svg>
                Archive
              </button>
            )}
            <button
              id={`delete-btn-${id}`}
              className="btn btn-sm btn-danger"
              onClick={handleDelete}
              aria-label={`Delete notification: ${title}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </button>
          </footer>
        </div>
      )}
    </article>
  );
};

export default NotificationCard;
