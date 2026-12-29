import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { Check, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { toast } from '../store/toastStore';

export function Pricing() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      navigate('/register');
      return;
    }

    try {
      setIsLoading(true);
      const res = await api.post('/lemonsqueezy/create-checkout');
      if (res.data.url) {
        window.location.href = res.data.url; // Redirect to Lemon Squeezy hosted checkout
      }
    } catch (error) {
      console.error('Failed to start checkout:', error);
      toast.error('Unable to start checkout right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-growo-50 to-white dark:from-ink-950 dark:to-ink-950 py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-growo-200 dark:selection:bg-brand-forest transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="inline-flex items-center text-gray-500 dark:text-slate-400 hover:text-brand-forest dark:hover:text-brand-lime transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
          <ThemeToggle />
        </div>

        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold text-brand-ink dark:text-slate-50 mb-4 tracking-tight">
            Simple, transparent pricing
          </h1>
          <p className="text-xl text-brand-gray dark:text-slate-400">
            Invest in your personal growth. Cancel anytime.
          </p>
        </div>

        <div className="flex flex-col md:flex-row justify-center items-center md:items-stretch gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="w-full md:w-1/2 bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-3xl p-8 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 flex flex-col transition-all duration-300">
            <h3 className="text-2xl font-bold text-brand-ink dark:text-slate-50 mb-2">Basic</h3>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-4xl font-extrabold text-brand-ink dark:text-slate-50">$0</span>
              <span className="text-brand-gray dark:text-slate-400 font-medium">/ forever</span>
            </div>
            <p className="text-brand-gray dark:text-slate-400 mb-8">
              Everything you need to start building daily momentum.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              {[
                'Up to 5 active habits',
                'Daily check-ins & streak tracking',
                '30-day activity heatmap',
                '2 free AI weekly summaries',
                '3 AI Coach preview messages',
                '1 AI pattern insight preview',
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-brand-green dark:text-brand-lime shrink-0" />
                  <span className="text-gray-700 dark:text-slate-200">{feature}</span>
                </li>
              ))}
            </ul>

            {isAuthenticated ? (
              <button
                disabled
                className={`w-full py-4 rounded-xl font-bold cursor-not-allowed transition-colors ${
                  user?.plan !== 'pro'
                    ? 'bg-gray-100 dark:bg-ink-800 text-gray-500 dark:text-slate-400'
                    : 'bg-transparent text-gray-400 dark:text-slate-500 border border-gray-200 dark:border-ink-700'
                }`}
              >
                {user?.plan !== 'pro' ? 'Current Plan' : 'Basic Tier'}
              </button>
            ) : (
              <Link
                to="/register"
                className="w-full py-4 rounded-xl font-bold text-center bg-brand-ink dark:bg-ink-800 hover:bg-gray-800 dark:hover:bg-ink-700 text-white border border-transparent dark:border-ink-600 transition-colors"
              >
                Start for Free
              </Link>
            )}
          </div>

          {/* Pro Tier */}
          <div className="w-full md:w-1/2 bg-gradient-to-b from-brand-green to-brand-forest rounded-3xl p-8 border-2 border-brand-lime/70 shadow-xl flex flex-col relative transform md:-translate-y-4">
            <div className="absolute top-0 right-6 transform -translate-y-1/2">
              <span className="bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-sm flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Most Popular
              </span>
            </div>

            <h3 className="text-2xl font-bold text-white mb-2">GrowO Pro</h3>
            <div className="flex items-baseline gap-2 mb-6 text-white">
              <span className="text-4xl font-extrabold">$4.99</span>
              <span className="text-growo-100 font-medium">/ month</span>
            </div>
            <p className="text-growo-100 mb-8">
              Supercharge your growth with unlimited tracking and personalized AI coaching.
            </p>

            <ul className="space-y-4 mb-8 flex-1">
              {[
                'Unlimited habits & daily tracking',
                'Advanced analytics & category breakdown charts',
                'Unlimited AI Weekly Summaries',
                'Unlimited AI Pattern Insights',
                'Unlimited 24/7 AI Growth Coach',
                'Priority support & early access to new features',
              ].map((feature, i) => (
                <li key={i} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-growo-200 shrink-0" />
                  <span className="text-white">{feature}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={handleUpgrade}
              disabled={isLoading || user?.plan === 'pro'}
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                user?.plan === 'pro'
                  ? 'bg-brand-ink/40 text-growo-100 cursor-default shadow-inner'
                  : 'bg-white text-brand-forest hover:bg-growo-50 shadow-md hover:shadow-lg hover:-translate-y-0.5'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Preparing Checkout...
                </>
              ) : user?.plan === 'pro' ? (
                <>
                  <Check className="w-5 h-5" /> Active Plan
                </>
              ) : isAuthenticated ? (
                'Upgrade to Pro'
              ) : (
                'Get Started with Pro'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
