export function ContributionGraph({
  logDates = [],
  totalHabits = 0,
  userCreatedAt,
  className = '',
}) {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Normalize the user creation date so we don't penalize them for days before they joined
  const joinedDate = userCreatedAt ? new Date(userCreatedAt) : new Date();
  joinedDate.setHours(0, 0, 0, 0);

  const dateCounts = {};
  logDates.forEach((dateStr) => {
    const d = new Date(dateStr);
    const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];
    dateCounts[localDate] = (dateCounts[localDate] || 0) + 1;
  });

  const getIntensityColor = (count, date) => {
    // 1. If this date was BEFORE the user created their account, make it subtle neutral
    if (date < joinedDate) return 'bg-slate-100 dark:bg-ink-800/50';

    // 2. If they missed the day entirely
    if (count === 0) return 'bg-red-500/80 dark:bg-red-900/70';

    // 3. Prevent division by zero if they haven't created any habits yet
    if (totalHabits === 0) return 'bg-growo-100 dark:bg-emerald-950';

    const percentage = count / totalHabits;

    if (percentage >= 1) return 'bg-brand-forest dark:bg-brand-lime'; // 100% (Perfect Day!)
    if (percentage >= 0.8) return 'bg-brand-green dark:bg-growo-500'; // 80% - 99%
    if (percentage >= 0.6) return 'bg-growo-400 dark:bg-growo-600'; // 60% - 79%
    if (percentage >= 0.4) return 'bg-growo-300 dark:bg-growo-800'; // 40% - 59%
    if (percentage >= 0.2) return 'bg-growo-200 dark:bg-growo-900'; // 20% - 39%

    return 'bg-growo-100 dark:bg-emerald-950'; // Less than 20%
  };

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateString = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .split('T')[0];

    const count = dateCounts[dateString] || 0;

    days.push({
      date: d,
      count,
      colorClass: getIntensityColor(count, d),
    });
  }

  return (
    <div
      className={`bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${className}`}
    >
      {/* 1. Title at the top */}
      <h3 className="text-xl font-bold text-brand-ink dark:text-slate-100 mb-4">
        30-Day Activity Heatmap
      </h3>

      {/* 2. Squares perfectly centered in the remaining space */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {days.map((day, idx) => (
            <div
              key={idx}
              title={`${day.date.toDateString()}: ${day.date < joinedDate ? 'Before Joined' : day.count + ' habits completed'}`}
              className={`w-6 h-6 md:w-8 md:h-8 rounded-[4px] transition-colors cursor-default hover:opacity-80 ${day.colorClass}`}
            />
          ))}
        </div>
      </div>

      {/* 3. Legend at the bottom */}
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium items-center text-brand-gray dark:text-slate-400">
        <span>Empty</span>
        <div className="w-3.5 h-3.5 bg-slate-200 dark:bg-ink-800 rounded-[3px]"></div>

        <span className="ml-1.5">Missed</span>
        <div className="w-3.5 h-3.5 bg-red-500/80 dark:bg-red-900/70 rounded-[3px]"></div>

        <span className="ml-1.5">Some</span>
        <div className="flex gap-1">
          <div className="w-3.5 h-3.5 bg-growo-200 dark:bg-growo-900 rounded-[3px]"></div>
          <div className="w-3.5 h-3.5 bg-growo-300 dark:bg-growo-800 rounded-[3px]"></div>
          <div className="w-3.5 h-3.5 bg-growo-400 dark:bg-growo-600 rounded-[3px]"></div>
        </div>

        <span className="ml-1.5">100%</span>
        <div className="w-3.5 h-3.5 bg-brand-forest dark:bg-brand-lime rounded-[3px]"></div>
      </div>
    </div>
  );
}
