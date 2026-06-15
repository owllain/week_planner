'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type CategoryColor = 'red' | 'orange' | 'amber' | 'green' | 'teal' | 'purple' | 'pink' | 'sky';

export interface Task {
  id: string;
  title: string;
  hours: number;
  description: string;
  priority: Priority;
  categoryColor: CategoryColor;
  day: DayOfWeek;
  createdAt: number;
}

export type DayOfWeek = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo';

export const DAYS: DayOfWeek[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  lunes: 'LUN',
  martes: 'MAR',
  miercoles: 'MIE',
  jueves: 'JUE',
  viernes: 'VIE',
  sabado: 'SAB',
  domingo: 'DOM',
};

export const DAY_FULL_LABELS: Record<DayOfWeek, string> = {
  lunes: 'LUNES',
  martes: 'MARTES',
  miercoles: 'MIÉRCOLES',
  jueves: 'JUEVES',
  viernes: 'VIERNES',
  sabado: 'SÁBADO',
  domingo: 'DOMINGO',
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; borderColor: string }> = {
  low: { label: 'LOW', color: 'bg-green-400', borderColor: 'border-l-green-400' },
  medium: { label: 'MED', color: 'bg-nintendo-signal', borderColor: 'border-l-nintendo-signal' },
  high: { label: 'HIGH', color: 'bg-nintendo-amber', borderColor: 'border-l-nintendo-amber' },
  urgent: { label: 'MAX', color: 'bg-nintendo-primary-red', borderColor: 'border-l-nintendo-primary-red' },
};

export const CATEGORY_CONFIG: Record<CategoryColor, { label: string; color: string; hex: string }> = {
  red: { label: 'RED', color: 'bg-red-600', hex: '#e60012' },
  orange: { label: 'ORANGE', color: 'bg-nintendo-signal', hex: '#f68d1f' },
  amber: { label: 'AMBER', color: 'bg-nintendo-amber', hex: '#ecab37' },
  green: { label: 'GREEN', color: 'bg-green-500', hex: '#22c55e' },
  teal: { label: 'TEAL', color: 'bg-teal-700', hex: '#206479' },
  purple: { label: 'PURPLE', color: 'bg-nintendo-canvas', hex: '#7a8aba' },
  pink: { label: 'PINK', color: 'bg-pink-500', hex: '#ec4899' },
  sky: { label: 'SKY', color: 'bg-nintendo-sky', hex: '#9fbee7' },
};

interface TaskStore {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, newDay: DayOfWeek) => void;
  exportTasks: () => string;
  importTasks: (json: string) => boolean;
  clearAllTasks: () => void;
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],

      addTask: (taskData) => {
        const newTask: Task = {
          ...taskData,
          id: typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(36) + Math.random().toString(36).substr(2),
          createdAt: Date.now(),
        };
        set((state) => ({ tasks: [...state.tasks, newTask] }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          ),
        }));
      },

      deleteTask: (id) => {
        set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }));
      },

      moveTask: (id, newDay) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, day: newDay } : task
          ),
        }));
      },

      exportTasks: () => {
        const state = useTaskStore.getState();
        const data = {
          version: 1,
          exportDate: new Date().toISOString(),
          tasks: state.tasks,
        };
        return JSON.stringify(data, null, 2);
      },

      importTasks: (json) => {
        try {
          const data = JSON.parse(json);
          if (data.tasks && Array.isArray(data.tasks)) {
            const validTasks: Task[] = data.tasks.filter(
              (t: Task) =>
                t.id && t.title && t.day && DAYS.includes(t.day)
            );
            set({ tasks: validTasks });
            return true;
          }
          return false;
        } catch {
          return false;
        }
      },

      clearAllTasks: () => {
        set({ tasks: [] });
      },
    }),
    {
      name: 'nintendo-weekly-planner',
    }
  )
);

// Selector helpers (pure functions, not methods)
export function selectTasksByDay(tasks: Task[], day: DayOfWeek): Task[] {
  return tasks.filter((t) => t.day === day);
}

export function selectHoursByDay(tasks: Task[], day: DayOfWeek): number {
  return tasks.filter((t) => t.day === day).reduce((sum, t) => sum + t.hours, 0);
}

export function selectTotalHours(tasks: Task[]): number {
  return tasks.reduce((sum, t) => sum + t.hours, 0);
}
