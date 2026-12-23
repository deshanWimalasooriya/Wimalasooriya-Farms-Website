export function StatCard({ icon: Icon, label, value, sub, accent = 'forest' }) {
  const iconTone =
    accent === 'emerald'
      ? 'text-[#16A34A] bg-emerald-50 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-400/25'
      : accent === 'red'
        ? 'text-red-600 bg-red-50 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/25'
        : accent === 'amber' || accent === 'gold'
          ? 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-[#D6B265]/15 dark:text-[#D6B265] dark:border-[#D6B265]/30'
          : 'text-[#1B3B2B] bg-[#F3F4F2] border-[#E3E7E1] dark:bg-white/10 dark:text-white/90 dark:border-white/10';

  return (
    <div className="rounded-2xl bg-white border border-[#E3E7E1] shadow-sm dark:bg-[#121C16]/85 dark:backdrop-blur-xl dark:border-white/10 dark:shadow-2xl p-5 wf-card-hover">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525856] dark:text-white/55">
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
      <div className="mt-3 font-heading text-2xl font-bold text-[#111827] dark:text-white tabular-nums tracking-tight">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-[#525856] dark:text-white/65">{sub}</div>}
    </div>
  );
}
