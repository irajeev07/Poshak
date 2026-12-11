import { useState } from 'react';
import { Icon } from '../../components/Icons';
import { Modal } from '../../components/Modal';
import { useStore } from '../../context/useStore';

export function CategoriesView() {
  const { categories, products, saveCategory, deleteCategory } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', status: 'Active' });

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', description: '', status: 'Active' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description, status: cat.status });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveCategory(form, editingId);
    setModalOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Categories</h1>
          <p className="page-subtitle">
            Organize Poshak clothing lines, footwear, bags, and traditional wear.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Icon name="plus" size={16} />
          Add Category
        </button>
      </div>

      <div className="category-grid">
        {categories.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat.name);
          const totalUnits = catProducts.reduce((sum, p) => sum + Number(p.stock || 0), 0);

          return (
            <div key={cat.id} className="category-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="kpi-icon-box" style={{ marginBottom: 0, width: 40, height: 40 }}>
                  <Icon name="categories" size={18} />
                </div>
                <span
                  className={`status-pill ${
                    cat.status === 'Active' ? 'status-success' : 'status-warning'
                  }`}
                >
                  {cat.status}
                </span>
              </div>

              <div>
                <h3 style={{ margin: '0 0 6px', fontSize: 16.5, fontWeight: 700 }}>{cat.name}</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                  {cat.description}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  marginTop: 'auto',
                  borderTop: '1px solid var(--border-light)',
                  fontSize: 13,
                }}
              >
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {catProducts.length} {catProducts.length === 1 ? 'Product' : 'Products'} ·{' '}
                  {totalUnits} {totalUnits === 1 ? 'Unit' : 'Units'}
                </span>
                <div className="action-group">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Edit category"
                    onClick={() => openEdit(cat)}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title="Delete category"
                    style={{ color: 'var(--status-danger-text)' }}
                    onClick={() => deleteCategory(cat.id)}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit Category' : 'Add Category'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="cat-form" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="cat-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category Name</label>
            <input
              type="text"
              required
              className="form-input"
              placeholder="e.g., Winter Accessories"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Short description for this clothing category..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Active">Active</option>
              <option value="Hidden">Hidden</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
