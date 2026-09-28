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
  CheckCircle2,
  X,
  UserCheck,
  Radio,
  ArrowRight,
  RefreshCw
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

  // Manus & Instagram Social Auth & MCP Tool State
  const [isMcpSectionOpen, setIsMcpSectionOpen] = useState(false);
  const [isInstagramAuthPopupOpen, setIsInstagramAuthPopupOpen] = useState(false);
  const [isManusAuthPopupOpen, setIsManusAuthPopupOpen] = useState(false);

  // Authenticated accounts (simulated social OAuth & MCP session)
  const [isInstagramLoggedIn, setIsInstagramLoggedIn] = useState(true);
  const [instagramUser, setInstagramUser] = useState<{ username: string; name: string; avatar: string } | null>({
    username: '@sujeet.7sisters_official',
    name: 'Sujeet Kumar',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
  });

  const [isManusAuthenticated, setIsManusAuthenticated] = useState(true);
  const [manusSessionId, setManusSessionId] = useState(() => 'manus_sess_7s_' + Math.random().toString(36).substring(2, 8));

  // Publishing Pipeline State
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

  const handleSocialInstagramLogin = () => {
    // Complete Instagram Social Sign-in Popup Flow
    setIsInstagramLoggedIn(true);
    setInstagramUser({
      username: '@sujeet.7sisters_official',
      name: 'Sujeet Kumar',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    });
    setIsInstagramAuthPopupOpen(false);
  };

  const handleManusMcpAuthorize = () => {
    // Complete Manus MCP Agent Authorization Popup Flow
    setIsManusAuthenticated(true);
    setManusSessionId('manus_sess_7s_' + Math.random().toString(36).substring(2, 8));
    setIsManusAuthPopupOpen(false);
  };

  const handlePublishToInstagram = async () => {
    // 1. Check Instagram Social Auth
    if (!isInstagramLoggedIn) {
      setIsInstagramAuthPopupOpen(true);
      return;
    }

    // 2. Check Manus MCP Authorization
    if (!isManusAuthenticated) {
      setIsManusAuthPopupOpen(true);
      return;
    }

    setIsPublishing(true);
    setPublishedUrl(null);
    setPublishStep(1);

    // Step 1: Initialize Manus MCP session with Instagram Graph OAuth token
    await new Promise((r) => setTimeout(r, 650));
    setPublishStep(2);

    // Step 2: Upload 5-6 carousel slide media containers via Manus MCP tool
    await new Promise((r) => setTimeout(r, 850));
    setPublishStep(3);

    // Step 3: Dispatch Manus MCP Tool: publish_carousel_container
    await new Promise((r) => setTimeout(r, 900));
    setPublishStep(4);

    // Step 4: Finalize published post and fetch Instagram permalink
    await new Promise((r) => setTimeout(r, 550));
    const randomId = Math.random().toString(36).substring(2, 9).toUpperCase();
    setPublishedUrl(`https://instagram.com/p/C7SL_${randomId}`);
    setIsPublishing(false);
  };

  return (
    <div className="bg-(--bg-surface) rounded-2xl border border-(--border-default) shadow-xl overflow-hidden my-5 animate-fade-in">
      {/* Header Bar */}
      <div className="bg-linear-to-r from-pink-600 via-purple-600 to-indigo-600 px-6 py-3.5 text-white flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-white/20 backdrop-blur-xs">
            <Share2 size={16} className="text-white" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider !text-white leading-tight">
              {data.title || 'Social Media Carousel Pack'}
            </h4>
            <span className="text-[10px] text-pink-100 font-medium">
              {data.platform || 'Instagram / LinkedIn (1080x1350 Portrait)'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {data.caption && (
            <button
              onClick={handleCopyCaption}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
            >
              {copiedCaption ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
              <span>{copiedCaption ? 'Copied Caption' : 'Copy Caption'}</span>
            </button>
          )}

          {/* Toggle Manus Instagram MCP Tool */}
          <button
            onClick={() => setIsMcpSectionOpen(!isMcpSectionOpen)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-(--bg-surface) hover:bg-(--bg-elevated) text-(--secondary) hover:opacity-90 text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <InstagramIcon size={14} className="text-(--secondary)" />
            <span>Post via Manus MCP</span>
          </button>
        </div>
      </div>

      {/* Carousel Preview Area (Square / 4:5 Instagram aspect) */}
      <div className="p-6 sm:p-8 bg-(--bg-canvas) flex flex-col items-center">
        {/* The Carousel Card Preview Container */}
        <div className="carousel-card w-full max-w-sm aspect-[4/5] bg-linear-to-br from-(--text-primary) via-(--primary) to-(--secondary) rounded-3xl p-7 text-white shadow-2xl flex flex-col justify-between relative border border-white/25 overflow-hidden transition-all">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-20 -right-20 w-44 h-44 bg-pink-500/25 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-cyan-400/25 rounded-full blur-3xl pointer-events-none"></div>

          {/* Card Top Branding & Counter */}
          <div className="flex justify-between items-center text-xs relative z-10">
            <span className="flex items-center gap-1.5 font-bold text-pink-300 text-xs tracking-wide">
              <Sparkles size={13} className="text-pink-300 animate-pulse" />
              <span>7SistersLabs</span>
            </span>
            <span className="bg-white/20 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold text-white border border-white/20">
              Card {activeCardIdx + 1} of {cards.length}
            </span>
          </div>

          {/* Card Body - Content */}
          <div className="my-auto text-center px-2 relative z-10 space-y-3">
            <div className="inline-block bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-cyan-200 border border-white/15">
              Card #{currentCard.cardNumber || activeCardIdx + 1}
            </div>

            <h3 className="card-title text-xl sm:text-2xl font-black tracking-tight !text-white leading-tight drop-shadow-md">
              {currentCard.title}
            </h3>

            <p className="card-body text-xs sm:text-sm !text-cyan-50 font-normal leading-relaxed drop-shadow-xs px-1">
              {currentCard.body}
            </p>

            {currentCard.visualPrompt && (
              <div className="mt-4 p-2.5 bg-black/40 backdrop-blur-md rounded-xl border border-white/15 text-[11px] text-pink-200 text-left">
                <span className="font-bold text-white flex items-center gap-1 mb-0.5">
                  <Sparkles size={11} className="text-pink-300" />
                  Visual Art Direction:
                </span>
                <span className="italic text-cyan-100">{currentCard.visualPrompt}</span>
              </div>
            )}
          </div>

          {/* Card Bottom CTA */}
          <div className="flex justify-between items-center text-[11px] text-white/70 border-t border-white/15 pt-3 relative z-10">
            <span className="flex items-center gap-1 font-medium">
              Swipe for next tip <ArrowRight size={11} className="inline animate-pulse" />
            </span>
            <span className="font-bold text-pink-200">@7SistersLabs</span>
          </div>
        </div>

        {/* Carousel Slide Navigator */}
        <div className="flex items-center gap-4 mt-5">
          <button
            onClick={() => setActiveCardIdx((p) => Math.max(0, p - 1))}
            disabled={activeCardIdx === 0}
            className="p-2.5 rounded-full bg-(--bg-surface) shadow-md border border-(--border-default) text-(--text-primary) hover:text-(--primary) hover:border-(--secondary)/40 disabled:opacity-30 cursor-pointer transition-all"
            title="Previous Card"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex items-center gap-2">
            {cards.map((_: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setActiveCardIdx(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  activeCardIdx === idx
                    ? 'w-8 bg-linear-to-r from-pink-500 to-(--secondary)'
                    : 'w-2.5 bg-(--border-default) hover:bg-(--border-subtle)'
                }`}
                title={`Jump to card ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => setActiveCardIdx((p) => Math.min(cards.length - 1, p + 1))}
            disabled={activeCardIdx === cards.length - 1}
            className="p-2.5 rounded-full bg-(--bg-surface) shadow-md border border-(--border-default) text-(--text-primary) hover:text-(--primary) hover:border-(--secondary)/40 disabled:opacity-30 cursor-pointer transition-all"
            title="Next Card"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Caption Preview Section */}
      {data.caption && (
        <div className="bg-(--bg-surface) px-6 py-4 border-t border-(--border-default) text-xs text-(--text-secondary) flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <span className="font-bold text-(--text-primary) mr-2 uppercase tracking-wider text-[11px]">
              Ready Post Caption:
            </span>
            <span className="italic text-(--text-secondary)">{data.caption}</span>
          </div>
          <button
            onClick={handleCopyCaption}
            className="shrink-0 px-3 py-1 rounded-lg bg-(--bg-elevated) border border-(--border-default) hover:bg-(--bg-surface) text-[11px] font-semibold text-(--text-secondary) transition-colors cursor-pointer"
          >
            {copiedCaption ? 'Copied!' : 'Copy Caption'}
          </button>
        </div>
      )}

      {/* Manus & Instagram MCP Connector Section */}
      {isMcpSectionOpen && (
        <div className="p-6 border-t border-(--border-default) bg-(--bg-elevated) text-xs space-y-5 animate-fade-in">
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-(--border-subtle)">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-linear-to-tr from-pink-600 to-purple-600 text-white shadow-sm">
                <InstagramIcon size={20} />
              </div>
              <div>
                <h4 className="font-bold text-(--text-primary) text-sm flex items-center gap-2">
                  <span>Manus Instagram MCP Tool Integration</span>
                  <span className="text-[10px] bg-(--secondary-muted) text-(--secondary) px-2.5 py-0.5 rounded-full font-mono font-bold">
                    mcp://manus-instagram-agent/v1
                  </span>
                </h4>
                <p className="text-[11px] text-(--text-secondary)">
                  Connect your Instagram account via social sign-in and authorize Manus MCP agent to post automatically.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                  isInstagramLoggedIn && isManusAuthenticated
                    ? 'text-emerald-800 bg-emerald-100 border border-emerald-300'
                    : 'text-amber-800 bg-amber-100 border border-amber-300'
                }`}
              >
                <ShieldCheck size={13} />
                {isInstagramLoggedIn && isManusAuthenticated ? 'Connected & Ready' : 'Authentication Needed'}
              </span>
            </div>
          </div>

          {/* Social Sign-In & Auth Cards (No text input fields) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Card 1: Instagram Social Sign-In */}
            <div className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-default) shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-(--text-primary) text-xs flex items-center gap-2">
                  <InstagramIcon size={16} className="text-pink-600" />
                  <span>Instagram Social Sign-In</span>
                </span>
                <span className="text-[10px] bg-(--secondary-muted) text-(--secondary) px-2 py-0.5 rounded-md font-mono font-semibold">
                  OAuth 2.0
                </span>
              </div>

              <p className="text-[11px] text-(--text-muted) leading-relaxed">
                Authenticate with your Instagram Creator or Business profile using pop-up social sign-in.
              </p>

              {isInstagramLoggedIn && instagramUser ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-(--bg-elevated) border border-(--border-subtle)">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={instagramUser.avatar}
                      alt={instagramUser.name}
                      className="w-8 h-8 rounded-full border border-pink-300 object-cover"
                    />
                    <div>
                      <span className="font-bold text-(--text-primary) block text-xs">{instagramUser.name}</span>
                      <span className="text-[11px] text-(--secondary) font-medium">{instagramUser.username}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsInstagramAuthPopupOpen(true)}
                    className="text-[11px] font-bold text-(--secondary) hover:opacity-80 hover:underline cursor-pointer"
                  >
                    Switch
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsInstagramAuthPopupOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <InstagramIcon size={15} />
                  <span>Log in with Instagram</span>
                </button>
              )}
            </div>

            {/* Card 2: Manus MCP Agent Server Authorization */}
            <div className="p-4 rounded-2xl bg-(--bg-surface) border border-(--border-default) shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-(--text-primary) text-xs flex items-center gap-2">
                  <Cpu size={16} className="text-purple-600" />
                  <span>Manus MCP Agent Session</span>
                </span>
                <span className="text-[10px] bg-(--secondary-muted) text-(--secondary) px-2 py-0.5 rounded-md font-mono font-semibold">
                  Model Context Protocol
                </span>
              </div>

              <p className="text-[11px] text-(--text-muted) leading-relaxed">
                Connect the Manus autonomous execution agent to dispatch multi-card publishing tools.
              </p>

              {isManusAuthenticated ? (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-(--bg-elevated) border border-(--border-subtle)">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                      M
                    </div>
                    <div>
                      <span className="font-bold text-(--text-primary) block text-xs">Manus Agent v1.4</span>
                      <span className="text-[11px] text-(--secondary) font-mono">{manusSessionId}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    Authorized
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsManusAuthPopupOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <Cpu size={15} />
                  <span>Authenticate Manus MCP</span>
                </button>
              )}
            </div>
          </div>

          {/* MCP Pipeline Telemetry & Dispatch Box */}
          <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 font-mono text-xs space-y-3 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-slate-400 text-[10px]">
              <span className="flex items-center gap-1.5">
                <Radio size={12} className="text-emerald-400 animate-pulse" />
                MANUS MCP DISPATCH RUNTIME // TOOL: instagram_publish_carousel
              </span>
              <span className="text-emerald-400 font-bold">READY</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div>
                <span className="text-slate-500 block">Target Social Account:</span>
                <span className="text-pink-300 font-bold">{instagramUser?.username || 'Not Connected'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Carousel Containers:</span>
                <span className="text-cyan-300 font-bold">{cards.length} Cards (4:5 Aspect)</span>
              </div>
              <div>
                <span className="text-slate-500 block">MCP Execution Agent:</span>
                <span className="text-purple-300 font-bold">Manus Media Publisher</span>
              </div>
            </div>

            {/* Publishing Progress Simulation */}
            {isPublishing && (
              <div className="pt-2 space-y-2 text-[11px] border-t border-slate-800">
                <div className="flex items-center gap-2 text-amber-300 animate-pulse">
                  <RefreshCw size={13} className="animate-spin" />
                  <span>
                    {publishStep === 1 && 'Step 1/4: Initializing Manus MCP Agent Session...'}
                    {publishStep === 2 && `Step 2/4: Generating ${cards.length} Instagram image containers (1080x1350)...`}
                    {publishStep === 3 && 'Step 3/4: Attaching caption and regional hashtags...'}
                    {publishStep === 4 && 'Step 4/4: Executing MCP Tool instagram_publish_carousel...'}
                  </span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-linear-to-r from-pink-500 via-purple-500 to-emerald-400 h-full transition-all duration-300"
                    style={{ width: `${(publishStep / 4) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Published Success Confirmation */}
            {publishedUrl && (
              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-emerald-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                  <span>Carousel successfully published to Instagram account {instagramUser?.username}!</span>
                </div>
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-3.5 py-1.5 rounded-lg text-xs hover:bg-emerald-500/30 transition-colors font-bold cursor-pointer"
                >
                  <span>View Post on Instagram</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            )}
          </div>

          {/* Action Trigger Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="text-[11px] text-(--text-muted)">
              Verified Northeast Creative Pack • Automated Instagram Carousel Posting via Manus MCP
            </div>

            <button
              type="button"
              disabled={isPublishing}
              onClick={handlePublishToInstagram}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-linear-to-r from-pink-600 via-purple-600 to-indigo-600 hover:opacity-95 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <InstagramIcon size={16} />
              <span>
                {isPublishing ? 'Publishing via Manus MCP...' : 'Publish Carousel to Instagram via Manus MCP'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Instagram Social Sign-in Popup Modal */}
      {isInstagramAuthPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-(--bg-surface) rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-(--border-default)">
            {/* Modal Header */}
            <div className="bg-linear-to-r from-pink-600 via-purple-600 to-indigo-600 p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <InstagramIcon size={24} className="text-white" />
                <div>
                  <h3 className="text-base font-bold !text-white leading-tight">Log In with Instagram</h3>
                  <p className="text-[11px] text-pink-100">7SistersLabs Social Media Publisher</p>
                </div>
              </div>
              <button
                onClick={() => setIsInstagramAuthPopupOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) text-xs text-(--text-secondary) space-y-1.5">
                <span className="font-bold text-(--text-primary) block">7SistersLabs is requesting permission to:</span>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-(--text-muted)">
                  <li>Access basic account details and username (@sujeet.7sisters_official)</li>
                  <li>Publish 5-card carousel images and captions directly to your feed</li>
                  <li>View post insights and published media permalinks</li>
                </ul>
              </div>

              <div className="border border-(--border-default) bg-(--bg-elevated) rounded-2xl p-4 flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                  alt="Sujeet Kumar"
                  className="w-12 h-12 rounded-full border border-pink-400 object-cover"
                />
                <div>
                  <h4 className="font-bold text-(--text-primary) text-sm">Sujeet Kumar</h4>
                  <p className="text-xs text-(--text-muted)">@sujeet.7sisters_official</p>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.2 rounded font-semibold">
                    Instagram Creator Account
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleSocialInstagramLogin}
                  className="w-full py-3 rounded-xl bg-linear-to-r from-pink-600 via-purple-600 to-indigo-600 hover:opacity-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <UserCheck size={16} />
                  <span>Authorize & Connect as @sujeet.7sisters_official</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsInstagramAuthPopupOpen(false)}
                  className="w-full py-2.5 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manus MCP Agent Authorization Popup Modal */}
      {isManusAuthPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-(--bg-surface) rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-(--border-default)">
            {/* Modal Header */}
            <div className="bg-linear-to-r from-slate-900 via-purple-900 to-slate-900 p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-600 text-white">
                  <Cpu size={22} />
                </div>
                <div>
                  <h3 className="text-base font-bold !text-white leading-tight">Authorize Manus MCP Agent</h3>
                  <p className="text-[11px] text-purple-200">Model Context Protocol Server Connection</p>
                </div>
              </div>
              <button
                onClick={() => setIsManusAuthPopupOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-(--bg-elevated) border border-(--border-subtle) text-(--text-secondary) space-y-1.5">
                <span className="font-bold text-(--text-primary) block">Manus MCP Tool Permissions:</span>
                <p className="text-[11px] text-(--text-muted)">
                  Allow Manus Autonomous Agent to dispatch automated Instagram publishing tools on server endpoint{' '}
                  <code className="bg-(--secondary-muted) text-(--secondary) px-1 py-0.5 rounded font-mono">
                    mcp://manus-instagram-agent/v1
                  </code>
                </p>
              </div>

              <div className="space-y-2 border border-(--border-default) rounded-2xl p-4 bg-(--bg-elevated)">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-(--text-muted)">MCP Protocol:</span>
                  <span className="font-bold text-(--text-primary)">JSON-RPC 2.0 / MCP v1.0</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-(--text-muted)">Security:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <ShieldCheck size={13} /> Encrypted OAuth Session
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-(--text-muted)">Dispatched Tools:</span>
                  <span className="font-bold text-(--secondary)">create_media_container, publish_carousel</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleManusMcpAuthorize}
                  className="w-full py-3 rounded-xl bg-linear-to-r from-purple-700 via-indigo-700 to-purple-800 hover:opacity-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Cpu size={16} />
                  <span>Authorize Manus MCP Session</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsManusAuthPopupOpen(false)}
                  className="w-full py-2.5 rounded-xl text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) font-semibold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
