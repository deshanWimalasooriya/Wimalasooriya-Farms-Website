export function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  const styles = {
    neutral:
      'bg-[#EEF5F1] text-[#4B5E54] border-[#DCE6E0] dark:bg-white/[0.06] dark:text-white/80 dark:border-[#1E3529]',
    success:
      'bg-[#ECFDF5] text-[#0F764A] border-[#10B981]/25 dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border-[#10B981]/30',
    forest:
      'bg-[#ECFDF5] text-[#0F764A] border-[#10B981]/25 dark:bg-[#10B981]/15 dark:text-[#10B981] dark:border-[#10B981]/30',
    warning:
      'bg-[#FEF3C7] text-[#D97706] border-[#D97706]/25 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] dark:border-[#F59E0B]/30',
    danger:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/25',
    info:
      'bg-[#EEF5F1] text-[#0D2117] border-[#DCE6E0] dark:bg-white/10 dark:text-white/85 dark:border-[#1E3529]',
  };

  const dotColors = {
    neutral: 'bg-[#4B5E54] dark:bg-white/60',
    success: 'bg-[#10B981] dark:bg-[#10B981]',
    forest: 'bg-[#0F764A] dark:bg-[#10B981]',
    warning: 'bg-[#D97706] dark:bg-[#F59E0B]',
    danger: 'bg-red-500 dark:bg-red-400',
    info: 'bg-[#0F764A] dark:bg-white/75',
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
