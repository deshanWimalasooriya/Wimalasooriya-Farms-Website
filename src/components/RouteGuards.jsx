import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardPathForRole } from '../utils/farmHelpers';

export function RequireRole({ allowed, children }) {
  const { firebaseUser, userProfile, roleType, loading, isFirebaseConfigured } = useAuth();
  const location = useLocation();

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7FAF8] dark:bg-[#080E0B]">
        <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-8 max-w-md text-center">
          <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] border border-[#D97706]/25 text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B] flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-heading text-lg font-bold text-[#0D2117] dark:text-white">
            Firebase Not Configured
          </h2>
          <p className="text-sm text-[#4B5E54] dark:text-white/65 mt-2">
            Add your Firebase Web App keys to <code>.env</code> to enable protected portals.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7FAF8] dark:bg-[#080E0B]">
        <div className="w-9 h-9 rounded-full border-[3px] border-[#0F764A] dark:border-[#10B981] border-t-transparent animate-spin" />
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
