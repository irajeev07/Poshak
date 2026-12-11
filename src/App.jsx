import { useEffect, useState } from 'react';
import { StoreProvider } from './context/StoreContext';
import { useStore } from './context/useStore';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { CustomerHome } from './pages/auth/CustomerHome';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

function getRouteFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (['login', 'register', 'admin-login', 'admin', 'account'].includes(hash)) {
    return hash;
  }
  return 'login';
}

function AppRouter() {
  const { adminSession } = useStore();
  const [route, setRoute] = useState(getRouteFromHash);

  useEffect(() => {
    const onHashChange = () => setRoute(getRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute) => {
    window.location.hash = `#/${nextRoute}`;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (route === 'admin') {
    if (!adminSession) {
      return <AdminLoginPage onNavigate={navigate} />;
    }
    return <AdminLayout onNavigate={navigate} />;
  }

  if (route === 'admin-login') {
    return <AdminLoginPage onNavigate={navigate} />;
  }

  if (route === 'register') {
    return <RegisterPage onNavigate={navigate} />;
  }

  if (route === 'account') {
    return <CustomerHome onNavigate={navigate} />;
  }

  return <LoginPage onNavigate={navigate} />;
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
