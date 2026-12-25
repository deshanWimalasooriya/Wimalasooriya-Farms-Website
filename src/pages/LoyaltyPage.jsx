import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Calculator } from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { handleMediaError, pageMedia } from '../config/pageMedia';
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
        media={pageMedia.loyaltyBanner}
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] px-5 py-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#D97706]/25 text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B] flex items-center justify-center">
              <Award className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/55">
                Program Structure
              </div>
              <div className="font-heading text-sm font-bold text-[#0D2117] dark:text-white">
                4 VIP Tiers &bull; 100 + 1 Free
              </div>
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {/* Dedicated Daylight Egg Harvest Banner */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] shadow-lg bg-white dark:bg-[#111E17]">
            <img
              src={pageMedia.loyaltyBanner.src}
              onError={handleMediaError(pageMedia.loyaltyBanner)}
              loading="eager"
              decoding="async"
              alt={pageMedia.loyaltyBanner.alt}
              className="w-full h-[250px] sm:h-[290px] object-cover object-center block"
            />
          </div>
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#D97706]/25 text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B] text-[11px] font-semibold">
                100 + 1 Free Auto-Accrual
              </span>
              <h2 className="font-heading text-xl font-extrabold text-[#0D2117] dark:text-white">
                Every Morning Harvest Earns Free Stock
              </h2>
              <p className="text-sm text-[#4B5E54] dark:text-white/70 leading-relaxed">
                Whether your shop orders 60 eggs today or 3,000 eggs weekly, every delivered egg
                counts toward your lifetime VIP badge and never loses carry-over progress.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DCE6E0] dark:border-[#1E3529] text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981]">
                Zero Expiry Points
              </span>
              <span className="px-3 py-1 rounded-full bg-[#EEF5F1] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white/85">
                Instant Claim Requests
              </span>
            </div>
          </div>
        </div>

        {firebaseUser && (
          <div className="space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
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
        <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 sm:p-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                <Calculator className="w-4 h-4" strokeWidth={1.75} />
                Instant Points &amp; Egg Bag Estimator
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-[#0D2117] dark:text-white">
                Estimate Your Annual VIP Tier &amp; Free Eggs
              </h2>
              <p className="text-sm text-[#4B5E54] dark:text-white/70">
                Adjust your estimated weekly wholesale egg order to see how quickly your shop
                advances from Bronze to Platinum and accumulates free My Egg Bag credits.
              </p>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="loyalty-weekly-eggs"
                    className="font-semibold text-[#0D2117] dark:text-white/85"
                  >
                    Weekly Order Volume
                  </label>
                  <span className="font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums">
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
                  className="w-full accent-[#0F764A] dark:accent-[#10B981] cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-6 grid sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4B5E54] dark:text-white/55">
                  12-Month Volume
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#0D2117] dark:text-white mt-2 tabular-nums">
                  {formatInt(annualEggs)}
                </div>
                <div className="text-xs text-[#4B5E54] dark:text-white/60 mt-1">
                  Lifetime points earned
                </div>
              </div>

              <div className="rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:border-[#10B981]/30 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F764A] dark:text-[#10B981]">
                  Free Egg Bag
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#0F764A] dark:text-[#10B981] mt-2 tabular-nums">
                  +{formatInt(annualFreeEggs)}
                </div>
                <div className="text-xs text-[#4B5E54] dark:text-white/65 mt-1">
                  Free bonus eggs / year
                </div>
              </div>

              <div className="rounded-xl bg-[#FEF3C7] border border-[#D97706]/25 dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 p-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D97706] dark:text-[#F59E0B]">
                  Projected Badge
                </div>
                <div className="font-heading text-2xl font-extrabold text-[#0D2117] dark:text-white mt-2">
                  {projectedTier.name}
                </div>
                <div className="text-xs text-[#4B5E54] dark:text-white/65 mt-1">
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
