import { useState } from 'react';
import { Plus, Sparkles, Terminal } from 'lucide-react';
import { HabitCard } from './HabitCard.jsx';
import { DEVELOPER_HABIT_TEMPLATES } from '../../constants/habits.js';
import { getHabitIcon } from '../../utils/habitIcons.js';

export function HabitList({
  habits,
  isLoading,
  onMarkComplete,
  onEdit,
  onDelete,
  onAddTemplate,
  onAddAllTemplates,
}) {
  const [filter, setFilter] = useState('all');

  const categories = [
    { value: 'all', label: 'All' },
    { value: 'coding', label: 'Coding' },
    { value: 'learning', label: 'Learning' },
    { value: 'fitness', label: 'Fitness' },
    { value: 'health', label: 'Health' },
    { value: 'productivity', label: 'Productivity' },
    { value: 'fun', label: 'Fun' },
    { value: 'other', label: 'Other' },
  ];

  const filteredHabits =
    filter === 'all' ? habits : habits.filter((habit) => habit.category === filter);

  const today = new Date().toDateString();

  // Sort: Incomplete first, then completed. If same status, sort by highest current streak.
  const sortedHabits = [...filteredHabits].sort((a, b) => {
    const aCompleted = a.lastCompletedAt
      ? new Date(a.lastCompletedAt).toDateString() === today
      : false;
    const bCompleted = b.lastCompletedAt
      ? new Date(b.lastCompletedAt).toDateString() === today
      : false;

    if (aCompleted === bCompleted) {
      return b.currentStreak - a.currentStreak;
    }

    return aCompleted ? 1 : -1;
  });

  // Empty state: Developer Quick-Start Templates (no dead blank wall!)
  if (habits.length === 0) {
    return (
      <div className="bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-brand-forest dark:text-brand-lime bg-growo-100 dark:bg-ink-800 px-2.5 py-1 rounded-full mb-2">
              <Terminal className="w-3.5 h-3.5" />
              QUICK START FOR DEVELOPERS
            </div>
            <h3 className="text-xl font-bold text-brand-ink dark:text-slate-50">
              Start with proven daily habits
            </h3>
            <p className="text-sm text-brand-gray dark:text-slate-400 mt-1">
              Add individual starter habits below or load the full 5-habit developer stack in one
              click.
            </p>
          </div>

          {onAddAllTemplates && (
            <button
              type="button"
              onClick={onAddAllTemplates}
              disabled={isLoading}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand-forest to-brand-green hover:opacity-95 text-white text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              Add All 5 Starters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEVELOPER_HABIT_TEMPLATES.map((template) => {
            const icon = getHabitIcon(template.icon);
            return (
              <div
                key={template.name}
                className="flex items-start justify-between gap-3 p-4 rounded-xl bg-gray-50/80 dark:bg-ink-800/70 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 transition-all duration-200"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={icon?.src}
                    alt={icon?.label}
                    className="w-7 h-7 object-contain shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-brand-ink dark:text-slate-100 truncate">
                      {template.name}
                    </h4>
                    <p className="text-xs text-brand-gray dark:text-slate-400 mt-0.5 line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                </div>
                {onAddTemplate && (
                  <button
                    type="button"
                    onClick={() => onAddTemplate(template)}
                    disabled={isLoading}
                    aria-label={`Add ${template.name}`}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-600 text-xs font-semibold text-brand-forest dark:text-brand-lime hover:bg-brand-green hover:text-white dark:hover:bg-brand-green dark:hover:text-white hover:border-brand-green transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Category filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors text-sm font-medium ${
              filter === cat.value
                ? 'bg-brand-green text-white'
                : 'bg-gray-100 dark:bg-ink-900 border border-transparent dark:border-ink-700 text-gray-700 dark:text-slate-300 hover:bg-growo-100 dark:hover:bg-ink-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Habits count */}
      <div className="mb-4">
        <p className="text-sm font-mono text-brand-gray dark:text-slate-400 tabular-nums">
          {filteredHabits.length} habit{filteredHabits.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Habits grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedHabits.map((habit) => (
          <HabitCard
            key={habit._id}
            habit={habit}
            onMarkComplete={onMarkComplete}
            onEdit={onEdit}
            onDelete={onDelete}
            isLoading={isLoading}
          />
        ))}
      </div>

      {filteredHabits.length === 0 && (
        <div className="text-center py-8">
          <p className="text-brand-gray dark:text-slate-400">No habits in {filter} category</p>
        </div>
      )}
    </div>
  );
}
