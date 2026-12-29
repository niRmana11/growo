import { useState } from 'react';

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

const toLocalDateKey = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
};

export function ContributionGraph({
  logDates = [],
  totalHabits = 0,
  userCreatedAt,
  className = '',
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = toLocalDateKey(today);

  const joinedDate = userCreatedAt ? new Date(userCreatedAt) : new Date();
  joinedDate.setHours(0, 0, 0, 0);

  // Aggregate completions per local calendar day
  const dateCounts = {};
  logDates.forEach((dateStr) => {
    const key = toLocalDateKey(dateStr);
    dateCounts[key] = (dateCounts[key] || 0) + 1;
  });

  // Build 30-day window aligned to real Sun–Sat GitHub-style week columns
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 29);

  // Pad backward to the Sunday of startDate's week and forward to Saturday of today's week
  const gridStart = new Date(startDate);
  gridStart.setDate(startDate.getDate() - startDate.getDay());

  const gridEnd = new Date(today);
  gridEnd.setDate(today.getDate() + (6 - today.getDay()));

  const getIntensityClass = (count, date) => {
    if (date < joinedDate || count === 0) {
      return 'bg-gray-200/80 dark:bg-ink-800';
    }
    if (totalHabits === 0) return 'bg-growo-200 dark:bg-growo-900';

    const percentage = count / totalHabits;
    if (percentage >= 1) return 'bg-brand-forest dark:bg-brand-lime';
    if (percentage >= 0.7) return 'bg-brand-green dark:bg-growo-600';
    if (percentage >= 0.4) return 'bg-growo-300 dark:bg-growo-800';
    return 'bg-growo-200 dark:bg-growo-900';
  };

  const weeks = [];
  let activeDays = 0;
  let totalCheckIns = 0;
  const cursor = new Date(gridStart);

  while (cursor <= gridEnd) {
    const week = [];
    for (let dow = 0; dow < 7; dow++) {
      const cellDate = new Date(cursor);
      const inRange = cellDate >= startDate && cellDate <= today;

      if (!inRange) {
        week.push({ placeholder: true, key: `pad-${toLocalDateKey(cellDate)}` });
      } else {
        const key = toLocalDateKey(cellDate);
        const count = dateCounts[key] || 0;
        const beforeJoined = cellDate < joinedDate;
        const pct = totalHabits > 0 ? Math.min(100, Math.round((count / totalHabits) * 100)) : 0;

        if (count > 0) {
          activeDays += 1;
          totalCheckIns += count;
        }

        week.push({
          placeholder: false,
          key,
          date: cellDate,
          label: cellDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          count,
          pct,
          beforeJoined,
          isToday: key === todayKey,
          colorClass: getIntensityClass(count, cellDate),
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return (
    <div
      className={`bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-lg font-bold text-brand-ink dark:text-slate-100">
          30-Day Activity
        </h3>
        <span className="font-mono text-xs text-brand-gray dark:text-slate-400 tabular-nums">
          {activeDays}/30d active
        </span>
      </div>

      {/* GitHub-style 7-row weekday matrix */}
      <div className="flex-1 flex items-center justify-center py-2">
        <div className="flex gap-2 items-start">
          {/* Weekday labels (Mon, Wed, Fri) */}
          <div className="grid grid-rows-7 gap-1.5 pr-1 text-[10px] font-mono text-brand-gray dark:text-slate-500 leading-none">
            {WEEKDAY_LABELS.map((day, idx) => (
              <div key={idx} className="h-5 sm:h-6 flex items-center">
                {day}
              </div>
            ))}
          </div>

          {/* Week columns */}
          <div className="flex gap-1.5">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {week.map((day) =>
                  day.placeholder ? (
                    <div key={day.key} className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : (
                    <button
                      key={day.key}
                      type="button"
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      onFocus={() => setHoveredDay(day)}
                      onBlur={() => setHoveredDay(null)}
                      aria-label={`${day.label}: ${day.beforeJoined ? 'Before joined' : `${day.count} habits completed`}`}
                      className={`w-5 h-5 sm:w-6 sm:h-6 rounded-[4px] transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-green ${day.colorClass} ${
                        day.isToday
                          ? 'ring-2 ring-brand-green/70 dark:ring-brand-lime/80 ring-offset-1 ring-offset-white dark:ring-offset-ink-900'
                          : ''
                      }`}
                    />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live monospace readout strip (never clips like floating tooltips) */}
      <div className="mt-3 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-ink-800/80 border border-gray-100 dark:border-ink-700 font-mono text-xs text-brand-gray dark:text-slate-300 tabular-nums flex items-center justify-between">
        {hoveredDay ? (
          <>
            <span className="font-semibold text-brand-ink dark:text-slate-100">
              {hoveredDay.label}
              {hoveredDay.isToday ? ' (Today)' : ''}
            </span>
            <span>
              {hoveredDay.beforeJoined
                ? 'Before joined'
                : hoveredDay.count === 0
                  ? 'No check-ins'
                  : `${hoveredDay.count}/${totalHabits || hoveredDay.count} done (${hoveredDay.pct}%)`}
            </span>
          </>
        ) : (
          <>
            <span>Last 30 days</span>
            <span className="text-brand-forest dark:text-brand-lime font-semibold">
              {totalCheckIns} check-in{totalCheckIns !== 1 ? 's' : ''}
            </span>
          </>
        )}
      </div>

      {/* Legend (matches exact cell intensity classes 1:1) */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] font-mono text-brand-gray dark:text-slate-400">
        <span>Less</span>
        <div className="w-3 h-3 bg-gray-200/80 dark:bg-ink-800 rounded-[3px]" />
        <div className="w-3 h-3 bg-growo-200 dark:bg-growo-900 rounded-[3px]" />
        <div className="w-3 h-3 bg-growo-300 dark:bg-growo-800 rounded-[3px]" />
        <div className="w-3 h-3 bg-brand-green dark:bg-growo-600 rounded-[3px]" />
        <div className="w-3 h-3 bg-brand-forest dark:bg-brand-lime rounded-[3px]" />
        <span>More</span>
      </div>
    </div>
  );
}
