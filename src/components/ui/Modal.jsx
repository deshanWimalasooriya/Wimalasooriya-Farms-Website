import { X } from 'lucide-react';

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]">
      <div
        className={`w-full ${maxWidth} rounded-2xl bg-white dark:bg-[#161B19] border border-[#E5E7E2] dark:border-[#262E2B] shadow-xl overflow-hidden max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E5E7E2] dark:border-[#262E2B]">
          <div>
            <h3 className="font-heading text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#525856] dark:text-[#9CA3AF] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#525856] hover:text-[#111827] hover:bg-[#F3F4F2] dark:text-[#9CA3AF] dark:hover:text-white dark:hover:bg-[#1D2421] transition"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
