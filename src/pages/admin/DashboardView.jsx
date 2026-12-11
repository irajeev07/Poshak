import { useMemo, useState } from 'react';
import { Icon } from '../../components/Icons';
import { useStore } from '../../context/useStore';
import { formatNPR, SALES_SERIES } from '../../data/initialData';

export function SalesChart({ period = '6m' }) {
  const data = SALES_SERIES[period] || SALES_SERIES['6m'];
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const width = 760;
  const height = 270;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const maxVal = 1000000;

  const yTicks = [0, 200000, 400000, 600000, 800000, 1000000];

  // Scale orders visually alongside revenue (matches reference dual-line curve)
  const ordersPoints = data.map((d, i) => {
    const x = padL + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
    const val = Math.min(maxVal, d.orders * 1000);
    const y = padT + chartH - (val / maxVal) * chartH;
    return { x, y, ...d };
  });

  const revPoints = data.map((d, i) => {
    const x = padL + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
    const y = padT + chartH - (Math.min(maxVal, d.revenue) / maxVal) * chartH;
    return { x, y, ...d };
  });

  const toLinePath = (pts) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const toAreaPath = (pts) => {
    if (!pts.length) return '';
    const base = padT + chartH;
    return `${toLinePath(pts)} L ${pts[pts.length - 1].x.toFixed(1)} ${base} L ${pts[0].x.toFixed(1)} ${base} Z`;
  };

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', minWidth: 480, display: 'block' }}
        role="img"
        aria-label="Sales overview orders and revenue chart"
      >
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C5935A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#C5935A" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5A2B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#8B5A2B" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y Labels */}
        {yTicks.map((tick) => {
          const y = padT + chartH - (tick / maxVal) * chartH;
          const label = tick === 0 ? '0' : tick === 1000000 ? '1M' : `${tick / 1000}K`;
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="#EFE6DC"
                strokeWidth="1"
              />
              <text
                x={padL - 12}
                y={y + 4}
                textAnchor="end"
                fontSize="11.5"
                fill="#8A7768"
                fontWeight="500"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Area Fills */}
        <path d={toAreaPath(ordersPoints)} fill="url(#ordGrad)" />
        <path d={toAreaPath(revPoints)} fill="url(#revGrad)" />

        {/* Lines */}
        <path
          d={toLinePath(ordersPoints)}
          fill="none"
          stroke="#7D4920"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={toLinePath(revPoints)}
          fill="none"
          stroke="#C5935A"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Points & X Labels */}
        {data.map((d, i) => {
          const op = ordersPoints[i];
          const rp = revPoints[i];
          const active = hoveredIdx === i;
          return (
            <g
              key={d.label}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              {active && (
                <line
                  x1={op.x}
                  x2={op.x}
                  y1={padT}
                  y2={padT + chartH}
                  stroke="#DFD2C4"
                  strokeDasharray="4 4"
                />
              )}
              <circle
                cx={op.x}
                cy={op.y}
                r={active ? 5.5 : 3.8}
                fill="#7D4920"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <circle
                cx={rp.x}
                cy={rp.y}
                r={active ? 5.5 : 3.8}
                fill="#C5935A"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={op.x}
                y={height - 8}
                textAnchor="middle"
                fontSize="12"
                fill={active ? '#2B1D12' : '#8A7768'}
                fontWeight={active ? '700' : '500'}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Hover Tooltip */}
        {hoveredIdx !== null && ordersPoints[hoveredIdx] && (
          <g
            transform={`translate(${Math.min(
              width - 178,
              Math.max(padL + 8, ordersPoints[hoveredIdx].x - 75)
            )}, ${padT + 4})`}
          >
            <rect
              width="168"
              height="62"
              rx="9"
              fill="#2B1D12"
              fillOpacity="0.94"
            />
            <text x="12" y="20" fill="#E5CAA8" fontSize="11.5" fontWeight="700">
              {ordersPoints[hoveredIdx].label} Performance
            </text>
            <text x="12" y="38" fill="#FFFFFF" fontSize="11.5">
              Orders: {ordersPoints[hoveredIdx].orders.toLocaleString()}
            </text>
            <text x="12" y="54" fill="#F5DEC0" fontSize="11.5">
              Revenue: NPR {ordersPoints[hoveredIdx].revenue.toLocaleString()}
            </text>
          </g>
        )}
      </svg>

      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#7D4920' }} />
          Orders
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ backgroundColor: '#C5935A' }} />
          Revenue
        </span>
      </div>
    </div>
  );
}

export function DashboardView({ onSelectSection }) {
  const { products, customers, orders, settings } = useStore();
  const [period, setPeriod] = useState('6m');

  const avgRating = useMemo(() => {
    if (!products.length) return '0.0';
    const total = products.reduce((sum, p) => sum + Number(p.rating || 0), 0);
    return (total / products.length).toFixed(1);
  }, [products]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock) <= (settings.lowStockThreshold || 25)),
    [products, settings.lowStockThreshold]
  );

  // Baseline store totals matching Image 2 + live updates from new orders/customers
  const totalOrdersCount = 2479 + orders.length;
  const totalRevenueValue =
    8471000 + orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0);
  const totalCustomersCount = 5278 + customers.length;

  const statusTone = (status) => {
    if (status === 'Delivered') return 'status-success';
    if (status === 'Shipped') return 'status-info';
    if (status === 'Cancelled') return 'status-danger';
    return 'status-warning';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of your store performance.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSelectSection('reports')}
        >
          <Icon name="reports" size={16} />
          View Sales Reports
        </button>
      </div>

      {/* 4 KPI Cards matching Image 2 */}
      <div className="kpi-grid-4">
        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="bag" size={20} />
          </div>
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{totalOrdersCount.toLocaleString('en-US')}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="wallet" size={20} />
          </div>
          <div className="kpi-label">Total Revenue</div>
          <div className="kpi-value">{formatNPR(totalRevenueValue)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="users" size={20} />
          </div>
          <div className="kpi-label">Total Customers</div>
          <div className="kpi-value">{totalCustomersCount.toLocaleString('en-US')}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-box">
            <Icon name="star" size={20} />
          </div>
          <div className="kpi-label">Avg. Rating</div>
          <div className="kpi-value">{avgRating}</div>
        </div>
      </div>

      {/* Sales Overview Chart Card matching Image 2 */}
      <div className="surface-card">
        <div className="surface-card-header">
          <h2 className="surface-card-title">Sales Overview</h2>
          <select
            className="inline-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Select sales overview period"
          >
            <option value="6m">Last 6 months</option>
            <option value="12m">Last 12 months</option>
            <option value="3m">Last 3 months</option>
          </select>
        </div>
        <div className="surface-card-body">
          <SalesChart period={period} />
        </div>
      </div>

      {/* Bottom Summary Panels */}
      <div className="two-col-grid">
        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">Recent Orders</h3>
            <button
              type="button"
              className="link-btn"
              style={{ fontSize: 13 }}
              onClick={() => onSelectSection('orders')}
            >
              Manage all →
            </button>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 4).map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 600 }}>#{order.id}</td>
                    <td>{order.customerName}</td>
                    <td style={{ fontWeight: 600 }}>{formatNPR(order.total)}</td>
                    <td>
                      <span className={`status-pill ${statusTone(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">Low Stock Alerts</h3>
            <button
              type="button"
              className="link-btn"
              style={{ fontSize: 13 }}
              onClick={() => onSelectSection('stock')}
            >
              Manage stock →
            </button>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Units Left</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.length === 0 ? (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      All products are well stocked.
                    </td>
                  </tr>
                ) : (
                  lowStockProducts.slice(0, 4).map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.name}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{item.category}</td>
                      <td>
                        <span
                          className={`status-pill ${
                            item.stock === 0 ? 'status-danger' : 'status-warning'
                          }`}
                        >
                          {item.stock} units
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
