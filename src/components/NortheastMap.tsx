import React, { useState } from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/cn';
import { STATES, type StateData } from '../data/statesData';

export type { StateData };

export interface NortheastMapProps {
  onExploreStateAgents?: (stateName: string) => void;
  className?: string;
}

export const NortheastMap: React.FC<NortheastMapProps> = ({
  onExploreStateAgents,
  className,
}) => {
  const [selectedStateId, setSelectedStateId] = useState<string>('assam');
  const activeState = STATES.find((s) => s.id === selectedStateId) || STATES[1];

  const handleStateSelect = (id: string) => {
    setSelectedStateId(id);
  };

  return (
    <div
      className={cn(
        'glass-card p-4 sm:p-5 lg:p-5 rounded-3xl relative overflow-hidden bg-linear-to-br from-(--bg-surface) via-(--bg-canvas) to-(--bg-elevated) border border-(--border-default) shadow-xl transition-all',
        className
      )}
    >
      {/* Background Subtle Contour Grid */}
      <div className="absolute inset-0 opacity-15 pointer-events-none contour-lines" />

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-(--border-default) relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-(--accent) animate-pulse shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-(--text-primary) inline-flex items-center gap-1.5 whitespace-nowrap">
            <Zap size={14} className="text-(--accent) shrink-0" aria-hidden="true" />
            <span>7 Connected Language Landscapes</span>
          </span>
        </div>
        <span className="text-[11px] font-medium text-(--text-secondary) hidden sm:inline whitespace-nowrap">
          Click state node to explore
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-4.5 xl:gap-5 relative z-10">
        {/* Left Side: Interactive Map Box with 2-Row State Selector (NO SCROLLBAR) */}
        <div className="w-full lg:w-7/12 flex flex-col">
          <div className="relative w-full bg-(--primary)/5 dark:bg-black/25 rounded-2xl p-3 border border-(--border-subtle) flex flex-col items-center shadow-inner">
            {/* SVG Map Canvas */}
            <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden">
              <svg
                viewBox="0 0 460 360"
                className="w-full h-full drop-shadow-md select-none"
                role="region"
                aria-label="Interactive map of 7 Northeast India states"
              >
                <defs>
                  <filter id="mapGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Connecting Neural Network / River Paths */}
                <path
                  d="M 340 70 Q 280 110 230 140"
                  stroke="var(--secondary)"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="4 4"
                  className="opacity-60"
                />
                <path
                  d="M 230 140 L 170 185 L 240 275 L 310 290 L 350 230 L 370 170 L 340 70"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  fill="none"
                  strokeDasharray="3 3"
                  className="opacity-45"
                />

                {/* State Vector Regions */}
                {STATES.map((st) => {
                  const isSelected = st.id === selectedStateId;
                  return (
                    <g
                      key={st.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${st.name} (${st.agentCount} agents)`}
                      aria-pressed={isSelected}
                      onClick={() => handleStateSelect(st.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleStateSelect(st.id);
                        }
                      }}
                      className="cursor-pointer transition-all duration-300 focus-visible:outline-none group"
                    >
                      <path
                        d={st.pathD}
                        fill={st.color}
                        opacity={isSelected ? 0.95 : 0.6}
                        stroke={isSelected ? '#ffffff' : 'rgba(255,255,255,0.4)'}
                        strokeWidth={isSelected ? '2.5' : '1'}
                        filter={isSelected ? 'url(#mapGlow)' : undefined}
                        className="hover:opacity-100 transition-all transform group-hover:scale-[1.01]"
                      />

                      {/* Outer Pulsing Ring for Selected Pin */}
                      {isSelected && (
                        <circle
                          cx={st.cx}
                          cy={st.cy}
                          r="14"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="1.5"
                          className="animate-ping opacity-60"
                        />
                      )}

                      {/* Interactive Pin Node */}
                      <circle
                        cx={st.cx}
                        cy={st.cy}
                        r={isSelected ? '9' : '6.5'}
                        fill={isSelected ? 'var(--accent)' : '#ffffff'}
                        stroke={st.color}
                        strokeWidth="2.5"
                        className="transition-all"
                      />

                      {/* State Text Label with Crisp Pure White Color */}
                      <text
                        x={st.cx}
                        y={st.cy + (st.id === 'arunachal' ? -12 : st.id === 'mizoram' ? 18 : 15)}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={isSelected ? '12' : '10.5'}
                        fontWeight={isSelected ? '800' : '700'}
                        style={{
                          fill: '#ffffff',
                          filter: 'drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.95)) drop-shadow(0px 0px 4px rgba(0, 0, 0, 0.75))',
                        }}
                        className="pointer-events-none select-none font-sans tracking-wide"
                      >
                        {st.name.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 7 State Selector Pills: Consistently 3 on top row, 4 on 2nd row */}
            <div
              className="w-full flex flex-col items-center gap-1.5 pt-2 pb-1"
              role="tablist"
              aria-label="Northeast States"
            >
              {/* Top Row: Exactly 3 States (Arunachal Pradesh, Assam, Meghalaya) */}
              <div className="flex flex-nowrap justify-center items-center gap-1 sm:gap-1.5 w-full">
                {STATES.slice(0, 3).map((st) => {
                  const isSelected = selectedStateId === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleStateSelect(st.id)}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={cn(
                        'h-6.5 min-h-[26px] sm:h-7 sm:min-h-[28px] px-2 sm:px-2.5 rounded-full text-[10.5px] sm:text-[11px] font-bold transition-all cursor-pointer select-none inline-flex items-center justify-center gap-1 sm:gap-1.5 leading-none focus-visible:outline-2 focus-visible:outline-(--border-focus) shrink-0',
                        isSelected
                          ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40'
                          : 'bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary) border border-(--border-subtle)'
                      )}
                    >
                      <span
                        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 inline-block"
                        style={{ backgroundColor: st.color }}
                        aria-hidden="true"
                      />
                      <span className="leading-none pt-[1px] whitespace-nowrap inline-flex items-center">
                        {st.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 2nd Row: Exactly 4 States (Nagaland, Manipur, Mizoram, Tripura) */}
              <div className="flex flex-nowrap justify-center items-center gap-1 sm:gap-1.5 w-full">
                {STATES.slice(3).map((st) => {
                  const isSelected = selectedStateId === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => handleStateSelect(st.id)}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={cn(
                        'h-6.5 min-h-[26px] sm:h-7 sm:min-h-[28px] px-2 sm:px-2.5 rounded-full text-[10.5px] sm:text-[11px] font-bold transition-all cursor-pointer select-none inline-flex items-center justify-center gap-1 sm:gap-1.5 leading-none focus-visible:outline-2 focus-visible:outline-(--border-focus) shrink-0',
                        isSelected
                          ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40'
                          : 'bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary) border border-(--border-subtle)'
                      )}
                    >
                      <span
                        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 inline-block"
                        style={{ backgroundColor: st.color }}
                        aria-hidden="true"
                      />
                      <span className="leading-none pt-[1px] whitespace-nowrap inline-flex items-center">
                        {st.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Active State & Language Intelligence Card */}
        <div className="w-full lg:w-5/12 flex flex-col justify-between bg-(--bg-surface) p-4 sm:p-4.5 lg:p-4.5 rounded-2xl border border-(--border-default) shadow-xs">
          <div className="space-y-4">
            {/* Header: State Name */}
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                style={{ backgroundColor: activeState.color }}
              />
              <h3 className="text-xl font-extrabold text-(--text-primary) truncate">
                {activeState.name}
              </h3>
            </div>

            {/* Highlight Summary */}
            <p className="text-xs text-(--text-secondary) leading-relaxed">
              {activeState.highlightText}
            </p>

            {/* Primary Language Ecosystems (Scrollable without scrollbar, centered text) */}
            <div className="space-y-1.5 pt-2 border-t border-(--border-default)">
              <span className="text-[10px] font-bold text-(--text-secondary) uppercase tracking-wider block">
                Primary Language Ecosystems
              </span>
              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5 scroll-smooth">
                {activeState.languages.map((lang, idx) => (
                  <span
                    key={idx}
                    className="h-6 min-h-[24px] px-2.5 rounded-full bg-(--secondary-muted) text-(--text-primary) text-[11px] font-bold border border-(--secondary)/20 inline-flex items-center justify-center whitespace-nowrap shrink-0 select-none shadow-2xs"
                  >
                    <span className="leading-none pt-[0.5px] inline-flex items-center">{lang}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Metrics: Agents & Regional Hub (Formatted so names never truncate to "Dispu...") */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="bg-(--bg-elevated) p-3 rounded-xl border border-(--border-subtle)">
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold block tracking-wider">
                  Active Agents
                </span>
                <span className="text-lg font-extrabold text-(--text-primary) block mt-0.5">
                  {activeState.agentCount}+
                </span>
                <span className="text-[10px] text-(--text-muted) block">Deployable</span>
              </div>

              <div className="bg-(--bg-elevated) p-3 rounded-xl border border-(--border-subtle)">
                <span className="text-[10px] text-(--text-secondary) uppercase font-bold block tracking-wider">
                  Lab Hub
                </span>
                <span className="text-sm font-bold text-(--success) block mt-0.5" title={activeState.capital}>
                  {activeState.capital.split(' / ')[0]}
                </span>
                <span className="text-[10px] text-(--text-muted) block truncate">
                  {activeState.capital.includes('/') ? activeState.capital.split(' / ')[1] : 'State Capital'}
                </span>
              </div>
            </div>
          </div>

          {/* Action CTA Button */}
          <div className="pt-4">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onExploreStateAgents && onExploreStateAgents(activeState.name)}
              className="w-full justify-center text-xs font-bold whitespace-nowrap inline-flex items-center gap-2 shadow-xs"
            >
              <span>Explore {activeState.name} Agents</span>
              <ArrowRight size={14} className="shrink-0" />
            </Button>
          </div>
        </div>
      </div>

      {/* Integrated Bottom Intelligent Future Strip (Cleanly embedded in layout flow) */}
      <div className="mt-5 pt-3.5 border-t border-(--border-default) flex flex-wrap items-center justify-between gap-2 text-xs relative z-10">
        <div className="inline-flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-(--success-light) text-(--success) flex items-center justify-center font-black text-[10px] shrink-0">
            7S
          </div>
          <span className="font-bold text-(--text-primary)">
            Seven States One Intelligent Future
          </span>
        </div>
        <span className="text-[11px] text-(--text-secondary) font-medium">
          Local Languages · Global Opportunities
        </span>
      </div>
    </div>
  );
};
