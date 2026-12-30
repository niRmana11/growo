import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

export const LoginForm = ({ onSubmit, error, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    await onSubmit(email, password);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Email input */}
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-bold text-gray-700 dark:text-slate-200">
          Email Address
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="email"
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

      {/* Password input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="block text-sm font-bold text-gray-700 dark:text-slate-200"
          >
            Password
          </label>
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-brand-forest dark:text-brand-lime hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            placeholder="••••••••"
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

      {/* Error message */}
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-300 text-sm rounded-xl font-medium text-center">
          {error}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={isLoading || !email || !password}
        className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:transform-none disabled:shadow-none mt-2"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            Log In
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
};
