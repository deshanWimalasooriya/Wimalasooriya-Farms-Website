import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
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
import FarmStoryScroll from '../components/home/FarmStoryScroll';
import { handleMediaError, pageMedia } from '../config/pageMedia';

const MotionImg = motion.img;

export default function HomePage() {
  const { firebaseUser, userProfile, isAdmin, isShareholder, loading } = useAuth();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const heroRef = useRef(null);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScrollProgress, [0, 1], ['0%', '14%']);
  const heroImageScale = useTransform(heroScrollProgress, [0, 1], [1.02, 1.1]);

  const [farmSettings, setFarmSettings] = useState(null);
  const [metrics, setMetrics] = useState(null);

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
      {/* Full-Bleed Sunlit Farm Hero */}
      <section
        ref={heroRef}
        className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden pt-24 sm:pt-28 pb-6"
      >
        <MotionImg
          src={pageMedia.homeHero.src}
          onError={handleMediaError(pageMedia.homeHero)}
          style={{
            y: prefersReducedMotion ? 0 : heroImageY,
            scale: prefersReducedMotion ? 1 : heroImageScale,
          }}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt={pageMedia.homeHero.alt}
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none will-change-transform"
        />

        {/* Intentional Text-Side Readability Scrim (Bright Natural Sunlight Preserved on Right) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#091811]/75 via-[#091811]/38 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#091811]/45 via-transparent to-transparent pointer-events-none"
        />

        {/* Hero Main Content Row */}
        <div className="relative z-10 flex-1 flex items-center w-full">
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
            <div className="grid lg:grid-cols-12 gap-10 items-end">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0D2117] shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
                  MATALE, WILGAMUWA &bull; DIGITALLY AUDITED POULTRY ENTERPRISE
                </div>

                <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm">
                  Direct Poultry Supply, Scaled for Enterprise.
                </h1>

                <p className="text-base sm:text-[17px] text-white/90 max-w-lg mt-4 leading-relaxed">
                  Directly supplying high-yield commercial egg consignments from our Matale and
                  Wilgamuwa hubs. Fully traceable, digitally audited, and dispatched daily via our
                  GPS-tracked fleet to commercial retail partners island-wide.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(firebaseUser ? dashTarget : '/login')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white font-semibold px-6 py-3.5 text-sm shadow-lg shadow-[#0F764A]/25 hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    {firebaseUser ? 'Go to My Portal' : 'Sign In to Portal'}
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>

                  <Link
                    to="/apps"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/92 hover:bg-white backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] font-semibold px-6 py-3.5 text-sm shadow-md transition-all"
                  >
                    <Smartphone className="w-4 h-4 text-[#0F764A]" strokeWidth={1.75} />
                    {showMultipleApps ? 'Download Android Apps' : 'Download Android App'}
                  </Link>
                </div>
              </div>

              {/* Right Column: Frosted Daylight Live Benchmark Card */}
              <div className="lg:col-span-5 flex lg:justify-end lg:self-end">
                <div className="max-w-[350px] w-full lg:ml-auto lg:self-end rounded-2xl bg-white/94 backdrop-blur-md border border-[#DCE6E0] p-5 text-[#0D2117] shadow-xl dark:bg-[#111E17]/92 dark:border-[#1E3529] dark:text-white">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#4B5E54] dark:text-white/75">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                      </span>
                      LIVE WHOLESALE BENCHMARK
                    </div>
                    <span className="text-[10px] font-semibold bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                      FIREBASE CONNECTED
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-bold tabular-nums text-[#0D2117] dark:text-white">
                      {formatLkr(unitEggPrice)}
                    </span>
                    <span className="text-sm font-medium text-[#4B5E54] dark:text-white/75">
                      / Egg
                    </span>
                    <TrendingUp className="w-4 h-4 text-[#10B981] ml-0.5" strokeWidth={2} />
                  </div>

                  <div className="mt-2.5 space-y-0.5 text-xs text-[#4B5E54] dark:text-white/70">
                    <div>Live Sync &bull; Matale &amp; Wilgamuwa Hubs</div>
                    <div>Wilgamuwa Central Hub &bull; Verified Rate</div>
                  </div>

                  <div className="border-t border-[#DCE6E0] dark:border-[#1E3529] mt-4 pt-3 flex items-center justify-between gap-2 text-[11px] text-[#4B5E54] dark:text-white/70">
                    <span>
                      Daily Fleet Dispatch:{' '}
                      <strong className="text-[#0F764A] dark:text-[#10B981] font-semibold">
                        Active
                      </strong>
                    </span>
                    <span>
                      Updated:{' '}
                      <strong className="text-[#0D2117] dark:text-white font-semibold">
                        Just Now
                      </strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Floating Clean Daylight Trust Bar */}
        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto mb-2 sm:mb-4 rounded-2xl bg-white/94 backdrop-blur-md border border-[#DCE6E0] shadow-xl dark:bg-[#111E17]/92 dark:border-[#1E3529] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DCE6E0] dark:divide-[#1E3529]">
            {highlights.map((item) => (
              <div key={item.title} className="px-5 py-4 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="font-heading text-sm font-bold text-[#0D2117] dark:text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#4B5E54] dark:text-white/65 mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Chapter Interactive 3D Sticky Scrollytelling */}
      <FarmStoryScroll unitEggPrice={unitEggPrice} />

      {/* Below-the-Fold Sections on Clean Matale Daylight / Dark Pine Canvas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
              Enterprise Operations
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0D2117] dark:text-white mt-1">
              Wholesale Supply &amp; Live Logistics
            </h2>
            <p className="text-sm text-[#4B5E54] dark:text-white/70 mt-1">
              Real-time dispatch, transparent pricing, and direct farm fulfillment.
            </p>
          </div>
          <Link
            to="/wholesale"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F764A] dark:text-[#10B981] hover:underline"
          >
            Explore Supply Network
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Showcase: Dedicated Wholesale Image + Live Fleet & Dispatch Summary */}
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 flex flex-col justify-between gap-5">
            <div className="grid sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-6 space-y-3">
                <div>
                  <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                    Live Fleet &amp; Dispatch Tracking
                  </h3>
                  <p className="text-xs text-[#4B5E54] dark:text-white/65 mt-0.5">
                    Matale &rarr; Island-Wide Routes
                  </p>
                </div>

                <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#4B5E54] dark:text-white/60">Central Hub</span>
                    <span className="font-semibold text-[#0D2117] dark:text-white">
                      Wilgamuwa, Matale
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4B5E54] dark:text-white/60">Minimum Order</span>
                    <span className="font-semibold text-[#0D2117] dark:text-white tabular-nums">
                      50 Eggs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4B5E54] dark:text-white/60">Status</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F764A] dark:text-[#10B981]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                      Active Daily Dispatch
                    </span>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] shadow-sm">
                  <img
                    src={pageMedia.aboutBanner.src}
                    onError={handleMediaError(pageMedia.aboutBanner)}
                    loading="lazy"
                    decoding="async"
                    alt={pageMedia.aboutBanner.alt}
                    className="w-full h-[185px] object-cover object-center block"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#DCE6E0] dark:border-[#1E3529] flex items-center justify-between">
              <span className="text-xs text-[#4B5E54] dark:text-white/60">
                Calculate tray pricing &amp; inspect delivery corridors
              </span>
              <Link
                to="/wholesale"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0F764A] dark:text-[#10B981] hover:underline whitespace-nowrap"
              >
                View Full Page
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          {/* Right Preview: Loyalty Account Status */}
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 flex flex-col justify-between gap-5">
            {firebaseUser ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LoyaltyBadgeSvg tier={currentTier.key} size={52} />
                    <div>
                      <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                        Loyalty Account Status
                      </h3>
                      <p className="text-xs text-[#4B5E54] dark:text-white/65">
                        {userProfile?.shopName || userProfile?.name || firebaseUser.email} &bull;{' '}
                        <span className="font-semibold text-[#0F764A] dark:text-[#10B981]">
                          {currentTier.name}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-heading text-lg font-extrabold text-[#0D2117] dark:text-white tabular-nums">
                      {formatInt(loyaltyPoints)} pts
                    </div>
                    <div className="text-[11px] text-[#0F764A] dark:text-[#10B981] font-semibold tabular-nums">
                      {formatInt(eggBagBalance)} Free Eggs
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0D2117] dark:text-white">
                      {nextTier ? `Progress to ${nextTier.name}` : 'Maximum VIP Tier Unlocked'}
                    </span>
                    <span className="font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums">
                      {progressPercent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white border border-[#DCE6E0] dark:bg-white/10 dark:border-[#1E3529] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F764A] dark:bg-[#10B981]"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                      Loyalty Account Status
                    </h3>
                    <p className="text-xs text-[#4B5E54] dark:text-white/65 mt-0.5">
                      4 Octagonal VIP Tiers &amp; 100 + 1 Free My Egg Bag
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-[11px] font-semibold">
                    Auto-Credited
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {['bronze', 'silver', 'gold', 'platinum'].map((t) => (
                    <div
                      key={t}
                      className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-3 flex flex-col items-center text-center"
                    >
                      <LoyaltyBadgeSvg tier={t} size={42} />
                      <span className="text-[11px] font-bold capitalize text-[#0D2117] dark:text-white mt-1.5">
                        {t}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#DCE6E0] dark:border-[#1E3529] flex items-center justify-between">
              <span className="text-xs text-[#4B5E54] dark:text-white/60">
                View tier thresholds, badges &amp; Egg Bag rules
              </span>
              <Link
                to="/loyalty"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0F764A] dark:text-[#10B981] hover:underline whitespace-nowrap"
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
