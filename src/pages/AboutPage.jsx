import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Egg,
  Globe2,
  Layers,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { handleMediaError, pageMedia } from '../config/pageMedia';
import useCompanyLocation from '../hooks/useCompanyLocation';
import { subscribeDoc } from '../services/farmService';
import { formatInt } from '../utils/farmHelpers';

const MotionDiv = motion.div;

export default function AboutPage() {
  const { location, directionsUrl } = useCompanyLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());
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

  const growthMilestones = [
    {
      phase: 'PHASE 01',
      scale: '50-Hen',
      title: '50-Hen Proven Baseline',
      tag: 'Validated Operations',
      icon: Egg,
      desc: 'Digital yield logging, feed-to-egg conversion tracking, and direct Matale retail shop fulfillment built into our core ledger.',
    },
    {
      phase: 'PHASE 02',
      scale: '250-Hen',
      title: '250-Hen Modular Hub',
      tag: 'Solar-Powered Unit',
      icon: ShieldCheck,
      desc: 'Replicable insulated layer shed unit with automated water lines, rooftop photovoltaic power, and cloud telemetry.',
    },
    {
      phase: 'PHASE 03',
      scale: '500-Hen',
      title: '500-Hen Enterprise Scale',
      tag: 'Multi-Shed Cluster',
      icon: Building2,
      desc: 'Synchronized multi-shed harvesting with galvanized bulk feed silos, commercial 30-egg tray grading, and scheduled B2B routes.',
    },
    {
      phase: 'PHASE 04',
      scale: '2,000-Hen',
      title: '2,000-Hen Island-Wide Vision',
      tag: 'Regional Network',
      icon: Globe2,
      desc: 'Full Wilgamuwa & Central Province flagship distribution supplying supermarkets, bakeries, hotels, and retail shops nationwide.',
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
        media={pageMedia.aboutBanner}
        rightSlot={
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] px-5 py-3.5 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/60">
              Estate Capacity
            </div>
            <div className="font-heading text-2xl font-bold text-[#0D2117] dark:text-white tabular-nums mt-0.5">
              {formatInt(maxCapacity)} Hens
            </div>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 space-y-16">
        {/* Asymmetric Split Layout: Dedicated About Banner + 4 Clean Metric Badges */}
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] bg-white dark:bg-[#111E17] shadow-lg relative">
            <img
              src={pageMedia.aboutBanner.src}
              onError={handleMediaError(pageMedia.aboutBanner)}
              loading="eager"
              decoding="async"
              alt={pageMedia.aboutBanner.alt}
              className="w-full h-full min-h-[300px] max-h-[430px] object-cover object-center block"
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/94 backdrop-blur-md border border-[#DCE6E0] dark:bg-[#111E17]/92 dark:border-[#1E3529] p-4 flex items-center justify-between gap-3 shadow-md">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981] truncate">
                  {location.hubName}
                </div>
                <div className="text-xs text-[#4B5E54] dark:text-white/75 mt-0.5 truncate">
                  {location.address}
                </div>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-[11px] font-semibold shrink-0 hover:opacity-85 transition"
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
                className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 flex flex-col justify-between wf-card-hover"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                    <m.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="text-xs font-bold text-[#D97706] dark:text-[#F59E0B] tabular-nums">
                    {m.value}
                  </span>
                </div>
                <div className="mt-5">
                  <h2 className="font-heading text-base font-bold text-[#0D2117] dark:text-white">
                    {m.title}
                  </h2>
                  <p className="text-xs text-[#4B5E54] dark:text-white/65 mt-1.5 leading-relaxed">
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
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
              Operations Pipeline
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0D2117] dark:text-white mt-1">
              From Layer Shed to Retail Shelf
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {timeline.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 space-y-4 wf-card-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                    {item.step}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-[#EEF5F1] border border-[#DCE6E0] text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/25 dark:text-[#10B981] flex items-center justify-center">
                    <item.icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                </div>
                <h3 className="font-heading text-lg font-bold text-[#0D2117] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4B5E54] dark:text-white/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll-Reveal Modular Expansion Architecture */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                Scalable Blueprint
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0D2117] dark:text-white mt-1">
                Structured Modular Expansion Architecture
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#D97706]/25 dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 px-3 py-1 text-xs font-semibold text-[#D97706] dark:text-[#F59E0B]">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.75} />
              50 &rarr; 2,000+ Hen Trajectory
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {growthMilestones.map((m, idx) => (
              <MotionDiv
                key={m.phase}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-6 flex flex-col justify-between gap-5 wf-card-hover"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                      {m.phase}
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                      <m.icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                  </div>

                  <div>
                    <div className="font-heading text-2xl font-extrabold text-[#0D2117] dark:text-white tabular-nums">
                      {m.scale}
                    </div>
                    <h3 className="font-heading text-sm font-bold text-[#0D2117] dark:text-white/90 mt-1">
                      {m.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#4B5E54] dark:text-white/65 leading-relaxed">
                    {m.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DCE6E0] dark:border-[#1E3529] flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#D97706] dark:text-[#F59E0B]">{m.tag}</span>
                  <span className="text-[#4B5E54] dark:text-white/50 tabular-nums">
                    Step 0{idx + 1}
                  </span>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>

        {/* Bottom CTA Card (Clean Daylight Card with Forest Emerald CTA in Light Mode) */}
        <div className="rounded-3xl bg-white border border-[#DCE6E0] shadow-lg dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F764A] dark:text-[#10B981]">
              <Truck className="w-4 h-4" strokeWidth={1.75} />
              Direct B2B Wholesale Supply
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0D2117] dark:text-white">
              Partner with Wimalasooriya Farms for Reliable Daily Egg Supply
            </h2>
            <p className="text-sm text-[#4B5E54] dark:text-white/75">
              Register your commercial shop in minutes and unlock automated 100 + 1 Free Egg Bag
              credits on every delivered order.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/wholesale"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EEF5F1] hover:bg-[#DCE6E0] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/10 dark:hover:bg-white/15 dark:border-[#1E3529] dark:text-white font-semibold px-5 py-3 text-sm transition"
            >
              Wholesale Pricing
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-5 py-3 text-sm transition-all"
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
