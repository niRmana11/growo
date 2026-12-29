import agentHappy from '../../assets/brand/agent/agent-happy.svg';

export function TodayProgress({ habits }) {
  const today = new Date().toDateString();

  const total = habits.length;

  // Count how many habits have a lastCompletedAt date matching today
  const completed = habits.filter((habit) => {
    const lastCompleted = habit.lastCompletedAt
      ? new Date(habit.lastCompletedAt).toDateString()
      : null;
    return lastCompleted === today;
  }).length;

  const progressPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 mb-8 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-end mb-2">
        <div>
          <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50">Today's Progress</h3>
          <p className="text-sm text-brand-gray dark:text-slate-400">
            <span className="font-mono font-semibold tabular-nums text-brand-ink dark:text-slate-200">
              {completed}/{total}
            </span>{' '}
            habits completed
          </p>
        </div>
        <div className="text-3xl font-mono font-bold text-brand-forest dark:text-brand-lime tabular-nums">
          {progressPercentage}%
        </div>
      </div>

      {/* Animated Progress Bar */}
      <div className="w-full bg-gray-100 dark:bg-ink-800 rounded-full h-3.5 overflow-hidden mt-4">
        <div
          className="bg-gradient-to-r from-brand-green to-brand-lime h-3.5 rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>

      {progressPercentage === 100 && total > 0 && (
        <div className="text-sm text-brand-forest dark:text-brand-lime font-medium mt-4 flex items-center justify-center gap-2 bg-growo-50 dark:bg-ink-800 border border-growo-200 dark:border-ink-700 py-2.5 px-4 rounded-lg">
          <img src={agentHappy} alt="GrowO celebrating" className="w-9 h-9 object-contain" />
          <span>Incredible work! You crushed all your habits today!</span>
        </div>
      )}
    </div>
  );
}
