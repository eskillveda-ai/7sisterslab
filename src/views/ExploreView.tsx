import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TabType, Agent } from '../types';
import { FEATURED_AGENTS, LANGUAGES } from '../data/mockData';
import { useAppContext } from '../hooks/useAppContext';
import { AgentCard } from '../components/shared/AgentCard';
import { PageBanner } from '../components/layout/PageBanner';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { cn } from '../lib/cn';

export interface ExploreViewProps {
  setActiveTab?: (tab: TabType) => void;
  onSelectAgent?: (agent: Agent) => void;
  selectedLanguage?: string;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  onSelectAgent: propOnSelectAgent,
}) => {
  const navigate = useNavigate();
  const { setSelectedAgent } = useAppContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLangFilter, setSelectedLangFilter] = useState<string>('All');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('All');
  const [onlyVerified, setOnlyVerified] = useState<boolean>(false);
  const [onlyOpenSource, setOnlyOpenSource] = useState<boolean>(false);

  const categories = ['All', 'Education', 'Agriculture', 'Healthcare', 'Tourism', 'Governance', 'Research'];
  const states = ['All', 'Assam', 'Meghalaya', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Assam (BTR)'];

  const filteredAgents = useMemo(() => {
    return FEATURED_AGENTS.filter((agent) => {
      // Search query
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

  const handleSelectAgent = (agent: Agent) => {
    if (propOnSelectAgent) {
      propOnSelectAgent(agent);
    } else {
      setSelectedAgent(agent);
      navigate('/playground');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <PageBanner
        badge="7S Agent Marketplace"
        title="AI Agents Built for Northeast Languages"
        description="Discover verified ready-to-use AI agents for education, farming, legal queries, language translation, and healthcare grounded in local sovereign domain knowledge."
      />

      {/* Search & Filter Bar */}
      <div className="space-y-4">
        {/* Main Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-(--text-secondary)">
            <Search size={20} aria-hidden="true" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What do you want help with? (e.g. Assamese legal tutor, Meitei rice advisory, Mizo travel guide...)"
            aria-label="Search agents by keyword or topic"
            className="w-full pl-12 pr-12 py-4 rounded-2xl bg-(--bg-surface) border border-(--border-default) focus:border-(--border-focus) focus:ring-4 focus:ring-(--border-focus)/10 outline-none text-sm font-medium shadow-sm transition-all text-(--text-primary) placeholder:text-(--text-muted)"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-(--text-secondary) hover:text-(--text-primary)"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-(--bg-surface) p-4 rounded-2xl border border-(--border-default) shadow-sm">
          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            <span className="text-xs font-bold text-(--text-secondary) mr-1.5 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <Filter size={13} aria-hidden="true" className="shrink-0" />
              <span>Domain:</span>
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer select-none whitespace-nowrap shrink-0',
                  selectedCategory === cat
                    ? 'bg-(--primary) text-white shadow-sm'
                    : 'bg-(--bg-elevated) text-(--text-secondary) hover:text-(--text-primary)'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Select Dropdowns & Toggles */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Selector Dropdown */}
            <Dropdown
              value={selectedLangFilter}
              onChange={(val) => setSelectedLangFilter(val)}
              options={[
                { value: 'All', label: 'All Languages' },
                ...Object.values(LANGUAGES).map((lang) => ({
                  value: lang.code,
                  label: lang.name,
                  sublabel: lang.state,
                  badge: lang.nativeName,
                })),
              ]}
              headerTitle="Filter by Language"
              ariaLabel="Filter by language"
              menuClassName="w-64"
            />

            {/* State Selector Dropdown */}
            <Dropdown
              value={selectedStateFilter}
              onChange={(val) => setSelectedStateFilter(val)}
              options={[
                { value: 'All', label: 'All 7 States' },
                ...states
                  .filter((s) => s !== 'All')
                  .map((st) => ({
                    value: st,
                    label: st,
                  })),
              ]}
              headerTitle="Filter by State"
              ariaLabel="Filter by state"
              menuClassName="w-56"
            />

            {/* Checkbox toggles */}
            <label className="inline-flex items-center gap-1.5 text-xs text-(--text-primary) font-semibold cursor-pointer select-none whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={onlyVerified}
                onChange={(e) => setOnlyVerified(e.target.checked)}
                className="accent-(--secondary) rounded"
              />
              <span>Verified Only</span>
            </label>

            <label className="inline-flex items-center gap-1.5 text-xs text-(--text-primary) font-semibold cursor-pointer select-none whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={onlyOpenSource}
                onChange={(e) => setOnlyOpenSource(e.target.checked)}
                className="accent-(--secondary) rounded"
              />
              <span>Open Source</span>
            </label>

            <button
              onClick={resetFilters}
              type="button"
              className="p-1.5 text-xs text-(--text-secondary) hover:text-(--text-primary) inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              title="Reset all filters"
            >
              <RotateCcw size={13} aria-hidden="true" className="shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-(--text-secondary) font-medium border-b border-(--border-default) pb-2">
        <span>
          Showing <strong className="text-(--text-primary) font-bold">{filteredAgents.length}</strong> AI agents
        </span>
        <span>Sorted by Relevance & Verification</span>
      </div>

      {/* Agent Cards Grid */}
      {filteredAgents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              variant="full"
              onTryAgent={handleSelectAgent}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 bg-(--bg-surface) rounded-3xl border border-dashed border-(--border-strong) space-y-3 p-6">
          <div className="w-12 h-12 mx-auto rounded-full bg-(--secondary-muted) text-(--secondary) flex items-center justify-center">
            <Search size={24} aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-(--text-primary)">No agents matched your criteria</h3>
          <p className="text-xs text-(--text-secondary) max-w-md mx-auto">
            Try adjusting your search query or clear domain and state filters to explore all available Northeast AI agents.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters} className="mt-2">
            Reset All Filters
          </Button>
        </div>
      )}
    </div>
  );
};
