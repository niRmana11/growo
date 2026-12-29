export const FloatingBackground = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-brand-paper dark:bg-ink-950 transition-colors"
    >
      {/* Subtle developer grid overlay */}
      <div className="absolute inset-0 bg-dev-grid opacity-70 dark:opacity-40" />

      {/* Soft ambient brand glow orbs */}
      <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-growo-300/25 dark:bg-brand-green/15 blur-[120px]" />
      <div className="absolute -bottom-32 -right-24 w-[420px] h-[420px] rounded-full bg-brand-green/20 dark:bg-brand-lime/10 blur-[130px]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-growo-200/20 dark:bg-brand-forest/10 blur-[120px]" />
    </div>
  );
};
