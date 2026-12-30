import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { authService } from '../services/authService';
import { useThemeStore } from '../store/themeStore';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { FloatingBackground } from '../components/common/FloatingBackground';
import growoLogoLight from '../assets/brand/logo-light.svg';
import growoLogoDark from '../assets/brand/logo-dark.svg';

export const ForgotPassword = () => {
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setError('');
    setIsLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setSubmittedMessage(
        res.message ||
          'If an account with that email exists, we sent a password reset link. Check your inbox and spam folder.'
      );
    } catch (err) {
      setError(err.message || 'Unable to send reset email right now');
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
            Reset Password
          </h1>
          <p className="text-brand-gray dark:text-slate-400 font-medium">
            Enter your email and we will send a single-use reset link.
          </p>
        </div>

        <div className="bg-white/85 dark:bg-ink-900/90 backdrop-blur-xl border border-white/60 dark:border-ink-700 p-8 rounded-3xl shadow-2xl">
          {submittedMessage ? (
            <div className="text-center space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-growo-50 dark:bg-brand-forest/20 border border-growo-200 dark:border-brand-green/30 flex items-center justify-center text-brand-forest dark:text-brand-lime">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-brand-ink dark:text-slate-50">
                  Check your inbox
                </h2>
                <p className="text-sm text-brand-gray dark:text-slate-400 leading-relaxed">
                  {submittedMessage}
                </p>
              </div>
              <div className="pt-2 flex flex-col gap-3">
                <Link
                  to="/login"
                  className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2"
                >
                  Return to Log In
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmittedMessage('')}
                  className="text-sm font-semibold text-brand-forest dark:text-brand-lime hover:underline"
                >
                  Try a different email
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-bold text-gray-700 dark:text-slate-200"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-ink-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all bg-gray-50 dark:bg-ink-800 text-brand-ink dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 hover:bg-white dark:hover:bg-ink-800 focus:bg-white dark:focus:bg-ink-800 disabled:opacity-50"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-300 text-sm rounded-xl font-medium text-center">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:transform-none disabled:shadow-none"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Send Reset Link
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-8 text-center border-t border-gray-100 dark:border-ink-700 pt-6">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">
              Remembered your password?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-forest dark:text-brand-lime hover:underline transition-all"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
