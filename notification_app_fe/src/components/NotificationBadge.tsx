/**
 * NotificationBadge Component
 * ----------------------------
 * Displays the unread notification count in a badge.
 */

import React from 'react';
import { Log } from '../../../../../logging_middleware/index';

interface NotificationBadgeProps {
  count: number;
}

const NotificationBadge: React.FC<NotificationBadgeProps> = ({ count }) => {
  if (count === 0) return null;

  React.useEffect(() => {
    Log('frontend', 'debug', 'component', `NotificationBadge rendered with count: ${count}`);
  }, [count]);

  return (
    <span className="badge" aria-label={`${count} unread notifications`}>
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default NotificationBadge;
