import React from 'react';
import { Subject, StudySession, Exercise, Exam, Task, User } from '../types';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  Target, 
  AlertTriangle, 
  TrendingUp, 
  Award
} from 'lucide-react';

interface StatsViewProps {
  currentUser: User;
  subjects: Subject[];
  studySessions: StudySession[];
  exercises: Exercise[];
  exams: Exam[];
  tasks: Task[];
}

export const StatsView: React.FC<StatsViewProps> = ({
  currentUser,
  subjects,
  studySessions,
  exercises,
  exams,
  tasks
}) => {
  const totalMinutes = studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const hoursBySubject = subjects.map(s => {
    const sMinutes = studySessions
      .filter(sess => sess.subjectId === s.id)
      .reduce((acc, sess) => acc + sess.durationMinutes, 0);
    return {
      subject: s,
      hours: Number((sMinutes / 60).toFixed(1)),
      percentage: totalMinutes > 0 ? Math.round((sMinutes / totalMinutes) * 100) : 0
    };
  }).sort((a, b) => b.hours - a.hours);

  const totalExercises = exercises.length;
  const masteredExercises = exercises.filter(e => e.status === 'mastered_multiple').length;
  const solvedAlone = exercises.filter(e => e.status === 'solved_alone').length;
  const withHelp = exercises.filter(e => e.status === 'with_help').length;
  const attempted = exercises.filter(e => e.status === 'attempted').length;
  const unsolved = exercises.filter(e => e.status === 'unsolved').length;

  const completedGoalsCount = studySessions.filter(s => s.completedGoal).length;
  const goalRate = studySessions.length > 0 ? Math.round((completedGoalsCount / studySessions.length) * 100) : 100;

  const subjectsNeedingAttention = subjects.map(s => {
    const sHours = hoursBySubject.find(h => h.subject.id === s.id)?.hours || 0;
    const allTopics = s.syllabus.flatMap(u => u.topics);
    const toReinforce = allTopics.filter(t => t.needsReinforcement).length;
    const subjectExams = exams.filter(e => e.subjectId === s.id);
    const hasUpcomingExam = subjectExams.length > 0;

    let attentionScore = 0;
    let reason = '';

    if (s.difficulty >= 4 && sHours < 3) {
      attentionScore += 40;
      reason = 'Alta dificultad con baja cantidad de horas registradas';
    }
    if (toReinforce >= 2) {
      attentionScore += 30;
      reason += (reason ? ' • ' : '') + `${toReinforce} temas marcados para refuerzo`;
    }
    if (hasUpcomingExam && sHours < 4) {
      attentionScore += 30;
      reason += (reason ? ' • ' : '') + 'Examen próximo';
    }

    return {
      subject: s,
      attentionScore,
      reason: reason || 'Nivel de avance adecuado'
    };
  }).filter(item => item.attentionScore >= 30).sort((a, b) => b.attentionScore - a.attentionScore);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Estadísticas y Evolución Académica</h1>
            <p className="text-xs text-slate-500">Medición de aprendizaje real, comprensión y esfuerzo</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-xl border border-indigo-200">
            {totalHours} hs totales
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>HORAS DE ESTUDIO</span>
            <Clock className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-800 mt-2">{totalHours}h</div>
          <p className="text-[11px] text-slate-400">Registradas con cronómetro</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>EJERCICIOS RESUELTOS</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            {solvedAlone + masteredExercises}
          </div>
          <p className="text-[11px] text-slate-400">Resueltos de forma autónoma</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>CUMPLIMIENTO METAS</span>
            <Target className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-2xl font-black text-cyan-600 mt-2">{goalRate}%</div>
          <p className="text-[11px] text-slate-400">De sesiones con objetivo logrado</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>ALERTAS PREVENTIVAS</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{subjectsNeedingAttention.length}</div>
          <p className="text-[11px] text-slate-400">Materias a reforzar</p>
        </div>
      </div>

      {subjectsNeedingAttention.length > 0 && (
        <div className="p-6 rounded-3xl bg-rose-50/70 border border-rose-200 space-y-3">
          <h3 className="text-xs font-bold text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            Diagnóstico Automático: Materias que necesitan mayor atención esta semana
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            {subjectsNeedingAttention.map(item => (
              <div key={item.subject.id} className="p-4 rounded-2xl bg-white border border-rose-200 space-y-1 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{item.subject.name}</span>
                  <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                    Prioridad Alta
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-600" />
            Distribución de Horas de Estudio por Materia
          </h3>

          <div className="space-y-3">
            {hoursBySubject.map(item => (
              <div key={item.subject.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.subject.color }} />
                    {item.subject.name}
                  </span>
                  <span className="font-mono text-slate-600 font-bold">
                    {item.hours}h ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${item.percentage}%`,
                      backgroundColor: item.subject.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            Nivel de Autonomía en Ejercicios ({totalExercises} totales)
          </h3>

          <div className="space-y-3">
            {[
              { label: '⭐ Dominado varias veces', count: masteredExercises, color: 'bg-amber-400' },
              { label: '🟢 Resuelto sola', count: solvedAlone, color: 'bg-emerald-500' },
              { label: '🟡 Resuelto con ayuda', count: withHelp, color: 'bg-blue-500' },
              { label: '🟠 Intentado con dudas', count: attempted, color: 'bg-orange-500' },
              { label: '🔴 Sin resolver', count: unsolved, color: 'bg-rose-500' }
            ].map(row => {
              const pct = totalExercises > 0 ? Math.round((row.count / totalExercises) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-700 font-semibold">{row.label}</span>
                    <span className="font-mono text-slate-500 font-bold">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
