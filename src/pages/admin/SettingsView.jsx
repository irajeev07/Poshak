import { useState } from 'react';
import { useStore } from '../../context/useStore';

export function SettingsView() {
  const { settings, updateSettings, resetDemoData } = useStore();
  const [form, setForm] = useState(settings);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings({
      ...form,
      lowStockThreshold: Number(form.lowStockThreshold) || 25,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Settings</h1>
          <p className="page-subtitle">
            Configure Poshak storefront preferences, admin profile, and notification triggers.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="surface-card">
          <div className="surface-card-header">
            <h2 className="surface-card-title">Store &amp; Admin Profile</h2>
          </div>
          <div className="surface-card-body">
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Store Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.storeName}
                  onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Display Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.adminName}
                  onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={form.adminEmail}
                  onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Low Stock Alert Threshold (Units)</label>
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  value={form.lowStockThreshold}
                  onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="surface-card">
          <div className="surface-card-header">
            <h2 className="surface-card-title">Notification Module Preferences</h2>
          </div>
          <div className="surface-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.notifyOrderConfirm}
                onChange={(e) => setForm({ ...form, notifyOrderConfirm: e.target.checked })}
              />
              <span>Order confirmation notifications</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.notifyPaymentConfirm}
                onChange={(e) => setForm({ ...form, notifyPaymentConfirm: e.target.checked })}
              />
              <span>Payment confirmation alerts</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.notifyOrderStatus}
                onChange={(e) => setForm({ ...form, notifyOrderStatus: e.target.checked })}
              />
              <span>Order status update notifications</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.notifyPromotions}
                onChange={(e) => setForm({ ...form, notifyPromotions: e.target.checked })}
              />
              <span>Promotional &amp; coupon campaign notifications</span>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <button type="button" className="btn btn-secondary" onClick={resetDemoData}>
            Restore Default Demo Data
          </button>
          <button type="submit" className="btn btn-primary">
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
