import { Link } from 'react-router-dom';
import type { Agent } from '../../types';
import { LANGUAGES } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { VerifiedBadge } from './VerifiedBadge';
import { Sparkles, Star, ArrowUpRight, Calendar } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface AgentCardProps {
  agent: Agent;
  onTryAgent: (agent: Agent) => void;
  variant?: 'compact' | 'full';
  className?: string;
}

export function AgentCard({
  agent,
  onTryAgent,
  variant = 'full',
  className,
}: AgentCardProps) {
  const primaryLangCode = agent.languages[0];
  const langInfo = LANGUAGES[primaryLangCode];

  return (
    <div
      className={cn(
        'glass-card p-5 sm:p-6 flex flex-col justify-between group hover:border-(--secondary)/40 transition-all duration-200',
        className
      )}
    >
      <div className="space-y-3.5">
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          {variant === 'full' ? (
            <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-(--primary) to-(--secondary) text-(--text-inverse) flex items-center justify-center font-bold text-xl shadow-md group-hover:scale-105 transition-transform shrink-0">
              {agent.name.charAt(0)}
            </div>
          ) : null}

          <div
            className={cn(
              'flex items-center gap-2',
              variant === 'compact' ? 'justify-between w-full' : 'flex-col items-end'
            )}
          >
            <Badge variant="teal" size="sm">
              {agent.category}
            </Badge>
            {agent.isVerified && <VerifiedBadge />}
          </div>
        </div>

        {/* Title & Tagline */}
        <div>
          <h3 className="font-bold text-base text-(--text-primary) group-hover:text-(--secondary) transition-colors line-clamp-1">
            {agent.name}
          </h3>
          <p className="text-xs text-(--text-secondary) line-clamp-2 mt-1 leading-relaxed">
            {agent.tagline}
          </p>
        </div>

        {/* Language & Regional Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="px-2.5 py-0.5 rounded-md bg-(--primary-muted) border border-(--border-subtle) text-(--text-primary) text-[11px] font-semibold">
            {agent.state}
          </span>
          {agent.languages.length <= 3 ? (
            agent.languages.map((code) => {
              const l = LANGUAGES[code];
              return (
                <span
                  key={code}
                  className="px-2.5 py-0.5 rounded-md bg-(--secondary-muted) border border-(--secondary)/30 text-(--secondary) text-[11px] font-semibold"
                >
                  {l ? l.name : code}
                </span>
              );
            })
          ) : (
            <>
              {agent.languages.slice(0, 2).map((code) => {
                const l = LANGUAGES[code];
                return (
                  <span
                    key={code}
                    className="px-2.5 py-0.5 rounded-md bg-(--secondary-muted) border border-(--secondary)/30 text-(--secondary) text-[11px] font-semibold"
                  >
                    {l ? l.name : code}
                  </span>
                );
              })}
              <span
                className="px-2 py-0.5 rounded-md bg-(--bg-elevated) border border-(--border-default) text-(--text-secondary) text-[11px] font-medium"
                title={agent.languages.slice(2).map((code) => LANGUAGES[code]?.name || code).join(', ')}
              >
                +{agent.languages.length - 2} more
              </span>
            </>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="pt-4 mt-4 border-t border-(--border-default) space-y-3">
        <div className="flex items-center justify-between text-xs text-(--text-secondary)">
          {variant === 'full' ? (
            <>
              <div className="flex items-center gap-1 text-(--warning) font-bold">
                <Star size={13} fill="currentColor" aria-hidden="true" />
                <span>{agent.rating}</span>
                <span className="text-(--text-muted) font-normal">
                  ({(agent.usageCount / 1000).toFixed(1)}k)
                </span>
              </div>
              <span className="text-[11px] truncate max-w-[130px] font-medium">
                {agent.creator}
              </span>
            </>
          ) : (
            <>
              <span className="font-medium">{agent.state}</span>
              <span className="bg-(--primary-muted) text-(--text-primary) px-2 py-0.5 rounded text-[11px] font-semibold">
                {langInfo ? langInfo.name : 'Multilingual'}
              </span>
            </>
          )}
        </div>

        {agent.id === 'social-agent' ? (
          <Link
            to="/social-agent"
            className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles size={13} />
            <span>Launch Social Studio</span>
            <ArrowUpRight size={14} />
          </Link>
        ) : agent.id === 'mr-booking-agent' ? (
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <Link
              to="/anam-cara"
              className="flex-1 w-full py-2 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Calendar size={13} />
              <span>Book Now (Landing Page)</span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto justify-center text-xs whitespace-nowrap inline-flex items-center gap-1.5"
              onClick={() => onTryAgent(agent)}
            >
              <Sparkles size={13} aria-hidden="true" className="shrink-0" />
              <span>Try Agent</span>
            </Button>
          </div>
        ) : (
          <Button
            variant={variant === 'full' ? 'primary' : 'outline'}
            size="sm"
            className="w-full justify-center text-xs whitespace-nowrap inline-flex items-center gap-1.5"
            onClick={() => onTryAgent(agent)}
          >
            <Sparkles size={13} aria-hidden="true" className="shrink-0" />
            <span className="whitespace-nowrap">{variant === 'full' ? 'Try Agent' : 'Try Agent Now'}</span>
            {variant === 'full' && <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />}
          </Button>
        )}
      </div>
    </div>
  );
}
