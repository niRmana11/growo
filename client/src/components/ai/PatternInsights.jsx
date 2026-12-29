import { useState, useEffect, useRef } from 'react';
import { getInsights } from '../../services/aiService.js';
import { Lightbulb, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { PLANS } from '../../constants/plans.js';
import { UpgradeModal } from '../common/UpgradeModal.jsx';

export function PatternInsights() {
  const { user } = useAuth();
  const [insights, setInsights] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchInsights = async () => {
      try {
        const response = await getInsights();
        setInsights(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInsights();
  }, []);

  return (
    <>
      <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="text-amber-500 dark:text-amber-400 w-5 h-5" />
          <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50">
            Deep Pattern Insights
          </h3>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 dark:bg-ink-800 rounded w-full"></div>
            <div className="h-4 bg-gray-200 dark:bg-ink-800 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 dark:bg-ink-800 rounded w-full"></div>
          </div>
        ) : error ? (
          <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
        ) : (
          <ul className="space-y-4">
            {insights.map((insight, index) => {
              const allowedPreview = PLANS[user?.plan || 'free'].insightsPreview;
              const isBlurred = index >= allowedPreview;

              return (
                <li key={index} className="flex gap-3 items-start relative">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-300 flex items-center justify-center text-xs font-bold mt-0.5">
                    {index + 1}
                  </span>

                  {isBlurred ? (
                    <div
                      className="flex-1 relative cursor-pointer group"
                      onClick={() => setIsUpgradeOpen(true)}
                    >
                      <p className="text-brand-ink dark:text-slate-200 text-sm leading-relaxed blur-[5px] select-none opacity-40 transition-all group-hover:blur-[6px]">
                        {insight}
                      </p>
                      <div className="absolute inset-0 flex items-center justify-center z-10">
                        <div className="bg-white/90 dark:bg-ink-800/95 backdrop-blur-sm px-3 py-1 rounded-full border border-gray-200 dark:border-ink-700 shadow-sm flex items-center gap-1 hover:bg-gray-50 dark:hover:bg-ink-700 transition-colors">
                          <Lock className="w-3 h-3 text-gray-500 dark:text-slate-300" />
                          <span className="text-xs font-semibold text-gray-700 dark:text-slate-200">
                            Unlock Pro Insight
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed">
                      {insight}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Deep Pattern Insights"
      />
    </>
  );
}
