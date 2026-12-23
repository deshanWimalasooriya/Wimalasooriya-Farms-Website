import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-white border border-[#E3E7E1] shadow-xl dark:bg-[#121C16]/95 dark:backdrop-blur-2xl dark:border-white/12 dark:shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E3E7E1] dark:border-white/10">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#111827] dark:text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#525856] dark:text-white/65 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#525856] hover:text-[#111827] hover:bg-[#F3F4F2] dark:text-white/60 dark:hover:text-white dark:hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
