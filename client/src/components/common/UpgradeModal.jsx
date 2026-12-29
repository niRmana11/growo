import { X, Sparkles, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from '../../store/toastStore';

export function UpgradeModal({ isOpen, onClose, featureName = 'This feature' }) {
  const [isLoading, setIsLoading] = useState(false);

  // Close modal on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoading) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    try {
      setIsLoading(true);
      const res = await api.post('/lemonsqueezy/create-checkout');
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (error) {
      console.error('Failed to start checkout:', error);
      toast.error('Unable to start checkout right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onClose();
      }}
    >
      <div className="bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upgrade modal"
          className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Graphic */}
        <div className="bg-gradient-to-r from-brand-forest to-brand-green p-8 text-center text-white">
          <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md shadow-inner">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Upgrade to Pro</h2>
          <p className="text-growo-100 text-sm">
            {featureName} is a premium feature. Upgrade to unlock unlimited access.
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          <ul className="space-y-3 mb-8">
            <li className="flex items-center gap-3 text-gray-700 dark:text-slate-200">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-green dark:bg-brand-lime"></div>
              Unlimited habits & analytics
            </li>
            <li className="flex items-center gap-3 text-gray-700 dark:text-slate-200">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-green dark:bg-brand-lime"></div>
              Unlimited AI Pattern Insights
            </li>
            <li className="flex items-center gap-3 text-gray-700 dark:text-slate-200">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-green dark:bg-brand-lime"></div>
              Unlimited 24/7 AI Coach access
            </li>
          </ul>

          <button
            onClick={handleUpgrade}
            disabled={isLoading}
            className="w-full bg-brand-green hover:bg-brand-forest text-white font-bold py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Upgrade Now for $4.99/mo'}
          </button>

          <p className="text-center text-xs text-brand-gray dark:text-slate-400 mt-4">
            Secure payment powered by Lemon Squeezy
          </p>
        </div>
      </div>
    </div>
  );
}
