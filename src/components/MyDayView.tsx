import React, { useState } from 'react';
import { 
  Subject, 
  Task, 
  Exam, 
  AppSettings,
  User
} from '../types';
import { calculateTaskPriority, rebalancePendingTasks } from '../utils/smartPlanner';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Calendar, 
  Flame, 
  BookOpen, 
  Timer, 
  ArrowRight, 
  RefreshCw, 
  CheckCircle, 
  TrendingUp,
  Sparkles,
  Pencil,
  Trash2,
  X
} from 'lucide-react';

interface MyDayViewProps {
  currentUser: User;
  subjects: Subject[];
  tasks: Task[];
  exams: Exam[];
  settings: AppSettings;
  onToggleTask: (taskId: string) => void;
  onStartStudyWithTopic: (subjectId: string, topicTitle?: string) => void;
  onUpdateTasks: (updatedTasks: Task[]) => void;
  onNavigateToSubject: (subjectId: string) => void;
  onNavigateToCalendar: () => void;
}

export const MyDayView: React.FC<MyDayViewProps> = ({
  currentUser,
  subjects,
  tasks,
  exams,
  settings,
  onToggleTask,
  onStartStudyWithTopic,
  onUpdateTasks,
  onNavigateToSubject,
  onNavigateToCalendar
}) => {
  const [sortMode, setSortMode] = useState<'smart' | 'dueDate' | 'difficulty'>('smart');
  const [reorganizeMessage, setReorganizeMessage] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showCompletedTasks, setShowCompletedTasks] = useState(false);

  const today = new Date();
  const dayNames = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'] as const;
  const currentDayName = dayNames[today.getDay()];
  const todayStr = today.toISOString().split('T')[0];

  // 1. Materias que cursás hoy
  const todayClasses = subjects.flatMap(s => 
    s.schedules
      .filter(sch => sch.day === currentDayName)
      .map(sch => ({
        subject: s,
        schedule: sch
      }))
  ).sort((a, b) => a.schedule.startTime.localeCompare(b.schedule.startTime));

  // 2. Próximos exámenes y entregas
  const upcomingExams = [...exams]
    .filter(e => e.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  // 3. Priorización inteligente de tareas pendientes
  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTodayTasks = tasks.filter(t => t.completed);

  // Score each task
  const scoredTasks = pendingTasks.map(task => {
    const { score, category, reason } = calculateTaskPriority(task, subjects, exams);
    return {
      ...task,
      priorityScore: score,
      priorityCategory: category,
      priorityReason: reason
    };
  });

  // Sort tasks
  const sortedTasks = [...scoredTasks].sort((a, b) => {
    if (sortMode === 'smart') {
      return (b.priorityScore || 0) - (a.priorityScore || 0);
    }
    if (sortMode === 'dueDate') {
      return a.dueDate.localeCompare(b.dueDate);
    }
    const subA = subjects.find(s => s.id === a.subjectId)?.difficulty || 3;
    const subB = subjects.find(s => s.id === b.subjectId)?.difficulty || 3;
    return subB - subA;
  });

  // Daily load (Realistic study limit check)
  const totalPlannedHours = sortedTasks
    .filter(t => t.dueDate <= todayStr)
    .reduce((acc, t) => acc + (t.estimatedHours || 1), 0);

  const isOverloaded = totalPlannedHours > settings.maxDailyStudyHours;

  const handleReorganize = () => {
    const result = rebalancePendingTasks(tasks, settings.maxDailyStudyHours);
    onUpdateTasks(result.updatedTasks);
    setReorganizeMessage(result.summary);
    setTimeout(() => setReorganizeMessage(null), 7000);
  };

  const handleSaveTask = () => {
    if (!editingTask?.title.trim() || !editingTask.dueDate) return;
    const updatedTask: Task = {
      ...editingTask,
      title: editingTask.title.trim(),
      description: editingTask.description?.trim() || undefined,
      estimatedHours: Math.max(0.25, Number(editingTask.estimatedHours) || 0.25),
      priorityScore: undefined,
      priorityCategory: undefined,
      priorityReason: undefined
    };
    onUpdateTasks(tasks.map(task => task.id === updatedTask.id ? updatedTask : task));
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('¿Eliminar esta tarea?')) {
      onUpdateTasks(tasks.filter(task => task.id !== taskId));
    }
  };

  const getDaysDiff = (dateStr: string) => {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return Math.ceil((d.getTime() - n.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <>
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Reorganize alert feedback */}
      {reorganizeMessage && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-indigo-600 shrink-0" />
            <span className="font-medium">{reorganizeMessage}</span>
          </div>
          <button 
            onClick={() => setReorganizeMessage(null)}
            className="text-xs text-indigo-600 hover:text-indigo-900 font-bold underline ml-3"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Top 4 KPI Cards: Warm, bright & relaxing */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Horas de Estudio Realista */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Planificación Realista</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-black ${isOverloaded ? 'text-amber-600' : 'text-slate-800'}`}>
              {totalPlannedHours.toFixed(1)}h
            </span>
            <span className="text-xs text-slate-400">/ {settings.maxDailyStudyHours}h máx hoy</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                isOverloaded ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, (totalPlannedHours / settings.maxDailyStudyHours) * 100)}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {isOverloaded ? '⚠️ Carga alta: Usá "Reorganizar día"' : '✅ Carga saludable sin agotamiento'}
          </p>
        </div>

        {/* Card 2: Clases de Hoy */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Cursada de Hoy</span>
            <BookOpen className="w-4 h-4 text-cyan-600" />
          </div>
          <div>
            <span className="text-2xl font-black text-slate-800">
              {todayClasses.length}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-medium">
              {todayClasses.length === 1 ? 'materia' : 'materias'}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {todayClasses.length > 0 
              ? `${todayClasses[0].subject.name.split(' ')[0]} (${todayClasses[0].schedule.startTime})`
              : 'Día libre de cursada presencial'}
          </div>
        </div>

        {/* Card 3: Parcial más próximo */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Próximo Parcial</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          {upcomingExams.length > 0 ? (
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-rose-600">
                  {getDaysDiff(upcomingExams[0].date)}
                </span>
                <span className="text-xs text-slate-400 font-medium">días restantes</span>
              </div>
              <p className="text-[11px] text-slate-600 font-semibold truncate mt-1">
                {upcomingExams[0].title}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400 mt-2">Sin parciales próximos registrados</p>
          )}
        </div>

        {/* Card 4: Tareas pendientes */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Tareas Críticas</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="my-1">
            <span className="text-2xl font-black text-indigo-600">
              {pendingTasks.length}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-medium">pendientes ({completedTodayTasks.length} listas)</span>
          </div>
          <button
            onClick={handleReorganize}
            className="w-full py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3 h-3 text-indigo-600" />
            Flexibilidad: Reorganizar
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Cursada de Hoy y Próximos Parciales (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Horarios de Cursada Hoy */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-800">Horarios de Cursada de Hoy</h2>
              </div>
              <span className="text-[11px] capitalize font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                {currentDayName}
              </span>
            </div>

            <div className="space-y-3">
              {todayClasses.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                  No tenés materias presenciales programadas para hoy. ¡Excelente momento para avanzar con los ejercicios!
                </div>
              ) : (
                todayClasses.map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full shrink-0" 
                          style={{ backgroundColor: item.subject.color }}
                        />
                        <h4 className="text-xs font-bold text-slate-800">
                          {item.subject.name}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {item.schedule.type.toUpperCase()} • {item.schedule.classroom || 'Aula a confirmar'}
                      </p>
                      {item.subject.teacher && (
                        <p className="text-[10px] text-slate-400 italic">
                          Docente: {item.subject.teacher}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-white text-indigo-700 border border-slate-200 shadow-xs">
                        {item.schedule.startTime} - {item.schedule.endTime}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Próximos Parciales y Entregas */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-rose-500" />
                <h2 className="text-sm font-bold text-slate-800">Próximos Parciales</h2>
              </div>
              <button
                onClick={onNavigateToCalendar}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
              >
                Ver Calendario <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {upcomingExams.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">No hay parciales programados próximos.</p>
              ) : (
                upcomingExams.map((exam) => {
                  const subject = subjects.find(s => s.id === exam.subjectId);
                  const daysLeft = getDaysDiff(exam.date);
                  const isUrgent = daysLeft <= 7;

                  return (
                    <div 
                      key={exam.id}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/60 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-2 h-2 rounded-full shrink-0" 
                            style={{ backgroundColor: subject?.color || '#4f46e5' }}
                          />
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {exam.title}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {subject?.name} • {exam.date} ({exam.time})
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                          isUrgent 
                            ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                            : 'bg-slate-200 text-slate-700'
                        }`}>
                          {daysLeft === 0 ? '¡HOY!' : daysLeft === 1 ? 'MAÑANA' : `${daysLeft} días`}
                        </span>
                        <div className="text-[10px] text-slate-500 font-medium mt-1">
                          Meta: {exam.targetGrade}/10
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Tareas Pendientes (7 cols) */}
        <div className="lg:col-span-7">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <span>Selección Inteligente de Tareas</span>
                    <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200">
                      {pendingTasks.length} pendientes
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Priorizadas por: fecha límite, dificultad, dominio de tema y cercanía a examen
                  </p>
                </div>

                {/* Sorting switch */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                  <button
                    onClick={() => setSortMode('smart')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      sortMode === 'smart' 
                        ? 'bg-white text-indigo-700 shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Inteligente
                  </button>
                  <button
                    onClick={() => setSortMode('dueDate')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      sortMode === 'dueDate' 
                        ? 'bg-white text-indigo-700 shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Fecha
                  </button>
                  <button
                    onClick={() => setSortMode('difficulty')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                      sortMode === 'difficulty' 
                        ? 'bg-white text-indigo-700 shadow-xs' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Dificultad
                  </button>
                  <button
                    onClick={() => setShowCompletedTasks(!showCompletedTasks)}
                    className="px-2.5 py-1 rounded-lg font-bold text-slate-500 hover:text-indigo-700"
                  >
                    {showCompletedTasks ? 'Ocultar terminadas' : `Terminadas (${completedTodayTasks.length})`}
                  </button>
                </div>
              </div>

              {/* Task list */}
              <div className="mt-4 space-y-3">
                {sortedTasks.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                    <p className="text-sm font-bold text-slate-800">¡Excelente! Terminaste tus tareas pendientes de hoy</p>
                    <p className="text-xs text-slate-400">Podés descansar o repasar el Banco de Ejercicios.</p>
                  </div>
                ) : (
                  [...sortedTasks, ...(showCompletedTasks ? completedTodayTasks : [])].map((task) => {
                    const subject = subjects.find(s => s.id === task.subjectId);
                    const isCritical = task.priorityCategory === 'critical';
                    const isHigh = task.priorityCategory === 'high';

                    return (
                      <div 
                        key={task.id}
                        className={`p-4 rounded-2xl border transition-all flex items-start gap-3 group ${
                          isCritical 
                            ? 'bg-rose-50/50 border-rose-200' 
                            : isHigh 
                            ? 'bg-indigo-50/40 border-indigo-200'
                            : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-50'
                        }`}
                      >
                        <button
                          onClick={() => onToggleTask(task.id)}
                          className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0"
                          title="Marcar como completada"
                        >
                          {task.completed
                            ? <CheckCircle className="w-4 h-4 text-emerald-600" />
                            : <Circle className="w-4 h-4" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span 
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white"
                              style={{ backgroundColor: subject?.color || '#64748b' }}
                            >
                              {subject?.name.split(' ')[0] || 'Materia'}
                            </span>

                            {isCritical && (
                              <span className="text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 px-1.5 py-0.2 rounded">
                                Urgente & Crítico
                              </span>
                            )}

                            {isHigh && (
                              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded">
                                Alta Prioridad
                              </span>
                            )}

                            <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.estimatedHours}h
                            </span>
                          </div>

                          <h3 className="text-xs font-bold text-slate-800 mt-1.5 leading-snug">
                            {task.title}
                          </h3>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          {task.priorityReason && (
                            <div className="mt-2 text-[10px] font-semibold text-indigo-700 flex items-center gap-1">
                              <TrendingUp className="w-3 h-3 text-cyan-600" />
                              {task.priorityReason}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingTask({ ...task })}
                            title="Editar tarea"
                            className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            title="Eliminar tarea"
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        {currentUser.permissions.canUseStudyMode && !task.completed && (
                          <button
                            onClick={() => onStartStudyWithTopic(task.subjectId, task.title)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 shrink-0 self-center"
                            title="Iniciar sesión de estudio con esta tarea"
                          >
                            <Timer className="w-4 h-4" />
                          </button>
                        )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 mt-4">
              <span>Organizado para prevenir la saturación cognitiva</span>
              <button
                onClick={handleReorganize}
                className="text-indigo-600 font-bold hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Adaptar plan a mi ritmo
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <section className="w-full max-w-lg space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-800">Editar tarea</h2>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-700" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </header>
            <label className="block text-xs font-semibold text-slate-600">
              Materia
              <select value={editingTask.subjectId} onChange={event => setEditingTask({ ...editingTask, subjectId: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Título
              <input value={editingTask.title} onChange={event => setEditingTask({ ...editingTask, title: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Descripción
              <textarea value={editingTask.description || ''} onChange={event => setEditingTask({ ...editingTask, description: event.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-slate-600">
                Fecha límite
                <input type="date" value={editingTask.dueDate} onChange={event => setEditingTask({ ...editingTask, dueDate: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Horas
                <input type="number" min="0.25" step="0.25" value={editingTask.estimatedHours} onChange={event => setEditingTask({ ...editingTask, estimatedHours: Number(event.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm" />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Tipo
                <select value={editingTask.type} onChange={event => setEditingTask({ ...editingTask, type: event.target.value as Task['type'] })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm">
                  <option value="study">Estudio</option>
                  <option value="exercise">Ejercicio</option>
                  <option value="homework">Entrega</option>
                  <option value="review">Repaso</option>
                  <option value="exam_prep">Preparar examen</option>
                </select>
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button onClick={() => setEditingTask(null)} className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">Cancelar</button>
              <button onClick={handleSaveTask} disabled={!editingTask.title.trim() || !editingTask.dueDate} className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white disabled:opacity-50">Guardar cambios</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
};
