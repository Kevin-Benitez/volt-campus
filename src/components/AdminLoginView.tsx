import React, { useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck, Zap } from 'lucide-react';
import { User } from '../types';
import { AppStorage } from '../utils/storage';

interface AdminLoginViewProps {
  admin: User;
  onAuthenticated: () => void;
  onContinueAsStudent?: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  admin,
  onAuthenticated,
  onContinueAsStudent
}) => {
  const isFirstLogin = !AppStorage.hasAdminPassword();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (isFirstLogin && password !== confirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isFirstLogin) {
        await AppStorage.setAdminPassword(password);
      } else if (!(await AppStorage.verifyAdminPassword(password))) {
        setError('Contraseña incorrecta. Intentá nuevamente.');
        return;
      }
      onAuthenticated();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo validar el acceso.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
          <Zap className="h-7 w-7 fill-white" />
        </div>
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">Volt Campus</p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            {isFirstLogin ? 'Configurar acceso admin' : 'Acceso de administrador'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isFirstLogin
              ? 'Creá una contraseña para proteger el panel en este dispositivo.'
              : 'Ingresá tu contraseña para abrir el panel de administración.'}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
            style={{ backgroundColor: admin.avatarColor }}
          >
            {admin.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">{admin.name}</p>
            <p className="truncate text-xs text-slate-500">{admin.email}</p>
          </div>
          <ShieldCheck className="ml-auto h-5 w-5 shrink-0 text-indigo-500" />
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">
              {isFirstLogin ? 'Nueva contraseña (mínimo 8 caracteres)' : 'Contraseña'}
            </span>
            <input
              autoComplete={isFirstLogin ? 'new-password' : 'current-password'}
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              minLength={8}
              onChange={event => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {isFirstLogin && (
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">Repetir contraseña</span>
              <input
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                minLength={8}
                onChange={event => setConfirmation(event.target.value)}
                required
                type="password"
                value={confirmation}
              />
            </label>
          )}

          {error && (
            <p aria-live="polite" className="rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            <KeyRound className="h-4 w-4" />
            {isSubmitting ? 'Verificando…' : isFirstLogin ? 'Guardar y entrar' : 'Ingresar al panel'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
          La contraseña se valida en este navegador y no se envía a ningún servidor.
        </p>

        {onContinueAsStudent && (
          <button
            className="mx-auto mt-5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-600"
            onClick={onContinueAsStudent}
            type="button"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continuar como alumno
          </button>
        )}
      </section>
    </main>
  );
};
