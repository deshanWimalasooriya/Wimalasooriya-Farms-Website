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
      'bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-white dark:hover:bg-[#EDF2EE] dark:text-[#101C15] shadow-lg',
    secondary:
      'bg-white hover:bg-[#F3F4F2] text-[#111827] border border-[#E3E7E1] dark:bg-white/10 dark:hover:bg-white/18 dark:text-white dark:border-white/20 dark:backdrop-blur-md',
    outline:
      'bg-transparent hover:bg-[#F3F4F2] text-[#1B3B2B] border border-[#E3E7E1] dark:text-white dark:border-white/20 dark:hover:bg-white/10',
    ghost:
      'bg-transparent hover:bg-[#F3F4F2] text-[#525856] hover:text-[#111827] dark:text-white/75 dark:hover:text-white dark:hover:bg-white/10',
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
