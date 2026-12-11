import { useEffect, useState } from 'react';
import { StoreContext } from './useStore';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STOCK_LOGS,
} from '../data/initialData';

const STORAGE_KEY = 'poshak_fresh_store_v1';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || '';

const DEFAULT_SETTINGS = {
  storeName: 'Poshak',
  adminName: 'Admin',
  adminEmail: ADMIN_EMAIL || 'admin@store.local',
  currency: 'NPR',
  supportPhone: '+977 01-4528190',
  lowStockThreshold: 25,
  notifyOrderConfirm: true,
  notifyPaymentConfirm: true,
  notifyOrderStatus: true,
  notifyPromotions: true,
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    customers: INITIAL_CUSTOMERS,
    orders: INITIAL_ORDERS,
    coupons: INITIAL_COUPONS,
    notifications: INITIAL_NOTIFICATIONS,
    stockLogs: INITIAL_STOCK_LOGS,
    settings: DEFAULT_SETTINGS,
    registeredUsers: [
      {
        id: 'user-demo',
        name: 'Sadhana Shrestha',
        email: 'customer@poshak.com',
        password: 'password123',
      },
    ],
    adminSession: null,
    customerSession: null,
  };
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__poshakToastTimer);
    window.__poshakToastTimer = window.setTimeout(() => setToast(null), 3200);
  };

  const addNotification = (type, message) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          type,
          message,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
  };

  // Auth Actions
  const loginAdmin = (email, password) => {
    const validEmail = email.trim().toLowerCase();
    if (
      ADMIN_EMAIL &&
      ADMIN_PASSWORD &&
      validEmail === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      const session = {
        name: state.settings.adminName || 'Admin',
        email: validEmail,
        role: 'Super Admin',
      };
      setState((prev) => ({ ...prev, adminSession: session }));
      showToast('Signed in to Poshak Admin Panel');
      return { ok: true };
    }
    return { ok: false, error: 'Invalid admin email or password.' };
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, adminSession: null }));
    showToast('Signed out of Admin Panel');
  };

  const loginCustomer = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = state.registeredUsers.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (existing) {
      setState((prev) => ({
        ...prev,
        customerSession: { id: existing.id, name: existing.name, email: existing.email },
      }));
      showToast(`Welcome back, ${existing.name}!`);
      return { ok: true };
    }
    return {
      ok: false,
      error: 'Invalid email or password. Please check your credentials or create an account.',
    };
  };

  const socialLoginCustomer = (provider) => {
    const session = {
      id: `social-${Date.now()}`,
      name: `${provider} Shopper`,
      email: `shopper@${provider.toLowerCase()}.com`,
    };
    setState((prev) => ({ ...prev, customerSession: session }));
    showToast(`Signed in with ${provider}`);
  };

  const registerCustomer = ({ name, email, password }) => {
    const cleanEmail = email.trim().toLowerCase();
    const exists = state.registeredUsers.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
    };
    const newCustomer = {
      id: `cust-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: '+977 9800-000000',
      city: 'Kathmandu',
      joined: new Date().toISOString().slice(0, 10),
      ordersCount: 0,
      totalSpent: 0,
      status: 'Active',
    };
    setState((prev) => ({
      ...prev,
      registeredUsers: [newUser, ...prev.registeredUsers],
      customers: [newCustomer, ...prev.customers],
      customerSession: { id: newUser.id, name: newUser.name, email: newUser.email },
      notifications: [
        {
          id: `notif-${Date.now()}`,
          type: 'Customer Registration',
          message: `New customer ${newUser.name} registered on Poshak.`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Account created! Welcome to Poshak, ${newUser.name}.`);
    return { ok: true };
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, customerSession: null }));
    showToast('Logged out successfully');
  };

  // Product Actions
  const saveProduct = (productData, editId = null) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          products: prev.products.map((p) => (p.id === editId ? { ...p, ...productData } : p)),
        };
      }
      const nextNum = 1001 + prev.products.length;
      const created = {
        ...productData,
        id: `prod-${Date.now()}`,
        sku: productData.sku || `PSK-${nextNum}`,
      };
      return { ...prev, products: [created, ...prev.products] };
    });
    showToast(editId ? 'Product updated successfully' : 'New product added to catalog');
  };

  const deleteProduct = (id) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    showToast('Product removed');
  };

  // Stock Actions
  const adjustStock = (productId, delta, reason = 'Manual adjustment') => {
    setState((prev) => {
      let targetName = '';
      const updatedProducts = prev.products.map((p) => {
        if (p.id !== productId) return p;
        targetName = p.name;
        const nextStock = Math.max(0, Number(p.stock) + delta);
        return {
          ...p,
          stock: nextStock,
          status: nextStock === 0 ? 'Out of Stock' : p.status === 'Out of Stock' ? 'Active' : p.status,
        };
      });
      const logEntry = {
        id: `log-${Date.now()}`,
        productName: targetName,
        change: delta > 0 ? `+${delta}` : `${delta}`,
        reason,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      return {
        ...prev,
        products: updatedProducts,
        stockLogs: [logEntry, ...prev.stockLogs].slice(0, 20),
      };
    });
    showToast(`Stock updated (${delta > 0 ? `+${delta}` : delta} units)`);
  };

  // Category Actions
  const saveCategory = (catData, editId = null) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          categories: prev.categories.map((c) => (c.id === editId ? { ...c, ...catData } : c)),
        };
      }
      const slug = catData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return {
        ...prev,
        categories: [
          ...prev.categories,
          { ...catData, id: `cat-${Date.now()}`, slug },
        ],
      };
    });
    showToast(editId ? 'Category updated' : 'Category created');
  };

  const deleteCategory = (id) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    showToast('Category deleted');
  };

  // Customer Actions
  const toggleCustomerStatus = (id) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Blocked' : 'Active' } : c
      ),
    }));
    showToast('Customer status updated');
  };

  const addCustomer = (data) => {
    setState((prev) => ({
      ...prev,
      customers: [
        {
          id: `cust-${Date.now()}`,
          joined: new Date().toISOString().slice(0, 10),
          ordersCount: 0,
          totalSpent: 0,
          status: 'Active',
          ...data,
        },
        ...prev.customers,
      ],
    }));
    showToast('Customer added');
  };

  // Order Actions
  const updateOrderStatus = (orderId, nextStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    }));
    addNotification('Order Status Update', `Order #${orderId} updated to ${nextStatus}.`);
    showToast(`Order #${orderId} marked as ${nextStatus}`);
  };

  const updateOrderPaymentStatus = (orderId, nextPayment) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: nextPayment } : o
      ),
    }));
    addNotification('Payment Confirmation', `Order #${orderId} payment marked ${nextPayment}.`);
    showToast(`Payment status updated to ${nextPayment}`);
  };

  // Coupons Actions
  const addCoupon = (coupon) => {
    setState((prev) => ({
      ...prev,
      coupons: [{ id: `cpn-${Date.now()}`, uses: 0, ...coupon }, ...prev.coupons],
    }));
    addNotification('Promotional Notification', `Coupon ${coupon.code} published.`);
    showToast(`Coupon ${coupon.code} created`);
  };

  const toggleCouponStatus = (id) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' } : c
      ),
    }));
    showToast('Coupon status updated');
  };

  const deleteCoupon = (id) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== id),
    }));
    showToast('Coupon deleted');
  };

  // Notifications & Settings
  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (updates) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
      adminSession: prev.adminSession
        ? { ...prev.adminSession, name: updates.adminName || prev.adminSession.name }
        : null,
    }));
    showToast('Store settings saved');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      customers: INITIAL_CUSTOMERS,
      orders: INITIAL_ORDERS,
      coupons: INITIAL_COUPONS,
      notifications: INITIAL_NOTIFICATIONS,
      stockLogs: INITIAL_STOCK_LOGS,
      settings: DEFAULT_SETTINGS,
      registeredUsers: [
        {
          id: 'user-demo',
          name: 'Sadhana Shrestha',
          email: 'customer@poshak.com',
          password: 'password123',
        },
      ],
      adminSession: state.adminSession,
      customerSession: state.customerSession,
    });
    showToast('Demo data restored to defaults');
  };

  return (
    <StoreContext.Provider
      value={{
        ...state,
        toast,
        showToast,
        loginAdmin,
        logoutAdmin,
        loginCustomer,
        socialLoginCustomer,
        registerCustomer,
        logoutCustomer,
        saveProduct,
        deleteProduct,
        adjustStock,
        saveCategory,
        deleteCategory,
        toggleCustomerStatus,
        addCustomer,
        updateOrderStatus,
        updateOrderPaymentStatus,
        addCoupon,
        toggleCouponStatus,
        deleteCoupon,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
      {toast && (
        <div className="toast-banner" role="status">
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#C5935A',
              display: 'inline-block',
            }}
          />
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}
