import React, { useState } from 'react';
import { Subject, FrequentError, User } from '../types';
import { 
  AlertTriangle, 
  Search, 
  Plus, 
  X, 
  Lightbulb,
  Pencil,
  Trash2
} from 'lucide-react';

interface FrequentErrorsViewProps {
  currentUser: User;
  subjects: Subject[];
  errors: FrequentError[];
  onUpdateErrors: (errors: FrequentError[]) => void;
  selectedSubjectId?: string;
}

export const FrequentErrorsView: React.FC<FrequentErrorsViewProps> = ({
  currentUser,
  subjects,
  errors,
  onUpdateErrors,
  selectedSubjectId
}) => {
  const [filterSubjectId, setFilterSubjectId] = useState<string>(selectedSubjectId || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingErrorId, setEditingErrorId] = useState<string | null>(null);

  const [newSubjectId, setNewSubjectId] = useState<string>(subjects[0]?.id || '');
  const [newTopic, setNewTopic] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newWhyItHappened, setNewWhyItHappened] = useState('');
  const [newHowToSolve, setNewHowToSolve] = useState('');
  const [newKeyFormulas, setNewKeyFormulas] = useState('');
  const [newSeverity, setNewSeverity] = useState<'critical' | 'medium' | 'low'>('critical');

  const canLogErrors = currentUser.role === 'admin' || currentUser.permissions.canLogErrors;

  const filtered = errors.filter(err => {
    if (filterSubjectId !== 'all' && err.subjectId !== filterSubjectId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        err.title.toLowerCase().includes(q) ||
        err.topic.toLowerCase().includes(q) ||
        err.description.toLowerCase().includes(q) ||
        err.howToSolve.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSaveError = () => {
    if (!newTitle.trim() || !newDescription.trim() || !newHowToSolve.trim()) return;

    const previousError = errors.find(error => error.id === editingErrorId);
    const updatedError: FrequentError = {
      id: editingErrorId || `err-${Date.now()}`,
      subjectId: newSubjectId,
      studentId: currentUser.id,
      topic: newTopic.trim() || 'General',
      title: newTitle.trim(),
      description: newDescription.trim(),
      whyItHappened: newWhyItHappened,
      howToSolve: newHowToSolve,
      keyFormulas: newKeyFormulas,
      severity: newSeverity,
      createdAt: previousError?.createdAt || new Date().toISOString().split('T')[0]
    };

    onUpdateErrors(editingErrorId
      ? errors.map(error => error.id === editingErrorId ? updatedError : error)
      : [updatedError, ...errors]);
    setShowAddModal(false);
    setEditingErrorId(null);
    setNewTitle('');
    setNewTopic('');
    setNewDescription('');
    setNewWhyItHappened('');
    setNewHowToSolve('');
    setNewKeyFormulas('');
  };

  const handleEditError = (error: FrequentError) => {
    setEditingErrorId(error.id);
    setNewSubjectId(error.subjectId);
    setNewTopic(error.topic);
    setNewTitle(error.title);
    setNewDescription(error.description);
    setNewWhyItHappened(error.whyItHappened);
    setNewHowToSolve(error.howToSolve);
    setNewKeyFormulas(error.keyFormulas || '');
    setNewSeverity(error.severity);
    setShowAddModal(true);
  };

  const handleDeleteError = (errorId: string) => {
    if (window.confirm('¿Eliminar este registro de error?')) {
      onUpdateErrors(errors.filter(error => error.id !== errorId));
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Bitácora de Errores Frecuentes</h1>
            <p className="text-xs text-slate-500">
              Especial para Física, Química y Análisis Matemático: qué falló y cómo corregirlo
            </p>
          </div>
        </div>

        {canLogErrors && (
          <button
            onClick={() => {
              setEditingErrorId(null);
              setNewTopic('');
              setNewTitle('');
              setNewDescription('');
              setNewWhyItHappened('');
              setNewHowToSolve('');
              setNewKeyFormulas('');
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Error Aprendido</span>
          </button>
        )}
      </div>

      {/* Info Callout */}
      <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-700 space-y-1">
          <p className="font-bold text-amber-900">
            Aprender de los errores es el método más rápido para aprobar ingeniería:
          </p>
          <p className="text-slate-600 leading-relaxed">
            Antes de entrar a cada examen parcial, leé esta lista durante 10 minutos. Recordar los errores típicos (ej: signo en Ley de Kirchhoff, factor r en integrales polares o regla de Lenz) evita perder puntos cruciales por distracción.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por tema, error o fórmula..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
          />
        </div>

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
      </div>

      {/* Errors Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full p-12 text-center text-slate-400 text-xs bg-white border border-slate-200 rounded-3xl">
            No hay errores registrados con los filtros seleccionados.
          </div>
        ) : (
          filtered.map(err => {
            const subject = subjects.find(s => s.id === err.subjectId);
            return (
              <div 
                key={err.id}
                className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3 flex flex-col justify-between hover:shadow-md transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span 
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: subject?.color || '#4f46e5' }}
                    >
                      {subject?.name.split(' ')[0]}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      err.severity === 'critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      err.severity === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {err.severity === 'critical' ? 'CRÍTICO EN EXAMEN' : 'ATENCIÓN'}
                    </span>
                  </div>
                  <div className="flex justify-end gap-1">
                    <button onClick={() => handleEditError(err)} title="Editar error" className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDeleteError(err.id)} title="Eliminar error" className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="text-xs font-bold text-slate-800">
                    {err.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Tema: {err.topic}
                  </p>

                  <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-100 text-xs space-y-1">
                    <span className="font-bold text-rose-800 flex items-center gap-1 text-[11px]">
                      ❌ ¿En qué procedimiento te equivocaste?
                    </span>
                    <p className="text-slate-700 leading-relaxed">
                      {err.description}
                    </p>
                    {err.whyItHappened && (
                      <p className="text-[11px] text-slate-500 italic pt-1">
                        Causa: {err.whyItHappened}
                      </p>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs space-y-1">
                    <span className="font-bold text-emerald-800 flex items-center gap-1 text-[11px]">
                      ✅ ¿Cómo resolverlo correctamente?
                    </span>
                    <p className="text-slate-700 leading-relaxed font-semibold">
                      {err.howToSolve}
                    </p>
                  </div>

                  {err.keyFormulas && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono text-[11px] text-indigo-700 overflow-x-auto">
                      {err.keyFormulas}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between font-medium">
                  <span>Registrado para repaso previo a parcial</span>
                  <span>{err.createdAt}</span>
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
              <h3 className="text-sm font-bold text-slate-800">{editingErrorId ? 'Editar Error de Procedimiento' : 'Registrar Error de Procedimiento'}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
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
                <label className="text-xs text-slate-600 block mb-1">Tema</label>
                <input
                  type="text"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  placeholder="Ej: Teorema de Gauss / Mallas"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">Título del error</label>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Ej: Confusión de signo en la caída de potencial del inductor"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">¿En qué procedimiento te equivocaste?</label>
              <textarea
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                rows={2}
                placeholder="Describí el paso exacto donde falló el cálculo..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">¿Por qué ocurrió el error?</label>
              <input
                type="text"
                value={newWhyItHappened}
                onChange={e => setNewWhyItHappened(e.target.value)}
                placeholder="Ej: Distracción con la convención pasiva de signos"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">¿Cómo corregirlo? (Regla de oro)</label>
              <textarea
                value={newHowToSolve}
                onChange={e => setNewHowToSolve(e.target.value)}
                rows={2}
                placeholder="El método infalible para no volver a equivocarte..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 block mb-1">Fórmula clave (opcional)</label>
              <input
                type="text"
                value={newKeyFormulas}
                onChange={e => setNewKeyFormulas(e.target.value)}
                placeholder="Ej: v_L(t) = L * di/dt"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingErrorId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveError}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                {editingErrorId ? 'Guardar cambios' : 'Guardar en la Bitácora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
