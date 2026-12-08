// Types for Volt - Multi-Student & Admin Platform

export type UserRole = 'admin' | 'student';

export interface StudentPermissions {
  canCreateSubjects: boolean;
  canEditSyllabus: boolean;
  canAddExercises: boolean;
  canLogErrors: boolean;
  canUseStudyMode: boolean;
  canExportBackup: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  career: string;
  avatarColor: string;
  permissions: StudentPermissions;
  status: 'active' | 'suspended';
  enrolledSubjectIds: string[];
  createdAt: string;
}

export interface AppSectionConfig {
  id: string;
  title: string;
  description: string;
  iconName: string;
  isEnabledForStudents: boolean;
  isCustom?: boolean;
  customContent?: string;
  requiredPermission?: keyof StudentPermissions;
}

export type TopicMastery = 'not_seen' | 'studying' | 'understood' | 'mastered';

export type ExerciseStatus = 
  | 'unsolved'           // Sin resolver
  | 'attempted'          // Intentado
  | 'with_help'          // Resuelto con ayuda
  | 'solved_alone'       // Resuelto sola
  | 'mastered_multiple'; // Resuelto correctamente varias veces

export type ExerciseDifficulty = 'easy' | 'medium' | 'hard';

export interface Topic {
  id: string;
  unitId: string;
  title: string;
  description?: string;
  mastery: TopicMastery;
  needsReinforcement: boolean;
  lastStudiedDate?: string;
  estimatedHours: number;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  description?: string;
  topics: Topic[];
}

export interface ScheduleItem {
  day: 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado';
  startTime: string; // "14:00"
  endTime: string;   // "18:00"
  type: 'teoria' | 'practica' | 'laboratorio';
  classroom?: string;
}

export interface SubjectResource {
  id: string;
  title: string;
  url: string;
  type: 'video' | 'link' | 'book' | 'simulator' | 'datasheet';
  description?: string;
}

export interface SubjectNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  unitId?: string;
  updatedAt: string;
  attachments?: {
    name: string;
    url?: string;
    type: 'pdf' | 'image' | 'link';
    size?: string;
  }[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  iconName: string;
  teacher?: string;
  difficulty: number; // 1 to 5
  currentGrade?: number;
  schedules: ScheduleItem[];
  syllabus: Unit[];
  notes: SubjectNote[];
  resources: SubjectResource[];
  studentId?: string; // Optional: student ownership, or global
}

export interface Exercise {
  id: string;
  subjectId: string;
  studentId?: string;
  unitId?: string;
  topicTitle?: string;
  code: string;
  title: string;
  statement: string;
  difficulty: ExerciseDifficulty;
  status: ExerciseStatus;
  timesSolved: number;
  pdfAttachment?: string;
  solutionNotes?: string;
  lastSolvedAt?: string;
  createdAt: string;
}

export interface FrequentError {
  id: string;
  subjectId: string;
  studentId?: string;
  topic: string;
  title: string;
  description: string;
  whyItHappened: string;
  howToSolve: string;
  keyFormulas?: string;
  severity: 'low' | 'medium' | 'critical';
  createdAt: string;
}

export interface Exam {
  id: string;
  subjectId: string;
  studentId?: string;
  title: string;
  type: 'parcial' | 'recuperatorio' | 'final' | 'tp';
  date: string;
  time: string;
  classroom?: string;
  unitsIncluded: string[];
  targetGrade: number;
  actualGrade?: number;
  preparationNotes?: string;
}

export interface StudyPlanDayTask {
  id: string;
  examId: string;
  date: string;
  subjectId: string;
  studentId?: string;
  topicTitle: string;
  taskType: 'theory' | 'exercises' | 'review' | 'mock_exam';
  targetExerciseCount: number;
  estimatedMinutes: number;
  completed: boolean;
}

export interface Task {
  id: string;
  subjectId: string;
  studentId?: string;
  title: string;
  description?: string;
  dueDate: string;
  estimatedHours: number;
  completed: boolean;
  type: 'study' | 'exercise' | 'homework' | 'review' | 'exam_prep';
  topicId?: string;
  examId?: string;
  priorityScore?: number;
  priorityCategory?: 'critical' | 'high' | 'medium' | 'low';
  priorityReason?: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  studentId?: string;
  topicId?: string;
  date: string;
  durationMinutes: number;
  mode: 'pomodoro' | 'stopwatch' | 'timer';
  goal: string;
  completedGoal: boolean;
  interruptionsCount: number;
  interruptionsNotes: string[];
  comprehensionRating: 1 | 2 | 3 | 4 | 5;
}

export interface NotificationItem {
  id: string;
  type: 'exam_soon' | 'spaced_rep' | 'delivery_soon' | 'inactive_subject' | 'class_prep';
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  subjectId?: string;
}

export interface AppSettings {
  studentName: string;
  career: string;
  maxDailyStudyHours: number;
  pomodoroWorkMin: number;
  pomodoroShortBreakMin: number;
  pomodoroLongBreakMin: number;
  audioEnabled: boolean;
  theme: 'light' | 'paper' | 'soft-indigo';
}

export type ActiveTab = 
  | 'my-day'
  | 'subjects'
  | 'calendar'
  | 'exams'
  | 'study-mode'
  | 'exercises'
  | 'frequent-errors'
  | 'stats'
  | 'settings'
  | 'admin-panel'
  | string; // Allows dynamic sections created by the admin!
