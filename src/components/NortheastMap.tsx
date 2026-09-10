import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface StateData {
  id: string;
  name: string;
  capital: string;
  languages: string[];
  agentCount: number;
  readiness: string;
  color: string;
  highlightText: string;
  cx: number;
  cy: number;
  pathD: string;
}

interface NortheastMapProps {
  onExploreStateAgents?: (stateName: string) => void;
}

export const NortheastMap: React.FC<NortheastMapProps> = ({
  onExploreStateAgents
}) => {
  const [selectedStateId, setSelectedStateId] = useState<string>('assam');

  const STATES: StateData[] = [
    {
      id: 'arunachal',
      name: 'Arunachal Pradesh',
      capital: 'Itanagar',
      languages: ['Nyishi', 'Adi', 'Apatani', 'Monpa', 'Assamese'],
      agentCount: 14,
      readiness: '88% ASR / Beta LLM',
      color: '#1E6B52',
      highlightText: 'Himalayan oral histories & bio-diversity agent grounding.',
      cx: 340,
      cy: 70,
      pathD: 'M 220 30 C 260 20, 350 15, 420 50 C 450 70, 440 100, 400 120 C 370 135, 300 110, 260 100 C 240 85, 210 50, 220 30 Z'
    },
    {
      id: 'assam',
      name: 'Assam',
      capital: 'Dispur / Guwahati',
      languages: ['Assamese (অসমীয়া)', 'Bodo (बर\')'],
      agentCount: 38,
      readiness: 'Production Ready (92.1%)',
      color: '#063B45',
      highlightText: 'Brahmaputra valley language engine, tea sector advisory & legal tech.',
      cx: 230,
      cy: 140,
      pathD: 'M 140 120 C 180 110, 250 105, 330 130 C 360 145, 350 165, 300 170 C 240 175, 170 160, 130 140 C 120 130, 130 120, 140 120 Z'
    },
    {
      id: 'meghalaya',
      name: 'Meghalaya',
      capital: 'Shillong',
      languages: ['Khasi', 'Garo', 'Jaintia'],
      agentCount: 19,
      readiness: 'Production (85.8%)',
      color: '#087E8B',
      highlightText: 'Cloud abode language models: Khasi maternal health & Garo eco-tourism.',
      cx: 170,
      cy: 185,
      pathD: 'M 120 160 C 160 155, 210 160, 230 180 C 220 200, 170 205, 130 195 C 110 185, 110 170, 120 160 Z'
    },
    {
      id: 'nagaland',
      name: 'Nagaland',
      capital: 'Kohima',
      languages: ['Nagamese', 'Tenydie', 'Ao', 'Sumi'],
      agentCount: 16,
      readiness: 'Production (81.2%)',
      color: '#E06D12',
      highlightText: 'Hornbill cultural heritage & Nagamese lingua franca synthesis.',
      cx: 370,
      cy: 170,
      pathD: 'M 330 135 C 370 130, 400 150, 410 180 C 380 200, 350 180, 330 160 Z'
    },
    {
      id: 'manipur',
      name: 'Manipur',
      capital: 'Imphal',
      languages: ['Manipuri / Meitei (ꯃꯩꯇꯩꯂꯣꯟ)'],
      agentCount: 22,
      readiness: 'Production (89.2%)',
      color: '#9C27B0',
      highlightText: 'Dual script Meitei Mayek LLM, agricultural precision & Loktak research.',
      cx: 350,
      cy: 230,
      pathD: 'M 340 190 C 380 190, 390 220, 370 260 C 340 270, 330 230, 340 190 Z'
    },
    {
      id: 'mizoram',
      name: 'Mizoram',
      capital: 'Aizawl',
      languages: ['Mizo Ṭawng'],
      agentCount: 18,
      readiness: 'Production (90.4%)',
      color: '#2E7D4F',
      highlightText: 'High-literacy Mizo vocal storytelling & Chapchar Kut tour guides.',
      cx: 310,
      cy: 290,
      pathD: 'M 300 250 C 340 250, 330 310, 300 340 C 280 320, 280 280, 300 250 Z'
    },
    {
      id: 'tripura',
      name: 'Tripura',
      capital: 'Agartala',
      languages: ['Kokborok (ककबरक)', 'Bengali'],
      agentCount: 15,
      readiness: 'Production (83.6%)',
      color: '#D81B60',
      highlightText: 'Kokborok educational tutors & Tripura Royal heritage indexing.',
      cx: 240,
      cy: 275,
      pathD: 'M 210 240 C 250 240, 260 270, 240 300 C 220 290, 200 260, 210 240 Z'
    }
  ];

  const activeState = STATES.find(s => s.id === selectedStateId) || STATES[1];

  return (
    <div className="glass-card p-6 lg:p-8 relative overflow-hidden bg-gradient-to-br from-white via-[#F8FBFA] to-[#F0F4F8]">
      
      {/* Background Subtle Contour Grid */}
      <div className="absolute inset-0 opacity-20 pointer-events-none contour-lines" />

      <div className="flex flex-col lg:flex-row items-center gap-8 relative z-10">
        
        {/* Left Side: Interactive Vector Map Surface */}
        <div className="w-full lg:w-7/12 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#087E8B] flex items-center gap-1.5">
              <Zap size={14} className="text-[#F28C28]" />
              7 Connected Language Landscapes
            </span>
            <span className="text-[11px] text-[#526B74]">Click state node to explore</span>
          </div>

          <div className="relative w-full max-w-lg aspect-[4/3] bg-[#063B45]/5 rounded-2xl p-4 border border-[#063B45]/10 flex items-center justify-center shadow-inner overflow-hidden">
            <svg 
              viewBox="0 0 460 360" 
              className="w-full h-full drop-shadow-md select-none"
            >
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Connecting River & Neural Network Lines */}
              <path d="M 140 130 Q 230 140 340 70" stroke="#087E8B" strokeWidth="2.5" fill="none" strokeDasharray="4 4" className="opacity-60" />
              <path d="M 170 185 L 230 140 L 370 170 L 350 230 L 310 290 L 240 275 L 170 185" stroke="#F28C28" strokeWidth="1.5" fill="none" strokeDasharray="3 3" className="opacity-40" />

              {/* State Shapes */}
              {STATES.map((st) => {
                const isSelected = st.id === selectedStateId;
                return (
                  <g key={st.id} className="cursor-pointer transition-all duration-300">
                    <path
                      d={st.pathD}
                      fill={st.color}
                      opacity={isSelected ? 0.95 : 0.65}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? "3" : "1.5"}
                      filter={isSelected ? "url(#glow)" : undefined}
                      onClick={() => setSelectedStateId(st.id)}
                      className="hover:opacity-100 transition-all transform hover:scale-[1.02]"
                    />

                    {/* Interactive Pin Node */}
                    <circle
                      cx={st.cx}
                      cy={st.cy}
                      r={isSelected ? "10" : "7"}
                      fill={isSelected ? "#F28C28" : "#ffffff"}
                      stroke={st.color}
                      strokeWidth="3"
                      onClick={() => setSelectedStateId(st.id)}
                      className="transition-all"
                    />

                    {/* State Text Label */}
                    <text
                      x={st.cx}
                      y={st.cy + 18}
                      textAnchor="middle"
                      fill="#063B45"
                      fontSize={isSelected ? "11" : "9.5"}
                      fontWeight={isSelected ? "800" : "600"}
                      className="pointer-events-none select-none drop-shadow-sm font-sans"
                    >
                      {st.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick State Pills */}
            <div className="absolute bottom-2 left-2 right-2 flex flex-wrap justify-center gap-1.5 pointer-events-auto">
              {STATES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStateId(st.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                    selectedStateId === st.id
                      ? 'bg-[#063B45] text-white shadow-md'
                      : 'bg-white/80 text-[#526B74] hover:bg-white hover:text-[#063B45]'
                  }`}
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Active State & Language Intelligence Card */}
        <div className="w-full lg:w-5/12 space-y-5 bg-white p-6 rounded-2xl border border-[#063B45]/10 shadow-sm">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="w-3.5 h-3.5 rounded-full" 
                style={{ backgroundColor: activeState.color }} 
              />
              <h3 className="text-xl font-bold text-[#063B45]">{activeState.name}</h3>
            </div>
            <span className="badge-green text-xs">
              <ShieldCheck size={13} /> {activeState.readiness}
            </span>
          </div>

          <p className="text-xs text-[#526B74] leading-relaxed">
            {activeState.highlightText}
          </p>

          <div className="space-y-3 pt-1 border-t border-[#E1E9EC]">
            <div>
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block mb-1.5">
                Primary Language Ecosystems
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeState.languages.map((lang, idx) => (
                  <span 
                    key={idx} 
                    className="px-2.5 py-1 rounded-lg bg-[#087E8B]/10 text-[#063B45] text-xs font-semibold border border-[#087E8B]/20"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-[#F0F4F8] p-3 rounded-xl">
                <span className="text-[10px] text-[#526B74] uppercase font-bold block">Active Agents</span>
                <span className="text-lg font-extrabold text-[#063B45]">{activeState.agentCount}+ Agents</span>
              </div>

              <div className="bg-[#F0F4F8] p-3 rounded-xl">
                <span className="text-[10px] text-[#526B74] uppercase font-bold block">Capital & Lab Hub</span>
                <span className="text-sm font-bold text-[#2E7D4F] truncate block">{activeState.capital}</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex items-center gap-2">
            <button
              onClick={() => onExploreStateAgents && onExploreStateAgents(activeState.name)}
              className="btn-primary text-xs w-full justify-center"
            >
              <span>Explore {activeState.name} Agents</span>
              <ArrowRight size={14} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
