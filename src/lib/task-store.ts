'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type CategoryColor = 'orange' | 'violet' | 'emerald' | 'sky' | 'amber' | 'rose' | 'slate' | 'indigo' | 'pink';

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
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
  domingo: 'Dom',
};

export const DAY_FULL_LABELS: Record<DayOfWeek, string> = {
  lunes: 'Lunes',
  martes: 'Martes',
  miercoles: 'Miércoles',
  jueves: 'Jueves',
  viernes: 'Viernes',
  sabado: 'Sábado',
  domingo: 'Domingo',
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; badgeClass: string; dotColor: string }> = {
  low:    { label: 'Baja',    badgeClass: 'priority-badge-low',    dotColor: '#34d399' },
  medium: { label: 'Media',   badgeClass: 'priority-badge-medium', dotColor: '#38bdf8' },
  high:   { label: 'Alta',    badgeClass: 'priority-badge-high',   dotColor: '#fbbf24' },
  urgent: { label: 'Urgente', badgeClass: 'priority-badge-urgent', dotColor: '#fb7185' },
};

export const CATEGORY_CONFIG: Record<CategoryColor, { label: string; hex: string }> = {
  orange:  { label: 'Monitoreos',         hex: '#f97316' },
  violet:  { label: 'Partitura',          hex: '#8b5cf6' },
  emerald: { label: 'BIDS',               hex: '#10b981' },
  sky:     { label: 'Coaching',           hex: '#0ea5e9' },
  amber:   { label: 'Coaching Perfilado', hex: '#f59e0b' },
  rose:    { label: 'Calibración Banco',  hex: '#f43f5e' },
  slate:   { label: 'Calibración QA',     hex: '#64748b' },
  indigo:  { label: 'Reunión',            hex: '#6366f1' },
  pink:    { label: 'Otros',              hex: '#ec4899' },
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
          version: 2,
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
      name: 'weekly-planner-v2',
    }
  )
);

// Selector helpers
export function selectTasksByDay(tasks: Task[], day: DayOfWeek): Task[] {
  return tasks.filter((t) => t.day === day);
}

export function selectHoursByDay(tasks: Task[], day: DayOfWeek): number {
  return tasks.filter((t) => t.day === day).reduce((sum, t) => sum + t.hours, 0);
}

export function selectTotalHours(tasks: Task[]): number {
  return tasks.reduce((sum, t) => sum + t.hours, 0);
}
