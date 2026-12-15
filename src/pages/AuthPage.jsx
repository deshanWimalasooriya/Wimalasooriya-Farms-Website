import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';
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
    <div className="min-h-screen bg-[#F8F8F5] dark:bg-[#0E1110] text-[#111827] dark:text-[#F3F4F6] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#525856] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          Back to Wimalasooriya Farms
        </Link>
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Editorial Summary */}
          <div className="lg:col-span-6 rounded-2xl bg-[#1B3B2B] dark:bg-[#161B19] border border-[#1B3B2B] dark:border-[#262E2B] p-8 sm:p-10 text-white flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.png"
                  alt="Wimalasooriya Farms"
                  className="w-10 h-10 rounded-full border border-white/25 object-cover"
                />
                <div>
                  <div className="font-heading text-base font-extrabold">
                    Wimalasooriya Farms
                  </div>
                  <div className="text-xs text-white/75">
                    Matale, Wilgamuwa &bull; Enterprise Portal
                  </div>
                </div>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold leading-tight">
                Direct Poultry Supply &amp; Partner Portal Access
              </h1>
              <p className="text-sm text-white/80 leading-relaxed">
                Sign in or create an account to access your Commercial Shop wholesale ordering
                dashboard, Stakeholder equity analytics, or Farm Admin Console.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/15 text-xs text-white/90">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" strokeWidth={1.75} />
                <span>Live Firebase egg rate sync &amp; instant order tracking</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-emerald-300 shrink-0" strokeWidth={1.75} />
                <span>Automated 100 + 1 Free My Egg Bag &amp; 4 octagonal VIP badges</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" strokeWidth={1.75} />
                <span>Role-based Firebase security for Shops, Shareholders &amp; Admins</span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-7 sm:p-9 flex flex-col justify-center space-y-5">
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-[#12231B] dark:text-[#F9FAFB]">
                {initialMode === 'signup' ? 'Create Partner Account' : 'Portal Sign In'}
              </h2>
              <p className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                Admin Command Center &bull; Commercial Shop &bull; Stakeholder Portal
              </p>
            </div>

            <AuthForm
              initialMode={initialMode}
              onModeChange={(next) => {
                if (next === 'signup') navigate('/register', { replace: true });
                if (next === 'signin') navigate('/login', { replace: true });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
