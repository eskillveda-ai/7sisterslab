import React, { useState } from 'react';
import { Music, Copy, Check, Play, Square } from 'lucide-react';

interface SongViewerProps {
  data: any;
}

export const SongViewer: React.FC<SongViewerProps> = ({ data }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!data) return null;

  const { title, genre, tempo, key, instruments, structure } = data;

  const handleTogglePlay = () => {
    // Web Audio synthesizer tone simulation
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }

    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      // Simple melodic arpeggio chime
      const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63]; // C - E - G - C - G - E
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.25);
        gain.gain.setValueAtTime(0.2, ctx.currentTime + idx * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.25 + 0.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.25);
        osc.stop(ctx.currentTime + idx * 0.25 + 0.5);
      });

      setIsPlaying(true);
      setTimeout(() => setIsPlaying(false), notes.length * 250);
    } catch (e) {
      console.warn('Audio playback not allowed or supported:', e);
    }
  };

  const handleCopyLyrics = () => {
    let full = `${title}\nGenre: ${genre} | Key: ${key} | Tempo: ${tempo}\n\n`;
    if (structure && Array.isArray(structure)) {
      structure.forEach((sec: any) => {
        full += `[${sec.section}]\n`;
        (sec.lines || []).forEach((l: string) => {
          full += `${l}\n`;
        });
        full += '\n';
      });
    }
    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-(--bg-surface) rounded-xl border border-(--border-default) shadow-lg overflow-hidden my-4 text-(--text-primary)">
      {/* Header */}
      <div className="bg-linear-to-r from-amber-500 via-rose-600 to-purple-600 px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Music size={16} />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider">{title || 'Composed Song & Chords'}</h4>
            <span className="text-[10px] text-white/90">{genre || 'Folk Fusion'} • {tempo || '100 BPM'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTogglePlay}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold transition-all cursor-pointer"
          >
            {isPlaying ? <Square size={13} className="text-amber-200" /> : <Play size={13} className="text-amber-200" />}
            <span>{isPlaying ? 'Stop Melody' : 'Play Chime Preview'}</span>
          </button>

          <button
            onClick={handleCopyLyrics}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium transition-all cursor-pointer"
          >
            {copied ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy Lyrics'}</span>
          </button>
        </div>
      </div>

      {/* Musical Metadata Bar */}
      <div className="bg-(--bg-elevated) border-b border-(--border-default) px-6 py-2.5 flex flex-wrap gap-4 text-xs text-(--text-primary)">
        <div><span className="font-semibold text-(--text-muted)">Key:</span> <span className="font-bold">{key || 'Standard'}</span></div>
        <div><span className="font-semibold text-(--text-muted)">Tempo:</span> <span className="font-bold">{tempo || 'Allegro'}</span></div>
        {instruments && (
          <div>
            <span className="font-semibold text-(--text-muted)">Instrumentation:</span>{' '}
            <span className="font-medium text-(--secondary)">{instruments.join(', ')}</span>
          </div>
        )}
      </div>

      {/* Lyrics & Chords Sections */}
      <div className="p-6 space-y-6">
        {structure && Array.isArray(structure) && structure.map((sec: any, sIdx: number) => (
          <div key={sIdx} className="bg-(--bg-elevated) rounded-xl p-4 border border-(--border-default)">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 mb-2">
              {sec.section}
            </span>
            <div className="space-y-1.5 font-mono text-xs sm:text-sm text-(--text-primary)">
              {sec.lines && sec.lines.map((line: string, lIdx: number) => (
                <p key={lIdx} className="leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
