'use client';

import React, { useState, useCallback, useRef, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  useTaskStore,
  selectTasksByDay,
  selectHoursByDay,
  selectTotalHours,
  DAYS,
  DAY_LABELS,
  DAY_FULL_LABELS,
  PRIORITY_CONFIG,
  CATEGORY_CONFIG,
  type Task,
  type DayOfWeek,
  type Priority,
  type CategoryColor,
} from '@/lib/task-store';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  Download,
  Upload,
  GripVertical,
  Clock,
  FileJson2,
  X,
  Pencil,
  LayoutGrid,
  CalendarDays,
  Sparkles,
  ChevronDown,
} from 'lucide-react';

/* ============================================================
   HEADER
   ============================================================ */
function HeaderBar() {
  const tasks = useTaskStore((s) => s.tasks);
  const exportTasks = useTaskStore((s) => s.exportTasks);
  const importTasks = useTaskStore((s) => s.importTasks);
  const clearAllTasks = useTaskStore((s) => s.clearAllTasks);
  const totalHours = useMemo(() => selectTotalHours(tasks), [tasks]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleExport = useCallback(() => {
    const json = exportTasks();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-planner-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Tareas exportadas correctamente');
  }, [exportTasks]);

  const handleImport = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const success = importTasks(text);
        if (success) {
          toast.success('Tareas importadas correctamente');
        } else {
          toast.error('Error: archivo JSON inválido');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    },
    [importTasks]
  );

  const handleClear = useCallback(() => {
    if (tasks.length === 0) return;
    clearAllTasks();
    toast('Todas las tareas eliminadas');
  }, [clearAllTasks, tasks.length]);

  return (
    <header className="w-full z-50 sticky top-0">
      {/* Gradient accent line */}
      <div className="header-gradient" />

      {/* Main header */}
      <div className="bg-surface-1/95 backdrop-blur-lg border-b border-white/5">
        <div className="flex items-center justify-between px-4 md:px-6 py-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <CalendarDays className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold text-slate-200 tracking-tight">Weekly Planner</h1>
              <p className="text-[11px] text-slate-500">Organiza tu semana</p>
            </div>
          </div>

          {/* Center stats - desktop */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4 text-slate-500" />
              <span className="text-sm text-slate-400">
                <span className="text-slate-200 font-medium">{tasks.length}</span> tareas
              </span>
            </div>
            <div className="w-px h-4 bg-slate-700" />
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="text-sm text-slate-400">
                <span className="text-slate-200 font-medium">{totalHours}h</span> total
              </span>
            </div>
          </div>

          {/* Actions - desktop */}
          <div className="hidden md:flex items-center gap-2">
            <button onClick={handleExport} className="btn-secondary flex items-center gap-2 text-xs">
              <Download className="w-3.5 h-3.5" />
              Exportar
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary flex items-center gap-2 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar
            </button>
            <button onClick={handleClear} className="btn-ghost flex items-center gap-2 text-xs">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden btn-ghost p-2"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 px-4 py-3 flex flex-col gap-2 animate-slide-up">
            <div className="flex items-center gap-4 mb-2">
              <span className="text-sm text-slate-400">
                <span className="text-slate-200 font-medium">{tasks.length}</span> tareas
              </span>
              <span className="text-sm text-slate-400">
                <span className="text-slate-200 font-medium">{totalHours}h</span> total
              </span>
            </div>
            <button onClick={handleExport} className="btn-secondary flex items-center gap-2 w-full justify-center text-xs">
              <Download className="w-3.5 h-3.5" />
              Exportar JSON
            </button>
            <button
              onClick={() => { fileInputRef.current?.click(); setMobileMenuOpen(false); }}
              className="btn-secondary flex items-center gap-2 w-full justify-center text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <button onClick={handleClear} className="btn-ghost flex items-center gap-2 w-full justify-center text-xs text-rose-400">
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar todo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
        )}
      </div>
    </header>
  );
}

/* ============================================================
   TASK CARD
   ============================================================ */
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const categoryConfig = CATEGORY_CONFIG[task.categoryColor];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card animate-slide-up priority-${task.priority} group`}
      {...attributes}
      {...listeners}
    >
      {/* Top row: category dot + title + grip */}
      <div className="flex items-start gap-2.5">
        <div className="category-dot mt-1.5" style={{ backgroundColor: categoryConfig.hex }} />
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-slate-200 leading-snug break-words">
            {task.title}
          </p>
          {task.description && (
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>
        <div className="opacity-0 group-hover:opacity-40 transition-opacity shrink-0 mt-0.5">
          <GripVertical className="w-3.5 h-3.5 text-slate-400" />
        </div>
      </div>

      {/* Bottom row: hours + priority + actions */}
      <div className="flex items-center justify-between mt-3 gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-slate-500" />
          <span className="text-xs text-slate-400 font-medium">{task.hours}h</span>
          <span
            className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${priorityConfig.badgeClass}`}
          >
            {priorityConfig.label}
          </span>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(task); }}
            className="p-1.5 rounded-md hover:bg-white/5 transition-colors"
            title="Editar"
          >
            <Pencil className="w-3 h-3 text-slate-400" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            className="p-1.5 rounded-md hover:bg-rose-500/10 transition-colors"
            title="Eliminar"
          >
            <Trash2 className="w-3 h-3 text-rose-400" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   DRAG OVERLAY CARD
   ============================================================ */
function DragOverlayCard({ task }: { task: Task }) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const categoryConfig = CATEGORY_CONFIG[task.categoryColor];

  return (
    <div className={`task-card task-card-dragging priority-${task.priority} w-64`}>
      <div className="flex items-start gap-2.5">
        <div className="category-dot mt-1.5" style={{ backgroundColor: categoryConfig.hex }} />
        <p className="text-[13px] font-medium text-slate-200 leading-snug">{task.title}</p>
      </div>
      <div className="flex items-center gap-2 mt-3">
        <Clock className="w-3 h-3 text-slate-500" />
        <span className="text-xs text-slate-400 font-medium">{task.hours}h</span>
        <span
          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${priorityConfig.badgeClass}`}
        >
          {priorityConfig.label}
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   DAY COLUMN
   ============================================================ */
interface DayColumnProps {
  day: DayOfWeek;
  onAddTask: (day: DayOfWeek) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  isDragOver: boolean;
}

function DayColumn({ day, onAddTask, onEditTask, onDeleteTask, isDragOver }: DayColumnProps) {
  const allTasks = useTaskStore((s) => s.tasks);
  const tasks = useMemo(() => selectTasksByDay(allTasks, day), [allTasks, day]);
  const hours = useMemo(() => selectHoursByDay(allTasks, day), [allTasks, day]);

  // Alternate subtle accent colors for each day header
  const dayAccents: Record<DayOfWeek, string> = {
    lunes: 'from-brand-500/20 to-brand-500/5',
    martes: 'from-violet-500/20 to-violet-500/5',
    miercoles: 'from-emerald-500/20 to-emerald-500/5',
    jueves: 'from-sky-500/20 to-sky-500/5',
    viernes: 'from-amber-500/20 to-amber-500/5',
    sabado: 'from-rose-500/20 to-rose-500/5',
    domingo: 'from-indigo-500/20 to-indigo-500/5',
  };

  const dayDotColors: Record<DayOfWeek, string> = {
    lunes: '#f97316',
    martes: '#8b5cf6',
    miercoles: '#10b981',
    jueves: '#0ea5e9',
    viernes: '#f59e0b',
    sabado: '#f43f5e',
    domingo: '#6366f1',
  };

  return (
    <div
      id={`day-${day}`}
      className={`day-column flex flex-col min-h-[200px] md:min-h-[420px] ${
        isDragOver ? 'day-column-drag-over' : ''
      }`}
    >
      {/* Day Header */}
      <div className={`px-3 py-3 border-b border-white/5 bg-gradient-to-r ${dayAccents[day]} relative`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: dayDotColors[day] }} />
            <h3 className="text-sm font-semibold text-slate-200">{DAY_FULL_LABELS[day]}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">{hours}h</span>
            <button
              onClick={() => onAddTask(day)}
              className="w-6 h-6 rounded-md bg-white/5 hover:bg-brand-500/20 hover:text-brand-400 flex items-center justify-center transition-all text-slate-400"
              title={`Agregar tarea a ${DAY_FULL_LABELS[day]}`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="flex-1 p-2 space-y-2 overflow-y-auto custom-scrollbar max-h-[48vh] md:max-h-[62vh]">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10">
              <FileJson2 className="w-8 h-8 text-slate-700 mb-3" />
              <p className="text-xs text-slate-600 text-center">Sin tareas</p>
              <p className="text-[11px] text-slate-700 text-center mt-1">
                Presiona + para agregar
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Footer */}
      {tasks.length > 0 && (
        <div className="px-3 py-2 border-t border-white/5 flex items-center justify-between">
          <span className="text-[11px] text-slate-600">
            {tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}
          </span>
          <span className="text-[11px] font-medium text-slate-500">{hours}h</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   TASK MODAL
   ============================================================ */
interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  editTask: Task | null;
  defaultDay: DayOfWeek;
}

function TaskModalInner({
  onClose,
  editTask,
  defaultDay,
}: {
  onClose: () => void;
  editTask: Task | null;
  defaultDay: DayOfWeek;
}) {
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const [title, setTitle] = useState(editTask?.title ?? '');
  const [hours, setHours] = useState(editTask?.hours ?? 1);
  const [description, setDescription] = useState(editTask?.description ?? '');
  const [priority, setPriority] = useState<Priority>(editTask?.priority ?? 'medium');
  const [categoryColor, setCategoryColor] = useState<CategoryColor>(editTask?.categoryColor ?? 'orange');
  const [day, setDay] = useState<DayOfWeek>(editTask?.day ?? defaultDay);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('El título es obligatorio');
      return;
    }

    if (editTask) {
      updateTask(editTask.id, {
        title: title.trim(),
        hours,
        description: description.trim(),
        priority,
        categoryColor,
        day,
      });
      toast.success('Tarea actualizada');
    } else {
      addTask({
        title: title.trim(),
        hours,
        description: description.trim(),
        priority,
        categoryColor,
        day,
      });
      toast.success('Tarea creada');
    }
    onClose();
  };

  return (
    <div className="modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="modal-content w-full max-w-lg animate-slide-up" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-brand-400" />
            </div>
            <h2 className="text-base font-semibold text-slate-200">
              {editTask ? 'Editar tarea' : 'Nueva tarea'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
              Título
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="Ej: Reunión de equipo..."
              maxLength={80}
              autoFocus
            />
          </div>

          {/* Hours + Day */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
                Horas
              </label>
              <input
                type="number"
                value={hours}
                onChange={(e) => setHours(Math.max(0.5, parseFloat(e.target.value) || 0))}
                className="input-field"
                min={0.5}
                step={0.5}
                max={24}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
                Día
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="select-field"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>{DAY_FULL_LABELS[d]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
              Descripción
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field resize-none"
              rows={3}
              placeholder="Descripción breve de la tarea..."
              maxLength={200}
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
              Prioridad
            </label>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                    priority === p
                      ? `${PRIORITY_CONFIG[p].badgeClass} ring-1 ring-current`
                      : 'bg-white/5 text-slate-500 hover:bg-white/8 hover:text-slate-400'
                  }`}
                >
                  {PRIORITY_CONFIG[p].label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Color */}
          <div>
            <label className="text-xs font-medium text-slate-400 uppercase tracking-wider block mb-2">
              Categoría
            </label>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(CATEGORY_CONFIG) as CategoryColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategoryColor(c)}
                  className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                    categoryColor === c
                      ? 'bg-white/10 text-slate-200 ring-1'
                      : 'bg-white/3 text-slate-500 hover:bg-white/6'
                  }`}
                  style={categoryColor === c ? { ringColor: CATEGORY_CONFIG[c].hex, borderColor: CATEGORY_CONFIG[c].hex } : undefined}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CATEGORY_CONFIG[c].hex }} />
                  {CATEGORY_CONFIG[c].label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              {editTask ? 'Guardar cambios' : 'Crear tarea'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TaskModal({ isOpen, onClose, editTask, defaultDay }: TaskModalProps) {
  if (!isOpen) return null;
  return (
    <TaskModalInner
      key={editTask?.id ?? 'new-' + defaultDay}
      onClose={onClose}
      editTask={editTask}
      defaultDay={defaultDay}
    />
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function HomePage() {
  const tasks = useTaskStore((s) => s.tasks);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const moveTask = useTaskStore((s) => s.moveTask);
  const totalHours = useMemo(() => selectTotalHours(tasks), [tasks]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultDay, setDefaultDay] = useState<DayOfWeek>('lunes');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [dragOverDay, setDragOverDay] = useState<DayOfWeek | null>(null);
  const [mobileDay, setMobileDay] = useState<DayOfWeek>('lunes');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find((t) => t.id === event.active.id);
      if (task) setActiveTask(task);
    },
    [tasks]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { over } = event;
      if (!over) { setDragOverDay(null); return; }
      const overId = over.id as string;
      for (const day of DAYS) {
        if (overId === `day-${day}`) { setDragOverDay(day); return; }
      }
      const task = tasks.find((t) => t.id === overId);
      if (task) { setDragOverDay(task.day); return; }
      setDragOverDay(null);
    },
    [tasks]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);
      setDragOverDay(null);
      if (!over) return;
      const activeId = active.id as string;
      const overId = over.id as string;
      let targetDay: DayOfWeek | null = null;
      for (const day of DAYS) {
        if (overId === `day-${day}`) { targetDay = day; break; }
      }
      if (!targetDay) {
        const overTask = tasks.find((t) => t.id === overId);
        if (overTask) targetDay = overTask.day;
      }
      if (targetDay) {
        const activeT = tasks.find((t) => t.id === activeId);
        if (activeT && activeT.day !== targetDay) {
          moveTask(activeId, targetDay);
          toast(`Tarea movida a ${DAY_FULL_LABELS[targetDay]}`, { duration: 1500 });
        }
      }
    },
    [moveTask, tasks]
  );

  const handleAddTask = useCallback((day: DayOfWeek) => {
    setDefaultDay(day);
    setEditingTask(null);
    setModalOpen(true);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setDefaultDay(task.day);
    setModalOpen(true);
  }, []);

  const handleDeleteTask = useCallback(
    (id: string) => {
      deleteTask(id);
      toast('Tarea eliminada', { duration: 1500 });
    },
    [deleteTask]
  );

  // Day tab colors for mobile
  const dayTabColors: Record<DayOfWeek, string> = {
    lunes: 'data-[active=true]:bg-brand-500/15 data-[active=true]:text-brand-400',
    martes: 'data-[active=true]:bg-violet-500/15 data-[active=true]:text-violet-400',
    miercoles: 'data-[active=true]:bg-emerald-500/15 data-[active=true]:text-emerald-400',
    jueves: 'data-[active=true]:bg-sky-500/15 data-[active=true]:text-sky-400',
    viernes: 'data-[active=true]:bg-amber-500/15 data-[active=true]:text-amber-400',
    sabado: 'data-[active=true]:bg-rose-500/15 data-[active=true]:text-rose-400',
    domingo: 'data-[active=true]:bg-indigo-500/15 data-[active=true]:text-indigo-400',
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-0">
      {/* Header */}
      <HeaderBar />

      {/* Main Board */}
      <main className="flex-1 p-3 md:p-5 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {/* Desktop: 7 columns */}
          <div className="hidden xl:grid grid-cols-7 gap-3">
            {DAYS.map((day) => (
              <DayColumn
                key={day}
                day={day}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                isDragOver={dragOverDay === day}
              />
            ))}
          </div>

          {/* Tablet: 4 columns */}
          <div className="hidden lg:grid xl:hidden grid-cols-4 gap-3">
            {DAYS.map((day) => (
              <DayColumn
                key={day}
                day={day}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                isDragOver={dragOverDay === day}
              />
            ))}
          </div>

          {/* Mobile: tab selector + single column */}
          <div className="lg:hidden">
            <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1 custom-scrollbar">
              {DAYS.map((day) => (
                <button
                  key={day}
                  data-active={mobileDay === day}
                  onClick={() => setMobileDay(day)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${dayTabColors[day]} ${
                    mobileDay === day ? '' : 'bg-white/3 text-slate-500 hover:bg-white/6'
                  }`}
                >
                  {DAY_LABELS[day]}
                </button>
              ))}
            </div>
            <DayColumn
              day={mobileDay}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              isDragOver={dragOverDay === mobileDay}
            />
          </div>

          <DragOverlay>
            {activeTask ? <DragOverlayCard task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-surface-1/80 backdrop-blur-sm">
        <div className="px-4 md:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-600" />
            <span className="text-xs text-slate-600 font-medium">Weekly Planner v2.0</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500">
              {tasks.length} tareas · {totalHours}h total
            </span>
          </div>
          <span className="text-[11px] text-slate-700">© 2024</span>
        </div>
      </footer>

      {/* Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        editTask={editingTask}
        defaultDay={defaultDay}
      />
    </div>
  );
}
