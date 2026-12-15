import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Live Signed-In User Loyalty Card */}
      {firebaseUser && (
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] dark:text-[#86EFAC]">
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

      {/* Loyalty & Badge Guide (4 Octagonal Badges + Quick Example) */}
      <LoyaltyLandingSection
        isAuthenticated={Boolean(firebaseUser)}
        onCreateAccount={() => navigate(firebaseUser ? '/customer' : '/register')}
      />

      {/* Interactive Points & Egg Bag Simulator */}
      <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 sm:p-8">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B3B2B] dark:text-[#86EFAC]">
              <Calculator className="w-4 h-4" strokeWidth={1.75} />
              Loyalty &amp; Egg Bag Estimator
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[#12231B] dark:text-white">
              Estimate Your Annual VIP Tier &amp; Free Eggs
            </h2>
            <p className="text-sm text-[#525856] dark:text-[#9CA3AF]">
              Adjust your estimated weekly wholesale egg order to see how quickly your shop
              advances from Bronze to Platinum and accumulates free My Egg Bag credits.
            </p>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="loyalty-weekly-eggs"
                  className="font-semibold text-[#111827] dark:text-[#E5E7EB]"
                >
                  Weekly Order Volume
                </label>
                <span className="font-bold text-[#1B3B2B] dark:text-[#86EFAC] tabular-nums">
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
                className="w-full accent-[#1B3B2B] dark:accent-[#2E6F40] cursor-pointer"
              />
            </div>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                12-Month Volume
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white mt-2 tabular-nums">
                {formatInt(annualEggs)}
              </div>
              <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                Lifetime points earned
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                Free Egg Bag
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#16A34A] dark:text-[#4ADE80] mt-2 tabular-nums">
                +{formatInt(annualFreeEggs)}
              </div>
              <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                Free bonus eggs / year
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                Projected Badge
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#1B3B2B] dark:text-[#86EFAC] mt-2">
                {projectedTier.name}
              </div>
              <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                {projectedTier.subtitle}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
