import { create } from 'zustand';

let nextToastId = 1;

export const useToastStore = create((set) => ({
  toasts: [],

  addToast: ({ type = 'info', message, duration = 3500 }) => {
    const id = nextToastId++;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, type, message }],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }

    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

// Imperative helper so any component or handler can call toast.success / toast.error / toast.info
export const toast = {
  success: (message, duration) =>
    useToastStore.getState().addToast({ type: 'success', message, duration }),
  error: (message, duration) =>
    useToastStore.getState().addToast({ type: 'error', message, duration }),
  info: (message, duration) =>
    useToastStore.getState().addToast({ type: 'info', message, duration }),
};
