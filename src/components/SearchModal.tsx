import React, { useState } from 'react';
import type { Agent, TabType } from '../types';
import { FEATURED_AGENTS, LANGUAGES, RESEARCH_PAPERS } from '../data/mockData';
import { Search, X, Bot, Globe, BookOpen, ArrowRight } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  onSelectAgent
}) => {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filteredAgents = FEATURED_AGENTS.filter(a =>
    a.name.toLowerCase().includes(query.toLowerCase()) ||
    a.description.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  const filteredLangs = Object.values(LANGUAGES).filter(l =>
    l.name.toLowerCase().includes(query.toLowerCase()) ||
    l.state.toLowerCase().includes(query.toLowerCase())
  );

  const filteredPapers = RESEARCH_PAPERS.filter(p =>
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.abstract.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-[#063B45]/20 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Search Header Input */}
        <div className="p-4 border-b border-[#E1E9EC] flex items-center gap-3">
          <Search size={20} className="text-[#087E8B]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search agents, Northeast languages, research papers..."
            className="w-full text-sm font-medium text-[#063B45] outline-none bg-transparent"
          />
          <button 
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Results Area */}
        <div className="max-h-[480px] overflow-y-auto p-4 space-y-5">
          
          {/* Agents */}
          {filteredAgents.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block">
                Matching AI Agents ({filteredAgents.length})
              </span>
              <div className="space-y-1.5">
                {filteredAgents.slice(0, 4).map((agent) => (
                  <div
                    key={agent.id}
                    onClick={() => {
                      onSelectAgent(agent);
                      setActiveTab('playground');
                      onClose();
                    }}
                    className="p-3 rounded-2xl bg-[#F0F4F8] hover:bg-[#087E8B]/10 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Bot size={18} className="text-[#087E8B]" />
                      <div>
                        <div className="text-xs font-bold text-[#063B45]">{agent.name}</div>
                        <div className="text-[10px] text-[#526B74]">{agent.tagline}</div>
                      </div>
                    </div>
                    <span className="badge-teal text-[10px]">{agent.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {filteredLangs.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block">
                Languages ({filteredLangs.length})
              </span>
              <div className="grid grid-cols-2 gap-2">
                {filteredLangs.map((lang) => (
                  <div
                    key={lang.code}
                    onClick={() => {
                      setActiveTab('languages');
                      onClose();
                    }}
                    className="p-3 rounded-2xl bg-[#F0F4F8] hover:bg-[#063B45]/10 cursor-pointer flex items-center justify-between text-xs font-bold text-[#063B45]"
                  >
                    <div className="flex items-center gap-2">
                      <Globe size={16} className="text-[#087E8B]" />
                      <span>{lang.name}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-serif">{lang.nativeName}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Papers */}
          {filteredPapers.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#526B74] uppercase tracking-wider block">
                Research Publications ({filteredPapers.length})
              </span>
              <div className="space-y-1.5">
                {filteredPapers.map((paper) => (
                  <div
                    key={paper.id}
                    onClick={() => {
                      setActiveTab('research');
                      onClose();
                    }}
                    className="p-3 rounded-2xl bg-[#F0F4F8] hover:bg-[#2E7D4F]/10 cursor-pointer flex items-center justify-between text-xs font-semibold text-[#063B45]"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen size={16} className="text-[#2E7D4F]" />
                      <span className="truncate max-w-sm">{paper.title}</span>
                    </div>
                    <ArrowRight size={14} className="text-[#526B74]" />
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
