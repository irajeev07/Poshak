import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';

export function CustomersView({ globalSearch = '' }) {
  const { customers, toggleCustomerStatus, addCustomer } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: 'Kathmandu' });

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return customers.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [customers, search, globalSearch, statusFilter]);

  const activeCount = customers.filter((c) => c.status === 'Active').length;
  const totalRevenue = customers.reduce((sum, c) => sum + Number(c.totalSpent || 0), 0);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    addCustomer(form);
    setForm({ name: '', email: '', phone: '', city: 'Kathmandu' });
    setAddOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Customers</h1>
          <p className="page-subtitle">
            View registered Poshak shoppers, spending history, and account status.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
          <Icon name="plus" size={16} />
          Add Customer
        </button>
      </div>

      <div className="banner-grid-3">
        <div className="banner-card banner-card-1">
          <div>
            <div className="banner-card-label">Registered Customers</div>
            <div className="banner-card-value">{customers.length}</div>
            <div className="banner-card-sub">Synced with Sign Up page</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="users" size={22} />
          </div>
        </div>
        <div className="banner-card banner-card-2">
          <div>
            <div className="banner-card-label">Active Accounts</div>
            <div className="banner-card-value">{activeCount}</div>
            <div className="banner-card-sub">Verified shoppers</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="check" size={22} />
          </div>
        </div>
        <div className="banner-card banner-card-3">
          <div>
            <div className="banner-card-label">Customer Spend</div>
            <div className="banner-card-value" style={{ fontSize: 25 }}>
              {formatNPR(totalRevenue)}
            </div>
            <div className="banner-card-sub">Lifetime order value</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="wallet" size={22} />
          </div>
        </div>
      </div>

      <div className="surface-card">
        <div className="surface-card-header">
          <div className="filter-tabs">
            {['All', 'Active', 'Inactive', 'Blocked'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-tab ${statusFilter === tab ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="inline-search">
            <span className="auth-search-icon" style={{ left: 11 }}>
              <Icon name="search" size={15} />
            </span>
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>City</th>
                <th>Joined</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <div className="product-cell">
                      <div className="avatar-circle">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="cell-primary">{customer.name}</div>
                        <div className="cell-secondary">{customer.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{customer.city}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{customer.joined}</td>
                  <td style={{ fontWeight: 600 }}>{customer.ordersCount}</td>
                  <td style={{ fontWeight: 600 }}>{formatNPR(customer.totalSpent)}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        customer.status === 'Active'
                          ? 'status-success'
                          : customer.status === 'Blocked'
                            ? 'status-danger'
                            : 'status-warning'
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelected(customer)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          customer.status === 'Active' ? 'btn-danger-soft' : 'btn-soft'
                        }`}
                        onClick={() => toggleCustomerStatus(customer.id)}
                      >
                        {customer.status === 'Active' ? 'Block' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Profile Modal */}
      <Modal
        open={Boolean(selected)}
        title="Customer Profile"
        onClose={() => setSelected(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setSelected(null)}>
            Close
          </button>
        }
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div className="avatar-circle" style={{ width: 48, height: 48, fontSize: 18 }}>
                {selected.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>{selected.email}</div>
              </div>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                background: 'var(--bg-surface-soft)',
                padding: 14,
                borderRadius: 10,
                border: '1px solid var(--border-light)',
                fontSize: 13.5,
              }}
            >
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Phone</div>
                <strong>{selected.phone}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>City</div>
                <strong>{selected.city}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Total Orders</div>
                <strong>{selected.ordersCount}</strong>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Lifetime Spend</div>
                <strong>{formatNPR(selected.totalSpent)}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Customer Modal */}
      <Modal
        open={addOpen}
        title="Add New Customer"
        onClose={() => setAddOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-cust-form" className="btn btn-primary">
              Add Customer
            </button>
          </>
        }
      >
        <form id="add-cust-form" onSubmit={handleAddSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g., Sita Pandey"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              placeholder="sita@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="form-grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone</label>
              <input
                type="text"
                className="form-input"
                placeholder="+977 98..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
