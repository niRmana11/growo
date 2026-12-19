import growoWordmarkLight from '../../assets/brand/wordmark-light.svg';
import growoWordmarkDark from '../../assets/brand/wordmark-dark.svg';
import { useThemeStore } from '../../store/themeStore';

export function Footer() {
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  return (
    <footer className="bg-white dark:bg-ink-900 border-t border-gray-200 dark:border-ink-700 mt-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
        <img
          src={isDark ? growoWordmarkDark : growoWordmarkLight}
          alt="GrowO"
          className="h-7 w-auto mx-auto mb-2"
        />
        <p className="text-xs font-medium text-brand-forest dark:text-brand-lime">
          Grow every day. Go every day.
        </p>
        <p className="text-xs text-brand-gray dark:text-slate-400 mt-2">
          © {new Date().getFullYear()} GrowO. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
