import { useId } from 'react';
import { ArrowRight, BookOpen, Gift, Lightbulb, Sparkles } from 'lucide-react';
import {
  LOYALTY_TIERS,
  formatInt,
  getLoyaltyProgress,
  resolveLoyaltyTierMeta,
} from '../utils/farmHelpers';

const OUTER_OCTAGON_POINTS =
  '32.8,8.4 67.2,8.4 91.6,32.8 91.6,67.2 67.2,91.6 32.8,91.6 8.4,67.2 8.4,32.8';
const INNER_OCTAGON_POINTS =
  '36.6,17.7 63.4,17.7 82.3,36.6 82.3,63.4 63.4,82.3 36.6,82.3 17.7,63.4 17.7,36.6';

const MEDAL_PALETTES = {
  bronze: {
    label: 'Bronze Octagonal Badge',
    bevelStart: '#F2B885',
    bevelMid: '#E29B63',
    bevelEnd: '#A95C28',
    faceStart: '#D88D54',
    faceEnd: '#B86A34',
    rimStroke: '#F5C99F',
  },
  silver: {
    label: 'Silver Octagonal Badge',
    bevelStart: '#FFFFFF',
    bevelMid: '#F1F5F9',
    bevelEnd: '#94A3B8',
    faceStart: '#E2E8F0',
    faceEnd: '#CBD5E1',
    rimStroke: '#F8FAFC',
  },
  gold: {
    label: 'Gold Octagonal Badge',
    bevelStart: '#FEF08A',
    bevelMid: '#FDE047',
    bevelEnd: '#CA8A04',
    faceStart: '#FACC15',
    faceEnd: '#EAB308',
    rimStroke: '#FEF9C3',
  },
  platinum: {
    label: 'Platinum Octagonal Badge',
    bevelStart: '#F0F9FF',
    bevelMid: '#E0F2FE',
    bevelEnd: '#93C5FD',
    faceStart: '#CBD5E1',
    faceEnd: '#94A3B8',
    rimStroke: '#E0F2FE',
  },
};

export function LoyaltyBadgeSvg({ tier = 'bronze', size = 72, className = '' }) {
  const rawId = useId().replace(/:/g, '');
  const meta = resolveLoyaltyTierMeta(0, tier);
  const key = meta.key;
  const palette = MEDAL_PALETTES[key] || MEDAL_PALETTES.bronze;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={palette.label}
    >
      <defs>
        <linearGradient id={`${rawId}-bevel`} x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.bevelStart} />
          <stop offset="48%" stopColor={palette.bevelMid} />
          <stop offset="100%" stopColor={palette.bevelEnd} />
        </linearGradient>
        <linearGradient id={`${rawId}-face`} x1="20" y1="18" x2="80" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.faceStart} />
          <stop offset="100%" stopColor={palette.faceEnd} />
        </linearGradient>
      </defs>

      {/* Outer Metallic Octagonal Bevel */}
      <polygon
        points={OUTER_OCTAGON_POINTS}
        fill={`url(#${rawId}-bevel)`}
        stroke={palette.rimStroke}
        strokeOpacity="0.65"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Recessed Metallic Inner Octagon Face */}
      <polygon
        points={INNER_OCTAGON_POINTS}
        fill={`url(#${rawId}-face)`}
        stroke={meta.emblemColor}
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Top Bevel Specular Highlight */}
      <path
        d="M35 12.5H65L87.5 35"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Centered Tier Silhouette Emblem */}
      {key === 'bronze' && (
        <polygon
          points="50,31 54.8,44.4 69,44.8 57.7,53.3 61.7,66.9 50,58.9 38.3,66.9 42.3,53.3 31,44.8 45.2,44.4"
          fill="#3B1F0E"
        />
      )}

      {key === 'silver' && (
        <path
          d="M50 30L66 36.2V50C66 60.8 59 68.4 50 72.5C41 68.4 34 60.8 34 50V36.2L50 30Z"
          fill="#1E293B"
        />
      )}

      {key === 'gold' && (
        <g>
          {/* Award Rosette Ribbon Tails */}
          <path
            d="M42.5 53L38.5 72.5L45.5 67.5L50 73.5V55H42.5Z"
            fill="#3B2506"
          />
          <path
            d="M57.5 53L61.5 72.5L54.5 67.5L50 73.5V55H57.5Z"
            fill="#3B2506"
          />
          {/* Scalloped Rosette Seal */}
          <path
            d="M50 28.5L53.6 31.2L58 30.6L59.7 34.7L63.8 36.4L63.2 40.8L65.9 44.4L63.2 48L63.8 52.4L59.7 54.1L58 58.2L53.6 57.6L50 60.3L46.4 57.6L42 58.2L40.3 54.1L36.2 52.4L36.8 48L34.1 44.4L36.8 40.8L36.2 36.4L40.3 34.7L42 30.6L46.4 31.2L50 28.5Z"
            fill="#3B2506"
          />
          {/* Small Inner Star */}
          <polygon
            points="50,36.2 52.2,41.8 58.2,42 53.5,45.6 55.1,51.4 50,48 44.9,51.4 46.5,45.6 41.8,42 47.8,41.8"
            fill="#FACC15"
          />
        </g>
      )}

      {key === 'platinum' && (
        <g>
          <path
            d="M38 35H62L71 45.5L50 70.5L29 45.5L38 35Z"
            fill="#0F172A"
          />
          {/* Crisp Facet Lines */}
          <path
            d="M29.8 45.5H70.2M38.2 35.4L43 45.5L50 69.5M61.8 35.4L57 45.5L50 69.5M43 45.5L50 35.5L57 45.5"
            stroke="#CBD5E1"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}

export function LoyaltyGuideContent({ compact = false }) {
  return (
    <div className="space-y-6">
      <div className={`grid ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-4`}>
        {LOYALTY_TIERS.map((tier) => (
          <div
            key={tier.key}
            className="rounded-2xl bg-[#0B132B] border border-slate-700/70 hover:border-slate-500/80 p-5 flex flex-col items-center text-center shadow-lg transition"
          >
            <div className="mb-3.5">
              <LoyaltyBadgeSvg tier={tier.key} size={76} />
            </div>
            <h3
              className="text-xl font-extrabold tracking-tight"
              style={{ color: tier.color }}
            >
              {tier.name}
            </h3>
            <div className="text-xs font-semibold text-slate-300 mt-0.5">{tier.subtitle}</div>
            <div className="mt-3 pt-3 border-t border-slate-700/60 w-full text-xs text-slate-300 leading-relaxed">
              {tier.requirementText}
            </div>
          </div>
        ))}
      </div>

      {/* EGG BAG QUICK EXAMPLE Callout Box */}
      <div className="rounded-2xl bg-[#131E3A] border border-[#D4AF37]/60 p-5 flex items-start gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#FACC15] shrink-0">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs font-extrabold uppercase tracking-widest text-[#FACC15]">
            EGG BAG QUICK EXAMPLE
          </div>
          <p className="text-sm text-slate-200 mt-1 leading-relaxed">
            &ldquo;Buy 60 eggs today (carry-over = 60) + 40 eggs next week = 100 eggs &rarr; 1 Free
            Egg is automatically added to your Egg Bag!&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}

export function LoyaltyLandingSection({ onCreateAccount, isAuthenticated }) {
  return (
    <section
      id="loyalty"
      className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/10 bg-gradient-to-b from-[#0B132B] via-[#0B1B3D]/55 to-transparent"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FACC15]">
            <Sparkles className="w-3.5 h-3.5" />
            Customer Rewards
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Loyalty &amp; Badge Guide
          </h2>
          <p className="text-sm sm:text-base text-slate-300 mt-2">
            Points, Lifetime Tiers &amp; 1-per-100 Egg Bag
          </p>
        </div>

        <LoyaltyGuideContent />

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onCreateAccount}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#E5B842] text-[#071229] font-extrabold px-7 py-3.5 text-sm shadow-xl hover:brightness-105 transition"
          >
            {isAuthenticated ? 'Open My Customer Portal' : 'Create Free Customer Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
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
  onOpenGuide,
}) {
  const { currentTier, nextTier, eggsRemaining, progressPercent, isStarter } = getLoyaltyProgress(
    lifetimeEggs,
    tierOverride
  );

  return (
    <div className="rounded-2xl bg-[#0B132B] border border-slate-700/70 p-6 shadow-xl">
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        {/* Active Octagonal Badge & Tier */}
        <div className="lg:col-span-5 flex items-center gap-4">
          <div className="shrink-0 p-2 rounded-2xl bg-[#131E3A] border border-slate-700/70">
            <LoyaltyBadgeSvg tier={currentTier.key} size={82} />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Loyalty Badge
            </div>
            <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
              <h2
                className="text-2xl font-extrabold tracking-tight"
                style={{ color: currentTier.color }}
              >
                {currentTier.name}
              </h2>
              <span className="text-xs font-semibold text-slate-300">
                &bull; {currentTier.subtitle}
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-1 tabular-nums">
              {isStarter
                ? '0 Lifetime Eggs • Starts on 1st completed order'
                : `${formatInt(lifetimeEggs)} Lifetime Eggs Delivered`}
            </div>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#131E3A] hover:bg-slate-800 border border-slate-600/70 px-3 py-1.5 text-xs font-semibold text-[#E5B842] transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Loyalty &amp; Badge Guide
              </button>
            )}
          </div>
        </div>

        {/* Lifetime Progress Bar to Next Tier */}
        <div className="lg:col-span-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">
              {nextTier ? `Next Tier: ${nextTier.name} (${nextTier.subtitle})` : 'Maximum Tier Unlocked'}
            </span>
            <span className="font-bold text-[#FACC15] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-3 rounded-full bg-[#131E3A] border border-slate-700/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#198754] via-[#D4AF37] to-[#FACC15] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-400">
            {nextTier ? (
              <>
                <strong className="text-white tabular-nums">{formatInt(eggsRemaining)}</strong>{' '}
                lifetime eggs remaining to reach{' '}
                <span className="font-semibold" style={{ color: nextTier.color }}>
                  {nextTier.name}
                </span>{' '}
                ({formatInt(nextTier.minEggs)} eggs)
              </>
            ) : (
              'You have reached Platinum (Elite Farm VIP) with 15,000+ lifetime eggs.'
            )}
          </p>
        </div>

        {/* Claimable My Egg Bag & Carry-over Progress */}
        <div className="lg:col-span-3 rounded-2xl bg-[#131E3A] border border-emerald-500/35 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              My Egg Bag Balance
            </div>
            <div className="text-2xl font-extrabold text-white mt-0.5 tabular-nums">
              {formatInt(eggBagBalance)}{' '}
              <span className="text-sm font-semibold text-emerald-300">Free Eggs</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1 tabular-nums">
              Carry-over: <strong>{carryOver} / 100</strong> toward next free egg
            </div>
            <div className="text-[10px] text-slate-400 tabular-nums">
              {formatInt(totalClaimed)} free eggs claimed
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
