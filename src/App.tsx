import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  ActiveTab,
  AppSectionConfig,
  AppSettings,
  Exam,
  Exercise,
  FrequentError,
  NotificationItem,
  StudyPlanDayTask,
  StudySession,
  Subject,
  Task,
  User
} from './types';
import { AppStorage } from './utils/storage';
import { rebalancePendingTasks } from './utils/smartPlanner';
import { Navbar } from './components/Navbar';
import { Header } from './components/Header';
import { MyDayView } from './components/MyDayView';
import { SubjectsView } from './components/SubjectsView';
import { CalendarView } from './components/CalendarView';
import { ExamsView } from './components/ExamsView';
import { StudyModeView } from './components/StudyModeView';
import { ExerciseBankView } from './components/ExerciseBankView';
import { FrequentErrorsView } from './components/FrequentErrorsView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { AdminPanelView } from './components/AdminPanelView';
import { DynamicSectionView } from './components/DynamicSectionView';
import { QuickAddModal } from './components/QuickAddModal';
import { AuthView } from './components/AuthView';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  BackupData,
  createBackup,
  createEmptyUserStudyState,
  generateSmartReminders,
  mergeSubjectsWithPersonalProgress,
  parseBackup,
  parseUserStudyState,
  parseWorkspaceState,
  seedOwnSubjects,
  serializeJson,
  UserStudyState,
  WorkspaceState
} from './utils/cloudData';
import {
  loadAdminStudyStates,
  loadProfiles,
  loadUserState,
  loadWorkspace,
  saveUserState,
  saveWorkspace,
  toUser
} from './utils/supabaseRepository';
import { INITIAL_SETTINGS } from './utils/mockData';

const errorMessage = (reason: unknown): string =>
  reason instanceof Error ? reason.message : 'Ocurrió un error inesperado al sincronizar.';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('my-day');
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [workspace, setWorkspace] = useState<WorkspaceState>({ subjects: [], sections: [] });
  const [userStudyState, setUserStudyState] = useState<UserStudyState | null>(null);
  const [adminStudyStates, setAdminStudyStates] = useState<{ userId: string; state: UserStudyState }[]>([]);
  const [dataReady, setDataReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [syncError, setSyncError] = useState('');
  const [activeNotificationIds, setActiveNotificationIds] = useState<string[]>([]);
  const workspaceWriteQueue = useRef<Promise<void>>(Promise.resolve());
  const userWriteQueue = useRef<Promise<void>>(Promise.resolve());

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [selectedSubjectIdForDetail, setSelectedSubjectIdForDetail] = useState<string | undefined>();
  const [studyModeSubjectId, setStudyModeSubjectId] = useState<string | undefined>();
  const [studyModeTopicTitle, setStudyModeTopicTitle] = useState<string | undefined>();

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const { data: authListener } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setCurrentUser(null);
      setDataReady(false);
      setLoadError('');
      setSyncError('');
    });

    client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setLoadError(error.message);
      setSession(data.session);
      setAuthReady(true);
    }).catch(reason => {
      if (!active) return;
      setLoadError(errorMessage(reason));
      setAuthReady(true);
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !session) return;
    let active = true;
    setDataReady(false);
    setLoadError('');

    const load = async () => {
      const { data: profileRow, error: profileError } = await client
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      if (!profileRow) {
        throw new Error('No se encontró el perfil asociado a esta cuenta. Revisá que la migración de Supabase esté aplicada.');
      }

      const profile = toUser(profileRow);
      if (!active) return;
      setCurrentUser(profile);
      setWorkspace({ subjects: [], sections: [] });
      setUserStudyState(null);
      setUsers([]);
      setAdminStudyStates([]);

      if (profile.status === 'suspended') {
        setDataReady(true);
        return;
      }

      const nextWorkspace = await loadWorkspace(client, profile);
      let nextUserState = await loadUserState(client, profile);
      if (profile.role === 'student' && !nextUserState.subjectsOwned && nextWorkspace.subjects.length > 0) {
        // Primera vez: el alumno recibe su propia copia de las materias base.
        nextUserState = seedOwnSubjects(nextUserState, nextWorkspace.subjects);
        await saveUserState(client, profile.id, nextUserState);
      }
      if (!active) return;
      setWorkspace(nextWorkspace);
      setUserStudyState(nextUserState);

      if (profile.role === 'admin') {
        const [nextUsers, stateRows] = await Promise.all([
          loadProfiles(client),
          loadAdminStudyStates(client)
        ]);
        if (!active) return;
        setUsers(nextUsers);
        setAdminStudyStates(
          stateRows.map(row => ({ userId: row.userId, state: row.state }))
        );
      }
      setDataReady(true);
    };

    load().catch(reason => {
      if (!active) return;
      setLoadError(errorMessage(reason));
      setDataReady(true);
    });

    return () => {
      active = false;
    };
  }, [session?.user.id]);

  useEffect(() => {
    const client = supabase;
    if (!client || !session || !currentUser || !dataReady || currentUser.status !== 'active') return;

    const channel = client.channel(`volt-workspace-${currentUser.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'workspace_state',
        filter: 'id=eq.main'
      }, payload => {
        if (payload.eventType === 'DELETE' || !('data' in payload.new)) return;
        try {
          setWorkspace(parseWorkspaceState(payload.new.data));
        } catch (reason) {
          setSyncError(`No se pudo actualizar el contenido compartido: ${errorMessage(reason)}`);
        }
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_state',
        ...(currentUser.role === 'admin' ? {} : { filter: `user_id=eq.${currentUser.id}` })
      }, payload => {
        if (payload.eventType === 'DELETE') {
          if (currentUser.role === 'admin' && 'user_id' in payload.old) {
            const userId = payload.old.user_id;
            setAdminStudyStates(previous => previous.filter(item => item.userId !== userId));
          }
          return;
        }
        if (!('user_id' in payload.new) || !('data' in payload.new)) return;
        const userId = payload.new.user_id;
        try {
          const nextState = parseUserStudyState(payload.new.data);
          if (userId === currentUser.id) setUserStudyState(nextState);
          if (currentUser.role === 'admin') {
            setAdminStudyStates(previous => [
              { userId, state: nextState },
              ...previous.filter(item => item.userId !== userId)
            ]);
          }
        } catch (reason) {
          setSyncError(`No se pudo sincronizar el progreso: ${errorMessage(reason)}`);
        }
      });

    channel.on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles',
        ...(currentUser.role === 'admin' ? {} : { filter: `id=eq.${currentUser.id}` })
      }, () => {
        if (currentUser.role === 'admin') {
          loadProfiles(client)
            .then(setUsers)
            .catch(reason => setSyncError(`No se pudieron actualizar los perfiles: ${errorMessage(reason)}`));
        } else {
          void (async () => {
            try {
              const { data, error } = await client.from('profiles')
                .select('*')
                .eq('id', currentUser.id)
                .maybeSingle();
              if (error) throw error;
              if (data) setCurrentUser(toUser(data));
            } catch (reason) {
              setSyncError(`No se pudo actualizar tu perfil: ${errorMessage(reason)}`);
            }
          })();
        }
      });

    channel.subscribe(status => {
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setSyncError('Se perdió la sincronización en tiempo real. Revisá la conexión con Supabase.');
      }
    });

    return () => {
      void client.removeChannel(channel);
    };
  }, [session?.user.id, currentUser?.id, currentUser?.role, currentUser?.status, dataReady]);

  const personalSubjects = userStudyState?.subjectOverrides || [];
  const ownsSubjects = currentUser?.role === 'student' && userStudyState?.subjectsOwned === true;
  const subjects = useMemo(
    () => ownsSubjects
      ? personalSubjects
      : mergeSubjectsWithPersonalProgress(workspace.subjects, personalSubjects),
    [ownsSubjects, workspace.subjects, personalSubjects]
  );
  const settings = userStudyState?.settings || INITIAL_SETTINGS;
  const exams = userStudyState?.exams || [];
  const tasks = userStudyState?.tasks || [];
  const exercises = userStudyState?.exercises || [];
  const frequentErrors = userStudyState?.frequentErrors || [];
  const studySessions = userStudyState?.studySessions || [];
  const studyPlan = userStudyState?.studyPlan || [];
  const sections = workspace.sections;

  const notifications = useMemo(
    () => generateSmartReminders(exams, tasks, subjects, studySessions)
      .filter(notification => !activeNotificationIds.includes(notification.id)),
    [exams, tasks, subjects, studySessions, activeNotificationIds]
  );

  const queueUserState = (nextState: UserStudyState) => {
    setUserStudyState(nextState);
    const client = supabase;
    if (!client || !currentUser) return;
    userWriteQueue.current = userWriteQueue.current
      .catch(() => undefined)
      .then(() => saveUserState(client, currentUser.id, nextState))
      .then(() => setSyncError(''))
      .catch(reason => setSyncError(`No se guardaron los últimos cambios: ${errorMessage(reason)}`));
  };

  const queueWorkspace = (nextWorkspace: WorkspaceState) => {
    setWorkspace(nextWorkspace);
    const client = supabase;
    if (!client || !currentUser || currentUser.role !== 'admin') return;
    workspaceWriteQueue.current = workspaceWriteQueue.current
      .catch(() => undefined)
      .then(() => saveWorkspace(client, nextWorkspace))
      .then(() => setSyncError(''))
      .catch(reason => setSyncError(`No se publicó el contenido compartido: ${errorMessage(reason)}`));
  };

  const handleUpdateUsers = (nextUsers: User[]) => {
    const client = supabase;
    if (!client || currentUser?.role !== 'admin') return;
    setUsers(nextUsers);
    Promise.all(nextUsers.map(user => client
      .from('profiles')
      .update({
        name: user.name,
        career: user.career,
        status: user.status,
        avatar_color: user.avatarColor,
        permissions: serializeJson(user.permissions)
      })
      .eq('id', user.id)))
      .then(results => {
        const failed = results.find(result => result.error);
        if (failed?.error) throw failed.error;
        setSyncError('');
      })
      .catch(reason => setSyncError(`No se pudieron guardar los perfiles: ${errorMessage(reason)}`));
  };

  const handleCreateStudent = async (student: {
    name: string;
    email: string;
    career: string;
    password: string;
  }) => {
    const client = supabase;
    if (!client || currentUser?.role !== 'admin') {
      throw new Error('Solo el administrador puede crear cuentas.');
    }
    const { data, error } = await client.functions.invoke<{ id: string; email: string; error?: string }>(
      'create-student',
      { body: student }
    );
    if (error) {
      throw new Error(data?.error || error.message);
    }
    setUsers(await loadProfiles(client));
  };

  const handleUpdateSections = (nextSections: AppSectionConfig[]) => {
    queueWorkspace({ ...workspace, sections: nextSections });
  };

  const handleUpdateSubjects = (nextSubjects: Subject[]) => {
    queueWorkspace({ ...workspace, subjects: nextSubjects });
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    if (!userStudyState) return;
    queueUserState({ ...userStudyState, settings: newSettings });
    const client = supabase;
    if (client && currentUser) {
      void (async () => {
        try {
          const { error } = await client.rpc('update_my_profile', {
            p_name: newSettings.studentName,
            p_career: newSettings.career
          });
          if (error) throw error;
          setCurrentUser({ ...currentUser, name: newSettings.studentName, career: newSettings.career });
          setUsers(previous => previous.map(user => user.id === currentUser.id
            ? { ...user, name: newSettings.studentName, career: newSettings.career }
            : user));
        } catch (reason) {
          setSyncError(`No se pudieron guardar los datos del perfil: ${errorMessage(reason)}`);
        }
      })();
    }
  };

  const handleChangePassword = async (password: string): Promise<void> => {
    const client = supabase;
    if (!client) throw new Error('Supabase no está configurado.');
    const { error } = await client.auth.updateUser({ password });
    if (error) throw error;
  };

  // Para alumnos: garantiza que exista su copia propia antes de editar o borrar.
  const withOwnSubjects = (state: UserStudyState): UserStudyState =>
    currentUser?.role === 'student' && !state.subjectsOwned
      ? seedOwnSubjects(state, workspace.subjects)
      : state;

  const handleUpdateSubject = (updated: Subject) => {
    if (!userStudyState) return;
    const base = withOwnSubjects(userStudyState);
    const exists = base.subjectOverrides.some(subject => subject.id === updated.id);
    const nextOverrides = exists
      ? base.subjectOverrides.map(subject => subject.id === updated.id ? updated : subject)
      : [...base.subjectOverrides, updated];
    queueUserState({ ...base, subjectOverrides: nextOverrides });
  };

  const handleDeleteSubject = (subjectId: string) => {
    if (!userStudyState || currentUser?.role !== 'student') return;
    const base = withOwnSubjects(userStudyState);
    queueUserState({
      ...base,
      subjectOverrides: base.subjectOverrides.filter(subject => subject.id !== subjectId),
      exams: base.exams.filter(item => item.subjectId !== subjectId),
      tasks: base.tasks.filter(item => item.subjectId !== subjectId),
      exercises: base.exercises.filter(item => item.subjectId !== subjectId),
      frequentErrors: base.frequentErrors.filter(item => item.subjectId !== subjectId),
      studySessions: base.studySessions.filter(item => item.subjectId !== subjectId),
      studyPlan: base.studyPlan.filter(item => item.subjectId !== subjectId)
    });
  };

  const handleUpdateTasks = (updatedTasks: Task[]) => {
    if (userStudyState) queueUserState({ ...userStudyState, tasks: updatedTasks });
  };

  const handleToggleTask = (taskId: string) => {
    handleUpdateTasks(tasks.map(task => task.id === taskId
      ? { ...task, completed: !task.completed }
      : task));
  };

  const handleUpdateExams = (updatedExams: Exam[]) => {
    if (!userStudyState) return;
    const updatedIds = new Set(updatedExams.map(exam => exam.id));
    const removedExamIds = new Set(exams.filter(exam => !updatedIds.has(exam.id)).map(exam => exam.id));
    queueUserState({
      ...userStudyState,
      exams: updatedExams,
      studyPlan: userStudyState.studyPlan.filter(item => !removedExamIds.has(item.examId)),
      tasks: userStudyState.tasks.filter(task => !task.examId || !removedExamIds.has(task.examId))
    });
  };

  const handleUpdateExercises = (updatedExercises: Exercise[]) => {
    if (userStudyState) queueUserState({ ...userStudyState, exercises: updatedExercises });
  };

  const handleUpdateFrequentErrors = (updatedErrors: FrequentError[]) => {
    if (userStudyState) queueUserState({ ...userStudyState, frequentErrors: updatedErrors });
  };

  const handleSaveStudySession = (studySession: StudySession) => {
    if (userStudyState) {
      queueUserState({
        ...userStudyState,
        studySessions: [{ ...studySession, studentId: currentUser?.id }, ...userStudyState.studySessions]
      });
    }
  };

  const handleUpdateStudyPlan = (newPlan: StudyPlanDayTask[]) => {
    if (userStudyState) queueUserState({ ...userStudyState, studyPlan: newPlan });
  };

  const handleTogglePlanTask = (planTaskId: string) => {
    handleUpdateStudyPlan(studyPlan.map(item => item.id === planTaskId
      ? { ...item, completed: !item.completed }
      : item));
  };

  const handleDismissNotification = (id: string) => {
    setActiveNotificationIds(previous => [...previous, id]);
  };

  const handleStartStudyWithTopic = (subjectId: string, topicTitle?: string) => {
    setStudyModeSubjectId(subjectId);
    setStudyModeTopicTitle(topicTitle);
    setActiveTab('study-mode');
  };

  const handleNavigateToSubject = (subjectId: string) => {
    setSelectedSubjectIdForDetail(subjectId);
    setActiveTab('subjects');
  };

  const handleTriggerReorganize = () => {
    const result = rebalancePendingTasks(tasks, settings.maxDailyStudyHours);
    handleUpdateTasks(result.updatedTasks);
    alert(result.summary);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) setSyncError(`No se pudo cerrar sesión: ${error.message}`);
  };

  const handleExportBackup = () => {
    if (!userStudyState) return;
    const json = createBackup(workspace, userStudyState);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `volt_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (json: string): Promise<void> => {
    if (!userStudyState || !currentUser) return;
    const backup: BackupData = parseBackup(json);
    if (currentUser.role === 'admin') {
      queueWorkspace(backup.workspace);
    }
    queueUserState(backup.userState);
    setActiveNotificationIds([]);
  };

  if (!isSupabaseConfigured || !supabase) {
    return <AuthView client={null} />;
  }

  if (!authReady) {
    return <main className="min-h-screen flex items-center justify-center text-sm text-slate-500">Conectando…</main>;
  }

  if (!session) {
    return <AuthView client={supabase} />;
  }

  if (!dataReady) {
    return <main className="min-h-screen flex items-center justify-center text-sm text-slate-500">Cargando y sincronizando tu espacio…</main>;
  }

  if (loadError) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <section className="max-w-lg rounded-3xl border border-rose-200 bg-white p-7 shadow-lg">
          <h1 className="text-lg font-bold text-rose-700">No se pudo cargar el espacio</h1>
          <p className="mt-2 text-sm text-slate-600">{loadError}</p>
          <button onClick={handleSignOut} className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
            Cerrar sesión
          </button>
        </section>
      </main>
    );
  }

  if (!currentUser) {
    return <main className="min-h-screen flex items-center justify-center text-sm text-slate-500">Cargando perfil…</main>;
  }

  if (currentUser.status === 'suspended') {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <section className="max-w-md rounded-3xl border border-amber-200 bg-white p-7 text-center shadow-lg">
          <h1 className="text-lg font-bold text-slate-800">Cuenta suspendida</h1>
          <p className="mt-2 text-sm text-slate-600">El administrador pausó el acceso a este espacio.</p>
          <button onClick={handleSignOut} className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
            Cerrar sesión
          </button>
        </section>
      </main>
    );
  }

  const customSection = sections.find(section => section.id === activeTab && section.isCustom);
  const adminStudySessions = adminStudyStates.flatMap(item => item.state.studySessions);
  const adminExercises = adminStudyStates.flatMap(item => item.state.exercises);

  return (
    <div
      data-app-theme={settings.theme}
      className="flex h-screen overflow-hidden bg-slate-50 text-slate-800 font-sans"
    >
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        sections={sections}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
        <Header
          currentUser={currentUser}
          onOpenQuickAdd={() => setShowQuickAdd(true)}
          onStartStudy={() => {
            setStudyModeSubjectId(undefined);
            setStudyModeTopicTitle(undefined);
            setActiveTab('study-mode');
          }}
          notifications={notifications}
          onDismissNotification={handleDismissNotification}
          onNavigate={setActiveTab}
          onTriggerReorganize={handleTriggerReorganize}
        />

        {(syncError || (currentUser.role === 'admin' && !sections.length && !subjects.length)) && (
          <div className={`px-5 py-2 text-xs ${syncError ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'}`}>
            {syncError || 'El espacio compartido está vacío. Agregá materias y secciones desde Administración.'}
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'admin-panel' && currentUser.role === 'admin' && (
            <AdminPanelView
              currentUser={currentUser}
              users={users}
              sections={sections}
              subjects={workspace.subjects}
              studySessions={adminStudySessions}
              exercises={adminExercises}
              onUpdateUsers={handleUpdateUsers}
              onUpdateSections={handleUpdateSections}
              onUpdateSubjects={handleUpdateSubjects}
              onCreateStudent={handleCreateStudent}
            />
          )}

          {activeTab === 'my-day' && (
            <MyDayView
              currentUser={currentUser}
              subjects={subjects}
              tasks={tasks}
              exams={exams}
              settings={settings}
              onToggleTask={handleToggleTask}
              onStartStudyWithTopic={handleStartStudyWithTopic}
              onUpdateTasks={handleUpdateTasks}
              onNavigateToSubject={handleNavigateToSubject}
              onNavigateToCalendar={() => setActiveTab('calendar')}
            />
          )}

          {activeTab === 'subjects' && (
            <SubjectsView
              currentUser={currentUser}
              subjects={subjects}
              exercises={exercises}
              onUpdateSubject={handleUpdateSubject}
              onDeleteSubject={handleDeleteSubject}
              selectedSubjectId={selectedSubjectIdForDetail}
              onClearSelectedSubject={() => setSelectedSubjectIdForDetail(undefined)}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              currentUser={currentUser}
              subjects={subjects}
              exams={exams}
              tasks={tasks}
              studyPlan={studyPlan}
              settings={settings}
              onUpdateStudyPlan={handleUpdateStudyPlan}
              onUpdateTasks={handleUpdateTasks}
              onTogglePlanTask={handleTogglePlanTask}
            />
          )}

          {activeTab === 'exams' && (
            <ExamsView
              currentUser={currentUser}
              exams={exams}
              subjects={subjects}
              exercises={exercises}
              settings={settings}
              onUpdateExams={handleUpdateExams}
              onPlanExam={() => setActiveTab('calendar')}
              onNavigateToExercises={subjectId => {
                setSelectedSubjectIdForDetail(subjectId);
                setActiveTab('exercises');
              }}
            />
          )}

          {activeTab === 'study-mode' && (
            <StudyModeView
              currentUser={currentUser}
              subjects={subjects}
              settings={settings}
              onSaveSession={handleSaveStudySession}
              initialSubjectId={studyModeSubjectId}
              initialTopicTitle={studyModeTopicTitle}
            />
          )}

          {activeTab === 'exercises' && (
            <ExerciseBankView
              currentUser={currentUser}
              subjects={subjects}
              exercises={exercises}
              onUpdateExercises={handleUpdateExercises}
              selectedSubjectId={selectedSubjectIdForDetail}
            />
          )}

          {activeTab === 'frequent-errors' && (
            <FrequentErrorsView
              currentUser={currentUser}
              subjects={subjects}
              errors={frequentErrors}
              onUpdateErrors={handleUpdateFrequentErrors}
              selectedSubjectId={selectedSubjectIdForDetail}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView
              currentUser={currentUser}
              subjects={subjects}
              studySessions={studySessions}
              exercises={exercises}
              exams={exams}
              tasks={tasks}
            />
          )}

          {activeTab === 'settings' && userStudyState && (
            <SettingsView
              currentUser={currentUser}
              settings={settings}
              workspace={workspace}
              userState={userStudyState}
              onUpdateSettings={handleUpdateSettings}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onChangePassword={handleChangePassword}
            />
          )}

          {customSection && <DynamicSectionView section={customSection} />}
        </main>
      </div>

      {showQuickAdd && (
        <QuickAddModal
          subjects={subjects}
          onClose={() => setShowQuickAdd(false)}
          onAddTask={task => handleUpdateTasks([task, ...tasks])}
          onAddExam={exam => handleUpdateExams([...exams, exam])}
        />
      )}
    </div>
  );
};

export default App;
