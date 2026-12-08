import React from 'react';
import { AppSectionConfig } from '../types';
import { Cpu, Sparkles, ExternalLink, BookOpen, Layers } from 'lucide-react';

interface DynamicSectionViewProps {
  section: AppSectionConfig;
}

export const DynamicSectionView: React.FC<DynamicSectionViewProps> = ({ section }) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black tracking-tight">{section.title}</h1>
              <span className="text-[10px] font-bold bg-white text-indigo-700 px-2 py-0.5 rounded-full uppercase">
                Oficial
              </span>
            </div>
            <p className="text-xs text-indigo-100 mt-1">{section.description}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
          <BookOpen className="w-4 h-4" />
          <span>Contenido Publicado por la Administración</span>
        </div>

        <div className="prose prose-slate max-w-none text-xs leading-relaxed text-slate-700 whitespace-pre-wrap bg-slate-50 p-6 rounded-2xl border border-slate-200">
          {section.customContent || 'No hay contenido adicional publicado aún en esta sección.'}
        </div>
      </div>
    </div>
  );
};
