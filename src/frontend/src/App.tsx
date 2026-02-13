import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import MarketingHome from './pages/MarketingHome';
import AdminLeads from './pages/AdminLeads';
import SiteLayout from './components/layout/SiteLayout';

export default function App() {
  const { identity } = useInternetIdentity();
  
  // Reactive hash-based routing
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Check if hash starts with #/admin (supports #/admin, #/admin/..., #/admin?...)
  const isAdminRoute = hash.startsWith('#/admin');

  return (
    <SiteLayout>
      {isAdminRoute ? <AdminLeads /> : <MarketingHome />}
    </SiteLayout>
  );
}
