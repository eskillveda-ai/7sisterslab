import React from 'react';
import type { TabType, Agent } from '../types';
import { NortheastMap } from '../components/NortheastMap';
import { FEATURED_AGENTS, LANGUAGES, RESEARCH_PAPERS } from '../data/mockData';
import { Sparkles, PlusCircle, ArrowRight, Play, CheckCircle2, Globe, BookOpen, Bot } from 'lucide-react';

interface HomeViewProps {
  setActiveTab: (tab: TabType) => void;
  onSelectAgent: (agent: Agent) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  setActiveTab,
  onSelectAgent
}) => {
  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. HERO SECTION matching reference mockup */}
      <section className="relative pt-6 lg:pt-12 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Tagline Pill: PEOPLE • PLACES • POSSIBILITIES */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#087E8B]/10 border border-[#087E8B]/20 text-[#063B45] text-xs font-extrabold tracking-widest uppercase shadow-sm">
              <span className="text-[#526B74]">PEOPLE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F28C28]" />
              <span className="text-[#526B74]">PLACES</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#087E8B]" />
              <span className="text-[#526B74]">POSSIBILITIES</span>
            </div>

            {/* Headline matching mockup: AI Agents for Northeast India. Built by the Northeast. For the World. */}
            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold text-[#063B45] tracking-tight leading-[1.12]">
              AI Agents for <br />
              <span className="bg-gradient-to-r from-[#F28C28] via-[#087E8B] to-[#2E7D4F] bg-clip-text text-transparent">
                Northeast India.
              </span> <br />
              <span className="text-[#063B45] text-3xl sm:text-4xl xl:text-5xl font-bold block mt-1">
                Built by the Northeast. For the World.
              </span>
            </h1>

            {/* Subhead matching mockup */}
            <p className="text-base sm:text-lg text-[#526B74] font-normal leading-relaxed max-w-xl">
              7 Sisters Lab builds AI agents in Northeast Indian languages, promotes research, and empowers communities through inclusive, responsible AI.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button 
                onClick={() => setActiveTab('explore')}
                className="btn-primary text-sm px-7 py-3.5 shadow-lg"
              >
                <Sparkles size={16} />
                <span>Explore Agents</span>
                <ArrowRight size={16} />
              </button>

              <button 
                onClick={() => setActiveTab('builder')}
                className="btn-secondary text-sm px-6 py-3.5 shadow-md"
              >
                <PlusCircle size={16} />
                <span>Build an Agent</span>
              </button>

              <button 
                onClick={() => setActiveTab('research')}
                className="btn-outline text-xs px-4 py-3"
              >
                <div className="w-5 h-5 rounded-full bg-[#063B45] text-white flex items-center justify-center">
                  <Play size={10} fill="currentColor" />
                </div>
                <span>Watch R&D Video</span>
              </button>
            </div>

            {/* Micro Stats Row: 7 States, 20+ Languages, 100+ AI Agents, Infinite Possibilities */}
            <div className="grid grid-cols-4 gap-4 pt-6 border-t border-[#E1E9EC]">
              <div>
                <span className="text-2xl font-extrabold text-[#063B45] block">7</span>
                <span className="text-[11px] text-[#526B74] font-bold uppercase">States</span>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-[#087E8B] block">20+</span>
                <span className="text-[11px] text-[#526B74] font-bold uppercase">Languages</span>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-[#2E7D4F] block">100+</span>
                <span className="text-[11px] text-[#526B74] font-bold uppercase">AI Agents</span>
              </div>
              <div>
                <span className="text-2xl font-extrabold text-[#F28C28] block">Infinite</span>
                <span className="text-[11px] text-[#526B74] font-bold uppercase">Possibilities</span>
              </div>
            </div>

          </div>

          {/* Right Hero Visual: Interactive Northeast Map + Badge Overlays */}
          <div className="lg:col-span-6 relative">
            <NortheastMap 
              onExploreStateAgents={() => setActiveTab('explore')}
            />

            {/* Overlays matching reference mockup */}
            <div className="absolute -bottom-4 left-4 bg-white/90 backdrop-blur-md p-3 px-4 rounded-2xl border border-[#063B45]/15 shadow-xl flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#2E7D4F] flex items-center justify-center font-bold text-xs">
                7S
              </div>
              <div>
                <span className="text-xs font-extrabold text-[#063B45] block">Seven States One Intelligent Future</span>
                <span className="text-[10px] text-[#526B74]">Local Languages · Global Opportunities</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. FEATURED AI AGENTS STRIP */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2">
              <Bot size={20} className="text-[#087E8B]" />
              <h2 className="text-2xl font-bold text-[#063B45]">Featured AI Agents</h2>
            </div>
            <p className="text-xs text-[#526B74] mt-1">Ready-to-use agents grounded in domain expertise and Northeast languages</p>
          </div>

          <button 
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-1.5 text-xs font-bold text-[#087E8B] hover:text-[#063B45] transition-colors"
          >
            <span>View All Marketplace Agents</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_AGENTS.slice(0, 4).map((agent) => {
            const primaryLangCode = agent.languages[0];
            const langInfo = LANGUAGES[primaryLangCode];
            
            return (
              <div 
                key={agent.id}
                className="glass-card p-5 flex flex-col justify-between hover:border-[#087E8B]/40 group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="badge-teal">{agent.category}</span>
                    {agent.isVerified && (
                      <span className="text-[10px] bg-emerald-50 text-[#2E7D4F] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                        <CheckCircle2 size={11} /> Verified
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-[#063B45] group-hover:text-[#087E8B] transition-colors">
                      {agent.name}
                    </h3>
                    <p className="text-xs text-[#526B74] line-clamp-2 mt-1 leading-relaxed">
                      {agent.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E1E9EC] space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#526B74]">
                    <span className="font-medium">{agent.state}</span>
                    <span className="bg-[#063B45]/5 text-[#063B45] px-2 py-0.5 rounded text-[11px] font-semibold">
                      {langInfo ? langInfo.name : 'Multilingual'}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      onSelectAgent(agent);
                      setActiveTab('playground');
                    }}
                    className="w-full btn-outline justify-center py-2 text-xs font-bold hover:bg-[#063B45] hover:text-white hover:border-[#063B45]"
                  >
                    <Sparkles size={13} />
                    <span>Try Agent Now</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. LANGUAGE R&D LAYER HIGHLIGHTS */}
      <section className="bg-gradient-to-r from-[#063B45] to-[#04262E] text-white py-14 px-4 lg:px-8 rounded-3xl max-w-7xl mx-auto shadow-2xl relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-5 space-y-5">
            <span className="badge-orange text-white bg-[#F28C28]/20 border border-[#F28C28]/30">
              <Globe size={13} className="inline mr-1" /> Sovereign Language R&D
            </span>

            <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
              Language is Infrastructure. <br />
              <span className="text-[#F28C28]">7 Connected Ecosystems.</span>
            </h2>

            <p className="text-sm text-gray-200 leading-relaxed">
              We research, benchmark, and deploy custom tokenizers, automatic speech recognition (ASR), and instruction-tuned models for Assamese, Bodo, Meitei, Khasi, Garo, Mizo, Nagamese & Tripuri.
            </p>

            <div className="pt-2">
              <button 
                onClick={() => setActiveTab('languages')}
                className="btn-primary text-xs px-5 py-3"
              >
                <span>Explore Language R&D Lab</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.values(LANGUAGES).map((lang) => (
              <div 
                key={lang.code}
                onClick={() => setActiveTab('languages')}
                className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15 hover:bg-white/20 cursor-pointer transition-all hover:scale-105"
              >
                <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">
                  {lang.state}
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">{lang.name}</h4>
                <p className="text-xs text-amber-300 font-serif mt-1">{lang.nativeName}</p>
                <div className="mt-3 flex items-center justify-between text-[10px] text-gray-300">
                  <span>BLEU: {lang.benchmarks.translation}</span>
                  <span className="bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-semibold">
                    {lang.modelSupport}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. EDITORIAL RESEARCH PROOF */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-[#087E8B]" />
              <h2 className="text-2xl font-bold text-[#063B45]">Scientific Research Proof</h2>
            </div>
            <p className="text-xs text-[#526B74] mt-1">Peer-reviewed publications, open datasets, and reproducible benchmarks</p>
          </div>

          <button 
            onClick={() => setActiveTab('research')}
            className="flex items-center gap-1.5 text-xs font-bold text-[#087E8B] hover:text-[#063B45] transition-colors"
          >
            <span>View All Papers & Benchmarks</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESEARCH_PAPERS.map((paper) => (
            <div 
              key={paper.id}
              className="glass-card p-6 flex flex-col justify-between hover:border-[#087E8B]/40"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="badge-teal">{paper.category}</span>
                  <span className="text-[#526B74] font-mono text-[11px]">{paper.date}</span>
                </div>

                <h3 className="font-bold text-base text-[#063B45] hover:text-[#087E8B] transition-colors">
                  {paper.title}
                </h3>

                <p className="text-xs text-[#526B74] line-clamp-3 leading-relaxed">
                  {paper.abstract}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E1E9EC] flex items-center justify-between text-xs text-[#526B74]">
                <span className="text-[11px] truncate max-w-[180px]">By {paper.authors[0]} et al.</span>
                <span className="font-semibold text-[#063B45]">{paper.citations} Citations</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. BUILD CTA DARK TEAL BAND */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-[#063B45] text-white p-8 lg:p-12 rounded-3xl shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden">
          
          <div className="space-y-3 max-w-xl z-10">
            <span className="text-xs uppercase font-bold text-[#F28C28] tracking-wider">No-Code Agent Builder</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Build an Agent for your Community, Institution, or Workflow.
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              Upload local PDFs, websites, or curated datasets. Configure boundaries, test prompts across 8 languages, evaluate accuracy, and deploy instantly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 z-10 w-full lg:w-auto">
            <div className="bg-white/10 p-3 rounded-2xl border border-white/15 text-center text-xs space-y-1 hidden xl:block">
              <div className="font-bold text-amber-300">1. Knowledge</div>
              <div className="text-[10px] text-gray-300">Upload Docs / URLs</div>
            </div>
            <div className="text-gray-400 hidden xl:block">→</div>
            <div className="bg-white/10 p-3 rounded-2xl border border-white/15 text-center text-xs space-y-1 hidden xl:block">
              <div className="font-bold text-emerald-300">2. Tools</div>
              <div className="text-[10px] text-gray-300">Enable Search / Speech</div>
            </div>
            <div className="text-gray-400 hidden xl:block">→</div>
            <div className="bg-white/10 p-3 rounded-2xl border border-white/15 text-center text-xs space-y-1 hidden xl:block">
              <div className="font-bold text-sky-300">3. Publish</div>
              <div className="text-[10px] text-gray-300">Share / API Key</div>
            </div>

            <button 
              onClick={() => setActiveTab('builder')}
              className="btn-primary text-xs px-6 py-3.5 whitespace-nowrap w-full sm:w-auto justify-center"
            >
              <PlusCircle size={16} />
              <span>Start Building Free</span>
            </button>
          </div>

        </div>
      </section>

    </div>
  );
};
