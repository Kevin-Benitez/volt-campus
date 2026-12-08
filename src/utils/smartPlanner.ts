import { Subject, Task, Exam, StudyPlanDayTask } from '../types';

/**
 * SMART PRIORITIZATION ENGINE
 * Principo 2: Distinguir lo urgente de lo importante.
 * 
 * Orders tasks taking into account:
 * 1. Proximidad de la fecha límite (Deadline closeness)
 * 2. Cercanía del examen de la materia (Exam proximity)
 * 3. Dificultad de la materia (Subject difficulty, 1-5)
 * 4. Nivel de dominio del tema asociado o necesidad de refuerzo
 */
export function calculateTaskPriority(
  task: Task,
  subjects: Subject[],
  exams: Exam[]
): { score: number; category: 'critical' | 'high' | 'medium' | 'low'; reason: string } {
  const subject = subjects.find(s => s.id === task.subjectId);
  const difficulty = subject ? subject.difficulty : 3;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  // 1. Days until task due date
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDaysTask = Math.max(0, Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

  // 2. Nearest exam for this subject
  const subjectExams = exams
    .filter(e => e.subjectId === task.subjectId)
    .map(e => {
      const eDate = new Date(e.date);
      eDate.setHours(0, 0, 0, 0);
      return Math.ceil((eDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    })
    .filter(days => days >= 0);

  const nearestExamDays = subjectExams.length > 0 ? Math.min(...subjectExams) : 999;

  // 3. Topic mastery check (if associated)
  let topicNeedsReinforcement = false;
  if (subject && task.topicId) {
    for (const unit of subject.syllabus) {
      const foundTopic = unit.topics.find(t => t.id === task.topicId);
      if (foundTopic && (foundTopic.needsReinforcement || foundTopic.mastery === 'not_seen' || foundTopic.mastery === 'studying')) {
        topicNeedsReinforcement = true;
        break;
      }
    }
  }

  // Scoring weights:
  // Base 100 max
  let score = 0;
  let reason = '';

  // Deadline urgency (0-35 pts)
  if (diffDaysTask === 0) {
    score += 35;
    reason = 'Vence hoy';
  } else if (diffDaysTask <= 1) {
    score += 30;
    reason = 'Vence mañana';
  } else if (diffDaysTask <= 3) {
    score += 22;
    reason = `Vence en ${diffDaysTask} días`;
  } else if (diffDaysTask <= 7) {
    score += 14;
    reason = `Vence esta semana (${diffDaysTask}d)`;
  } else {
    score += Math.max(2, 10 - diffDaysTask);
    reason = `Vence en ${diffDaysTask} días`;
  }

  // Exam proximity (0-35 pts)
  if (nearestExamDays <= 3) {
    score += 35;
    reason += ' • ¡Parcial en menos de 72hs!';
  } else if (nearestExamDays <= 7) {
    score += 28;
    reason += ' • Parcial dentro de 7 días';
  } else if (nearestExamDays <= 14) {
    score += 18;
    reason += ' • Parcial próximo';
  } else if (nearestExamDays <= 21) {
    score += 10;
  }

  // Difficulty multiplier (0-15 pts)
  score += difficulty * 3; // (Difficulty 5 = 15 pts)

  // Learning / Mastery check (0-15 pts)
  if (topicNeedsReinforcement) {
    score += 15;
    reason += ' • Requiere refuerzo conceptual';
  }

  let category: 'critical' | 'high' | 'medium' | 'low';
  if (score >= 75) category = 'critical';
  else if (score >= 50) category = 'high';
  else if (score >= 30) category = 'medium';
  else category = 'low';

  return { score, category, reason };
}

/**
 * SMART EXAM STUDY DISTRIBUTOR
 * Principio 3: Planificación realista (no llenar el día con tareas imposibles).
 * 
 * Si agregás un parcial dentro de X días, distribuye automáticamente los temas
 * respetando el límite diario de horas del estudiante (ej: 4 horas disponibles).
 */
export function generateSmartExamPlan(
  exam: Exam,
  subject: Subject,
  maxDailyHours: number = 4.0
): StudyPlanDayTask[] {
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const examDate = new Date(exam.date);
  examDate.setHours(0, 0, 0, 0);

  const totalDaysRemaining = Math.max(1, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  
  // Reserve the last day for full simulated mock exam and formula cheat sheet consolidation
  const studyDaysCount = Math.max(1, totalDaysRemaining - 1);

  // Gather all topics from the units included in the exam
  const relevantUnits = subject.syllabus.filter(u => 
    exam.unitsIncluded.length === 0 || exam.unitsIncluded.includes(u.title) || exam.unitsIncluded.includes(u.id)
  );

  const allTopics = relevantUnits.flatMap(u => 
    u.topics.map(t => ({
      ...t,
      unitTitle: u.title
    }))
  );

  // Separate topics by mastery: reinforce or not seen first, already understood later
  const topicsToStudy = [...allTopics].sort((a, b) => {
    const priorityA = a.needsReinforcement ? 0 : a.mastery === 'not_seen' ? 1 : a.mastery === 'studying' ? 2 : 3;
    const priorityB = b.needsReinforcement ? 0 : b.mastery === 'not_seen' ? 1 : b.mastery === 'studying' ? 2 : 3;
    return priorityA - priorityB;
  });

  const plannedTasks: StudyPlanDayTask[] = [];

  // Maximum hours we can allocate per day to THIS subject exam without exceeding maxDailyHours
  // Allow up to 70% of maxDailyHours for this subject (e.g. 2.8h) if other subjects exist, or up to maxDailyHours.
  const dailySubjectCap = Math.min(maxDailyHours, 3.5);

  let currentTopicIdx = 0;

  for (let dayOffset = 0; dayOffset < studyDaysCount; dayOffset++) {
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + dayOffset);
    const dateStr = targetDate.toISOString().split('T')[0];

    let allocatedMinutesToday = 0;
    const maxMinutesToday = dailySubjectCap * 60;

    // Distribute 1-2 topics per day + practical exercises
    while (currentTopicIdx < topicsToStudy.length && allocatedMinutesToday + 60 <= maxMinutesToday) {
      const topic = topicsToStudy[currentTopicIdx];
      const timeForTopic = topic.needsReinforcement ? 75 : 50;

      plannedTasks.push({
        id: `plan-${exam.id}-d${dayOffset}-t${topic.id}`,
        examId: exam.id,
        date: dateStr,
        subjectId: subject.id,
        topicTitle: `${topic.unitTitle}: ${topic.title}`,
        taskType: topic.mastery === 'not_seen' ? 'theory' : 'exercises',
        targetExerciseCount: topic.needsReinforcement ? 4 : 2,
        estimatedMinutes: Math.min(timeForTopic, maxMinutesToday - allocatedMinutesToday),
        completed: false
      });

      allocatedMinutesToday += timeForTopic;
      currentTopicIdx++;
    }

    // If day still has spare time, add exercise consolidation
    if (allocatedMinutesToday < maxMinutesToday && dayOffset % 2 === 1) {
      plannedTasks.push({
        id: `plan-${exam.id}-d${dayOffset}-exercises`,
        examId: exam.id,
        date: dateStr,
        subjectId: subject.id,
        topicTitle: `Banco de Ejercicios y Errores de ${subject.name}`,
        taskType: 'exercises',
        targetExerciseCount: 3,
        estimatedMinutes: Math.min(45, maxMinutesToday - allocatedMinutesToday),
        completed: false
      });
    }
  }

  // Final day (Day before exam): Simulated Exam & Formula consolidation
  if (totalDaysRemaining > 1) {
    const finalReviewDate = new Date(examDate);
    finalReviewDate.setDate(examDate.getDate() - 1);
    const finalDateStr = finalReviewDate.toISOString().split('T')[0];

    plannedTasks.push({
      id: `plan-${exam.id}-simulacro`,
      examId: exam.id,
      date: finalDateStr,
      subjectId: subject.id,
      topicTitle: 'Simulacro de Parcial con tiempo real + Hoja de Fórmulas',
      taskType: 'mock_exam',
      targetExerciseCount: 5,
      estimatedMinutes: Math.min(150, maxDailyHours * 60),
      completed: false
    });
  }

  return plannedTasks;
}

/**
 * ADAPTIVE RE-PLANNER (FLEXIBILIDAD)
 * Principio 5: Si un día no cumplís el horario, la aplicación reorganiza
 * lo pendiente sin hacerte empezar de cero.
 */
export function rebalancePendingTasks(
  tasks: Task[],
  maxDailyHours: number = 4.0
): { updatedTasks: Task[]; summary: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split('T')[0];

  // Find uncompleted tasks that are overdue or scheduled for earlier
  const overdueTasks = tasks.filter(t => !t.completed && t.dueDate < todayStr);
  const futureTasks = tasks.filter(t => t.completed || t.dueDate >= todayStr);

  if (overdueTasks.length === 0) {
    return {
      updatedTasks: tasks,
      summary: '¡Estás al día! No tenés tareas pendientes atrasadas para redistribuir.'
    };
  }

  // Calculate day-by-day load starting from today
  const dailyLoads: Record<string, number> = {};

  // Initialize today and next 7 days
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dailyLoads[d.toISOString().split('T')[0]] = 0;
  }

  // Sum already planned uncompleted future tasks
  futureTasks.forEach(t => {
    if (!t.completed && dailyLoads[t.dueDate] !== undefined) {
      dailyLoads[t.dueDate] += t.estimatedHours || 1;
    }
  });

  const rescheduledOverdue: Task[] = [];

  for (const task of overdueTasks) {
    // Find the earliest day with capacity
    let assignedDate = todayStr;
    const taskHours = task.estimatedHours || 1;

    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dStr = d.toISOString().split('T')[0];

      if ((dailyLoads[dStr] || 0) + taskHours <= maxDailyHours) {
        assignedDate = dStr;
        dailyLoads[dStr] = (dailyLoads[dStr] || 0) + taskHours;
        break;
      }
    }

    rescheduledOverdue.push({
      ...task,
      dueDate: assignedDate
    });
  }

  const updatedTasks = [...futureTasks, ...rescheduledOverdue];

  return {
    updatedTasks,
    summary: `Se reorganizaron ${overdueTasks.length} tarea(s) atrasadas en los próximos días respetando tu límite de ${maxDailyHours} hs/día. ¡Nada se pierde!`
  };
}
