import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import growoMark from '../../assets/brand/mark-gradient.svg';

// Protected route - redirects to login if not authenticated
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Show branded loading state while checking auth session
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-paper dark:bg-ink-950 transition-colors">
        <div className="text-center flex flex-col items-center">
          <div className="relative flex items-center justify-center w-16 h-16">
            <div className="absolute inset-0 rounded-full border-2 border-growo-200 dark:border-ink-700 border-t-brand-green dark:border-t-brand-lime animate-spin"></div>
            <img src={growoMark} alt="GrowO" className="w-8 h-8" />
          </div>
          <p className="text-brand-gray dark:text-slate-400 text-sm font-medium mt-4">
            Loading GrowO...
          </p>
        </div>
      </div>
    );
  }

  // If authenticated, render the protected page
  if (isAuthenticated) {
    return children;
  }

  // If not authenticated, redirect to login
  return <Navigate to="/login" replace />;
};
