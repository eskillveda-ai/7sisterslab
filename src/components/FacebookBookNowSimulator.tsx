import React, { useState } from 'react';
import { Calendar, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import type { Agent, TabType } from '../types';
import { getFacebookMcpConfig } from '../services/mrBookingService';
import { GoogleCalendarIcon } from './GoogleCalendarIcon';
import { FacebookConnectModal } from './FacebookConnectModal';
import { FEATURED_AGENTS } from '../data/mockData';
import { Button } from './ui/Button';

interface FacebookBookNowSimulatorProps {
  setActiveTab?: (tab: TabType) => void;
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

    if (!freshConfig.isConnected) {
      setIsConnectModalOpen(true);
      return;
    }

    const mrAgent = FEATURED_AGENTS.find(a => a.id === 'mr-booking-agent') || FEATURED_AGENTS[0];
    onSelectAgent(mrAgent);
    if (setActiveTab) {
      setActiveTab('playground');
    }
    if (onTriggerBookNow) {
      onTriggerBookNow();
    }
  };

  return (
    <>
      <div className={`bg-(--bg-elevated) rounded-2xl p-5 border border-(--border-default) text-(--text-primary) shadow-sm ${className}`}>
        
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-(--border-subtle)">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <svg width={22} height={22} viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-(--text-primary)">Facebook Page Trigger Simulator</h4>
                {config.isConnected ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-(--success-light) text-(--success) border border-(--success)/30">
                    <CheckCircle2 size={10} /> Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-(--warning-muted) text-(--warning) border border-(--warning)/30">
                    <AlertCircle size={10} /> Disconnected
                  </span>
                )}
              </div>
              <p className="text-xs text-(--text-secondary)">
                {config.pageName || '7SistersLabs Healthcare Meta Business Page'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold tracking-wider text-(--text-muted) block">Target Calendar</span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--secondary) bg-(--secondary-muted) px-2.5 py-1 rounded-lg border border-(--secondary)/30">
              <GoogleCalendarIcon size={14} />
              <span>Google Calendar</span>
            </span>
          </div>
        </div>

        {/* Action card */}
        <div className="bg-(--bg-surface) rounded-xl p-4 border border-(--border-default) flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-(--secondary) font-semibold">
              <Zap size={13} />
              Meta Event Webhook Hook
            </div>
            <p className="text-xs text-(--text-secondary) max-w-md leading-relaxed">
              Clicking <strong>Book Now</strong> validates Meta MCP token status and routes the user into 7SistersLabs MR Appointment Booking Agent.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={handleBookNowClick}
            className="w-full sm:w-auto shrink-0 justify-center font-bold shadow-md"
          >
            <Calendar size={16} />
            <span>BOOK NOW</span>
            <ArrowRight size={14} />
          </Button>
        </div>

        {/* MCP Diagnostic bar */}
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-(--text-secondary) pt-2 border-t border-(--border-subtle)">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-(--success)" />
            IST Window: <code className="text-(--text-primary) font-mono">10:00 - 12:00 IST</code>
          </span>
          <button
            onClick={() => setIsConnectModalOpen(true)}
            className="text-(--secondary) hover:underline font-medium cursor-pointer"
          >
            {config.isConnected ? 'Configure MCP Settings' : 'Connect Facebook Account'}
          </button>
        </div>

      </div>

      <FacebookConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
        onConnectSuccess={() => {
          setIsConnectModalOpen(false);
          handleBookNowClick();
        }}
      />
    </>
  );
};
