import React, { useState } from 'react';
import { 
  Subject, 
  Exam, 
  Task, 
  StudyPlanDayTask, 
  AppSettings,
  User 
} from '../types';
import { generateSmartExamPlan, rebalancePendingTasks } from '../utils/smartPlanner';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Sparkles, 
  Flame, 
  X,
  Target
} from 'lucide-react';

interface CalendarViewProps {
  currentUser: User;
  subjects: Subject[];
  exams: Exam[];
  tasks: Task[];
  studyPlan: StudyPlanDayTask[];
  settings: AppSettings;
  onUpdateStudyPlan: (plan: StudyPlanDayTask[]) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onTogglePlanTask: (planTaskId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  currentUser,
  subjects,
  exams,
  tasks,
  studyPlan,
  settings,
  onUpdateStudyPlan,
  onUpdateTasks,
  onTogglePlanTask
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [showPlannerModal, setShowPlannerModal] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string>(exams[0]?.id || '');
  const [customMaxHours, setCustomMaxHours] = useState<number>(settings.maxDailyStudyHours);
  const [plannerFeedback, setPlannerFeedback] = useState<string | null>(null);

  const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const dayKeys = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'] as const;

  const handleRunSmartDistribution = () => {
    const exam = exams.find(e => e.id === selectedExamId);
    if (!exam) return;
    const subject = subjects.find(s => s.id === exam.subjectId);
    if (!subject) return;

    const generatedPlan = generateSmartExamPlan(exam, subject, customMaxHours);
    const otherExamPlans = studyPlan.filter(p => p.examId !== exam.id);
    const updatedPlan = [...otherExamPlans, ...generatedPlan];
    onUpdateStudyPlan(updatedPlan);

    const newTasks: Task[] = generatedPlan.map(p => ({
      id: `task-from-${p.id}`,
      subjectId: p.subjectId,
      studentId: currentUser.id,
      title: `[Parcial ${subject.name.split(' ')[0]}] ${p.topicTitle}`,
      description: `Meta: ${p.targetExerciseCount} ejercicios prácticos (${p.estimatedMinutes} min)`,
      dueDate: p.date,
      estimatedHours: Number((p.estimatedMinutes / 60).toFixed(1)),
      completed: false,
      type: p.taskType === 'mock_exam' ? 'exam_prep' : 'study',
      examId: exam.id
    }));

    const nonExamTasks = tasks.filter(t => t.examId !== exam.id);
    onUpdateTasks([...nonExamTasks, ...newTasks]);

    setShowPlannerModal(false);
    setPlannerFeedback(
      `¡Plan inteligente generado! Se distribuyeron ${generatedPlan.length} sesiones de estudio entre hoy y la fecha del parcial, con un tope estricto de ${customMaxHours} horas por día.`
    );
    setTimeout(() => setPlannerFeedback(null), 8000);
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {plannerFeedback && (
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
            <span className="font-semibold">{plannerFeedback}</span>
          </div>
          <button onClick={() => setPlannerFeedback(null)} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Calendario Académico Inteligente</h1>
            <p className="text-xs text-slate-500">Organización visual y distribución realista de estudio</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            {(['day', 'week', 'month'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === mode
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {mode === 'day' && 'Día'}
                {mode === 'week' && 'Semana'}
                {mode === 'month' && 'Mes'}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowPlannerModal(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Planificar Parcial</span>
          </button>
        </div>
      </div>

      {/* VISTA 1: DÍA */}
      {viewMode === 'day' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Bloques Horarios de Hoy
            </h2>
            <span className="text-xs text-slate-400 font-mono">07:00 a 22:00 hs</span>
          </div>

          <div className="space-y-2 mt-4">
            {['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].map(hour => {
              const classesInSlot = subjects.flatMap(s => 
                s.schedules.filter(sch => sch.startTime.startsWith(hour.slice(0, 2)))
                  .map(sch => ({ subject: s, schedule: sch }))
              );
              const planTasksToday = studyPlan.filter(p => p.date === todayStr);

              return (
                <div key={hour} className="flex items-start gap-4 p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-50 transition-colors">
                  <span className="text-xs font-mono font-bold text-slate-500 w-12 shrink-0 pt-0.5">
                    {hour}
                  </span>
                  <div className="flex-1 space-y-2">
                    {classesInSlot.length > 0 ? (
                      classesInSlot.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-xl border flex items-center justify-between text-xs bg-white shadow-xs" style={{ borderColor: item.subject.color }}>
                          <div>
                            <span className="font-bold text-slate-800">{item.subject.name}</span>
                            <span className="text-slate-500 ml-2">({item.schedule.type.toUpperCase()} • {item.schedule.classroom})</span>
                          </div>
                          <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                            {item.schedule.startTime} - {item.schedule.endTime}
                          </span>
                        </div>
                      ))
                    ) : hour === '16:00' && planTasksToday.length > 0 ? (
                      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                          <span className="font-bold text-indigo-900">Bloque de Estudio Inteligente: {planTasksToday[0].topicTitle}</span>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-indigo-700">{planTasksToday[0].estimatedMinutes} min</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Espacio disponible para estudio flexible o descanso</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISTA 2: SEMANA */}
      {viewMode === 'week' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm overflow-x-auto">
          <div className="grid grid-cols-7 gap-3 min-w-[800px]">
            {dayKeys.map((dayKey, idx) => {
              const dayClasses = subjects.flatMap(s => 
                s.schedules.filter(sch => sch.day === dayKey).map(sch => ({ subject: s, schedule: sch }))
              );

              return (
                <div key={dayKey} className="rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col min-h-[380px] overflow-hidden">
                  <div className="p-2.5 border-b border-slate-200/80 bg-white text-center">
                    <p className="text-xs font-bold text-slate-800">{daysOfWeek[idx]}</p>
                    <span className="text-[10px] text-slate-400 capitalize">{dayKey}</span>
                  </div>

                  <div className="p-2 flex-1 space-y-2 overflow-y-auto">
                    {dayClasses.map((item, cIdx) => (
                      <div 
                        key={cIdx} 
                        className="p-2.5 rounded-xl text-[11px] border bg-white shadow-xs"
                        style={{ borderColor: `${item.subject.color}60` }}
                      >
                        <p className="font-bold text-slate-800 truncate">{item.subject.name.split(' ')[0]}</p>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {item.schedule.startTime} - {item.schedule.endTime}
                        </p>
                        <p className="text-[9px] text-slate-400 truncate mt-0.5">{item.schedule.classroom}</p>
                      </div>
                    ))}

                    {studyPlan.slice(0, 2).map((item, pIdx) => (
                      <div 
                        key={pIdx}
                        className="p-2 rounded-xl bg-indigo-50 border border-indigo-200 text-[10px] space-y-1"
                      >
                        <div className="flex items-center gap-1 text-indigo-800 font-bold truncate">
                          <Sparkles className="w-2.5 h-2.5 text-cyan-600 shrink-0" />
                          <span className="truncate">{item.topicTitle.split(':')[1] || item.topicTitle}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-500 font-mono text-[9px]">
                          <span>{item.estimatedMinutes}m</span>
                          <span>{item.targetExerciseCount} ejs</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Domingo */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/30 flex flex-col min-h-[380px] overflow-hidden">
              <div className="p-2.5 border-b border-slate-200/80 bg-white text-center">
                <p className="text-xs font-bold text-slate-500">Domingo</p>
                <span className="text-[10px] text-slate-400">Descanso</span>
              </div>
              <div className="p-4 flex-1 flex flex-col items-center justify-center text-center text-slate-400 text-xs">
                ☕ Día de recuperación mental y preparación semanal
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VISTA 3: MES */}
      {viewMode === 'month' && (
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500" />
              Cronograma de Parciales y Entregas
            </h2>
            <span className="text-xs text-slate-500 font-medium">Diciembre 2026</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {exams.map(exam => {
              const subject = subjects.find(s => s.id === exam.subjectId);
              return (
                <div 
                  key={exam.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 hover:bg-slate-100/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span 
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: subject?.color || '#4f46e5' }}
                    >
                      {subject?.name.split(' ')[0]}
                    </span>
                    <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                      {exam.date}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold text-slate-800">{exam.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-1">Horario: {exam.time} • {exam.classroom || 'Aula Magna'}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-600">
                      <span>Meta de nota:</span>
                      <strong className="text-emerald-600">{exam.targetGrade}/10</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedExamId(exam.id);
                      setShowPlannerModal(true);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Auto-distribuir estudio
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SMART EXAM PLANNER MODAL */}
      {showPlannerModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Planificador Inteligente de Parcial</h3>
                  <p className="text-xs text-slate-500">Distribución automática realista sin sobrecarga</p>
                </div>
              </div>
              <button onClick={() => setShowPlannerModal(false)} className="text-slate-400 hover:text-slate-700 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-900 space-y-1">
              <p className="font-bold text-indigo-800 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" /> Principio 3: Planificación Realista
              </p>
              <p className="text-slate-600 leading-relaxed">
                Si agregás un parcial dentro de X días, Volt distribuye automáticamente los temas pendientes entre esos días. <strong>Nunca asignará 8 horas de estudio si solamente tenés {customMaxHours} horas disponibles.</strong>
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Seleccioná el Parcial a preparar:
              </label>
              <select
                value={selectedExamId}
                onChange={e => setSelectedExamId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              >
                {exams.map(exam => {
                  const subject = subjects.find(s => s.id === exam.subjectId);
                  return (
                    <option key={exam.id} value={exam.id}>
                      {subject?.name} — {exam.title} ({exam.date})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-slate-700">
                  Límite máximo de estudio diario disponible:
                </label>
                <span className="text-xs font-mono font-bold text-emerald-600">
                  {customMaxHours} horas / día
                </span>
              </div>
              <input
                type="range"
                min="1.5"
                max="6"
                step="0.5"
                value={customMaxHours}
                onChange={e => setCustomMaxHours(parseFloat(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowPlannerModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleRunSmartDistribution}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Distribuir Temas Automáticamente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
