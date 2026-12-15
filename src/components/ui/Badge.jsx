export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  const styles = {
    neutral:
      'bg-[#F3F4F2] text-[#525856] border-[#E5E7E2] dark:bg-[#1D2421] dark:text-[#9CA3AF] dark:border-[#262E2B]',
    success:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    forest:
      'bg-[#1B3B2B]/10 text-[#1B3B2B] border-[#1B3B2B]/20 dark:bg-[#2E6F40]/20 dark:text-[#86EFAC] dark:border-[#2E6F40]/40',
    warning:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    danger:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60',
    info:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
  };

  const dotColors = {
    neutral: 'bg-[#525856]',
    success: 'bg-[#16A34A]',
    forest: 'bg-[#1B3B2B] dark:bg-[#4ADE80]',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-slate-500',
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
