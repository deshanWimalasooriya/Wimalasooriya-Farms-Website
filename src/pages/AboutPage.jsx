import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Egg,
  Layers,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { subscribeDoc } from '../services/farmService';
import { formatInt } from '../utils/farmHelpers';

export default function AboutPage() {
  const [metrics, setMetrics] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const unsubs = [
      subscribeDoc(['farm_metrics', 'current'], setMetrics, () => {}),
      subscribeDoc(['farm_settings', 'main_settings'], setSettings, () => {}),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const maxCapacity = Number(settings?.maxHenCapacity || 10000);
  const activeHens = Number(metrics?.currentHenCount || 0);

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Strict Biosecurity Standards',
      desc: 'Controlled ventilated layer sheds, scheduled veterinary oversight, feed quality logs, and daily flock health monitoring in Wilgamuwa, Matale.',
    },
    {
      icon: Egg,
      title: 'Same-Day Harvest Grading',
      desc: 'Every morning collection is logged, inspected for shell integrity, separated for home or breakage deductions, and synced straight to wholesale stock.',
    },
    {
      icon: Layers,
      title: '3-Portal Cloud Synchronization',
      desc: 'Admin Command Center, Commercial Shop Portal, and Stakeholder Equity Ledger stay synchronized via atomic Firestore transaction rules.',
    },
  ];

  const workflow = [
    {
      step: '01',
      title: 'Morning Shed Collection',
      desc: 'Fresh layer harvests are recorded per shed batch directly into the farm ledger.',
    },
    {
      step: '02',
      title: 'Hygiene & Shell Grading',
      desc: 'Eggs are graded by weight and quality; breakage is logged transparently to keep inventory exact.',
    },
    {
      step: '03',
      title: 'Tray Allocation & Packing',
      desc: 'Confirmed wholesale orders from Commercial Shops are packed with automatic My Egg Bag bonuses.',
    },
    {
      step: '04',
      title: 'GPS-Tracked Route Dispatch',
      desc: 'Assigned delivery vehicles depart our Matale, Wilgamuwa hub along the Hettipola and island-wide corridors.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      {/* Header */}
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525856] dark:text-[#9CA3AF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1B3B2B] dark:bg-[#22C55E]" />
            ABOUT WIMALASOORIYA FARMS
          </div>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] leading-[1.08]">
            Modern Layer Poultry Operations Built on Digital Transparency.
          </h1>
          <p className="text-base text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
            Headquartered in Matale, Wilgamuwa along the Central Province supply corridor,{' '}
            {settings?.companyName || 'Wimalasooriya Farms (Pvt) Ltd'} combines disciplined poultry
            husbandry with real-time cloud auditing across every egg harvested, graded, and
            delivered.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/wholesale"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold px-5 py-3 text-sm transition"
            >
              View Wholesale Supply
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#F3F4F6] font-semibold px-5 py-3 text-sm hover:bg-[#F3F4F2] dark:hover:bg-[#1D2421] transition"
            >
              Contact Farm Desk
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-[#E5E7E2] dark:border-[#262E2B] bg-white dark:bg-[#161B19]">
            <img
              src="/farm-hero.jpeg"
              loading="lazy"
              decoding="async"
              alt="Wimalasooriya Farms modular commercial layer sheds and feed silos in the Matale hills, Sri Lanka"
              className="w-full h-56 sm:h-64 object-cover object-center block"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                Shed Capacity
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#111827] dark:text-white mt-2 tabular-nums">
                {formatInt(maxCapacity)} Hens
              </div>
              <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                Wilgamuwa Central Complex
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                Active Flock
              </div>
              <div className="font-heading text-2xl font-extrabold text-[#16A34A] dark:text-[#4ADE80] mt-2 tabular-nums">
                {activeHens > 0 ? `${formatInt(activeHens)} Hens` : 'Live Sync'}
              </div>
              <div className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-1">
                Audited flock ledger
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5 col-span-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC]">
                <ClipboardCheck className="w-4 h-4" strokeWidth={1.75} />
                Supply Hubs: Matale &bull; Wilgamuwa &bull; Hettipola
              </div>
              <p className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-2 leading-relaxed">
                Every delivery vehicle maintains compliance tracking (insurance, revenue license,
                fitness, and eco test dates) synchronized in our Fleet Logistics Console.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Operational Pillars */}
      <div className="grid md:grid-cols-3 gap-6">
        {pillars.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 wf-card-hover"
          >
            <div className="w-11 h-11 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC] mb-4">
              <item.icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <h2 className="font-heading text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {item.title}
            </h2>
            <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-2 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Hygiene & Grading Workflow */}
      <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#12231B] dark:text-[#F9FAFB]">
              Farm-to-Shop Quality Pipeline
            </h2>
            <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-1">
              End-to-end operational traceability from layer shed to retail shelf.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-xs font-semibold text-[#1B3B2B] dark:text-[#86EFAC]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" strokeWidth={1.75} />
            Daily Veterinary &amp; Feed Audits
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {workflow.map((w) => (
            <div
              key={w.step}
              className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-5 space-y-2"
            >
              <span className="text-xs font-bold text-[#1B3B2B] dark:text-[#86EFAC] tabular-nums">
                STEP {w.step}
              </span>
              <h3 className="font-heading text-sm font-bold text-[#111827] dark:text-white">
                {w.title}
              </h3>
              <p className="text-xs text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
                {w.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA Banner */}
      <div className="rounded-2xl bg-[#1B3B2B] dark:bg-[#161B19] border border-[#1B3B2B] dark:border-[#262E2B] p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <Truck className="w-4 h-4" strokeWidth={1.75} />
            Direct B2B Wholesale Supply
          </div>
          <h2 className="font-heading text-2xl font-extrabold">
            Partner with Wimalasooriya Farms for Reliable Daily Egg Supply
          </h2>
          <p className="text-sm text-white/80">
            Register your commercial shop in minutes and unlock automated 100 + 1 Free Egg Bag
            credits on every delivered order.
          </p>
        </div>
        <Link
          to="/register"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#1B3B2B] hover:bg-[#F3F4F2] font-bold px-5 py-3 text-sm shrink-0 transition"
        >
          Register Shop Account
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}
