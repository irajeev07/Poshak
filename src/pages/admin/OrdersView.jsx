import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function OrdersView({ globalSearch = '' }) {
  const { orders, updateOrderStatus, updateOrderPaymentStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, statusFilter, search, globalSearch]);

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length,
      shipped: orders.filter((o) => o.status === 'Shipped').length,
      delivered: orders.filter((o) => o.status === 'Delivered').length,
    }),
    [orders]
  );

  const paymentTone = (p) => {
    if (p === 'Paid') return 'status-success';
    if (p === 'Refunded') return 'status-danger';
    return 'status-warning';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Orders</h1>
          <p className="page-subtitle">
            Track order fulfillment, payment confirmation, and dispatch status updates.
          </p>
        </div>
      </div>

      <div className="kpi-grid-4">
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="orders" size={20} />
          </div>
          <div className="kpi-label">Active Batch Orders</div>
          <div className="kpi-value">{counts.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box" style={{ backgroundColor: '#B87A35' }}>
            <Icon name="alert" size={20} />
          </div>
          <div className="kpi-label">Pending / Processing</div>
          <div className="kpi-value">{counts.pending}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box" style={{ backgroundColor: '#6D4C2D' }}>
            <Icon name="bag" size={20} />
          </div>
          <div className="kpi-label">In Transit (Shipped)</div>
          <div className="kpi-value">{counts.shipped}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box" style={{ backgroundColor: '#2E6E44' }}>
            <Icon name="check" size={20} />
          </div>
          <div className="kpi-label">Delivered</div>
          <div className="kpi-value">{counts.delivered}</div>
        </div>
      </div>

      <div className="surface-card">
        <div className="surface-card-header">
          <div className="filter-tabs">
            {['All', ...STATUS_OPTIONS].map((tab) => (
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
              placeholder="Search order ID or buyer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>#{order.id}</td>
                  <td>
                    <div className="cell-primary">{order.customerName}</div>
                    <div className="cell-secondary">{order.customerEmail}</div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{order.date}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {order.items.reduce((sum, i) => sum + i.qty, 0)} item(s)
                  </td>
                  <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatNPR(order.total)}</td>
                  <td>
                    <span className={`status-pill ${paymentTone(order.paymentStatus)}`}>
                      {order.paymentStatus} · {order.paymentMethod}
                    </span>
                  </td>
                  <td>
                    <select
                      className="inline-select"
                      style={{ height: 32, fontSize: 12.5, padding: '0 8px' }}
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      aria-label={`Change status for order ${order.id}`}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        title={`Order #${selectedOrder?.id || ''}`}
        onClose={() => setSelectedOrder(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setSelectedOrder(null)}>
            Close
          </button>
        }
      >
        {selectedOrder && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                fontSize: 13.5,
                background: 'var(--bg-surface-soft)',
                padding: 14,
                borderRadius: 10,
                border: '1px solid var(--border-light)',
              }}
            >
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Customer</div>
                <strong>{selectedOrder.customerName}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {selectedOrder.customerEmail}
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Shipping Address</div>
                <strong>{selectedOrder.address}</strong>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Ordered on {selectedOrder.date}
                </div>
              </div>
            </div>

            <div>
              <div className="form-label">Ordered Items</div>
              <div
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 10,
                  overflow: 'hidden',
                }}
              >
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderBottom:
                        idx < selectedOrder.items.length - 1
                          ? '1px solid var(--border-light)'
                          : 'none',
                      fontSize: 13.5,
                    }}
                  >
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <strong>{formatNPR(item.price * item.qty)}</strong>
                  </div>
                ))}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: '#FAF6F1',
                    fontWeight: 700,
                  }}
                >
                  <span>Total Amount</span>
                  <span style={{ color: 'var(--brand-primary)' }}>
                    {formatNPR(selectedOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="form-label">Payment Status</label>
                <select
                  className="form-select"
                  value={selectedOrder.paymentStatus}
                  onChange={(e) => {
                    const next = e.target.value;
                    updateOrderPaymentStatus(selectedOrder.id, next);
                    setSelectedOrder({ ...selectedOrder, paymentStatus: next });
                  }}
                >
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
              <div>
                <label className="form-label">Order Status</label>
                <select
                  className="form-select"
                  value={selectedOrder.status}
                  onChange={(e) => {
                    const next = e.target.value;
                    updateOrderStatus(selectedOrder.id, next);
                    setSelectedOrder({ ...selectedOrder, status: next });
                  }}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
