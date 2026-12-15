import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import { subscribeDoc } from '../services/farmService';

export default function AppsPage() {
  const [farmSettings, setFarmSettings] = useState(null);

  useEffect(() => {
    const unsub = subscribeDoc(['farm_settings', 'main_settings'], setFarmSettings, () => {});
    return () => unsub();
  }, []);

  const customerApkUrl =
    farmSettings?.customerUpdateUrl ||
    farmSettings?.updateUrl ||
    'https://github.com/Deshan2002-11/Wimalasooriya-Farm-Customerx-app/releases/latest';
  const shareholderApkUrl =
    farmSettings?.shareholderUpdateUrl ||
    'https://github.com/Deshan2002-11/Wimalasooriya-Farm-Shareholder-s-app/releases/latest';
  const adminApkUrl = farmSettings?.adminUpdateUrl || '';

  const apps = [
    {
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
        'Direct support chat with farm dispatch',
      ],
      url: customerApkUrl,
      ctaLabel: 'Download Customer APK',
      featured: true,
    },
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
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#525856] dark:text-[#9CA3AF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
          MOBILE APPS ECOSYSTEM
        </div>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#12231B] dark:text-[#F9FAFB] leading-[1.08]">
          Official Android Applications
        </h1>
        <p className="text-base text-[#525856] dark:text-[#9CA3AF]">
          Download verified APK builds synced directly with{' '}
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

      <div className="grid lg:grid-cols-3 gap-6">
        {apps.map((app) => (
          <div
            key={app.title}
            className={`rounded-2xl bg-white dark:bg-[#161B19] border p-6 flex flex-col justify-between wf-card-hover ${
              app.featured
                ? 'border-[#1B3B2B] dark:border-[#2E6F40]'
                : 'border-[#E5E7E2] dark:border-[#262E2B]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] flex items-center justify-center text-[#1B3B2B] dark:text-[#86EFAC]">
                  <app.icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F3F4F2] dark:bg-[#1D2421] border border-[#E5E7E2] dark:border-[#262E2B] text-[#111827] dark:text-[#E5E7EB] tabular-nums">
                  {app.version}
                </span>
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
    </div>
  );
}
