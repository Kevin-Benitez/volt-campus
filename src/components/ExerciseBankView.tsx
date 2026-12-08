import React, { useState } from 'react';
import { Subject, Exercise, ExerciseStatus, ExerciseDifficulty, User } from '../types';
import { 
  FileSpreadsheet, 
  Search, 
  Plus, 
  X,
  Pencil,
  Trash2
} from 'lucide-react';

interface ExerciseBankViewProps {
  currentUser: User;
  subjects: Subject[];
  exercises: Exercise[];
  onUpdateExercises: (exercises: Exercise[]) => void;
  selectedSubjectId?: string;
}

export const ExerciseBankView: React.FC<ExerciseBankViewProps> = ({
  currentUser,
  subjects,
  exercises,
  onUpdateExercises,
  selectedSubjectId
}) => {
  const [filterSubjectId, setFilterSubjectId] = useState<string>(selectedSubjectId || 'all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(null);
  const [newSubjectId, setNewSubjectId] = useState<string>(subjects[0]?.id || '');
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newStatement, setNewStatement] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<ExerciseDifficulty>('medium');
  const [newSolutionNotes, setNewSolutionNotes] = useState('');
  const [newStatus, setNewStatus] = useState<ExerciseStatus>('unsolved');

  const canAddExercises = currentUser.role === 'admin' || currentUser.permissions.canAddExercises;

  const filtered = exercises.filter(ex => {
    if (filterSubjectId !== 'all' && ex.subjectId !== filterSubjectId) return false;
    if (filterStatus !== 'all' && ex.status !== filterStatus) return false;
    if (filterDifficulty !== 'all' && ex.difficulty !== filterDifficulty) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q) ||
        ex.statement.toLowerCase().includes(q) ||
        (ex.solutionNotes && ex.solutionNotes.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleUpdateStatus = (exerciseId: string, newStatus: ExerciseStatus) => {
    const updated = exercises.map(ex => {
      if (ex.id !== exerciseId) return ex;
      if (ex.status === newStatus) return ex;
      return {
        ...ex,
        status: newStatus,
        timesSolved: newStatus === 'solved_alone' || newStatus === 'mastered_multiple' ? ex.timesSolved + 1 : ex.timesSolved,
        lastSolvedAt: new Date().toISOString().split('T')[0]
      };
    });
    onUpdateExercises(updated);
  };

  const handleSaveExercise = () => {
    if (!newTitle.trim() || !newStatement.trim()) return;

    const previousExercise = exercises.find(exercise => exercise.id === editingExerciseId);
    const updatedExercise: Exercise = {
      id: editingExerciseId || `ex-${Date.now()}`,
      subjectId: newSubjectId,
      studentId: currentUser.id,
      code: newCode.trim() || `Ej. ${exercises.length + 1}`,
      title: newTitle.trim(),
      statement: newStatement.trim(),
      difficulty: newDifficulty,
      status: newStatus,
      timesSolved: previousExercise
        ? previousExercise.timesSolved
        : newStatus === 'solved_alone' || newStatus === 'mastered_multiple' ? 1 : 0,
      solutionNotes: newSolutionNotes.trim(),
      createdAt: previousExercise?.createdAt || new Date().toISOString().split('T')[0],
      lastSolvedAt: previousExercise?.lastSolvedAt
    };

    onUpdateExercises(editingExerciseId
      ? exercises.map(exercise => exercise.id === editingExerciseId ? updatedExercise : exercise)
      : [updatedExercise, ...exercises]);
    setShowAddModal(false);
    setEditingExerciseId(null);
    setNewTitle('');
    setNewCode('');
    setNewStatement('');
    setNewSolutionNotes('');
  };

  const handleEditExercise = (exercise: Exercise) => {
    setEditingExerciseId(exercise.id);
    setNewSubjectId(exercise.subjectId);
    setNewCode(exercise.code);
    setNewTitle(exercise.title);
    setNewStatement(exercise.statement);
    setNewDifficulty(exercise.difficulty);
    setNewSolutionNotes(exercise.solutionNotes || '');
    setNewStatus(exercise.status);
    setShowAddModal(true);
  };

  const handleDeleteExercise = (exerciseId: string) => {
    if (window.confirm('¿Eliminar este ejercicio del banco?')) {
      onUpdateExercises(exercises.filter(exercise => exercise.id !== exerciseId));
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Banco de Ejercicios y Seguimiento</h1>
            <p className="text-xs text-slate-500">
              Registrá enunciados, resoluciones paso a paso y tu nivel de autonomía
            </p>
          </div>
        </div>

        {canAddExercises && (
          <button
            onClick={() => {
              setEditingExerciseId(null);
              setNewCode('');
              setNewTitle('');
              setNewStatement('');
              setNewSolutionNotes('');
              setNewStatus('unsolved');
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Cargar Nuevo Ejercicio</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por tema, enunciado o fórmula..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          <select
            value={filterSubjectId}
            onChange={e => setFilterSubjectId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">Todas las Materias</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">Todos los Estados</option>
            <option value="unsolved">🔴 Sin resolver</option>
            <option value="attempted">🟠 Intentado</option>
            <option value="with_help">🟡 Resuelto con ayuda</option>
            <option value="solved_alone">🟢 Resuelto sola</option>
            <option value="mastered_multiple">⭐ Dominado</option>
          </select>

          <select
            value={filterDifficulty}
            onChange={e => setFilterDifficulty(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-semibold focus:outline-none"
          >
            <option value="all">Toda Dificultad</option>
            <option value="easy">Fácil</option>
            <option value="medium">Media</option>
            <option value="hard">Difícil</option>
          </select>
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs bg-white border border-slate-200 rounded-3xl">
            No se encontraron ejercicios con los filtros seleccionados.
          </div>
        ) : (
          filtered.map(ex => {
            const subject = subjects.find(s => s.id === ex.subjectId);
            return (
              <div 
                key={ex.id}
                className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3 hover:shadow-md transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span 
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: subject?.color || '#475569' }}
                    >
                      {subject?.name.split(' ')[0]}
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      {ex.code}
                    </span>
                    <h3 className="text-xs font-bold text-slate-800">{ex.title}</h3>
                    <span className={`text-[10px] px-2 py-0.2 rounded-md font-bold ${
                      ex.difficulty === 'hard' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      ex.difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {ex.difficulty.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-right shrink-0 text-xs text-slate-500 font-medium">
                    <span>Resuelto: <strong className="text-slate-800">{ex.timesSolved} veces</strong></span>
                    <button onClick={() => handleEditExercise(ex)} title="Editar ejercicio" className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDeleteExercise(ex.id)} title="Eliminar ejercicio" className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/70">
                  {ex.statement}
                </p>

                {ex.solutionNotes && (
                  <p className="text-[11px] text-slate-600 bg-amber-50/50 p-3 rounded-xl border border-amber-200/80 italic">
                    💡 Procedimiento clave: {ex.solutionNotes}
                  </p>
                )}

                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 font-bold">
                    Clasificación de autonomía:
                  </span>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 flex-wrap">
                    {[
                      { id: 'unsolved', label: 'Sin resolver' },
                      { id: 'attempted', label: 'Intentado' },
                      { id: 'with_help', label: 'Con ayuda' },
                      { id: 'solved_alone', label: 'Sola' },
                      { id: 'mastered_multiple', label: 'Dominado ⭐' }
                    ].map(st => (
                      <button
                        key={st.id}
                        onClick={() => handleUpdateStatus(ex.id, st.id as ExerciseStatus)}
                        className={`px-3 py-1 rounded-xl text-[10px] font-bold transition-all ${
                          ex.status === st.id
                            ? st.id === 'mastered_multiple'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : st.id === 'solved_alone'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : st.id === 'with_help'
                              ? 'bg-blue-600 text-white shadow-xs'
                              : st.id === 'attempted'
                              ? 'bg-orange-500 text-white shadow-xs'
                              : 'bg-rose-600 text-white shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">{editingExerciseId ? 'Editar Ejercicio' : 'Cargar Nuevo Ejercicio al Banco'}</h3>
              <button onClick={() => {
                setShowAddModal(false);
                setEditingExerciseId(null);
              }} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">Materia</label>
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
                <label className="text-xs text-slate-600 block mb-1">Código / Referencia</label>
                <input
                  type="text"
                  value={newCode}
                  onChange={e => setNewCode(e.target.value)}
                  placeholder="Ej: Guía 4 - Ej. 12"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">Título / Tema</label>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Ej: Circuito RLC subamortiguado con fuente escalón"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">Enunciado del problema</label>
              <textarea
                value={newStatement}
                onChange={e => setNewStatement(e.target.value)}
                rows={3}
                placeholder="Pegá el enunciado completo del ejercicio..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-600 block mb-1">Dificultad</label>
                <select
                  value={newDifficulty}
                  onChange={e => setNewDifficulty(e.target.value as ExerciseDifficulty)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                >
                  <option value="easy">Fácil</option>
                  <option value="medium">Media</option>
                  <option value="hard">Difícil</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-600 block mb-1">Estado inicial</label>
                <select
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value as ExerciseStatus)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                >
                  <option value="unsolved">🔴 Sin resolver</option>
                  <option value="attempted">🟠 Intentado</option>
                  <option value="with_help">🟡 Resuelto con ayuda</option>
                  <option value="solved_alone">🟢 Resuelto sola</option>
                  <option value="mastered_multiple">⭐ Dominado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">Notas de resolución / Procedimiento</label>
              <textarea
                value={newSolutionNotes}
                onChange={e => setNewSolutionNotes(e.target.value)}
                rows={2}
                placeholder="Fórmula clave aplicada o cómo evitar trabarse..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingExerciseId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveExercise}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                {editingExerciseId ? 'Guardar cambios' : 'Guardar Ejercicio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
