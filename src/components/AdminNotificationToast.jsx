import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useStore';
import './AdminNotificationToast.css';

export default function AdminNotificationToast() {
  const { adminLoggedIn, notifications, markNotifSeen } = useAppStore();
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    if (!adminLoggedIn) return;
    const unseen = notifications.filter((n) => !n.seen).slice(0, 3);
    if (unseen.length > 0) {
      setVisible(unseen);
      const timer = setTimeout(() => {
        markNotifSeen();
        setVisible([]);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notifications, adminLoggedIn]);

  if (!adminLoggedIn || visible.length === 0) return null;

  const iconMap = { commission: '📝', order: '🛒', chat: '💬' };

  return (
    <div className="toast-container">
      {visible.map((n) => (
        <div key={n.id} className="toast-item">
          <span className="toast-icon">{iconMap[n.type] || '🔔'}</span>
          <span className="toast-msg">{n.message}</span>
        </div>
      ))}
    </div>
  );
}
