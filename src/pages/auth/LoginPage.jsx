import { useState } from 'react';
import { FacebookIcon, GoogleIcon, Icon } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { AuthNavbar } from './AuthNavbar';

export function LoginPage({ onNavigate }) {
  const { loginCustomer, socialLoginCustomer, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    const res = loginCustomer(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.isAdmin) {
      onNavigate('admin');
    } else {
      onNavigate('account');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setForgotOpen(false);
    setResetEmail('');
    showToast(`Password reset link sent to ${resetEmail}`);
  };

  return (
    <div className="auth-page">
      <AuthNavbar currentRoute="login" onNavigate={onNavigate} />

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-header">
            <h1 className="auth-card-title">Welcome Back</h1>
            <p className="auth-card-subtitle">
              Login to your account to continue shopping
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
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className="form-input has-left-icon"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input has-left-icon has-right-icon"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPassword ? 'eye-off' : 'eye'} size={17} />
                </button>
              </div>
            </div>

            <div className="auth-row-between">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="link-btn"
                onClick={() => setForgotOpen(true)}
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Login
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <div className="social-grid">
            <button
              type="button"
              className="social-btn"
              onClick={() => {
                socialLoginCustomer('Google');
                onNavigate('account');
              }}
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>
            <button
              type="button"
              className="social-btn"
              onClick={() => {
                socialLoginCustomer('Facebook');
                onNavigate('account');
              }}
            >
              <FacebookIcon />
              <span>Continue with Facebook</span>
            </button>
          </div>

          <p className="auth-footer-text">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('register')}
            >
              Sign Up
            </button>
          </p>

          <div className="auth-portal-strip">
            Administrator access?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('admin-login')}
            >
              Sign in to Admin Module
            </button>
          </div>
        </div>
      </main>

      <Modal
        open={forgotOpen}
        title="Reset Your Password"
        onClose={() => setForgotOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setForgotOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="forgot-form" className="btn btn-primary">
              Send Reset Link
            </button>
          </>
        }
      >
        <form id="forgot-form" onSubmit={handleForgotSubmit}>
          <p style={{ marginTop: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
            Enter your registered Poshak email address and we will send you instructions to reset
            your password.
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="reset-email">
              Email Address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              className="form-input"
              placeholder="you@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
