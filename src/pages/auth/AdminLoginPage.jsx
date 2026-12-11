import { useState } from 'react';
import { Icon, PoshakLogo } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { AuthNavbar } from './AuthNavbar';

export function AdminLoginPage({ onNavigate }) {
  const { loginAdmin } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your admin email and password.');
      return;
    }
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onNavigate('admin');
  };

  return (
    <div className="auth-page">
      <AuthNavbar currentRoute="admin-login" onNavigate={onNavigate} />

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <div className="brand-lockup" style={{ cursor: 'default' }}>
                <PoshakLogo size={34} />
                <div style={{ textAlign: 'left' }}>
                  <span className="brand-wordmark">Poshak</span>
                  <span className="brand-sublabel">Admin Panel</span>
                </div>
              </div>
            </div>
            <span className="auth-card-badge">
              <Icon name="shield" size={14} />
              Authorized Personnel Only
            </span>
            <h1 className="auth-card-title">Admin Sign In</h1>
            <p className="auth-card-subtitle">
              Sign in with your private administrator credentials
            </p>
          </div>

          {error && (
            <div className="alert-banner alert-error">
              <Icon name="alert" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-email">
                Admin Email
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  className="form-input has-left-icon"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="admin-password">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input has-left-icon has-right-icon"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  <Icon name={showPass ? 'eye-off' : 'eye'} size={17} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              style={{ marginTop: 8 }}
            >
              Sign In to Admin Panel
            </button>
          </form>

          <p className="auth-footer-text">
            Looking for customer sign in?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('login')}
            >
              Back to Login
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
