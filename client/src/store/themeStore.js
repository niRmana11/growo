import { create } from 'zustand';

const STORAGE_KEY = 'growo-theme';

const getSystemTheme = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';

const resolveTheme = (theme) => (theme === 'system' ? getSystemTheme() : theme);

const applyThemeToDocument = (resolved) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
};

const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'system';
};

let mediaListenerAttached = false;

export const useThemeStore = create((set, get) => {
  const initialTheme = getInitialTheme();
  const initialResolved = resolveTheme(initialTheme);

  return {
    theme: initialTheme,
    resolvedTheme: initialResolved,

    setTheme: (nextTheme) => {
      const resolved = resolveTheme(nextTheme);
      try {
        localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage write errors
      }
      applyThemeToDocument(resolved);
      set({ theme: nextTheme, resolvedTheme: resolved });
    },

    toggleTheme: () => {
      const next = get().resolvedTheme === 'dark' ? 'light' : 'dark';
      get().setTheme(next);
    },

    initTheme: () => {
      const current = get().theme;
      const resolved = resolveTheme(current);
      applyThemeToDocument(resolved);
      set({ resolvedTheme: resolved });

      if (typeof window !== 'undefined' && !mediaListenerAttached) {
        mediaListenerAttached = true;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', () => {
          if (get().theme === 'system') {
            const nextResolved = getSystemTheme();
            applyThemeToDocument(nextResolved);
            set({ resolvedTheme: nextResolved });
          }
        });
      }
    },
  };
});
