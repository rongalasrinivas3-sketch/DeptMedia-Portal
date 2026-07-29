import React from 'react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Calendar, Clock, MapPin } from 'lucide-react';

const ConflictModal = ({
  isOpen,
  onClose,
  conflictData,
  onOverride,
  onChangeTime,
}) => {
  const { isCoordinator } = useAuth();

  if (!isOpen || !conflictData) return null;

  const event = conflictData.conflictEvent;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="⚠ Schedule Conflict Detected"
      maxWidth="560px"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onChangeTime || onClose}>
            Change Time / Cancel
          </button>
          {isCoordinator ? (
            <button className="btn btn-warning" onClick={onOverride}>
              Override & Schedule Anyway
            </button>
          ) : (
            <div
              style={{
                fontSize: '0.78rem',
                color: 'var(--danger)',
                fontWeight: 600,
                alignSelf: 'center',
              }}
            >
              Only Coordinators can override conflicts
            </div>
          )}
        </>
      }
    >
      <div className="conflict-dialog">
        <div className="conflict-warning-box">
          <AlertTriangle size={24} className="conflict-icon" />
          <div className="conflict-text">
            <h4>Major Event Schedule Overlap</h4>
            <p>
              Another major department event is already scheduled for this publishing time.
              Publishing multiple major announcements simultaneously may reduce visibility.
              Choose another time or contact the coordinator.
            </p>
          </div>
        </div>

        {event && (
          <div className="conflicting-event-card">
            <h5
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                marginBottom: '0.5rem',
              }}
            >
              Conflicting Major Event Details
            </h5>
            <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              {event.title}
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.5rem',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Calendar size={14} />
                <span>Date: <strong>{event.date}</strong></span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Clock size={14} />
                <span>Time: <strong>{event.time}</strong></span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', gridColumn: 'span 2' }}>
                <MapPin size={14} />
                <span>Category: <strong>{event.category}</strong> {event.venue ? `(${event.venue})` : ''}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ConflictModal;
