export function StatCard({ icon: Icon, label, value, sub, accent = 'forest' }) {
  const iconTone =
    accent === 'emerald'
      ? 'text-[#16A34A] bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50'
      : accent === 'red'
        ? 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/50'
        : accent === 'amber' || accent === 'gold'
          ? 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/50'
          : 'text-[#1B3B2B] bg-[#F3F4F2] border-[#E5E7E2] dark:bg-[#1D2421] dark:text-[#86EFAC] dark:border-[#262E2B]';

  return (
    <div className="rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] p-5 wf-card-hover">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#525856] dark:text-[#9CA3AF]">
          {label}
        </span>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconTone}`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.75} />
          </div>
        )}
      </div>
      <div className="mt-3 font-heading text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-[#525856] dark:text-[#9CA3AF]">{sub}</div>}
    </div>
  );
}
