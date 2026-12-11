import { useState } from 'react';
import { Icon, PoshakLogo } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { CategoriesView } from './CategoriesView';
import { CouponsView } from './CouponsView';
import { CustomersView } from './CustomersView';
import { DashboardView } from './DashboardView';
import { OrdersView } from './OrdersView';
import { ProductsView } from './ProductsView';
import { ReportsView } from './ReportsView';
import { SettingsView } from './SettingsView';
import { StockView } from './StockView';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'customers', label: 'Users', icon: 'users' },
  { id: 'products', label: 'Products', icon: 'products' },
  { id: 'orders', label: 'Orders', icon: 'orders' },
  { id: 'categories', label: 'Categories', icon: 'categories' },
  { id: 'stock', label: 'Stock', icon: 'stock' },
  { id: 'coupons', label: 'Coupons', icon: 'coupons' },
  { id: 'reports', label: 'Reports', icon: 'reports' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export function AdminLayout({ onNavigate }) {
  const {
    adminSession,
    logoutAdmin,
    notifications,
    markAllNotificationsRead,
    products,
    settings,
  } = useStore();

  const [section, setSection] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const lowStockCount = products.filter(
    (p) => Number(p.stock) <= (settings.lowStockThreshold || 25)
  ).length;

  const adminName = adminSession?.name || settings.adminName || 'Admin';

  const handleSelectSection = (next) => {
    setSection(next);
    setSidebarOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  };

  const renderSection = () => {
    switch (section) {
      case 'dashboard':
        return <DashboardView onSelectSection={handleSelectSection} />;
      case 'products':
        return <ProductsView globalSearch={globalSearch} />;
      case 'categories':
        return <CategoriesView />;
      case 'stock':
        return <StockView />;
      case 'customers':
        return <CustomersView globalSearch={globalSearch} />;
      case 'orders':
        return <OrdersView globalSearch={globalSearch} />;
      case 'reports':
        return <ReportsView />;
      case 'coupons':
        return <CouponsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onSelectSection={handleSelectSection} />;
    }
  };

  return (
    <div className="admin-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-lockup" onClick={() => handleSelectSection('dashboard')}>
            <PoshakLogo size={32} />
            <div>
              <span className="brand-wordmark">Poshak</span>
              <span className="brand-sublabel">Admin Panel</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-item ${section === item.id ? 'active' : ''}`}
              onClick={() => handleSelectSection(item.id)}
            >
              <span className="sidebar-item-left">
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </span>
              {item.id === 'stock' && lowStockCount > 0 && (
                <span className="sidebar-badge">{lowStockCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-item"
            onClick={() => onNavigate('login')}
          >
            <span className="sidebar-item-left">
              <Icon name="user" size={18} />
              <span>Login / Register Page</span>
            </span>
          </button>
          <button
            type="button"
            className="sidebar-item"
            style={{ color: 'var(--status-danger-text)' }}
            onClick={() => {
              logoutAdmin();
              onNavigate('admin-login');
            }}
          >
            <span className="sidebar-item-left">
              <Icon name="logout" size={18} />
              <span>Logout</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="admin-main-col">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle sidebar"
            >
              <Icon name="menu" size={20} />
            </button>

            <div className="topbar-search">
              <span className="auth-search-icon">
                <Icon name="search" size={16} />
              </span>
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search orders, customers, products..."
                aria-label="Search orders, customers, products"
              />
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Icon name="bell" size={19} />
              {unreadCount > 0 && <span className="notif-dot" />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => handleSelectSection('settings')}
              aria-label="Settings"
            >
              <Icon name="settings" size={19} />
            </button>

            <button
              type="button"
              className="profile-trigger"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
            >
              <span className="avatar-circle">{adminName.charAt(0).toUpperCase()}</span>
              <span>{adminName}</span>
              <Icon name="chevron-down" size={15} />
            </button>

            {/* Notifications Dropdown */}
            {notifOpen && (
              <div className="dropdown-panel notif-dropdown">
                <div className="dropdown-header">
                  <strong style={{ fontSize: 14 }}>Notifications ({unreadCount})</strong>
                  <button
                    type="button"
                    className="link-btn"
                    style={{ fontSize: 12.5 }}
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                </div>
                <div className="notif-list">
                  {notifications.map((n) => (
                    <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`}>
                      <span
                        className="notif-type-dot"
                        style={{ opacity: n.read ? 0.25 : 1 }}
                      />
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--brand-primary)' }}>
                          {n.type}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 2 }}>
                          {n.message}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                          {n.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Profile Dropdown */}
            {profileOpen && (
              <div className="dropdown-panel profile-dropdown">
                <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5 }}>{adminName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {adminSession?.email || settings.adminEmail}
                  </div>
                </div>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => handleSelectSection('settings')}
                >
                  <Icon name="settings" size={16} />
                  Store Settings
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => onNavigate('login')}
                >
                  <Icon name="user" size={16} />
                  Customer Login Page
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => onNavigate('register')}
                >
                  <Icon name="plus" size={16} />
                  Registration Page
                </button>
                <button
                  type="button"
                  className="dropdown-item danger"
                  onClick={() => {
                    logoutAdmin();
                    onNavigate('admin-login');
                  }}
                >
                  <Icon name="logout" size={16} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="admin-content">{renderSection()}</main>
      </div>
    </div>
  );
}
