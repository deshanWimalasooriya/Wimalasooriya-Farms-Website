import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CircleDot,
  Package,
  Smartphone,
  TrendingUp,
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

export default function HomePage() {
  const { firebaseUser, userProfile, isAdmin, isShareholder, loading } = useAuth();
  const navigate = useNavigate();

  const [farmSettings, setFarmSettings] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [coverBgSrc, setCoverBgSrc] = useState('/cover_phot.jpeg');

  const showMultipleApps = !loading && Boolean(firebaseUser) && (isAdmin || isShareholder);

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
    <div className="pb-20">
      {/* Full-Bleed Atmospheric Dark-Glass Hero */}
      <section className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-24 sm:pt-28 pb-6">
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
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Directional Left-to-Right & Vertical Readability Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none"
        />

        {/* Hero Main Content Row */}
        <div className="relative z-10 flex-1 flex items-center w-full">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            <div className="grid lg:grid-cols-12 gap-10 items-end">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1E2B23]/70 backdrop-blur-sm border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/85">
                  <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
                  MATALE, WILGAMUWA &bull; DIGITALLY AUDITED POULTRY ENTERPRISE
                </div>

                <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white">
                  Direct Poultry Supply, Scaled for Enterprise.
                </h1>

                <p className="text-base sm:text-[17px] text-white/80 max-w-lg mt-4 leading-relaxed">
                  Directly supplying high-yield commercial egg consignments from our Matale and
                  Wilgamuwa hubs. Fully traceable, digitally audited, and dispatched daily via our
                  GPS-tracked fleet to commercial retail partners island-wide.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(firebaseUser ? dashTarget : '/login')}
                    className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-[#EDF2EE] text-[#101C15] font-semibold px-6 py-3.5 text-sm shadow-lg transition-all cursor-pointer"
                  >
                    {firebaseUser ? 'Go to My Portal' : 'Sign In to Portal'}
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>

                  <Link
                    to="/apps"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/18 backdrop-blur-md border border-white/20 text-white font-semibold px-6 py-3.5 text-sm transition-all"
                  >
                    <Smartphone className="w-4 h-4 text-white/90" strokeWidth={1.75} />
                    {showMultipleApps ? 'Download Android Apps' : 'Download Android App'}
                  </Link>
                </div>
              </div>

              {/* Right Column: Bottom-Right Dark Glass Live Benchmark Card */}
              <div className="lg:col-span-5 flex lg:justify-end lg:self-end">
                <div className="max-w-[340px] w-full lg:ml-auto lg:self-end rounded-2xl bg-[#161F1A]/75 backdrop-blur-xl border border-white/15 p-5 text-white shadow-2xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-white/75">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]" />
                      </span>
                      LIVE WHOLESALE BENCHMARK
                    </div>
                    <span className="text-[10px] font-semibold bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full text-white/90 whitespace-nowrap">
                      FIREBASE CONNECTED
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-bold tabular-nums text-white">
                      {formatLkr(unitEggPrice)}
                    </span>
                    <span className="text-sm font-medium text-white/75">/ Egg</span>
                    <TrendingUp className="w-4 h-4 text-[#22C55E] ml-0.5" strokeWidth={2} />
                  </div>

                  <div className="mt-2.5 space-y-0.5 text-xs text-white/70">
                    <div>Live Sync &bull; Matale &amp; Wilgamuwa Hubs</div>
                    <div>Wilgamuwa Central Hub &bull; Verified Rate</div>
                  </div>

                  <div className="border-t border-white/15 mt-4 pt-3 flex items-center justify-between gap-2 text-[11px] text-white/70">
                    <span>
                      Daily Fleet Dispatch:{' '}
                      <strong className="text-white font-semibold">Active</strong>
                    </span>
                    <span>
                      Updated: <strong className="text-white font-semibold">Just Now</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Floating Dark-Glass Trust Bar */}
        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto mb-2 sm:mb-4 rounded-2xl bg-[#111A15]/75 backdrop-blur-xl border border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            {highlights.map((item) => (
              <div key={item.title} className="px-5 py-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white/90 shrink-0">
                  <item.icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-white">{item.title}</div>
                  <div className="text-xs text-white/65 mt-0.5">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Below-the-Fold Sections on Obsidian Forest / Warm Alabaster Canvas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
              Enterprise Operations
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#12231B] dark:text-white mt-1">
              Wholesale Supply &amp; Live Logistics
            </h2>
            <p className="text-sm text-[#525856] dark:text-white/70 mt-1">
              Real-time dispatch, transparent pricing, and direct farm fulfillment.
            </p>
          </div>
          <Link
            to="/wholesale"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B2B] dark:text-emerald-400 hover:underline"
          >
            Explore Supply Network
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Showcase: /farm-hero.jpeg + Live Fleet & Dispatch Summary */}
          <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 flex flex-col justify-between gap-5">
            <div className="grid sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-6 space-y-3">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                    Live Fleet &amp; Dispatch Tracking
                  </h3>
                  <p className="text-xs text-[#525856] dark:text-white/65 mt-0.5">
                    Matale &rarr; Island-Wide Routes
                  </p>
                </div>

                <div className="rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-white/60">Central Hub</span>
                    <span className="font-semibold text-[#111827] dark:text-white">
                      Wilgamuwa, Matale
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-white/60">Minimum Order</span>
                    <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                      50 Eggs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#525856] dark:text-white/60">Status</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A] dark:text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                      Active Daily Dispatch
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-6">
                <div className="rounded-xl overflow-hidden border border-[#E3E7E1] dark:border-white/12">
                  <img
                    src="/farm-hero.jpeg"
                    loading="lazy"
                    decoding="async"
                    alt="Wimalasooriya Farms modular commercial layer sheds and feed silos in the Matale hills, Sri Lanka"
                    className="w-full h-[185px] object-cover object-center block"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E3E7E1] dark:border-white/10 flex items-center justify-between">
              <span className="text-xs text-[#525856] dark:text-white/60">
                Calculate tray pricing &amp; inspect delivery corridors
              </span>
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B3B2B] dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                View Full Page
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          {/* Right Preview: Loyalty Account Status */}
          <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 flex flex-col justify-between gap-5">
            {firebaseUser ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LoyaltyBadgeSvg tier={currentTier.key} size={52} />
                    <div>
                      <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                        Loyalty Account Status
                      </h3>
                      <p className="text-xs text-[#525856] dark:text-white/65">
                        {userProfile?.shopName || userProfile?.name || firebaseUser.email} &bull;{' '}
                        <span className="font-semibold text-[#1B3B2B] dark:text-emerald-400">
                          {currentTier.name}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-heading text-lg font-extrabold text-[#111827] dark:text-white tabular-nums">
                      {formatInt(loyaltyPoints)} pts
                    </div>
                    <div className="text-[11px] text-[#16A34A] dark:text-emerald-400 font-semibold tabular-nums">
                      {formatInt(eggBagBalance)} Free Eggs
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#111827] dark:text-white">
                      {nextTier ? `Progress to ${nextTier.name}` : 'Maximum VIP Tier Unlocked'}
                    </span>
                    <span className="font-bold text-[#1B3B2B] dark:text-emerald-400 tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white border border-[#E3E7E1] dark:bg-white/10 dark:border-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1B3B2B] dark:bg-emerald-400"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                      Loyalty Account Status
                    </h3>
                    <p className="text-xs text-[#525856] dark:text-white/65 mt-0.5">
                      4 Octagonal VIP Tiers &amp; 100 + 1 Free My Egg Bag
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300 text-[11px] font-semibold">
                    Auto-Credited
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {['bronze', 'silver', 'gold', 'platinum'].map((t) => (
                    <div
                      key={t}
                      className="rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-3 flex flex-col items-center text-center"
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

            <div className="pt-4 border-t border-[#E3E7E1] dark:border-white/10 flex items-center justify-between">
              <span className="text-xs text-[#525856] dark:text-white/60">
                View tier thresholds, badges &amp; Egg Bag rules
              </span>
              <Link
                to="/loyalty"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B3B2B] dark:text-emerald-400 hover:underline whitespace-nowrap"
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
