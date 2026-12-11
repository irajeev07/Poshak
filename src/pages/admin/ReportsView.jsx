import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';
import { SalesChart } from './DashboardView';

export function ReportsView() {
  const { products, orders, categories, showToast } = useStore();
  const [period, setPeriod] = useState('6m');

  const grossRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0),
    [orders]
  );

  const avgOrderVal = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled');
    return valid.length ? Math.round(grossRevenue / valid.length) : 0;
  }, [orders, grossRevenue]);

  const fulfillmentRate = useMemo(() => {
    if (!orders.length) return 0;
    const completed = orders.filter((o) => o.status === 'Delivered' || o.status === 'Shipped').length;
    return Math.round((completed / orders.length) * 100);
  }, [orders]);

  const categoryBreakdown = useMemo(() => {
    return categories.map((cat) => {
      const items = products.filter((p) => p.category === cat.name);
      const value = items.reduce((sum, p) => sum + p.price * Math.max(1, Math.round(p.stock / 3)), 0);
      return { name: cat.name, count: items.length, value };
    });
  }, [categories, products]);

  const maxCatVal = Math.max(1, ...categoryBreakdown.map((c) => c.value));

  const exportCSV = () => {
    const headers = ['Order ID', 'Customer', 'Date', 'Total (NPR)', 'Payment Status', 'Order Status'];
    const rows = orders.map((o) => [
      o.id,
      `"${o.customerName}"`,
      o.date,
      o.total,
      o.paymentStatus,
      o.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poshak-sales-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sales & Order Report exported as CSV');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales &amp; Order Reports</h1>
          <p className="page-subtitle">
            Analyze store revenue, category sales performance, and order fulfillment metrics.
          </p>
        </div>
        <div className="toolbar-controls">
          <select
            className="inline-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="6m">Last 6 months</option>
            <option value="12m">Last 12 months</option>
            <option value="3m">Last 3 months</option>
          </select>
          <button type="button" className="btn btn-primary" onClick={exportCSV}>
            <Icon name="download" size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="kpi-grid-4">
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="wallet" size={20} />
          </div>
          <div className="kpi-label">Period Sales (Batch)</div>
          <div className="kpi-value" style={{ fontSize: 21 }}>
            {formatNPR(grossRevenue)}
          </div>
          <div className="kpi-trend">+14.2% vs previous period</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="orders" size={20} />
          </div>
          <div className="kpi-label">Orders Recorded</div>
          <div className="kpi-value">{orders.length}</div>
          <div className="kpi-trend">+9.6% order growth</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="bag" size={20} />
          </div>
          <div className="kpi-label">Average Order Value</div>
          <div className="kpi-value" style={{ fontSize: 21 }}>
            {formatNPR(avgOrderVal)}
          </div>
          <div className="kpi-trend">Healthy basket size</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="check" size={20} />
          </div>
          <div className="kpi-label">Fulfillment Rate</div>
          <div className="kpi-value">{fulfillmentRate}%</div>
          <div className="kpi-trend">Shipped &amp; Delivered</div>
        </div>
      </div>

      <div className="surface-card">
        <div className="surface-card-header">
          <h2 className="surface-card-title">Revenue &amp; Orders Trend</h2>
        </div>
        <div className="surface-card-body">
          <SalesChart period={period} />
        </div>
      </div>

      <div className="two-col-grid">
        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">Category Sales Contribution</h3>
          </div>
          <div className="surface-card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {categoryBreakdown.map((cat) => {
              const widthPct = Math.max(8, Math.round((cat.value / maxCatVal) * 100));
              return (
                <div key={cat.name}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13.5,
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>{cat.name}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                      {formatNPR(cat.value)}
                    </span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: 9,
                      borderRadius: 999,
                      backgroundColor: 'var(--border-light)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${widthPct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: 'linear-gradient(90deg, #8B5A2B 0%, #C5935A 100%)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">Top Rated Products</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {[...products]
                  .sort((a, b) => b.rating - a.rating)
                  .slice(0, 5)
                  .map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>{formatNPR(p.price)}</td>
                      <td>
                        <span className="rating-cell">
                          {Number(p.rating).toFixed(1)}
                          <Icon name="star-filled" size={14} />
                        </span>
                      </td>
                      <td>{p.stock}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
