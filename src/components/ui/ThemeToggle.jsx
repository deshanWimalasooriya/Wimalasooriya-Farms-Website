import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '', variant = 'default' }) {
  const { isDark, toggleTheme } = useTheme();

  const variantCls =
    variant === 'glass'
      ? 'border-transparent hover:border-white/20 hover:bg-white/10 text-white/85 hover:text-white'
      : 'border-transparent hover:border-[#E5E7E2] hover:bg-[#F3F4F2] text-[#525856] hover:text-[#111827] dark:text-[#9CA3AF] dark:hover:text-white dark:hover:bg-[#1D2421] dark:hover:border-[#262E2B]';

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
