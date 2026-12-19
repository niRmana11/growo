import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { RegisterForm } from '../components/auth/RegisterForm';
import { useAuth } from '../hooks/useAuth';
import { useThemeStore } from '../store/themeStore';
import { ThemeToggle } from '../components/common/ThemeToggle';
import growoLogoLight from '../assets/brand/logo-light.svg';
import growoLogoDark from '../assets/brand/logo-dark.svg';
import { ArrowLeft } from 'lucide-react';
import { FloatingBackground } from '../components/common/FloatingBackground';

export const Register = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, error, register } = useAuth();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleRegister = async (email, password, name) => {
    try {
      await register(email, password, name);
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* 1. The Animated Background */}
      <FloatingBackground />

      {/* 2. Top Controls (Back + Theme Toggle) */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 text-brand-forest dark:text-brand-lime hover:text-brand-green font-bold flex items-center gap-2 transition-transform hover:-translate-x-1 bg-white/80 dark:bg-ink-900/80 px-4 py-2 rounded-full backdrop-blur-md border border-growo-200 dark:border-ink-700 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* 3. The Main Content */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block transition-transform hover:scale-105">
            <img
              src={isDark ? growoLogoDark : growoLogoLight}
              alt="GrowO - Grow every day. Go every day."
              className="w-56 h-auto mx-auto mb-3 drop-shadow-sm"
            />
          </Link>
          <h1 className="text-3xl font-bold text-brand-ink dark:text-slate-50 mb-2 tracking-tight">
            Create Account
          </h1>
          <p className="text-brand-gray dark:text-slate-400 font-medium">
            Start your growth journey today.
          </p>
        </div>

        {/* Premium Glass Register Card */}
        <div className="bg-white/85 dark:bg-ink-900/90 backdrop-blur-xl border border-white/60 dark:border-ink-700 p-8 rounded-3xl shadow-2xl">
          <RegisterForm onSubmit={handleRegister} error={error} isLoading={isLoading} />

          <div className="mt-8 text-center border-t border-gray-100 dark:border-ink-700 pt-6">
            <p className="text-sm text-gray-600 dark:text-slate-400 font-medium">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-forest dark:text-brand-lime hover:underline transition-all"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
