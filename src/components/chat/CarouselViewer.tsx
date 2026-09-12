import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Check, Share2, Sparkles } from 'lucide-react';

interface CarouselViewerProps {
  data: any;
}

export const CarouselViewer: React.FC<CarouselViewerProps> = ({ data }) => {
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [copiedCaption, setCopiedCaption] = useState(false);

  if (!data || !data.cards || data.cards.length === 0) return null;

  const cards = data.cards;
  const currentCard = cards[activeCardIdx] || cards[0];

  const handleCopyCaption = () => {
    if (data.caption) {
      navigator.clipboard.writeText(data.caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden my-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Share2 size={16} />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider">{data.title || 'Social Carousel Pack'}</h4>
            <span className="text-[10px] text-white/80">{data.platform || 'Instagram / LinkedIn'}</span>
          </div>
        </div>

        {data.caption && (
          <button
            onClick={handleCopyCaption}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium transition-all cursor-pointer"
          >
            {copiedCaption ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
            <span>{copiedCaption ? 'Copied Caption' : 'Copy Caption'}</span>
          </button>
        )}
      </div>

      {/* Carousel Preview Area (Square / 4:5 Instagram aspect) */}
      <div className="p-6 bg-gradient-to-b from-gray-100 to-gray-50 flex flex-col items-center">
        <div className="w-full max-w-sm aspect-[4/5] bg-gradient-to-br from-[#0B252C] via-[#063B45] to-[#087E8B] rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between relative border border-white/20 overflow-hidden">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-16 -right-16 w-32 h-32 bg-pink-500/20 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none"></div>

          {/* Card Top */}
          <div className="flex justify-between items-center text-xs relative z-10">
            <span className="flex items-center gap-1 font-semibold text-pink-300 text-[11px]">
              <Sparkles size={12} />
              <span>7SistersLabs</span>
            </span>
            <span className="bg-white/15 px-2 py-0.5 rounded-full text-[10px] font-mono">
              {activeCardIdx + 1}/{cards.length}
            </span>
          </div>

          {/* Card Body */}
          <div className="my-auto text-center px-2 relative z-10">
            <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white mb-4 leading-snug">
              {currentCard.title}
            </h3>
            <p className="text-xs sm:text-sm text-cyan-100 font-normal leading-relaxed">
              {currentCard.body}
            </p>
            {currentCard.visualPrompt && (
              <div className="mt-4 p-2 bg-black/25 rounded-lg border border-white/10 text-[10px] text-pink-200">
                <span className="font-semibold text-white">Visual Art Cue:</span> {currentCard.visualPrompt}
              </div>
            )}
          </div>

          {/* Card Bottom CTA */}
          <div className="flex justify-between items-center text-[10px] text-white/50 border-t border-white/10 pt-3 relative z-10">
            <span>Swipe for next tip 👉</span>
            <span>@7SistersLabs</span>
          </div>
        </div>

        {/* Carousel Controls */}
        <div className="flex items-center gap-4 mt-5">
          <button
            onClick={() => setActiveCardIdx(p => Math.max(0, p - 1))}
            disabled={activeCardIdx === 0}
            className="p-2 rounded-full bg-white shadow-md border border-gray-200 text-gray-700 hover:text-[#063B45] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex gap-1.5">
            {cards.map((_: any, i: number) => (
              <button
                key={i}
                onClick={() => setActiveCardIdx(i)}
                className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                  i === activeCardIdx ? 'bg-purple-600 w-5' : 'bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setActiveCardIdx(p => Math.min(cards.length - 1, p + 1))}
            disabled={activeCardIdx === cards.length - 1}
            className="p-2 rounded-full bg-white shadow-md border border-gray-200 text-gray-700 hover:text-[#063B45] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Caption Preview */}
      {data.caption && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-xs text-gray-600">
          <span className="font-bold text-gray-800 mr-2">Post Caption:</span>
          <span className="italic">{data.caption}</span>
        </div>
      )}
    </div>
  );
};
