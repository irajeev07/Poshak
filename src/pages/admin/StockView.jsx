import { useMemo, useState } from 'react';
import { Icon, ProductThumb } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';

export function StockView() {
  const { products, stockLogs, settings, adjustStock } = useStore();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockQty, setRestockQty] = useState(20);
  const [restockReason, setRestockReason] = useState('Supplier restock shipment');

  const threshold = settings.lowStockThreshold || 25;

  const stats = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= threshold).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    const inventoryValue = products.reduce(
      (sum, p) => sum + Number(p.stock || 0) * Number(p.price || 0),
      0
    );
    return { totalUnits, lowStock, outOfStock, inventoryValue };
  }, [products, threshold]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchQuery =
        !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      if (!matchQuery) return false;
      if (filter === 'In Stock') return p.stock > threshold;
      if (filter === 'Low Stock') return p.stock > 0 && p.stock <= threshold;
      if (filter === 'Out of Stock') return p.stock === 0;
      return true;
    });
  }, [products, filter, search, threshold]);

  const getStockBadge = (stock) => {
    if (stock === 0) return { label: 'Out of Stock', cls: 'status-danger', color: '#B91C1C' };
    if (stock <= threshold) return { label: 'Low Stock', cls: 'status-warning', color: '#B45309' };
    return { label: 'In Stock', cls: 'status-success', color: '#226B3A' };
  };

  const handleRestockSubmit = (e) => {
    e.preventDefault();
    if (!restockTarget) return;
    adjustStock(restockTarget.id, Number(restockQty) || 0, restockReason || 'Restock');
    setRestockTarget(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Stock</h1>
          <p className="page-subtitle">
            Monitor inventory levels, adjust live quantities, and replenish low-stock items.
          </p>
        </div>
      </div>

      <div className="kpi-grid-4">
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="stock" size={20} />
          </div>
          <div className="kpi-label">Total Stock Units</div>
          <div className="kpi-value">{stats.totalUnits}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="wallet" size={20} />
          </div>
          <div className="kpi-label">Inventory Value</div>
          <div className="kpi-value" style={{ fontSize: 20 }}>
            {formatNPR(stats.inventoryValue)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box" style={{ backgroundColor: '#B87A35' }}>
            <Icon name="alert" size={20} />
          </div>
          <div className="kpi-label">Low Stock Items</div>
          <div className="kpi-value">{stats.lowStock}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box" style={{ backgroundColor: '#9E3829' }}>
            <Icon name="products" size={20} />
          </div>
          <div className="kpi-label">Out of Stock</div>
          <div className="kpi-value">{stats.outOfStock}</div>
        </div>
      </div>

      <div className="surface-card">
        <div className="surface-card-header">
          <div className="filter-tabs">
            {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`filter-tab ${filter === tab ? 'active' : ''}`}
                onClick={() => setFilter(tab)}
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
              placeholder="Search SKU or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock Level</th>
                <th>Status</th>
                <th>Quick Adjust</th>
                <th>Restock</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const badge = getStockBadge(item.stock);
                const pct = Math.min(100, Math.round((item.stock / 80) * 100));
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="product-cell">
                        <ProductThumb
                          type={item.thumbType}
                          bg={item.thumbBg}
                          accent={item.thumbAccent}
                        />
                        <div>
                          <div className="cell-primary">{item.name}</div>
                          <div className="cell-secondary">{item.category}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>
                      {item.sku || 'PSK-000'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="stock-bar-track">
                          <div
                            className="stock-bar-fill"
                            style={{ width: `${pct}%`, backgroundColor: badge.color }}
                          />
                        </div>
                        <span style={{ fontWeight: 700, minWidth: 32 }}>{item.stock}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${badge.cls}`}>{badge.label}</span>
                    </td>
                    <td>
                      <div className="stepper-group">
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() => adjustStock(item.id, -1, 'Quick decrement')}
                          aria-label="Decrease stock"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() => adjustStock(item.id, 1, 'Quick increment')}
                          aria-label="Increase stock"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => {
                          setRestockTarget(item);
                          setRestockQty(20);
                          setRestockReason('Warehouse restock shipment');
                        }}
                      >
                        Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Stock Activity Log */}
      <div className="surface-card" style={{ marginTop: 22 }}>
        <div className="surface-card-header">
          <h3 className="surface-card-title">Recent Stock Movements</h3>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Change</th>
                <th>Reason</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {stockLogs.slice(0, 6).map((log) => (
                <tr key={log.id}>
                  <td style={{ fontWeight: 600 }}>{log.productName}</td>
                  <td>
                    <span
                      className={`status-pill ${
                        String(log.change).startsWith('+') ? 'status-success' : 'status-warning'
                      }`}
                    >
                      {log.change} units
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{log.reason}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{log.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(restockTarget)}
        title={`Restock ${restockTarget?.name || ''}`}
        onClose={() => setRestockTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRestockTarget(null)}
            >
              Cancel
            </button>
            <button type="submit" form="restock-form" className="btn btn-primary">
              Confirm Restock
            </button>
          </>
        }
      >
        <form id="restock-form" onSubmit={handleRestockSubmit}>
          <div className="form-group">
            <label className="form-label">Current Stock</label>
            <input
              type="text"
              disabled
              className="form-input"
              value={`${restockTarget?.stock || 0} units`}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Quantity to Add</label>
            <input
              type="number"
              min="1"
              required
              className="form-input"
              value={restockQty}
              onChange={(e) => setRestockQty(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Adjustment Note</label>
            <input
              type="text"
              className="form-input"
              value={restockReason}
              onChange={(e) => setRestockReason(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
