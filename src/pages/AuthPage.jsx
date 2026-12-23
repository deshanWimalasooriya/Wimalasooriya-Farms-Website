import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';
import { dashboardPathForRole } from '../utils/farmHelpers';
import { ThemeToggle } from '../components/ui';

export default function AuthPage({ initialMode = 'signin' }) {
  const { firebaseUser, userProfile, roleType, loading } = useAuth();
  const navigate = useNavigate();
  const [bgSrc, setBgSrc] = useState('/cover_phot.jpeg');

  useEffect(() => {
    if (!loading && firebaseUser && roleType !== 'guest') {
      navigate(dashboardPathForRole(userProfile?.role), { replace: true });
    }
  }, [firebaseUser, userProfile, roleType, loading, navigate]);

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col bg-[#0B120E] text-white">
      {/* Blurred Dark-Scrimmed Cover Backdrop */}
      <img
        src={bgSrc}
        onError={() => {
          if (bgSrc !== '/cover_photo.jpeg') setBgSrc('/cover_photo.jpeg');
        }}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center blur-md scale-110 select-none pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0B120E]/88 via-[#0B120E]/82 to-[#0B120E]/92 pointer-events-none"
      />

      {/* Top Bar */}
      <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 px-3.5 py-2 text-xs font-semibold text-white transition"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          Back to Website
        </Link>
        <ThemeToggle variant="glass" />
      </div>

      {/* Centered Floating Auth Card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white/95 border border-[#E3E7E1] text-[#111827] dark:bg-[#121C16]/85 dark:backdrop-blur-2xl dark:border-white/15 dark:text-white shadow-2xl p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Wimalasooriya Farms"
              className="w-11 h-11 rounded-full border border-[#E3E7E1] dark:border-white/20 object-cover"
            />
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
                Wimalasooriya Farms
              </div>
              <h1 className="font-heading text-xl font-bold text-[#111827] dark:text-white">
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

          <div className="pt-3 border-t border-[#E3E7E1] dark:border-white/10 text-center text-[11px] text-[#525856] dark:text-white/55">
            Commercial Shop &bull; Stakeholder Equity &bull; Admin Command Center
          </div>
        </div>
      </div>
    </div>
  );
}
