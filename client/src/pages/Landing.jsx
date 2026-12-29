import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useThemeStore } from '../store/themeStore';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Target, ArrowRight } from 'lucide-react';
import growoLogoLight from '../assets/brand/logo-light.svg';
import growoLogoDark from '../assets/brand/logo-dark.svg';
import growoMark from '../assets/brand/mark-gradient.svg';
import growoAgent from '../assets/brand/agent/agent-color.svg';

export function Landing() {
  const { isAuthenticated } = useAuth();
  const isDark = useThemeStore((state) => state.resolvedTheme === 'dark');

  return (
    <div className="min-h-screen bg-gradient-to-b from-growo-50 to-white dark:from-ink-950 dark:to-ink-950 font-sans selection:bg-growo-200 dark:selection:bg-brand-forest relative overflow-hidden transition-colors">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center relative z-10">
        {/* Left side */}
        <div className="flex items-center gap-8">
          {/* Logo (full lockup with tagline, >= 160px wide per brand guidelines) */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="block">
            <img
              src={isDark ? growoLogoDark : growoLogoLight}
              alt="GrowO - Grow every day. Go every day."
              className="w-44 h-auto"
            />
          </Link>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          <Link
            to="/pricing"
            className="text-gray-600 dark:text-slate-300 hover:text-brand-forest dark:hover:text-brand-lime font-medium transition-colors"
          >
            Pricing
          </Link>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="bg-brand-green hover:bg-brand-forest text-white px-5 py-2.5 rounded-full font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-600 dark:text-slate-300 hover:text-brand-forest dark:hover:text-brand-lime font-medium transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-brand-green hover:bg-brand-forest text-white px-5 py-2.5 rounded-full font-semibold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center relative z-10">
        {/* AI Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-growo-100 dark:bg-ink-900 border border-growo-200 dark:border-ink-700 text-brand-forest dark:text-brand-lime font-medium text-sm mb-8 animate-fade-in-up">
          <img src={growoMark} alt="" className="w-4 h-4" />
          <span>Now with AI Growth Coaching</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold text-brand-ink dark:text-slate-50 tracking-tight mb-8 leading-tight">
          Build habits that <br />
          <span className="text-gradient">actually stick.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-xl text-brand-gray dark:text-slate-300 mb-10 leading-relaxed">
          GrowO combines powerful daily tracking with personalized AI coaching to help you become
          the best version of yourself, every single day.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="w-full sm:w-auto bg-brand-green hover:bg-brand-forest text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              Enter Dashboard
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto bg-brand-green hover:bg-brand-forest text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                Start Growing for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto bg-white dark:bg-ink-900 border-2 border-gray-200 dark:border-ink-700 hover:border-brand-green dark:hover:border-brand-lime text-gray-700 dark:text-slate-200 hover:text-brand-forest dark:hover:text-brand-lime px-8 py-4 rounded-full font-bold text-lg transition-all flex items-center justify-center"
              >
                Welcome Back
              </Link>
            </>
          )}
        </div>
      </main>

      {/* Features Section */}
      <section className="bg-white dark:bg-ink-900/60 py-24 relative z-10 border-t border-gray-100 dark:border-ink-700 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-brand-ink dark:text-slate-50 mb-4">
              Everything you need to grow
            </h2>
            <p className="text-brand-gray dark:text-slate-400 max-w-2xl mx-auto">
              Stop breaking your streaks. Our intelligent tools adapt to your lifestyle to ensure
              you hit your goals.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-8 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm mb-6 border border-growo-100 dark:border-ink-700">
                <Target className="w-7 h-7 text-brand-green dark:text-brand-lime" />
              </div>
              <h3 className="text-xl font-bold text-brand-ink dark:text-slate-50 mb-3">
                Daily Tracking
              </h3>
              <p className="text-brand-gray dark:text-slate-400 leading-relaxed">
                Log your habits seamlessly. Our beautiful GitHub-style contribution graph visually
                rewards your consistency.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-8 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm mb-6 border border-growo-100 dark:border-ink-700">
                <img src={growoMark} alt="AI Pattern Insights" className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-brand-ink dark:text-slate-50 mb-3">
                AI Pattern Insights
              </h3>
              <p className="text-brand-gray dark:text-slate-400 leading-relaxed">
                Our AI analyzes your data to find hidden patterns in your behavior, giving you
                actionable advice to improve.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-growo-50/60 dark:bg-ink-900 hover:bg-growo-100/70 dark:hover:bg-brand-green/10 p-8 rounded-3xl border border-growo-200/70 dark:border-ink-700 hover:border-brand-green/60 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="bg-white dark:bg-ink-800 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm mb-6 border border-growo-100 dark:border-ink-700">
                <img src={growoAgent} alt="GrowO AI Coach" className="w-12 h-12 object-contain" />
              </div>
              <h3 className="text-xl font-bold text-brand-ink dark:text-slate-50 mb-3">
                Personal Growth Coach
              </h3>
              <p className="text-brand-gray dark:text-slate-400 leading-relaxed">
                Chat with your personalized AI coach anytime. It knows your stats and helps you
                overcome mental roadblocks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative floating background blurs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-growo-200/40 dark:bg-brand-green/10 blur-[120px]"></div>
        <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] rounded-full bg-growo-300/30 dark:bg-brand-lime/10 blur-[120px]"></div>
      </div>
    </div>
  );
}
