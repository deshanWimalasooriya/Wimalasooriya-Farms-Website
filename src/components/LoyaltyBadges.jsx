import { useId } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Egg,
  Gift,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatInt } from '../utils/farmHelpers';

export const LOYALTY_BADGE_TIERS = [
  {
    key: 'Bronze',
    title: 'Bronze Member',
    rangeLabel: '0 – 999 Eggs Purchased',
    minEggs: 0,
    maxEggs: 999,
    nextTier: 'Silver',
    nextThreshold: 1000,
    accentColor: '#D98A4E',
    cardBorder: 'border-amber-600/35 hover:border-amber-400/70',
    pillClass: 'bg-amber-950/60 text-amber-300 border-amber-500/40',
    glowClass: 'from-amber-500/15 via-transparent to-transparent',
    perks: [
      'Standard wholesale pricing on daily graded eggs',
      '100 + 1 Free My Egg Bag credit accrual',
      'Live order & dispatch status tracking',
    ],
  },
  {
    key: 'Silver',
    title: 'Silver Partner',
    rangeLabel: '1,000 – 4,999 Eggs Purchased',
    minEggs: 1000,
    maxEggs: 4999,
    nextTier: 'Gold',
    nextThreshold: 5000,
    accentColor: '#CBD5E1',
    cardBorder: 'border-slate-400/35 hover:border-slate-200/70',
    pillClass: 'bg-slate-800/80 text-slate-200 border-slate-400/40',
    glowClass: 'from-slate-300/15 via-transparent to-transparent',
    perks: [
      '100 + 1 Free My Egg Bag bonus credits',
      'Priority morning dispatch from Matale, Wilgamuwa',
      'SMS & App delivery alerts for every shipment',
    ],
  },
  {
    key: 'Gold',
    title: 'Gold Distributor',
    rangeLabel: '5,000 – 14,999 Eggs Purchased',
    minEggs: 5000,
    maxEggs: 14999,
    nextTier: 'Platinum',
    nextThreshold: 15000,
    accentColor: '#E5B842',
    cardBorder: 'border-[#D4AF37]/45 hover:border-[#E5B842]/80',
    pillClass: 'bg-yellow-950/60 text-[#E5B842] border-[#D4AF37]/50',
    glowClass: 'from-[#D4AF37]/20 via-transparent to-transparent',
    perks: [
      'Enhanced Egg Bag bonus rate on bulk trays',
      'Dedicated route scheduling for repeat shops',
      'Preferred stock allocation during peak demand',
    ],
  },
  {
    key: 'Platinum',
    title: 'Platinum Elite',
    rangeLabel: '15,000+ Eggs Purchased',
    minEggs: 15000,
    maxEggs: null,
    nextTier: null,
    nextThreshold: null,
    accentColor: '#34D399',
    cardBorder: 'border-emerald-400/45 hover:border-emerald-300/80',
    pillClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-400/50',
    glowClass: 'from-emerald-400/20 via-sky-400/10 to-transparent',
    perks: [
      'Maximum VIP Egg Bag rewards & priority claims',
      'Guaranteed daily stock reservation at farm gate',
      'Direct farm manager hotline & featured partner status',
    ],
  },
];

export function resolveLoyaltyTierKey(lifetimeEggs = 0, tierOverride = '') {
  const normalized = String(tierOverride || '').trim().toLowerCase();
  if (normalized === 'platinum') return 'Platinum';
  if (normalized === 'gold') return 'Gold';
  if (normalized === 'silver') return 'Silver';
  if (normalized === 'bronze') return 'Bronze';

  const eggs = Math.max(0, Number(lifetimeEggs || 0));
  if (eggs >= 15000) return 'Platinum';
  if (eggs >= 5000) return 'Gold';
  if (eggs >= 1000) return 'Silver';
  return 'Bronze';
}

export function getCustomerLoyaltyStatus(lifetimeEggs = 0, tierOverride = '') {
  const eggs = Math.max(0, Number(lifetimeEggs || 0));
  const currentKey = resolveLoyaltyTierKey(eggs, tierOverride);
  const currentIndex = LOYALTY_BADGE_TIERS.findIndex((t) => t.key === currentKey);
  const currentTier = LOYALTY_BADGE_TIERS[Math.max(0, currentIndex)];
  const nextTierObj =
    currentIndex >= 0 && currentIndex < LOYALTY_BADGE_TIERS.length - 1
      ? LOYALTY_BADGE_TIERS[currentIndex + 1]
      : null;

  if (!nextTierObj) {
    return {
      currentTier,
      nextTier: null,
      eggsRemaining: 0,
      progressPercent: 100,
    };
  }

  const span = Math.max(1, nextTierObj.minEggs - currentTier.minEggs);
  const gainedInTier = Math.max(0, eggs - currentTier.minEggs);
  const progressPercent = Math.min(100, Math.round((gainedInTier / span) * 100));
  const eggsRemaining = Math.max(0, nextTierObj.minEggs - eggs);

  return {
    currentTier,
    nextTier: nextTierObj,
    eggsRemaining,
    progressPercent,
  };
}

export function LoyaltyBadgeSvg({ tier = 'Bronze', size = 76, className = '' }) {
  const rawId = useId().replace(/:/g, '');
  const key = resolveLoyaltyTierKey(0, tier);

  if (key === 'Silver') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="Silver Partner Badge"
      >
        <defs>
          <linearGradient id={`${rawId}-silver-rim`} x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id={`${rawId}-silver-core`} x1="20" y1="16" x2="76" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0B132B" />
          </linearGradient>
          <linearGradient id={`${rawId}-silver-egg`} x1="40" y1="28" x2="58" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="44" fill="#94A3B8" fillOpacity="0.12" />
        {/* Faceted Shield Crest */}
        <path
          d="M48 8L80 20V46C80 65.5 66.2 80.3 48 87C29.8 80.3 16 65.5 16 46V20L48 8Z"
          fill={`url(#${rawId}-silver-core)`}
          stroke={`url(#${rawId}-silver-rim)`}
          strokeWidth="3"
        />
        <path
          d="M48 14L74 23.8V45.5C74 61.5 62.7 73.7 48 79.4C33.3 73.7 22 61.5 22 45.5V23.8L48 14Z"
          stroke="#CBD5E1"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        {/* Wing Chevrons */}
        <path d="M25 38L33 43L25 48" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M71 38L63 43L71 48" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Silver Egg Icon */}
        <path
          d="M48 27C39.5 27 34 39.2 34 49.5C34 59 40 65.5 48 65.5C56 65.5 62 59 62 49.5C62 39.2 56.5 27 48 27Z"
          fill={`url(#${rawId}-silver-egg)`}
        />
        <path
          d="M42.5 36.5C40.2 40.5 39 45.2 39.2 49.5"
          stroke="#FFFFFF"
          strokeOpacity="0.75"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="48" cy="20" r="2.5" fill="#E2E8F0" />
      </svg>
    );
  }

  if (key === 'Gold') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="Gold Distributor Badge"
      >
        <defs>
          <linearGradient id={`${rawId}-gold-rim`} x1="14" y1="8" x2="82" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`${rawId}-gold-core`} x1="20" y1="14" x2="76" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16264C" />
            <stop offset="100%" stopColor="#071229" />
          </linearGradient>
          <linearGradient id={`${rawId}-gold-egg`} x1="40" y1="33" x2="58" y2="69" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="50%" stopColor="#E5B842" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="44" fill="#D4AF37" fillOpacity="0.16" />
        {/* Crown-Shield Crest */}
        <path
          d="M48 9L81 21V46.5C81 66 66.8 80.8 48 87.5C29.2 80.8 15 66 15 46.5V21L48 9Z"
          fill={`url(#${rawId}-gold-core)`}
          stroke={`url(#${rawId}-gold-rim)`}
          strokeWidth="3.2"
        />
        <circle cx="48" cy="50" r="23" stroke="#E5B842" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="3 3" />
        {/* Crown Apex */}
        <path
          d="M35 30L39 20L48 25L57 20L61 30H35Z"
          fill={`url(#${rawId}-gold-rim)`}
          stroke="#FEF08A"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Golden Egg Icon */}
        <path
          d="M48 34C40.5 34 35.5 44.5 35.5 53.5C35.5 62 41 68 48 68C55 68 60.5 62 60.5 53.5C60.5 44.5 55.5 34 48 34Z"
          fill={`url(#${rawId}-gold-egg)`}
        />
        <path
          d="M43 42.5C41 46 40 50 40.3 53.5"
          stroke="#FFFBEB"
          strokeOpacity="0.85"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path d="M44 74L48 77L52 74" stroke="#E5B842" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (key === 'Platinum') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="Platinum Elite Badge"
      >
        <defs>
          <linearGradient id={`${rawId}-plat-rim`} x1="10" y1="8" x2="86" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ECFEFF" />
            <stop offset="38%" stopColor="#34D399" />
            <stop offset="72%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id={`${rawId}-plat-core`} x1="18" y1="14" x2="78" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B3D2E" />
            <stop offset="55%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`${rawId}-plat-egg`} x1="36" y1="31" x2="62" y2="69" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#A7F3D0" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="45" fill="#10B981" fillOpacity="0.16" />
        {/* Octagonal Diamond Emblem */}
        <path
          d="M48 6L75 17L86 44L75 72L48 89L21 72L10 44L21 17L48 6Z"
          fill={`url(#${rawId}-plat-core)`}
          stroke={`url(#${rawId}-plat-rim)`}
          strokeWidth="3.2"
        />
        <path
          d="M48 13L70 22L79 44L70 67L48 81L26 67L17 44L26 22L48 13Z"
          stroke="#6EE7B7"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        {/* Crown Jewel Star */}
        <path
          d="M48 17L50.8 22.5L56.5 23.3L52.3 27.3L53.3 33L48 30.2L42.7 33L43.7 27.3L39.5 23.3L45.2 22.5L48 17Z"
          fill="#E5B842"
        />
        {/* Iridescent Egg Icon */}
        <path
          d="M48 33C40.2 33 35 43.8 35 53C35 61.5 40.7 67.8 48 67.8C55.3 67.8 61 61.5 61 53C61 43.8 55.8 33 48 33Z"
          fill={`url(#${rawId}-plat-egg)`}
          stroke="#ECFEFF"
          strokeWidth="1.2"
        />
        <path
          d="M42.8 41.8C40.8 45.2 39.8 49.4 40 53"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {/* Side Diamond Accents */}
        <path d="M22 44L26 40L30 44L26 48L22 44Z" fill="#34D399" />
        <path d="M66 44L70 40L74 44L70 48L66 44Z" fill="#38BDF8" />
      </svg>
    );
  }

  // Default: Bronze Member
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Bronze Member Badge"
    >
      <defs>
        <linearGradient id={`${rawId}-bronze-rim`} x1="14" y1="8" x2="82" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="48%" stopColor="#CD7F32" />
          <stop offset="100%" stopColor="#7C2D12" />
        </linearGradient>
        <linearGradient id={`${rawId}-bronze-core`} x1="20" y1="16" x2="76" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16264C" />
          <stop offset="100%" stopColor="#0B132B" />
        </linearGradient>
        <linearGradient id={`${rawId}-bronze-egg`} x1="38" y1="28" x2="58" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FED7AA" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="43" fill="#CD7F32" fillOpacity="0.14" />
      {/* Classic Bronze Shield */}
      <path
        d="M48 9L78 20.5V46C78 65 65.2 79.6 48 86C30.8 79.6 18 65 18 46V20.5L48 9Z"
        fill={`url(#${rawId}-bronze-core)`}
        stroke={`url(#${rawId}-bronze-rim)`}
        strokeWidth="3"
      />
      <path
        d="M48 15L72 24.2V45.5C72 60.8 61.5 72.8 48 78.2C34.5 72.8 24 60.8 24 45.5V24.2L48 15Z"
        stroke="#FDBA74"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
      {/* Bronze Egg Silhouette */}
      <path
        d="M48 28C40 28 34.5 39.8 34.5 49.5C34.5 58.8 40.3 65 48 65C55.7 65 61.5 58.8 61.5 49.5C61.5 39.8 56 28 48 28Z"
        fill={`url(#${rawId}-bronze-egg)`}
      />
      <path
        d="M42.8 37C40.6 40.8 39.6 45.2 39.8 49.5"
        stroke="#FFEDD5"
        strokeOpacity="0.75"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M40 71H56" stroke="#CD7F32" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function LoyaltyLandingSection({ onStartEarning, isAuthenticated }) {
  const steps = [
    {
      num: '01',
      icon: ShoppingBag,
      title: 'Order Wholesale Eggs',
      desc: 'Place daily or weekly wholesale orders from our Matale, Wilgamuwa farm (50+ eggs).',
    },
    {
      num: '02',
      icon: Egg,
      title: 'Earn 100 + 1 Free Egg Bag Credits & Tier Points',
      desc: 'Every 100 delivered eggs credits 1 free egg into My Egg Bag with automatic carry-over.',
    },
    {
      num: '03',
      icon: Gift,
      title: 'Unlock VIP Badges & Free Egg Claims',
      desc: 'Level up from Bronze to Platinum and claim free eggs directly in your shop portal.',
    },
  ];

  return (
    <section
      id="loyalty"
      className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-gradient-to-b from-[#0B3D2E]/30 via-[#0B132B]/70 to-transparent"
    >
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E5B842]">
              <Sparkles className="w-3.5 h-3.5" />
              Customer Loyalty Program
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
              VIP Customer Loyalty &amp; Egg Bag Rewards
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
              Every delivered egg builds your lifetime shop tier and unlocks automated{' '}
              <strong className="text-emerald-300">100 + 1 Free</strong> Egg Bag rewards—synced
              live across the web portal and Customer Android App.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartEarning}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E5B842] text-[#071229] font-extrabold px-6 py-3.5 text-sm shadow-xl hover:brightness-105 transition self-start"
          >
            <Award className="w-4 h-4" />
            {isAuthenticated ? 'View My Rewards Portal' : 'Start Earning Rewards'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Visual Explainer Strip */}
        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl bg-[#0B132B]/90 border border-emerald-500/25 p-5 flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[#0B3D2E] border border-[#D4AF37]/40 flex items-center justify-center text-[#E5B842] shrink-0">
                <step.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Step {step.num}
                </div>
                <h3 className="text-sm font-bold text-white mt-0.5">{step.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 4-Card VIP Badge Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LOYALTY_BADGE_TIERS.map((tier) => (
            <div
              key={tier.key}
              className={`relative overflow-hidden rounded-2xl bg-[#0B132B]/95 border p-6 flex flex-col justify-between transition duration-200 hover:-translate-y-1 shadow-xl ${tier.cardBorder}`}
            >
              <div
                className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b pointer-events-none ${tier.glowClass}`}
              />
              <div className="relative">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <LoyaltyBadgeSvg tier={tier.key} size={68} />
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border text-right ${tier.pillClass}`}
                  >
                    {tier.rangeLabel}
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-white">{tier.title}</h3>

                <ul className="mt-4 space-y-2.5">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color: tier.accentColor }}
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={onStartEarning}
                className="relative mt-6 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/5 hover:bg-[#D4AF37] hover:text-[#071229] border border-white/15 hover:border-[#D4AF37] text-xs font-bold text-white py-2.5 transition"
              >
                Start Earning Rewards
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CustomerLoyaltyBanner({
  lifetimeEggs = 0,
  tierOverride = '',
  eggBagBalance = 0,
  carryOver = 0,
  totalClaimed = 0,
}) {
  const { currentTier, nextTier, eggsRemaining, progressPercent } = getCustomerLoyaltyStatus(
    lifetimeEggs,
    tierOverride
  );

  return (
    <div
      className={`relative overflow-hidden gold-card rounded-3xl p-6 sm:p-7 border ${currentTier.cardBorder}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-r pointer-events-none ${currentTier.glowClass}`}
      />
      <div className="relative grid lg:grid-cols-12 gap-6 items-center">
        {/* Badge Emblem & Tier Summary */}
        <div className="lg:col-span-5 flex items-center gap-4">
          <div className="shrink-0 p-2 rounded-2xl bg-[#071229]/80 border border-white/10 shadow-lg">
            <LoyaltyBadgeSvg tier={currentTier.key} size={84} />
          </div>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
              Current VIP Tier
            </div>
            <h2 className="text-2xl font-extrabold text-white mt-0.5">{currentTier.title}</h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${currentTier.pillClass}`}
              >
                {currentTier.rangeLabel}
              </span>
              <span className="text-xs text-slate-300 tabular-nums">
                {formatInt(lifetimeEggs)} lifetime eggs
              </span>
            </div>
          </div>
        </div>

        {/* Next Tier Progress Bar */}
        <div className="lg:col-span-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">
              {nextTier ? `Next Upgrade: ${nextTier.title}` : 'Top Tier Achieved'}
            </span>
            <span className="font-bold text-[#E5B842] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-3 rounded-full bg-[#071229] border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#198754] via-[#D4AF37] to-[#E5B842] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            {nextTier ? (
              <>
                <strong className="text-white tabular-nums">{formatInt(eggsRemaining)}</strong>{' '}
                more delivered eggs to unlock{' '}
                <span className="text-[#E5B842] font-semibold">{nextTier.title}</span> (
                {formatInt(nextTier.minEggs)} eggs)
              </>
            ) : (
              'Maximum VIP tier unlocked — guaranteed daily stock & priority dispatch active.'
            )}
          </p>
        </div>

        {/* Claimable My Egg Bag Summary */}
        <div className="lg:col-span-3 rounded-2xl bg-[#071229]/85 border border-emerald-500/30 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              My Egg Bag Rewards
            </div>
            <div className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">
              {formatInt(eggBagBalance)}{' '}
              <span className="text-sm font-semibold text-emerald-300">Free Eggs</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
              Next egg: {carryOver}/100 &bull; {formatInt(totalClaimed)} claimed
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Gift className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
