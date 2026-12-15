import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPathForRole } from '../utils/farmHelpers';

export function RequireRole({ allowed, children }) {
  const { firebaseUser, userProfile, roleType, loading, isFirebaseConfigured } = useAuth();
  const location = useLocation();

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F8F5] dark:bg-[#0E1110]">
        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-8 max-w-md text-center">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-700 dark:text-amber-400 mx-auto mb-3">
            <ShieldAlert className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-heading text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            Firebase Not Configured
          </h2>
          <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-2">
            Add your Firebase Web App keys to <code>.env</code> to enable protected portals.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F5] dark:bg-[#0E1110]">
        <div className="w-9 h-9 rounded-full border-[3px] border-[#1B3B2B] dark:border-[#2E6F40] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!firebaseUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowed.includes(roleType)) {
    return children;
  }

  const target = dashboardPathForRole(userProfile?.role);
  if (target !== location.pathname) {
    return <Navigate to={target} replace />;
  }

  return <Navigate to="/" replace />;
}
