import { useState } from 'react';
import { User, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

export const RegisterForm = ({ onSubmit, error, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    if (value.length < 6 && value.length > 0) {
      setPasswordError('Password must be at least 6 characters');
    } else {
      setPasswordError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || !name) return;
    if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    await onSubmit(email, password, name);
  };

  const isFormValid = email && password && name && password.length >= 6;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name input */}
      <div className="space-y-1.5">
        <label htmlFor="name" className="block text-sm font-bold text-gray-700 dark:text-slate-200">
          Full Name
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <User className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            placeholder="Your Name"
            required
            className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-ink-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-green focus:border-transparent transition-all bg-gray-50 dark:bg-ink-800 text-brand-ink dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 hover:bg-white dark:hover:bg-ink-800 focus:bg-white dark:focus:bg-ink-800 disabled:opacity-50"
          />
        </div>
      </div>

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
        <label htmlFor="password" className="block text-sm font-bold text-gray-700 dark:text-slate-200">
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={handlePasswordChange}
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
        {passwordError && (
          <p className="text-amber-500 text-sm font-medium pt-1 px-1">{passwordError}</p>
        )}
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
        disabled={isLoading || !isFormValid}
        className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:transform-none disabled:shadow-none mt-2"
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            Create Account
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
};
