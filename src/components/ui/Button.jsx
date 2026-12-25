export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap';

  const variants = {
    primary:
      'bg-[#0F764A] hover:bg-[#0A5C39] text-white shadow-lg shadow-[#0F764A]/20 hover:-translate-y-0.5 dark:bg-[#10B981] dark:hover:bg-[#059669] dark:text-[#04140B] dark:shadow-[#10B981]/20',
    secondary:
      'bg-white hover:bg-[#EEF5F1] text-[#0D2117] border border-[#DCE6E0] shadow-sm dark:bg-[#111E17] dark:hover:bg-[#17281F] dark:text-white dark:border-[#1E3529]',
    outline:
      'bg-transparent hover:bg-[#EEF5F1] text-[#0F764A] border border-[#DCE6E0] dark:text-[#10B981] dark:border-[#1E3529] dark:hover:bg-[#111E17]',
    ghost:
      'bg-transparent hover:bg-[#EEF5F1] text-[#4B5E54] hover:text-[#0D2117] dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10',
    danger:
      'bg-white hover:bg-red-50 text-red-700 border border-red-200 dark:bg-red-500/10 dark:hover:bg-red-500/20 dark:text-red-300 dark:border-red-400/25',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 rounded-lg',
    md: 'text-sm px-4 py-2.5 rounded-xl',
    lg: 'text-sm px-5 py-3 rounded-xl',
  };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
