import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export function ConfirmDeleteModal({ isOpen, onClose, onConfirm, itemName }) {
  // Close modal on Escape key press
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
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-ink-900 rounded-3xl w-full max-w-sm p-8 shadow-2xl border border-gray-100 dark:border-ink-700 transform transition-all">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-950/50 text-red-500 dark:text-red-400 rounded-full flex items-center justify-center mb-6 shadow-sm border border-red-100 dark:border-red-900">
            <AlertTriangle size={32} />
          </div>

          <h2 className="text-2xl font-bold text-brand-ink dark:text-slate-50 mb-3">
            Delete Habit?
          </h2>

          <p className="text-brand-gray dark:text-slate-400 mb-8 leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="font-bold text-brand-ink dark:text-slate-100">"{itemName}"</span>? All
            your streaks and logs for this habit will be permanently lost.
          </p>

          <div className="flex flex-col w-full gap-3">
            <button
              onClick={onConfirm}
              className="w-full py-3.5 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
            >
              Yes, delete it
            </button>
            <button
              onClick={onClose}
              className="w-full py-3.5 px-4 bg-gray-50 dark:bg-ink-800 hover:bg-gray-100 dark:hover:bg-ink-700 text-gray-700 dark:text-slate-200 font-bold rounded-xl transition-colors border border-gray-200 dark:border-ink-700"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
