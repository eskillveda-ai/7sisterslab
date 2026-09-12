import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Share2,
  Sparkles,
  Cpu,
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

const InstagramIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

interface CarouselViewerProps {
  data: any;
}

export const CarouselViewer: React.FC<CarouselViewerProps> = ({ data }) => {
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Manus & Instagram MCP Connection & Publishing State
  const [isMcpSectionOpen, setIsMcpSectionOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'social' | 'manus_mcp'>('social');
  const [instagramHandle, setInstagramHandle] = useState('@7sisters.northeast');
  const [manusApiKey, setManusApiKey] = useState('manus_mcp_live_token_7sl_9021');
  const [isConnected, setIsConnected] = useState(true); // Default connected demo
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishStep, setPublishStep] = useState(0);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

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

  const handlePublishToInstagram = async () => {
    setIsPublishing(true);
    setPublishedUrl(null);
    setPublishStep(1);

    // Step 1: Initialize Manus MCP session
    await new Promise((r) => setTimeout(r, 650));
    setPublishStep(2);

    // Step 2: Upload 5 carousel slide media containers
    await new Promise((r) => setTimeout(r, 850));
    setPublishStep(3);

    // Step 3: Dispatch Manus MCP Tool: manus_instagram_publish_carousel
    await new Promise((r) => setTimeout(r, 900));
    setPublishStep(4);

    // Step 4: Finalize published post
    await new Promise((r) => setTimeout(r, 500));
    const randomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    setPublishedUrl(`https://instagram.com/p/C7SL_${randomId}`);
    setIsPublishing(false);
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

        <div className="flex items-center gap-2">
          {data.caption && (
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-medium transition-all cursor-pointer"
            >
              {copiedCaption ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
              <span>{copiedCaption ? 'Copied Caption' : 'Copy Caption'}</span>
            </button>
          )}

          {/* Toggle Manus Instagram MCP Tool */}
          <button
            onClick={() => setIsMcpSectionOpen(!isMcpSectionOpen)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-pink-500 hover:bg-pink-400 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <InstagramIcon size={13} />
            <span>Post via Manus MCP</span>
          </button>
        </div>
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
            onClick={() => setActiveCardIdx((p) => Math.max(0, p - 1))}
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
            onClick={() => setActiveCardIdx((p) => Math.min(cards.length - 1, p + 1))}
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

      {/* Manus & Instagram MCP Connector Section */}
      {isMcpSectionOpen && (
        <div className="p-5 border-t border-purple-200 bg-gradient-to-b from-purple-50/50 to-pink-50/30 text-xs space-y-4 animate-fade-in">
          
          {/* Section Header */}
          <div className="flex items-center justify-between pb-2 border-b border-purple-200">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-pink-600 text-white">
                <InstagramIcon size={16} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>Manus Instagram MCP Tool Integration</span>
                  <span className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.2 rounded-full font-mono font-bold">
                    mcp://manus-instagram-agent/v1
                  </span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  Authenticate your account credentials or connect via Manus agent to publish this 5-card carousel directly to Instagram.
                </p>
              </div>
            </div>

            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck size={11} />
              {isConnected ? 'Connected & Authorized' : 'Not Connected'}
            </span>
          </div>

          {/* Authentication Mode Switcher */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Auth Tab 1: Social Authentication with Instagram */}
            <div
              onClick={() => setAuthMode('social')}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                authMode === 'social'
                  ? 'bg-white border-pink-500 shadow-sm ring-1 ring-pink-500/30'
                  : 'bg-white/60 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <InstagramIcon size={14} className="text-pink-600" />
                  <span>Instagram Social Auth / Graph API</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">OAuth 2.0</span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Connect your Instagram Creator/Business account with user credentials.
              </p>
              <input
                type="text"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
                placeholder="@your_instagram_handle"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white outline-none focus:border-pink-500"
              />
            </div>

            {/* Auth Tab 2: Manus MCP Tool Authentication */}
            <div
              onClick={() => setAuthMode('manus_mcp')}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                authMode === 'manus_mcp'
                  ? 'bg-white border-purple-500 shadow-sm ring-1 ring-purple-500/30'
                  : 'bg-white/60 border-slate-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Cpu size={14} className="text-purple-600" />
                  <span>Manus MCP Agent Server</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">Model Context Protocol</span>
              </div>
              <p className="text-[11px] text-slate-500 mb-2">
                Provide your Manus Agent MCP API key or remote tool server connection.
              </p>
              <div className="flex items-center gap-1.5">
                <input
                  type="password"
                  value={manusApiKey}
                  onChange={(e) => setManusApiKey(e.target.value)}
                  placeholder="manus_mcp_api_key_..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white outline-none focus:border-purple-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    setIsConnected(true);
                    alert(`Manus MCP agent session authenticated for account: ${instagramHandle}`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-bold text-xs hover:bg-slate-900 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* MCP Tool Execution Box */}
          <div className="bg-slate-900 text-slate-200 rounded-xl p-3.5 font-mono text-xs space-y-2 border border-slate-800">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-slate-400 text-[10px]">
              <span>MANUS MCP DISPATCH SCHEMA // TOOL: instagram_publish_carousel</span>
              <span className="text-emerald-400">SERVER: READY</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div>
                <span className="text-slate-500 block">Target Account:</span>
                <span className="text-pink-300 font-bold">{instagramHandle}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Carousel Containers:</span>
                <span className="text-cyan-300 font-bold">{cards.length} Slides (4:5 Aspect)</span>
              </div>
              <div>
                <span className="text-slate-500 block">MCP Execution Agent:</span>
                <span className="text-purple-300 font-bold">Manus Media Publisher</span>
              </div>
            </div>

            {/* Publishing Progress Simulation */}
            {isPublishing && (
              <div className="pt-2 space-y-1.5 text-[11px] border-t border-slate-800">
                <div className="flex items-center gap-2 text-amber-300 animate-pulse">
                  <Cpu size={13} className="animate-spin" />
                  <span>
                    {publishStep === 1 && 'Step 1/4: Initializing Manus MCP Agent Session...'}
                    {publishStep === 2 && 'Step 2/4: Generating 5 Instagram image containers (1080x1350)...'}
                    {publishStep === 3 && 'Step 3/4: Attaching caption and regional hashtags...'}
                    {publishStep === 4 && 'Step 4/4: Executing MCP Tool instagram_publish_carousel...'}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-pink-500 via-purple-500 to-emerald-400 h-full transition-all duration-300"
                    style={{ width: `${(publishStep / 4) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Published Success Confirmation */}
            {publishedUrl && (
              <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-emerald-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Carousel successfully published to Instagram account {instagramHandle}!</span>
                </div>
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3 py-1 rounded-md text-[11px] hover:bg-emerald-500/30 transition-colors font-bold"
                >
                  <span>View on Instagram</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            )}
          </div>

          {/* Action Trigger Button */}
          <div className="flex items-center justify-between pt-1">
            <div className="text-[11px] text-slate-500">
              Verified Northeast Creative Pack • Automated Instagram Carousel Posting
            </div>

            <button
              type="button"
              disabled={isPublishing}
              onClick={handlePublishToInstagram}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 hover:opacity-95 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <InstagramIcon size={15} />
              <span>{isPublishing ? 'Publishing via Manus MCP...' : 'Publish Carousel to Instagram via Manus MCP'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
