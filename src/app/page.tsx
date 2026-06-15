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
  ChevronDown,
  ChevronRight,
  Clock,
  FileJson,
  X,
  Edit3,
  Zap,
  AlertTriangle,
} from 'lucide-react';

/* ============================================================
   HEADER BAR - Carbon Navy with Halftone Texture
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
    toast.success('¡Tareas exportadas exitosamente!', {
      style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
    });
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
          toast.success('¡Tareas importadas exitosamente!', {
            style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
          });
        } else {
          toast.error('Error al importar: archivo JSON inválido', {
            style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
          });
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
    toast('¡Todas las tareas eliminadas!', {
      style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
    });
  }, [clearAllTasks, tasks.length]);

  return (
    <header className="halftone-texture w-full z-50 relative">
      {/* Primary Nav Bar */}
      <div className="flex items-center justify-between px-3 py-2 md:px-6 md:py-3">
        <div className="flex items-center gap-3">
          {/* Logo Pill */}
          <div className="bg-white rounded-full px-3 py-1 flex items-center gap-2 shrink-0">
            <Zap className="w-4 h-4 text-nintendo-primary-red" />
            <span
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-primary-red text-[8px] md:text-[10px] tracking-wider"
            >
              WEEKLY
            </span>
          </div>
          <span
            style={{ fontFamily: "var(--font-pixel)" }}
            className="text-nintendo-nav-gold text-[9px] md:text-[11px] hidden sm:block"
          >
            PLANNER
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-2">
          <span
            style={{ fontFamily: "var(--font-pixel-body)" }}
            className="text-nintendo-sky text-lg mr-2"
          >
            TOTAL: {totalHours}h
          </span>
          <button onClick={handleExport} className="btn-amber flex items-center gap-2">
            <Download className="w-3 h-3" />
            <span className="hidden lg:inline">EXPORT</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-amber flex items-center gap-2"
          >
            <Upload className="w-3 h-3" />
            <span className="hidden lg:inline">IMPORT</span>
          </button>
          <button onClick={handleClear} className="btn-carbon flex items-center gap-2">
            <Trash2 className="w-3 h-3" />
            <span className="hidden lg:inline">CLEAR</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden btn-carbon p-2"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t-2 border-nintendo-chrome-indigo px-3 py-3 flex flex-col gap-2">
          <span
            style={{ fontFamily: "var(--font-pixel-body)" }}
            className="text-nintendo-sky text-lg"
          >
            TOTAL: {totalHours}h
          </span>
          <button onClick={handleExport} className="btn-amber flex items-center gap-2 w-full justify-center">
            <Download className="w-3 h-3" />
            EXPORT JSON
          </button>
          <button
            onClick={() => { fileInputRef.current?.click(); setMobileMenuOpen(false); }}
            className="btn-amber flex items-center gap-2 w-full justify-center"
          >
            <Upload className="w-3 h-3" />
            IMPORT JSON
          </button>
          <button onClick={handleClear} className="btn-carbon flex items-center gap-2 w-full justify-center">
            <Trash2 className="w-3 h-3" />
            CLEAR ALL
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

      {/* Secondary Nav Strip */}
      <div className="bg-nintendo-sky/80 border-t-2 border-nintendo-chrome-indigo px-3 py-1 flex items-center gap-4 overflow-x-auto">
        {DAYS.map((day) => {
          const hours = selectHoursByDay(tasks, day);
          return (
            <span
              key={day}
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-ink text-[7px] whitespace-nowrap tracking-wider"
            >
              {DAY_LABELS[day]}:{hours}h
            </span>
          );
        })}
      </div>
    </header>
  );
}

/* ============================================================
   TASK CARD - Draggable task with priority & category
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
    opacity: isDragging ? 0.4 : 1,
  };

  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const categoryConfig = CATEGORY_CONFIG[task.categoryColor];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card pixel-appear ${priorityConfig.borderColor} p-2 mb-2 relative group`}
      {...attributes}
      {...listeners}
    >
      {/* Drag Handle */}
      <div className="absolute top-1 right-1 opacity-30 group-hover:opacity-70 cursor-grab">
        <GripVertical className="w-3 h-3 text-nintendo-muted-indigo" />
      </div>

      {/* Category Color Dot + Title */}
      <div className="flex items-start gap-2 pr-5">
        <div
          className={`w-2.5 h-2.5 mt-1 shrink-0`}
          style={{ backgroundColor: categoryConfig.hex, imageRendering: 'pixelated' }}
        />
        <div className="flex-1 min-w-0">
          <p
            style={{ fontFamily: "var(--font-pixel)" }}
            className="text-[7px] md:text-[8px] text-nintendo-ink leading-relaxed break-words"
          >
            {task.title}
          </p>
        </div>
      </div>

      {/* Hours + Priority Badge */}
      <div className="flex items-center justify-between mt-2 gap-1">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-nintendo-chrome-indigo" />
          <span
            style={{ fontFamily: "var(--font-pixel-body)" }}
            className="text-nintendo-chrome-indigo text-sm"
          >
            {task.hours}h
          </span>
        </div>
        <span
          style={{ fontFamily: "var(--font-pixel)" }}
          className={`${priorityConfig.color} text-white text-[6px] px-1.5 py-0.5`}
        >
          {priorityConfig.label}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {task.description && (
          <div className="flex-1">
            <p
              style={{ fontFamily: "var(--font-pixel-body)" }}
              className="text-nintendo-muted-indigo text-xs truncate"
              title={task.description}
            >
              {task.description}
            </p>
          </div>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(task); }}
          className="p-1 bg-nintendo-chrome-indigo/20 hover:bg-nintendo-chrome-indigo/40 transition-colors"
          title="Editar tarea"
        >
          <Edit3 className="w-3 h-3 text-nintendo-chrome-indigo" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
          className="p-1 bg-nintendo-primary-red/20 hover:bg-nintendo-primary-red/40 transition-colors"
          title="Eliminar tarea"
        >
          <Trash2 className="w-3 h-3 text-nintendo-primary-red" />
        </button>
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
    <div className={`task-card task-card-dragging ${priorityConfig.borderColor} p-3 w-56`}>
      <div className="flex items-start gap-2">
        <div
          className="w-3 h-3 mt-0.5 shrink-0"
          style={{ backgroundColor: categoryConfig.hex }}
        />
        <p
          style={{ fontFamily: "var(--font-pixel)" }}
          className="text-[8px] text-nintendo-ink leading-relaxed"
        >
          {task.title}
        </p>
      </div>
      <div className="flex items-center gap-1 mt-2">
        <Clock className="w-3 h-3 text-nintendo-chrome-indigo" />
        <span style={{ fontFamily: "var(--font-pixel-body)" }} className="text-nintendo-chrome-indigo text-sm">
          {task.hours}h
        </span>
        <span
          style={{ fontFamily: "var(--font-pixel)" }}
          className={`${priorityConfig.color} text-white text-[6px] px-1.5 py-0.5 ml-auto`}
        >
          {priorityConfig.label}
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   DAY COLUMN - Droppable column for each day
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

  return (
    <div
      id={`day-${day}`}
      className={`bevel-inset flex flex-col min-h-[200px] md:min-h-[400px] ${
        isDragOver ? 'day-column-drag-over' : ''
      }`}
    >
      {/* Day Header */}
      <div className="section-label-bar justify-between">
        <div className="flex items-center gap-2">
          <ChevronRight className="w-3 h-3 text-nintendo-signal" />
          <span>{DAY_FULL_LABELS[day]}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-nintendo-amber">
            {hours}h
          </span>
          <button
            onClick={() => onAddTask(day)}
            className="bg-nintendo-signal hover:bg-nintendo-amber text-white w-5 h-5 flex items-center justify-center transition-colors"
            title={`Agregar tarea a ${DAY_FULL_LABELS[day]}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Tasks Area */}
      <div className="flex-1 p-2 overflow-y-auto custom-scrollbar max-h-[50vh] md:max-h-[65vh]">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 opacity-50">
              <FileJson className="w-6 h-6 text-nintendo-muted-indigo mb-2" />
              <p
                style={{ fontFamily: "var(--font-pixel-body)" }}
                className="text-nintendo-muted-indigo text-sm text-center"
              >
                Sin tareas
              </p>
              <p
                style={{ fontFamily: "var(--font-pixel-body)" }}
                className="text-nintendo-muted-indigo text-xs text-center"
              >
                Click + para agregar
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

      {/* Day Footer with hour count */}
      <div className="border-t-2 border-nintendo-chrome-indigo bg-nintendo-carbon/10 px-2 py-1 flex items-center justify-between">
        <span
          style={{ fontFamily: "var(--font-pixel-body)" }}
          className="text-nintendo-muted-indigo text-xs"
        >
          {tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}
        </span>
        <span
          style={{ fontFamily: "var(--font-pixel)" }}
          className="text-nintendo-signal text-[7px]"
        >
          {hours}h
        </span>
      </div>
    </div>
  );
}

/* ============================================================
   TASK MODAL - Create / Edit Task Dialog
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
      toast.error('El título es obligatorio', {
        style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
      });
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
      toast.success('¡Tarea actualizada!', {
        style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
      });
    } else {
      addTask({
        title: title.trim(),
        hours,
        description: description.trim(),
        priority,
        categoryColor,
        day,
      });
      toast.success('¡Tarea creada!', {
        style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
      });
    }
    onClose();
  };

  return (
    <div
      className="modal-overlay fixed inset-0 z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bevel-plate w-full max-w-md relative scanlines"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="halftone-texture flex items-center justify-between px-4 py-3 border-b-2 border-nintendo-chrome-indigo">
          <div className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-nintendo-signal" />
            <span
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-nav-gold text-[9px]"
            >
              {editTask ? 'EDITAR TAREA' : 'NUEVA TAREA'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-nintendo-sky hover:text-nintendo-signal transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-1"
            >
              Título
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="pixel-input w-full"
              placeholder="Nombre de la tarea..."
              maxLength={80}
              autoFocus
            />
          </div>

          {/* Hours + Day Row */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label
                style={{ fontFamily: "var(--font-pixel)" }}
                className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-1"
              >
                Horas
              </label>
              <input
                type="number"
                value={hours}
                onChange={(e) => setHours(Math.max(0.5, parseFloat(e.target.value) || 0))}
                className="pixel-input w-full"
                min={0.5}
                step={0.5}
                max={24}
              />
            </div>
            <div className="flex-1">
              <label
                style={{ fontFamily: "var(--font-pixel)" }}
                className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-1"
              >
                Día
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="pixel-select w-full"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {DAY_FULL_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-1"
            >
              Descripción
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="pixel-input w-full resize-none"
              rows={3}
              placeholder="Descripción breve..."
              maxLength={200}
            />
          </div>

          {/* Priority */}
          <div>
            <label
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-2"
            >
              Prioridad
            </label>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(PRIORITY_CONFIG) as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`${
                    priority === p
                      ? 'ring-2 ring-nintendo-signal ring-offset-2 ring-offset-nintendo-canvas'
                      : ''
                  } ${PRIORITY_CONFIG[p].color} text-white px-3 py-1.5 transition-all`}
                  style={{ fontFamily: "var(--font-pixel)", fontSize: '7px' }}
                >
                  {PRIORITY_CONFIG[p].label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Color */}
          <div>
            <label
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-chrome-indigo text-[8px] uppercase block mb-2"
            >
              Categoría
            </label>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(CATEGORY_CONFIG) as CategoryColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategoryColor(c)}
                  className={`w-8 h-8 ${
                    categoryColor === c
                      ? 'ring-2 ring-nintendo-signal ring-offset-2 ring-offset-nintendo-canvas scale-110'
                      : ''
                  } transition-transform`}
                  style={{
                    backgroundColor: CATEGORY_CONFIG[c].hex,
                    imageRendering: 'pixelated',
                  }}
                  title={CATEGORY_CONFIG[c].label}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-signal flex-1 flex items-center justify-center gap-2">
              <Zap className="w-3 h-3" />
              {editTask ? 'GUARDAR' : 'CREAR'}
            </button>
            <button type="button" onClick={onClose} className="btn-carbon flex-1">
              CANCELAR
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
   TOOLTIP COMPONENT - Pixel-style tooltip
   ============================================================ */
function PixelTooltip({ children, text }: { children: React.ReactNode; text: string }) {
  const [show, setShow] = useState(false);

  if (!text) return <>{children}</>;

  return (
    <div
      className="relative"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div className="pixel-tooltip absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-normal z-50 pixel-appear">
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-nintendo-carbon"
          />
          {text}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   MAIN PAGE - Weekly Board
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
  const [mobileScrollDay, setMobileScrollDay] = useState<DayOfWeek>('lunes');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const task = tasks.find((t) => t.id === active.id);
      if (task) {
        setActiveTask(task);
      }
    },
    [tasks]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { over } = event;
      if (!over) {
        setDragOverDay(null);
        return;
      }

      // Check if over a day column
      const overId = over.id as string;
      for (const day of DAYS) {
        if (overId === `day-${day}` || overId.startsWith(`day-${day}`)) {
          setDragOverDay(day);
          return;
        }
      }

      // Check if over a task card in a specific day
      const task = tasks.find((t) => t.id === overId);
      if (task) {
        setDragOverDay(task.day);
        return;
      }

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

      // Find which day the task was dropped on
      let targetDay: DayOfWeek | null = null;

      // Direct drop on day column
      for (const day of DAYS) {
        if (overId === `day-${day}`) {
          targetDay = day;
          break;
        }
      }

      // Drop on another task
      if (!targetDay) {
        const overTask = tasks.find((t) => t.id === overId);
        if (overTask) {
          targetDay = overTask.day;
        }
      }

      // Move the task if target day found and different
      if (targetDay) {
        const activeTask = tasks.find((t) => t.id === activeId);
        if (activeTask && activeTask.day !== targetDay) {
          moveTask(activeId, targetDay);
          toast(`¡Tarea movida a ${DAY_FULL_LABELS[targetDay]}!`, {
            style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
            duration: 1500,
          });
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
      toast('¡Tarea eliminada!', {
        style: { fontFamily: "var(--font-pixel-body)", fontSize: '18px' },
        duration: 1500,
      });
    },
    [deleteTask]
  );

  return (
    <div className="min-h-screen flex flex-col bg-nintendo-canvas">
      {/* Header */}
      <HeaderBar />

      {/* Main Board */}
      <main className="flex-1 p-2 md:p-4 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {/* Desktop: 7 Column Grid */}
          <div className="hidden xl:grid grid-cols-7 gap-2 md:gap-3">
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
          <div className="hidden lg:grid xl:hidden grid-cols-4 gap-2">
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

          {/* Mobile: Day Selector + Single Column */}
          <div className="lg:hidden">
            {/* Day Tab Selector */}
            <div className="flex gap-1 mb-2 overflow-x-auto pb-1 custom-scrollbar">
              {DAYS.map((day) => (
                <button
                  key={day}
                  onClick={() => setMobileScrollDay(day)}
                  className={`${
                    mobileScrollDay === day
                      ? 'bg-nintendo-signal text-white'
                      : 'bevel-plate text-nintendo-ink'
                  } px-3 py-2 shrink-0 transition-colors`}
                  style={{ fontFamily: "var(--font-pixel)", fontSize: '7px' }}
                >
                  {DAY_LABELS[day]}
                </button>
              ))}
            </div>
            <DayColumn
              day={mobileScrollDay}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              isDragOver={dragOverDay === mobileScrollDay}
            />
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeTask ? <DragOverlayCard task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Footer */}
      <footer className="halftone-texture border-t-2 border-nintendo-chrome-indigo">
        <div className="px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-nintendo-amber shrink-0" />
            <span
              style={{ fontFamily: "var(--font-pixel)" }}
              className="text-nintendo-sky text-[7px] md:text-[8px]"
            >
              WEEKLY PLANNER v1.0
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span
              style={{ fontFamily: "var(--font-pixel-body)" }}
              className="text-nintendo-amber text-lg"
            >
              {tasks.length} tareas / {totalHours}h total
            </span>
          </div>
          <span
            style={{ fontFamily: "var(--font-pixel-body)" }}
            className="text-nintendo-muted-indigo text-sm"
          >
            © 2024 PIXEL BOARD
          </span>
        </div>
      </footer>

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        editTask={editingTask}
        defaultDay={defaultDay}
      />
    </div>
  );
}
