import React, { useEffect, useRef, useState } from 'react';
import {
  AppSettings,
  User
} from '../types';
import { WorkspaceState, UserStudyState } from '../utils/cloudData';
import {
  Check,
  Download,
  FileJson,
  Lock,
  Settings,
  ShieldCheck,
  Upload
} from 'lucide-react';

interface SettingsViewProps {
  currentUser: User;
  settings: AppSettings;
  workspace: WorkspaceState;
  userState: UserStudyState;
  onUpdateSettings: (settings: AppSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => Promise<void>;
  onChangePassword: (password: string) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  settings,
  workspace,
  userState,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onChangePassword
}) => {
  const [form, setForm] = useState(settings);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canExportBackup = currentUser.role === 'admin' || currentUser.permissions.canExportBackup;

  useEffect(() => setForm(settings), [settings]);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setForm(previous => ({ ...previous, [key]: value }));
    setSaveFeedback(false);
  };

  const handleSave = () => {
    const updated: AppSettings = {
      ...form,
      maxDailyStudyHours: Math.min(12, Math.max(0.5, Number(form.maxDailyStudyHours) || 4)),
      pomodoroWorkMin: Math.min(90, Math.max(10, Math.round(Number(form.pomodoroWorkMin) || 25))),
      pomodoroShortBreakMin: Math.min(20, Math.max(2, Math.round(Number(form.pomodoroShortBreakMin) || 5))),
      pomodoroLongBreakMin: Math.min(45, Math.max(10, Math.round(Number(form.pomodoroLongBreakMin) || 15)))
    };
    setForm(updated);
    onUpdateSettings(updated);
    setSaveFeedback(true);
    window.setTimeout(() => setSaveFeedback(false), 2500);
  };

  const handleImportBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImporting(true);
    try {
      const contents = await file.text();
      const confirmed = window.confirm('Importar este respaldo reemplazará tus datos personales actuales. ¿Continuar?');
      if (confirmed) await onImportBackup(contents);
    } catch (reason) {
      setImportError(reason instanceof Error ? reason.message : 'No se pudo importar el respaldo.');
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 8) {
      setPasswordError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    setChangingPassword(true);
    setPasswordError('');
    setPasswordMessage('');
    try {
      await onChangePassword(newPassword);
      setNewPassword('');
      setPasswordMessage('Contraseña actualizada.');
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : 'No se pudo actualizar la contraseña.');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Configuración personal</h1>
            <p className="text-xs text-slate-500">Perfil y preferencias sincronizados con tu cuenta</p>
          </div>
        </div>
        {saveFeedback && (
          <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
            <Check className="w-4 h-4" /> Guardado
          </span>
        )}
      </div>

      <section className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700">Tu perfil</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">
            Nombre
            <input
              value={form.studentName}
              onChange={event => update('studentName', event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800"
              maxLength={80}
            />
          </label>
          <label className="text-xs font-semibold text-slate-600">
            Carrera / especialidad
            <input
              value={form.career}
              onChange={event => update('career', event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800"
              maxLength={100}
            />
          </label>
        </div>
      </section>

      <section className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700">Planificación y apariencia</h2>
        <label className="block">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-bold text-slate-800">Horas máximas de estudio por día</span>
            <span className="text-sm font-mono font-bold text-emerald-600">{form.maxDailyStudyHours} h</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="12"
            step="0.5"
            value={form.maxDailyStudyHours}
            onChange={event => update('maxDailyStudyHours', Number(event.target.value))}
            className="w-full accent-indigo-600"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          {([
            ['pomodoroWorkMin', 'Trabajo', 10, 90],
            ['pomodoroShortBreakMin', 'Pausa corta', 2, 20],
            ['pomodoroLongBreakMin', 'Pausa larga', 10, 45]
          ] as const).map(([key, label, min, max]) => (
            <label key={key} className="text-xs font-semibold text-slate-600">
              {label} (minutos)
              <input
                type="number"
                min={min}
                max={max}
                value={form[key]}
                onChange={event => update(key, Number(event.target.value) as AppSettings[typeof key])}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-800"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">
            Tema
            <select
              value={form.theme}
              onChange={event => update('theme', event.target.value as AppSettings['theme'])}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800"
            >
              <option value="light">Claro</option>
              <option value="paper">Papel cálido</option>
              <option value="soft-indigo">Índigo suave</option>
            </select>
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span>
              <span className="block text-xs font-bold text-slate-800">Avisos de audio</span>
              <span className="text-[11px] text-slate-500">Campanas al finalizar bloques</span>
            </span>
            <input
              type="checkbox"
              checked={form.audioEnabled}
              onChange={event => update('audioEnabled', event.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>
        </div>
        <button
          onClick={handleSave}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500"
        >
          Guardar preferencias
        </button>
      </section>

      <section className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700">Seguridad de la cuenta</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={event => setNewPassword(event.target.value)}
            placeholder="Nueva contraseña (mínimo 8 caracteres)"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
          />
          <button
            onClick={() => void handlePasswordChange()}
            disabled={changingPassword || newPassword.length < 8}
            className="rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {changingPassword ? 'Actualizando…' : 'Cambiar contraseña'}
          </button>
        </div>
        {passwordError && <p role="alert" className="text-xs text-rose-700">{passwordError}</p>}
        {passwordMessage && <p role="status" className="text-xs text-emerald-700">{passwordMessage}</p>}
      </section>

      <section className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <div>
            <h2 className="text-xs font-bold text-slate-800">Respaldo de datos</h2>
            <p className="text-[11px] text-slate-500">La sincronización usa Supabase; el respaldo local agrega una copia independiente.</p>
          </div>
        </div>

        {!canExportBackup ? (
          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <Lock className="h-4 w-4 shrink-0" />
            Tu perfil no tiene permiso para importar o exportar respaldos.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <FileJson className="h-4 w-4 text-indigo-600" /> Descargar copia
              </h3>
              <p className="mt-2 text-[11px] text-slate-500">
                Incluye tus datos y el contenido compartido. Los datos de otros alumnos no se incluyen.
              </p>
              <button onClick={onExportBackup} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
                <Download className="h-4 w-4" /> Exportar JSON
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Upload className="h-4 w-4 text-emerald-600" /> Restaurar copia
              </h3>
              <p className="mt-2 text-[11px] text-slate-500">
                Se validará el formato antes de guardar. Solo el administrador puede reemplazar el contenido compartido.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportBackup}
                className="hidden"
              />
              <button
                disabled={importing}
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
              >
                <Upload className="h-4 w-4" /> {importing ? 'Restaurando…' : 'Importar JSON'}
              </button>
              {importError && <p className="mt-2 text-xs text-rose-700">{importError}</p>}
            </div>
          </div>
        )}
        {currentUser.role === 'admin' && (
          <p className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Este espacio tiene {workspace.subjects.length} materias compartidas y {userState.studySessions.length} sesiones personales registradas.
          </p>
        )}
      </section>
    </div>
  );
};
