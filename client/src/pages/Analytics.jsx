import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { useNavigate } from 'react-router-dom';
import { getHabitStats } from '../services/habitService.js';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Loader2, Lock } from 'lucide-react';
import { UpgradeModal } from '../components/common/UpgradeModal.jsx';
import { ContributionGraph } from '../components/dashboard/ContributionGraph.jsx';
import { useThemeStore } from '../store/themeStore.js';
import { getCategoryMeta } from '../constants/habits.js';
import { getHabitIcon } from '../utils/habitIcons.js';

export function Analytics() {
  const { user, logout } = useAuth();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [trendRange, setTrendRange] = useState(30);
  const [categoryData, setCategoryData] = useState([]);
  const [streakData, setStreakData] = useState([]);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const isPro = user?.plan === 'pro';
  const visibleTrendData = trendRange === 7 ? trendData.slice(-7) : trendData;

  // Custom colors for our Pie Chart to match the GrowO theme
  const COLORS = ['#34AE52', '#98CE3F', '#3b82f6', '#f59e0b', '#8b5cf6', '#06b6d4', '#707782'];

  const gridColor = isDark ? '#1A3248' : '#f3f4f6';
  const tickColor = isDark ? '#94a3b8' : '#707782';
  const tooltipStyle = {
    borderRadius: '12px',
    border: isDark ? '1px solid #1A3248' : '1px solid #e5e7eb',
    backgroundColor: isDark ? '#091928' : '#ffffff',
    color: isDark ? '#f3f6f9' : '#02101D',
    boxShadow: '0 4px 12px rgb(0 0 0 / 0.15)',
  };
  const tooltipLabelStyle = {
    color: isDark ? '#94a3b8' : '#707782',
    fontWeight: 600,
    marginBottom: '4px',
  };
  const tooltipItemStyle = {
    color: isDark ? '#f3f6f9' : '#02101D',
    fontWeight: 500,
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const res = await getHabitStats();

        if (res.success) {
          setStats(res.data);

          // Process the 30-day recentLogs array into a chart-friendly format
          const logs = res.data.recentLogs || [];
          const counts = {};

          // Initialize the last 30 days with 0 so the chart timeline is complete
          for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            counts[dateStr] = 0;
          }

          // Count the actual completions per day
          logs.forEach((dateString) => {
            const d = new Date(dateString);
            const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            if (counts[dateStr] !== undefined) {
              counts[dateStr] += 1;
            }
          });

          // Convert to Recharts array format: [{ date: 'Aug 1', completions: 2 }, ...]
          const formattedData = Object.keys(counts).map((key) => ({
            date: key,
            completions: counts[key],
          }));

          setTrendData(formattedData);

          // Process Category Data for Pie Chart
          const categoryCounts = {};
          res.data.habits.forEach((h) => {
            if (!categoryCounts[h.category]) categoryCounts[h.category] = 0;
            categoryCounts[h.category] += h.totalCompletions;
          });
          const catData = Object.keys(categoryCounts).map((key) => ({
            name: getCategoryMeta(key).label,
            value: categoryCounts[key],
          }));
          setCategoryData(catData);

          // Process Total Completions Data sorted highest-first for horizontal ranked bars
          const completionsData = [...res.data.habits]
            .sort((a, b) => b.totalCompletions - a.totalCompletions)
            .map((h) => ({
              id: h._id,
              name: h.name,
              icon: h.icon,
              category: getCategoryMeta(h.category).label,
              completions: h.totalCompletions,
            }));
          setStreakData(completionsData);
        }
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  return (
    <div className="min-h-screen bg-brand-paper dark:bg-ink-950 flex flex-col transition-colors">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-brand-ink dark:text-slate-50 mb-2">Analytics</h1>
          <p className="text-brand-gray dark:text-slate-400">
            Deep dive into your habit trends and consistency.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 text-brand-green animate-spin" />
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* TOP ROW GRID (Free Tier) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Side: Completion Trend with 7d / 30d Zoom Toggle */}
              <div className="lg:col-span-2 bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-2xl p-6 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <h2 className="text-xl font-bold text-brand-ink dark:text-slate-100">
                    {trendRange}-Day Completion Trend
                  </h2>
                  <div className="inline-flex rounded-lg bg-gray-100 dark:bg-ink-800 p-1 border border-gray-200 dark:border-ink-700 font-mono text-xs">
                    {[7, 30].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setTrendRange(days)}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${trendRange === days
                          ? 'bg-brand-green text-white shadow-sm'
                          : 'text-brand-gray dark:text-slate-400 hover:text-brand-ink dark:hover:text-slate-100'
                          }`}
                      >
                        {days}d
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={visibleTrendData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorCompletions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34AE52" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#34AE52" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: tickColor, fontSize: 12 }}
                        dy={10}
                        minTickGap={20}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: tickColor, fontSize: 12 }}
                        dx={-10}
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelStyle={tooltipLabelStyle}
                        itemStyle={tooltipItemStyle}
                        cursor={{ stroke: '#34AE52', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="completions"
                        name="Habits Completed"
                        stroke={isDark ? '#98CE3F' : '#34AE52'}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorCompletions)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right Side: Heatmap (Takes up 1/3 width) */}
              <div className="lg:col-span-1 h-full">
                <ContributionGraph
                  logDates={stats.recentLogs}
                  totalHabits={stats.totalHabits}
                  userCreatedAt={user?.createdAt}
                  className="h-full flex flex-col justify-center"
                />
              </div>
            </div>

            {/* Advanced Charts Grid (PRO Only) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative mt-6">
              {/* THE FREEMIUM BLUR OVERLAY */}
              {!isPro && (
                <div
                  className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/50 dark:bg-ink-950/60 backdrop-blur-[6px] rounded-2xl border border-gray-200 dark:border-ink-700 shadow-sm cursor-pointer hover:bg-white/40 dark:hover:bg-ink-950/50 transition-colors"
                  onClick={() => setIsUpgradeOpen(true)}
                >
                  <div className="bg-white dark:bg-ink-900 p-8 rounded-2xl shadow-2xl flex flex-col items-center max-w-sm text-center border border-growo-200 dark:border-ink-700 transform transition-transform hover:scale-105">
                    <div className="bg-growo-50 dark:bg-ink-800 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-inner">
                      <Lock className="w-8 h-8 text-brand-forest dark:text-brand-lime" />
                    </div>
                    <h3 className="text-2xl font-bold text-brand-ink dark:text-slate-50 mb-2">
                      Advanced Analytics
                    </h3>
                    <p className="text-brand-gray dark:text-slate-400 mb-6 leading-relaxed text-sm">
                      Unlock deep insights into your habit categories and streak comparisons to
                      optimize your growth.
                    </p>
                    <button className="w-full bg-gradient-to-r from-brand-forest to-brand-green hover:opacity-95 text-white font-bold py-3.5 rounded-xl shadow-md transition-all">
                      Upgrade to Pro
                    </button>
                  </div>
                </div>
              )}

              {/* Pie Chart: Categories */}
              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-2xl p-6 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <h2 className="text-xl font-bold text-brand-ink dark:text-slate-100 mb-6">
                  Completions by Category
                </h2>
                <div className="h-72 w-full">
                  {categoryData.every((c) => c.value === 0) ? (
                    <div className="h-full flex items-center justify-center text-sm text-brand-gray dark:text-slate-400 font-mono">
                      Complete a habit to see category breakdown.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={tooltipStyle}
                          labelStyle={tooltipLabelStyle}
                          itemStyle={tooltipItemStyle}
                        />
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          iconType="circle"
                          wrapperStyle={{ color: tickColor, fontSize: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Horizontal Ranked Bar Chart: Total Completions per Habit */}
              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-2xl p-6 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <h2 className="text-xl font-bold text-brand-ink dark:text-slate-100">
                    Total Completions per Habit
                  </h2>
                  {streakData.length > 0 && (
                    <span className="font-mono text-xs text-brand-gray dark:text-slate-400">
                      Ranked
                    </span>
                  )}
                </div>

                <div className="flex-1 max-h-80 overflow-y-auto pr-1">
                  {streakData.length === 0 ? (
                    <div className="h-64 flex items-center justify-center text-sm text-brand-gray dark:text-slate-400 font-mono">
                      Add habits to compare lifetime completions.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(() => {
                        const maxCompletions = Math.max(
                          ...streakData.map((item) => item.completions),
                          1
                        );
                        return streakData.map((item) => {
                          const widthPct =
                            item.completions === 0
                              ? 0
                              : Math.max(6, Math.round((item.completions / maxCompletions) * 100));
                          const habitIcon = getHabitIcon(item.icon);

                          return (
                            <div key={item.id || item.name} className="group">
                              {/* Full untruncated habit name + count */}
                              <div className="flex items-center justify-between gap-3 mb-1.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <img
                                    src={habitIcon?.src}
                                    alt={habitIcon?.label}
                                    className="w-5 h-5 object-contain shrink-0"
                                  />
                                  <span className="text-sm font-medium text-brand-ink dark:text-slate-100 break-words leading-snug">
                                    {item.name}
                                  </span>
                                </div>
                                <span className="font-mono text-xs font-bold text-brand-forest dark:text-brand-lime tabular-nums shrink-0">
                                  {item.completions}
                                </span>
                              </div>

                              {/* Bar track (no background change on hover; bar itself pops smoothly) */}
                              <div className="w-full h-6 rounded-full bg-gray-100 dark:bg-ink-800 overflow-visible flex items-center">
                                <div
                                  className="h-6 rounded-full bg-gradient-to-r from-brand-green to-brand-lime transition-all duration-200 ease-out origin-left group-hover:scale-y-125 group-hover:shadow-[0_0_12px_rgba(52,174,82,0.45)]"
                                  style={{ width: `${widthPct}%` }}
                                  title={`${item.name}: ${item.completions} total completions`}
                                />
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* FREEMIUM Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName="Advanced Analytics & Charts"
      />
    </div>
  );
}
