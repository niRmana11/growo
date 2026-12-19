import { useState } from 'react';
import { LogOut, Sparkles, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import growoWordmarkLight from '../../assets/brand/wordmark-light.svg';
import growoWordmarkDark from '../../assets/brand/wordmark-dark.svg';
import { useThemeStore } from '../../store/themeStore';
import { ThemeToggle } from '../common/ThemeToggle';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/coach', label: 'AI Coach' },
];

export function Navbar({ user, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white/95 dark:bg-ink-900/95 backdrop-blur-md border-b border-gray-200 dark:border-ink-700 sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          {/* Left side */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link
              to="/dashboard"
              className="flex items-center py-1"
              onClick={() => setMobileMenuOpen(false)}
            >
              <img
                src={isDark ? growoWordmarkDark : growoWordmarkLight}
                alt="GrowO"
                className="h-9 sm:h-10 w-auto"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 ml-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`font-medium transition-colors ${
                    isActive(link.to)
                      ? 'text-brand-forest dark:text-brand-lime font-semibold'
                      : 'text-gray-600 dark:text-slate-300 hover:text-brand-forest dark:hover:text-brand-lime'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            {/* Dynamic Plan Button (Desktop / Tablet) */}
            {user?.plan === 'pro' ? (
              <Link
                to="/pricing"
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-brand-forest to-brand-green text-white px-4 py-2 rounded-full font-bold text-sm shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <Sparkles size={16} />
                GrowO Pro
              </Link>
            ) : (
              <Link
                to="/pricing"
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 px-4 py-2 rounded-full font-bold text-sm shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <Sparkles size={16} />
                Upgrade to Pro
              </Link>
            )}

            <button
              onClick={onLogout}
              className="hidden md:flex items-center gap-2 px-3.5 py-2 text-gray-600 dark:text-slate-300 font-medium hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-all"
            >
              <LogOut size={18} />
              Logout
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-ink-800 hover:text-brand-forest dark:hover:text-brand-lime transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-3 pt-3 border-t border-gray-100 dark:border-ink-700 flex flex-col gap-1 pb-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-growo-50 dark:bg-ink-800 text-brand-forest dark:text-brand-lime font-semibold'
                    : 'text-gray-700 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-ink-800 hover:text-brand-forest dark:hover:text-brand-lime'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <Link
              to="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 px-3 py-2.5 rounded-lg font-semibold flex items-center gap-2 text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors"
            >
              <Sparkles size={16} />
              {user?.plan === 'pro' ? 'GrowO Pro Plan' : 'Upgrade to Pro'}
            </Link>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              className="mt-1 px-3 py-2.5 rounded-lg font-medium text-left flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
