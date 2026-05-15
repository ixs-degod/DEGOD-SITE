import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useStore';
import './AdminNotificationToast.css'; // We can reuse the same CSS

export default function CustomerNotificationToast() {
  const { currentUser, customerNotifications, markCustomerNotifSeen } = useAppStore();
  const [visible, setVisible] = useState([]);

  useEffect(() => {
    if (!currentUser) return;
    const notifs = customerNotifications[currentUser.username] || [];
    const unseen = notifs.filter((n) => !n.seen).slice(0, 3);
    
    if (unseen.length > 0) {
      setVisible(unseen);
      const timer = setTimeout(() => {
        markCustomerNotifSeen(currentUser.username);
        setVisible([]);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [customerNotifications, currentUser]);

  if (!currentUser || visible.length === 0) return null;

  return (
    <div className="toast-container" style={{ top: '5rem', bottom: 'auto' }}>
      {visible.map((n) => (
        <div key={n.id} className="toast-item" style={{ borderLeftColor: '#32cd32' }}>
          <span className="toast-icon">🎁</span>
          <span className="toast-msg">{n.message}</span>
        </div>
      ))}
    </div>
  );
}
