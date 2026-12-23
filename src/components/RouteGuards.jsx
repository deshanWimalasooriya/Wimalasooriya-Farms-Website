import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPathForRole } from '../utils/farmHelpers';

export function RequireRole({ allowed, children }) {
  const { firebaseUser, userProfile, roleType, loading, isFirebaseConfigured } = useAuth();
  const location = useLocation();

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F8F5] dark:bg-[#0B120E]">
        <div className="rounded-2xl bg-white border border-[#E3E7E1] dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-8 max-w-md text-center">
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 dark:bg-[#D6B265]/15 dark:border-[#D6B265]/30 dark:text-[#D6B265] flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-heading text-lg font-bold text-[#111827] dark:text-white">
            Firebase Not Configured
          </h2>
          <p className="text-sm text-[#525856] dark:text-white/65 mt-2">
            Add your Firebase Web App keys to <code>.env</code> to enable protected portals.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F8F5] dark:bg-[#0B120E]">
        <div className="w-9 h-9 rounded-full border-[3px] border-[#1B3B2B] dark:border-emerald-400 border-t-transparent animate-spin" />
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
