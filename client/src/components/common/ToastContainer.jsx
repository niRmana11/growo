import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../../store/toastStore';

const STYLE_MAP = {
  success: {
    icon: CheckCircle2,
    border: 'border-growo-300 dark:border-brand-green/50',
    iconColor: 'text-brand-forest dark:text-brand-lime',
  },
  error: {
    icon: AlertCircle,
    border: 'border-red-300 dark:border-red-800',
    iconColor: 'text-red-600 dark:text-red-400',
  },
  info: {
    icon: Info,
    border: 'border-blue-300 dark:border-blue-800',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
};

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((item) => {
        const config = STYLE_MAP[item.type] || STYLE_MAP.info;
        const Icon = config.icon;

        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl bg-white/95 dark:bg-ink-900/95 backdrop-blur-md border ${config.border} shadow-xl text-sm text-brand-ink dark:text-slate-100 transition-all`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
            <p className="flex-1 font-medium leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => removeToast(item.id)}
              aria-label="Dismiss notification"
              className="text-brand-gray dark:text-slate-400 hover:text-brand-ink dark:hover:text-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
