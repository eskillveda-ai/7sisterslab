import React, { useState, useEffect } from 'react';
import {
  X,
  Bot,
  Sparkles,
  Key,
  CheckCircle,
  RefreshCw,
  Zap,
  ShieldCheck,
  ExternalLink,
  RotateCcw
} from 'lucide-react';
import { manusService, type ManusUserSession } from '../../services/manusService';
import { tokenService } from '../../services/tokenService';

interface ManusAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ManusAuthModal: React.FC<ManusAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [session, setSession] = useState<ManusUserSession>(manusService.getSession());
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [userEmailInput, setUserEmailInput] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = manusService.subscribe((s) => {
      setSession(s);
      if (s.apiKey) {
        setApiKeyInput(s.apiKey);
      }
      if (s.userEmail) {
        setUserEmailInput(s.userEmail);
      }
    });
    return unsub;
  }, []);

  if (!isOpen) return null;

  const handleQuickConnect = () => {
    setIsConnecting(true);
    setErrorMsg(null);
    try {
      const email = userEmailInput.trim() || 'user.explorer@manus.agent';
      manusService.connectWithAccount(email, 'Manus Agent Explorer', apiKeyInput.trim());
      // Also ensure standard token service is refreshed or boosted
      tokenService.resetQuota();
      setIsConnecting(false);
      if (onSuccess) onSuccess();
      onClose();
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to connect Manus account');
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    manusService.disconnect();
    setApiKeyInput('');
    setUserEmailInput('');
  };

  const remainingTokens = manusService.getRemainingTokens();
  const resetCountdown = tokenService.getTimeUntilDailyRefresh();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-purple-100 max-w-lg w-full overflow-hidden animate-scale-up">
        {/* Modal Header */}
        <div className="relative bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 p-6 text-white overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-10 -right-10 w-36 h-36 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center shadow-inner">
                <Bot className="w-5 h-5 text-purple-300 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold tracking-tight text-white">Manus AI Agent</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/20 text-purple-200 border border-purple-400/30">
                    Daily Token Refill
                  </span>
                </div>
                <p className="text-xs text-purple-200/80">
                  Autonomous Multi-Step Reasoning & Sovereign Quota
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-purple-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Status Card if Already Connected */}
          {session.connected ? (
            <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-bold text-purple-950">Manus Account Connected</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-green-100 text-green-700 border border-green-200">
                  Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/80 p-2.5 rounded-lg border border-purple-100">
                  <span className="text-gray-500 block text-[10px]">Manus Daily Quota:</span>
                  <span className="font-bold text-purple-900 text-sm">
                    {remainingTokens.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-gray-400"> / {session.dailyTokensTotal.toLocaleString()} tokens</span>
                </div>
                <div className="bg-white/80 p-2.5 rounded-lg border border-purple-100">
                  <span className="text-gray-500 block text-[10px]">Next Daily Refresh:</span>
                  <span className="font-bold text-slate-800 text-sm flex items-center gap-1">
                    <RefreshCw size={11} className="text-purple-600 animate-spin" style={{ animationDuration: '6s' }} />
                    {resetCountdown}
                  </span>
                  <span className="text-[10px] text-gray-400">Auto-refreshes daily</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-purple-800">
                <span className="font-mono text-[10px] truncate max-w-[240px]">
                  ID: {session.sessionId}
                </span>
                <button
                  type="button"
                  onClick={handleDisconnect}
                  className="text-red-600 hover:text-red-700 font-semibold underline cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            /* Exhaustion / Explanation Banner */
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl space-y-2">
              <div className="flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 leading-relaxed">
                  <span className="font-bold block mb-0.5">Tokens Depleted or Quota Exhausted?</span>
                  Connect your Manus account or provide your Manus API key to instantly unlock{' '}
                  <strong className="text-amber-950 font-bold">+50,000 free daily refresh tokens</strong>. Your user queries will seamlessly execute via the Manus Autonomous Agent.
                </div>
              </div>
            </div>
          )}

          {/* Value Propositions */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
              <Sparkles className="w-4 h-4 text-purple-600 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-slate-900">Daily Refresh</div>
              <div className="text-[10px] text-slate-500">50k Tokens Refilled Every 24h</div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
              <Bot className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-slate-900">Autonomous Agent</div>
              <div className="text-[10px] text-slate-500">Multi-Step Real-time Tool Calling</div>
            </div>
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <div className="text-[11px] font-bold text-slate-900">Zero Interruption</div>
              <div className="text-[10px] text-slate-500">Instant Chat Interface Fallback</div>
            </div>
          </div>

          {/* Sign In Options */}
          {!session.connected && (
            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Manus Account Email (or Sign-in Handle):
                </label>
                <input
                  type="text"
                  value={userEmailInput}
                  onChange={(e) => setUserEmailInput(e.target.value)}
                  placeholder="e.g. yourname@manus.agent or leave blank for instant session"
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                    <Key size={12} className="text-purple-600" />
                    <span>Manus API Key (Optional / For Pro Tier):</span>
                  </label>
                  <a
                    href="https://manus.im"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-purple-600 hover:text-purple-700 inline-flex items-center gap-0.5"
                  >
                    <span>Get Key</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="sk-manus-... (Optional, leave blank for free daily refresh)"
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {errorMsg && (
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                  {errorMsg}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <RefreshCw size={12} className="text-purple-600" />
            <span>Refreshes daily at 00:00 UTC</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            >
              {session.connected ? 'Done' : 'Cancel'}
            </button>

            {!session.connected ? (
              <button
                type="button"
                onClick={handleQuickConnect}
                disabled={isConnecting}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Bot size={14} />
                <span>{isConnecting ? 'Connecting...' : 'Sign In to Manus & Refill'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  tokenService.resetQuota();
                  onClose();
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Refill 25k Standard Quota</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
