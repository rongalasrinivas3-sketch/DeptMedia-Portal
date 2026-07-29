import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import { ChevronLeft, ChevronRight, Calendar, Clock, Share2, MapPin } from 'lucide-react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [selectedDayItems, setSelectedDayItems] = useState(null);

  useEffect(() => {
    const fetchCalendarData = async () => {
      try {
        const [eventsRes, postsRes] = await Promise.all([
          api.get('/events'),
          api.get('/posts'),
        ]);
        setEvents(eventsRes.data);
        setPosts(postsRes.data);
      } catch (error) {
        console.error('Error fetching calendar data', error);
      }
    };
    fetchCalendarData();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Calculate calendar grid days
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const formatDayString = (dayNum) => {
    const m = (month + 1).toString().padStart(2, '0');
    const d = dayNum.toString().padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const handleCellClick = (dayNum) => {
    const dayStr = formatDayString(dayNum);
    const dayEvents = events.filter((e) => e.date === dayStr);
    const dayPosts = posts.filter((p) => p.publishDate === dayStr);

    setSelectedDayItems({
      dateStr: dayStr,
      events: dayEvents,
      posts: dayPosts,
    });
  };

  // Build calendar grid cells
  const gridCells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    gridCells.push(<div key={`empty-${i}`} className="calendar-cell" style={{ opacity: 0.3 }} />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = formatDayString(day);
    const isToday = dayStr === todayStr;

    const dayEvents = events.filter((e) => e.date === dayStr);
    const dayPosts = posts.filter((p) => p.publishDate === dayStr);

    gridCells.push(
      <div
        key={`day-${day}`}
        className={`calendar-cell ${isToday ? 'today' : ''}`}
        onClick={() => handleCellClick(day)}
      >
        <div className="date-number">{day}</div>

        {dayEvents.map((evt) => (
          <div key={evt._id} className="cal-item event-item" title={evt.title}>
            📍 {evt.title}
          </div>
        ))}

        {dayPosts.map((post) => (
          <div key={post._id} className="cal-item post-item" title={post.title}>
            📱 [{post.platform}] {post.title}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Calendar Header */}
      <div className="calendar-header">
        <button className="btn btn-secondary" onClick={handlePrevMonth}>
          <ChevronLeft size={18} /> Prev Month
        </button>
        <div className="month-display">
          {MONTH_NAMES[month]} {year}
        </div>
        <button className="btn btn-secondary" onClick={handleNextMonth}>
          Next Month <ChevronRight size={18} />
        </button>
      </div>

      {/* Calendar Day Grid */}
      <div className="calendar-grid">
        <div className="day-name">Sun</div>
        <div className="day-name">Mon</div>
        <div className="day-name">Tue</div>
        <div className="day-name">Wed</div>
        <div className="day-name">Thu</div>
        <div className="day-name">Fri</div>
        <div className="day-name">Sat</div>

        {gridCells}
      </div>

      {/* Selected Day Items Modal */}
      <Modal
        isOpen={!!selectedDayItems}
        onClose={() => setSelectedDayItems(null)}
        title={`Schedule Details for ${selectedDayItems?.dateStr}`}
        maxWidth="540px"
        footer={
          <button className="btn btn-secondary" onClick={() => setSelectedDayItems(null)}>
            Close
          </button>
        }
      >
        {selectedDayItems && (
          <div>
            <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem', color: 'var(--primary)' }}>
              📅 Scheduled Events ({selectedDayItems.events.length})
            </h4>
            {selectedDayItems.events.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                No events scheduled for this date.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
                {selectedDayItems.events.map((evt) => (
                  <div
                    key={evt._id}
                    style={{
                      padding: '0.75rem',
                      backgroundColor: '#eff6ff',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '4px solid var(--primary)',
                    }}
                  >
                    <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{evt.title}</h5>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      ⏰ {evt.time} | 📍 {evt.venue} | Category: {evt.category}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h4 style={{ marginBottom: '0.75rem', fontSize: '1rem', color: 'var(--warning)' }}>
              📱 Social Media Posts ({selectedDayItems.posts.length})
            </h4>
            {selectedDayItems.posts.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                No social media posts scheduled for this date.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {selectedDayItems.posts.map((post) => (
                  <div
                    key={post._id}
                    style={{
                      padding: '0.75rem',
                      backgroundColor: '#fffbeb',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: '4px solid var(--warning)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h5 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{post.title}</h5>
                      <span className={`platform-tag ${post.platform}`}>{post.platform}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      ⏰ Time: {post.publishTime} | Status: <strong>{post.status}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CalendarPage;
