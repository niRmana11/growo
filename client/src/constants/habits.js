// Single source of truth for GrowO developer habit categories & starter templates

export const HABIT_CATEGORIES = [
  {
    value: 'coding',
    label: 'Coding',
    icon: 'code',
    badgeClass:
      'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900',
  },
  {
    value: 'projects',
    label: 'Projects',
    icon: 'rocket',
    badgeClass:
      'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900',
  },
  {
    value: 'learning',
    label: 'Learning',
    icon: 'book-open',
    badgeClass:
      'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900',
  },
  {
    value: 'productivity',
    label: 'Deep Work',
    icon: 'target',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900',
  },
  {
    value: 'career',
    label: 'Career',
    icon: 'pen-tool',
    badgeClass:
      'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900',
  },
  {
    value: 'health',
    label: 'Health',
    icon: 'heart',
    badgeClass:
      'bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 border-green-200 dark:border-green-900',
  },
  {
    value: 'other',
    label: 'Other',
    icon: 'star',
    badgeClass:
      'bg-gray-50 dark:bg-ink-800 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-ink-700',
  },
];

// Legacy category metadata preserved so older MongoDB habits always render cleanly
const LEGACY_CATEGORIES = {
  fitness: {
    value: 'fitness',
    label: 'Fitness',
    badgeClass:
      'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900',
  },
  fun: {
    value: 'fun',
    label: 'Fun',
    badgeClass:
      'bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900',
  },
};

const CATEGORY_MAP = {
  ...LEGACY_CATEGORIES,
  ...Object.fromEntries(HABIT_CATEGORIES.map((c) => [c.value, c])),
};

export const getCategoryMeta = (value) =>
  CATEGORY_MAP[value] || CATEGORY_MAP.other;

// Developer habit templates - offered as 1-click quick-start on empty dashboard
export const DEVELOPER_HABIT_TEMPLATES = [
  {
    name: 'LeetCode / DSA practice',
    description: 'Solve at least 1 algorithm problem daily',
    category: 'coding',
    icon: 'code',
  },
  {
    name: 'Ship side project',
    description: 'Push meaningful progress on a personal build or OSS repo',
    category: 'projects',
    icon: 'rocket',
  },
  {
    name: 'Read tech docs / papers',
    description: 'Read 20 mins of engineering docs, blogs, or AI papers',
    category: 'learning',
    icon: 'book-open',
  },
  {
    name: 'Deep work focus block',
    description: '60 minutes of distraction-free coding or study',
    category: 'productivity',
    icon: 'target',
  },
  {
    name: 'Move & recharge',
    description: 'Stretch, walk, or work out away from screens',
    category: 'health',
    icon: 'heart',
  },
];
