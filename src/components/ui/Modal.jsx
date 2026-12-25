import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D2117]/40 backdrop-blur-sm">
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-white border border-[#DCE6E0] shadow-xl dark:bg-[#111E17] dark:border-[#1E3529] dark:shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#DCE6E0] dark:border-[#1E3529]">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#0D2117] dark:text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#4B5E54] dark:text-white/65 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#4B5E54] hover:text-[#0D2117] hover:bg-[#EEF5F1] dark:text-white/60 dark:hover:text-white dark:hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
