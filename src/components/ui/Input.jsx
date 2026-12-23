const fieldClass =
  'w-full rounded-xl bg-white border border-[#E3E7E1] text-[#111827] placeholder:text-[#525856]/60 focus:border-[#1B3B2B] focus:ring-2 focus:ring-[#1B3B2B]/15 dark:bg-white/[0.05] dark:border-white/15 dark:text-white dark:placeholder:text-white/40 dark:focus:border-emerald-400/60 dark:focus:ring-emerald-400/20 px-3.5 py-2.5 text-sm outline-none transition';

export function Input({ label, id, className = '', icon: Icon, ...props }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#111827] dark:text-white/80 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="w-4 h-4 text-[#525856] dark:text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
        )}
        <input
          id={id}
          className={`${fieldClass} ${Icon ? 'pl-10' : ''} ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}

export function Select({ label, id, className = '', children, ...props }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#111827] dark:text-white/80 mb-1.5"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={`${fieldClass} dark:[&>option]:bg-[#121C16] dark:[&>option]:text-white ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function Textarea({ label, id, className = '', ...props }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#111827] dark:text-white/80 mb-1.5"
        >
          {label}
        </label>
      )}
      <textarea id={id} className={`${fieldClass} ${className}`} {...props} />
    </div>
  );
}
