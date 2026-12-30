// Single source of truth for feature limits
// Must mirror exactly in client/src/constants/plans.js

export const PLANS = {
  free: {
    maxHabits: 5,
    aiSummariesAllowed: 2,
    aiMessagesPreview: 3,
    analyticsHistoryDays: 7,
    contributionGraphDays: 30,
    insightsPreview: 1,
    defaultCategories: ['coding', 'projects', 'learning', 'productivity', 'career', 'health', 'other'],
  },
  pro: {
    maxHabits: Infinity,
    aiSummariesAllowed: Infinity,
    aiMessagesPreview: Infinity,
    analyticsHistoryDays: Infinity,
    contributionGraphDays: Infinity,
    insightsPreview: Infinity,
    defaultCategories: 'custom',
  },
};
