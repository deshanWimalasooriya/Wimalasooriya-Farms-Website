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
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#E3E7E1] dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/15 px-5 py-4 min-w-[240px]">
            <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#525856] dark:text-white/65">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                LIVE BENCHMARK
              </span>
              <span className="text-[#16A34A] dark:text-emerald-400">FIREBASE SYNC</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-heading text-2xl font-bold text-[#12231B] dark:text-white tabular-nums">
                {formatLkr(unitEggPrice)}
              </span>
              <span className="text-xs text-[#525856] dark:text-white/65">/ Egg</span>
              <TrendingUp className="w-4 h-4 text-[#22C55E] ml-1" strokeWidth={1.75} />
            </div>
            <div className="text-[11px] text-[#525856] dark:text-white/60 mt-1 tabular-nums">
              Stock: {liveStock > 0 ? `${formatInt(liveStock)} eggs` : 'Live Sync'}
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {/* Calculator + Map Row */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center">
                <Calculator className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                  Wholesale Order Calculator
                </h2>
                <p className="text-xs text-[#525856] dark:text-white/65">
                  Estimate tray cost &amp; automatic My Egg Bag bonuses
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="wholesale-calc-eggs"
                  className="font-semibold text-[#111827] dark:text-white/85"
                >
                  Order Quantity (Eggs)
                </label>
                <span className="font-bold text-[#1B3B2B] dark:text-emerald-400 tabular-nums">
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
                className="w-full rounded-xl bg-[#F8F8F5] border border-[#E3E7E1] text-[#111827] dark:bg-white/[0.05] dark:border-white/15 dark:text-white px-3.5 py-2.5 text-sm font-bold tabular-nums outline-none focus:border-[#1B3B2B] dark:focus:border-emerald-400/60"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[100, 300, 600, 1500, 3000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCalcEggs(preset)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer tabular-nums ${
                      calcEggs === preset
                        ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] dark:bg-white dark:text-[#101C15] dark:border-white'
                        : 'bg-[#F3F4F2] border-[#E3E7E1] text-[#525856] dark:bg-white/[0.06] dark:border-white/10 dark:text-white/75'
                    }`}
                  >
                    {formatInt(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/10 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#525856] dark:text-white/65">Estimated Wholesale Total</span>
                <span className="font-heading text-lg font-extrabold text-[#111827] dark:text-white tabular-nums">
                  {formatLkr(estimatedCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525856] dark:text-white/65">My Egg Bag Free Eggs</span>
                <span className="font-bold text-[#16A34A] dark:text-emerald-400 tabular-nums">
                  +{eggBagPreview.earnedBagEggs} free eggs
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525856] dark:text-white/65">Carry-Over Remainder</span>
                <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                  {eggBagPreview.newCarryOver} / 100 toward next free egg
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate(firebaseUser ? '/customer' : '/register')}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] font-semibold py-3 px-4 text-sm shadow-lg transition cursor-pointer"
              >
                {firebaseUser ? 'Order in Shop Portal' : 'Create Account to Order'}
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-[#E3E7E1] bg-white hover:bg-[#F3F4F2] text-[#111827] dark:bg-white/10 dark:hover:bg-white/18 dark:text-white dark:border-white/20 font-semibold py-3 px-4 text-sm transition"
              >
                Inquiry Desk
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center">
                  <Truck className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                    {location.hubName}
                  </h2>
                  <p className="text-xs text-[#525856] dark:text-white/65 tabular-nums">
                    {location.address} ({formattedCoords})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/12 dark:text-white text-xs font-semibold hover:opacity-85 transition"
                >
                  Directions &rarr;
                </a>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300 text-xs font-semibold">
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
          <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
              Tray &amp; Consignment Pricing Breakdown
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F3F4F2] dark:bg-white/[0.03] border-b border-[#E3E7E1] dark:border-white/10 text-[#525856] dark:text-white/55 uppercase tracking-[0.12em] text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">Tier</th>
                    <th className="py-2.5 px-3 font-semibold">Volume</th>
                    <th className="py-2.5 px-3 font-semibold">Benchmark</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7E1] dark:divide-white/10">
                  {pricingTiers.map((row) => (
                    <tr
                      key={row.tier}
                      className="hover:bg-[#F8F8F5] dark:hover:bg-white/[0.04] transition"
                    >
                      <td className="py-3 px-3 font-semibold text-[#111827] dark:text-white">
                        {row.tier}
                      </td>
                      <td className="py-3 px-3 text-[#525856] dark:text-white/70 tabular-nums">
                        {row.volume}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#111827] dark:text-white tabular-nums">
                        {row.trayTotal}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-4">
            <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
              Daily Fleet Route Schedule
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F3F4F2] dark:bg-white/[0.03] border-b border-[#E3E7E1] dark:border-white/10 text-[#525856] dark:text-white/55 uppercase tracking-[0.12em] text-[11px]">
                    <th className="py-2.5 px-3 font-semibold">Corridor</th>
                    <th className="py-2.5 px-3 font-semibold">Dispatch Window</th>
                    <th className="py-2.5 px-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E7E1] dark:divide-white/10">
                  {routes.map((r) => (
                    <tr
                      key={r.corridor}
                      className="hover:bg-[#F8F8F5] dark:hover:bg-white/[0.04] transition"
                    >
                      <td className="py-3 px-3 font-semibold text-[#111827] dark:text-white">
                        {r.corridor}
                      </td>
                      <td className="py-3 px-3 text-[#525856] dark:text-white/70 tabular-nums">
                        {r.window}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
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
              className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 wf-card-hover"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center mb-4">
                <seg.icon className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                {seg.title}
              </h3>
              <p className="text-sm text-[#525856] dark:text-white/70 mt-2 leading-relaxed">
                {seg.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
