import React from 'react';
import { 
  Sun, 
  BookOpen, 
  Calendar, 
  Target, 
  Timer, 
  FileSpreadsheet, 
  AlertTriangle, 
  BarChart3, 
  Settings,
  ShieldCheck,
  Zap,
  Cpu,
  Layers,
  Sparkles,
  LogOut
} from 'lucide-react';
import { ActiveTab, User, AppSectionConfig } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentUser: User;
  sections: AppSectionConfig[];
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  sections,
  onSignOut
}) => {
  const isAdmin = currentUser.role === 'admin';

  // Map icon names
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return Sun;
      case 'BookOpen': return BookOpen;
      case 'Calendar': return Calendar;
      case 'Target': return Target;
      case 'Timer': return Timer;
      case 'FileSpreadsheet': return FileSpreadsheet;
      case 'AlertTriangle': return AlertTriangle;
      case 'BarChart3': return BarChart3;
      case 'Sparkles': return Sparkles;
      case 'Layers': return Layers;
      default: return Cpu;
    }
  };

  // Filter sections visible to current user
  const visibleSections = sections.filter(sec => {
    if (isAdmin) return true;
    if (!sec.isEnabledForStudents) return false;
    if (sec.requiredPermission && !currentUser.permissions[sec.requiredPermission]) {
      return false;
    }
    return true;
  });

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col shrink-0 min-h-screen select-none shadow-[2px_0_8px_rgba(0,0,0,0.02)]">
      {/* Brand & User switcher */}
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg text-slate-800 tracking-tight">VOLT</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                CAMPUS
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">Estudio para Ingeniería</p>
          </div>
        </div>

        {/* Signed-in account */}
        <div className="mt-4 p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="w-7 h-7 rounded-full text-white font-bold text-[10px] flex items-center justify-center"
              style={{ backgroundColor: currentUser.avatarColor }}
            >
              {currentUser.name.slice(0, 2).toUpperCase()}
            </span>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
              {isAdmin ? '👑 Modo Administrador' : '🎓 Vista de Alumno'}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-800 truncate">{currentUser.name}</p>
          <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
          <p className="text-[10px] text-slate-600 mt-1.5 px-0.5 truncate">
            {currentUser.career}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {/* Admin Special Button */}
        {isAdmin && (
          <div className="mb-3">
            <button
              onClick={() => setActiveTab('admin-panel')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'admin-panel'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-indigo-50/80 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/70'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Panel de Administración</span>
              <span className="ml-auto text-[9px] bg-white text-indigo-700 px-1.5 py-0.2 rounded font-extrabold uppercase">
                Admin
              </span>
            </button>
          </div>
        )}

        <div className="px-3 py-1.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
          Módulos Académicos
        </div>

        {visibleSections.map((sec) => {
          const Icon = getIcon(sec.iconName);
          const isActive = activeTab === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => setActiveTab(sec.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                isActive ? 'text-white' : 'text-slate-500 group-hover:text-indigo-600'
              }`} />
              <span className="truncate">{sec.title}</span>

              {sec.id === 'study-mode' && (
                <span className="ml-auto flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              )}

              {sec.isCustom && (
                <span className="ml-auto text-[9px] bg-cyan-50 text-cyan-700 border border-cyan-200 px-1 rounded font-bold">
                  Nuevo
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-2">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Settings className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-white' : 'text-slate-500'}`} />
            <span>Configuración</span>
          </button>
        </div>
      </nav>

      {/* Clear light footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="p-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-1.5 text-indigo-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
            <span>Espacio privado sincronizado</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Tus datos personales están separados por cuenta.
          </p>
        </div>
        <button
          onClick={onSignOut}
          className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
};
