import React, { useState } from 'react';
import { 
  User,
  AppSectionConfig, 
  StudentPermissions, 
  Subject, 
  StudySession, 
  Exercise 
} from '../types';
import { 
  ShieldCheck, 
  Users, 
  Layers, 
  Plus, 
  Check, 
  X, 
  Eye, 
  Lock, 
  Unlock, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles, 
  BookOpen, 
  GraduationCap, 
  Clock, 
  FileSpreadsheet, 
  Cpu, 
  Settings, 
  UserPlus,
  Trash2,
  AlertCircle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { SubjectEditorModal } from './SubjectEditorModal';

interface AdminPanelViewProps {
  currentUser: User;
  users: User[];
  sections: AppSectionConfig[];
  subjects: Subject[];
  studySessions: StudySession[];
  exercises: Exercise[];
  onUpdateUsers: (users: User[]) => void;
  onUpdateSections: (sections: AppSectionConfig[]) => void;
  onUpdateSubjects: (subjects: Subject[]) => void;
  onCreateStudent: (student: { name: string; email: string; career: string; password: string }) => Promise<void>;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  currentUser,
  users,
  sections,
  subjects,
  studySessions,
  exercises,
  onUpdateUsers,
  onUpdateSections,
  onUpdateSubjects,
  onCreateStudent
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'subjects' | 'sections' | 'overview'>('students');

  // Edit Permissions Modal
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // New Student Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCareer, setNewCareer] = useState('Ingeniería Electrónica');
  const [newPassword, setNewPassword] = useState('');
  const [studentCreateError, setStudentCreateError] = useState('');
  const [creatingStudent, setCreatingStudent] = useState(false);

  // New Section Modal
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionDescription, setNewSectionDescription] = useState('');
  const [newSectionContent, setNewSectionContent] = useState('');
  const [newSectionIcon, setNewSectionIcon] = useState('Cpu');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);

  // New Subject Modal
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCode, setNewSubjectCode] = useState('');
  const [newSubjectTeacher, setNewSubjectTeacher] = useState('');
  const [newSubjectDifficulty, setNewSubjectDifficulty] = useState(3);
  const [newSubjectColor, setNewSubjectColor] = useState('#4f46e5');

  const students = users.filter(u => u.role === 'student');

  // Total metrics
  const totalStudyMinutes = studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHours = (totalStudyMinutes / 60).toFixed(1);

  // Toggle permission for editing student
  const handleTogglePermission = (key: keyof StudentPermissions) => {
    if (!editingUser) return;
    const updatedUser: User = {
      ...editingUser,
      permissions: {
        ...editingUser.permissions,
        [key]: !editingUser.permissions[key]
      }
    };
    setEditingUser(updatedUser);
  };

  const handleSaveUserPermissions = () => {
    if (!editingUser) return;
    const nextUsers = users.map(u => u.id === editingUser.id ? editingUser : u);
    onUpdateUsers(nextUsers);
    setEditingUser(null);
  };

  // Toggle student active / suspended
  const handleToggleStudentStatus = (studentId: string) => {
    const nextUsers = users.map(u => {
      if (u.id === studentId) {
        return {
          ...u,
          status: u.status === 'active' ? 'suspended' : 'active' as 'active' | 'suspended'
        };
      }
      return u;
    });
    onUpdateUsers(nextUsers);
  };

  // Create new student
  const handleCreateStudent = async () => {
    if (!newName.trim() || !newEmail.trim() || newPassword.length < 8) return;
    setCreatingStudent(true);
    setStudentCreateError('');
    try {
      await onCreateStudent({
        name: newName.trim(),
        email: newEmail.trim(),
        career: newCareer.trim() || 'Ingeniería Electrónica',
        password: newPassword
      });
      setShowAddStudentModal(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
    } catch (reason) {
      setStudentCreateError(reason instanceof Error ? reason.message : 'No se pudo crear la cuenta.');
    } finally {
      setCreatingStudent(false);
    }
  };

  const handleCreateSubject = () => {
    if (!newSubjectName.trim()) return;

    const slug = newSubjectName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const newSubject: Subject = {
      id: `${slug || 'materia'}-${Date.now()}`,
      name: newSubjectName.trim(),
      code: newSubjectCode.trim() || 'SIN-CODIGO',
      color: newSubjectColor,
      iconName: 'BookOpen',
      teacher: newSubjectTeacher.trim() || undefined,
      difficulty: newSubjectDifficulty,
      schedules: [],
      syllabus: [],
      notes: [],
      resources: []
    };

    onUpdateSubjects([...subjects, newSubject]);
    setShowAddSubjectModal(false);
    setNewSubjectName('');
    setNewSubjectCode('');
    setNewSubjectTeacher('');
    setNewSubjectDifficulty(3);
    setNewSubjectColor('#4f46e5');
  };

  const handleDeleteSubject = (subjectId: string) => {
    if (confirm('¿Eliminar esta materia?')) {
      onUpdateSubjects(subjects.filter(subject => subject.id !== subjectId));
    }
  };

  // Toggle section enabled for students
  const handleToggleSection = (sectionId: string) => {
    const next = sections.map(sec => {
      if (sec.id === sectionId) {
        return {
          ...sec,
          isEnabledForStudents: !sec.isEnabledForStudents
        };
      }
      return sec;
    });
    onUpdateSections(next);
  };

  // Create new dynamic section
  const handleSaveSection = () => {
    if (!newSectionTitle.trim()) return;
    const existingSection = sections.find(section => section.id === editingSectionId);
    if (editingSectionId && !existingSection) {
      setEditingSectionId(null);
      setShowAddSectionModal(false);
      return;
    }
    const updatedSection: AppSectionConfig = existingSection
      ? {
          ...existingSection,
          title: newSectionTitle.trim(),
          description: newSectionDescription.trim(),
          iconName: newSectionIcon,
          ...(existingSection.isCustom ? { customContent: newSectionContent.trim() } : {})
        }
      : {
          id: `custom-sec-${Date.now()}`,
          title: newSectionTitle.trim(),
          description: newSectionDescription.trim() || 'Sección personalizada agregada por la Cátedra',
          iconName: newSectionIcon,
          isEnabledForStudents: true,
          isCustom: true,
          customContent: newSectionContent.trim()
        };
    const next = editingSectionId
      ? sections.map(section => section.id === editingSectionId ? updatedSection : section)
      : [...sections, updatedSection];
    onUpdateSections(next);
    setShowAddSectionModal(false);
    setEditingSectionId(null);
    setNewSectionTitle('');
    setNewSectionDescription('');
    setNewSectionContent('');
  };

  const handleEditSection = (section: AppSectionConfig) => {
    setEditingSectionId(section.id);
    setNewSectionTitle(section.title);
    setNewSectionDescription(section.description);
    setNewSectionContent(section.customContent || '');
    setNewSectionIcon(section.iconName || 'Cpu');
    setShowAddSectionModal(true);
  };

  const handleMoveSection = (sectionId: string, direction: -1 | 1) => {
    const index = sections.findIndex(section => section.id === sectionId);
    const destination = index + direction;
    if (index < 0 || destination < 0 || destination >= sections.length) return;
    const next = [...sections];
    [next[index], next[destination]] = [next[destination], next[index]];
    onUpdateSections(next);
  };

  const handleSaveSubject = (updatedSubject: Subject) => {
    const existing = subjects.some(subject => subject.id === updatedSubject.id);
    onUpdateSubjects(existing
      ? subjects.map(subject => subject.id === updatedSubject.id ? updatedSubject : subject)
      : [...subjects, updatedSubject]);
    setEditingSubject(null);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (confirm('¿Eliminar esta sección personalizada?')) {
      onUpdateSections(sections.filter(s => s.id !== sectionId));
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-cyan-500 text-white shadow-xl shadow-indigo-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-inner">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight">Panel de Control & Administración</h1>
              <span className="text-[10px] font-bold bg-white text-indigo-700 px-2 py-0.5 rounded-full uppercase">
                Superadmin
              </span>
            </div>
            <p className="text-xs text-indigo-100 mt-1">
              Gestioná permisos de alumnos, activá o desactivá módulos y creá nuevas funciones para la cátedra.
            </p>
          </div>
        </div>

        {/* Global stats pills */}
        <div className="flex items-center gap-3">
          <div className="bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-center">
            <span className="text-lg font-black">{students.length}</span>
            <p className="text-[10px] text-indigo-100 font-medium">Alumnos</p>
          </div>
          <div className="bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-center">
            <span className="text-lg font-black">{totalHours}h</span>
            <p className="text-[10px] text-indigo-100 font-medium">Estudio Total</p>
          </div>
          <div className="bg-white/15 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/20 text-center">
            <span className="text-lg font-black">{sections.length}</span>
            <p className="text-[10px] text-indigo-100 font-medium">Módulos</p>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'students'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Gestión de Alumnos & Permisos ({students.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('subjects')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'subjects'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Materias ({subjects.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sections')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sections'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Módulos & Nuevas Secciones ({sections.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Monitoreo Global de Estudio</span>
        </button>
      </div>

      {/* TAB 1: GESTIÓN DE ALUMNOS */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Alumnos Registrados y Permisos Individuales</h2>
              <p className="text-xs text-slate-500">Configurá qué puede editar cada alumno en su propia plataforma</p>
            </div>

            <button
              onClick={() => {
                setStudentCreateError('');
                setShowAddStudentModal(true);
              }}
              disabled={students.length >= 2}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20 transition-all disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{students.length >= 2 ? 'Cupo de alumnos completo' : 'Registrar Nuevo Alumno'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map(student => {
              const studentSessions = studySessions.filter(s => s.studentId === student.id);
              const studentMinutes = studentSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
              return (
                <div 
                  key={student.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
                >
                  <div>
                    {/* Header with avatar */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full text-white font-extrabold flex items-center justify-center text-sm shadow-sm"
                          style={{ backgroundColor: student.avatarColor }}
                        >
                          {student.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-800">{student.name}</h3>
                          <p className="text-[11px] text-slate-500">{student.email}</p>
                          <span className="text-[10px] text-indigo-600 font-medium">{student.career}</span>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        student.status === 'active' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {student.status === 'active' ? 'Activo' : 'Suspendido'}
                      </span>
                    </div>

                    {/* Permissions Badges */}
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                      <span className="text-[11px] font-bold text-slate-600 block">Permisos otorgados:</span>
                      <div className="flex flex-wrap gap-1.5 text-[10px]">
                        <span className={`px-2 py-0.5 rounded-md font-medium border ${
                          student.permissions.canCreateSubjects
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        }`}>
                          Crear tareas y parciales
                        </span>
                        <span className={`px-2 py-0.5 rounded-md font-medium border ${
                          student.permissions.canAddExercises 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        }`}>
                          Cargar Ejercicios
                        </span>
                        <span className={`px-2 py-0.5 rounded-md font-medium border ${
                          student.permissions.canLogErrors 
                            ? 'bg-amber-50 text-amber-700 border-amber-200' 
                            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        }`}>
                          Bitácora Errores
                        </span>
                        <span className={`px-2 py-0.5 rounded-md font-medium border ${
                          student.permissions.canUseStudyMode 
                            ? 'bg-cyan-50 text-cyan-700 border-cyan-200' 
                            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        }`}>
                          Modo Estudio
                        </span>
                      </div>
                    </div>

                    {/* Progress preview */}
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Horas estudiadas:</span>
                      <span className="font-mono font-bold text-indigo-600">{(studentMinutes / 60).toFixed(1)} hs</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => setEditingUser(student)}
                      className="flex-1 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors flex items-center justify-center gap-1"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Modificar Permisos</span>
                    </button>

                    <button
                      onClick={() => handleToggleStudentStatus(student.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                        student.status === 'active'
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                      title={student.status === 'active' ? 'Suspender cuenta' : 'Reactivar cuenta'}
                    >
                      {student.status === 'active' ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      <span>{student.status === 'active' ? 'Suspender' : 'Reactivar'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: GESTIÓN DE MATERIAS */}
      {activeTab === 'subjects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Materias de la Cátedra</h2>
              <p className="text-xs text-slate-500">Creá las materias que estarán disponibles en la plataforma</p>
            </div>

            <button
              onClick={() => setShowAddSubjectModal(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Nueva Materia</span>
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
              <BookOpen className="w-8 h-8 mx-auto text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700">Todavía no hay materias</p>
              <p className="text-xs text-slate-500 mt-1">Usá el botón «Crear Nueva Materia» para agregar la primera.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map(subject => (
                <div
                  key={subject.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: subject.color }}
                      >
                        <BookOpen className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-800 truncate">{subject.name}</h3>
                        <p className="text-[10px] text-slate-500 font-mono">{subject.code}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingSubject(subject)}
                        className="rounded-lg px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteSubject(subject.id)}
                        className="text-slate-400 hover:text-rose-500 p-1"
                        title="Eliminar materia"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 space-y-1">
                    <p><span className="font-semibold text-slate-600">Profesor:</span> {subject.teacher || 'Sin asignar'}</p>
                    <p><span className="font-semibold text-slate-600">Dificultad:</span> {subject.difficulty}/5</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SECCIONES Y MÓDULOS DINÁMICOS */}
      {activeTab === 'sections' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Control de Módulos & Secciones para Alumnos</h2>
              <p className="text-xs text-slate-500">Activá, desactivá o agregá nuevas secciones a la aplicación desde aquí</p>
            </div>
            <button
              onClick={() => {
                setEditingSectionId(null);
                setNewSectionTitle('');
                setNewSectionDescription('');
                setNewSectionContent('');
                setNewSectionIcon('Cpu');
                setShowAddSectionModal(true);
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Crear Nueva Sección Personalizada</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map(sec => {
              return (
                <div 
                  key={sec.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                          {sec.isCustom ? '⭐' : '📦'}
                        </span>
                        <div>
                          <h3 className="text-xs font-bold text-slate-800">{sec.title}</h3>
                          {sec.isCustom && (
                            <span className="text-[10px] text-cyan-600 font-semibold">
                              Creada por Administrador
                            </span>
                          )}
                        </div>
                      </div>

                      {sec.isCustom && (
                        <button
                          onClick={() => handleDeleteSection(sec.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                          title="Eliminar sección"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => handleEditSection(sec)}
                        className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900"
                      >
                        Editar nombre y contenido
                      </button>
                      <div className="flex">
                        <button
                          onClick={() => handleMoveSection(sec.id, -1)}
                          disabled={sections.findIndex(item => item.id === sec.id) === 0}
                          title="Mover arriba"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveSection(sec.id, 1)}
                          disabled={sections.findIndex(item => item.id === sec.id) === sections.length - 1}
                          title="Mover abajo"
                          className="rounded p-1 text-slate-400 hover:bg-slate-100 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {sec.description}
                    </p>

                    {sec.customContent && (
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600 max-h-24 overflow-y-auto">
                        {sec.customContent}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      Visible para alumnos:
                    </span>
                    <button
                      onClick={() => handleToggleSection(sec.id)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        sec.isEnabledForStudents 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {sec.isEnabledForStudents ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Habilitada
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" /> Deshabilitada
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">Monitoreo de Dedicación de la Cátedra</h2>
              <p className="text-xs text-slate-500">Resumen de tiempo acumulado de todos los alumnos registrados</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <span className="text-xs font-bold text-indigo-800">HORAS TOTALES ESTUDIADAS</span>
              <div className="text-3xl font-black text-indigo-600 mt-2">{totalHours} hs</div>
              <p className="text-[11px] text-indigo-500 mt-1">Registradas con cronómetro y pomodoro</p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-xs font-bold text-emerald-800">EJERCICIOS RESUELTOS</span>
              <div className="text-3xl font-black text-emerald-600 mt-2">{exercises.length}</div>
              <p className="text-[11px] text-emerald-500 mt-1">En el banco de problemas</p>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-100">
              <span className="text-xs font-bold text-sky-800">SESIONES REGISTRADAS</span>
              <div className="text-3xl font-black text-sky-600 mt-2">{studySessions.length}</div>
              <p className="text-[11px] text-sky-500 mt-1">Con evaluación de aprendizaje</p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT STUDENT PERMISSIONS */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Permisos para {editingUser.name}</h3>
                <p className="text-xs text-slate-500">Activá o desactivá herramientas de estudio</p>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {[
                { key: 'canCreateSubjects' as const, label: 'Crear tareas y parciales', desc: 'Habilita el acceso a la creación rápida de tareas y evaluaciones' },
                { key: 'canAddExercises' as const, label: 'Cargar nuevos ejercicios', desc: 'Habilita subir enunciados y soluciones al banco' },
                { key: 'canLogErrors' as const, label: 'Registrar en la Bitácora de Errores', desc: 'Permite documentar procedimientos y causas de error' },
                { key: 'canUseStudyMode' as const, label: 'Acceso a Modo Estudio Pomodoro', desc: 'Uso del cronómetro de concentración' },
                { key: 'canExportBackup' as const, label: 'Exportar e Importar copias JSON', desc: 'Permite descargar y restaurar respaldos locales' }
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="pr-3">
                    <span className="text-xs font-bold text-slate-800 block">{item.label}</span>
                    <span className="text-[10px] text-slate-500">{item.desc}</span>
                  </div>
                  <button
                    onClick={() => handleTogglePermission(item.key)}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                      editingUser.permissions[item.key] ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                      editingUser.permissions[item.key] ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveUserPermissions}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                Guardar Permisos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD STUDENT */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">Registrar Alumno en la Cátedra</h3>
              <button onClick={() => setShowAddStudentModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Nombre Completo</label>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Ej: Lucía Navarro"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                placeholder="lucia.navarro@alumnos.edu"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Carrera / Especialidad</label>
              <input
                type="text"
                value={newCareer}
                onChange={e => setNewCareer(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Contraseña inicial (mínimo 8 caracteres)</label>
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                autoComplete="new-password"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
              <p className="mt-1 text-[10px] text-slate-500">Compartila con el alumno de forma privada; luego puede cambiarla desde Configuración.</p>
            </div>

            {studentCreateError && (
              <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {studentCreateError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowAddStudentModal(false);
                  setStudentCreateError('');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={() => void handleCreateStudent()}
                disabled={creatingStudent || !newName.trim() || !newEmail.trim() || newPassword.length < 8}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creatingStudent ? 'Creando cuenta…' : 'Crear cuenta de alumno'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD SUBJECT */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Crear Nueva Materia</h3>
                <p className="text-xs text-slate-500">Podrás completar programa y apuntes desde la sección Materias</p>
              </div>
              <button onClick={() => setShowAddSubjectModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600 block mb-1">Nombre de la Materia</label>
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={e => setNewSubjectName(e.target.value)}
                  placeholder="Ej: Sistemas Digitales"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Código</label>
                <input
                  type="text"
                  value={newSubjectCode}
                  onChange={e => setNewSubjectCode(e.target.value)}
                  placeholder="Ej: SD-301"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Profesor</label>
                <input
                  type="text"
                  value={newSubjectTeacher}
                  onChange={e => setNewSubjectTeacher(e.target.value)}
                  placeholder="Nombre del profesor"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Dificultad (1 a 5)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newSubjectDifficulty}
                  onChange={e => setNewSubjectDifficulty(Math.min(5, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">Color</label>
                <input
                  type="color"
                  value={newSubjectColor}
                  onChange={e => setNewSubjectColor(e.target.value)}
                  className="w-full h-9 px-1 py-1 rounded-xl bg-slate-50 border border-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowAddSubjectModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateSubject}
                disabled={!newSubjectName.trim()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Crear Materia
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOM SECTION */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">{editingSectionId ? 'Editar Sección' : 'Crear Nueva Sección Dinámica'}</h3>
                <p className="text-xs text-slate-500">Los cambios aparecen en el menú de los dos alumnos</p>
              </div>
              <button
                onClick={() => {
                  setShowAddSectionModal(false);
                  setEditingSectionId(null);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Título de la Sección</label>
              <input
                type="text"
                value={newSectionTitle}
                onChange={e => setNewSectionTitle(e.target.value)}
                placeholder="Ej: Laboratorio de Microcontroladores / Consultas"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Descripción Corta</label>
              <input
                type="text"
                value={newSectionDescription}
                onChange={e => setNewSectionDescription(e.target.value)}
                placeholder="Ej: Instrucciones de entrega de TPs y simulaciones"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Ícono del módulo</label>
              <select value={newSectionIcon} onChange={event => setNewSectionIcon(event.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800">
                <option value="Cpu">Tecnología</option>
                <option value="BookOpen">Libro</option>
                <option value="Calendar">Calendario</option>
                <option value="FileSpreadsheet">Ejercicios</option>
                <option value="AlertTriangle">Aviso</option>
                <option value="Sparkles">Destacado</option>
                <option value="Layers">Capas</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1">Contenido Oficial o Enlaces para los Alumnos</label>
              <textarea
                value={newSectionContent}
                onChange={e => setNewSectionContent(e.target.value)}
                rows={4}
                placeholder="Escribí aquí las guías, pautas, bibliografía recomendada o links a simuladores..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setShowAddSectionModal(false);
                  setEditingSectionId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveSection}
                disabled={!newSectionTitle.trim()}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                {editingSectionId ? 'Guardar cambios' : 'Publicar Sección para Alumnos'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSubject && (
        <SubjectEditorModal
          key={editingSubject.id}
          subject={editingSubject}
          onClose={() => setEditingSubject(null)}
          onSave={handleSaveSubject}
        />
      )}
    </div>
  );
};
