import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Calculator } from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { useAuth } from '../context/AuthContext';
import {
  CustomerLoyaltyBanner,
  LoyaltyLandingSection,
} from '../components/LoyaltyBadges';
import {
  computeEggBagDelta,
  formatInt,
  resolveLoyaltyTierMeta,
} from '../utils/farmHelpers';

export default function LoyaltyPage() {
  const { firebaseUser, userProfile } = useAuth();
  const navigate = useNavigate();

  const [weeklyEggs, setWeeklyEggs] = useState(300);

  const lifetimeEggs = Number(userProfile?.lifetimeEggsPurchased || 0);
  const eggBagBalance = Number(userProfile?.eggBagBalance || 0);
  const carryOver = Number(userProfile?.eggBagCarryOver ?? lifetimeEggs % 100);
  const totalClaimed = Number(userProfile?.totalEggBagClaimed || 0);

  const annualEggs = Math.max(50, weeklyEggs) * 52;
  const annualFreeEggs = computeEggBagDelta(0, annualEggs).earnedBagEggs;
  const projectedTier = resolveLoyaltyTierMeta(annualEggs);

  return (
    <div className="pb-20">
      <PageHeroHeader
        category="VIP LOYALTY REWARDS"
        title="VIP Tiers & My Egg Bag Rewards"
        subtitle="Every delivered wholesale order accumulates lifetime tier points and automatic 100 + 1 Free My Egg Bag credits with remainder carry-over."
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#E3E7E1] dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/15 px-5 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-[#D6B265]/15 dark:border-[#D6B265]/30 dark:text-[#D6B265] flex items-center justify-center">
              <Award className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525856] dark:text-white/55">
                Program Structure
              </div>
              <div className="font-heading text-sm font-bold text-[#111827] dark:text-white">
                4 VIP Tiers &bull; 100 + 1 Free
              </div>
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {firebaseUser && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
              Your Active Account Status
            </div>
            <CustomerLoyaltyBanner
              lifetimeEggs={lifetimeEggs}
              tierOverride={userProfile?.loyaltyTier}
              eggBagBalance={eggBagBalance}
              carryOver={carryOver}
              totalClaimed={totalClaimed}
            />
          </div>
        )}

        <LoyaltyLandingSection
          isAuthenticated={Boolean(firebaseUser)}
          onCreateAccount={() => navigate(firebaseUser ? '/customer' : '/register')}
        />

        {/* Interactive Points & Egg Bag Simulator */}
        <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 sm:p-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
                <Calculator className="w-4 h-4" strokeWidth={1.75} />
                Instant Points &amp; Egg Bag Estimator
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-[#12231B] dark:text-white">
                Estimate Your Annual VIP Tier &amp; Free Eggs
              </h2>
              <p className="text-sm text-[#525856] dark:text-white/70">
                Adjust your estimated weekly wholesale egg order to see how quickly your shop
                advances from Bronze to Platinum and accumulates free My Egg Bag credits.
              </p>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="loyalty-weekly-eggs"
                    className="font-semibold text-[#111827] dark:text-white/85"
                  >
                    Weekly Order Volume
                  </label>
                  <span className="font-bold text-[#1B3B2B] dark:text-emerald-400 tabular-nums">
                    {formatInt(weeklyEggs)} eggs / week ({(weeklyEggs / 30).toFixed(1)} trays)
                  </span>
                </div>
                <input
                  id="loyalty-weekly-eggs"
                  type="range"
                  min={50}
                  max={2000}
                  step={50}
                  value={weeklyEggs}
                  onChange={(e) => setWeeklyEggs(Number(e.target.value))}
                  className="w-full accent-[#1B3B2B] dark:accent-[#22C55E] cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F8F8F5] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525856] dark:text-white/55">
                  12-Month Volume
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white mt-2 tabular-nums">
                  {formatInt(annualEggs)}
                </div>
                <div className="text-xs text-[#525856] dark:text-white/60 mt-1">
                  Lifetime points earned
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F8F5] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525856] dark:text-white/55">
                  Free Egg Bag
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#16A34A] dark:text-emerald-400 mt-2 tabular-nums">
                  +{formatInt(annualFreeEggs)}
                </div>
                <div className="text-xs text-[#525856] dark:text-white/60 mt-1">
                  Free bonus eggs / year
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F8F5] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#525856] dark:text-white/55">
                  Projected Badge
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#1B3B2B] dark:text-[#D6B265] mt-2">
                  {projectedTier.name}
                </div>
                <div className="text-xs text-[#525856] dark:text-white/60 mt-1">
                  {projectedTier.subtitle}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
