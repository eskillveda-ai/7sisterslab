import React, { useState } from 'react';
import { Calendar, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import type { Agent, TabType } from '../types';
import { getFacebookMcpConfig } from '../services/mrBookingService';
import { GoogleCalendarIcon } from './GoogleCalendarIcon';
import { FacebookConnectModal } from './FacebookConnectModal';
import { FEATURED_AGENTS } from '../data/mockData';

const FacebookIcon = ({ size = 20, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

interface FacebookBookNowSimulatorProps {
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
  onTriggerBookNow?: () => void;
  className?: string;
}

export const FacebookBookNowSimulator: React.FC<FacebookBookNowSimulatorProps> = ({
  setActiveTab,
  onSelectAgent,
  onTriggerBookNow,
  className = ''
}) => {
  const [config, setConfig] = useState(() => getFacebookMcpConfig());
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  const handleBookNowClick = () => {
    const freshConfig = getFacebookMcpConfig();
    setConfig(freshConfig);

    // Requirement: Check if facebook account is linked or not from MCP tools
    if (!freshConfig.isConnected) {
      // If not linked -> Pop a window to connect
      setIsConnectModalOpen(true);
      return;
    }

    // Once connected -> Open agent (redirect to 7sisterslabs ai agents)
    const mrAgent = FEATURED_AGENTS.find(a => a.id === 'mr-booking-agent') || FEATURED_AGENTS[0];
    onSelectAgent(mrAgent);
    setActiveTab('playground');
    if (onTriggerBookNow) {
      onTriggerBookNow();
    }
  };

  return (
    <>
      <div className={`bg-gradient-to-br from-slate-900 via-[#0A2540] to-slate-900 rounded-2xl p-5 border border-slate-800 text-white shadow-xl ${className}`}>
        
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#1877F2] flex items-center justify-center shadow-lg shadow-blue-500/20">
              <FacebookIcon size={24} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Facebook Page Trigger Simulator</h3>
                {config.isConnected ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 size={10} /> MCP Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <AlertCircle size={10} /> MCP Disconnected
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {config.pageName || '7SistersLabs Healthcare Meta Business Page'}
              </p>
            </div>
          </div>

          {/* Target Calendar Badge */}
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Target Calendar</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 bg-teal-950/60 px-2.5 py-1 rounded-lg border border-teal-800/50">
              <GoogleCalendarIcon size={14} />
              <span>Google Calendar</span>
            </span>
          </div>
        </div>

        {/* Facebook Page CTA Card Preview */}
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-blue-400 font-semibold">
              <Zap size={13} />
              Meta Event Webhook Hook
            </div>
            <p className="text-xs text-slate-300 max-w-md">
              Clicking <strong>Book Now</strong> validates Meta MCP token status and routes the user into 7SistersLabs MR Appointment Booking Agent.
            </p>
          </div>

          <button
            onClick={handleBookNowClick}
            className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2.5 px-6 py-3 bg-[#1877F2] hover:bg-[#1569d6] text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Calendar size={16} />
            <span>BOOK NOW</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* MCP Tools Diagnostic Bar */}
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-emerald-400" />
            IST Window: <code className="text-slate-200 font-mono">10:00 - 12:00 IST</code>
          </span>
          <button
            onClick={() => setIsConnectModalOpen(true)}
            className="text-blue-400 hover:text-blue-300 underline font-medium transition-colors"
          >
            {config.isConnected ? 'Configure MCP Settings' : 'Connect Facebook Account'}
          </button>
        </div>

      </div>

      {/* Pop-up modal window when NOT connected */}
      <FacebookConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnectSuccess={() => {
          setIsConnectModalOpen(false);
          // Re-trigger Book Now after linking!
          handleBookNowClick();
        }}
      />
    </>
  );
};
