import { useId } from 'react';
import { ArrowRight, BookOpen, Gift, Lightbulb } from 'lucide-react';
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
    lightTitleColor: '#9A4D18',
    darkTitleColor: '#E29B63',
  },
  silver: {
    label: 'Silver Octagonal Badge',
    bevelStart: '#FFFFFF',
    bevelMid: '#E2E8F0',
    bevelEnd: '#94A3B8',
    faceStart: '#E2E8F0',
    faceEnd: '#CBD5E1',
    rimStroke: '#F8FAFC',
    lightTitleColor: '#334155',
    darkTitleColor: '#E2E8F0',
  },
  gold: {
    label: 'Gold Octagonal Badge',
    bevelStart: '#FEF08A',
    bevelMid: '#FDE047',
    bevelEnd: '#CA8A04',
    faceStart: '#FACC15',
    faceEnd: '#EAB308',
    rimStroke: '#FEF9C3',
    lightTitleColor: '#A16207',
    darkTitleColor: '#FACC15',
  },
  platinum: {
    label: 'Platinum Octagonal Badge',
    bevelStart: '#F0F9FF',
    bevelMid: '#E0F2FE',
    bevelEnd: '#93C5FD',
    faceStart: '#CBD5E1',
    faceEnd: '#94A3B8',
    rimStroke: '#E0F2FE',
    lightTitleColor: '#1E3A5F',
    darkTitleColor: '#93C5FD',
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
        strokeOpacity="0.7"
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
          <path d="M42.5 53L38.5 72.5L45.5 67.5L50 73.5V55H42.5Z" fill="#3B2506" />
          <path d="M57.5 53L61.5 72.5L54.5 67.5L50 73.5V55H57.5Z" fill="#3B2506" />
          <path
            d="M50 28.5L53.6 31.2L58 30.6L59.7 34.7L63.8 36.4L63.2 40.8L65.9 44.4L63.2 48L63.8 52.4L59.7 54.1L58 58.2L53.6 57.6L50 60.3L46.4 57.6L42 58.2L40.3 54.1L36.2 52.4L36.8 48L34.1 44.4L36.8 40.8L36.2 36.4L40.3 34.7L42 30.6L46.4 31.2L50 28.5Z"
            fill="#3B2506"
          />
          <polygon
            points="50,36.2 52.2,41.8 58.2,42 53.5,45.6 55.1,51.4 50,48 44.9,51.4 46.5,45.6 41.8,42 47.8,41.8"
            fill="#FACC15"
          />
        </g>
      )}

      {key === 'platinum' && (
        <g>
          <path d="M38 35H62L71 45.5L50 70.5L29 45.5L38 35Z" fill="#0F172A" />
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

const TIER_TEXT_CLASSES = {
  bronze: 'text-[#9A4D18] dark:text-[#E29B63]',
  silver: 'text-[#334155] dark:text-[#E2E8F0]',
  gold: 'text-[#A16207] dark:text-[#FACC15]',
  platinum: 'text-[#1E3A5F] dark:text-[#93C5FD]',
};

export function LoyaltyGuideContent({ compact = false }) {
  return (
    <div className="space-y-6">
      <div className={`grid ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-4`}>
        {LOYALTY_TIERS.map((tier) => (
          <div
            key={tier.key}
            className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 flex flex-col items-center text-center wf-card-hover"
          >
            <div className="mb-3.5">
              <LoyaltyBadgeSvg tier={tier.key} size={76} />
            </div>
            <h3
              className={`font-heading text-xl font-extrabold tracking-tight ${
                TIER_TEXT_CLASSES[tier.key] || 'text-[#111827] dark:text-white'
              }`}
            >
              {tier.name}
            </h3>
            <div className="text-xs font-semibold text-[#525856] dark:text-[#9CA3AF] mt-0.5">
              {tier.subtitle}
            </div>
            <div className="mt-3.5 pt-3.5 border-t border-[#E5E7E2] dark:border-[#262E2B] w-full text-xs text-[#525856] dark:text-[#9CA3AF] leading-relaxed tabular-nums">
              {tier.requirementText}
            </div>
          </div>
        ))}
      </div>

      {/* EGG BAG QUICK EXAMPLE Callout Box */}
      <div className="rounded-2xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-amber-300/80 dark:border-amber-600/40 p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/50 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
          <Lightbulb className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
            EGG BAG QUICK EXAMPLE
          </div>
          <p className="text-sm text-[#111827] dark:text-[#F3F4F6] mt-1 leading-relaxed">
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
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] dark:text-[#86EFAC]">
          Customer Rewards
        </p>
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] mt-2">
          Loyalty &amp; Badge Guide
        </h2>
        <p className="text-sm sm:text-base text-[#525856] dark:text-[#9CA3AF] mt-2">
          Points, Lifetime Tiers &amp; 1-per-100 Egg Bag
        </p>
      </div>

      <LoyaltyGuideContent />

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={onCreateAccount}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold px-6 py-3 text-sm transition cursor-pointer"
        >
          {isAuthenticated ? 'Open My Customer Portal' : 'Create Free Customer Account'}
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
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
    <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6">
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        {/* Active Octagonal Badge & Tier */}
        <div className="lg:col-span-5 flex items-center gap-4">
          <div className="shrink-0 p-2 rounded-2xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B]">
            <LoyaltyBadgeSvg tier={currentTier.key} size={78} />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
              Active Loyalty Badge
            </div>
            <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
              <h2
                className={`font-heading text-2xl font-extrabold tracking-tight ${
                  TIER_TEXT_CLASSES[currentTier.key] || 'text-[#111827] dark:text-white'
                }`}
              >
                {currentTier.name}
              </h2>
              <span className="text-xs font-semibold text-[#525856] dark:text-[#9CA3AF]">
                &bull; {currentTier.subtitle}
              </span>
            </div>
            <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1 tabular-nums">
              {isStarter
                ? '0 Lifetime Eggs • Starts on 1st completed order'
                : `${formatInt(lifetimeEggs)} Lifetime Eggs Delivered`}
            </div>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#F3F4F2] hover:bg-[#E5E7E2] dark:bg-[#1D2421] dark:hover:bg-[#262E2B] border border-[#E5E7E2] dark:border-[#262E2B] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] dark:text-[#86EFAC] transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                Loyalty &amp; Badge Guide
              </button>
            )}
          </div>
        </div>

        {/* Lifetime Progress Bar to Next Tier */}
        <div className="lg:col-span-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#111827] dark:text-[#E5E7EB]">
              {nextTier
                ? `Next Tier: ${nextTier.name} (${nextTier.subtitle})`
                : 'Maximum Tier Unlocked'}
            </span>
            <span className="font-bold text-[#1B3B2B] dark:text-[#86EFAC] tabular-nums">
              {progressPercent}%
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B3B2B] dark:bg-[#2E6F40] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
            {nextTier ? (
              <>
                <strong className="text-[#111827] dark:text-white tabular-nums">
                  {formatInt(eggsRemaining)}
                </strong>{' '}
                lifetime eggs remaining to reach{' '}
                <span className={`font-semibold ${TIER_TEXT_CLASSES[nextTier.key] || ''}`}>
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
        <div className="lg:col-span-3 rounded-2xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80]">
              My Egg Bag Balance
            </div>
            <div className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white mt-0.5 tabular-nums">
              {formatInt(eggBagBalance)}{' '}
              <span className="text-sm font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                Free Eggs
              </span>
            </div>
            <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF] mt-1 tabular-nums">
              Carry-over: <strong className="text-[#111827] dark:text-white">{carryOver} / 100</strong>
            </div>
            <div className="text-[10px] text-[#525856] dark:text-[#9CA3AF] tabular-nums">
              {formatInt(totalClaimed)} free eggs claimed
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#16A34A] dark:text-[#4ADE80] shrink-0">
            <Gift className="w-5 h-5" strokeWidth={1.75} />
          </div>
        </div>
      </div>
    </div>
  );
}
