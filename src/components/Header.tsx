import React, { useState } from 'react';
import { 
  Bell, 
  Calendar as CalendarIcon, 
  Download, 
  Plus, 
  Timer, 
  CheckCircle2, 
  AlertCircle, 
  X,
  RefreshCw,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { NotificationItem, ActiveTab, User } from '../types';

interface HeaderProps {
  currentUser: User;
  onOpenQuickAdd: () => void;
  onStartStudy: () => void;
  notifications: NotificationItem[];
  onDismissNotification: (id: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onTriggerReorganize: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenQuickAdd,
  onStartStudy,
  notifications,
  onDismissNotification,
  onNavigate,
  onTriggerReorganize
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  // Date in Spanish
  const today = new Date();
  const options: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  };
  const dateFormatted = today.toLocaleDateString('es-ES', options);
  const capitalizedDate = dateFormatted.charAt(0).toUpperCase() + dateFormatted.slice(1);

  const unreadCount = notifications.length;
  const canAdd = currentUser.role === 'admin' || currentUser.permissions.canCreateSubjects || currentUser.permissions.canAddExercises;

  return (
    <header className="h-16 border-b border-slate-200/90 bg-white/95 backdrop-blur sticky top-0 z-30 px-6 flex items-center justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      {/* Date and Greeting */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
          <CalendarIcon className="w-4 h-4" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            {capitalizedDate}
          </h1>
          <p className="text-xs text-slate-400">
            {currentUser.role === 'admin' ? 'Panel de Administración Activo' : `Espacio de Estudio de ${currentUser.name}`}
          </p>
        </div>
      </div>

      {/* Actions and Notification Center */}
      <div className="flex items-center gap-3">
        {/* Reorganize day button (Principio 5: Flexibilidad) */}
        <button
          onClick={onTriggerReorganize}
          title="Reorganizar pendientes automáticamente respetando el límite diario de estudio"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-600" />
          <span>Reorganizar Día</span>
        </button>

        {/* Start study mode shortcut */}
        {currentUser.permissions.canUseStudyMode && (
          <button
            onClick={onStartStudy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
          >
            <Timer className="w-3.5 h-3.5 text-emerald-600" />
            <span>Iniciar Estudio</span>
          </button>
        )}

        {/* Quick Add Button */}
        {canAdd && (
          <button
            onClick={onOpenQuickAdd}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Tarea / Parcial</span>
          </button>
        )}

        {/* Install / Download App PWA */}
        <button
          onClick={() => setShowInstallPrompt(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
          title="Instalar Volt como App en tu computadora o celular"
        >
          <Download className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden md:inline">Instalar App</span>
        </button>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200 relative transition-colors"
            title="Avisos y recordatorios inteligentes"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Flyout */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800">Recordatorios Inteligentes</span>
                </div>
                <span className="text-[11px] text-slate-500">{unreadCount} activos</span>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-xs">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                    ¡Todo al día! No tenés recordatorios pendientes de atención inmediata.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-3.5 hover:bg-slate-50 transition-colors flex items-start gap-3">
                      <div className="p-1.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 shrink-0 mt-0.5">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800">{notif.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{notif.message}</p>
                      </div>
                      <button
                        onClick={() => onDismissNotification(notif.id)}
                        className="text-slate-400 hover:text-slate-600 p-1"
                        title="Descartar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PWA Install Modal */}
      {showInstallPrompt && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold">
                  ⚡
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Instalar Volt en tu dispositivo</h3>
                  <p className="text-xs text-slate-500">Totalmente gratis, sin internet y sin límites</p>
                </div>
              </div>
              <button 
                onClick={() => setShowInstallPrompt(false)} 
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-5 space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                Volt es una <strong>Progressive Web App (PWA)</strong> nativa y completa. Podés instalarla en tu computadora o celular:
              </p>
              <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-1">
                <p className="font-bold text-indigo-800">En Google Chrome / Edge / Brave:</p>
                <p className="text-slate-600">
                  Hacé clic en el ícono de <strong>Instalar</strong> a la derecha de la barra de direcciones del navegador (ícono de computadora con flecha 📥).
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1">
                <p className="font-bold text-emerald-800">En celular (Android / iPhone):</p>
                <p className="text-slate-600">
                  Tocá los tres puntos del menú y seleccioná <strong>"Agregar a la pantalla principal"</strong>.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowInstallPrompt(false)}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
