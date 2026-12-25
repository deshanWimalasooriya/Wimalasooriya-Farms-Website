import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '', variant = 'default' }) {
  const { isDark, toggleTheme } = useTheme();

  const variantCls =
    variant === 'glass'
      ? 'border-[#DCE6E0] bg-white/80 hover:bg-[#EEF5F1] text-[#0D2117] dark:border-[#1E3529] dark:bg-white/5 dark:hover:bg-white/10 dark:text-white/85'
      : 'border-transparent hover:border-[#DCE6E0] hover:bg-[#EEF5F1] text-[#4B5E54] hover:text-[#0D2117] dark:text-white/75 dark:hover:text-white dark:hover:bg-[#111E17] dark:hover:border-[#1E3529]';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`p-2 rounded-lg border transition cursor-pointer ${variantCls} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4" strokeWidth={1.75} />
      ) : (
        <Moon className="w-4 h-4" strokeWidth={1.75} />
      )}
    </button>
  );
}
