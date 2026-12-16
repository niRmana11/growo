import { useState } from 'react';
import { LogOut, Sparkles, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import growoLogo from '../../assets/growo-logo.png';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/coach', label: 'AI Coach' },
];

export function Navbar({ user, onLogout }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          {/* Left side */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link to="/dashboard" className="block" onClick={() => setMobileMenuOpen(false)}>
              <img src={growoLogo} alt="GrowO Logo" className="h-12 w-auto" />
              <p className="text-xs mt-1 font-medium">
                <span className="text-green-600">Grow</span>
                <span className="text-gray-900"> every day. </span>
                <span className="text-green-600">Go</span>
                <span className="text-gray-900"> every day.</span>
              </p>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 ml-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`font-medium transition-colors ${
                    isActive(link.to)
                      ? 'text-green-600 font-semibold'
                      : 'text-gray-600 hover:text-green-600'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Dynamic Plan Button (Desktop / Tablet) */}
            {user?.plan === 'pro' ? (
              <Link
                to="/pricing"
                className="hidden sm:flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white px-4 py-2 rounded-full font-bold text-sm shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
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
              className="hidden md:flex items-center gap-2 px-4 py-2 text-gray-600 font-medium hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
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
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-green-600 transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-3 pt-3 border-t border-gray-100 flex flex-col gap-1 pb-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-green-50 text-green-700 font-semibold'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-green-600'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <Link
              to="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 px-3 py-2.5 rounded-lg font-semibold flex items-center gap-2 text-amber-900 bg-amber-50 hover:bg-amber-100 transition-colors"
            >
              <Sparkles size={16} />
              {user?.plan === 'pro' ? 'GrowO Pro Plan' : 'Upgrade to Pro'}
            </Link>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
              className="mt-1 px-3 py-2.5 rounded-lg font-medium text-left flex items-center gap-2 text-red-600 hover:bg-red-50 transition-colors"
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
