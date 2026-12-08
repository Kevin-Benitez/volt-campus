import {
  AppSectionConfig,
  AppSettings,
  Exam,
  Exercise,
  FrequentError,
  NotificationItem,
  StudyPlanDayTask,
  StudySession,
  Subject,
  Task
} from '../types';
import { INITIAL_SETTINGS } from './mockData';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface WorkspaceState {
  subjects: Subject[];
  sections: AppSectionConfig[];
}

export interface UserStudyState {
  settings: AppSettings;
  exams: Exam[];
  tasks: Task[];
  exercises: Exercise[];
  frequentErrors: FrequentError[];
  studySessions: StudySession[];
  studyPlan: StudyPlanDayTask[];
  subjectOverrides: Subject[];
  // true cuando el alumno ya tiene su copia propia de materias (en subjectOverrides)
  subjectsOwned: boolean;
}

export const EMPTY_WORKSPACE: WorkspaceState = {
  subjects: [],
  sections: []
};

export const createEmptyUserStudyState = (name = '', career = ''): UserStudyState => ({
  settings: {
    ...INITIAL_SETTINGS,
    studentName: name || INITIAL_SETTINGS.studentName,
    career: career || INITIAL_SETTINGS.career
  },
  exams: [],
  tasks: [],
  exercises: [],
  frequentErrors: [],
  studySessions: [],
  studyPlan: [],
  subjectOverrides: [],
  subjectsOwned: false
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const arrayAt = <T>(record: Record<string, unknown>, key: string): T[] => {
  const value = record[key];
  if (!Array.isArray(value)) {
    throw new Error(`El respaldo o los datos sincronizados no contienen una lista válida de "${key}".`);
  }
  return value as T[];
};

export const parseWorkspaceState = (value: unknown): WorkspaceState => {
  if (!isRecord(value)) throw new Error('Los datos compartidos de la cátedra tienen un formato inválido.');
  return {
    subjects: arrayAt<Subject>(value, 'subjects'),
    sections: arrayAt<AppSectionConfig>(value, 'sections')
  };
};

export const parseUserStudyState = (value: unknown): UserStudyState => {
  if (!isRecord(value) || !isRecord(value.settings)) {
    throw new Error('Los datos personales sincronizados tienen un formato inválido.');
  }
  return {
    settings: { ...INITIAL_SETTINGS, ...value.settings } as AppSettings,
    exams: arrayAt<Exam>(value, 'exams'),
    tasks: arrayAt<Task>(value, 'tasks'),
    exercises: arrayAt<Exercise>(value, 'exercises'),
    frequentErrors: arrayAt<FrequentError>(value, 'frequentErrors'),
    studySessions: arrayAt<StudySession>(value, 'studySessions'),
    studyPlan: arrayAt<StudyPlanDayTask>(value, 'studyPlan'),
    subjectOverrides: arrayAt<Subject>(value, 'subjectOverrides'),
    subjectsOwned: value.subjectsOwned === true
  };
};

export const mergeSubjectsWithPersonalProgress = (
  sharedSubjects: Subject[],
  personalSubjects: Subject[]
): Subject[] => {
  const personalById = new Map(personalSubjects.map(subject => [subject.id, subject]));
  return sharedSubjects.map(shared => {
    const personal = personalById.get(shared.id);
    if (!personal) return shared;

    return {
      ...shared,
      notes: personal.notes,
      syllabus: shared.syllabus.map(unit => {
        const personalUnit = personal.syllabus.find(candidate => candidate.id === unit.id);
        return {
          ...unit,
          topics: unit.topics.map(topic => {
            const personalTopic = personalUnit?.topics.find(candidate => candidate.id === topic.id);
            return personalTopic
              ? {
                  ...topic,
                  mastery: personalTopic.mastery,
                  needsReinforcement: personalTopic.needsReinforcement,
                  lastStudiedDate: personalTopic.lastStudiedDate
                }
              : topic;
          })
        };
      })
    };
  });
};

// Copia las materias base a la cuenta del alumno para que las pueda editar libremente.
export const seedOwnSubjects = (
  state: UserStudyState,
  sharedSubjects: Subject[]
): UserStudyState => ({
  ...state,
  subjectOverrides: mergeSubjectsWithPersonalProgress(sharedSubjects, state.subjectOverrides),
  subjectsOwned: true
});

export const generateSmartReminders = (
  exams: Exam[],
  tasks: Task[],
  subjects: Subject[],
  sessions: StudySession[]
): NotificationItem[] => {
  const notifications: NotificationItem[] = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  exams.forEach(exam => {
    const examDate = new Date(exam.date);
    examDate.setHours(0, 0, 0, 0);
    const days = Math.ceil((examDate.getTime() - now.getTime()) / 86400000);
    const subject = subjects.find(candidate => candidate.id === exam.subjectId);
    if (days >= 0 && days <= 7) {
      notifications.push({
        id: `notif-exam-${exam.id}`,
        type: 'exam_soon',
        title: `¡${exam.title} en ${days === 0 ? '¡HOY!' : days === 1 ? 'mañana' : `${days} días`}!`,
        message: `Materia: ${subject?.name || 'Materia'}. Revisá los temas pendientes y ejercicios clave.`,
        date: new Date().toISOString(),
        isRead: false,
        subjectId: exam.subjectId
      });
    }
  });

  tasks.filter(task => !task.completed).forEach(task => {
    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    const days = Math.ceil((dueDate.getTime() - now.getTime()) / 86400000);
    if (days <= 1) {
      notifications.push({
        id: `notif-task-${task.id}`,
        type: 'delivery_soon',
        title: days < 0 ? 'Tarea vencida pendiente' : days === 0 ? 'Tarea para hoy' : 'Tarea para mañana',
        message: task.title,
        date: new Date().toISOString(),
        isRead: false,
        subjectId: task.subjectId
      });
    }
  });

  subjects.forEach(subject => {
    const subjectSessions = sessions.filter(session => session.subjectId === subject.id);
    if (subjectSessions.length === 0) return;
    const latest = new Date(Math.max(...subjectSessions.map(session => new Date(session.date).getTime())));
    latest.setHours(0, 0, 0, 0);
    const daysSinceStudy = Math.ceil((now.getTime() - latest.getTime()) / 86400000);
    if (daysSinceStudy >= 4 && subject.difficulty >= 4) {
      notifications.push({
        id: `notif-inactive-${subject.id}`,
        type: 'inactive_subject',
        title: `Materia sin actividad: ${subject.name}`,
        message: `Llevás ${daysSinceStudy} días sin registrar estudio en esta materia de alta dificultad.`,
        date: new Date().toISOString(),
        isRead: false,
        subjectId: subject.id
      });
    }
  });

  return notifications;
};

export interface BackupData {
  version: 1;
  exportedAt: string;
  workspace: WorkspaceState;
  userState: UserStudyState;
}

export const createBackup = (workspace: WorkspaceState, userState: UserStudyState): string =>
  JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      workspace,
      userState
    } satisfies BackupData,
    null,
    2
  );

export const parseBackup = (json: string): BackupData => {
  const value: unknown = JSON.parse(json);
  if (!isRecord(value) || value.version !== 1) {
    throw new Error('El respaldo no corresponde a una versión compatible de Volt.');
  }
  if (!isRecord(value.workspace) || !isRecord(value.userState)) {
    throw new Error('El respaldo está incompleto o tiene una estructura inválida.');
  }
  return {
    version: 1,
    exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : '',
    workspace: parseWorkspaceState(value.workspace),
    userState: parseUserStudyState(value.userState)
  };
};

export const serializeJson = (value: unknown): Json => JSON.parse(JSON.stringify(value)) as Json;
