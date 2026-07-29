import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { ThumbsUp, MessageSquare, Share2, Eye, Edit2, BarChart3, Search } from 'lucide-react';

const AnalyticsPage = ({ showToast }) => {
  const [publishedPosts, setPublishedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Editing Engagement State
  const [editingPost, setEditingPost] = useState(null);
  const [statsForm, setStatsForm] = useState({
    likes: 0,
    comments: 0,
    shares: 0,
    reach: 0,
  });

  const fetchPublishedPosts = async () => {
    try {
      const res = await api.get('/posts', { params: { status: 'Published', search } });
      setPublishedPosts(res.data);
    } catch (error) {
      console.error('Error fetching analytics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishedPosts();
  }, [search]);

  const handleOpenEditModal = (post) => {
    setEditingPost(post);
    setStatsForm({
      likes: post.engagement?.likes || 0,
      comments: post.engagement?.comments || 0,
      shares: post.engagement?.shares || 0,
      reach: post.engagement?.reach || 0,
    });
  };

  const handleSaveStats = async () => {
    try {
      await api.patch(`/posts/${editingPost._id}/engagement`, statsForm);
      showToast('Engagement statistics updated successfully!', 'success');
      setEditingPost(null);
      fetchPublishedPosts();
    } catch (error) {
      showToast('Failed to update stats', 'danger');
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
            placeholder="Search published posts by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          📊 Published Campaigns: {publishedPosts.length}
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Loading engagement metrics...</div>
      ) : publishedPosts.length === 0 ? (
        <div
          style={{
            padding: '3rem',
            textAlign: 'center',
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-muted)',
          }}
        >
          <BarChart3 size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No Published Social Media Posts Found</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '0.35rem' }}>
            Publish scheduled posts to start tracking campaign engagement metrics.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {publishedPosts.map((post) => (
            <div
              key={post._id}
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
                  <span className={`platform-tag ${post.platform}`}>{post.platform}</span>
                  <button
                    className="icon-btn"
                    onClick={() => handleOpenEditModal(post)}
                    title="Update Metrics"
                  >
                    <Edit2 size={16} />
                  </button>
                </div>

                <h3
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                    color: 'var(--text-main)',
                  }}
                >
                  {post.title}
                </h3>

                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    marginBottom: '1.25rem',
                  }}
                >
                  Published on {post.publishDate} at {post.publishTime}
                </p>

                {/* Engagement Cards Metric Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                    }}
                  >
                    <ThumbsUp size={18} color="var(--primary)" />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Likes
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        {post.engagement?.likes || 0}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                    }}
                  >
                    <MessageSquare size={18} color="#9333ea" />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Comments
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        {post.engagement?.comments || 0}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                    }}
                  >
                    <Share2 size={18} color="var(--warning)" />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Shares
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        {post.engagement?.shares || 0}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                    }}
                  >
                    <Eye size={18} color="var(--success)" />
                    <div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Reach
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        {post.engagement?.reach || 0}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Metrics Modal */}
      <Modal
        isOpen={!!editingPost}
        onClose={() => setEditingPost(null)}
        title="Update Engagement Statistics"
        maxWidth="460px"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setEditingPost(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSaveStats}>
              Update Stats
            </button>
          </>
        }
      >
        {editingPost && (
          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>{editingPost.title}</h4>

            <div className="form-row">
              <div className="form-group">
                <label>Likes</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={statsForm.likes}
                  onChange={(e) =>
                    setStatsForm({ ...statsForm, likes: parseInt(e.target.value) || 0 })
                  }
                />
              </div>

              <div className="form-group">
                <label>Comments</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={statsForm.comments}
                  onChange={(e) =>
                    setStatsForm({ ...statsForm, comments: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Shares</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={statsForm.shares}
                  onChange={(e) =>
                    setStatsForm({ ...statsForm, shares: parseInt(e.target.value) || 0 })
                  }
                />
              </div>

              <div className="form-group">
                <label>Total Reach</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={statsForm.reach}
                  onChange={(e) =>
                    setStatsForm({ ...statsForm, reach: parseInt(e.target.value) || 0 })
                  }
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AnalyticsPage;
