import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle2,
} from 'lucide-react';

const CATEGORIES = [
  'Workshop',
  'Seminar',
  'Placement Drive',
  'Technical Event',
  'Competition',
  'Guest Lecture',
  'Club Activity',
];

const EventsPage = ({ showToast }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  // Delete State
  const [deletingId, setDeletingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Workshop',
    venue: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    organizer: 'Department of Computer Science',
  });

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events', {
        params: { search, category: selectedCategory },
      });
      setEvents(res.data);
    } catch (error) {
      console.error('Error fetching events', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [search, selectedCategory]);

  const handleOpenCreateModal = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      category: 'Workshop',
      venue: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      organizer: 'Department of Computer Science',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (evt) => {
    setEditingEvent(evt);
    setFormData({
      title: evt.title,
      description: evt.description,
      category: evt.category,
      venue: evt.venue,
      date: evt.date,
      time: evt.time,
      organizer: evt.organizer,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await api.put(`/events/${editingEvent._id}`, formData);
        showToast('Event updated successfully!', 'success');
      } else {
        await api.post('/events', formData);
        showToast('New Event created successfully!', 'success');
      }
      setIsModalOpen(false);
      fetchEvents();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to save event', 'danger');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/events/${deletingId}`);
      showToast('Event deleted successfully', 'success');
      setDeletingId(null);
      fetchEvents();
    } catch (error) {
      showToast('Failed to delete event', 'danger');
    }
  };

  return (
    <div>
      {/* Header & Controls */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search events by title, venue, organizer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} color="var(--text-muted)" />
          <select
            className="filter-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Create Event
          </button>
        </div>
      </div>

      {/* Events Data Table */}
      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading events...</div>
        ) : events.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No department events found matching your criteria.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Event Name & Details</th>
                <th>Category</th>
                <th>Venue</th>
                <th>Date & Time</th>
                <th>Organizer</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((evt) => (
                <tr key={evt._id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {evt.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        marginTop: '2px',
                        maxWidth: '300px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {evt.description}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-scheduled">{evt.category}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={14} color="var(--text-muted)" />
                      <span>{evt.venue}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.88rem' }}>
                      <strong>{evt.date}</strong> at {evt.time}
                    </div>
                  </td>
                  <td>{evt.organizer}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="icon-btn"
                        onClick={() => handleOpenEditModal(evt)}
                        title="Edit Event"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="icon-btn delete"
                        onClick={() => setDeletingId(evt._id)}
                        title="Delete Event"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEvent ? 'Edit Department Event' : 'Create New Department Event'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingEvent ? 'Save Changes' : 'Create Event'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Name *</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. AI & Machine Learning Workshop 2026"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              required
              rows={3}
              className="form-control"
              placeholder="Provide event details, prerequisites, or objectives..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select
                className="form-control"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Venue *</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="e.g. Main Auditorium, Block C"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Event Date *</label>
              <input
                type="date"
                required
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Start Time *</label>
              <input
                type="time"
                required
                className="form-control"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Organizer *</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. Department of Computer Science"
              value={formData.organizer}
              onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event? This action cannot be undone."
      />
    </div>
  );
};

export default EventsPage;
