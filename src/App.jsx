import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { RequireRole } from './components/RouteGuards';
import PublicLayout from './components/PublicLayout';
import AdminLayout from './components/AdminLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import WholesalePage from './pages/WholesalePage';
import LoyaltyPage from './pages/LoyaltyPage';
import AppsPage from './pages/AppsPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import CustomerPortalPage from './pages/CustomerPortalPage';
import ShareholderPortalPage from './pages/ShareholderPortalPage';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminFlockPage from './pages/admin/AdminFlockPage';
import AdminFinancePage from './pages/admin/AdminFinancePage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminFleetPage from './pages/admin/AdminFleetPage';
import AdminTeamPage from './pages/admin/AdminTeamPage';
import AdminShareholdersPage from './pages/admin/AdminShareholdersPage';
import AdminChatPage from './pages/admin/AdminChatPage';
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

const PAGE_TITLES = {
  '/': 'Wimalasooriya Farms — Direct Poultry Supply, Wholesale & Equity Platform',
  '/about': 'About — Wimalasooriya Farms',
  '/wholesale': 'Wholesale Supply — Wimalasooriya Farms',
  '/loyalty': 'Loyalty Rewards — Wimalasooriya Farms',
  '/rewards': 'Loyalty Rewards — Wimalasooriya Farms',
  '/apps': 'Mobile Apps — Wimalasooriya Farms',
  '/mobile-app': 'Mobile App — Wimalasooriya Farms',
  '/contact': 'Contact — Wimalasooriya Farms',
  '/login': 'Partner Sign In — Wimalasooriya Farms',
  '/register': 'Create Account — Wimalasooriya Farms',
  '/customer': 'Commercial Shop Portal — Wimalasooriya Farms',
  '/shareholder': 'Stakeholder Equity Portal — Wimalasooriya Farms',
  '/admin': 'Admin Console — Wimalasooriya Farms',
};

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (pathname.startsWith('/admin')) {
      document.title = PAGE_TITLES['/admin'];
    } else {
      document.title = PAGE_TITLES[pathname] || PAGE_TITLES['/'];
    }
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <RouteEffects />
            <Routes>
              {/* Public Multi-Page Routes */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <HomePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/about"
                element={
                  <PublicLayout>
                    <AboutPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/wholesale"
                element={
                  <PublicLayout>
                    <WholesalePage />
                  </PublicLayout>
                }
              />
              <Route
                path="/loyalty"
                element={
                  <PublicLayout>
                    <LoyaltyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/rewards"
                element={
                  <PublicLayout>
                    <LoyaltyPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/apps"
                element={
                  <PublicLayout>
                    <AppsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/mobile-app"
                element={
                  <PublicLayout>
                    <AppsPage />
                  </PublicLayout>
                }
              />
              <Route
                path="/contact"
                element={
                  <PublicLayout>
                    <ContactPage />
                  </PublicLayout>
                }
              />

              {/* Auth Routes */}
              <Route path="/login" element={<AuthPage initialMode="signin" />} />
              <Route path="/register" element={<AuthPage initialMode="signup" />} />
              <Route path="/auth" element={<Navigate to="/login" replace />} />

              {/* Protected Role Portals */}
              <Route
                path="/customer"
                element={
                  <RequireRole allowed={['customer', 'admin']}>
                    <CustomerPortalPage />
                  </RequireRole>
                }
              />

              <Route
                path="/shareholder"
                element={
                  <RequireRole allowed={['shareholder', 'admin']}>
                    <ShareholderPortalPage />
                  </RequireRole>
                }
              />

              <Route
                path="/admin"
                element={
                  <RequireRole allowed={['admin']}>
                    <AdminLayout />
                  </RequireRole>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="flock" element={<AdminFlockPage />} />
                <Route path="finance" element={<AdminFinancePage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="fleet" element={<AdminFleetPage />} />
                <Route path="team" element={<AdminTeamPage />} />
                <Route path="shareholders" element={<AdminShareholdersPage />} />
                <Route path="chat" element={<AdminChatPage />} />
                <Route path="inquiries" element={<AdminInquiriesPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
