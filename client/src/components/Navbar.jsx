import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Bell, LogOut } from 'lucide-react';

const Navbar = ({ onToggleSidebar, unreadCount = 0 }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = (path) => {
    switch (path) {
      case '/dashboard': return 'Dashboard Overview';
      case '/events': return 'Department Events';
      case '/posts': return 'Social Media Posts';
      case '/templates': return 'Template Library';
      case '/calendar': return 'Content Calendar';
      case '/analytics': return 'Engagement Statistics';
      case '/notifications': return 'Notifications & Alerts';
      default: return 'Department Digital Marketing';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button className="mobile-menu-btn" onClick={onToggleSidebar} aria-label="Toggle Navigation">
          <Menu size={24} />
        </button>
        <h1 className="page-title">{getPageTitle(location.pathname)}</h1>
      </div>

      <div className="navbar-right">
        <button
          className="nav-icon-btn"
          onClick={() => navigate('/notifications')}
          title="View Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && <span className="notification-dot"></span>}
        </button>

        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
