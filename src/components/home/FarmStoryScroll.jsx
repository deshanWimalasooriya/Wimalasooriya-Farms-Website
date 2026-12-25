import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  MapPin,
  Package,
  RotateCw,
  ShieldCheck,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { handleMediaError, pageMedia } from '../../config/pageMedia';
import useCompanyLocation from '../../hooks/useCompanyLocation';
import { dashboardPathForRole, formatLkr } from '../../utils/farmHelpers';

const FarmStage3D = lazy(() => import('../three/FarmStage3D'));
const MotionDiv = motion.div;

const CHAPTERS = [
  {
    index: 0,
    num: '01',
    eyebrow: 'CHAPTER 01 • BIOSECURE ORIGINS',
    title: 'Solar-Powered Layer Hubs in Matale & Wilgamuwa',
    body: 'Three modular insulated layer sheds equipped with rooftop photovoltaic arrays and galvanized feed silos maintain strict biosecurity and consistent climate control across Central Province.',
    icon: ShieldCheck,
    metrics: ['3 Solar Layer Sheds', '2 Galvanized Silos'],
  },
  {
    index: 1,
    num: '02',
    eyebrow: 'CHAPTER 02 • QUALITY & TRACEABILITY',
    title: 'Graded & Digitally Audited Every Morning',
    body: 'Every harvest passes shell-integrity and uniform weight grading into 30-egg molded paper-pulp trays before logging directly to our immutable cloud inventory ledger.',
    icon: Layers,
    metrics: ['100% Batch Traceability', 'Uniform Weight Grading'],
  },
  {
    index: 2,
    num: '03',
    eyebrow: 'CHAPTER 03 • LIVE PRICING & VIP REWARDS',
    title: 'Live Wholesale Benchmark & 100 + 1 Free Egg Bag',
    body: 'Commercial partners lock in real-time Firestore benchmark rates with zero hidden markups while earning automatic Egg Bag bonus eggs and Bronze-to-Platinum tier progression.',
    icon: Award,
    metrics: ['Live Firestore Pricing', '4 VIP Tiers • 100 + 1 Free'],
  },
  {
    index: 3,
    num: '04',
    eyebrow: 'CHAPTER 04 • ISLAND-WIDE GPS DISPATCH',
    title: 'Daily Route-Tracked Fleet from Wilgamuwa',
    body: 'Verified shop orders roll out on GPS-monitored delivery corridors spanning Matale, Kurunegala, Kandy, Dambulla, and Colombo with live status notifications.',
    icon: Truck,
    metrics: ['Active Daily Routes', 'Direct Farm Delivery'],
  },
];

function StageLoadingFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#DDEBF2] via-[#EEF5F7] to-[#F4F7F4] dark:from-[#0F1D24] dark:to-[#162920]">
      <img
        src={pageMedia.aboutBanner.src}
        onError={handleMediaError(pageMedia.aboutBanner)}
        loading="lazy"
        decoding="async"
        alt={pageMedia.aboutBanner.alt}
        className="w-full h-full object-cover object-center opacity-40"
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/65 dark:bg-[#080E0B]/65 backdrop-blur-sm">
        <div className="w-8 h-8 rounded-full border-2 border-[#0F764A] dark:border-[#10B981] border-t-transparent animate-spin" />
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0D2117] dark:text-white/85">
          Initializing 3D Studio
        </span>
      </div>
    </div>
  );
}

export default function FarmStoryScroll({ unitEggPrice = 40 }) {
  const { firebaseUser, userProfile } = useAuth();
  const { isDark } = useTheme();
  const { location, directionsUrl, formattedCoords } = useCompanyLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef(null);
  const stepRefs = useRef([]);

  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [ch1ViewMode, setCh1ViewMode] = useState('3d'); // '3d' | 'photo'
  const [trayCalcCount, setTrayCalcCount] = useState(10); // 10 trays = 300 eggs

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (latest) => {
      setScrollProgress(latest);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter-index'));
            if (Number.isFinite(idx)) {
              setActiveChapter(idx);
            }
          }
        });
      },
      {
        rootMargin: '-32% 0px -32% 0px',
        threshold: 0.25,
      }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const jumpToChapter = (idx) => {
    setActiveChapter(idx);
    const el = stepRefs.current[idx];
    if (el) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
    }
  };

  const dashTarget = dashboardPathForRole(userProfile?.role);
  const activeData = CHAPTERS[activeChapter] || CHAPTERS[0];
  const calcEggs = trayCalcCount * 30;
  const calcTotalLkr = calcEggs * Number(unitEggPrice || 40);
  const calcFreeEggs = Math.floor(calcEggs / 100);
  const showRealPhoto = activeChapter === 0 && ch1ViewMode === 'photo';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="story-scroll-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8 lg:py-24"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10 lg:mb-12">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
            Interactive 3D Supply Architecture
          </p>
          <h2
            id="story-scroll-heading"
            className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0D2117] dark:text-white mt-1"
          >
            From Matale Hubs to Island-Wide Partners
          </h2>
          <p className="text-sm text-[#4B5E54] dark:text-white/70 mt-1.5 max-w-2xl">
            Scroll through each operational stage or drag any 3D model to inspect how eggs move
            from biosecure layer sheds to your commercial counter.
          </p>
        </div>

        <div className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] px-3.5 py-1.5 text-xs font-semibold text-[#4B5E54] dark:text-white/75">
          <RotateCw className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981]" strokeWidth={1.75} />
          Drag 3D viewport to inspect
        </div>
      </div>

      {/* Mobile & Tablet (< lg) Compact Pinned Stage */}
      <div className="lg:hidden sticky top-20 z-20 mb-6">
        <div className="h-[34vh] min-h-[240px] max-h-[340px] rounded-2xl bg-gradient-to-b from-[#DDEBF2] via-[#EEF5F7] to-[#F4F7F4] border border-[#DCE6E0] shadow-xl dark:from-[#0F1D24] dark:to-[#162920] dark:border-[#1E3529] overflow-hidden relative">
          {showRealPhoto ? (
            <img
              src={pageMedia.aboutBanner.src}
              onError={handleMediaError(pageMedia.aboutBanner)}
              loading="lazy"
              decoding="async"
              alt={pageMedia.aboutBanner.alt}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <Suspense fallback={<StageLoadingFallback />}>
              <FarmStage3D
                activeChapter={activeChapter}
                scrollProgress={scrollProgress}
                reducedMotion={prefersReducedMotion}
                isDark={isDark}
              />
            </Suspense>
          )}

          {/* Slim Top Chapter Indicator Bar */}
          <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] px-3 py-1 text-[11px] font-bold text-[#0D2117] dark:text-white tabular-nums">
              <span className="text-[#0F764A] dark:text-[#10B981]">{activeData.num} / 04</span>
              <span className="truncate max-w-[160px] text-[#4B5E54] dark:text-white/80 font-medium">
                {activeData.eyebrow.replace(/^CHAPTER \d+ • /, '')}
              </span>
            </div>

            {activeChapter === 0 && (
              <button
                type="button"
                onClick={() => setCh1ViewMode((m) => (m === '3d' ? 'photo' : '3d'))}
                className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] px-3 py-1 text-[11px] font-semibold text-[#0D2117] dark:text-white cursor-pointer"
              >
                <ImageIcon className="w-3 h-3 text-[#0F764A] dark:text-[#10B981]" />
                {ch1ViewMode === '3d' ? 'Real Photo' : '3D Hub'}
              </button>
            )}
          </div>

          {/* Mobile Compact Live Rate Strip */}
          {activeChapter === 2 && (
            <div className="absolute bottom-3 left-3 right-3 z-10 rounded-xl bg-white/92 backdrop-blur-md border border-[#DCE6E0] shadow-sm dark:bg-[#111E17]/92 dark:border-[#1E3529] px-3 py-2 flex items-center justify-between text-xs text-[#0D2117] dark:text-white">
              <span className="font-bold tabular-nums">{formatLkr(unitEggPrice)} / Egg</span>
              <span className="text-[#0F764A] dark:text-[#10B981] font-semibold tabular-nums">
                30-Egg Tray: {formatLkr(unitEggPrice * 30)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main 12-Column Scrollytelling Grid */}
      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: 5 cols Scrolling Narrative Steps + Vertical Emerald Progress Rail */}
        <div className="lg:col-span-5 relative pl-5 sm:pl-6 space-y-5 lg:space-y-0">
          {/* Vertical Scroll Progress Track */}
          <div
            aria-hidden="true"
            className="absolute left-0 top-3 bottom-3 w-1 rounded-full bg-[#DCE6E0] dark:bg-[#1E3529] overflow-hidden"
          >
            <MotionDiv
              className="w-full h-full origin-top rounded-full bg-[#0F764A] dark:bg-[#10B981]"
              style={{
                scaleY: prefersReducedMotion ? (activeChapter + 1) / CHAPTERS.length : scrollYProgress,
              }}
            />
          </div>

          {CHAPTERS.map((chapter, idx) => {
            const isActive = activeChapter === idx;
            const Icon = chapter.icon;
            return (
              <div
                key={chapter.num}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-chapter-index={idx}
                onClick={() => jumpToChapter(idx)}
                className="lg:min-h-[72vh] flex flex-col justify-center cursor-pointer"
              >
                <div
                  className={`rounded-2xl p-6 sm:p-7 border transition-all duration-300 ${
                    isActive
                      ? 'bg-white border-[#0F764A]/35 shadow-lg opacity-100 dark:bg-[#111E17] dark:border-[#10B981]/45 dark:shadow-2xl'
                      : 'bg-white/75 border-[#DCE6E0] opacity-60 hover:opacity-90 dark:bg-[#111E17]/55 dark:border-[#1E3529] dark:opacity-50 dark:hover:opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                      {chapter.eyebrow}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition ${
                        isActive
                          ? 'bg-[#0F764A] text-white border-[#0F764A] dark:bg-[#10B981]/20 dark:text-[#10B981] dark:border-[#10B981]/35'
                          : 'bg-[#EEF5F1] text-[#4B5E54] border-[#DCE6E0] dark:bg-white/[0.06] dark:text-white/60 dark:border-[#1E3529]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                  </div>

                  <h3 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[#0D2117] dark:text-white">
                    {chapter.title}
                  </h3>

                  <p className="text-sm text-[#4B5E54] dark:text-white/75 mt-3 leading-relaxed">
                    {chapter.body}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#DCE6E0] dark:border-[#1E3529]">
                    {chapter.metrics.map((metric) => (
                      <span
                        key={metric}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {metric}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: 7 cols Sticky Daylight Architectural 3D & Live-Data Stage (Desktop lg+) */}
        <div className="hidden lg:block lg:col-span-7 sticky top-24">
          <div className="relative h-[78vh] max-h-[720px] rounded-3xl bg-gradient-to-b from-[#DDEBF2] via-[#EEF5F7] to-[#F4F7F4] border border-[#DCE6E0] shadow-xl dark:from-[#0F1D24] dark:via-[#122226] dark:to-[#162920] dark:border-[#1E3529] dark:shadow-2xl overflow-hidden">
            {/* 3D Canvas or Real Farm Photo (Chapter 1 Toggle) */}
            {showRealPhoto ? (
              <div className="relative w-full h-full">
                <img
                  src={pageMedia.aboutBanner.src}
                  onError={handleMediaError(pageMedia.aboutBanner)}
                  loading="lazy"
                  decoding="async"
                  alt={pageMedia.aboutBanner.alt}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            ) : (
              <Suspense fallback={<StageLoadingFallback />}>
                <FarmStage3D
                  activeChapter={activeChapter}
                  scrollProgress={scrollProgress}
                  reducedMotion={prefersReducedMotion}
                  isDark={isDark}
                />
              </Suspense>
            )}

            {/* Top Floating Stage HUD Bar (Crisp Frosted White in Light Mode) */}
            <div className="absolute top-5 left-5 right-5 z-10 flex items-center justify-between gap-3 pointer-events-none">
              <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] dark:text-white px-3.5 py-1.5 text-xs">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                <span className="font-bold tabular-nums text-[#0F764A] dark:text-[#10B981]">
                  {activeData.num} / 04
                </span>
                <span className="text-[#4B5E54] dark:text-white/80 font-medium">
                  {activeData.eyebrow.replace(/^CHAPTER \d+ • /, '')}
                </span>
              </div>

              {/* Chapter 1 Toggle: 3D Hub View | Real Farm Photo */}
              {activeChapter === 0 ? (
                <div className="pointer-events-auto inline-flex rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setCh1ViewMode('3d')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      ch1ViewMode === '3d'
                        ? 'bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B]'
                        : 'text-[#4B5E54] hover:text-[#0D2117] dark:text-white/75 dark:hover:text-white'
                    }`}
                  >
                    3D Hub View
                  </button>
                  <button
                    type="button"
                    onClick={() => setCh1ViewMode('photo')}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      ch1ViewMode === 'photo'
                        ? 'bg-[#0F764A] text-white dark:bg-[#10B981] dark:text-[#04140B]'
                        : 'text-[#4B5E54] hover:text-[#0D2117] dark:text-white/75 dark:hover:text-white'
                    }`}
                  >
                    Real Farm Photo
                  </button>
                </div>
              ) : (
                <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6E0] shadow-sm dark:bg-[#111E17]/90 dark:border-[#1E3529] px-3 py-1.5 text-[11px] font-semibold text-[#0D2117] dark:text-white/85">
                  <RotateCw
                    className="w-3 h-3 text-[#0F764A] dark:text-[#10B981]"
                    strokeWidth={1.75}
                  />
                  Drag to Orbit 3D
                </div>
              )}
            </div>

            {/* Bottom Floating Chapter-Specific HUD (Clean Frosted White Glass in Light Mode) */}
            <div className="absolute bottom-5 left-5 right-5 z-10 pointer-events-none">
              {/* Chapter 1 Bottom Metric */}
              {activeChapter === 0 && (
                <div className="pointer-events-auto rounded-2xl bg-white/92 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-lg dark:bg-[#111E17]/92 dark:border-[#1E3529] dark:text-white px-5 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#0D2117] dark:text-white">
                        Solar-Powered Modular Housing &bull; Biosecure Microclimate
                      </div>
                      <div className="text-[11px] text-[#4B5E54] dark:text-white/65 mt-0.5">
                        3 corrugated layer sheds &amp; 2 galvanized silos &bull; Central Province
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F764A] hover:text-[#0A5C39] dark:text-[#10B981] shrink-0"
                  >
                    Farm Story
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              )}

              {/* Chapter 2 Glass HUD Pills */}
              {activeChapter === 1 && (
                <div className="pointer-events-auto rounded-2xl bg-white/92 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-lg dark:bg-[#111E17]/92 dark:border-[#1E3529] dark:text-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      '100% Batch Traceability',
                      'Uniform Weight Grading',
                      '30-Egg Commercial Trays',
                    ].map((pill) => (
                      <span
                        key={pill}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 px-3 py-1.5 text-xs font-semibold text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {pill}
                      </span>
                    ))}
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] border border-[#D97706]/25 text-[11px] font-bold uppercase tracking-[0.12em] text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B]">
                    Cloud Audited
                  </span>
                </div>
              )}

              {/* Chapter 3 Live Firestore Rate & Tray Calculator HUD */}
              {activeChapter === 2 && (
                <div className="pointer-events-auto rounded-2xl bg-white/94 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-xl dark:bg-[#111E17]/92 dark:border-[#1E3529] dark:text-white p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        LIVE FIRESTORE RATE &amp; TRAY CALCULATOR
                      </div>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-heading text-2xl font-bold tabular-nums text-[#0D2117] dark:text-white">
                          {formatLkr(unitEggPrice)}
                        </span>
                        <span className="text-xs text-[#4B5E54] dark:text-white/70">/ Egg</span>
                        <TrendingUp
                          className="w-4 h-4 text-[#10B981]"
                          strokeWidth={2}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 px-3 py-1 text-xs font-semibold text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981]">
                        <Package className="w-3.5 h-3.5" strokeWidth={1.75} />
                        100 + 1 Free My Egg Bag
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] border border-[#D97706]/25 px-3 py-1 text-xs font-semibold text-[#D97706] dark:bg-[#F59E0B]/15 dark:border-[#F59E0B]/30 dark:text-[#F59E0B]">
                        4 VIP Tiers: Bronze &rarr; Platinum
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#DCE6E0] dark:border-[#1E3529] grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-5 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#4B5E54] dark:text-white/75">
                        <label htmlFor="story-tray-slider">Order Trays</label>
                        <span className="font-bold text-[#0D2117] dark:text-white tabular-nums">
                          {trayCalcCount} trays ({calcEggs.toLocaleString()} eggs)
                        </span>
                      </div>
                      <input
                        id="story-tray-slider"
                        type="range"
                        min={2}
                        max={50}
                        step={1}
                        value={trayCalcCount}
                        onChange={(e) => setTrayCalcCount(Number(e.target.value))}
                        className="w-full accent-[#0F764A] dark:accent-[#10B981] cursor-pointer"
                      />
                    </div>

                    <div className="col-span-4 rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.05] dark:border-[#1E3529] px-3.5 py-2">
                      <div className="text-[10px] uppercase tracking-[0.12em] text-[#4B5E54] dark:text-white/60">
                        Estimated Total
                      </div>
                      <div className="font-heading text-base font-bold text-[#0D2117] dark:text-white tabular-nums">
                        {formatLkr(calcTotalLkr, 0)}
                      </div>
                    </div>

                    <div className="col-span-3 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:border-[#10B981]/30 px-3 py-2 text-center">
                      <div className="text-[10px] uppercase tracking-[0.1em] text-[#0F764A] dark:text-[#10B981]">
                        Free Bonus
                      </div>
                      <div className="font-heading text-base font-bold text-[#0F764A] dark:text-[#10B981] tabular-nums">
                        +{calcFreeEggs} Free
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Chapter 4 Live Hub Location & Directions HUD */}
              {activeChapter === 3 && (
                <div className="pointer-events-auto rounded-2xl bg-white/94 backdrop-blur-md border border-[#DCE6E0] text-[#0D2117] shadow-xl dark:bg-[#111E17]/92 dark:border-[#1E3529] dark:text-white p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981]">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                        </span>
                        Daily Fleet Dispatch: Active
                      </div>
                      <div className="font-heading text-base font-bold text-[#0D2117] dark:text-white truncate">
                        {location.hubName}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#4B5E54] dark:text-white/70 tabular-nums">
                        <MapPin className="w-3.5 h-3.5 text-[#0F764A] dark:text-[#10B981] shrink-0" />
                        <span>{formattedCoords}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7FAF8] hover:bg-[#EEF5F1] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/10 dark:hover:bg-white/15 dark:border-[#1E3529] dark:text-white font-semibold px-3.5 py-2 text-xs transition"
                      >
                        Get Directions
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </a>
                      <button
                        type="button"
                        onClick={() => navigate(firebaseUser ? dashTarget : '/login')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold px-4 py-2 text-xs transition cursor-pointer"
                      >
                        {firebaseUser ? 'Open My Portal' : 'Sign In to Partner Portal'}
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
