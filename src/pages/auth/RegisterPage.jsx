import { useState } from 'react';
import { FacebookIcon, GoogleIcon, Icon } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { AuthNavbar } from './AuthNavbar';

export function RegisterPage({ onNavigate }) {
  const { registerCustomer, socialLoginCustomer } = useStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please complete all required fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    const res = registerCustomer({ name: fullName, email, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onNavigate('account');
  };

  return (
    <div className="auth-page">
      <AuthNavbar currentRoute="register" onNavigate={onNavigate} />

      <main className="auth-main">
        <div className="auth-card">
          <div className="auth-card-header">
            <h1 className="auth-card-title">Create Your Account</h1>
            <p className="auth-card-subtitle">
              Join Poshak and start shopping your favourites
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
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="user" size={16} />
                </span>
                <input
                  id="reg-name"
                  type="text"
                  className="form-input has-left-icon"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="mail" size={16} />
                </span>
                <input
                  id="reg-email"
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
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input has-left-icon has-right-icon"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPass ? 'eye-off' : 'eye'} size={17} />
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon-left">
                  <Icon name="lock" size={16} />
                </span>
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  className="form-input has-left-icon has-right-icon"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="input-icon-right"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  <Icon name={showConfirm ? 'eye-off' : 'eye'} size={17} />
                </button>
              </div>
            </div>

            <div style={{ margin: '14px 0 20px', fontSize: 13 }}>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span>
                  I agree to Poshak&apos;s Terms of Service and Privacy Policy
                </span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Create Account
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
            Already have an account?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('login')}
            >
              Login
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
