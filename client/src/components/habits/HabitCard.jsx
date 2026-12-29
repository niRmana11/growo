import { FaPencil } from 'react-icons/fa6';
import { BsFillTrash3Fill } from 'react-icons/bs';

import { getHabitIcon } from '../../utils/habitIcons.js';

export function HabitCard({ habit, onMarkComplete, onEdit, onDelete, isLoading }) {
  const today = new Date().toDateString();
  const lastCompleted = habit.lastCompletedAt
    ? new Date(habit.lastCompletedAt).toDateString()
    : null;

  const isCompletedToday = lastCompleted === today;

  const categoryColors = {
    coding: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900',
    learning: 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900',
    fitness: 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900',
    health: 'bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900',
    productivity: 'bg-yellow-50 dark:bg-yellow-950/50 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-900',
    fun: 'bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900',
    other: 'bg-gray-50 dark:bg-ink-800 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-ink-700',
  };

  const getCategoryBadgeColor = () => categoryColors[habit.category] || categoryColors.other;

  const icon = getHabitIcon(habit.icon);

  return (
    <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* HEADER */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          {/* HABIT ICON (PNG ONLY) */}
          <img
            src={icon?.src}
            alt={icon?.label}
            className="w-8 h-8 object-contain flex-shrink-0 mt-1 transition-transform duration-300 hover:scale-110"
          />

          <div className="flex-1">
            <h3 className="font-semibold text-brand-ink dark:text-slate-100">{habit.name}</h3>
          </div>
        </div>

        {/* ACTION ICONS */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(habit)}
            className="p-1.5 text-brand-gray dark:text-slate-400 hover:bg-yellow-50 dark:hover:bg-yellow-950/40 hover:text-yellow-800 dark:hover:text-yellow-300 rounded transition-colors"
            title="Edit habit"
            disabled={isLoading}
          >
            <FaPencil size={16} />
          </button>

          <button
            onClick={() => onDelete(habit._id)}
            className="p-1.5 text-brand-gray dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
            title="Delete habit"
            disabled={isLoading}
          >
            <BsFillTrash3Fill size={16} />
          </button>
        </div>
      </div>

      <div>
        {habit.description && (
          <p className="text-sm text-brand-gray dark:text-slate-400 mt-1">{habit.description}</p>
        )}
      </div>

      {/* CATEGORY */}
      <div className="my-3">
        <span
          className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${getCategoryBadgeColor()}`}
        >
          {habit.category}
        </span>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-brand-forest dark:text-brand-lime tabular-nums">
            {habit.currentStreak}
          </div>
          <div className="text-xs text-brand-gray dark:text-slate-400">Current</div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-amber-500 dark:text-amber-400 tabular-nums">
            {habit.bestStreak}
          </div>
          <div className="text-xs text-brand-gray dark:text-slate-400">Best</div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-mono font-bold text-brand-ink dark:text-slate-200 tabular-nums">
            {habit.completedDates.length}
          </div>
          <div className="text-xs text-brand-gray dark:text-slate-400">Total</div>
        </div>
      </div>

      {/* STATUS */}
      <div className="text-xs text-brand-gray dark:text-slate-400 mb-4">
        {isCompletedToday ? (
          <span className="text-brand-forest dark:text-brand-lime font-medium flex items-center gap-1">
            ✅ Done today
          </span>
        ) : lastCompleted ? (
          <span>Last: {new Date(habit.lastCompletedAt).toLocaleDateString()}</span>
        ) : (
          <span>Never completed</span>
        )}
      </div>

      {/* MAIN BUTTON */}
      <button
        onClick={() => onMarkComplete(habit._id)}
        disabled={isLoading || isCompletedToday}
        className={`mt-auto w-full py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
          isCompletedToday
            ? 'bg-gray-100 dark:bg-ink-800 text-gray-500 dark:text-slate-400 cursor-not-allowed'
            : 'bg-brand-green hover:bg-brand-forest text-white'
        }`}
      >
        {isCompletedToday ? 'Completed Today' : 'Mark Complete'}
      </button>
    </div>
  );
}
