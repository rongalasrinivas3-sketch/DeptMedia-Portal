import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ConflictModal from '../components/ConflictModal';
import ImageEditorModal from '../components/ImageEditorModal';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Share2,
  Calendar,
  Clock,
  Palette,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';

const PLATFORMS = ['Instagram', 'Facebook', 'LinkedIn', 'X'];
const STATUSES = ['Draft', 'Scheduled', 'Published'];

const PostsPage = ({ showToast }) => {
  const { isCoordinator } = useAuth();
  const location = useLocation();
  const [posts, setPosts] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Conflict Modal State
  const [conflictData, setConflictData] = useState(null);
  const [isConflictOpen, setIsConflictOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    caption: '',
    hashtags: '',
    posterImage: '',
    platform: 'Instagram',
    publishDate: new Date().toISOString().split('T')[0],
    publishTime: '10:00',
    status: 'Draft',
    eventId: '',
    overrideConflict: false,
  });

  const fetchData = async () => {
    try {
      const [postsRes, eventsRes] = await Promise.all([
        api.get('/posts', {
          params: { search, platform: selectedPlatform, status: selectedStatus },
        }),
        api.get('/events'),
      ]);
      setPosts(postsRes.data);
      setEventsList(eventsRes.data);
    } catch (error) {
      console.error('Error fetching post data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, selectedPlatform, selectedStatus]);

  useEffect(() => {
    if (location.state?.reuseTemplate) {
      const tpl = location.state.reuseTemplate;
      setEditingPost(null);
      setFormData({
        title: `Campaign: ${tpl.templateName}`,
        caption: tpl.caption || '',
        hashtags: tpl.hashtags || '',
        posterImage: tpl.poster || '',
        platform: 'Instagram',
        publishDate: new Date().toISOString().split('T')[0],
        publishTime: '10:00',
        status: 'Draft',
        eventId: '',
        overrideConflict: false,
      });
      setIsModalOpen(true);
    }
  }, [location.state]);

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setFormData({
      title: '',
      caption: '',
      hashtags: '#DepartmentNews #University2026',
      posterImage: '',
      platform: 'Instagram',
      publishDate: new Date().toISOString().split('T')[0],
      publishTime: '10:00',
      status: 'Draft',
      eventId: '',
      overrideConflict: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (post) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      caption: post.caption,
      hashtags: post.hashtags || '',
      posterImage: post.posterImage || '',
      platform: post.platform,
      publishDate: post.publishDate,
      publishTime: post.publishTime,
      status: post.status,
      eventId: post.eventId?._id || post.eventId || '',
      overrideConflict: post.overrideConflict || false,
    });
    setIsModalOpen(true);
  };

  const submitPostData = async (payload) => {
    try {
      if (editingPost) {
        await api.put(`/posts/${editingPost._id}`, payload);
        showToast('Post updated successfully!', 'success');
      } else {
        await api.post('/posts', payload);
        showToast(
          payload.status === 'Draft' ? 'Post saved as Draft!' : 'Post scheduled successfully!',
          'success'
        );
      }
      setIsModalOpen(false);
      setIsConflictOpen(false);
      fetchData();
    } catch (error) {
      if (error.response && error.response.status === 409) {
        // Schedule Conflict Triggered
        setConflictData(error.response.data);
        setIsConflictOpen(true);
      } else {
        showToast(error.response?.data?.message || 'Failed to save post', 'danger');
      }
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    submitPostData(formData);
  };

  const handleOverrideSubmit = () => {
    const updatedPayload = { ...formData, overrideConflict: true };
    submitPostData(updatedPayload);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/posts/${deletingId}`);
      showToast('Post deleted successfully', 'success');
      setDeletingId(null);
      fetchData();
    } catch (error) {
      showToast('Failed to delete post', 'danger');
    }
  };

  return (
    <div>
      {/* Filters & Actions */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search posts by title, caption, hashtags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select
            className="filter-select"
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
          >
            <option value="All">All Platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Create Post
          </button>
        </div>
      </div>

      {/* Posts Table */}
      <div className="table-container">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading posts...</div>
        ) : posts.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No social media posts found matching criteria.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Poster</th>
                <th>Post Title & Caption</th>
                <th>Platform</th>
                <th>Publish Schedule</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td>
                    {post.posterImage ? (
                      <img
                        src={post.posterImage}
                        alt="Poster"
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover',
                          border: '1px solid var(--border-color)',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <ImageIcon size={20} />
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      {post.title}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        maxWidth: '340px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: '2px',
                      }}
                    >
                      {post.caption}
                    </div>
                    {post.hashtags && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '2px' }}>
                        {post.hashtags}
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`platform-tag ${post.platform}`}>{post.platform}</span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.88rem' }}>
                      📅 {post.publishDate}
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        ⏰ {post.publishTime}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge badge-${
                        post.status === 'Published'
                          ? 'published'
                          : post.status === 'Scheduled'
                          ? 'scheduled'
                          : 'draft'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="icon-btn"
                        onClick={() => handleOpenEditModal(post)}
                        title="Edit Post"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="icon-btn delete"
                        onClick={() => setDeletingId(post._id)}
                        title="Delete Post"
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

      {/* Post Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPost ? 'Edit Social Media Post' : 'Create Social Media Post'}
        maxWidth="680px"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                const payload = { ...formData, status: 'Draft' };
                submitPostData(payload);
              }}
            >
              Save Draft
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingPost ? 'Update Post' : 'Schedule / Publish Post'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Post Campaign Title *</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. AI Workshop Registration Announcement"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Caption Text *</label>
            <textarea
              required
              rows={4}
              className="form-control"
              placeholder="Write promotion caption..."
              value={formData.caption}
              onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Hashtags</label>
            <input
              type="text"
              className="form-control"
              placeholder="#AI #UniversityEvents #CampusPlacement"
              value={formData.hashtags}
              onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
            />
          </div>

          {/* Poster Image Section with Built-in Canvas Editor Launch Button */}
          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Poster Image</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setIsEditorOpen(true)}
              >
                <Palette size={14} /> Open Built-in Poster Editor
              </button>
            </label>

            {formData.posterImage ? (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '0.5rem' }}>
                <img
                  src={formData.posterImage}
                  alt="Poster preview"
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: 'var(--radius-md)',
                    objectFit: 'cover',
                    border: '1px solid var(--border-color)',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setFormData({ ...formData, posterImage: '' })}
                >
                  Remove Poster
                </button>
              </div>
            ) : (
              <input
                type="text"
                className="form-control"
                placeholder="Image URL or generate using Built-in Poster Editor..."
                value={formData.posterImage}
                onChange={(e) => setFormData({ ...formData, posterImage: e.target.value })}
              />
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Target Social Platform *</label>
              <select
                className="form-control"
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Associated Department Event (Optional)</label>
              <select
                className="form-control"
                value={formData.eventId}
                onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
              >
                <option value="">-- None --</option>
                {eventsList.map((evt) => (
                  <option key={evt._id} value={evt._id}>
                    {evt.title} ({evt.category})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Publish Date *</label>
              <input
                type="date"
                required
                className="form-control"
                value={formData.publishDate}
                onChange={(e) => setFormData({ ...formData, publishDate: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Publish Time *</label>
              <input
                type="time"
                required
                className="form-control"
                value={formData.publishTime}
                onChange={(e) => setFormData({ ...formData, publishTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Post Status *</label>
            <select
              className="form-control"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Draft">Draft</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Published">Published</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Built-in Poster Image Canvas Editor */}
      <ImageEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialImage={formData.posterImage}
        onSave={(dataUrl) => {
          setFormData({ ...formData, posterImage: dataUrl });
          showToast('Poster image updated from editor!', 'success');
        }}
      />

      {/* Conflict Warning Modal */}
      <ConflictModal
        isOpen={isConflictOpen}
        onClose={() => setIsConflictOpen(false)}
        conflictData={conflictData}
        onOverride={handleOverrideSubmit}
        onChangeTime={() => setIsConflictOpen(false)}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this social media post?"
      />
    </div>
  );
};

export default PostsPage;
