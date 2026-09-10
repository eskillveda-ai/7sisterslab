import React from 'react';
import type { TabType } from '../types';
import { Logo } from './Logo';
import { Globe } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: TabType) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-[#03252C] text-white pt-16 pb-12 px-6 lg:px-12 border-t border-[#087E8B]/20 relative overflow-hidden">
      {/* Abstract Background Line Motif */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 1200 600" fill="none">
          <path d="M-100 300 C 300 100, 700 500, 1300 200" stroke="#087E8B" strokeWidth="4" />
          <path d="M-100 350 C 400 600, 800 100, 1300 400" stroke="#F28C28" strokeWidth="3" />
          <path d="M-100 200 C 200 400, 600 200, 1300 300" stroke="#2E7D4F" strokeWidth="2" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 relative z-10">
        
        {/* Brand Column */}
        <div className="lg:col-span-2 space-y-4">
          <Logo variant="footer" size="lg" showTagline={true} />
          
          <p className="text-gray-300 text-sm max-w-sm leading-relaxed pt-2">
            AI agents built for the languages and realities of Northeast India. 
            Empowering 7 connected state language ecosystems with scientific rigor, open datasets, and deployable intelligent agents.
          </p>

          <div className="flex items-center gap-3 pt-2">
            <span className="badge-teal text-white bg-[#087E8B]/30 border border-[#087E8B]/40">
              <Globe size={12} className="inline mr-1" /> 7 States · 8 Core Languages
            </span>
            <span className="badge-green bg-[#2E7D4F]/30 text-emerald-300 border border-[#2E7D4F]/40">
              Responsible AI Grounded
            </span>
          </div>
        </div>

        {/* Product Layer Links */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#F28C28]">7S Product Layer</h4>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>
              <button onClick={() => setActiveTab('explore')} className="hover:text-white transition-colors">
                7S Agents Marketplace
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('playground')} className="hover:text-white transition-colors">
                Agent Playground & Chat
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('builder')} className="hover:text-white transition-colors">
                7S Studio (No-Code Builder)
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('languages')} className="hover:text-white transition-colors">
                7S Language Lab
              </button>
            </li>
          </ul>
        </div>

        {/* Research & Platform */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#087E8B]">R&D & Science</h4>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>
              <button onClick={() => setActiveTab('research')} className="hover:text-white transition-colors">
                7S Benchmarks & Datasets
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('research')} className="hover:text-white transition-colors">
                Publications & Field Studies
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('languages')} className="hover:text-white transition-colors">
                Community Data Contribution
              </button>
            </li>
            <li>
              <a href="#ethics" onClick={(e) => { e.preventDefault(); alert("Ethics Policy: 7 Sisters Lab strictly enforces user consent, dialect preservation, zero medical/legal hallucination controls, and open data attribution."); }} className="hover:text-white transition-colors">
                Responsible AI & Consent
              </a>
            </li>
          </ul>
        </div>

        {/* Developers */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Developers & API</h4>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>
              <button onClick={() => setActiveTab('developers')} className="hover:text-white transition-colors">
                Developer Console
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('developers')} className="hover:text-white transition-colors">
                Python & Node.js SDKs
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('developers')} className="hover:text-white transition-colors">
                Model Endpoints & Keys
              </button>
            </li>
            <li>
              <button onClick={() => setActiveTab('developers')} className="hover:text-white transition-colors">
                Observability & Tracing
              </button>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Legal & Citation Line */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[#087E8B]/20 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 gap-4">
        <p>© 2026 7 Sisters Lab — AI Platform & Northeast Language R&D. Built by the Northeast, for the world.</p>
        
        <div className="flex items-center gap-6">
          <span className="hover:text-white cursor-pointer">Arunachal</span>
          <span className="hover:text-white cursor-pointer">Assam</span>
          <span className="hover:text-white cursor-pointer">Meghalaya</span>
          <span className="hover:text-white cursor-pointer">Nagaland</span>
          <span className="hover:text-white cursor-pointer">Manipur</span>
          <span className="hover:text-white cursor-pointer">Mizoram</span>
          <span className="hover:text-white cursor-pointer">Tripura</span>
        </div>
      </div>
    </footer>
  );
};
