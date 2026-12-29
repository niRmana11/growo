import { useEffect } from 'react';
import { X } from 'lucide-react';
import { HabitForm } from './HabitForm.jsx';

export function HabitModal({ isOpen, mode = 'create', habitData, onClose, onSubmit, isLoading }) {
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

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onClose();
      }}
    >
      <div className="bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto px-5 py-3">
        {/* Modal header */}
        <div className="sticky top-0 bg-white dark:bg-ink-900 p-4 flex items-center justify-between border-b border-gray-100 dark:border-ink-700">
          <h2 className="text-lg font-semibold text-brand-ink dark:text-slate-50">
            {mode === 'create' ? 'Create New Habit' : 'Edit Habit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close habit modal"
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-ink-800 rounded-lg transition-colors"
            disabled={isLoading}
          >
            <X size={20} className="text-gray-500 dark:text-slate-400" />
          </button>
        </div>

        {/* Modal body */}
        <div className="p-4">
          <HabitForm
            initialData={mode === 'edit' ? habitData : undefined}
            onSubmit={onSubmit}
            onCancel={onClose}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
