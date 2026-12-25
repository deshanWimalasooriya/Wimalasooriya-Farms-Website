export function StatCard({ icon: Icon, label, value, sub, accent = 'forest' }) {
  const iconTone =
    accent === 'emerald'
      ? 'text-[#0F764A] bg-[#ECFDF5] border-[#10B981]/25 dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border-[#10B981]/30'
      : accent === 'red'
        ? 'text-red-600 bg-red-50 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/25'
        : accent === 'amber' || accent === 'gold'
          ? 'text-[#D97706] bg-[#FEF3C7] border-[#D97706]/25 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] dark:border-[#F59E0B]/30'
          : 'text-[#0F764A] bg-[#EEF5F1] border-[#DCE6E0] dark:bg-white/10 dark:text-[#10B981] dark:border-[#1E3529]';

  return (
    <div className="rounded-2xl bg-white border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-xl p-5 wf-card-hover">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5E54] dark:text-white/60">
          {label}
        </span>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconTone}`}
          >
            <Icon className="w-4 h-4" strokeWidth={1.75} />
          </div>
        )}
      </div>
      <div className="mt-3 font-heading text-2xl font-bold text-[#0D2117] dark:text-white tabular-nums tracking-tight">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-[#4B5E54] dark:text-white/65">{sub}</div>}
    </div>
  );
}
