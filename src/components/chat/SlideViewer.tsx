import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Presentation, Copy, Check } from 'lucide-react';

interface SlideViewerProps {
  data: any;
}

export const SlideViewer: React.FC<SlideViewerProps> = ({ data }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!data || !data.slides || data.slides.length === 0) return null;

  const slides = data.slides;
  const slide = slides[currentIdx] || slides[0];

  const handleCopyAll = () => {
    const text = slides
      .map(
        (s: any, i: number) =>
          `Slide ${i + 1}: ${s.heading}\n${s.subheading || ''}\n${(s.bulletPoints || []).map((b: string) => `• ${b}`).join('\n')}`
      )
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden my-4">
      {/* Deck Header */}
      <div className="bg-gradient-to-r from-[#063B45] to-[#087E8B] px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Presentation size={16} className="text-[#FFD166]" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider">{data.title || 'Slide Deck Presentation'}</h4>
            {data.subtitle && <p className="text-[10px] text-white/80">{data.subtitle}</p>}
          </div>
        </div>

        <button
          onClick={handleCopyAll}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium transition-all cursor-pointer"
        >
          {copied ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
          <span>{copied ? 'Copied Deck' : 'Copy All Slides'}</span>
        </button>
      </div>

      {/* Main Slide Card Area (16:9 Presentation Aspect) */}
      <div className="p-6 bg-gradient-to-br from-slate-900 via-slate-800 to-[#063B45] text-white min-h-[300px] flex flex-col justify-between relative">
        <div className="flex justify-between items-center text-xs text-white/60 mb-4">
          <span className="font-mono uppercase tracking-widest text-[#FFD166]">7SistersLabs AI Presentation</span>
          <span className="bg-white/10 px-2.5 py-0.5 rounded-full font-semibold">
            Slide {currentIdx + 1} of {slides.length}
          </span>
        </div>

        <div className="my-auto px-4 py-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-1">
            {slide.heading}
          </h2>
          {slide.subheading && (
            <p className="text-sm font-medium text-cyan-300 mb-5">
              {slide.subheading}
            </p>
          )}

          {slide.bulletPoints && (
            <ul className="space-y-3">
              {slide.bulletPoints.map((bullet: string, bIdx: number) => (
                <li key={bIdx} className="flex items-start gap-3 text-sm text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-[#00F2FE] mt-1.5 flex-shrink-0"></span>
                  <span className="leading-relaxed">{bullet}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Brand */}
        <div className="pt-4 border-t border-white/10 flex justify-between items-center text-[10px] text-white/40">
          <span>7SistersLabs Sovereign AI Presentation Engine</span>
          <span>Confidential & Proprietary</span>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between">
        <button
          onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
          disabled={currentIdx === 0}
          className="flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-[#063B45] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>

        <div className="flex gap-1.5">
          {slides.map((_: any, i: number) => (
            <button
              key={i}
              onClick={() => setCurrentIdx(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                i === currentIdx ? 'bg-[#087E8B] w-6' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        <button
          onClick={() => setCurrentIdx(prev => Math.min(slides.length - 1, prev + 1))}
          disabled={currentIdx === slides.length - 1}
          className="flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-[#063B45] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
