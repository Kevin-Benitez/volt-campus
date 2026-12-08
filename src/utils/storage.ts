import { 
  Subject, 
  Exam, 
  Task, 
  Exercise, 
  FrequentError, 
  AppSettings, 
  StudySession, 
  StudyPlanDayTask,
  NotificationItem,
  User,
  AppSectionConfig
} from '../types';
import { 
  INITIAL_SETTINGS, 
  INITIAL_SUBJECTS, 
  INITIAL_EXAMS, 
  INITIAL_TASKS, 
  INITIAL_EXERCISES, 
  INITIAL_FREQUENT_ERRORS,
  INITIAL_USERS,
  INITIAL_SECTIONS
} from './mockData';

const STORAGE_KEYS = {
  SETTINGS: 'volt_settings_v2',
  SUBJECTS: 'volt_subjects_v2',
  EXAMS: 'volt_exams_v2',
  TASKS: 'volt_tasks_v2',
  EXERCISES: 'volt_exercises_v2',
  ERRORS: 'volt_frequent_errors_v2',
  SESSIONS: 'volt_study_sessions_v2',
  STUDY_PLAN: 'volt_study_plan_v2',
  USERS: 'volt_users_v2',
  CURRENT_USER_ID: 'volt_current_user_id_v2',
  SECTIONS: 'volt_sections_v2',
  ADMIN_CREDENTIAL: 'volt_admin_credential_v1'
};

export class AppStorage {
  private static cleanupPredeterminedDataOnce(): void {
    if (localStorage.getItem('volt_predetermined_data_removed_v1') === 'true') return;

    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
    localStorage.removeItem(STORAGE_KEYS.EXAMS);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    localStorage.removeItem(STORAGE_KEYS.EXERCISES);
    localStorage.removeItem(STORAGE_KEYS.ERRORS);
    localStorage.removeItem(STORAGE_KEYS.SESSIONS);
    localStorage.removeItem(STORAGE_KEYS.STUDY_PLAN);
    localStorage.setItem('volt_predetermined_data_removed_v1', 'true');
  }

  private static async deriveAdminPassword(password: string, salt: Uint8Array, iterations: number): Promise<string> {
    if (!globalThis.crypto?.subtle) {
      throw new Error('El navegador no ofrece cifrado seguro para configurar el acceso.');
    }

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      key,
      256
    );
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
  }

  static hasAdminPassword(): boolean {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_CREDENTIAL) !== null;
  }

  static async setAdminPassword(password: string): Promise<void> {
    if (password.length < 8) {
      throw new Error('La contraseña debe tener al menos 8 caracteres.');
    }
    if (!globalThis.crypto?.getRandomValues) {
      throw new Error('El navegador no ofrece generación segura de claves.');
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iterations = 210000;
    const hash = await this.deriveAdminPassword(password, salt, iterations);
    const saltValue = btoa(String.fromCharCode(...salt));
    localStorage.setItem(
      STORAGE_KEYS.ADMIN_CREDENTIAL,
      `pbkdf2-sha256$${iterations}$${saltValue}$${hash}`
    );
  }

  static async verifyAdminPassword(password: string): Promise<boolean> {
    const credential = localStorage.getItem(STORAGE_KEYS.ADMIN_CREDENTIAL);
    if (!credential) return false;

    const [algorithm, rawIterations, saltValue, expectedHash] = credential.split('$');
    const iterations = Number(rawIterations);
    if (
      algorithm !== 'pbkdf2-sha256' ||
      !Number.isInteger(iterations) ||
      iterations < 100000 ||
      iterations > 600000 ||
      !saltValue ||
      !expectedHash
    ) {
      throw new Error('La configuración de acceso está dañada. Restablecé los datos locales.');
    }

    const salt = Uint8Array.from(atob(saltValue), char => char.charCodeAt(0));
    const actualHash = await this.deriveAdminPassword(password, salt, iterations);
    return actualHash === expectedHash;
  }

  // Users (Admin + Students)
  static getUsers(): User[] {
    this.cleanupPredeterminedDataOnce();
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      this.saveUsers(INITIAL_USERS);
      return INITIAL_USERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_USERS;
    }
  }

  static saveUsers(users: User[]): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  static getCurrentUser(): User {
    const users = this.getUsers();
    const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    const found = users.find(u => u.id === currentId);
    if (found) return found;
    // Default to admin or first user
    const defaultUser = users[0] || INITIAL_USERS[0];
    this.setCurrentUserId(defaultUser.id);
    return defaultUser;
  }

  static setCurrentUserId(userId: string): void {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
  }

  // Sections (Core + Dynamic Admin Sections)
  static getSections(): AppSectionConfig[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SECTIONS);
    if (!raw) {
      this.saveSections(INITIAL_SECTIONS);
      return INITIAL_SECTIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_SECTIONS;
    }
  }

  static saveSections(sections: AppSectionConfig[]): void {
    localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(sections));
  }

  // Settings
  static getSettings(): AppSettings {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) {
      this.saveSettings(INITIAL_SETTINGS);
      return INITIAL_SETTINGS;
    }
    try {
      return { ...INITIAL_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return INITIAL_SETTINGS;
    }
  }

  static saveSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  // Subjects
  static getSubjects(): Subject[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    if (!localStorage.getItem('volt_subjects_seed_v2')) {
      let persistedSubjects: Subject[] = [];
      if (raw) {
        try {
          persistedSubjects = JSON.parse(raw);
        } catch {
          persistedSubjects = [];
        }
      }

      const subjectsById = new Map(persistedSubjects.map(subject => [subject.id, subject]));
      INITIAL_SUBJECTS.forEach(subject => {
        if (!subjectsById.has(subject.id)) {
          subjectsById.set(subject.id, subject);
        }
      });

      const migratedSubjects = Array.from(subjectsById.values());
      this.saveSubjects(migratedSubjects);
      localStorage.setItem('volt_subjects_seed_v2', 'true');
    }

    const currentRaw = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    if (!currentRaw) {
      this.saveSubjects(INITIAL_SUBJECTS);
      return INITIAL_SUBJECTS;
    }
    try {
      return JSON.parse(currentRaw);
    } catch {
      return INITIAL_SUBJECTS;
    }
  }

  static saveSubjects(subjects: Subject[]): void {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }

  // Exams
  static getExams(): Exam[] {
    const raw = localStorage.getItem(STORAGE_KEYS.EXAMS);
    if (!raw) {
      this.saveExams(INITIAL_EXAMS);
      return INITIAL_EXAMS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_EXAMS;
    }
  }

  static saveExams(exams: Exam[]): void {
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(exams));
  }

  // Tasks
  static getTasks(): Task[] {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) {
      this.saveTasks(INITIAL_TASKS);
      return INITIAL_TASKS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_TASKS;
    }
  }

  static saveTasks(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }

  // Exercises
  static getExercises(): Exercise[] {
    const raw = localStorage.getItem(STORAGE_KEYS.EXERCISES);
    if (!raw) {
      this.saveExercises(INITIAL_EXERCISES);
      return INITIAL_EXERCISES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_EXERCISES;
    }
  }

  static saveExercises(exercises: Exercise[]): void {
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(exercises));
  }

  // Frequent Errors
  static getFrequentErrors(): FrequentError[] {
    const raw = localStorage.getItem(STORAGE_KEYS.ERRORS);
    if (!raw) {
      this.saveFrequentErrors(INITIAL_FREQUENT_ERRORS);
      return INITIAL_FREQUENT_ERRORS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_FREQUENT_ERRORS;
    }
  }

  static saveFrequentErrors(errors: FrequentError[]): void {
    localStorage.setItem(STORAGE_KEYS.ERRORS, JSON.stringify(errors));
  }

  // Study Sessions
  static getStudySessions(): StudySession[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (!raw) {
      this.saveStudySessions([]);
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static saveStudySessions(sessions: StudySession[]): void {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
  }

  // Study Plan items
  static getStudyPlan(): StudyPlanDayTask[] {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDY_PLAN);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static saveStudyPlan(plan: StudyPlanDayTask[]): void {
    localStorage.setItem(STORAGE_KEYS.STUDY_PLAN, JSON.stringify(plan));
  }

  // Generate automated reminders
  static generateSmartReminders(): NotificationItem[] {
    const exams = this.getExams();
    const tasks = this.getTasks();
    const subjects = this.getSubjects();
    const sessions = this.getStudySessions();
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const notifications: NotificationItem[] = [];

    // 1. Exam proximity reminder
    exams.forEach(exam => {
      const eDate = new Date(exam.date);
      eDate.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((eDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const subject = subjects.find(s => s.id === exam.subjectId);

      if (diffDays >= 0 && diffDays <= 7) {
        notifications.push({
          id: `notif-exam-${exam.id}`,
          type: 'exam_soon',
          title: `¡${exam.title} en ${diffDays === 0 ? '¡HOY!' : diffDays === 1 ? 'mañana' : `${diffDays} días`}!`,
          message: `Materia: ${subject?.name || 'Materia'}. Revisá los temas pendientes y ejercicios clave.`,
          date: new Date().toISOString(),
          isRead: false,
          subjectId: exam.subjectId
        });
      }
    });

    // 2. Overdue or imminent task reminders
    tasks.filter(t => !t.completed).forEach(task => {
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (diff <= 1) {
        notifications.push({
          id: `notif-task-${task.id}`,
          type: 'delivery_soon',
          title: diff < 0 ? 'Tarea vencida pendiente' : diff === 0 ? 'Tarea para hoy' : 'Tarea para mañana',
          message: task.title,
          date: new Date().toISOString(),
          isRead: false,
          subjectId: task.subjectId
        });
      }
    });

    // 3. Inactive subject (> 4 days without session)
    subjects.forEach(subject => {
      const subjectSessions = sessions.filter(s => s.subjectId === subject.id);
      if (subjectSessions.length > 0) {
        const latestSessionDate = new Date(Math.max(...subjectSessions.map(s => new Date(s.date).getTime())));
        latestSessionDate.setHours(0, 0, 0, 0);
        const daysSinceStudy = Math.ceil((now.getTime() - latestSessionDate.getTime()) / (1000 * 60 * 60 * 24));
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
      }
    });

    return notifications;
  }

  // Backup & Restore
  static exportFullBackup(): string {
    const backup = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      users: this.getUsers(),
      sections: this.getSections(),
      settings: this.getSettings(),
      subjects: this.getSubjects(),
      exams: this.getExams(),
      tasks: this.getTasks(),
      exercises: this.getExercises(),
      frequentErrors: this.getFrequentErrors(),
      studySessions: this.getStudySessions(),
      studyPlan: this.getStudyPlan()
    };
    return JSON.stringify(backup, null, 2);
  }

  static importFullBackup(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.users) this.saveUsers(data.users);
      if (data.sections) this.saveSections(data.sections);
      if (data.settings) this.saveSettings(data.settings);
      if (data.subjects) this.saveSubjects(data.subjects);
      if (data.exams) this.saveExams(data.exams);
      if (data.tasks) this.saveTasks(data.tasks);
      if (data.exercises) this.saveExercises(data.exercises);
      if (data.frequentErrors) this.saveFrequentErrors(data.frequentErrors);
      if (data.studySessions) this.saveStudySessions(data.studySessions);
      if (data.studyPlan) this.saveStudyPlan(data.studyPlan);
      return true;
    } catch (e) {
      console.error('Error importing backup:', e);
      return false;
    }
  }

  static resetToDefault(): void {
    localStorage.clear();
    this.saveUsers(INITIAL_USERS);
    this.saveSections(INITIAL_SECTIONS);
    this.saveSettings(INITIAL_SETTINGS);
    this.saveSubjects(INITIAL_SUBJECTS);
    this.saveExams(INITIAL_EXAMS);
    this.saveTasks(INITIAL_TASKS);
    this.saveExercises(INITIAL_EXERCISES);
    this.saveFrequentErrors(INITIAL_FREQUENT_ERRORS);
    this.getStudySessions();
  }
}
