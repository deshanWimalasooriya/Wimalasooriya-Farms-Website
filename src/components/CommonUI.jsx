import { LOYALTY_TIERS, calculateLoyaltyTier } from '../utils/farmHelpers';
import { Badge, Modal, StatCard } from './ui';

export { Modal, StatCard };

export function StatusBadge({ status }) {
  const s = String(status || '').toLowerCase();
  let variant = 'warning';
  if (
    [
      'active',
      'accepted',
      'delivered',
      'fulfilled',
      'approved',
      'resolved',
      'confirmed',
      'paid',
    ].includes(s)
  ) {
    variant = 'success';
  } else if (['dispatched', 'contacted', 'in-transit', 'open', 'new'].includes(s)) {
    variant = 'info';
  } else if (
    ['rejected', 'cancelled', 'under maintenance', 'inactive', 'exited', 'due'].includes(s)
  ) {
    variant = 'danger';
  }

  return <Badge variant={variant}>{status || 'Pending'}</Badge>;
}

export function LoyaltyBadgeChip({ lifetimeEggs = 0, tierOverride = '' }) {
  const resolved =
    tierOverride && tierOverride !== 'None'
      ? tierOverride
      : calculateLoyaltyTier(lifetimeEggs);
  const meta = LOYALTY_TIERS.find((t) => t.name === resolved);
  if (!meta) {
    return <Badge variant="neutral">Starter</Badge>;
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${meta.badgeBg}`}
    >
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: meta.faceColor || meta.color }}
      />
      {meta.name}
    </span>
  );
}

export function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-16 rounded-2xl bg-[#F3F4F2] border border-[#E3E7E1] dark:bg-white/[0.04] dark:border-white/10"
        />
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/80 dark:backdrop-blur-xl dark:border-white/12 dark:shadow-2xl p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F3F4F2] border border-[#E3E7E1] text-[#1B3B2B] dark:bg-white/[0.06] dark:border-white/10 dark:text-emerald-400 flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" strokeWidth={1.75} />
        </div>
      )}
      <h3 className="font-heading text-base font-bold text-[#111827] dark:text-white">{title}</h3>
      {subtitle && (
        <p className="text-sm text-[#525856] dark:text-white/65 mt-1 max-w-md">{subtitle}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
