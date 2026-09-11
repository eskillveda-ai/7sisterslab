import React, { useState, useMemo } from 'react';
import type { TabType, Agent } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { Search, Filter, Sparkles, CheckCircle2, Star, ArrowUpRight, RotateCcw, Calendar } from 'lucide-react';
import { translate } from '../utils/translations';

interface ExploreViewProps {
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
  selectedLanguage: string;
  onOpenLandingPage?: () => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  setActiveTab,
  onSelectAgent,
  selectedLanguage,
  onOpenLandingPage
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLangFilter, setSelectedLangFilter] = useState<string>('All');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('All');
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [onlyOpenSource, setOnlyOpenSource] = useState<boolean>(false);

  const categories = ['All', 'Education', 'Agriculture', 'Healthcare', 'Tourism', 'Governance', 'Research'];
  const states = ['All', 'Assam', 'Meghalaya', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Assam (BTR)'];

  const filteredAgents = useMemo(() => {
    return FEATURED_AGENTS.filter(agent => {
      // Search term
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = agent.name.toLowerCase().includes(q);
        const matchesDesc = agent.description.toLowerCase().includes(q);
        const matchesCreator = agent.creator.toLowerCase().includes(q);
        const matchesTagline = agent.tagline.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCreator && !matchesTagline) {
          return false;
        }
      }

      // Category
      if (selectedCategory !== 'All' && agent.category !== selectedCategory) {
        return false;
      }

      // Language
      if (selectedLangFilter !== 'All' && !agent.languages.includes(selectedLangFilter as any)) {
        return false;
      }

      // State
      if (selectedStateFilter !== 'All' && agent.state !== selectedStateFilter) {
        return false;
      }

      // Verified
      if (onlyVerified && !agent.isVerified) {
        return false;
      }

      // Open Source
      if (onlyOpenSource && !agent.isOpenSource) {
        return false;
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedLangFilter, selectedStateFilter, onlyVerified, onlyOpenSource]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLangFilter('All');
    setSelectedStateFilter('All');
    setOnlyVerified(false);
    setOnlyOpenSource(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      
      {/* Header Band */}
      <div className="bg-gradient-to-r from-[#063B45] to-[#04262E] text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="max-w-2xl space-y-2 relative z-10">
          <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/40">
            {translate('explore.title', selectedLanguage)}
          </span>
          <h1 className="text-3xl font-extrabold text-white">
            {translate('explore.title', selectedLanguage)}
          </h1>
          <p className="text-sm text-gray-200 leading-relaxed">
            {translate('explore.subtitle', selectedLanguage)}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-4">
        
        {/* Main Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#526B74]">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What do you want help with? (e.g. Assamese legal tutor, Meitei rice advisory, Mizo travel guide...)"
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-[#063B45]/15 focus:border-[#087E8B] focus:ring-4 focus:ring-[#087E8B]/10 outline-none text-sm font-medium shadow-sm transition-all text-[#063B45]"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-[#526B74] hover:text-[#063B45]"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#063B45]/10 shadow-sm">
          
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto py-1">
            <span className="text-xs font-bold text-[#526B74] mr-2 flex items-center gap-1">
              <Filter size={13} /> Domain:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#063B45] text-white shadow-sm'
                    : 'bg-[#F0F4F8] text-[#526B74] hover:bg-[#063B45]/10 hover:text-[#063B45]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Select Dropdowns & Toggles */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Language Selector */}
            <select
              value={selectedLangFilter}
              onChange={(e) => setSelectedLangFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#F0F4F8] border border-[#063B45]/10 text-xs font-semibold text-[#063B45] outline-none cursor-pointer"
            >
              <option value="All">All Languages</option>
              {Object.values(LANGUAGES).map(lang => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>

            {/* State Selector */}
            <select
              value={selectedStateFilter}
              onChange={(e) => setSelectedStateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#F0F4F8] border border-[#063B45]/10 text-xs font-semibold text-[#063B45] outline-none cursor-pointer"
            >
              <option value="All">All 7 States</option>
              {states.filter(s => s !== 'All').map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>

            {/* Checkbox toggles */}
            <label className="flex items-center gap-1.5 text-xs text-[#063B45] font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyVerified}
                onChange={(e) => setOnlyVerified(e.target.checked)}
                className="accent-[#087E8B] rounded"
              />
              <span>Verified Only</span>
            </label>

            <label className="flex items-center gap-1.5 text-xs text-[#063B45] font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyOpenSource}
                onChange={(e) => setOnlyOpenSource(e.target.checked)}
                className="accent-[#087E8B] rounded"
              />
              <span>Open Source</span>
            </label>

            <button
              onClick={resetFilters}
              className="p-1.5 text-xs text-[#526B74] hover:text-[#063B45] flex items-center gap-1"
              title="Reset Filters"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>

        </div>

      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#526B74] font-medium border-b border-[#E1E9EC] pb-2">
        <span>Showing <strong className="text-[#063B45] font-bold">{filteredAgents.length}</strong> AI agents</span>
        <span>Sorted by Relevance & Community Rating</span>
      </div>

      {/* Agent Cards Grid */}
      {filteredAgents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => {
            return (
              <div 
                key={agent.id}
                className="glass-card p-6 flex flex-col justify-between hover:border-[#087E8B]/40 group"
              >
                <div className="space-y-4">
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#063B45] to-[#087E8B] text-white flex items-center justify-center font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
                      {agent.name.charAt(0)}
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="badge-teal text-[11px]">{agent.category}</span>
                      {agent.isVerified && (
                        <span className="text-[10px] bg-emerald-50 text-[#2E7D4F] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                          <CheckCircle2 size={11} /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h3 className="font-bold text-lg text-[#063B45] group-hover:text-[#087E8B] transition-colors flex items-center gap-1.5">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-[#526B74] mt-1 line-clamp-2 leading-relaxed">
                      {agent.tagline}
                    </p>
                  </div>

                  {/* Languages & State Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#063B45]/5 text-[#063B45] text-[11px] font-semibold">
                      {agent.state}
                    </span>
                    {agent.languages.map(code => {
                      const l = LANGUAGES[code];
                      return (
                        <span key={code} className="px-2.5 py-0.5 rounded-md bg-[#087E8B]/10 text-[#087E8B] text-[11px] font-semibold">
                          {l ? l.name : code}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Card Footer Info */}
                <div className="pt-4 mt-5 border-t border-[#E1E9EC] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#526B74]">
                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star size={13} fill="currentColor" />
                      <span>{agent.rating}</span>
                      <span className="text-gray-400 font-normal">({(agent.usageCount / 1000).toFixed(1)}k uses)</span>
                    </div>

                    <span className="text-[11px] truncate max-w-[130px] font-medium">
                      {agent.creator}
                    </span>
                  </div>

                  {agent.id === 'mr-booking-agent' ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (onOpenLandingPage) {
                            window.history.pushState({}, '', '/anam-cara');
                            onOpenLandingPage();
                          } else {
                            window.location.href = '/anam-cara';
                          }
                        }}
                        className="flex-1 py-2.5 px-3 bg-[#1877F2] hover:bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
                      >
                        <Calendar size={14} />
                        <span>Book Now (Landing Page)</span>
                      </button>
                      <button
                        onClick={() => {
                          window.history.pushState({}, '', '/anam-cara');
                          if (onOpenLandingPage) {
                            onOpenLandingPage();
                          } else {
                            window.location.href = '/anam-cara';
                          }
                        }}
                        className="py-2.5 px-3 bg-[#063B45]/10 hover:bg-[#063B45]/20 text-[#063B45] rounded-xl text-xs font-bold transition-all"
                        title="Open public landing page"
                      >
                        <Sparkles size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        onSelectAgent(agent);
                        setActiveTab('playground');
                      }}
                      className="w-full btn-primary justify-center py-2.5 text-xs font-bold shadow-md hover:shadow-lg"
                    >
                      <Sparkles size={14} />
                      <span>Try Agent</span>
                      <ArrowUpRight size={14} />
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-[#063B45]/20 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#087E8B]/10 text-[#087E8B] flex items-center justify-center">
            <Search size={24} />
          </div>
          <h3 className="text-lg font-bold text-[#063B45]">No agents matched your criteria</h3>
          <p className="text-xs text-[#526B74] max-w-md mx-auto">
            Try adjusting your search query or clear category filters to explore all available Northeast AI agents.
          </p>
          <button 
            onClick={resetFilters}
            className="btn-outline text-xs mt-2"
          >
            Reset All Filters
          </button>
        </div>
      )}

    </div>
  );
};
