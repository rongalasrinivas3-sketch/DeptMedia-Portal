import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Share2,
  Clock,
  CheckCircle2,
  FileEdit,
  Plus,
  ArrowUpRight,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

const DashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalPosts: 0,
    scheduledPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
  });
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [eventsRes, postsRes] = await Promise.all([
          api.get('/events'),
          api.get('/posts'),
        ]);

        const events = eventsRes.data;
        const posts = postsRes.data;

        setStats({
          totalEvents: events.length,
          totalPosts: posts.length,
          scheduledPosts: posts.filter((p) => p.status === 'Scheduled').length,
          publishedPosts: posts.filter((p) => p.status === 'Published').length,
          draftPosts: posts.filter((p) => p.status === 'Draft').length,
        });

        // Filter upcoming events
        const todayStr = new Date().toISOString().split('T')[0];
        const upcoming = events
          .filter((e) => e.date >= todayStr)
          .slice(0, 5);
        setUpcomingEvents(upcoming);

        setRecentPosts(posts.slice(0, 5));
      } catch (error) {
        console.error('Failed to load dashboard statistics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div>
      {/* Action Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Overview Statistics</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Real-time metric summary for department promotions and announcements.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/events')}>
            <Plus size={18} /> New Event
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/posts')}>
            <Share2 size={18} /> Schedule Post
          </button>
        </div>
      </div>

      {/* KPI Grid Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-info">
            <h3>Total Events</h3>
            <div className="kpi-value">{stats.totalEvents}</div>
          </div>
          <div className="kpi-icon blue">
            <CalendarDays size={26} />
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-info">
            <h3>Total Posts</h3>
            <div className="kpi-value">{stats.totalPosts}</div>
          </div>
          <div className="kpi-icon purple">
            <Share2 size={26} />
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-info">
            <h3>Scheduled Posts</h3>
            <div className="kpi-value">{stats.scheduledPosts}</div>
          </div>
          <div className="kpi-icon amber">
            <Clock size={26} />
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-info">
            <h3>Published Posts</h3>
            <div className="kpi-value">{stats.publishedPosts}</div>
          </div>
          <div className="kpi-icon green">
            <CheckCircle2 size={26} />
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-info">
            <h3>Draft Posts</h3>
            <div className="kpi-value">{stats.draftPosts}</div>
          </div>
          <div className="kpi-icon gray">
            <FileEdit size={26} />
          </div>
        </div>
      </div>

      {/* Grid: Upcoming Events & Recent Activity */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.5rem',
        }}
      >
        {/* Upcoming Events Box */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Upcoming Department Events</h3>
            <button
              className="icon-btn"
              onClick={() => navigate('/events')}
              title="View All Events"
            >
              <ArrowUpRight size={20} />
            </button>
          </div>

          {upcomingEvents.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No upcoming events scheduled.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {upcomingEvents.map((evt) => (
                <div
                  key={evt._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>
                      {evt.title}
                    </h4>
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.75rem',
                        fontSize: '0.78rem',
                        color: 'var(--text-muted)',
                        marginTop: '0.25rem',
                      }}
                    >
                      <span>📅 {evt.date}</span>
                      <span>⏰ {evt.time}</span>
                      <span>📍 {evt.venue}</span>
                    </div>
                  </div>
                  <span className="badge badge-scheduled">{evt.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity / Social Media Campaign Feed */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            padding: '1.5rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Social Promotions</h3>
            <button
              className="icon-btn"
              onClick={() => navigate('/posts')}
              title="View All Posts"
            >
              <ArrowUpRight size={20} />
            </button>
          </div>

          {recentPosts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No recent social media posts found.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {recentPosts.map((post) => (
                <div
                  key={post._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem',
                    backgroundColor: '#f8fafc',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0, paddingRight: '1rem' }}>
                    <h4
                      style={{
                        fontSize: '0.92rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {post.title}
                    </h4>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        marginTop: '0.25rem',
                      }}
                    >
                      <span className={`platform-tag ${post.platform}`}>{post.platform}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {post.publishDate} at {post.publishTime}
                      </span>
                    </div>
                  </div>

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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
