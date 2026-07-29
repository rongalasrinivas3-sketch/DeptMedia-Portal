import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Bell, CheckCircle2, AlertTriangle, Info, Trash2 } from 'lucide-react';

const NotificationsPage = ({ showToast, onRefreshCount }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
      if (onRefreshCount) onRefreshCount();
    } catch (error) {
      console.error('Error fetching notifications', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark read', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.delete('/notifications');
      showToast('All notifications cleared', 'info');
      fetchNotifications();
    } catch (error) {
      showToast('Failed to clear notifications', 'danger');
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Notification Feed</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            System logs for new events, post schedules, and schedule conflict alerts.
          </p>
        </div>

        {notifications.length > 0 && (
          <button className="btn btn-secondary" onClick={handleClearAll}>
            <Trash2 size={16} /> Clear All
          </button>
        )}
      </div>

      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Bell size={36} style={{ marginBottom: '0.75rem', opacity: 0.5 }} />
            <p>No notifications yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {notifications.map((notif) => {
              const Icon =
                notif.type === 'warning'
                  ? AlertTriangle
                  : notif.type === 'success'
                  ? CheckCircle2
                  : Info;

              return (
                <div
                  key={notif._id}
                  onClick={() => !notif.read && handleMarkAsRead(notif._id)}
                  style={{
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    backgroundColor: notif.read ? '#ffffff' : '#f8fafc',
                    cursor: notif.read ? 'default' : 'pointer',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      padding: '0.5rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor:
                        notif.type === 'warning'
                          ? 'var(--warning-bg)'
                          : notif.type === 'success'
                          ? 'var(--success-bg)'
                          : 'var(--info-bg)',
                      color:
                        notif.type === 'warning'
                          ? 'var(--warning)'
                          : notif.type === 'success'
                          ? 'var(--success)'
                          : 'var(--info)',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <h4
                        style={{
                          fontSize: '0.98rem',
                          fontWeight: notif.read ? 600 : 800,
                          color: 'var(--text-main)',
                        }}
                      >
                        {notif.title}
                      </h4>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                      {notif.message}
                    </p>
                  </div>

                  {!notif.read && (
                    <span
                      style={{
                        width: '9px',
                        height: '9px',
                        borderRadius: '9999px',
                        backgroundColor: 'var(--primary)',
                        flexShrink: 0,
                        marginTop: '6px',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
