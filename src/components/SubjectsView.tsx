import React, { useState } from 'react';
import { 
  Subject, 
  Topic, 
  TopicMastery, 
  SubjectNote, 
  SubjectResource,
  Exercise,
  User
} from '../types';
import { 
  BookOpen, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  ChevronRight, 
  ChevronDown, 
  Plus, 
  Video, 
  Laptop, 
  BookMarked, 
  GraduationCap, 
  AlertTriangle,
  Pencil,
  Trash2
} from 'lucide-react';
import { SubjectEditorModal } from './SubjectEditorModal';

interface SubjectsViewProps {
  currentUser: User;
  subjects: Subject[];
  exercises: Exercise[];
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject?: (subjectId: string) => void;
  selectedSubjectId?: string;
  onClearSelectedSubject?: () => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  currentUser,
  subjects,
  exercises,
  onUpdateSubject,
  onDeleteSubject,
  selectedSubjectId,
  onClearSelectedSubject
}) => {
  // Cada alumno trabaja sobre su copia propia de las materias: puede crear, editar y borrar.
  const canManageSubjects = currentUser.role === 'student' && !!onDeleteSubject;
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(
    selectedSubjectId || (subjects.length > 0 ? subjects[0].id : null)
  );

  const [activeTab, setActiveTab] = useState<'programa' | 'apuntes' | 'ejercitacion' | 'seguimiento' | 'recursos'>('programa');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({
    'am2-u1': true,
    'tc1-u1': true,
    'fis2-u1': true
  });

  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteAttachment, setNewNoteAttachment] = useState<{
    name: string;
    url: string;
    type: 'pdf';
    size?: string;
  } | null>(null);

  const activeSubject = subjects.find(s => s.id === activeSubjectId) || subjects[0];

  const handleNewSubject = () => {
    setEditingSubject({
      id: `materia-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      code: '',
      color: '#4f46e5',
      iconName: 'BookOpen',
      difficulty: 3,
      schedules: [],
      syllabus: [],
      notes: [],
      resources: []
    });
  };

  const handleSaveSubject = (updated: Subject) => {
    onUpdateSubject(updated);
    setActiveSubjectId(updated.id);
    setEditingSubject(null);
  };

  const handleDeleteActiveSubject = () => {
    if (!activeSubject || !onDeleteSubject) return;
    const confirmed = window.confirm(
      `¿Eliminar "${activeSubject.name}"? También se borran sus tareas, parciales, ejercicios, errores y sesiones de estudio. No se puede deshacer.`
    );
    if (!confirmed) return;
    onDeleteSubject(activeSubject.id);
    setActiveSubjectId(null);
    onClearSelectedSubject?.();
  };

  const toggleUnit = (unitId: string) => {
    setExpandedUnits(prev => ({
      ...prev,
      [unitId]: !prev[unitId]
    }));
  };

  const handleUpdateTopicMastery = (unitId: string, topicId: string, mastery: TopicMastery) => {
    if (!activeSubject) return;

    const updatedSyllabus = activeSubject.syllabus.map(unit => {
      if (unit.id !== unitId) return unit;
      return {
        ...unit,
        topics: unit.topics.map(topic => {
          if (topic.id !== topicId) return topic;
          return {
            ...topic,
            mastery,
            needsReinforcement: mastery === 'not_seen' ? false : topic.needsReinforcement
          };
        })
      };
    });

    onUpdateSubject({
      ...activeSubject,
      syllabus: updatedSyllabus
    });
  };

  const handleToggleReinforcement = (unitId: string, topicId: string) => {
    if (!activeSubject) return;

    const updatedSyllabus = activeSubject.syllabus.map(unit => {
      if (unit.id !== unitId) return unit;
      return {
        ...unit,
        topics: unit.topics.map(topic => {
          if (topic.id !== topicId) return topic;
          return {
            ...topic,
            needsReinforcement: !topic.needsReinforcement
          };
        })
      };
    });

    onUpdateSubject({
      ...activeSubject,
      syllabus: updatedSyllabus
    });
  };

  const handleAddNote = () => {
    if (!activeSubject || !newNoteTitle.trim()) return;

    const previousNote = activeSubject.notes.find(note => note.id === editingNoteId);
    const updatedNote: SubjectNote = {
      id: editingNoteId || `note-${Date.now()}`,
      title: newNoteTitle.trim(),
      content: newNoteContent,
      tags: previousNote?.tags || ['Apunte'],
      updatedAt: new Date().toISOString().split('T')[0],
      attachments: newNoteAttachment ? [newNoteAttachment] : previousNote?.attachments
    };

    onUpdateSubject({
      ...activeSubject,
      notes: editingNoteId
        ? activeSubject.notes.map(note => note.id === editingNoteId ? updatedNote : note)
        : [updatedNote, ...activeSubject.notes]
    });

    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteAttachment(null);
    setEditingNoteId(null);
    setShowNoteModal(false);
  };

  const handleEditNote = (note: SubjectNote) => {
    setEditingNoteId(note.id);
    setNewNoteTitle(note.title);
    setNewNoteContent(note.content);
    setNewNoteAttachment(null);
    setShowNoteModal(true);
  };

  const handleDeleteNote = (noteId: string) => {
    if (!activeSubject || !window.confirm('¿Eliminar este apunte?')) return;
    onUpdateSubject({
      ...activeSubject,
      notes: activeSubject.notes.filter(note => note.id !== noteId)
    });
  };

  const handlePdfSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Solo se pueden cargar archivos PDF.');
      event.target.value = '';
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert('El PDF no puede superar los 3 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setNewNoteAttachment({
        name: file.name,
        url: String(reader.result),
        type: 'pdf',
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`
      });
    };
    reader.readAsDataURL(file);
  };

  // Stats calculation
  const allTopics = activeSubject?.syllabus.flatMap(u => u.topics) || [];
  const masteredCount = allTopics.filter(t => t.mastery === 'mastered').length;
  const understoodCount = allTopics.filter(t => t.mastery === 'understood').length;
  const studyingCount = allTopics.filter(t => t.mastery === 'studying').length;
  const notSeenCount = allTopics.filter(t => t.mastery === 'not_seen').length;
  const reinforcementCount = allTopics.filter(t => t.needsReinforcement).length;

  const subjectExercises = exercises.filter(e => e.subjectId === activeSubject?.id);

  const masteryPercent = allTopics.length > 0 
    ? Math.round(((masteredCount + understoodCount * 0.7) / allTopics.length) * 100) 
    : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Subject Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {subjects.map(s => {
          const isSelected = s.id === activeSubject?.id;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSubjectId(s.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 border ${
                isSelected
                  ? 'bg-white text-indigo-700 border-indigo-300 shadow-sm'
                  : 'bg-slate-100 text-slate-600 border-slate-200/80 hover:bg-white hover:text-slate-800'
              }`}
            >
              <span 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: s.color }}
              />
              <span>{s.name}</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {s.code}
              </span>
            </button>
          );
        })}
        {canManageSubjects && (
          <button
            onClick={handleNewSubject}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 flex items-center gap-2 border border-dashed border-indigo-300 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva materia</span>
          </button>
        )}
      </div>

      {!activeSubject && (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center">
          <BookOpen className="w-8 h-8 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-bold text-slate-700">Todavía no tenés materias</p>
          <p className="text-xs text-slate-500 mt-1">
            {canManageSubjects
              ? 'Creá la primera con el botón «Nueva materia».'
              : 'Cuando haya materias publicadas, van a aparecer acá.'}
          </p>
          {canManageSubjects && (
            <button
              onClick={handleNewSubject}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500"
            >
              Nueva materia
            </button>
          )}
        </div>
      )}

      {activeSubject && (
        <div className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm">
          {/* Header of Subject */}
          <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md shrink-0"
                style={{ backgroundColor: activeSubject.color }}
              >
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-black text-slate-800 tracking-tight">
                    {activeSubject.name}
                  </h1>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    {activeSubject.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Dificultad: {activeSubject.difficulty}/5
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Profesor: {activeSubject.teacher || 'A designar'} • Progreso de dominio: {masteryPercent}%
                </p>
              </div>
            </div>

            {canManageSubjects && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingSubject(activeSubject)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Editar materia</span>
                </button>
                <button
                  onClick={handleDeleteActiveSubject}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100"
                  title="Eliminar materia"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
            )}

            {/* Quick Progress Indicator */}
            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
              <div className="text-right">
                <span className="text-xs font-bold text-slate-800">Dominio del Temario</span>
                <p className="text-[11px] text-slate-500">{masteredCount} dominados de {allTopics.length} temas</p>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-indigo-200 flex items-center justify-center font-bold text-xs text-indigo-700 bg-white shadow-xs">
                {masteryPercent}%
              </div>
            </div>
          </div>

          {/* Subject Navigation Tabs */}
          <div className="flex items-center border-b border-slate-100 bg-white px-6 gap-2 overflow-x-auto">
            {[
              { id: 'programa', label: '1. Programa & Temas', count: allTopics.length },
              { id: 'apuntes', label: '2. Apuntes & PDF', count: activeSubject.notes.length },
              { id: 'ejercitacion', label: '3. Ejercitación', count: subjectExercises.length },
              { id: 'seguimiento', label: '4. Seguimiento de Aprendizaje', alert: reinforcementCount > 0 },
              { id: 'recursos', label: '5. Recursos & Enlaces', count: activeSubject.resources.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`py-3.5 px-3 border-b-2 text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-700 bg-indigo-50/40'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 font-semibold">
                    {tab.count}
                  </span>
                )}
                {tab.alert && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            
            {/* SECCIÓN 1: PROGRAMA */}
            {activeTab === 'programa' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    {canManageSubjects
                      ? 'Esta es tu copia personal: podés editar, agregar o borrar temas con «Editar materia».'
                      : 'El programa es compartido; tu dominio y las marcas de refuerzo son privados de tu cuenta.'}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-400" /> No visto</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> En estudio</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Comprendido</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Dominado</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {activeSubject.syllabus.map(unit => {
                    const isExpanded = !!expandedUnits[unit.id];
                    return (
                      <div 
                        key={unit.id}
                        className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs"
                      >
                        <button
                          onClick={() => toggleUnit(unit.id)}
                          className="w-full p-4 flex items-center justify-between text-left bg-slate-50/70 hover:bg-slate-100/60 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center justify-center">
                              U{unit.number}
                            </span>
                            <div>
                              <h3 className="text-xs font-bold text-slate-800">{unit.title}</h3>
                              <p className="text-[11px] text-slate-500">{unit.topics.length} temas evaluados</p>
                            </div>
                          </div>
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                        </button>

                        {isExpanded && (
                          <div className="border-t border-slate-100 divide-y divide-slate-100 bg-white">
                            {unit.topics.map(topic => (
                              <div key={topic.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-800">
                                      {topic.title}
                                    </span>
                                    {topic.needsReinforcement && (
                                      <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.2 rounded-md font-bold flex items-center gap-1">
                                        <AlertTriangle className="w-2.5 h-2.5" /> Necesita Refuerzo
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-400 mt-0.5">
                                    Tiempo sugerido: {topic.estimatedHours} hs
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 self-end sm:self-auto">
                                  <button
                                    onClick={() => handleToggleReinforcement(unit.id, topic.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                                      topic.needsReinforcement
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'text-slate-500 hover:text-slate-800 border-slate-200 bg-slate-50'
                                    }`}
                                  >
                                    Reforzar
                                  </button>

                                  <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                                    {[
                                      { id: 'not_seen', label: 'Sin ver' },
                                      { id: 'studying', label: 'Estudiando' },
                                      { id: 'understood', label: 'Entendido' },
                                      { id: 'mastered', label: 'Dominado' }
                                    ].map(opt => (
                                      <button
                                        key={opt.id}
                                        onClick={() => handleUpdateTopicMastery(unit.id, topic.id, opt.id as TopicMastery)}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                                          topic.mastery === opt.id
                                            ? opt.id === 'mastered' 
                                              ? 'bg-emerald-600 text-white shadow-xs' 
                                              : opt.id === 'understood'
                                              ? 'bg-blue-600 text-white shadow-xs'
                                              : opt.id === 'studying'
                                              ? 'bg-amber-500 text-white shadow-xs'
                                              : 'bg-slate-300 text-slate-800'
                                            : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECCIÓN 2: APUNTES */}
            {activeTab === 'apuntes' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">Apuntes, Resúmenes y Archivos</h3>
                  <button
                    onClick={() => {
                      setEditingNoteId(null);
                      setNewNoteTitle('');
                      setNewNoteContent('');
                      setNewNoteAttachment(null);
                      setShowNoteModal(true);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Apunte
                  </button>
                </div>

                {activeSubject.notes.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No hay apuntes creados para esta materia todavía.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeSubject.notes.map(note => (
                      <div key={note.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-800">{note.title}</h4>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400">{note.updatedAt}</span>
                            <button onClick={() => handleEditNote(note)} title="Editar apunte" className="rounded-md p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => handleDeleteNote(note.id)} title="Eliminar apunte" className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-700 bg-white p-3 rounded-xl whitespace-pre-wrap leading-relaxed border border-slate-200">
                          {note.content}
                        </p>
                        {note.attachments?.map(attachment => (
                          <a
                            key={`${attachment.name}-${attachment.url || ''}`}
                            href={attachment.url}
                            download={attachment.name}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-700 hover:bg-rose-100"
                          >
                            <span className="font-semibold truncate">PDF: {attachment.name}</span>
                            {attachment.size && <span className="text-[10px] shrink-0">{attachment.size}</span>}
                          </a>
                        ))}
                        <div className="flex items-center gap-1.5 pt-1">
                          {note.tags.map(t => (
                            <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SECCIÓN 3: EJERCITACIÓN */}
            {activeTab === 'ejercitacion' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Ejercicios de {activeSubject.name}</h3>
                    <p className="text-[11px] text-slate-500">Clasificados por dificultad y estado de resolución</p>
                  </div>
                  <span className="text-xs text-indigo-700 font-bold bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                    {subjectExercises.length} ejercicios registrados
                  </span>
                </div>

                <div className="space-y-3">
                  {subjectExercises.map(ex => (
                    <div key={ex.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                            {ex.code}
                          </span>
                          <h4 className="text-xs font-bold text-slate-800">{ex.title}</h4>
                          <span className={`text-[10px] px-2 py-0.2 rounded-md font-bold ${
                            ex.difficulty === 'hard' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                            ex.difficulty === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {ex.difficulty.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {ex.statement}
                        </p>
                        {ex.solutionNotes && (
                          <p className="text-[11px] text-slate-500 italic bg-white p-2.5 rounded-xl border border-slate-200 mt-2">
                            💡 Clave: {ex.solutionNotes}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="text-[11px] px-2.5 py-1 rounded-xl font-bold bg-white border border-slate-200 text-slate-700 shadow-xs">
                          {ex.status === 'unsolved' && '🔴 Sin resolver'}
                          {ex.status === 'attempted' && '🟠 Intentado'}
                          {ex.status === 'with_help' && '🟡 Resuelto con ayuda'}
                          {ex.status === 'solved_alone' && '🟢 Resuelto sola'}
                          {ex.status === 'mastered_multiple' && '⭐ Dominado'}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1.5 font-medium">
                          Resuelto {ex.timesSolved} veces
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECCIÓN 4: SEGUIMIENTO */}
            {activeTab === 'seguimiento' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-center">
                    <span className="text-2xl font-black text-emerald-600">{masteredCount}</span>
                    <p className="text-xs text-emerald-800 mt-1 font-bold">Temas Dominados</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-center">
                    <span className="text-2xl font-black text-blue-600">{understoodCount}</span>
                    <p className="text-xs text-blue-800 mt-1 font-bold">Comprendidos</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
                    <span className="text-2xl font-black text-amber-600">{studyingCount}</span>
                    <p className="text-xs text-amber-800 mt-1 font-bold">En Estudio</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 text-center">
                    <span className="text-2xl font-black text-rose-600">{reinforcementCount}</span>
                    <p className="text-xs text-rose-800 mt-1 font-bold">Requieren Refuerzo</p>
                  </div>
                </div>

                {reinforcementCount > 0 && (
                  <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200 space-y-2">
                    <h4 className="text-xs font-bold text-rose-800 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      Temas prioritarios marcados para refuerzo antes del parcial:
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                      {allTopics.filter(t => t.needsReinforcement).map(t => (
                        <li key={t.id}>
                          <strong>{t.title}</strong> — {t.estimatedHours} hs estimadas
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* SECCIÓN 5: RECURSOS */}
            {activeTab === 'recursos' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeSubject.resources.map(res => (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-indigo-400 hover:bg-white transition-all group flex items-start justify-between gap-3 shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {res.type === 'simulator' && <Laptop className="w-4 h-4 text-cyan-600" />}
                          {res.type === 'video' && <Video className="w-4 h-4 text-rose-600" />}
                          {res.type === 'book' && <BookMarked className="w-4 h-4 text-emerald-600" />}
                          {res.type === 'link' && <ExternalLink className="w-4 h-4 text-indigo-600" />}
                          <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600">
                            {res.title}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-500">
                          {res.description || res.url}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-1" />
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Add Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800">{editingNoteId ? 'Editar apunte' : 'Nuevo Apunte'} para {activeSubject?.name}</h3>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Título del apunte</label>
              <input
                type="text"
                value={newNoteTitle}
                onChange={e => setNewNoteTitle(e.target.value)}
                placeholder="Ej: Fórmulas de Transformada de Laplace"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Contenido o fórmulas</label>
              <textarea
                value={newNoteContent}
                onChange={e => setNewNoteContent(e.target.value)}
                rows={5}
                placeholder="Escribí tus notas, procedimiento paso a paso o recordatorio..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-sans"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Adjuntar PDF (máximo 3 MB)</label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfSelection}
                className="w-full text-xs text-slate-600 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 file:font-bold"
              />
              {newNoteAttachment && (
                <p className="mt-2 text-[11px] text-emerald-700 font-semibold">
                  PDF seleccionado: {newNoteAttachment.name}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowNoteModal(false);
                  setEditingNoteId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddNote}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                {editingNoteId ? 'Guardar cambios' : 'Guardar Apunte'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSubject && (
        <SubjectEditorModal
          key={editingSubject.id}
          subject={editingSubject}
          scope="personal"
          onClose={() => setEditingSubject(null)}
          onSave={handleSaveSubject}
        />
      )}
    </div>
  );
};
