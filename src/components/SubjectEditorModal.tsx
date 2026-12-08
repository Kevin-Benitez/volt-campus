import React, { useState } from 'react';
import {
  ScheduleItem,
  Subject,
  SubjectResource,
  Topic,
  Unit
} from '../types';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';

interface SubjectEditorModalProps {
  subject: Subject;
  onClose: () => void;
  onSave: (subject: Subject) => void;
  // 'base': materia compartida que edita el admin. 'personal': copia propia del alumno.
  scope?: 'base' | 'personal';
}

const createId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const days: ScheduleItem['day'][] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

export const SubjectEditorModal: React.FC<SubjectEditorModalProps> = ({
  subject,
  onClose,
  onSave,
  scope = 'base'
}) => {
  const [draft, setDraft] = useState(subject);

  const update = <K extends keyof Subject>(key: K, value: Subject[K]) => {
    setDraft(previous => ({ ...previous, [key]: value }));
  };

  const updateUnit = (unitId: string, changes: Partial<Unit>) => {
    update('syllabus', draft.syllabus.map(unit => unit.id === unitId ? { ...unit, ...changes } : unit));
  };

  const updateTopic = (unitId: string, topicId: string, changes: Partial<Topic>) => {
    update('syllabus', draft.syllabus.map(unit => unit.id !== unitId ? unit : {
      ...unit,
      topics: unit.topics.map(topic => topic.id === topicId ? { ...topic, ...changes } : topic)
    }));
  };

  const addUnit = () => {
    const number = Math.max(0, ...draft.syllabus.map(unit => unit.number)) + 1;
    const unit: Unit = {
      id: createId('unit'),
      number,
      title: `Unidad ${number}`,
      topics: []
    };
    update('syllabus', [...draft.syllabus, unit]);
  };

  const addTopic = (unitId: string) => {
    const topic: Topic = {
      id: createId('topic'),
      unitId,
      title: '',
      mastery: 'not_seen',
      needsReinforcement: false,
      estimatedHours: 1
    };
    update('syllabus', draft.syllabus.map(unit => unit.id === unitId
      ? { ...unit, topics: [...unit.topics, topic] }
      : unit));
  };

  const addSchedule = () => {
    update('schedules', [...draft.schedules, {
      day: 'lunes',
      startTime: '08:00',
      endTime: '10:00',
      type: 'teoria'
    }]);
  };

  const updateSchedule = (index: number, changes: Partial<ScheduleItem>) => {
    update('schedules', draft.schedules.map((schedule, scheduleIndex) =>
      scheduleIndex === index ? { ...schedule, ...changes } : schedule
    ));
  };

  const addResource = () => {
    const resource: SubjectResource = {
      id: createId('resource'),
      title: '',
      url: '',
      type: 'link'
    };
    update('resources', [...draft.resources, resource]);
  };

  const updateResource = (resourceId: string, changes: Partial<SubjectResource>) => {
    update('resources', draft.resources.map(resource =>
      resource.id === resourceId ? { ...resource, ...changes } : resource
    ));
  };

  const moveUnit = (index: number, direction: -1 | 1) => {
    const destination = index + direction;
    if (destination < 0 || destination >= draft.syllabus.length) return;
    const next = [...draft.syllabus];
    [next[index], next[destination]] = [next[destination], next[index]];
    update('syllabus', next);
  };

  const moveTopic = (unitId: string, index: number, direction: -1 | 1) => {
    update('syllabus', draft.syllabus.map(unit => {
      if (unit.id !== unitId) return unit;
      const destination = index + direction;
      if (destination < 0 || destination >= unit.topics.length) return unit;
      const topics = [...unit.topics];
      [topics[index], topics[destination]] = [topics[destination], topics[index]];
      return { ...unit, topics };
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm">
      <section className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-sm font-bold text-slate-800">{subject.name ? 'Editar materia' : 'Crear materia'}</h2>
            <p className="mt-1 text-xs text-slate-500">
              {scope === 'personal'
                ? 'Estos cambios son solo tuyos: nadie más los ve.'
                : 'Estás editando la base de la cátedra. La reciben los alumnos nuevos; no modifica las copias que cada alumno ya editó.'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-6 overflow-y-auto p-5">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-semibold text-slate-600 lg:col-span-2">
              Nombre
              <input value={draft.name} onChange={event => update('name', event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Código
              <input value={draft.code} onChange={event => update('code', event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Profesor
              <input value={draft.teacher || ''} onChange={event => update('teacher', event.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Dificultad (1–5)
              <input type="number" min="1" max="5" value={draft.difficulty} onChange={event => update('difficulty', Math.min(5, Math.max(1, Number(event.target.value) || 1)))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Color
              <input type="color" value={draft.color} onChange={event => update('color', event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 p-1" />
            </label>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-800">Programa y unidades</h3>
                <p className="text-[11px] text-slate-500">Editar temas aquí no cambia el progreso privado de cada alumno.</p>
              </div>
              <button onClick={addUnit} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                <Plus className="h-3.5 w-3.5" /> Agregar unidad
              </button>
            </div>
            {draft.syllabus.map((unit, unitIndex) => (
              <div key={unit.id} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-end gap-2">
                  <label className="w-20 text-[11px] font-semibold text-slate-600">
                    N.º
                    <input type="number" min="1" value={unit.number} onChange={event => updateUnit(unit.id, { number: Number(event.target.value) || 1 })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm" />
                  </label>
                  <label className="flex-1 text-[11px] font-semibold text-slate-600">
                    Título de unidad
                    <input value={unit.title} onChange={event => updateUnit(unit.id, { title: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                  </label>
                  <div className="flex">
                    <button onClick={() => moveUnit(unitIndex, -1)} disabled={unitIndex === 0} title="Mover unidad arriba" className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => moveUnit(unitIndex, 1)} disabled={unitIndex === draft.syllabus.length - 1} title="Mover unidad abajo" className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => update('syllabus', draft.syllabus.filter(candidate => candidate.id !== unit.id))}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Eliminar unidad y sus temas"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <label className="block text-[11px] font-semibold text-slate-600">
                  Descripción
                  <input value={unit.description || ''} onChange={event => updateUnit(unit.id, { description: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" />
                </label>
                <div className="space-y-2 border-t border-slate-200 pt-3">
                  {unit.topics.map((topic, topicIndex) => (
                    <div key={topic.id} className="flex items-center gap-2">
                      <input
                        aria-label="Título del tema"
                        value={topic.title}
                        onChange={event => updateTopic(unit.id, topic.id, { title: event.target.value })}
                        placeholder="Nombre del tema"
                        className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />
                      <label className="w-28 text-[10px] text-slate-500">
                        Horas
                        <input
                          type="number"
                          min="0.5"
                          step="0.5"
                          value={topic.estimatedHours}
                          onChange={event => updateTopic(unit.id, topic.id, { estimatedHours: Math.max(0.5, Number(event.target.value) || 0.5) })}
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
                        />
                      </label>
                      <div className="flex">
                        <button onClick={() => moveTopic(unit.id, topicIndex, -1)} disabled={topicIndex === 0} title="Mover tema arriba" className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => moveTopic(unit.id, topicIndex, 1)} disabled={topicIndex === unit.topics.length - 1} title="Mover tema abajo" className="rounded p-1 text-slate-400 hover:bg-white disabled:opacity-30">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => updateUnit(unit.id, { topics: unit.topics.filter(candidate => candidate.id !== topic.id) })}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Eliminar tema"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => addTopic(unit.id)} className="flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900">
                    <Plus className="h-3.5 w-3.5" /> Agregar tema
                  </button>
                </div>
              </div>
            ))}
            {draft.syllabus.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">Todavía no hay unidades.</p>}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-800">Horarios de cursada</h3>
                <p className="text-[11px] text-slate-500">Se muestran en la planificación semanal de los alumnos.</p>
              </div>
              <button onClick={addSchedule} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                <Plus className="h-3.5 w-3.5" /> Agregar horario
              </button>
            </div>
            {draft.schedules.map((schedule, index) => (
              <div key={`${schedule.day}-${index}`} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-6">
                <select value={schedule.day} onChange={event => updateSchedule(index, { day: event.target.value as ScheduleItem['day'] })} className="rounded-lg border border-slate-200 px-2 py-2 text-xs">
                  {days.map(day => <option key={day} value={day}>{day}</option>)}
                </select>
                <input type="time" value={schedule.startTime} onChange={event => updateSchedule(index, { startTime: event.target.value })} className="rounded-lg border border-slate-200 px-2 py-2 text-xs" />
                <input type="time" value={schedule.endTime} onChange={event => updateSchedule(index, { endTime: event.target.value })} className="rounded-lg border border-slate-200 px-2 py-2 text-xs" />
                <select value={schedule.type} onChange={event => updateSchedule(index, { type: event.target.value as ScheduleItem['type'] })} className="rounded-lg border border-slate-200 px-2 py-2 text-xs">
                  <option value="teoria">Teoría</option>
                  <option value="practica">Práctica</option>
                  <option value="laboratorio">Laboratorio</option>
                </select>
                <input value={schedule.classroom || ''} onChange={event => updateSchedule(index, { classroom: event.target.value })} placeholder="Aula" className="rounded-lg border border-slate-200 px-2 py-2 text-xs" />
                <button onClick={() => update('schedules', draft.schedules.filter((_, rowIndex) => rowIndex !== index))} className="flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Eliminar horario">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-800">Recursos de la materia</h3>
                <p className="text-[11px] text-slate-500">Enlaces, libros, videos y simuladores.</p>
              </div>
              <button onClick={addResource} className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                <Plus className="h-3.5 w-3.5" /> Agregar recurso
              </button>
            </div>
            {draft.resources.map(resource => (
              <div key={resource.id} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-12">
                <input value={resource.title} onChange={event => updateResource(resource.id, { title: event.target.value })} placeholder="Nombre del recurso" className="rounded-lg border border-slate-200 px-2 py-2 text-xs sm:col-span-3" />
                <input value={resource.url} onChange={event => updateResource(resource.id, { url: event.target.value })} placeholder="https://..." className="rounded-lg border border-slate-200 px-2 py-2 text-xs sm:col-span-4" />
                <input value={resource.description || ''} onChange={event => updateResource(resource.id, { description: event.target.value })} placeholder="Descripción opcional" className="rounded-lg border border-slate-200 px-2 py-2 text-xs sm:col-span-2" />
                <select value={resource.type} onChange={event => updateResource(resource.id, { type: event.target.value as SubjectResource['type'] })} className="rounded-lg border border-slate-200 px-2 py-2 text-xs sm:col-span-2">
                  <option value="link">Enlace</option>
                  <option value="video">Video</option>
                  <option value="book">Libro</option>
                  <option value="simulator">Simulador</option>
                  <option value="datasheet">Ficha técnica</option>
                </select>
                <button onClick={() => update('resources', draft.resources.filter(candidate => candidate.id !== resource.id))} className="flex items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1" title="Eliminar recurso">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </section>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-100 p-4">
          <button onClick={onClose} className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">Cancelar</button>
          <button
            disabled={!draft.name.trim()}
            onClick={() => onSave({
              ...draft,
              name: draft.name.trim(),
              code: draft.code.trim(),
              teacher: draft.teacher?.trim() || undefined,
              syllabus: draft.syllabus.map(unit => ({
                ...unit,
                title: unit.title.trim(),
                topics: unit.topics.map(topic => ({ ...topic, title: topic.title.trim() }))
              })),
              resources: draft.resources.filter(resource => resource.title.trim() && resource.url.trim())
            })}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Guardar materia
          </button>
        </footer>
      </section>
    </div>
  );
};
