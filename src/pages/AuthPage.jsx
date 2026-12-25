import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';
import { handleMediaError, pageMedia } from '../config/pageMedia';
import { dashboardPathForRole } from '../utils/farmHelpers';
import { ThemeToggle } from '../components/ui';

export default function AuthPage({ initialMode = 'signin' }) {
  const { firebaseUser, userProfile, roleType, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && firebaseUser && roleType !== 'guest') {
      navigate(dashboardPathForRole(userProfile?.role), { replace: true });
    }
  }, [firebaseUser, userProfile, roleType, loading, navigate]);

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col bg-[#F7FAF8] text-[#0D2117] dark:bg-[#080E0B] dark:text-white">
      {/* Blurred Sunlit / Dark Cover Backdrop */}
      <img
        src={pageMedia.homeHero.src}
        onError={handleMediaError(pageMedia.homeHero)}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center blur-md scale-110 select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#F7FAF8]/78 via-[#F7FAF8]/72 to-[#F7FAF8]/85 dark:from-[#080E0B]/88 dark:via-[#080E0B]/82 dark:to-[#080E0B]/92 pointer-events-none"
      />

      {/* Top Bar */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-white/92 hover:bg-white border border-[#DCE6E0] text-[#0D2117] shadow-sm dark:bg-[#111E17]/90 dark:hover:bg-[#111E17] dark:border-[#1E3529] dark:text-white px-3.5 py-2 text-xs font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#0F764A] dark:text-[#10B981]" strokeWidth={1.75} />
          Back to Website
        </Link>
        <ThemeToggle variant="glass" />
      </div>

      {/* Centered Floating Auth Card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white/96 border border-[#DCE6E0] text-[#0D2117] dark:bg-[#111E17]/95 dark:border-[#1E3529] dark:text-white shadow-2xl p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Wimalasooriya Farms"
              className="w-11 h-11 rounded-full border border-[#DCE6E0] dark:border-[#1E3529] object-cover"
            />
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                Wimalasooriya Farms
              </div>
              <h1 className="font-heading text-xl font-bold text-[#0D2117] dark:text-white">
                {initialMode === 'signup' ? 'Create Partner Account' : 'Partner Portal Sign In'}
              </h1>
            </div>
          </div>

          <AuthForm
            initialMode={initialMode}
            onModeChange={(next) => {
              if (next === 'signup') navigate('/register', { replace: true });
              if (next === 'signin') navigate('/login', { replace: true });
            }}
          />

          <div className="pt-3 border-t border-[#DCE6E0] dark:border-[#1E3529] text-center text-[11px] text-[#4B5E54] dark:text-white/55">
            Commercial Shop &bull; Stakeholder Equity &bull; Admin Command Center
          </div>
        </div>
      </div>
    </div>
  );
}
