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
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Loader2, Lock } from 'lucide-react';
import { UpgradeModal } from '../components/common/UpgradeModal.jsx';
import { ContributionGraph } from '../components/dashboard/ContributionGraph.jsx';
import { useThemeStore } from '../store/themeStore.js';

export function Analytics() {
  const { user, logout } = useAuth();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [streakData, setStreakData] = useState([]);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  const isPro = user?.plan === 'pro';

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
            name: key.charAt(0).toUpperCase() + key.slice(1), // Capitalize category
            value: categoryCounts[key],
          }));
          setCategoryData(catData);

          // Process Total Completions Data for Bar Chart
          const completionsData = res.data.habits.map((h) => ({
            name: h.name.length > 12 ? h.name.substring(0, 12) + '...' : h.name,
            Completions: h.totalCompletions,
          }));
          setStreakData(completionsData); // We'll keep the same state name for simplicity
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
              {/* Left Side: 30-Day Trend (Takes up 2/3 width) */}
              <div className="lg:col-span-2 bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-2xl p-6 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <h2 className="text-xl font-bold text-brand-ink dark:text-slate-100 mb-6">
                  30-Day Completion Trend
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trendData}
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
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bar Chart: Total Completions */}
              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/60 dark:hover:bg-brand-green/10 rounded-2xl p-6 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <h2 className="text-xl font-bold text-brand-ink dark:text-slate-100 mb-6">
                  Total Completions per Habit
                </h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={streakData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: tickColor, fontSize: 11 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: tickColor, fontSize: 12 }}
                        dx={-10}
                        allowDecimals={false}
                      />
                      <Tooltip
                        cursor={{ fill: isDark ? '#0F2438' : '#f3f4f6' }}
                        contentStyle={tooltipStyle}
                      />
                      <Bar
                        dataKey="Completions"
                        fill={isDark ? '#98CE3F' : '#34AE52'}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={60}
                      />
                    </BarChart>
                  </ResponsiveContainer>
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
