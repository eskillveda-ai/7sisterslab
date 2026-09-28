import React, { useState } from 'react';
import { Image as ImageIcon, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';

interface ImageViewerProps {
  data: any;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ data }) => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  if (!data) return null;

  const { prompt, aspectRatio, style, imageUrl, keywords } = data;

  const handleCopyPrompt = () => {
    if (prompt) {
      navigator.clipboard.writeText(prompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  return (
    <div className="bg-(--bg-surface) rounded-xl border border-(--border-default) shadow-lg overflow-hidden my-4 text-(--text-primary)">
      {/* Header */}
      <div className="bg-linear-to-r from-purple-700 to-indigo-700 px-6 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon size={16} />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider">AI Image Synthesis</h4>
            <span className="text-[10px] text-purple-200">{style || 'Photorealistic 8K'} • {aspectRatio || '16:9'}</span>
          </div>
        </div>

        {prompt && (
          <button
            onClick={handleCopyPrompt}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium transition-all cursor-pointer"
          >
            {copiedPrompt ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
            <span>{copiedPrompt ? 'Copied Prompt' : 'Copy Prompt'}</span>
          </button>
        )}
      </div>

      {/* Image Preview Canvas */}
      <div className="p-4 bg-gray-950 flex flex-col items-center">
        {imageUrl ? (
          <div className="relative rounded-lg overflow-hidden shadow-2xl max-h-96 group">
            <img
              src={imageUrl}
              alt={prompt || 'AI generated image'}
              className="w-full h-auto object-cover max-h-96 rounded-lg transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
              <a
                href={imageUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 text-black text-xs font-bold hover:bg-white transition-colors"
              >
                <ExternalLink size={13} />
                <span>View Full Resolution</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="w-full h-48 bg-gray-900 border border-gray-800 rounded-lg flex flex-col items-center justify-center text-gray-400 gap-2">
            <Sparkles size={24} className="text-purple-400 animate-spin" />
            <span className="text-xs">Generating High-Fidelity Indic Art Canvas...</span>
          </div>
        )}
      </div>

      {/* Prompt Details */}
      {prompt && (
        <div className="p-4 bg-(--bg-surface) border-t border-(--border-default) space-y-2">
          <div className="text-xs text-(--text-secondary)">
            <span className="font-bold text-(--text-primary) mr-2">Generative Prompt:</span>
            <span className="italic">{prompt}</span>
          </div>

          {keywords && Array.isArray(keywords) && (
            <div className="flex flex-wrap gap-1 pt-1">
              {keywords.map((kw: string, idx: number) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-(--secondary-muted) text-(--secondary) border border-(--secondary)/30 text-[10px] font-medium">
                  #{kw}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
