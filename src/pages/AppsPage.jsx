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
import { useAuth } from '../context/AuthContext';
import { subscribeDoc } from '../services/farmService';

export default function AppsPage() {
  const { firebaseUser, isAdmin, loading } = useAuth();
  const [farmSettings, setFarmSettings] = useState(null);

  useEffect(() => {
    const unsub = subscribeDoc(['farm_settings', 'main_settings'], setFarmSettings, () => {});
    return () => unsub();
  }, []);

  const showAdminApps = !loading && Boolean(firebaseUser) && isAdmin === true;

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
    adminOnly: false,
  };

  const adminApps = showAdminApps
    ? [
        customerApp,
        {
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
          adminOnly: true,
        },
        {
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
          adminOnly: true,
        },
      ]
    : [customerApp];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525856] dark:text-[#9CA3AF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          {showAdminApps ? 'MOBILE APPS ECOSYSTEM' : 'OFFICIAL ANDROID APP'}
        </div>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] leading-[1.08]">
          {showAdminApps ? 'Official Android Applications' : 'Customer Wholesale Mobile App'}
        </h1>
        <p className="text-base text-[#525856] dark:text-[#9CA3AF]">
          {showAdminApps
            ? 'Download verified APK builds synced directly with '
            : 'Download the official Customer Wholesale Android APK synced directly with '}
          <code className="px-1.5 py-0.5 rounded bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-xs font-semibold text-[#1B3B2B] dark:text-[#86EFAC]">
            farm_settings/main_settings
          </code>
          .
        </p>
      </div>

      {farmSettings?.releaseNotes && (
        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#1B3B2B] dark:text-[#86EFAC]">
            Latest Release Notes
          </div>
          <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-1">
            {farmSettings.releaseNotes}
          </p>
        </div>
      )}

      {showAdminApps ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {adminApps.map((app) => (
            <div
              key={app.title}
              className={`rounded-2xl bg-white dark:bg-[#161B19] border p-6 flex flex-col justify-between wf-card-hover ${
                app.featured
                  ? 'border-[#1B3B2B] dark:border-[#2E6F40]'
                  : 'border-[#E5E7E2] dark:border-[#262E2B]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC]">
                    <app.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {app.adminOnly && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                        <Lock className="w-3 h-3" strokeWidth={1.75} />
                        Admin Only
                      </span>
                    )}
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#E5E7EB] tabular-nums">
                      {app.version}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                  {app.role}
                </div>
                <h2 className="font-heading text-xl font-bold text-[#111827] dark:text-white mt-1">
                  {app.title}
                </h2>
                <p className="text-sm text-[#525856] dark:text-[#9CA3AF] mt-2.5 leading-relaxed">
                  {app.desc}
                </p>

                <ul className="mt-5 space-y-2 border-t border-[#E5E7E2] dark:border-[#262E2B] pt-4">
                  {app.highlights.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2 text-xs text-[#525856] dark:text-[#9CA3AF]"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"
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
                      ? 'bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white'
                      : 'bg-[#F3F4F2] hover:bg-[#E5E7E2] dark:bg-[#1D2421] dark:hover:bg-[#262E2B] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-white'
                  }`}
                >
                  <Download className="w-4 h-4" strokeWidth={1.75} />
                  {app.ctaLabel}
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              ) : (
                <div className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#525856] dark:text-[#9CA3AF] font-semibold py-3 px-4 text-xs">
                  {app.ctaLabel}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Single-App Featured Showcase for Non-Admins (zero awkward empty grid slots) */
        <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] overflow-hidden grid lg:grid-cols-12">
          {/* Left: App Details, Features & Download APK */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC]">
                  <Smartphone className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#E5E7EB] tabular-nums">
                  {customerApp.version}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  Android APK Ready
                </span>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
                  {customerApp.role}
                </div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#12231B] dark:text-white mt-1">
                  {customerApp.title}
                </h2>
              </div>

              <p className="text-sm sm:text-base text-[#525856] dark:text-[#9CA3AF] leading-relaxed">
                {customerApp.desc}
              </p>

              <ul className="space-y-2.5 pt-2 border-t border-[#E5E7E2] dark:border-[#262E2B]">
                {customerApp.highlights.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 text-sm text-[#111827] dark:text-[#E5E7EB]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B3B2B] hover:bg-[#132B1F] dark:bg-[#2E6F40] dark:hover:bg-[#22543D] text-white font-semibold py-3.5 px-6 text-sm transition"
              >
                <Download className="w-4 h-4" strokeWidth={1.75} />
                Download Android App
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
              <span className="text-xs text-[#525856] dark:text-[#9CA3AF]">
                Direct signed release &bull; Android 8.0+
              </span>
            </div>
          </div>

          {/* Right: Clean Mobile Preview Visual Highlight */}
          <div className="lg:col-span-5 bg-[#F3F4F2] dark:bg-[#1D2421] border-t lg:border-t-0 lg:border-l border-[#E5E7E2] dark:border-[#262E2B] p-8 flex items-center justify-center">
            <div className="w-full max-w-[280px] rounded-[28px] bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E5E7E2] dark:border-[#262E2B]">
                <div className="flex items-center gap-2">
                  <img
                    src="/logo.png"
                    alt="Wimalasooriya Farms"
                    className="w-6 h-6 rounded-full object-cover border border-[#E5E7E2] dark:border-[#262E2B]"
                  />
                  <span className="font-heading text-xs font-extrabold text-[#12231B] dark:text-white">
                    Wimalasooriya Shop
                  </span>
                </div>
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              </div>

              <div className="rounded-xl bg-[#1B3B2B] dark:bg-[#2E6F40] text-white p-3.5 space-y-1">
                <div className="text-[10px] uppercase tracking-wider text-white/75 font-semibold">
                  Live Wholesale Benchmark
                </div>
                <div className="font-heading text-xl font-extrabold tabular-nums">
                  {farmSettings?.unitEggPrice
                    ? `LKR ${Number(farmSettings.unitEggPrice).toFixed(2)}`
                    : 'LKR 40.00'}{' '}
                  <span className="text-xs font-normal text-white/80">/ Egg</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-3">
                  <Gift className="w-4 h-4 text-[#16A34A] mb-1.5" strokeWidth={1.75} />
                  <div className="font-bold text-[#111827] dark:text-white">My Egg Bag</div>
                  <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF]">
                    100 + 1 Free
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-3">
                  <Truck
                    className="w-4 h-4 text-[#1B3B2B] dark:text-[#86EFAC] mb-1.5"
                    strokeWidth={1.75}
                  />
                  <div className="font-bold text-[#111827] dark:text-white">Live Van</div>
                  <div className="text-[11px] text-[#525856] dark:text-[#9CA3AF]">
                    Route Tracked
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F8F5] dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] p-3 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#111827] dark:text-white">
                  Wilgamuwa Dispatch
                </span>
                <span className="font-semibold text-[#16A34A]">Same-Day Sync</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
