import { useState } from 'react';
import { HabitCard } from './HabitCard.jsx';

export function HabitList({ habits, isLoading, onMarkComplete, onEdit, onDelete }) {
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

    // If both are incomplete (or both are complete), sort by highest streak
    if (aCompleted === bCompleted) {
      return b.currentStreak - a.currentStreak;
    }

    // Otherwise, push the completed one to the bottom
    return aCompleted ? 1 : -1;
  });

  if (habits.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-brand-gray dark:text-slate-300 text-lg">No habits yet</p>
        <p className="text-gray-400 dark:text-slate-500 text-sm mt-1">
          Create your first habit to get started
        </p>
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
        <p className="text-sm text-brand-gray dark:text-slate-400">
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
