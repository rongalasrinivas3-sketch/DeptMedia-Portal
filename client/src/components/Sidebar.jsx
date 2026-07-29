import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CalendarDays,
  Share2,
  FileText,
  Calendar,
  BarChart3,
  Bell,
  Sparkles,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isCoordinator } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Event Management', path: '/events', icon: CalendarDays },
    { label: 'Social Posts', path: '/posts', icon: Share2 },
    { label: 'Template Library', path: '/templates', icon: FileText },
    { label: 'Content Calendar', path: '/calendar', icon: Calendar },
    { label: 'Engagement Stats', path: '/analytics', icon: BarChart3 },
    { label: 'Notifications', path: '/notifications', icon: Bell },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand-icon">
          <Sparkles size={20} />
        </div>
        <div>
          <div className="sidebar-title">DeptMedia</div>
          <div className="sidebar-subtitle">Digital Marketing System</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-badge">
          <div className="user-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="user-info">
            <div className="user-name" title={user?.name}>{user?.name}</div>
            <span
              className={`user-role-badge ${
                isCoordinator ? 'coordinator' : 'volunteer'
              }`}
            >
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
