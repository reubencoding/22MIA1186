import React, { useState, useMemo } from 'react';
import './index.css';
import { Log } from '../../../logging_middleware/index';
import { useNotifications } from './hooks/useNotifications';
import AppHeader from './components/AppHeader';
import FilterBar, { FilterStatus, FilterSeverity } from './components/FilterBar';
import NotificationList from './components/NotificationList';
import CreateNotificationForm from './components/CreateNotificationForm';

function App() {
  const {
    notifications,
    loading,
    unreadCount,
    addNotification,
    readNotification,
    removeNotification,
    archiveOne,
    readAll,
    refresh
  } = useNotifications();

  const [activeStatus, setActiveStatus] = useState<FilterStatus>('all');
  const [activeSeverity, setActiveSeverity] = useState<FilterSeverity>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  React.useEffect(() => {
    Log('frontend', 'info', 'page', 'App main page mounted');
  }, []);

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const statusMatch = activeStatus === 'all' || n.status === activeStatus;
      const severityMatch = activeSeverity === 'all' || n.severity === activeSeverity;
      return statusMatch && severityMatch;
    });
  }, [notifications, activeStatus, activeSeverity]);

  const counts = useMemo(() => {
    return {
      all: notifications.length,
      unread: notifications.filter(n => n.status === 'unread').length,
      read: notifications.filter(n => n.status === 'read').length,
      archived: notifications.filter(n => n.status === 'archived').length,
    };
  }, [notifications]);

  return (
    <div className="app-container">
      <AppHeader
        unreadCount={unreadCount}
        onReadAll={readAll}
        onRefresh={refresh}
      />
      
      <main className="main-content">
        <header className="page-header">
          <div className="page-title-group">
            <h2>Your Notifications</h2>
            <p className="text-secondary">Manage your alerts and system messages</p>
          </div>
          <button 
            className="btn btn-primary shadow-glow"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn-icon">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Create Notification
          </button>
        </header>

        <FilterBar
          activeStatus={activeStatus}
          activeSeverity={activeSeverity}
          counts={counts}
          onStatusChange={setActiveStatus}
          onSeverityChange={setActiveSeverity}
        />

        <NotificationList
          notifications={filteredNotifications}
          loading={loading}
          onRead={readNotification}
          onArchive={archiveOne}
          onDelete={removeNotification}
          onCreateClick={() => setIsCreateModalOpen(true)}
        />
      </main>

      <CreateNotificationForm
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={addNotification}
      />
    </div>
  );
}

export default App;
