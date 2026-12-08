import React, { useState } from 'react';
import { 
  Subject, 
  Exam, 
  Exercise, 
  AppSettings,
  User 
} from '../types';
import { 
  Target, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Plus, 
  X,
  Pencil,
  Trash2
} from 'lucide-react';

interface ExamsViewProps {
  currentUser: User;
  exams: Exam[];
  subjects: Subject[];
  exercises: Exercise[];
  settings: AppSettings;
  onUpdateExams: (exams: Exam[]) => void;
  onPlanExam: (examId: string) => void;
  onNavigateToExercises: (subjectId: string) => void;
}

export const ExamsView: React.FC<ExamsViewProps> = ({
  currentUser,
  exams,
  subjects,
  exercises,
  settings,
  onUpdateExams,
  onPlanExam,
  onNavigateToExercises
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id || '');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('09:00');
  const [newTargetGrade, setNewTargetGrade] = useState(8);
  const [newNotes, setNewNotes] = useState('');
  const [newType, setNewType] = useState<Exam['type']>('parcial');
  const [newClassroom, setNewClassroom] = useState('');
  const [newUnits, setNewUnits] = useState('');

  const getDaysLeft = (dateStr: string) => {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return Math.ceil((d.getTime() - n.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleSaveExam = () => {
    if (!newTitle.trim() || !newDate) return;

    const previousExam = exams.find(exam => exam.id === editingExamId);
    const updatedExam: Exam = {
      id: editingExamId || `exam-${Date.now()}`,
      subjectId: newSubjectId,
      studentId: currentUser.id,
      title: newTitle.trim(),
      type: newType,
      date: newDate,
      time: newTime,
      classroom: newClassroom.trim() || undefined,
      targetGrade: Math.min(10, Math.max(1, newTargetGrade)),
      unitsIncluded: newUnits.split(',').map(unit => unit.trim()).filter(Boolean),
      actualGrade: previousExam?.actualGrade,
      preparationNotes: newNotes.trim()
    };

    onUpdateExams(editingExamId
      ? exams.map(exam => exam.id === editingExamId ? updatedExam : exam)
      : [...exams, updatedExam]);
    setShowAddModal(false);
    setEditingExamId(null);
    setNewTitle('');
    setNewDate('');
    setNewClassroom('');
    setNewUnits('');
    setNewNotes('');
  };

  const handleEditExam = (exam: Exam) => {
    setEditingExamId(exam.id);
    setNewSubjectId(exam.subjectId);
    setNewTitle(exam.title);
    setNewType(exam.type);
    setNewDate(exam.date);
    setNewTime(exam.time);
    setNewClassroom(exam.classroom || '');
    setNewTargetGrade(exam.targetGrade);
    setNewUnits(exam.unitsIncluded.join(', '));
    setNewNotes(exam.preparationNotes || '');
    setShowAddModal(true);
  };

  const handleDeleteExam = (examId: string) => {
    if (window.confirm('¿Eliminar este examen y su planificación asociada?')) {
      onUpdateExams(exams.filter(exam => exam.id !== examId));
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Centro de Preparación de Parciales</h1>
            <p className="text-xs text-slate-500">Diagnóstico de dominio, temas a reforzar y cuenta regresiva</p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditingExamId(null);
            setNewTitle('');
            setNewDate('');
            setNewClassroom('');
            setNewUnits('');
            setNewNotes('');
            setNewType('parcial');
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Parcial o TP</span>
        </button>
      </div>

      {/* Exams Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {exams.map(exam => {
          const subject = subjects.find(s => s.id === exam.subjectId);
          const daysLeft = getDaysLeft(exam.date);
          const isUrgent = daysLeft <= 7;

          const allTopics = subject?.syllabus.flatMap(u => u.topics) || [];
          const masteredTopics = allTopics.filter(t => t.mastery === 'mastered');
          const toReinforceTopics = allTopics.filter(t => t.needsReinforcement || t.mastery === 'studying');

          const subjectExercises = exercises.filter(e => e.subjectId === exam.subjectId);
          const solvedExercises = subjectExercises.filter(e => e.status === 'solved_alone' || e.status === 'mastered_multiple');
          const pendingExercises = subjectExercises.filter(e => e.status !== 'solved_alone' && e.status !== 'mastered_multiple');

          const topicScore = allTopics.length > 0 ? (masteredTopics.length / allTopics.length) * 50 : 25;
          const exerciseScore = subjectExercises.length > 0 ? (solvedExercises.length / subjectExercises.length) * 50 : 25;
          const preparationIndex = Math.min(100, Math.round(topicScore + exerciseScore));

          return (
            <div 
              key={exam.id}
              className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="p-6 border-b border-slate-100 bg-slate-50/60 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: subject?.color || '#4f46e5' }}
                    />
                    <span className="text-xs font-bold text-slate-700">
                      {subject?.name}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800 tracking-tight">
                    {exam.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{exam.date} • {exam.time} hs</span>
                    {exam.classroom && <span>• {exam.classroom}</span>}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className={`px-3 py-1 rounded-xl text-xs font-mono font-bold border ${
                    isUrgent 
                      ? 'bg-rose-50 text-rose-700 border-rose-200' 
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}>
                    {daysLeft === 0 ? '¡RINDE HOY!' : daysLeft === 1 ? 'MAÑANA' : `${daysLeft} días restantes`}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1.5 font-medium">
                    Meta de nota: <strong className="text-emerald-600">{exam.targetGrade}/10</strong>
                  </div>
                  <div className="mt-2 flex justify-end gap-1">
                    <button onClick={() => handleEditExam(exam)} title="Editar examen" className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDeleteExam(exam.id)} title="Eliminar examen" className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1">
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5 font-bold">
                    <span className="text-slate-700">Índice de Preparación Conceptual</span>
                    <span className={`font-mono ${
                      preparationIndex >= 75 ? 'text-emerald-600' :
                      preparationIndex >= 50 ? 'text-amber-600' :
                      'text-rose-600'
                    }`}>
                      {preparationIndex}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        preparationIndex >= 75 ? 'bg-emerald-500' :
                        preparationIndex >= 50 ? 'bg-amber-500' :
                        'bg-rose-500'
                      }`}
                      style={{ width: `${preparationIndex}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Dominados ({masteredTopics.length})</span>
                    </div>
                    {masteredTopics.length > 0 ? (
                      <ul className="text-[11px] text-slate-600 space-y-0.5">
                        {masteredTopics.slice(0, 2).map(t => (
                          <li key={t.id} className="truncate">• {t.title}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[10px] text-slate-400">Sin temas dominados aún</p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-rose-800 font-bold">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>A Reforzar ({toReinforceTopics.length})</span>
                    </div>
                    {toReinforceTopics.length > 0 ? (
                      <ul className="text-[11px] text-slate-600 space-y-0.5">
                        {toReinforceTopics.slice(0, 2).map(t => (
                          <li key={t.id} className="truncate text-rose-700">• {t.title}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[10px] text-emerald-600">¡Todo al día!</p>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800">Ejercitación Práctica</span>
                    <p className="text-[11px] text-slate-500">
                      {solvedExercises.length} resueltos sola / {pendingExercises.length} pendientes
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigateToExercises(exam.subjectId)}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                  >
                    Ver Banco &rarr;
                  </button>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Distribución inteligente activa</span>
                <button
                  onClick={() => onPlanExam(exam.id)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1.5 shadow-sm shadow-indigo-600/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Distribuir en Calendario</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">{editingExamId ? 'Editar Parcial o Entrega' : 'Agregar Nuevo Parcial o Entrega'}</h3>
              <button onClick={() => {
                setShowAddModal(false);
                setEditingExamId(null);
              }} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Materia</label>
              <select
                value={newSubjectId}
                onChange={e => setNewSubjectId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Tipo</label>
              <select value={newType} onChange={event => setNewType(event.target.value as Exam['type'])} className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800">
                <option value="parcial">Parcial</option>
                <option value="recuperatorio">Recuperatorio</option>
                <option value="final">Final</option>
                <option value="tp">Trabajo práctico</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Título del examen / TP</label>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Ej: 2° Parcial: Campos Magnéticos"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Fecha</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Horario</label>
                <input
                  type="time"
                  value={newTime}
                  onChange={e => setNewTime(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Aula (opcional)</label>
              <input value={newClassroom} onChange={event => setNewClassroom(event.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800" />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Unidades incluidas (separadas por coma)</label>
              <input value={newUnits} onChange={event => setNewUnits(event.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800" />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Objetivo de nota (1 al 10)</label>
              <input
                type="number"
                min="4"
                max="10"
                value={newTargetGrade}
                onChange={e => setNewTargetGrade(parseInt(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingExamId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveExam}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                {editingExamId ? 'Guardar cambios' : 'Guardar Examen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
