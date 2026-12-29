// Developer habit templates - offered as 1-click quick-start on empty dashboard
// Uses exact Habit schema fields: name, description, category, and HABIT_ICONS icon keys

export const DEVELOPER_HABIT_TEMPLATES = [
  {
    name: 'LeetCode / DSA practice',
    description: 'Solve at least 1 algorithm problem daily',
    category: 'coding',
    icon: 'code',
  },
  {
    name: 'Ship side project',
    description: 'Push meaningful progress on a personal build',
    category: 'coding',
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

export const HABIT_CATEGORIES = [
  { name: 'coding', label: 'Coding', color: '#3B82F6', icon: 'code' },
  { name: 'learning', label: 'Learning', color: '#10B981', icon: 'book-open' },
  { name: 'fitness', label: 'Fitness', color: '#EF4444', icon: 'zap' },
  { name: 'health', label: 'Health', color: '#22C55E', icon: 'heart' },
  { name: 'productivity', label: 'Productivity', color: '#F59E0B', icon: 'target' },
  { name: 'fun', label: 'Fun', color: '#F97316', icon: 'smile' },
  { name: 'other', label: 'Other', color: '#707782', icon: 'star' },
];
