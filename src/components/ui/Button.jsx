export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B]/40 dark:focus-visible:ring-[#2E6F40]/60 disabled:opacity-50 disabled:pointer-events-none cursor-pointer whitespace-nowrap';

  const variants = {
    primary:
      'bg-[#1B3B2B] hover:bg-[#132B1F] text-white dark:bg-[#2E6F40] dark:hover:bg-[#22543D]',
    secondary:
      'bg-white hover:bg-[#F3F4F2] text-[#111827] border border-[#E5E7E2] dark:bg-[#161B19] dark:hover:bg-[#1D2421] dark:text-[#F3F4F6] dark:border-[#262E2B]',
    outline:
      'bg-transparent hover:bg-[#F3F4F2] text-[#1B3B2B] border border-[#E5E7E2] dark:text-[#F3F4F6] dark:border-[#262E2B] dark:hover:bg-[#1D2421]',
    ghost:
      'bg-transparent hover:bg-[#F3F4F2] text-[#525856] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white dark:hover:bg-[#1D2421]',
    danger:
      'bg-white hover:bg-red-50 text-red-700 border border-red-200 dark:bg-[#161B19] dark:hover:bg-red-950/40 dark:text-red-400 dark:border-red-900/50',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 rounded-lg',
    md: 'text-sm px-4 py-2.5 rounded-lg',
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
