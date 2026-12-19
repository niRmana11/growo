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
      <div className="bg-growo-50/80 dark:bg-ink-900 border border-growo-200 dark:border-ink-700 rounded-xl p-6 shadow-sm relative overflow-hidden transition-colors">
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
        ) : (
          <div className="relative">
            <p
              className={`text-brand-ink dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap ${isGated ? 'blur-[4px] select-none opacity-50' : ''}`}
            >
              {isGated
                ? 'Based on your data from this week, you are showing incredible consistency in your morning habits. However, you missed your coding habit for 3 days straight. Next week, try setting a 15-minute timer just to open your IDE. Keep going!'
                : summary}
            </p>

            {isGated && (
              <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                <div className="bg-white/95 dark:bg-ink-800/95 backdrop-blur-sm p-4 rounded-xl shadow-lg text-center w-full border border-growo-200 dark:border-ink-700">
                  <Lock className="w-5 h-5 text-brand-forest dark:text-brand-lime mx-auto mb-2" />
                  <h4 className="font-bold text-brand-ink dark:text-slate-50 text-sm mb-1">
                    Weekly Limit Reached
                  </h4>
                  <p className="text-xs text-brand-gray dark:text-slate-400 mb-3">{summary}</p>
                  <button
                    onClick={() => setIsUpgradeOpen(true)}
                    className="w-full bg-gradient-to-r from-brand-forest to-brand-green text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition-opacity text-sm"
                  >
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            )}
          </div>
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
