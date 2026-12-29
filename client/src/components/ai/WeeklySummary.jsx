import { useState, useEffect, useRef } from 'react';
import { getWeeklySummary } from '../../services/aiService.js';
import { Lock } from 'lucide-react';
import growoMark from '../../assets/brand/mark-gradient.svg';
import { UpgradeModal } from '../common/UpgradeModal.jsx';

export function WeeklySummary() {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isGated, setIsGated] = useState(false);
  const [error, setError] = useState('');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    const fetchSummary = async () => {
      try {
        const response = await getWeeklySummary();
        if (response.isGated) {
          setIsGated(true);
          setSummary(response.message);
        } else {
          setSummary(response.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, []);

  return (
    <>
      <div className="bg-growo-50/80 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 border border-growo-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-4">
          <div className="bg-growo-100 dark:bg-ink-800 p-1.5 rounded-lg">
            <img src={growoMark} alt="GrowO" className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-brand-forest dark:text-brand-lime">
            GrowO Weekly Insights
          </h3>
        </div>

        {isLoading ? (
          <div className="animate-pulse flex flex-col gap-3">
            <div className="h-4 bg-growo-200 dark:bg-ink-800 rounded w-full"></div>
            <div className="h-4 bg-growo-200 dark:bg-ink-800 rounded w-5/6"></div>
            <div className="h-4 bg-growo-200 dark:bg-ink-800 rounded w-4/6"></div>
          </div>
        ) : error ? (
          <p className="text-red-500 dark:text-red-400 text-sm">{error}</p>
        ) : isGated ? (
          /* Gated state: blurred teaser sits behind in absolute flow; lock card sits in normal flow so it never clips */
          <div className="relative py-2">
            <p
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden text-brand-ink dark:text-slate-200 text-sm leading-relaxed blur-[4px] select-none opacity-40 pointer-events-none"
            >
              Based on your data from this week, you are showing strong momentum in your morning
              habits. However, you missed your coding habit for 3 days straight. Next week, try
              setting a 15-minute timer just to open your IDE. Keep going!
            </p>

            <div className="relative z-10 bg-white/95 dark:bg-ink-800/95 backdrop-blur-sm p-5 rounded-xl shadow-lg text-center w-full border border-growo-200 dark:border-ink-700">
              <Lock className="w-5 h-5 text-brand-forest dark:text-brand-lime mx-auto mb-2" />
              <h4 className="font-bold text-brand-ink dark:text-slate-50 text-sm mb-1">
                Weekly Limit Reached
              </h4>
              <p className="text-xs text-brand-gray dark:text-slate-400 mb-4">{summary}</p>
              <button
                onClick={() => setIsUpgradeOpen(true)}
                className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-2.5 px-4 rounded-lg hover:opacity-90 transition-opacity text-sm"
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        ) : (
          <p className="text-brand-ink dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap break-words">
            {summary}
          </p>
        )}
      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Weekly AI Summaries"
      />
    </>
  );
}
