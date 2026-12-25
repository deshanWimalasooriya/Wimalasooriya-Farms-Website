const fieldClass =
  'w-full rounded-xl bg-white border border-[#DCE6E0] text-[#0D2117] placeholder:text-[#4B5E54]/60 focus:border-[#0F764A] focus:ring-2 focus:ring-[#0F764A]/15 dark:bg-[#0B140F] dark:border-[#1E3529] dark:text-white dark:placeholder:text-white/40 dark:focus:border-[#10B981] dark:focus:ring-[#10B981]/20 px-3.5 py-2.5 text-sm outline-none transition';

export function Input({ label, id, className = '', icon: Icon, ...props }) {
  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-[#0D2117] dark:text-white/85 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="w-4 h-4 text-[#4B5E54] dark:text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
        className={`${fieldClass} dark:[&>option]:bg-[#111E17] dark:[&>option]:text-white ${className}`}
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
