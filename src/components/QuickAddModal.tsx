import React, { useState } from 'react';
import { Subject, Task, Exam } from '../types';
import { X } from 'lucide-react';

interface QuickAddModalProps {
  subjects: Subject[];
  onClose: () => void;
  onAddTask: (task: Task) => void;
  onAddExam: (exam: Exam) => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  subjects,
  onClose,
  onAddTask,
  onAddExam
}) => {
  const [tab, setTab] = useState<'task' | 'exam'>('task');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubjectId, setTaskSubjectId] = useState(subjects[0]?.id || '');
  const [taskDueDate, setTaskDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskHours, setTaskHours] = useState(2.0);
  const [taskType, setTaskType] = useState<Task['type']>('study');

  const [examTitle, setExamTitle] = useState('');
  const [examSubjectId, setExamSubjectId] = useState(subjects[0]?.id || '');
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('09:00');
  const [examTargetGrade, setExamTargetGrade] = useState(8);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (tab === 'task') {
      if (!taskTitle.trim()) return;
      const newTask: Task = {
        id: `task-${Date.now()}`,
        subjectId: taskSubjectId,
        title: taskTitle.trim(),
        dueDate: taskDueDate,
        estimatedHours: taskHours,
        completed: false,
        type: taskType
      };
      onAddTask(newTask);
      onClose();
    } else {
      if (!examTitle.trim() || !examDate) return;
      const newExam: Exam = {
        id: `exam-${Date.now()}`,
        subjectId: examSubjectId,
        title: examTitle.trim(),
        type: 'parcial',
        date: examDate,
        time: examTime,
        targetGrade: examTargetGrade,
        unitsIncluded: []
      };
      onAddExam(newExam);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTab('task')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                tab === 'task' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              + Nueva Tarea
            </button>
            <button
              onClick={() => setTab('exam')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                tab === 'exam' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              + Nuevo Parcial
            </button>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'task' ? (
            <>
              <div>
                <label className="text-xs text-slate-600 block mb-1">Materia</label>
                <select
                  value={taskSubjectId}
                  onChange={e => setTaskSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                >
                  {subjects.length === 0 && (
                    <option value="">No hay materias disponibles</option>
                  )}
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">¿Qué vas a hacer?</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={e => setTaskTitle(e.target.value)}
                  placeholder="Ej: Resolver 3 ejercicios de Teorema de Gauss"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 block mb-1">Fecha Límite</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={e => setTaskDueDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 block mb-1">Tiempo Estimado (hs)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="6"
                    value={taskHours}
                    onChange={e => setTaskHours(parseFloat(e.target.value) || 1)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Tipo de Tarea</label>
                <select
                  value={taskType}
                  onChange={e => setTaskType(e.target.value as Task['type'])}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                >
                  <option value="study">Estudio de Teoría</option>
                  <option value="exercise">Resolución de Ejercicios</option>
                  <option value="homework">Trabajo Práctico / Entrega</option>
                  <option value="review">Repaso Espaciado</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-xs text-slate-600 block mb-1">Materia</label>
                <select
                  value={examSubjectId}
                  onChange={e => setExamSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Título del Parcial / Final</label>
                <input
                  type="text"
                  value={examTitle}
                  onChange={e => setExamTitle(e.target.value)}
                  placeholder="Ej: 1° Parcial: Circuitos en Corriente Alterna"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-600 block mb-1">Fecha</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={e => setExamDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-600 block mb-1">Horario</label>
                  <input
                    type="time"
                    value={examTime}
                    onChange={e => setExamTime(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Objetivo de nota (1-10)</label>
                <input
                  type="number"
                  min="4"
                  max="10"
                  value={examTargetGrade}
                  onChange={e => setExamTargetGrade(parseInt(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
