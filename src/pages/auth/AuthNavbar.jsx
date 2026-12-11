import { useState } from 'react';
import { Icon, PoshakLogo } from '../../components/Icons';
import { useStore } from '../../context/useStore';

export function AuthNavbar({ currentRoute, onNavigate }) {
  const { customerSession, adminSession } = useStore();
  const [query, setQuery] = useState('');

  return (
    <header className="auth-navbar">
      <div className="auth-nav-left">
        <div
          className="brand-lockup"
          onClick={() => onNavigate('login')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('login')}
        >
          <PoshakLogo size={30} />
          <span className="brand-wordmark">Poshak</span>
        </div>

        <nav className="auth-nav-links" aria-label="Main navigation">
          <button
            type="button"
            className={`auth-nav-link ${currentRoute === 'login' ? 'active' : ''}`}
            onClick={() => onNavigate('login')}
          >
            Home
          </button>
          <button
            type="button"
            className={`auth-nav-link ${currentRoute === 'register' ? 'active' : ''}`}
            onClick={() => onNavigate('register')}
          >
            Categories
          </button>
        </nav>
      </div>

      <div className="auth-search">
        <span className="auth-search-icon">
          <Icon name="search" size={16} />
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for clothes, brands, etc..."
          aria-label="Search for clothes, brands"
        />
      </div>

      <div className="auth-nav-right">
        <button
          type="button"
          className={`btn btn-sm ${
            currentRoute === 'admin-login' ? 'btn-primary' : 'btn-soft'
          }`}
          onClick={() => onNavigate(adminSession ? 'admin' : 'admin-login')}
        >
          <Icon name="shield" size={15} />
          {adminSession ? 'Admin Panel' : 'Admin Login'}
        </button>

        <button
          type="button"
          className="icon-btn"
          title="Notifications"
          onClick={() => onNavigate(adminSession ? 'admin' : 'login')}
        >
          <Icon name="bell" size={19} />
        </button>

        <button
          type="button"
          className="icon-btn"
          title={customerSession ? customerSession.name : 'Account'}
          onClick={() => onNavigate(customerSession ? 'account' : 'login')}
        >
          <Icon name="user" size={19} />
        </button>
      </div>
    </header>
  );
}
