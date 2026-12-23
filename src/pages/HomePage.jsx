import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CircleDot,
  Package,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribeDoc } from '../services/farmService';
import {
  dashboardPathForRole,
  formatInt,
  formatLkr,
  getLoyaltyProgress,
} from '../utils/farmHelpers';
import { LoyaltyBadgeSvg } from '../components/LoyaltyBadges';
import ShopMap from '../components/ShopMap';

export default function HomePage() {
  const { firebaseUser, userProfile, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const [farmSettings, setFarmSettings] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [coverBgSrc, setCoverBgSrc] = useState('/cover_phot.jpeg');

  const showAdminApps = !loading && Boolean(firebaseUser) && isAdmin === true;

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_settings', 'main_settings'], setFarmSettings, () => {}),
      subscribeDoc(['farm_metrics', 'current'], setMetrics, () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const unitEggPrice = Number(farmSettings?.unitEggPrice ?? metrics?.unitEggPrice ?? 40);
  const dashTarget = dashboardPathForRole(userProfile?.role);
  const lifetimeEggs = Number(userProfile?.lifetimeEggsPurchased || 0);
  const loyaltyPoints = Number(userProfile?.loyaltyPoints || lifetimeEggs);
  const eggBagBalance = Number(userProfile?.eggBagBalance || 0);
  const { currentTier, nextTier, progressPercent } = getLoyaltyProgress(
    lifetimeEggs,
    userProfile?.loyaltyTier
  );

  const highlights = [
    {
      icon: Package,
      title: '100 + 1 Free',
      sub: 'My Egg Bag Bonus',
    },
    {
      icon: Truck,
      title: 'GPS Dispatched',
      sub: 'Route-Tracked Fleet',
    },
    {
      icon: Award,
      title: '4 VIP Tiers',
      sub: 'Bronze to Platinum',
    },
    {
      icon: CircleDot,
      title: 'Instant Points',
      sub: 'Every Order Rewarded',
    },
  ];

  return (
    <div className="pb-16">
      {/* Full-Width Editorial Hero Cover */}
      <section className="relative w-full overflow-hidden min-h-[580px] lg:min-h-[650px] flex items-center pt-14 pb-20 lg:py-20">
        {/* Background Cover Image */}
        <img
          src={coverBgSrc}
          onError={() => {
            if (coverBgSrc !== '/cover_photo.jpeg') {
              setCoverBgSrc('/cover_photo.jpeg');
            }
          }}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt="Wimalasooriya Farms aerial commercial poultry estate in Matale, Sri Lanka"
          className="absolute inset-0 w-full h-full object-cover object-[65%_center] scale-[1.04] select-none pointer-events-none"
        />

        {/* Smart Directional Readability Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 max-md:bg-[#0C2017]/82 max-md:dark:bg-[#09120E]/88 md:bg-gradient-to-r md:from-[#0C2017]/92 md:via-[#112A1E]/82 md:to-[#0C2017]/65 md:dark:from-[#09120E]/95 md:dark:via-[#0D1914]/86 md:dark:to-[#09120E]/75 backdrop-blur-[1px] pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Crisp Enterprise Copy & CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-emerald-200/90 text-xs font-semibold tracking-widest uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" />
                MATALE, WILGAMUWA &bull; DIGITALLY AUDITED POULTRY ENTERPRISE
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-white leading-[1.06] drop-shadow-sm">
                Direct Poultry Supply, Scaled for Enterprise.
              </h1>

              <p className="text-base sm:text-[17px] text-stone-200 max-w-xl leading-relaxed">
                Directly supplying high-yield commercial egg consignments from our Matale and
                Wilgamuwa hubs. Fully traceable, digitally audited, and dispatched daily via our
                GPS-tracked fleet to commercial retail partners island-wide.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate(firebaseUser ? dashTarget : '/login')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white text-[#143A29] hover:bg-[#F3F4F2] font-semibold px-5 py-3 text-sm shadow-sm transition cursor-pointer"
                >
                  {firebaseUser ? 'Go to My Portal' : 'Sign In to Portal'}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>

                <Link
                  to="/apps"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/30 backdrop-blur-sm font-semibold px-5 py-3 text-sm transition"
                >
                  <Smartphone className="w-4 h-4 text-emerald-200" strokeWidth={1.75} />
                  {showAdminApps ? 'Download Android Apps' : 'Download Android App'}
                </Link>
              </div>
            </div>

            {/* Right Column: Crisp Farm Feature Card + Floating Benchmark */}
            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 dark:border-[#262E2B] shadow-2xl bg-[#162920]">
                <img
                  src="/farm-hero.jpeg"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  alt="Wimalasooriya Farms modular commercial layer sheds and feed silos in the Matale hills, Sri Lanka"
                  className="w-full h-full object-cover object-center block"
                />

                {/* Subtle Bottom-Left Vignette */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-transparent pointer-events-none"
                />

                {/* Floating Live Wholesale Benchmark Card */}
                <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5 max-w-[280px] sm:max-w-[310px] w-[calc(100%-2rem)] bg-white/95 dark:bg-[#161B19]/95 backdrop-blur-md border border-white/50 dark:border-[#262E2B] shadow-xl rounded-xl p-3.5 sm:p-5 z-10">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16A34A]" />
                    </span>
                    LIVE WHOLESALE BENCHMARK
                  </div>
                  <div className="mt-1 sm:mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-heading text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
                      {formatLkr(unitEggPrice)}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-[#525856] dark:text-[#9CA3AF]">
                      / Egg
                    </span>
                  </div>
                  <div className="mt-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[11px] font-medium text-[#111827] dark:text-[#E5E7EB]">
                      Live Sync &bull; Firebase Connected
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] text-[#525856] dark:text-[#9CA3AF]">
                    Wilgamuwa Central Hub &bull; Verified Rate
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal 4-Column Highlights Card (Clean Overlap Transition) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 pb-12">
        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] shadow-md grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7E2] dark:divide-[#262E2B]">
          {highlights.map((item) => (
            <div key={item.title} className="px-6 py-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC] shrink-0">
                <item.icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <div className="font-heading text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                  {item.title}
                </div>
                <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-0.5">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Preview Cards Section: Wholesale Supply & Live Logistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#12231B] dark:text-[#F9FAFB]">
              Wholesale Supply &amp; Live Logistics
            </h2>
            <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-1">
              Real-time dispatch, transparent pricing, and direct farm fulfillment.
            </p>
          </div>
          <Link
            to="/wholesale"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B2B] dark:text-[#86EFAC] hover:underline"
          >
            Explore Supply Network
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Preview: Live Fleet & Dispatch Tracking */}
          <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 flex flex-col justify-between gap-5">
            <div className="grid sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-6 space-y-3">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                    Live Fleet &amp; Dispatch Tracking
                  </h3>
                  <p className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-0.5">
                    Matale &rarr; Island-Wide Routes
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-[#9CA3AF]">Central Hub</span>
                    <span className="font-semibold text-[#111827] dark:text-white">
                      Wilgamuwa, Matale
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-[#9CA3AF]">Minimum Order</span>
                    <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                      50 Eggs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-[#9CA3AF]">Status</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                      Active Daily Dispatch
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-6">
                <ShopMap shops={[]} heightClass="h-[190px]" />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-between">
              <span className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                Calculate tray pricing &amp; inspect delivery corridors
              </span>
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC] hover:underline whitespace-nowrap"
              >
                View Full Page
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          {/* Right Preview: Loyalty Account Status */}
          <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 flex flex-col justify-between gap-5">
            {firebaseUser ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LoyaltyBadgeSvg tier={currentTier.key} size={52} />
                    <div>
                      <h3 className="font-heading text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                        Loyalty Account Status
                      </h3>
                      <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                        {userProfile?.shopName || userProfile?.name || firebaseUser.email} &bull;{' '}
                        <span className="font-semibold text-[#1B3B2B] dark:text-[#86EFAC]">
                          {currentTier.name}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-heading text-lg font-extrabold text-[#111827] dark:text-white tabular-nums">
                      {formatInt(loyaltyPoints)} pts
                    </div>
                    <div className="text-[11px] text-[#16A34A] font-semibold tabular-nums">
                      {formatInt(eggBagBalance)} Free Eggs
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#111827] dark:text-white">
                      {nextTier ? `Progress to ${nextTier.name}` : 'Maximum VIP Tier Unlocked'}
                    </span>
                    <span className="font-bold text-[#1B3B2B] dark:text-[#86EFAC] tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1B3B2B] dark:bg-[#2E6F40]"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                      Loyalty Account Status
                    </h3>
                    <p className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-0.5">
                      4 Octagonal VIP Tiers &amp; 100 + 1 Free My Egg Bag
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[11px] font-semibold text-[#1B3B2B] dark:text-[#86EFAC]">
                    Auto-Credited
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {['bronze', 'silver', 'gold', 'platinum'].map((t) => (
                    <div
                      key={t}
                      className="rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] p-3 flex flex-col items-center text-center"
                    >
                      <LoyaltyBadgeSvg tier={t} size={42} />
                      <span className="text-[11px] font-bold capitalize text-[#111827] dark:text-white mt-1.5">
                        {t}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-between">
              <span className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                View tier thresholds, badges &amp; Egg Bag rules
              </span>
              <Link
                to="/loyalty"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC] hover:underline whitespace-nowrap"
              >
                View Full Page
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
