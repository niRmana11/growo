import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LoginForm } from '../components/auth/LoginForm';
import { useAuth } from '../hooks/useAuth';
import growoLogoFull from '../assets/brand/logo-light.svg';
import { ArrowLeft } from 'lucide-react';
import { FloatingBackground } from '../components/common/FloatingBackground';

export const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, error, login } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (email, password) => {
    try {
      await login(email, password);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* 1. The Animated Background */}
      <FloatingBackground />

      {/* 2. The Back Button */}
      <Link
        to="/"
        className="absolute top-6 left-6 z-20 text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-2 transition-transform hover:-translate-x-1 bg-white/70 px-4 py-2 rounded-full backdrop-blur-md border border-emerald-100 shadow-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      {/* 3. The Main Content (Must have z-10 so it sits ABOVE the background) */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block transition-transform hover:scale-105">
            <img
              src={growoLogoFull}
              alt="GrowO - Grow every day. Go every day."
              className="w-56 h-auto mx-auto mb-3 drop-shadow-sm"
            />
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Welcome Back</h1>
          <p className="text-gray-500 font-medium">Continue your growth journey today.</p>
        </div>

        {/* Premium Glass Login Card */}
        <div className="bg-white/80 backdrop-blur-xl border border-white/60 p-8 rounded-3xl shadow-2xl">
          <LoginForm onSubmit={handleLogin} error={error} isLoading={isLoading} />

          <div className="mt-8 text-center border-t border-gray-100 pt-6">
            <p className="text-sm text-gray-600 font-medium">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline transition-all"
              >
                Sign up for free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
