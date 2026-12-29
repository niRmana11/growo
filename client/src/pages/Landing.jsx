import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useThemeStore } from '../store/themeStore';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Footer } from '../components/layout/Footer';
import { Target, ArrowRight, Terminal, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import growoLogoLight from '../assets/brand/logo-light.svg';
import growoLogoDark from '../assets/brand/logo-dark.svg';
import growoMark from '../assets/brand/mark-gradient.svg';
import growoAgent from '../assets/brand/agent/agent-color.svg';
import agentTalking from '../assets/brand/agent/agent-talking.svg';

// Deterministic 5-week preview matrix (0 = empty, 1..4 = GrowO green intensity)
const PREVIEW_HEATMAP = [
  [1, 3, 4, 2, 4, 3, 1],
  [2, 4, 4, 0, 3, 4, 2],
  [3, 4, 3, 2, 4, 4, 3],
  [2, 3, 4, 1, 3, 4, 4],
  [4, 4, 3, 4, 4, 2, 0],
];

const HEATMAP_LEVELS = [
  'bg-gray-200/80 dark:bg-ink-800',
  'bg-growo-200 dark:bg-growo-900',
  'bg-growo-300 dark:bg-growo-800',
  'bg-brand-green dark:bg-growo-600',
  'bg-brand-forest dark:bg-brand-lime',
];

const SAMPLE_HABITS = [
  { name: 'LeetCode / DSA practice', category: 'coding', streak: '14d', done: true },
  { name: 'Ship side project', category: 'coding', streak: '9d', done: true },
  { name: 'Read AI / tech papers', category: 'learning', streak: '6d', done: true },
  { name: 'Deep work focus block', category: 'productivity', streak: '4d', done: false },
];

export function Landing() {
  const { isAuthenticated } = useAuth();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  return (
    <div className="min-h-screen bg-brand-paper dark:bg-ink-950 font-sans selection:bg-growo-200 dark:selection:bg-brand-forest relative overflow-hidden transition-colors flex flex-col">
      {/* Subtle developer grid & ambient glows behind hero */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[820px] pointer-events-none z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-dev-grid opacity-60 dark:opacity-35" />
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-growo-300/25 dark:bg-brand-green/15 blur-[120px]" />
        <div className="absolute top-24 -right-24 w-[380px] h-[380px] rounded-full bg-brand-green/20 dark:bg-brand-lime/10 blur-[130px]" />
      </div>

      {/* Navbar */}
      <nav className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center relative z-10">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="block shrink-0">
          <img
            src={isDark ? growoLogoDark : growoLogoLight}
            alt="GrowO - Grow every day. Go every day."
            className="w-40 sm:w-44 h-auto"
          />
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <ThemeToggle />
          <Link
            to="/pricing"
            className="text-sm sm:text-base text-gray-600 dark:text-slate-300 hover:text-brand-forest dark:hover:text-brand-lime font-medium transition-colors"
          >
            Pricing
          </Link>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="bg-brand-green hover:bg-brand-forest text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-sm sm:text-base font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-block text-gray-600 dark:text-slate-300 hover:text-brand-forest dark:hover:text-brand-lime font-medium transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-brand-green hover:bg-brand-forest text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-sm sm:text-base font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-20 text-center relative z-10">
        {/* Developer Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-growo-100/90 dark:bg-ink-900 border border-growo-200 dark:border-ink-700 text-brand-forest dark:text-brand-lime font-mono font-medium text-xs sm:text-sm mb-6">
          <img src={growoMark} alt="" className="w-4 h-4" />
          <span>Built for developers &amp; daily builders</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-brand-ink dark:text-slate-50 tracking-tight mb-6 leading-[1.1] max-w-4xl mx-auto">
          Build daily coding habits that <span className="text-gradient">actually stick.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-xl text-brand-gray dark:text-slate-300 mb-9 leading-relaxed">
          A GitHub-style consistency heatmap, streak analytics, and a personal AI growth coach that
          reads your real habit data - so you keep shipping every day.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="w-full sm:w-auto bg-brand-green hover:bg-brand-forest text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              Enter Dashboard
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto bg-brand-green hover:bg-brand-forest text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
                Start Growing for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 hover:border-brand-green dark:hover:border-brand-lime text-brand-ink dark:text-slate-200 hover:text-brand-forest dark:hover:text-brand-lime px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center justify-center"
              >
                Log In
              </Link>
            </>
          )}
        </div>

        {/* Quick trust bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-brand-gray dark:text-slate-400">
          <span>Free forever tier</span>
          <span className="hidden sm:inline text-gray-300 dark:text-ink-600">|</span>
          <span>No credit card required</span>
          <span className="hidden sm:inline text-gray-300 dark:text-ink-600">|</span>
          <span>Light &amp; Dark mode native</span>
        </div>

        {/* Live-Styled Dashboard Product Preview */}
        <div className="mt-14 max-w-5xl mx-auto text-left">
          <div className="rounded-2xl bg-white/95 dark:bg-ink-900/95 border border-gray-200 dark:border-ink-700 shadow-2xl overflow-hidden backdrop-blur-md">
            {/* Browser window top bar */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-ink-800/80 border-b border-gray-200 dark:border-ink-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400/80" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-brand-green/90" />
                <span className="ml-3 px-3 py-0.5 rounded-md bg-white dark:bg-ink-900 border border-gray-200 dark:border-ink-700 font-mono text-xs text-brand-gray dark:text-slate-400">
                  growo.app/dashboard
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs font-semibold text-brand-forest dark:text-brand-lime">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>14d active streak</span>
              </div>
            </div>

            {/* Preview body */}
            <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Progress + Habit Check-ins */}
              <div className="lg:col-span-7 space-y-4">
                <div className="p-4 rounded-xl bg-brand-paper dark:bg-ink-950/70 border border-gray-200 dark:border-ink-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-brand-ink dark:text-slate-100">
                      Today&apos;s Progress
                    </span>
                    <span className="font-mono text-sm font-bold text-brand-forest dark:text-brand-lime tabular-nums">
                      75% · 3/4 done
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-gray-200 dark:bg-ink-800 overflow-hidden">
                    <div className="h-2.5 w-3/4 rounded-full bg-gradient-to-r from-brand-green to-brand-lime" />
                  </div>
                </div>

                <div className="space-y-2.5">
                  {SAMPLE_HABITS.map((habit) => (
                    <div
                      key={habit.name}
                      className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-brand-paper dark:bg-ink-950/60 border border-gray-200 dark:border-ink-700"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 ${
                            habit.done
                              ? 'text-brand-green dark:text-brand-lime'
                              : 'text-gray-300 dark:text-ink-600'
                          }`}
                        />
                        <span
                          className={`text-sm font-medium truncate ${
                            habit.done
                              ? 'text-brand-ink dark:text-slate-100'
                              : 'text-brand-gray dark:text-slate-400'
                          }`}
                        >
                          {habit.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-mono bg-growo-100 dark:bg-ink-800 text-brand-forest dark:text-brand-lime">
                          {habit.category}
                        </span>
                        <span className="font-mono text-xs font-bold text-amber-500 tabular-nums">
                          {habit.streak}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Mini Heatmap + AI Coach Sample */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-brand-paper dark:bg-ink-950/70 border border-gray-200 dark:border-ink-700">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-gray dark:text-slate-400 font-mono">
                      30-Day Heatmap
                    </span>
                    <span className="font-mono text-xs text-brand-forest dark:text-brand-lime font-semibold">
                      27/30d active
                    </span>
                  </div>
                  <div className="flex justify-center gap-1.5">
                    {PREVIEW_HEATMAP.map((week, wIdx) => (
                      <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                        {week.map((lvl, dIdx) => (
                          <div
                            key={`${wIdx}-${dIdx}`}
                            className={`w-4 h-4 sm:w-5 sm:h-5 rounded-[3px] ${HEATMAP_LEVELS[lvl]}`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-growo-50/80 dark:bg-ink-950/80 border border-growo-200 dark:border-brand-green/40 flex items-start gap-3">
                  <img
                    src={agentTalking}
                    alt="GrowO AI Coach"
                    className="w-11 h-11 object-contain shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-xs font-bold text-brand-forest dark:text-brand-lime">
                        GrowO Agent Coach
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-ink-800 text-brand-gray dark:text-slate-400">
                        AI
                      </span>
                    </div>
                    <p className="text-xs text-brand-ink dark:text-slate-200 leading-relaxed">
                      &ldquo;14-day streak on LeetCode! Your only dip is Thursdays - block 15 mins
                      before standup tomorrow to protect your streak.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bento Features Section */}
      <section className="bg-white dark:bg-ink-900/60 py-24 relative z-10 border-t border-gray-100 dark:border-ink-700 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-brand-ink dark:text-slate-50 mb-4">
              Everything developers need to stay consistent
            </h2>
            <p className="text-brand-gray dark:text-slate-400 max-w-2xl mx-auto">
              No cluttered wellness fluff. Just fast daily check-ins, clear GitHub-style feedback,
              and an AI coach grounded in your real numbers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-7 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-5 border border-growo-100 dark:border-ink-700">
                <Target className="w-7 h-7 text-brand-green dark:text-brand-lime" />
              </div>
              <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50 mb-2">
                GitHub-Style Heatmap
              </h3>
              <p className="text-sm text-brand-gray dark:text-slate-400 leading-relaxed">
                Track daily check-ins across a familiar 7-row weekday matrix that rewards
                consistency without noisy clutter.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-7 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-5 border border-growo-100 dark:border-ink-700">
                <img src={growoMark} alt="AI Pattern Insights" className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50 mb-2">
                AI Pattern Insights
              </h3>
              <p className="text-sm text-brand-gray dark:text-slate-400 leading-relaxed">
                Weekly summaries and pattern detection reveal which habits boost your momentum and
                where streaks slip.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-7 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-5 border border-growo-100 dark:border-ink-700">
                <img src={growoAgent} alt="GrowO AI Coach" className="w-11 h-11 object-contain" />
              </div>
              <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50 mb-2">
                GrowO Agent Coach
              </h3>
              <p className="text-sm text-brand-gray dark:text-slate-400 leading-relaxed">
                Chat with a mentor that knows your actual completion rates and helps you reset fast
                when life gets busy.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-7 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm mb-5 border border-growo-100 dark:border-ink-700">
                <Terminal className="w-7 h-7 text-brand-green dark:text-brand-lime" />
              </div>
              <h3 className="text-lg font-bold text-brand-ink dark:text-slate-50 mb-2">
                Keyboard &amp; Dark Native
              </h3>
              <p className="text-sm text-brand-gray dark:text-slate-400 leading-relaxed">
                Built for late-night coding sessions with Ink dark mode, 1-click dev starter
                templates, and{' '}
                <kbd className="px-1.5 py-0.5 font-mono text-[11px] rounded bg-white dark:bg-ink-800 border border-gray-200 dark:border-ink-600 text-brand-ink dark:text-slate-200">
                  N
                </kbd>{' '}
                quick-add.
              </p>
            </div>
          </div>

          {/* Bottom CTA Card */}
          <div className="mt-16 rounded-3xl bg-gradient-to-r from-brand-forest to-brand-green p-8 sm:p-12 text-center text-white shadow-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-mono font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Start in under 30 seconds
            </div>
            <h3 className="text-2xl sm:text-4xl font-extrabold mb-3">
              Ready to build your greenest month yet?
            </h3>
            <p className="text-growo-100 max-w-xl mx-auto mb-8">
              Load 5 developer starter habits in one click, check in daily, and let GrowO Coach keep
              your momentum alive.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-brand-forest hover:bg-growo-50 font-bold shadow-md transition-all hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/pricing"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold border border-white/25 transition-colors inline-flex items-center justify-center"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
