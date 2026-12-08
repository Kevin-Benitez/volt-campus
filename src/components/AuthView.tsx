import React, { useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { AlertCircle, BookOpen, Cloud, LoaderCircle, LockKeyhole } from 'lucide-react';
import type { Database } from '../lib/supabase';

interface AuthViewProps {
  client: SupabaseClient<Database> | null;
}

export const AuthView: React.FC<AuthViewProps> = ({ client }) => {
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [name, setName] = useState('');
  const [career, setCareer] = useState('Ingeniería Electrónica');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  if (!client) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <section className="max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
          <div className="flex items-center gap-3 text-indigo-700">
            <Cloud className="h-7 w-7" />
            <h1 className="text-xl font-extrabold">Falta conectar Supabase</h1>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Para sincronizar los datos entre las tres personas, configurá las variables
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5">VITE_SUPABASE_URL</code>
            y
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code>
            en un archivo <code>.env.local</code>. Después aplicá la migración incluida en
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5">supabase/migrations</code>.
          </p>
        </section>
      </main>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);

    try {
      if (creatingAccount) {
        const { data, error: signUpError } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim(),
              career: career.trim() || 'Ingeniería Electrónica'
            }
          }
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage('Cuenta creada. Revisá tu correo para confirmar el acceso antes de iniciar sesión.');
          setCreatingAccount(false);
        }
      } else {
        const { error: signInError } = await client.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (signInError) throw signInError;
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo completar el acceso.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
          <BookOpen className="h-7 w-7" />
        </div>
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-600">Volt Campus</p>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            {creatingAccount ? 'Crear cuenta de alumno' : 'Iniciar sesión'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Tus datos se sincronizan de forma privada entre los dispositivos del espacio.
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {creatingAccount && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">Nombre</span>
                <input
                  autoComplete="name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  onChange={event => setName(event.target.value)}
                  required
                  value={name}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">Carrera</span>
                <input
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                  onChange={event => setCareer(event.target.value)}
                  value={career}
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Correo electrónico</span>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              onChange={event => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-700">Contraseña</span>
            <input
              autoComplete={creatingAccount ? 'new-password' : 'current-password'}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              minLength={8}
              onChange={event => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error && (
            <p aria-live="polite" className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          {message && (
            <p aria-live="polite" className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
              {message}
            </p>
          )}

          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
            {busy ? 'Conectando…' : creatingAccount ? 'Crear cuenta' : 'Entrar'}
          </button>
        </form>

        <button
          className="mt-5 w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          onClick={() => {
            setCreatingAccount(!creatingAccount);
            setError('');
            setMessage('');
          }}
          type="button"
        >
          {creatingAccount ? 'Ya tengo cuenta: iniciar sesión' : 'Registrarme como alumno'}
        </button>
      </section>
    </main>
  );
};
