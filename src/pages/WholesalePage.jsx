import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  Egg,
  MapPin,
  Store,
  Truck,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { subscribeDoc } from '../services/farmService';
import { computeEggBagDelta, formatInt, formatLkr } from '../utils/farmHelpers';
import ShopMap from '../components/ShopMap';

export default function WholesalePage() {
  const { firebaseUser } = useAuth();
  const navigate = useNavigate();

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      {/* Header + Live Rate Summary */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525856] dark:text-[#9CA3AF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
            WHOLESALE SUPPLY &amp; LIVE LOGISTICS
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] leading-[1.08]">
            Commercial Egg Supply &amp; Route-Tracked Delivery
          </h1>
          <p className="text-base text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
            Built for commercial retail partners across Sri Lanka (minimum order: 50 eggs). Place
            orders in the web portal or Android app, track dispatch status live, and earn{' '}
            <strong className="text-[#111827] dark:text-white">100 + 1 Free</strong> My Egg Bag
            credits automatically upon delivery.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate(firebaseUser ? '/customer' : '/register')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold px-5 py-3 text-sm transition cursor-pointer"
            >
              {firebaseUser ? 'Place Wholesale Order' : 'Register Commercial Shop'}
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#F3F4F6] font-semibold px-5 py-3 text-sm hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421] transition"
            >
              Request Custom Route Quote
            </Link>
          </div>
        </div>

        {/* Live Benchmark + Stock Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              LIVE WHOLESALE RATE
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[11px] font-semibold text-[#111827] dark:text-[#E5E7EB]">
              Firebase Synced
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-4">
              <div className="text-[11px] font-semibold text-[#525856] dark:text-[#9CA3AF]">
                Unit Egg Rate
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white mt-1 tabular-nums">
                {formatLkr(unitEggPrice)}
              </div>
              <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF] mt-1 tabular-nums">
                {formatLkr(unitEggPrice * 30)} / 30-egg tray
              </div>
            </div>
            <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-4">
              <div className="text-[11px] font-semibold text-[#525856] dark:text-[#9CA3AF]">
                Available Stock
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#16A34A] dark:text-[#4ADE80] mt-1 tabular-nums">
                {liveStock > 0 ? formatInt(liveStock) : 'Live'}
              </div>
              <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF] mt-1">
                Wilgamuwa Grading Hub
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Order Calculator + Fleet Map */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC]">
              <Calculator className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                Wholesale Order Calculator
              </h2>
              <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                Estimate tray cost and automatic My Egg Bag bonuses
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="wholesale-calc-eggs"
                className="font-semibold text-[#111827] dark:text-[#E5E7EB]"
              >
                Order Quantity (Eggs)
              </label>
              <span className="font-bold text-[#1B3B2B] dark:text-[#86EFAC] tabular-nums">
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
              className="w-full rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3.5 py-2.5 text-sm font-bold text-[#111827] dark:text-white tabular-nums outline-none focus:border-[#1B3B2B]"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {[100, 300, 600, 1500, 3000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCalcEggs(preset)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer tabular-nums ${
                    calcEggs === preset
                      ? 'bg-[#1B3B2B] text-white border-[#1B3B2B] dark:bg-[#2E6F40] dark:border-[#2E6F40]'
                      : 'bg-[#F3F4F2] dark:bg-[#1D2421] text-[#525856] dark:text-[#9CA3AF] border-[#E5E7E2] dark:border-[#262E2B]'
                  }`}
                >
                  {formatInt(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#525856] dark:text-[#9CA3AF]">Estimated Wholesale Total</span>
              <span className="font-heading text-lg font-extrabold text-[#111827] dark:text-white tabular-nums">
                {formatLkr(estimatedCost)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525856] dark:text-[#9CA3AF]">My Egg Bag Free Eggs</span>
              <span className="font-bold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                +{eggBagPreview.earnedBagEggs} free eggs
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#525856] dark:text-[#9CA3AF]">Carry-Over Remainder</span>
              <span className="font-semibold text-[#111827] dark:text-white tabular-nums">
                {eggBagPreview.newCarryOver} / 100 toward next free egg
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(firebaseUser ? '/customer' : '/register')}
            className="w-full rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold py-3 text-sm transition cursor-pointer"
          >
            {firebaseUser ? 'Proceed to Order in Customer Portal' : 'Create Account to Order'}
          </button>
        </div>

        {/* GPS Dispatch Map */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC]">
                <Truck className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                  Wilgamuwa Central Dispatch &amp; Delivery Network
                </h2>
                <p className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                  Centered at Matale, Wilgamuwa (7.5150° N, 80.9350° E)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              GPS Route-Tracked
            </span>
          </div>

          <ShopMap shops={[]} heightClass="h-[310px]" />
        </div>
      </div>

      {/* Commercial Partner Segments */}
      <div className="grid md:grid-cols-3 gap-6">
        {segments.map((seg) => (
          <div
            key={seg.title}
            className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 wf-card-hover"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC] mb-4">
              <seg.icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white flex items-center gap-2">
              {seg.title}
            </h3>
            <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-2 leading-relaxed">
              {seg.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Order Lifecycle Strip */}
      <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Egg className="w-5 h-5 text-[#1B3B2B] dark:text-[#86EFAC]" strokeWidth={1.75} />
          <div className="text-sm font-semibold text-[#111827] dark:text-white">
            Automated Order Lifecycle: Pending &rarr; Accepted &rarr; Dispatched &rarr; Delivered (+
            Loyalty &amp; Egg Bag Sync)
          </div>
        </div>
        <Link
          to="/loyalty"
          className="text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC] hover:underline"
        >
          Explore Loyalty Rewards &rarr;
        </Link>
      </div>
    </div>
  );
}
