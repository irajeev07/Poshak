import { useMemo, useState } from 'react';
import { Icon, ProductThumb } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';
import { formatNPR } from '../../data/initialData';

const EMPTY_FORM = {
  name: '',
  subtitle: '',
  category: "Men's Clothing",
  stock: 25,
  price: 4500,
  rating: 4.5,
  status: 'Active',
  thumbType: 'shirt',
  thumbBg: '#EFE5DA',
  thumbAccent: '#8B5A2B',
};

export function ProductsView({ globalSearch = '' }) {
  const { products, categories, saveProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const pageSize = 10;

  const totalStock = useMemo(
    () => products.reduce((sum, p) => sum + Number(p.stock || 0), 0),
    [products]
  );

  const avgRating = useMemo(() => {
    if (!products.length) return '0.0';
    return (
      products.reduce((sum, p) => sum + Number(p.rating || 0), 0) / products.length
    ).toFixed(1);
  }, [products]);

  const filtered = useMemo(() => {
    const q = (search || globalSearch).trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCategory = categoryFilter === 'All' || p.category === categoryFilter;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });

    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'stock-desc') list = [...list].sort((a, b) => b.stock - a.stock);
    if (sortBy === 'rating-desc') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, search, globalSearch, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category: categories[0]?.name || "Men's Clothing",
    });
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      subtitle: product.subtitle || '',
      category: product.category,
      stock: product.stock,
      price: product.price,
      rating: product.rating,
      status: product.status,
      thumbType: product.thumbType || 'shirt',
      thumbBg: product.thumbBg || '#EFE5DA',
      thumbAccent: product.thumbAccent || '#8B5A2B',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveProduct(
      {
        ...form,
        subtitle: form.subtitle.trim() || `${form.category} · Poshak edit`,
        stock: Number(form.stock) || 0,
        price: Number(form.price) || 0,
        rating: Math.min(5, Math.max(1, Number(form.rating) || 4.5)),
      },
      editingId
    );
    setModalOpen(false);
  };

  const badgeTone = (status) => {
    if (status === 'Active') return 'status-success';
    if (status === 'Draft') return 'status-warning';
    return 'status-danger';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products Management</h1>
          <p className="page-subtitle">
            Add, edit, price, and organize every item in your Poshak catalog.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Icon name="plus" size={16} />
          Add New Product
        </button>
      </div>

      {/* 3 Brown Gradient Summary Banners (Exact Image 3 Design) */}
      <div className="banner-grid-3">
        <div className="banner-card banner-card-1">
          <div>
            <div className="banner-card-label">Total Products</div>
            <div className="banner-card-value">{products.length}</div>
            <div className="banner-card-sub">Different catalog items</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="bag" size={22} />
          </div>
        </div>

        <div className="banner-card banner-card-2">
          <div>
            <div className="banner-card-label">Total Stock</div>
            <div className="banner-card-value">{totalStock}</div>
            <div className="banner-card-sub">Units across all products</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="stock" size={22} />
          </div>
        </div>

        <div className="banner-card banner-card-3">
          <div>
            <div className="banner-card-label">Average Rating</div>
            <div className="banner-card-value">{avgRating}</div>
            <div className="banner-card-sub">Across all rated products</div>
          </div>
          <div className="banner-card-icon">
            <Icon name="star" size={22} />
          </div>
        </div>
      </div>

      {/* All Products Table Card */}
      <div className="surface-card">
        <div className="surface-card-header">
          <h2 className="surface-card-title">All Products</h2>
          <div className="toolbar-controls">
            <div className="inline-search">
              <span className="auth-search-icon" style={{ left: 11 }}>
                <Icon name="search" size={15} />
              </span>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="inline-select"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter products by category"
            >
              <option value="All">Filter: All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              className="inline-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="newest">Sort by: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-desc">Stock: High to Low</option>
              <option value="rating-desc">Rating: Highest</option>
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                    No products match your search criteria.
                  </td>
                </tr>
              ) : (
                visible.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <ProductThumb
                          type={product.thumbType}
                          bg={product.thumbBg}
                          accent={product.thumbAccent}
                        />
                        <div>
                          <div className="cell-primary">{product.name}</div>
                          <div className="cell-secondary">{product.subtitle}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{product.category}</td>
                    <td style={{ fontWeight: 600 }}>{product.stock}</td>
                    <td style={{ fontWeight: 600 }}>{formatNPR(product.price)}</td>
                    <td>
                      <span className="rating-cell">
                        {Number(product.rating).toFixed(1)}
                        <Icon name="star-filled" size={14} />
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${badgeTone(product.status)}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit product"
                          onClick={() => openEdit(product)}
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Delete product"
                          style={{ color: 'var(--status-danger-text)' }}
                          onClick={() => deleteProduct(product.id)}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} products
          </span>
          <div className="pagination">
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <Icon name="chevron-left" size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`page-btn ${n === currentPage ? 'active' : ''}`}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <Icon name="chevron-right" size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" form="product-form" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g., Handwoven Cashmere Shawl"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Collection / Subtitle</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Traditional Wear · Winter collection"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Price (NPR)</label>
              <input
                type="number"
                min="0"
                required
                className="form-input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Stock Units</label>
              <input
                type="number"
                min="0"
                required
                className="form-input"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Rating (1 - 5)</label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                className="form-input"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Item Icon Style</label>
              <select
                className="form-select"
                value={form.thumbType}
                onChange={(e) => setForm({ ...form, thumbType: e.target.value })}
              >
                <option value="shirt">Shirt / Tunic</option>
                <option value="dress">Dress / Sari</option>
                <option value="coat">Coat / Sherwani</option>
                <option value="shoe">Footwear</option>
                <option value="bag">Bag / Handbag</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
