import { useInternetIdentity } from './hooks/useInternetIdentity';
import MarketingHome from './pages/MarketingHome';
import AdminLeads from './pages/AdminLeads';
import SiteLayout from './components/layout/SiteLayout';

export default function App() {
  const { identity } = useInternetIdentity();
  
  // Simple hash-based routing
  const hash = window.location.hash;
  const isAdminRoute = hash === '#/admin';

  return (
    <SiteLayout>
      {isAdminRoute ? <AdminLeads /> : <MarketingHome />}
    </SiteLayout>
  );
}
