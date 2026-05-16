/**
 * NotificationList Component
 * --------------------------
 * Renders the filtered list of notifications or empty/loading states.
 */

import React from 'react';
import { Log } from '../../../../../logging_middleware/index';
import NotificationCard from './NotificationCard';
import type { Notification } from '../hooks/useNotifications';

interface NotificationListProps {
  notifications: Notification[];
  loading: boolean;
  onRead: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onCreateClick: () => void;
}

const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  loading,
  onRead,
  onArchive,
  onDelete,
  onCreateClick,
}) => {
  React.useEffect(() => {
    if (!loading) {
      Log('frontend', 'debug', 'component', `NotificationList: rendered ${notifications.length} items`);
    }
  }, [notifications.length, loading]);

  if (loading) {
    return (
      <div className="list-state" aria-live="polite" aria-busy="true">
        <div className="skeleton-list" aria-label="Loading notifications">
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-line skeleton-short" />
              <div className="skeleton-line skeleton-long" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="list-state empty-state" aria-live="polite">
        <div className="empty-icon-wrap" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="empty-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </div>
        <h3 className="empty-title">No notifications here</h3>
        <p className="empty-subtitle">
          You're all caught up! Create a new notification to get started.
        </p>
        <button
          id="empty-state-create-btn"
          className="btn btn-primary"
          onClick={onCreateClick}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Create Notification
        </button>
      </div>
    );
  }

  return (
    <div
      className="notification-list"
      role="feed"
      aria-label={`${notifications.length} notification${notifications.length !== 1 ? 's' : ''}`}
      aria-live="polite"
    >
      {notifications.map(n => (
        <NotificationCard
          key={n.id}
          notification={n}
          onRead={onRead}
          onArchive={onArchive}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default NotificationList;
