import React, { useState, useEffect } from 'react';
import { Subject, StudySession, AppSettings, User } from '../types';
import { soundFX } from '../utils/audio';
import confetti from 'canvas-confetti';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  AlertCircle, 
  Volume2, 
  VolumeX, 
  Timer, 
  Star,
  Brain
} from 'lucide-react';

interface StudyModeViewProps {
  currentUser: User;
  subjects: Subject[];
  settings: AppSettings;
  onSaveSession: (session: StudySession) => void;
  initialSubjectId?: string;
  initialTopicTitle?: string;
}

export const StudyModeView: React.FC<StudyModeViewProps> = ({
  currentUser,
  subjects,
  settings,
  onSaveSession,
  initialSubjectId,
  initialTopicTitle
}) => {
  const [mode, setMode] = useState<'pomodoro' | 'stopwatch' | 'timer'>('pomodoro');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjectId || (subjects.length > 0 ? subjects[0].id : '')
  );
  const [sessionGoal, setSessionGoal] = useState<string>(
    initialTopicTitle ? `Comprender y ejercitar: ${initialTopicTitle}` : ''
  );

  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroPhase, setPomodoroPhase] = useState<'work' | 'short_break' | 'long_break'>('work');
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  const workDurationSec = settings.pomodoroWorkMin * 60;
  const shortBreakSec = settings.pomodoroShortBreakMin * 60;
  const longBreakSec = settings.pomodoroLongBreakMin * 60;

  const [timeLeft, setTimeLeft] = useState<number>(workDurationSec);
  const [stopwatchSeconds, setStopwatchSeconds] = useState<number>(0);

  const [interruptions, setInterruptions] = useState<string[]>([]);
  const [showInterruptionInput, setShowInterruptionInput] = useState(false);
  const [interruptionReason, setInterruptionReason] = useState('');

  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [comprehensionRating, setComprehensionRating] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [totalMinutesWorked, setTotalMinutesWorked] = useState(0);

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        if (mode === 'pomodoro' || mode === 'timer') {
          setTimeLeft(prev => {
            if (prev <= 1) {
              handlePhaseEnd();
              return 0;
            }
            return prev - 1;
          });
        } else if (mode === 'stopwatch') {
          setStopwatchSeconds(prev => prev + 1);
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, mode, pomodoroPhase]);

  const handlePhaseEnd = () => {
    setIsRunning(false);

    if (mode === 'pomodoro') {
      if (pomodoroPhase === 'work') {
        soundFX.playChime('work_done');
        confetti({ particleCount: 50, spread: 60 });
        const newCount = completedPomodoros + 1;
        setCompletedPomodoros(newCount);

        if (newCount % 4 === 0) {
          setPomodoroPhase('long_break');
          setTimeLeft(longBreakSec);
        } else {
          setPomodoroPhase('short_break');
          setTimeLeft(shortBreakSec);
        }
      } else {
        soundFX.playChime('break_done');
        setPomodoroPhase('work');
        setTimeLeft(workDurationSec);
      }
    } else {
      soundFX.playChime('work_done');
    }
  };

  const toggleTimer = () => {
    if (!isRunning && settings.audioEnabled) {
      soundFX.playChime('ding');
    }
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (mode === 'pomodoro') {
      setPomodoroPhase('work');
      setTimeLeft(workDurationSec);
    } else if (mode === 'timer') {
      setTimeLeft(25 * 60);
    } else {
      setStopwatchSeconds(0);
    }
  };

  const handleToggleAmbient = () => {
    const nextState = !isAmbientPlaying;
    setIsAmbientPlaying(nextState);
    soundFX.toggleAmbientNoise(nextState, 'brown');
  };

  const handleAddInterruption = () => {
    if (!interruptionReason.trim()) return;
    setInterruptions(prev => [...prev, interruptionReason.trim()]);
    setInterruptionReason('');
    setShowInterruptionInput(false);
  };

  const handleCompleteSession = () => {
    setIsRunning(false);
    if (isAmbientPlaying) {
      soundFX.toggleAmbientNoise(false);
      setIsAmbientPlaying(false);
    }

    let calculatedMinutes = 0;
    if (mode === 'pomodoro') {
      const elapsedInCurrent = pomodoroPhase === 'work' ? workDurationSec - timeLeft : 0;
      calculatedMinutes = Math.max(1, Math.round((completedPomodoros * workDurationSec + elapsedInCurrent) / 60));
    } else if (mode === 'stopwatch') {
      calculatedMinutes = Math.max(1, Math.round(stopwatchSeconds / 60));
    } else {
      calculatedMinutes = Math.max(1, Math.round((25 * 60 - timeLeft) / 60));
    }

    setTotalMinutesWorked(calculatedMinutes);
    setShowRatingModal(true);
  };

  const handleSaveAndExit = () => {
    const newSession: StudySession = {
      id: `session-${Date.now()}`,
      subjectId: selectedSubjectId,
      studentId: currentUser.id,
      date: new Date().toISOString(),
      durationMinutes: totalMinutesWorked,
      mode,
      goal: sessionGoal || 'Sesión de concentración y estudio',
      completedGoal: true,
      interruptionsCount: interruptions.length,
      interruptionsNotes: interruptions,
      comprehensionRating
    };

    onSaveSession(newSession);
    confetti({ particleCount: 100, spread: 80 });
    setShowRatingModal(false);
    resetTimer();
    setInterruptions([]);
    setSessionGoal('');
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatStopwatch = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-800">Modo de Estudio de Alta Concentración</h1>
              <p className="text-xs text-slate-500">Espacio de concentración calmado y libre de distracciones</p>
            </div>
          </div>

          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => { setMode('pomodoro'); setIsRunning(false); setTimeLeft(workDurationSec); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                mode === 'pomodoro' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Pomodoro
            </button>
            <button
              onClick={() => { setMode('stopwatch'); setIsRunning(false); setStopwatchSeconds(0); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                mode === 'stopwatch' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Cronómetro Libre
            </button>
            <button
              onClick={() => { setMode('timer'); setIsRunning(false); setTimeLeft(25 * 60); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                mode === 'timer' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Temporizador
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Materia que vas a estudiar:
            </label>
            <select
              value={selectedSubjectId}
              onChange={e => setSelectedSubjectId(e.target.value)}
              disabled={isRunning}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-500"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Objetivo específico de esta sesión:
            </label>
            <input
              type="text"
              value={sessionGoal}
              onChange={e => setSessionGoal(e.target.value)}
              placeholder="Ej: Resolver 3 ejercicios de RLC o repasar Ley de Gauss"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Big Central Display in soothing pearl light container */}
        <div className="my-6 flex flex-col items-center justify-center p-10 rounded-3xl bg-slate-50 border border-slate-200/80 relative shadow-inner">
          {mode === 'pomodoro' && (
            <div className="mb-4 flex items-center gap-2">
              <span className={`px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                pomodoroPhase === 'work' 
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200' 
                  : pomodoroPhase === 'short_break'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-cyan-50 text-cyan-700 border-cyan-200'
              }`}>
                {pomodoroPhase === 'work' && '⚡ Bloque de Enfoque Profundo'}
                {pomodoroPhase === 'short_break' && '☕ Pausa Corta (5 min)'}
                {pomodoroPhase === 'long_break' && '🧘 Pausa Larga (15 min)'}
              </span>
              <span className="text-xs text-slate-500 font-mono font-semibold">
                {completedPomodoros} completados
              </span>
            </div>
          )}

          <div className="text-7xl sm:text-8xl font-black font-mono tracking-tight text-slate-800 select-none py-2">
            {mode === 'stopwatch' ? formatStopwatch(stopwatchSeconds) : formatTime(timeLeft)}
          </div>

          {selectedSubject && (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-600 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedSubject.color }} />
              <span className="font-bold">{selectedSubject.name}</span>
            </div>
          )}

          {/* Controls */}
          <div className="mt-8 flex items-center gap-4 flex-wrap justify-center">
            <button
              onClick={toggleTimer}
              className={`px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center gap-2.5 transition-all shadow-md ${
                isRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20'
              }`}
            >
              {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              <span>{isRunning ? 'Pausar' : 'Empezar a Estudiar'}</span>
            </button>

            <button
              onClick={resetTimer}
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-colors shadow-xs"
              title="Reiniciar temporizador"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={handleToggleAmbient}
              className={`p-3.5 rounded-2xl border transition-colors flex items-center gap-2 text-xs font-bold ${
                isAmbientPlaying
                  ? 'bg-cyan-50 text-cyan-700 border-cyan-300 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 shadow-xs'
              }`}
              title="Sonido de concentración (Brown Noise)"
            >
              {isAmbientPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              <span className="hidden sm:inline">Ruido Focal</span>
            </button>

            <button
              onClick={handleCompleteSession}
              className="px-5 py-3.5 rounded-2xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-bold transition-colors flex items-center gap-2"
            >
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Finalizar y Evaluar</span>
            </button>
          </div>
        </div>

        {/* Interruption tracker widget */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-bold text-slate-800">Registro de Interrupciones</h3>
              <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                {interruptions.length} registradas
              </span>
            </div>

            <button
              onClick={() => setShowInterruptionInput(!showInterruptionInput)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
            >
              {showInterruptionInput ? 'Ocultar' : '+ Anotar Distracción'}
            </button>
          </div>

          {showInterruptionInput && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={interruptionReason}
                onChange={e => setInterruptionReason(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddInterruption()}
                placeholder="¿Qué te distrajo? (WhatsApp, ruido, duda de fórmula...)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleAddInterruption}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-sm"
              >
                Anotar
              </button>
            </div>
          )}

          {interruptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {interruptions.map((item, idx) => (
                <span key={idx} className="text-[11px] bg-white text-slate-700 border border-slate-200 px-3 py-1 rounded-full shadow-xs">
                  ⚠️ {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Completion Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 text-center border border-slate-200">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white flex items-center justify-center mx-auto shadow-md">
              <Brain className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-800">¡Excelente sesión de estudio!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Registraste <strong>{totalMinutesWorked} minutos</strong> en {selectedSubject?.name}.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-bold text-slate-800">
                ¿Cuánto entendiste del tema hoy?
              </p>
              <p className="text-[11px] text-slate-400">
                (El objetivo es medir tu aprendizaje real, no solo las horas que pasaste sentada)
              </p>

              <div className="flex items-center justify-center gap-2 pt-2">
                {([1, 2, 3, 4, 5] as const).map(num => (
                  <button
                    key={num}
                    onClick={() => setComprehensionRating(num)}
                    className="p-1.5 transition-transform hover:scale-125"
                  >
                    <Star className={`w-6 h-6 ${
                      num <= comprehensionRating 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'text-slate-300'
                    }`} />
                  </button>
                ))}
              </div>

              <div className="text-[11px] font-bold text-indigo-700 mt-1">
                {comprehensionRating === 1 && 'Confundida — Requiere volver a leer teoría'}
                {comprehensionRating === 2 && 'Básico — Entendí algunos conceptos'}
                {comprehensionRating === 3 && 'Aceptable — Puedo resolver ejercicios simples'}
                {comprehensionRating === 4 && 'Muy Bueno — Comprendí el procedimiento'}
                {comprehensionRating === 5 && '¡Totalmente Dominado! — Lista para parcial'}
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setShowRatingModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Volver
              </button>
              <button
                onClick={handleSaveAndExit}
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                Guardar en Mis Estadísticas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
