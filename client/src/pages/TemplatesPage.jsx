import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import ConfirmationDialog from '../components/ConfirmationDialog';
import ImageEditorModal from '../components/ImageEditorModal';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  FileText,
  Copy,
  Edit2,
  Trash2,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';

const CATEGORIES = ['General Event', 'Placement Drive', 'Workshop', 'Seminar', 'Competition'];

const TemplatesPage = ({ showToast }) => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    templateName: '',
    caption: '',
    hashtags: '',
    poster: '',
    category: 'General Event',
  });

  const fetchTemplates = async () => {
    try {
      const res = await api.get('/templates', {
        params: { search, category: selectedCategory },
      });
      setTemplates(res.data);
    } catch (error) {
      console.error('Error fetching templates', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [search, selectedCategory]);

  const handleOpenCreateModal = () => {
    setEditingTemplate(null);
    setFormData({
      templateName: '',
      caption: '',
      hashtags: '#Department #Announcement',
      poster: '',
      category: 'General Event',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (tpl) => {
    setEditingTemplate(tpl);
    setFormData({
      templateName: tpl.templateName,
      caption: tpl.caption,
      hashtags: tpl.hashtags || '',
      poster: tpl.poster || '',
      category: tpl.category || 'General Event',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await api.put(`/templates/${editingTemplate._id}`, formData);
        showToast('Template updated successfully!', 'success');
      } else {
        await api.post('/templates', formData);
        showToast('New Template saved successfully!', 'success');
      }
      setIsModalOpen(false);
      fetchTemplates();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to save template', 'danger');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/templates/${deletingId}`);
      showToast('Template deleted successfully', 'success');
      setDeletingId(null);
      fetchTemplates();
    } catch (error) {
      showToast('Failed to delete template', 'danger');
    }
  };

  const handleReuseTemplate = (tpl) => {
    showToast(`Loaded template "${tpl.templateName}" into Post Creator!`, 'info');
    navigate('/posts', { state: { reuseTemplate: tpl } });
  };

  return (
    <div>
      {/* Header & Controls */}
      <div className="filter-bar">
        <div className="search-box">
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search templates by name, caption..."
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
            <option value="All">All Template Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Create Template
          </button>
        </div>
      </div>

      {/* Grid of Templates Cards */}
      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Loading templates...</div>
      ) : templates.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No reusable templates found.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {templates.map((tpl) => (
            <div
              key={tpl._id}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.75rem',
                  }}
                >
                  <span className="badge badge-scheduled">{tpl.category}</span>
                  <div className="action-buttons">
                    <button
                      className="icon-btn"
                      onClick={() => handleOpenEditModal(tpl)}
                      title="Edit Template"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="icon-btn delete"
                      onClick={() => setDeletingId(tpl._id)}
                      title="Delete Template"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                    color: 'var(--text-main)',
                  }}
                >
                  {tpl.templateName}
                </h3>

                <p
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                    whiteSpace: 'pre-line',
                    marginBottom: '1rem',
                    maxHeight: '120px',
                    overflowY: 'auto',
                    backgroundColor: '#f8fafc',
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {tpl.caption}
                </p>

                {tpl.hashtags && (
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--primary)',
                      marginBottom: '1rem',
                    }}
                  >
                    {tpl.hashtags}
                  </div>
                )}
              </div>

              <button
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                onClick={() => handleReuseTemplate(tpl)}
              >
                <Copy size={16} /> Reuse Template for New Post
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTemplate ? 'Edit Post Template' : 'Create Post Template'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingTemplate ? 'Save Changes' : 'Save Template'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Template Name *</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. Official Event Announcement Standard"
              value={formData.templateName}
              onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Category</label>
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
            <label>Template Caption & Placeholders *</label>
            <textarea
              required
              rows={4}
              className="form-control"
              placeholder="Write reusable caption text with placeholders like {{Event_Name}}, {{Date}}, {{Venue}}..."
              value={formData.caption}
              onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Default Hashtags</label>
            <input
              type="text"
              className="form-control"
              placeholder="#DeptNews #UniversityEvents"
              value={formData.hashtags}
              onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Poster Template Image (Optional)</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setIsEditorOpen(true)}
              >
                <Palette size={14} /> Open Built-in Poster Editor
              </button>
            </label>
            {formData.poster ? (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '0.5rem' }}>
                <img
                  src={formData.poster}
                  alt="Poster template"
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: 'var(--radius-md)',
                    objectFit: 'cover',
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setFormData({ ...formData, poster: '' })}
                >
                  Remove Poster
                </button>
              </div>
            ) : (
              <input
                type="text"
                className="form-control"
                placeholder="Poster Data URL / Image Link..."
                value={formData.poster}
                onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
              />
            )}
          </div>
        </form>
      </Modal>

      {/* Built-in Poster Image Canvas Editor */}
      <ImageEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        initialImage={formData.poster}
        onSave={(dataUrl) => {
          setFormData({ ...formData, poster: dataUrl });
          showToast('Template poster updated!', 'success');
        }}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Template"
        message="Are you sure you want to delete this template?"
      />
    </div>
  );
};

export default TemplatesPage;
