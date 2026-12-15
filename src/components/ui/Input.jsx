const fieldClass =
  'w-full rounded-xl bg-white dark:bg-[#0E1110] border border-[#E5E7E2] dark:border-[#262E2B] px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F3F4F6] placeholder:text-[#525856]/60 dark:placeholder:text-[#9CA3AF]/60 focus:border-[#1B3B2B] dark:focus:border-[#2E6F40] focus:ring-2 focus:ring-[#1B3B2B]/15 dark:focus:ring-[#2E6F40]/25 outline-none transition';

export function Input({ label, id, className = '', icon: Icon, ...props }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="w-4 h-4 text-[#525856] dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
          className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
        >
          {label}
        </label>
      )}
      <select id={id} className={`${fieldClass} ${className}`} {...props}>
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
          className="block text-xs font-semibold text-[#111827] dark:text-[#E5E7EB] mb-1.5"
        >
          {label}
        </label>
      )}
      <textarea id={id} className={`${fieldClass} ${className}`} {...props} />
    </div>
  );
}
