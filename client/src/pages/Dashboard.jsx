import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useHabits } from '../hooks/useHabits.js';
import * as habitService from '../services/habitService.js';
import { HabitList } from '../components/habits/HabitList.jsx';
import { HabitModal } from '../components/habits/HabitModal.jsx';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import growoMarkWhite from '../assets/brand/mark-white.svg';
import growoAgent from '../assets/brand/agent/agent-color.svg';
import flameIcon from '../assets/icons/fire.png';
import listIcon from '../assets/icons/list.png';
import checkIcon from '../assets/icons/check.png';
import bestIcon from '../assets/icons/best.png';
import { TodayProgress } from '../components/dashboard/TodayProgress.jsx';
import { ContributionGraph } from '../components/dashboard/ContributionGraph.jsx';
import { AIDrawer } from '../components/ai/AIDrawer.jsx';
import { ConfirmDeleteModal } from '../components/habits/ConfirmDeleteModal.jsx';
import { UpgradeModal } from '../components/common/UpgradeModal.jsx';
import { DEVELOPER_HABIT_TEMPLATES } from '../constants/habits.js';
import { toast } from '../store/toastStore.js';

export function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    habits,
    isLoading,
    error,
    fetchHabits,
    createNew,
    update,
    remove,
    logCompletion,
    getTotalStats,
    clearError,
  } = useHabits();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [habitToDelete, setHabitToDelete] = useState(null);
  const [editingHabit, setEditingHabit] = useState(null);
  const [stats, setStats] = useState({ totalHabits: 0, maxStreak: 0, totalCompletions: 0 });
  const [globalStats, setGlobalStats] = useState({ currentStreak: 0, maxStreak: 0, logDates: [] });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);

  // Load habits on mount
  useEffect(() => {
    fetchHabits();
  }, []);

  // Update local stats AND auto-refresh heatmap whenever ANY habit changes (Complete, Reset, Create, Delete)
  useEffect(() => {
    setStats(getTotalStats());

    // Auto-fetch fresh heatmap and streak data instantly
    habitService
      .getHabitStats()
      .then((res) => {
        if (res.success) {
          setGlobalStats({
            currentStreak: res.data.currentStreak || 0,
            maxStreak: res.data.maxStreak || 0,
            logDates: res.data.recentLogs || [],
          });
        }
      })
      .catch((err) => console.error('Failed to auto-refresh global stats:', err));
  }, [habits]);

  // Handle logout
  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Open create modal
  const openCreateModal = () => {
    // FREE user limit: Max 5 habits
    if (user?.plan !== 'pro' && habits.length >= 5) {
      setUpgradeModalOpen(true);
      return; // stop them from opening the create modal
    }
    setModalMode('create');
    setEditingHabit(null);
    setModalOpen(true);
  };

  // Developer keyboard shortcut: press 'N' on Dashboard to create a new habit
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (
        isTyping ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        modalOpen ||
        isDrawerOpen ||
        upgradeModalOpen ||
        habitToDelete
      ) {
        return;
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openCreateModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen, isDrawerOpen, upgradeModalOpen, habitToDelete, user?.plan, habits.length]);

  // Open edit modal
  const openEditModal = (habit) => {
    setModalMode('edit');
    setEditingHabit(habit);
    setModalOpen(true);
  };

  // Handle form submission
  const handleModalSubmit = async (formData) => {
    try {
      if (modalMode === 'create') {
        const created = await createNew(formData);
        if (created) toast.success(`Created "${created.name}"`);
      } else {
        const updated = await update(editingHabit._id, formData);
        if (updated) toast.success(`Updated "${updated.name}"`);
      }
      setModalOpen(false);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Could not save habit. Please try again.');
    }
  };

  // Add a single developer starter template from empty state
  const handleAddTemplate = async (template) => {
    if (user?.plan !== 'pro' && habits.length >= 5) {
      setUpgradeModalOpen(true);
      return;
    }
    const created = await createNew(template);
    if (created) {
      toast.success(`Added "${template.name}"`);
    }
  };

  // Load all 5 developer starter templates in one click
  const handleAddAllTemplates = async () => {
    let addedCount = 0;
    for (const template of DEVELOPER_HABIT_TEMPLATES) {
      if (user?.plan !== 'pro' && habits.length + addedCount >= 5) break;
      const created = await createNew(template);
      if (created) addedCount += 1;
    }
    if (addedCount > 0) {
      toast.success(`Loaded ${addedCount} developer starter habits!`);
    }
  };

  // Open the custom delete modal
  const handleDeleteClick = (habitId) => {
    const habit = habits.find((h) => h._id === habitId);
    setHabitToDelete(habit);
  };

  // Actually delete the habit when "Yes" is clicked
  const confirmDelete = async () => {
    if (habitToDelete) {
      const deletedName = habitToDelete.name;
      await remove(habitToDelete._id);
      setHabitToDelete(null); // close modal
      toast.info(`Deleted "${deletedName}"`);
    }
  };

  // Handle mark complete (supports optional reflection note & mood)
  const handleMarkComplete = async (habitId, logData) => {
    const updated = await logCompletion(habitId, logData);
    if (updated) {
      const noteSuffix = logData?.notes ? ' (reflection saved)' : '';
      toast.success(`Checked in "${updated.name}" - streak: ${updated.currentStreak}d!${noteSuffix}`);
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper dark:bg-ink-950 transition-colors">
      {/* Header */}
      <Navbar user={user} onLogout={handleLogout} />
      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome section with AI Actions */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-brand-ink dark:text-slate-50">
              Welcome back, {user?.name}!
            </h2>
            <p className="text-brand-gray dark:text-slate-400 mt-2">
              Track your daily habits and build consistency
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* GrowO Coach Button */}
            <Link
              to="/coach"
              className="flex items-center gap-2 px-4 py-2 text-brand-forest dark:text-brand-lime bg-growo-100 dark:bg-ink-900 font-medium hover:bg-growo-200 dark:hover:bg-ink-800 rounded-lg transition-colors border border-growo-200 dark:border-ink-700 shadow-sm"
            >
              <img src={growoAgent} alt="" className="w-7 h-7 object-contain" />
              GrowO Coach
            </Link>
            {/* AI Insights Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-brand-forest to-brand-green text-white font-medium rounded-lg shadow hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <img src={growoMarkWhite} alt="" className="w-4 h-4" />
              AI Insights
            </button>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg flex items-center justify-between">
            <p className="text-red-700 dark:text-red-300">{error}</p>
            <button
              onClick={clearError}
              className="text-red-600 dark:text-red-400 hover:text-red-700 font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TWO-COLUMN LAYOUT CONTAINER */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* LEFT COLUMN: Actions (Takes up 2/3 of space on desktop) */}
          <div className="w-full lg:w-2/3 flex flex-col order-1">
            <TodayProgress habits={habits} />

            {/* Create habit button */}
            <div className="mb-6 flex gap-3 mt-2">
              <button
                onClick={openCreateModal}
                className="flex items-center gap-2 px-4 py-2 bg-brand-green hover:bg-brand-forest text-white font-medium rounded-lg transition-colors shadow-sm"
              >
                <Plus size={20} />
                <span>New Habit</span>
                <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 text-[11px] font-mono font-semibold bg-white/20 rounded text-white/95">
                  N
                </kbd>
              </button>
            </div>

            {/* Loading state */}
            {isLoading && habits.length === 0 && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-green"></div>
                <p className="text-brand-gray dark:text-slate-400 mt-4">Loading your habits...</p>
              </div>
            )}

            {/* Habits list */}
            {!isLoading || habits.length > 0 ? (
              <HabitList
                habits={habits}
                isLoading={isLoading}
                onMarkComplete={handleMarkComplete}
                onEdit={openEditModal}
                onDelete={handleDeleteClick}
                onAddTemplate={handleAddTemplate}
                onAddAllTemplates={handleAddAllTemplates}
              />
            ) : null}
          </div>

          {/* RIGHT COLUMN: Analytics (Takes up 1/3 of space on desktop) */}
          <div className="w-full lg:w-1/3 flex flex-col order-2 gap-6">
            {/* Contribution Graph at the bottom of the sidebar */}
            <ContributionGraph
              logDates={globalStats.logDates}
              totalHabits={stats.totalHabits}
              userCreatedAt={user?.createdAt}
            />

            {/* Stats cards (Stacked vertically) */}
            <div className="flex flex-col gap-4">
              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-brand-gray dark:text-slate-400 text-sm">Total Habits</p>
                    <p className="text-3xl font-mono font-bold text-brand-ink dark:text-slate-50 tabular-nums mt-2">
                      {stats.totalHabits}
                    </p>
                  </div>
                  <div>
                    <img src={listIcon} alt="Total Habits" className="w-12 h-12" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-brand-gray dark:text-slate-400 text-sm">Best Streak</p>
                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-3xl font-mono font-bold text-brand-ink dark:text-slate-50 tabular-nums">
                        {globalStats.maxStreak}
                      </p>
                      <img src={flameIcon} alt="" className="w-6 h-6" />
                    </div>
                  </div>
                  <div>
                    <img src={bestIcon} alt="Best Streak" className="w-12 h-12" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-ink-900 hover:bg-growo-50/70 dark:hover:bg-brand-green/10 border border-gray-200 dark:border-ink-700 hover:border-growo-300 dark:hover:border-brand-green/50 rounded-xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-brand-gray dark:text-slate-400 text-sm">Completions</p>
                    <p className="text-3xl font-mono font-bold text-brand-ink dark:text-slate-50 tabular-nums mt-2">
                      {stats.totalCompletions}
                    </p>
                  </div>
                  <div>
                    <img src={checkIcon} alt="Completions" className="w-12 h-12" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Modal */}
      <HabitModal
        isOpen={modalOpen}
        mode={modalMode}
        habitData={editingHabit}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        isLoading={isLoading}
      />

      {/* NEW Custom Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!habitToDelete}
        onClose={() => setHabitToDelete(null)}
        onConfirm={confirmDelete}
        itemName={habitToDelete?.name}
      />

      {/* FREEMIUM: upgrade modal */}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        featureName="Tracking more than 5 habits"
      />

      {/* The AI Drawer */}
      <AIDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
}
