export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  const styles = {
    neutral:
      'bg-[#F3F4F2] text-[#525856] border-[#E3E7E1] dark:bg-white/[0.06] dark:text-white/80 dark:border-white/12',
    success:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25',
    forest:
      'bg-[#1B3B2B]/10 text-[#1B3B2B] border-[#1B3B2B]/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25',
    warning:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-[#D6B265] dark:border-[#D6B265]/30',
    danger:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/25',
    info:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-white/85 dark:border-white/15',
  };

  const dotColors = {
    neutral: 'bg-[#525856] dark:bg-white/60',
    success: 'bg-[#16A34A] dark:bg-[#22C55E]',
    forest: 'bg-[#1B3B2B] dark:bg-[#22C55E]',
    warning: 'bg-amber-500 dark:bg-[#D6B265]',
    danger: 'bg-red-500 dark:bg-red-400',
    info: 'bg-slate-500 dark:bg-white/75',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
        styles[variant] || styles.neutral
      } ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || dotColors.neutral}`} />
      )}
      {children}
    </span>
  );
}
