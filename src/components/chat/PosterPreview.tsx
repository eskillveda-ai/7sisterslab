import React from 'react';
import { Calendar, Printer, Sparkles, ChevronRight } from 'lucide-react';

interface PosterPreviewProps {
  data: any;
}

export const PosterPreview: React.FC<PosterPreviewProps> = ({ data }) => {
  if (!data) return null;

  const { headline, subheadline, dates, theme, highlights, callToAction } = data;

  return (
    <div className="bg-(--bg-surface) rounded-xl border border-(--border-default) shadow-lg overflow-hidden my-4 text-(--text-primary)">
      {/* Header */}
      <div className="bg-linear-to-r from-emerald-700 via-teal-700 to-(--primary) px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-emerald-300" />
          <h4 className="text-xs font-bold uppercase tracking-wider">Event Poster Layout Preview</h4>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium transition-all cursor-pointer"
        >
          <Printer size={13} />
          <span>Print Poster</span>
        </button>
      </div>

      {/* Poster Canvas */}
      <div className="p-6 bg-(--bg-canvas) flex justify-center">
        <div className="w-full max-w-md bg-linear-to-b from-(--text-primary) via-(--primary) to-(--primary-active) rounded-2xl p-8 text-white shadow-2xl border-4 border-amber-400/40 relative overflow-hidden text-center">
          
          {/* Top Tribal Motif Accent */}
          <div className="flex justify-center items-center gap-2 mb-4 text-amber-400 text-xs tracking-widest uppercase font-semibold">
            <Sparkles size={12} className="text-amber-400 shrink-0" />
            <span>7SistersLabs Cultural Heritage</span>
            <Sparkles size={12} className="text-amber-400 shrink-0" />
          </div>

          {/* Dates Ribbon */}
          {dates && (
            <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold tracking-wider mb-4">
              <Calendar size={13} />
              <span>{dates}</span>
            </div>
          )}

          {/* Headline */}
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase drop-shadow-md mb-2">
            {headline || 'FESTIVAL TITLE'}
          </h1>

          {/* Subheadline */}
          {subheadline && (
            <p className="text-xs sm:text-sm font-medium text-cyan-200 mb-6 max-w-xs mx-auto">
              {subheadline}
            </p>
          )}

          {/* Theme */}
          {theme && (
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 mb-6 border border-white/10 text-xs text-amber-200 font-semibold">
              {theme}
            </div>
          )}

          {/* Highlights */}
          {highlights && Array.isArray(highlights) && (
            <div className="space-y-2 mb-6 text-left">
              {highlights.map((h: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-gray-200 bg-black/20 p-2 rounded-lg">
                  <ChevronRight size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          )}

          {/* Call to Action */}
          {callToAction && (
            <div className="pt-4 border-t border-white/20 text-xs font-bold text-emerald-300">
              {callToAction}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
