import { create } from 'zustand';
import { tasks as initialTasks } from './data';
import type { Subject, Task, TaskStatus } from './types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppStore {
  selectedSubject: Subject | null;
  setSelectedSubject: (subject: Subject | null) => void;

  tasks: Task[];
  addTask: (task: Task) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;

  toasts: ToastItem[];
  addToast: (message: string, type?: ToastItem['type']) => void;
  removeToast: (id: string) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  selectedSubject: null,
  setSelectedSubject: (subject) => set({ selectedSubject: subject }),

  tasks: initialTasks,
  addTask: (task) => set((s) => ({ tasks: [task, ...s.tasks] })),
  updateTaskStatus: (id, status) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    })),

  toasts: [],
  addToast: (message, type = 'success') =>
    set((s) => ({
      toasts: [...s.toasts, { id: crypto.randomUUID(), message, type }],
    })),
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
