import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { cn } from '../../lib/cn';

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { isDark, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'w-10 h-10 rounded-full flex items-center justify-center text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors focus-visible:outline-2 focus-visible:outline-(--border-focus) cursor-pointer select-none',
        className
      )}
    >
      {isDark ? (
        <Sun size={19} className="text-(--accent) hover:rotate-45 transition-transform" />
      ) : (
        <Moon size={19} className="text-(--primary) hover:-rotate-12 transition-transform" />
      )}
    </button>
  );
}
