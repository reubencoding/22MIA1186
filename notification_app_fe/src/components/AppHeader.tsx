/**
 * AppHeader Component
 * -------------------
 * Top navigation bar with app title, unread badge, and global actions.
 */

import React from 'react';
import { Log } from '../../../../../logging_middleware/index';
import NotificationBadge from './NotificationBadge';

interface AppHeaderProps {
  unreadCount: number;
  onReadAll: () => void;
  onRefresh: () => void;
}

const AppHeader: React.FC<AppHeaderProps> = ({ unreadCount, onReadAll, onRefresh }) => {
  const handleReadAll = () => {
    Log('frontend', 'info', 'component', 'AppHeader: "Mark all read" triggered by user');
    onReadAll();
  };

  const handleRefresh = () => {
    Log('frontend', 'info', 'component', 'AppHeader: Refresh triggered by user');
    onRefresh();
  };

  return (
    <header className="app-header" role="banner">
      <div className="header-left">
        {/* Bell icon */}
        <div className="header-icon-wrap" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="bell-icon">
            <path d="M12 2a7 7 0 0 0-7 7v3.17L3.37 14.37A1 1 0 0 0 4 16h16a1 1 0 0 0 .63-1.63L19 12.17V9a7 7 0 0 0-7-7Zm0 20a2 2 0 0 1-2-2h4a2 2 0 0 1-2 2Z" />
          </svg>
          <NotificationBadge count={unreadCount} />
        </div>
        <div className="header-title-group">
          <h1 className="header-title">Notification Centre</h1>
          <p className="header-subtitle">
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`
              : 'All caught up!'}
          </p>
        </div>
      </div>

      <nav className="header-actions" aria-label="Notification actions">
        {unreadCount > 0 && (
          <button
            id="mark-all-read-btn"
            className="btn btn-ghost"
            onClick={handleReadAll}
            aria-label="Mark all notifications as read"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Mark all read
          </button>
        )}
        <button
          id="refresh-btn"
          className="btn btn-ghost"
          onClick={handleRefresh}
          aria-label="Refresh notifications"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </nav>
    </header>
  );
};

export default AppHeader;
