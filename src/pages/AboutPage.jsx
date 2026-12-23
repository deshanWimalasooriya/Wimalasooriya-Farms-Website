import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Egg,
  Layers,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import useCompanyLocation from '../hooks/useCompanyLocation';
import { subscribeDoc } from '../services/farmService';
import { formatInt } from '../utils/farmHelpers';

export default function AboutPage() {
  const { location, directionsUrl } = useCompanyLocation();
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

  const metricBadges = [
    {
      icon: ShieldCheck,
      title: 'Biosecurity Standards',
      value: '100% Audited',
      desc: 'Ventilated layer sheds & daily veterinary oversight',
    },
    {
      icon: ClipboardCheck,
      title: 'Farm-to-Partner Traceability',
      value: 'Atomic Ledger',
      desc: 'Batch-verified yields synced across every portal',
    },
    {
      icon: MapPin,
      title: 'GPS Fleet Coverage',
      value: 'Island-Wide',
      desc: 'Matale, Wilgamuwa & Hettipola corridor',
    },
    {
      icon: Layers,
      title: 'Digitally Audited Inventory',
      value: activeHens > 0 ? `${formatInt(activeHens)} Hens` : `${formatInt(maxCapacity)} Cap.`,
      desc: 'Real-time shed & egg inventory tracking',
    },
  ];

  const timeline = [
    {
      step: 'STAGE 01',
      icon: ShieldCheck,
      title: 'Modular Layer Housing',
      desc: 'Climate-ventilated layer sheds in Wilgamuwa, Matale maintain strict biosecurity, scheduled feed quality logs, and batch-level hen counts.',
    },
    {
      step: 'STAGE 02',
      icon: Egg,
      title: 'Daily Quality Grading',
      desc: 'Morning harvests are collected, inspected for shell integrity, separated for home or breakage deductions, and synced straight to wholesale inventory.',
    },
    {
      step: 'STAGE 03',
      icon: Truck,
      title: 'Island-Wide GPS Dispatch',
      desc: 'Confirmed commercial shop orders ship along GPS-monitored fleet routes with automated 100 + 1 Free My Egg Bag credit accrual.',
    },
  ];

  return (
    <div className="pb-20">
      <PageHeroHeader
        category="ABOUT WIMALASOORIYA FARMS"
        title="Modern Layer Poultry Operations Built on Digital Transparency."
        subtitle={`Headquartered at ${location.address}, ${
          settings?.companyName || 'Wimalasooriya Farms (Pvt) Ltd'
        } combines disciplined poultry husbandry with real-time cloud auditing.`}
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#E3E7E1] dark:bg-white/[0.06] dark:border-white/12 px-5 py-3.5 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525856] dark:text-white/55">
              Estate Capacity
            </div>
            <div className="font-heading text-2xl font-bold text-[#12231B] dark:text-white tabular-nums mt-0.5">
              {formatInt(maxCapacity)} Hens
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 space-y-16">
        {/* Asymmetric Split Layout: /farm-hero.jpeg + 4 Glass Metric Badges */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E3E7E1] dark:border-white/12 bg-white dark:bg-[#121C16]/80 shadow-sm dark:shadow-2xl relative">
            <img
              src="/farm-hero.jpeg"
              loading="eager"
              decoding="async"
              alt="Wimalasooriya Farms modular commercial layer sheds and feed silos in the Matale hills, Sri Lanka"
              className="w-full h-full min-h-[300px] max-h-[430px] object-cover object-center block"
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/95 border border-[#E3E7E1] dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/15 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400 truncate">
                  {location.hubName}
                </div>
                <div className="text-xs text-[#525856] dark:text-white/75 mt-0.5 truncate">
                  {location.address}
                </div>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-400/25 dark:text-emerald-300 text-[11px] font-semibold shrink-0 hover:opacity-85 transition"
              >
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                Verified Location
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            {metricBadges.map((m) => (
              <div
                key={m.title}
                className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 flex flex-col justify-between wf-card-hover"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center">
                    <m.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-xs font-bold text-[#1B3B2B] dark:text-[#D6B265] tabular-nums">
                    {m.value}
                  </span>
                </div>
                <div className="mt-5">
                  <h2 className="font-heading text-base font-bold text-[#111827] dark:text-white">
                    {m.title}
                  </h2>
                  <p className="text-xs text-[#525856] dark:text-white/65 mt-1.5 leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3-Column Operations Timeline */}
        <div className="space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
              Operations Pipeline
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#12231B] dark:text-white mt-1">
              From Layer Shed to Retail Shelf
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {timeline.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-6 space-y-4 wf-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1B3B2B] dark:text-emerald-400">
                    {item.step}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-white/90 flex items-center justify-center">
                    <item.icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                </div>
                <h3 className="font-heading text-lg font-bold text-[#111827] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-[#525856] dark:text-white/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div className="rounded-2xl bg-[#1B3B2B] text-white dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border dark:border-white/15 dark:shadow-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Truck className="w-4 h-4" strokeWidth={1.75} />
              Direct B2B Wholesale Supply
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-white">
              Partner with Wimalasooriya Farms for Reliable Daily Egg Supply
            </h2>
            <p className="text-sm text-white/75">
              Register your commercial shop in minutes and unlock automated 100 + 1 Free Egg Bag
              credits on every delivered order.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/wholesale"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white font-semibold px-5 py-3 text-sm transition"
            >
              Wholesale Pricing
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#EDF2EE] text-[#101C15] font-semibold px-5 py-3 text-sm shadow-lg transition"
            >
              Register Shop Account
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
