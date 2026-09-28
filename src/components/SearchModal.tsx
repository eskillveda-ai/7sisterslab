import React, { useState, useEffect, useRef } from 'react';
import type { Agent, TabType } from '../types';
import { FEATURED_AGENTS, LANGUAGES, RESEARCH_PAPERS } from '../data/mockData';
import { Badge } from './ui/Badge';
import { Search, Bot, Globe, BookOpen, ArrowRight } from 'lucide-react';

export interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  onSelectAgent,
}) => {
  const [query, setQuery] = useState('');
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Focus input on open & lock scroll
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    const origOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = origOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredAgents = FEATURED_AGENTS.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.state.toLowerCase().includes(q)
  );

  const filteredLangs = Object.values(LANGUAGES).filter(
    (l) =>
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.state.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q)
  );

  const filteredPapers = RESEARCH_PAPERS.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.abstract.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );

  const hasAnyResults =
    filteredAgents.length > 0 || filteredLangs.length > 0 || filteredPapers.length > 0;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Spotlight Search"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-start justify-center p-3 sm:p-4 pt-6 sm:pt-[10vh] animate-fade-in overflow-y-auto"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      <div className="bg-(--bg-surface) text-(--text-primary) rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl border border-(--border-default) animate-zoom-in flex flex-col max-h-[82vh] sm:max-h-[72vh] shrink-0">
        {/* Spotlight Search Header Bar */}
        <div className="p-3.5 sm:p-4 border-b border-(--border-default) flex items-center gap-3 bg-(--bg-surface) shrink-0">
          <div className="w-8 h-8 rounded-lg bg-(--secondary-muted) text-(--secondary) flex items-center justify-center shrink-0">
            <Search size={17} aria-hidden="true" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search agents, languages, papers..."
            className="w-full text-sm font-medium text-(--text-primary) outline-none bg-transparent placeholder:text-(--text-muted)"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              type="button"
              className="text-xs text-(--text-muted) hover:text-(--text-primary) px-2 py-1 rounded bg-(--bg-elevated) shrink-0 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            type="button"
            aria-label="Close search"
            className="px-2 py-1 rounded-md bg-(--bg-elevated) border border-(--border-default) text-[10px] font-mono text-(--text-secondary) hover:text-(--text-primary) shrink-0 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Scrollable Results Stream */}
        <div className="overflow-y-auto p-3 sm:p-4 space-y-5 flex-1 divide-y divide-(--border-subtle)">
          {/* Agents */}
          {filteredAgents.length > 0 && (
            <div className="space-y-2 pt-2 first:pt-0">
              <span className="text-[11px] font-bold text-(--text-secondary) uppercase tracking-wider block px-1">
                AI Agents ({filteredAgents.length})
              </span>
              <div className="space-y-1.5">
                {filteredAgents.slice(0, 4).map((agent) => (
                  <div
                    key={agent.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelectAgent(agent);
                      setActiveTab('playground');
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAgent(agent);
                        setActiveTab('playground');
                        onClose();
                      }
                    }}
                    className="p-2.5 rounded-xl hover:bg-(--secondary-muted) border border-transparent hover:border-(--secondary)/20 cursor-pointer flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-(--border-focus) group"
                  >
                    <div className="inline-flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-(--bg-elevated) text-(--secondary) flex items-center justify-center shrink-0">
                        <Bot size={16} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-(--text-primary) group-hover:text-(--secondary) transition-colors truncate">
                          {agent.name}
                        </div>
                        <div className="text-[11px] text-(--text-secondary) truncate">
                          {agent.tagline}
                        </div>
                      </div>
                    </div>
                    <Badge variant="teal" size="sm" className="shrink-0 whitespace-nowrap">
                      {agent.category}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {filteredLangs.length > 0 && (
            <div className="space-y-2 pt-3">
              <span className="text-[11px] font-bold text-(--text-secondary) uppercase tracking-wider block px-1">
                Language Landscapes ({filteredLangs.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredLangs.map((lang) => (
                  <div
                    key={lang.code}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveTab('languages');
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTab('languages');
                        onClose();
                      }
                    }}
                    className="p-2.5 rounded-xl hover:bg-(--primary-muted) border border-transparent hover:border-(--primary)/20 cursor-pointer flex items-center justify-between text-xs font-bold text-(--text-primary) transition-colors focus-visible:outline-2 focus-visible:outline-(--border-focus)"
                  >
                    <div className="inline-flex items-center gap-2">
                      <Globe size={15} className="text-(--secondary) shrink-0" aria-hidden="true" />
                      <span className="whitespace-nowrap">{lang.name}</span>
                    </div>
                    <span className="text-[11px] text-(--text-muted) font-serif whitespace-nowrap">
                      {lang.nativeName}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Papers */}
          {filteredPapers.length > 0 && (
            <div className="space-y-2 pt-3">
              <span className="text-[11px] font-bold text-(--text-secondary) uppercase tracking-wider block px-1">
                Publications ({filteredPapers.length})
              </span>
              <div className="space-y-1.5">
                {filteredPapers.map((paper) => (
                  <div
                    key={paper.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveTab('research');
                      onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTab('research');
                        onClose();
                      }
                    }}
                    className="p-2.5 rounded-xl hover:bg-(--success-light) border border-transparent hover:border-(--success)/20 cursor-pointer flex items-center justify-between text-xs font-semibold text-(--text-primary) transition-colors focus-visible:outline-2 focus-visible:outline-(--border-focus)"
                  >
                    <div className="inline-flex items-center gap-2 min-w-0 pr-2">
                      <BookOpen size={15} className="text-(--success) shrink-0" aria-hidden="true" />
                      <span className="truncate">{paper.title}</span>
                    </div>
                    <ArrowRight size={13} className="text-(--text-muted) shrink-0" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!hasAnyResults && (
            <div className="text-center py-10 space-y-2">
              <p className="text-sm font-semibold text-(--text-primary)">
                No matching results found
              </p>
              <p className="text-xs text-(--text-secondary)">
                Try searching for specific terms like "Assamese", "Rice", or "Khasi"
              </p>
            </div>
          )}
        </div>

        {/* Spotlight Footer Bar */}
        <div className="px-4 py-2.5 bg-(--bg-elevated) border-t border-(--border-default) flex items-center justify-between text-[11px] text-(--text-secondary) select-none shrink-0">
          <div className="inline-flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--border-default) font-mono text-[10px] text-(--text-primary)">
                Enter
              </kbd>{' '}
              to select
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-(--bg-surface) border border-(--border-default) font-mono text-[10px] text-(--text-primary)">
                esc
              </kbd>{' '}
              to close
            </span>
          </div>
          <span className="font-semibold text-(--text-muted)">7 Sisters Lab Search</span>
        </div>
      </div>
    </div>
  );
};
