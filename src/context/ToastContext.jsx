import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider
      value={{
        showSuccess: (msg) => showToast(msg, 'success'),
        showError: (msg) => showToast(msg, 'error'),
        showInfo: (msg) => showToast(msg, 'info'),
      }}
    >
      {children}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full px-4 pointer-events-none no-print">
        {toasts.map((t) => {
          const styles =
            t.type === 'success'
              ? 'border-[#16A34A]/35 bg-white text-[#111827] dark:bg-[#161B19] dark:text-[#F3F4F6] dark:border-[#22C55E]/40'
              : t.type === 'error'
                ? 'border-red-300 bg-white text-red-900 dark:bg-[#1F1414] dark:text-red-100 dark:border-red-500/40'
                : 'border-[#E5E7E2] bg-white text-[#111827] dark:bg-[#161B19] dark:text-[#F3F4F6] dark:border-[#262E2B]';
          const iconColor =
            t.type === 'success'
              ? 'text-[#16A34A] dark:text-[#22C55E]'
              : t.type === 'error'
                ? 'text-red-600 dark:text-red-400'
                : 'text-[#1B3B2B] dark:text-[#4ADE80]';
          const Icon =
            t.type === 'success'
              ? CheckCircle2
              : t.type === 'error'
                ? AlertCircle
                : Info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-md ${styles}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} strokeWidth={1.75} />
              <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="text-[#525856] hover:text-[#111827] dark:text-gray-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
