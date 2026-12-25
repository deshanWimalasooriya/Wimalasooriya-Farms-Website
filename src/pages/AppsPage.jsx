import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Gift,
  Lock,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Truck,
} from 'lucide-react';
import PageHeroHeader from '../components/PageHeroHeader';
import { handleMediaError, pageMedia } from '../config/pageMedia';
import { useAuth } from '../context/AuthContext';
import { subscribeDoc } from '../services/farmService';

export default function AppsPage() {
  const { firebaseUser, isAdmin, isShareholder, loading } = useAuth();
  const [farmSettings, setFarmSettings] = useState(null);

  useEffect(() => {
    const unsub = subscribeDoc(['farm_settings', 'main_settings'], setFarmSettings, () => {});
    return () => unsub();
  }, []);

  const showAdminApp = !loading && Boolean(firebaseUser) && isAdmin === true;
  const showShareholderApp = !loading && Boolean(firebaseUser) && (isAdmin === true || isShareholder === true);
  const showMultiGrid = showAdminApp || showShareholderApp;

  const customerApkUrl =
    farmSettings?.customerUpdateUrl ||
    farmSettings?.updateUrl ||
    'https://github.com/Deshan2002-11/Wimalasooriya-Farm-Customerx-app/releases/latest';
  const shareholderApkUrl =
    farmSettings?.shareholderUpdateUrl ||
    'https://github.com/Deshan2002-11/Wimalasooriya-Farm-Shareholder-s-app/releases/latest';
  const adminApkUrl = farmSettings?.adminUpdateUrl || '';

  const customerApp = {
    title: 'Customer Wholesale App',
    role: 'Commercial Shops & Retail Buyers',
    icon: Smartphone,
    version: farmSettings?.latestCustomerVersion
      ? `v${farmSettings.latestCustomerVersion}`
      : 'Latest Release',
    desc: 'Place wholesale egg orders (50+ eggs), track GPS delivery vans from Wilgamuwa, collect octagonal loyalty badges, and claim free My Egg Bag eggs on Android.',
    highlights: [
      'One-tap wholesale egg ordering & live unit pricing',
      '100 + 1 Free My Egg Bag credit tracking & claims',
      'GPS route dispatch alerts & direct farm support chat',
    ],
    url: customerApkUrl,
    ctaLabel: 'Download Customer APK',
    featured: true,
    restrictedBadge: null,
  };

  const visibleApps = [customerApp];
  if (showAdminApp) {
    visibleApps.push({
      title: 'Admin Console App',
      role: 'Farm Operations & Dispatch Staff',
      icon: ShieldCheck,
      version: farmSettings?.latestAdminVersion
        ? `v${farmSettings.latestAdminVersion}`
        : 'v1.0.2',
      desc: 'Log morning egg yields, manage layer flock batches, approve commercial shop orders, dispatch delivery routes, and print CR80 worker QR ID cards.',
      highlights: [
        'Daily flock & egg collection ledger entry',
        'Order approval & route dispatch workflow',
        'Live fleet compliance & worker payroll tools',
      ],
      url: adminApkUrl,
      ctaLabel: adminApkUrl ? 'Download Admin APK' : 'Internal Release (Admin Console)',
      featured: false,
      restrictedBadge: 'Admin Only',
    });
  }
  if (showShareholderApp) {
    visibleApps.push({
      title: 'Shareholder Analytics App',
      role: 'Verified Equity Stakeholders',
      icon: TrendingUp,
      version: farmSettings?.latestShareholderVersion
        ? `v${farmSettings.latestShareholderVersion}`
        : 'Latest Release',
      desc: 'Monitor farm performance metrics, ownership equity percentage, confirmed monthly profit logs, dividend payouts, and investor relations chat.',
      highlights: [
        'Live cap-table ownership & share certificates',
        'Confirmed monthly profit & dividend payout history',
        'Buy-more & exit share request submissions',
      ],
      url: shareholderApkUrl,
      ctaLabel: 'Download Shareholder APK',
      featured: false,
      restrictedBadge: showAdminApp ? 'Admin Only' : 'Shareholder Access',
    });
  }

  return (
    <div className="pb-20">
      <PageHeroHeader
        category={showMultiGrid ? 'MOBILE APPS ECOSYSTEM' : 'OFFICIAL ANDROID APP'}
        title={showMultiGrid ? 'Official Android Applications' : 'Customer Wholesale Mobile App'}
        subtitle={
          showMultiGrid
            ? 'Download verified APK builds synced directly with farm_settings/main_settings.'
            : 'Download the official Customer Wholesale Android APK synced directly with farm_settings/main_settings.'
        }
        media={pageMedia.mobileAppBanner}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
        {farmSettings?.releaseNotes && (
          <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F764A] dark:text-[#10B981]">
              Latest Release Notes
            </div>
            <p className="text-sm text-[#4B5E54] dark:text-white/75 mt-1">
              {farmSettings.releaseNotes}
            </p>
          </div>
        )}

        {showMultiGrid ? (
          <div className={`grid gap-6 ${visibleApps.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
            {visibleApps.map((app) => (
              <div
                key={app.title}
                className={`rounded-2xl bg-white border shadow-sm dark:bg-[#111E17] dark:shadow-xl p-6 flex flex-col justify-between wf-card-hover ${
                  app.featured
                    ? 'border-[#0F764A]/40 dark:border-[#10B981]/45'
                    : 'border-[#DCE6E0] dark:border-[#1E3529]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                      <app.icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      {app.restrictedBadge && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#D97706] border border-[#D97706]/25 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] dark:border-[#F59E0B]/30">
                          <Lock className="w-3 h-3" strokeWidth={1.75} />
                          {app.restrictedBadge}
                        </span>
                      )}
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF5F1] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white/90 tabular-nums">
                        {app.version}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/55">
                    {app.role}
                  </div>
                  <h2 className="font-heading text-xl font-bold text-[#0D2117] dark:text-white mt-1">
                    {app.title}
                  </h2>
                  <p className="text-sm text-[#4B5E54] dark:text-white/70 mt-2.5 leading-relaxed">
                    {app.desc}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#DCE6E0] dark:border-[#1E3529] pt-4">
                    {app.highlights.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 text-xs text-[#4B5E54] dark:text-white/75"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                          strokeWidth={1.75}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {app.url ? (
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`mt-6 inline-flex items-center justify-center gap-2 rounded-xl font-semibold py-3 px-4 text-sm transition ${
                      app.featured
                        ? 'bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B]'
                        : 'bg-[#EEF5F1] hover:bg-[#DCE6E0] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/10 dark:hover:bg-white/18 dark:border-[#1E3529] dark:text-white'
                    }`}
                  >
                    <Download className="w-4 h-4" strokeWidth={1.75} />
                    {app.ctaLabel}
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </a>
                ) : (
                  <div className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#EEF5F1] border border-[#DCE6E0] text-[#4B5E54] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white/60 font-semibold py-3 px-4 text-xs">
                    {app.ctaLabel}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Single-App Featured Showcase for Non-Admins & Non-Shareholders */
          <div className="rounded-3xl bg-white border border-[#DCE6E0] shadow-lg dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-2xl overflow-hidden grid lg:grid-cols-12">
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EEF5F1] border border-[#DCE6E0] text-[#0D2117] dark:bg-white/[0.06] dark:border-[#1E3529] dark:text-white/90 tabular-nums">
                    {customerApp.version}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#10B981]/25 text-xs font-semibold text-[#0F764A] dark:bg-[#10B981]/15 dark:border-[#10B981]/30 dark:text-[#10B981]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    Android APK Ready
                  </span>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/55">
                    {customerApp.role}
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0D2117] dark:text-white mt-1">
                    {customerApp.title}
                  </h2>
                </div>

                <p className="text-sm sm:text-base text-[#4B5E54] dark:text-white/75 leading-relaxed">
                  {customerApp.desc}
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-[#DCE6E0] dark:border-[#1E3529]">
                  {customerApp.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2.5 text-sm text-[#0D2117] dark:text-white/85"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5"
                        strokeWidth={1.75}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={customerApp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] font-semibold py-3.5 px-6 text-sm transition-all"
                >
                  <Download className="w-4 h-4" strokeWidth={1.75} />
                  Download Android App
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
                <span className="text-xs text-[#4B5E54] dark:text-white/60">
                  Direct signed release &bull; Android 8.0+
                </span>
              </div>
            </div>

            {/* Right: Dedicated Daylight Operations Visual + Clean Mobile Preview */}
            <div className="lg:col-span-5 bg-[#EEF5F1] border-t lg:border-t-0 lg:border-l border-[#DCE6E0] dark:bg-[#0B140F] dark:border-[#1E3529] p-6 sm:p-8 flex flex-col items-center justify-center gap-5">
              <div className="w-full rounded-2xl overflow-hidden border border-[#DCE6E0] dark:border-[#1E3529] shadow-sm bg-white dark:bg-[#111E17]">
                <img
                  src={pageMedia.mobileAppBanner.src}
                  onError={handleMediaError(pageMedia.mobileAppBanner)}
                  loading="eager"
                  decoding="async"
                  alt={pageMedia.mobileAppBanner.alt}
                  className="w-full h-36 object-cover object-center block"
                />
              </div>

              <div className="w-full max-w-[290px] rounded-2xl bg-white border border-[#DCE6E0] dark:bg-[#111E17] dark:border-[#1E3529] p-4 shadow-md space-y-3">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#DCE6E0] dark:border-[#1E3529]">
                  <div className="flex items-center gap-2">
                    <img
                      src="/logo.png"
                      alt="Wimalasooriya Farms"
                      className="w-6 h-6 rounded-full object-cover border border-[#DCE6E0] dark:border-[#1E3529]"
                    />
                    <span className="font-heading text-xs font-extrabold text-[#0D2117] dark:text-white">
                      Wimalasooriya Shop
                    </span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                </div>

                <div className="rounded-xl bg-[#ECFDF5] border border-[#10B981]/25 dark:bg-[#10B981]/15 dark:border-[#10B981]/30 p-3.5 space-y-1">
                  <div className="text-[10px] uppercase tracking-wider text-[#0F764A] dark:text-[#10B981] font-semibold">
                    Live Wholesale Benchmark
                  </div>
                  <div className="font-heading text-xl font-extrabold text-[#0D2117] dark:text-white tabular-nums">
                    {farmSettings?.unitEggPrice
                      ? `LKR ${Number(farmSettings.unitEggPrice).toFixed(2)}`
                      : 'LKR 40.00'}{' '}
                    <span className="text-xs font-normal text-[#4B5E54] dark:text-white/70">
                      / Egg
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-3">
                    <Gift
                      className="w-4 h-4 text-[#D97706] dark:text-[#F59E0B] mb-1.5"
                      strokeWidth={1.75}
                    />
                    <div className="font-bold text-[#0D2117] dark:text-white">My Egg Bag</div>
                    <div className="text-[11px] text-[#4B5E54] dark:text-white/60">
                      100 + 1 Free
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F7FAF8] border border-[#DCE6E0] dark:bg-white/[0.04] dark:border-[#1E3529] p-3">
                    <Truck
                      className="w-4 h-4 text-[#0F764A] dark:text-[#10B981] mb-1.5"
                      strokeWidth={1.75}
                    />
                    <div className="font-bold text-[#0D2117] dark:text-white">Live Van</div>
                    <div className="text-[11px] text-[#4B5E54] dark:text-white/60">
                      Route Tracked
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
