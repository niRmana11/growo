import { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { WeeklySummary } from './WeeklySummary.jsx';
import { PatternInsights } from './PatternInsights.jsx';
import growoMark from '../../assets/brand/mark-gradient.svg';
import growoAgentWhite from '../../assets/brand/agent/agent-white.svg';
import { Link } from 'react-router-dom';

export function AIDrawer({ isOpen, onClose }) {
  // Close drawer on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Dark Blurred Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Slide-Out Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-full md:w-[450px] bg-brand-paper dark:bg-ink-950 border-l border-gray-200 dark:border-ink-700 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="bg-white dark:bg-ink-900 border-b border-gray-100 dark:border-ink-700 p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="bg-growo-100 dark:bg-ink-800 p-1.5 rounded-lg">
              <img src={growoMark} alt="GrowO" className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-brand-ink dark:text-slate-50">GrowO Assistant</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-ink-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* We embed the existing components here! */}
          <WeeklySummary />
          <PatternInsights />

          {/* Upsell / Link to full coach */}
          <div className="bg-gradient-to-r from-brand-forest to-brand-green rounded-xl p-6 text-white shadow-md text-center mt-8 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <img
              src={growoAgentWhite}
              alt="GrowO Coach"
              className="w-16 h-16 object-contain mx-auto mb-3"
            />
            <h3 className="font-bold text-lg mb-2">Need more help?</h3>
            <p className="text-growo-100 text-sm mb-4">
              Chat directly with your personalized GrowO Coach to dive deeper into your habits.
            </p>
            <Link
              to="/coach"
              className="inline-flex items-center gap-2 bg-white text-brand-forest px-6 py-2.5 rounded-lg font-semibold hover:bg-growo-50 transition-colors shadow-sm hover:shadow"
            >
              Open Coach Chat
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
