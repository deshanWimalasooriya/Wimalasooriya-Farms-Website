import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  MapPin,
  Store,
  TrendingUp,
  Truck,
  Utensils,
} from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { handleMediaError, pageMedia } from '../config/pageMedia';
import { useAuth } from '../context/AuthContext';
import useCompanyLocation from '../hooks/useCompanyLocation';
import { subscribeDoc } from '../services/farmService';
import { computeEggBagDelta, formatInt, formatLkr } from '../utils/farmHelpers';
import ShopMap from '../components/ShopMap';

export default function WholesalePage() {
  const { firebaseUser } = useAuth();
  const navigate = useNavigate();
  const { location, directionsUrl, formattedCoords } = useCompanyLocation();

  const [settings, setSettings] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [calcEggs, setCalcEggs] = useState(300);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_settings', 'main_settings'], setSettings, () => {}),
      subscribeDoc(['farm_metrics', 'current'], setMetrics, () => {}),
      subscribeDoc(['farm_metrics', 'inventory'], setInventory, () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const unitEggPrice = Number(settings?.unitEggPrice ?? metrics?.unitEggPrice ?? 40);
  const liveStock = Number(inventory?.totalEggs ?? metrics?.todayEggCount ?? 0);
  const trays = (Math.max(0, calcEggs) / 30).toFixed(1);
  const estimatedCost = Math.max(0, calcEggs) * unitEggPrice;
  const eggBagPreview = computeEggBagDelta(0, calcEggs);

  const pricingTiers = [
    {
      tier: 'Single Standard Tray',
      volume: '30 Eggs (1 Tray)',
      rate: formatLkr(unitEggPrice),
      trayTotal: formatLkr(unitEggPrice * 30),
      status: 'Available',
    },
    {
      tier: 'Starter Retail Order',
      volume: '50 – 999 Eggs',
      rate: formatLkr(unitEggPrice),
      trayTotal: `${formatLkr(unitEggPrice * 30)} / tray`,
      status: 'Same-Day Sync',
    },
    {
      tier: 'Regular Bakery & Mart',
      volume: '1,000 – 4,999 Eggs',
      rate: formatLkr(unitEggPrice),
      trayTotal: 'Silver Priority Dispatch',
      status: 'Priority Queue',
    },
    {
      tier: 'Enterprise & Supermarket',
      volume: '5,000+ Eggs',
      rate: formatLkr(unitEggPrice),
      trayTotal: 'Dedicated Route Fleet',
      status: 'Guaranteed Allocation',
    },
  ];

  const routes = [
    { corridor: 'Matale – Wilgamuwa – Hettipola', window: '6:30 AM Daily', status: 'Active' },
    { corridor: 'Kandy – Peradeniya – Gampola', window: '7:30 AM Daily', status: 'Active' },
    { corridor: 'Kurunegala – Dambulla Corridor', window: '8:00 AM Daily', status: 'Active' },
    { corridor: 'Colombo – Gampaha Commercial', window: '9:00 AM Scheduled', status: 'Dispatched' },
  ];

  const segments = [
    {
      icon: Store,
      title: 'Supermarkets & Mini-Marts',
      desc: 'Consistent daily replenishment with clean graded trays and digital order receipts.',
    },
    {
      icon: Utensils,
      title: 'Bakeries & Confectioners',
      desc: 'High-volume fresh egg supply scheduled around morning production shifts.',
    },
    {
      icon: Building2,
      title: 'Hotels & Catering Kitchens',
      desc: 'Traceable Matale farm harvests with predictable wholesale rate syncing.',
    },
  ];

  return (
    <div className="pb-20">
      <PageHeroHeader
        category="WHOLESALE SUPPLY & LIVE LOGISTICS"
        title="Commercial Egg Supply & Route-Tracked Delivery"
        subtitle="Built for supermarkets, bakeries, hotels, and retail shops (minimum order: 50 eggs). Every 100 delivered eggs earns 1 free My Egg Bag credit."
        media={pageMedia.wholesaleBanner}
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] px-5 py-4 min-w-[240px]">
            <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/65">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                LIVE BENCHMARK
              </span>
              <span className="text-[#0F764A] dark:text-[#10B981]">FIREBASE SYNC</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-heading text-2xl font-bold text-[#0D2117] dark:text-white tabular-nums">
                {formatLkr(unitEggPrice)}
              </span>
              <span className="text-xs text-[#4B5E54] dark:text-white/65">/ Egg</span>
              <TrendingUp className="w-4 h-4 text-[#10B981] ml-1" strokeWidth={1.75} />
            </div>
            <div className="text-[11px] text-[#4B5E54] dark:text-white/60 mt-1 tabular-nums">
              Stock: {liveStock > 0 ? `${formatInt(liveStock)} eggs` : 'Live Sync'}
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {/* Dedicated Wholesale Supply Visual Showcase */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] shadow-lg bg-white dark:bg-[#111E17]">
            <img
              src={pageMedia.wholesaleBanner.src}
              onError={handleMediaError(pageMedia.wholesaleBanner)}
              loading="eager"
              decoding="async"
              alt={pageMedia.wholesaleBanner.alt}
              className="w-full h-[260px] sm:h-[300px] object-cover object-center block"
            />
          </div>
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-[11px] font-semibold">
                Commercial Grading Standard
              </span>
              <h2 className="font-heading text-xl font-extrabold text-[#0D2117] dark:text-white">
                Uniform 30-Egg Trays Graded Daily
              </h2>
              <p className="text-sm text-[#4B5E54] dark:text-white/70 leading-relaxed">
                Every wholesale consignment leaves our Wilgamuwa &amp; Matale facility packed in
                fresh pulp trays, verified at the same-day Firestore rate, and credited toward your
                100 + 1 Free My Egg Bag rewards.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#DCE6E0] dark:border-[#1E3529] text-xs">
              <div>
                <div className="text-[#4B5E54] dark:text-white/60">Minimum Order</div>
                <div className="font-bold text-[#0D2117] dark:text-white tabular-nums mt-0.5">
                  50 Eggs
                </div>
              </div>
              <div>
                <div className="text-[#4B5E54] dark:text-white/60">30-Egg Tray</div>
                <div className="font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums mt-0.5">
                  {formatLkr(unitEggPrice * 30)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calculator + Map Row */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                <Calculator className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                  Wholesale Order Calculator
                </h2>
                <p className="text-xs text-[#4B5E54] dark:text-white/65">
                  Estimate tray cost &amp; automatic My Egg Bag bonuses
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="wholesale-calc-eggs"
                  className="font-semibold text-[#0D2117] dark:text-white/85"
                >
                  Order Quantity (Eggs)
                </label>
                <span className="font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums">
                  {formatInt(calcEggs)} eggs ({trays} trays)
                </span>
              </div>
              <input
                id="wholesale-calc-eggs"
                type="number"
                min={50}
                step={10}
                value={calcEggs}
                onChange={(e) => setCalcEggs(Math.max(50, Number(e.target.value || 50)))}
                className="w-full rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] text-[#0D2117] dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white px-3.5 py-2.5 text-sm font-bold tabular-nums outline-none focus:border-[#0F764A] dark:focus:border-[#10B981]"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[100, 300, 600, 1500, 3000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCalcEggs(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer tabular-nums ${
                      calcEggs === preset
                        ? 'bg-[#0F764A] text-white border-[#0F764A] dark:bg-[#10B981] dark:text-[#04140B] dark:border-[#10B981]'
                        : 'bg-[#EEF5F1] border-[#DCE6E0] text-[#4B5E54] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white/75'
                    }`}
                  >
                    {formatInt(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E54] dark:text-white/65">Estimated Wholesale Total</span>
                <span className="font-heading text-lg font-extrabold text-[#0D2117] dark:text-white tabular-nums">
                  {formatLkr(estimatedCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E54] dark:text-white/65">My Egg Bag Free Eggs</span>
                <span className="font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums">
                  +{eggBagPreview.earnedBagEggs} free eggs
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4B5E54] dark:text-white/65">Carry-Over Remainder</span>
                <span className="font-semibold text-[#0D2117] dark:text-white tabular-nums">
                  {eggBagPreview.newCarryOver} / 100 toward next free egg
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate(firebaseUser ? '/customer' : '/register')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold py-3 px-4 text-sm transition-all cursor-pointer"
              >
                {firebaseUser ? 'Order in Shop Portal' : 'Create Account to Order'}
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-[#DCE6E0] bg-white hover:bg-[#EEF5F1] text-[#0D2117] dark:bg-white/10 dark:hover:bg-white/15 dark:text-white dark:border-[#1E3529] font-semibold py-3 px-4 text-sm transition"
              >
                Inquiry Desk
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                  <Truck className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                    {location.hubName}
                  </h2>
                  <p className="text-xs text-[#4B5E54] dark:text-white/65 tabular-nums">
                    {location.address} ({formattedCoords})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF5F1] border border-[#DCE6E0] text-[#0F764A] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white text-xs font-semibold hover:opacity-85 transition"
                >
                  Directions &rarr;
                </a>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-xs font-semibold">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
                  GPS Route-Tracked
                </span>
              </div>
            </div>

            <ShopMap shops={[]} heightClass="h-[320px]" />
          </div>
        </div>

        {/* Tray Pricing Breakdown & Route Schedule Tables */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
              Tray &amp; Consignment Pricing Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#EEF5F1] dark:bg-white/[0.03] border-b border-[#DCE6E0] dark:border-[#1E3529] text-[#4B5E54] dark:text-white/60 uppercase tracking-[0.12em] text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">Tier</th>
                    <th className="py-2.5 px-3 font-semibold">Volume</th>
                    <th className="py-2.5 px-3 font-semibold">Benchmark</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE6E0] dark:divide-[#1E3529]">
                  {pricingTiers.map((row) => (
                    <tr
                      key={row.tier}
                      className="hover:bg-[#F7FAF8] dark:hover:bg-white/[0.04] transition"
                    >
                      <td className="py-3 px-3 font-semibold text-[#0D2117] dark:text-white">
                        {row.tier}
                      </td>
                      <td className="py-3 px-3 text-[#4B5E54] dark:text-white/70 tabular-nums">
                        {row.volume}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#0D2117] dark:text-white tabular-nums">
                        {row.trayTotal}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#0F764A] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border-[#10B981]/30">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
              Daily Fleet Route Schedule
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#EEF5F1] dark:bg-white/[0.03] border-b border-[#DCE6E0] dark:border-[#1E3529] text-[#4B5E54] dark:text-white/60 uppercase tracking-[0.12em] text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">Corridor</th>
                    <th className="py-2.5 px-3 font-semibold">Dispatch Window</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE6E0] dark:divide-[#1E3529]">
                  {routes.map((r) => (
                    <tr
                      key={r.corridor}
                      className="hover:bg-[#F7FAF8] dark:hover:bg-white/[0.04] transition"
                    >
                      <td className="py-3 px-3 font-semibold text-[#0D2117] dark:text-white">
                        {r.corridor}
                      </td>
                      <td className="py-3 px-3 text-[#4B5E54] dark:text-white/70 tabular-nums">
                        {r.window}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ECFDF5] text-[#0F764A] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border-[#10B981]/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Commercial Partner Segments */}
        <div className="grid md:grid-cols-3 gap-6">
          {segments.map((seg) => (
            <div
              key={seg.title}
              className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 wf-card-hover"
            >
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center mb-4">
                <seg.icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                {seg.title}
              </h3>
              <p className="text-sm text-[#4B5E54] dark:text-white/70 mt-2 leading-relaxed">
                {seg.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
