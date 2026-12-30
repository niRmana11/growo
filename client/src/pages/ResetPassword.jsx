import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authService } from '../services/authService';
import { useThemeStore } from '../store/themeStore';
import { toast } from '../store/toastStore';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { FloatingBackground } from '../components/common/FloatingBackground';
import growoLogoLight from '../assets/brand/logo-light.svg';
import growoLogoDark from '../assets/brand/logo-dark.svg';

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.resetPassword(token, password);
      toast.success(res.message || 'Password updated! Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'This reset link is invalid or expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <FloatingBackground />

      <Link
        to="/login"
        className="absolute top-6 left-6 z-20 text-brand-forest dark:text-brand-lime hover:text-brand-green font-bold flex items-center gap-2 transition-transform hover:-translate-x-1 bg-white/80 dark:bg-ink-900/80 px-4 py-2 rounded-full backdrop-blur-md border border-growo-200 dark:border-ink-700 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Login
      </Link>
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block transition-transform hover:scale-105">
            <img
              src={isDark ? growoLogoDark : growoLogoLight}
              alt="GrowO - Grow every day. Go every day."
              className="w-56 h-auto mx-auto mb-3 drop-shadow-sm"
            />
          </Link>
          <h1 className="text-3xl font-bold text-brand-ink dark:text-slate-50 mb-2 tracking-tight">
            Choose New Password
          </h1>
          <p className="text-brand-gray dark:text-slate-400 font-medium">
            Pick a strong password (at least 6 characters).
          </p>
        </div>

        <div className="bg-white/85 dark:bg-ink-900/90 backdrop-blur-xl border border-white/60 dark:border-ink-700 p-8 rounded-3xl shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="new-password"
                className="block text-sm font-bold text-gray-700 dark:text-slate-200"
              >
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  placeholder="••••••••"
                  minLength={6}
                  required
                  className="w-full pl-10 pr-11 py-3 border border-gray-200 dark:border-ink-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all bg-gray-50 dark:bg-ink-800 text-brand-ink dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 hover:bg-white dark:hover:bg-ink-800 focus:bg-white dark:focus:bg-ink-800 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-brand-forest dark:hover:text-brand-lime transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirm-password"
                className="block text-sm font-bold text-gray-700 dark:text-slate-200"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  placeholder="••••••••"
                  minLength={6}
                  required
                  className="w-full pl-10 pr-11 py-3 border border-gray-200 dark:border-ink-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all bg-gray-50 dark:bg-ink-800 text-brand-ink dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 hover:bg-white dark:hover:bg-ink-800 focus:bg-white dark:focus:bg-ink-800 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-brand-forest dark:hover:text-brand-lime transition-colors"
                >
                  {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-300 text-sm rounded-xl font-medium text-center space-y-1">
                <p>{error}</p>
                <Link
                  to="/forgot-password"
                  className="inline-block underline font-bold text-red-700 dark:text-red-200"
                >
                  Request a new reset link
                </Link>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
              className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:transform-none disabled:shadow-none"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Update Password
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
