import { useState } from 'react';
import { Icon } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';

export function CouponsView() {
  const { coupons, addCoupon, toggleCouponStatus, deleteCoupon } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discount: '15%',
    minOrder: 3000,
    expiry: '2027-02-28',
    status: 'Active',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    addCoupon({
      ...form,
      code: form.code.trim().toUpperCase(),
      minOrder: Number(form.minOrder) || 0,
    });
    setForm({ code: '', discount: '15%', minOrder: 3000, expiry: '2027-02-28', status: 'Active' });
    setOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Coupons &amp; Promotions</h1>
          <p className="page-subtitle">
            Create festive promo codes and manage active customer discounts.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Icon name="plus" size={16} />
          Create Coupon
        </button>
      </div>

      <div className="surface-card">
        <div className="surface-card-header">
          <h2 className="surface-card-title">All Promo Codes</h2>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min. Order</th>
                <th>Redemptions</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, fontFamily: 'monospace', letterSpacing: '0.04em' }}>
                    {c.code}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>{c.discount}</td>
                  <td>{formatNPR(c.minOrder)}</td>
                  <td>{c.uses}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.expiry}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        c.status === 'Active'
                          ? 'status-success'
                          : c.status === 'Paused'
                            ? 'status-warning'
                            : 'status-danger'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      {c.status !== 'Expired' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => toggleCouponStatus(c.id)}
                        >
                          {c.status === 'Active' ? 'Pause' : 'Activate'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ color: 'var(--status-danger-text)' }}
                        onClick={() => deleteCoupon(c.id)}
                        title="Delete coupon"
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        title="Create Promo Coupon"
        onClose={() => setOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="coupon-form" className="btn btn-primary">
              Publish Coupon
            </button>
          </>
        }
      >
        <form id="coupon-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Coupon Code</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g., NEWYEAR25"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Discount</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="15% or NPR 1,000"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Min Order (NPR)</label>
              <input
                type="number"
                min="0"
                className="form-input"
                value={form.minOrder}
                onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Expiry Date</label>
            <input
              type="date"
              className="form-input"
              value={form.expiry}
              onChange={(e) => setForm({ ...form, expiry: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
