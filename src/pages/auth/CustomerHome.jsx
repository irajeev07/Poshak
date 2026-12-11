import { Icon } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { AuthNavbar } from './AuthNavbar';

export function CustomerHome({ onNavigate }) {
  const { customerSession, logoutCustomer } = useStore();

  if (!customerSession) {
    onNavigate('login');
    return null;
  }

  return (
    <div className="auth-page">
      <AuthNavbar currentRoute="account" onNavigate={onNavigate} />
      <main className="auth-main">
        <div className="auth-card" style={{ maxWidth: 500, textAlign: 'center' }}>
          <div
            className="avatar-circle"
            style={{ width: 58, height: 58, fontSize: 22, margin: '0 auto 14px' }}
          >
            {customerSession.name.charAt(0).toUpperCase()}
          </div>
          <span className="auth-card-badge">
            <Icon name="check" size={14} />
            Signed In Successfully
          </span>
          <h1 className="auth-card-title" style={{ marginTop: 4 }}>
            Welcome, {customerSession.name}
          </h1>
          <p className="auth-card-subtitle">
            Logged in as <strong>{customerSession.email}</strong>. Your Poshak account is active
            and synced with the Customer Directory in the Admin Module.
          </p>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              marginTop: 26,
            }}
          >
            <button
              type="button"
              className="btn btn-primary btn-full"
              onClick={() => onNavigate('admin-login')}
            >
              <Icon name="shield" size={16} />
              Open Poshak Admin Module
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-full"
              onClick={() => {
                logoutCustomer();
                onNavigate('login');
              }}
            >
              <Icon name="logout" size={16} />
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
