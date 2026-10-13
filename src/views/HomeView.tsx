import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { TabType, Agent } from '../types';
import { NortheastMap } from '../components/NortheastMap';
import { FEATURED_AGENTS, LANGUAGES, RESEARCH_PAPERS } from '../data/mockData';
import { useAppContext } from '../hooks/useAppContext';
import { AgentCard } from '../components/shared/AgentCard';
import { PaperCard } from '../components/shared/PaperCard';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  Sparkles,
  PlusCircle,
  ArrowRight,
  Play,
  Globe,
  BookOpen,
  Bot,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  FileText,
  Presentation,
  Music,
  Image,
  FileBadge,
  Layout,
  Compass,
} from 'lucide-react';
import { translate } from '../utils/translations';

const AI_STUDIOS = [
  {
    id: 'grihai',
    title: 'GrihAI Home Design Studio',
    desc: 'Gemini 3.6-Flash powered end-to-end home design: Floor plans, Vastu analysis, 2D/3D visualization & execution.',
    tag: 'Home Architecture',
    icon: <Compass size={18} className="text-amber-500" aria-hidden="true" />,
    bgClass: 'bg-amber-500/10',
    path: '/grihai',
  },
  {
    id: 'chat',
    title: 'Multi-Turn Chat Studio',
    desc: 'Cognitive reasoning and conversational intelligence with live Gemini 3+ and DeepSeek model switching.',
    tag: 'Conversational',
    icon: <MessageSquare size={18} className="text-teal-600 dark:text-teal-400" aria-hidden="true" />,
    bgClass: 'bg-teal-500/10',
  },
  {
    id: 'docs',
    title: 'Chat with Docs',
    desc: 'Deep semantic analysis and query grounding across PDFs, Word, and text documents up to 5MB.',
    tag: 'Document QA',
    icon: <FileText size={18} className="text-blue-600 dark:text-blue-400" aria-hidden="true" />,
    bgClass: 'bg-blue-500/10',
  },
  {
    id: 'slides',
    title: 'Regional Slide Decks',
    desc: 'Generate rich presentation slide decks in Assamese, Bengali, Bodo, and other Northeast regional languages.',
    tag: 'Presentations',
    icon: <Presentation size={18} className="text-purple-600 dark:text-purple-400" aria-hidden="true" />,
    bgClass: 'bg-purple-500/10',
  },
  {
    id: 'resume',
    title: 'Indic Resume Builder',
    desc: 'Generate professional ATS-formatted bilingual CVs tailored for state exams and tech careers.',
    tag: 'Career',
    icon: <FileBadge size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
    bgClass: 'bg-emerald-500/10',
  },
  {
    id: 'poster',
    title: 'Visual Poster Design',
    desc: 'Design community flyers, cultural festival banners, and tourism media with regional typography.',
    tag: 'Graphics',
    icon: <Image size={18} className="text-amber-600 dark:text-amber-400" aria-hidden="true" />,
    bgClass: 'bg-amber-500/10',
  },
  {
    id: 'song',
    title: 'Northeast Song & Lyrics',
    desc: 'Compose poetic lyrics, regional ballad rhymes, and folk melody song structures.',
    tag: 'Folk & Audio',
    icon: <Music size={18} className="text-rose-600 dark:text-rose-400" aria-hidden="true" />,
    bgClass: 'bg-rose-500/10',
  },
  {
    id: 'carousel',
    title: 'Social Carousel Studio',
    desc: 'Generate 5-slide viral educational carousels with Tavily web research and social hooks.',
    tag: 'Social Deck',
    icon: <Layout size={18} className="text-indigo-600 dark:text-indigo-400" aria-hidden="true" />,
    bgClass: 'bg-indigo-500/10',
  },
];

export interface HomeViewProps {
  setActiveTab?: (tab: TabType) => void;
  onSelectAgent?: (agent: Agent) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  setActiveTab: propSetActiveTab,
  onSelectAgent: propOnSelectAgent,
}) => {
  const navigate = useNavigate();
  const { setSelectedAgent, selectedLanguage } = useAppContext();
  const isAssamese = selectedLanguage === 'as';

  const languagesScrollRef = useRef<HTMLDivElement | null>(null);

  const scrollLanguages = (direction: 'left' | 'right') => {
    if (languagesScrollRef.current) {
      const scrollAmount = 240;
      languagesScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleSelectAgent = (agent: Agent) => {
    if (propOnSelectAgent) {
      propOnSelectAgent(agent);
    } else {
      setSelectedAgent(agent);
      navigate('/playground');
    }
  };

  const handleNav = (tab: TabType, path: string) => {
    if (propSetActiveTab) {
      propSetActiveTab(tab);
    } else {
      navigate(path);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-6 lg:pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
          {/* Left Hero Copy (Sized to fully accommodate all 3 buttons in a single row) */}
          <div className="w-full lg:w-[43%] xl:w-[41%] shrink-0 space-y-4 sm:space-y-5">
            {/* Tagline Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-(--secondary-muted) border border-(--secondary)/20 text-(--text-primary) text-[11px] font-bold tracking-wider uppercase shadow-2xs">
              <span className="text-(--text-secondary)">{isAssamese ? 'জনসাধাৰণ' : 'PEOPLE'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-(--accent)" aria-hidden="true" />
              <span className="text-(--text-secondary)">{isAssamese ? 'স্থান' : 'PLACES'}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-(--secondary)" aria-hidden="true" />
              <span className="text-(--text-secondary)">{isAssamese ? 'সম্ভাৱনা' : 'POSSIBILITIES'}</span>
            </div>

            {/* Scaled-down Headline */}
            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-(--text-primary) tracking-tight leading-[1.14]">
              {translate('hero.title.1', selectedLanguage)} <br />
              <span className="bg-linear-to-r from-(--accent) via-(--secondary) to-(--success) bg-clip-text text-transparent">
                {translate('hero.title.2', selectedLanguage)}
              </span>{' '}
              <br />
              <span className="text-xl sm:text-2xl xl:text-3xl font-bold block mt-1 text-(--text-secondary)">
                {translate('hero.title.3', selectedLanguage)}
              </span>
            </h1>

            {/* Scaled-down Subhead */}
            <p className="text-xs sm:text-sm text-(--text-secondary) font-normal leading-relaxed max-w-md">
              {translate('hero.desc', selectedLanguage)}
            </p>

            {/* Action Buttons (Fully accommodated in a single row, NO scrollbar) */}
            <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 pt-1">
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleNav('explore', '/explore')}
                className="shadow-xs whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 text-xs font-bold"
              >
                <Sparkles size={14} aria-hidden="true" className="shrink-0" />
                <span className="whitespace-nowrap">Explore AI Agents</span>
                <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleNav('builder', '/builder')}
                className="shadow-xs whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 text-xs font-bold"
              >
                <PlusCircle size={14} aria-hidden="true" className="shrink-0" />
                <span className="whitespace-nowrap">Build an Agent</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleNav('research', '/research')}
                className="shadow-xs whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 text-xs font-bold"
              >
                <div className="w-4 h-4 rounded-full bg-(--primary) text-white flex items-center justify-center shrink-0">
                  <Play size={8} fill="currentColor" aria-hidden="true" />
                </div>
                <span className="whitespace-nowrap">Watch R&D Video</span>
              </Button>
            </div>

            {/* Compact Micro Stats Row */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3 pt-4 border-t border-(--border-default)">
              <div>
                <span className="text-lg sm:text-xl font-extrabold text-(--text-primary) block">7</span>
                <span className="text-[10px] text-(--text-secondary) font-bold uppercase tracking-wider block">
                  States
                </span>
              </div>
              <div>
                <span className="text-lg sm:text-xl font-extrabold text-(--secondary) block">20+</span>
                <span className="text-[10px] text-(--text-secondary) font-bold uppercase tracking-wider block">
                  Languages
                </span>
              </div>
              <div>
                <span className="text-lg sm:text-xl font-extrabold text-(--success) block">100+</span>
                <span className="text-[10px] text-(--text-secondary) font-bold uppercase tracking-wider block">
                  Agents
                </span>
              </div>
              <div>
                <span className="text-lg sm:text-xl font-extrabold text-(--accent) block">Infinite</span>
                <span className="text-[10px] text-(--text-secondary) font-bold uppercase tracking-wider block">
                  Possibilities
                </span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual: Interactive Northeast Map (~65% width on desktop) */}
          <div className="w-full lg:flex-1 min-w-0 relative max-w-full">
            <NortheastMap onExploreStateAgents={() => handleNav('explore', '/explore')} />
          </div>
        </div>
      </section>

      {/* 2. FEATURED AI AGENTS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <Bot size={20} className="text-(--secondary)" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-(--text-primary)">Featured AI Agents</h2>
            </div>
            <p className="text-xs text-(--text-secondary) mt-1">
              Ready-to-use agents grounded in domain expertise and Northeast languages
            </p>
          </div>

          <button
            onClick={() => handleNav('explore', '/explore')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--secondary) hover:text-(--primary) transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View All Marketplace Agents</span>
            <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_AGENTS.slice(0, 4).map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              variant="compact"
              onTryAgent={handleSelectAgent}
            />
          ))}
        </div>
      </section>

      {/* 3. 7SISTERSLABS AI STUDIO SHOWCASE SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-(--bg-surface) p-6 sm:p-8 lg:p-10 rounded-3xl border border-(--border-default) shadow-sm space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Sparkles size={13} className="shrink-0 animate-pulse" />
                <span>Multi-Modal Sovereign Intelligence</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-(--text-primary) tracking-tight">
                7SistersLabs AI Studio
              </h2>
              <p className="text-xs sm:text-sm text-(--text-secondary) mt-1 max-w-2xl leading-relaxed">
                Autonomous task execution engines powered by Gemini 3.8 Flash & DeepSeek reasoner with native Sarvam Indic translation across all 8 Northeast regional languages.
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={() => handleNav('chat', '/chat')}
              className="self-start sm:self-auto shrink-0 shadow-xs inline-flex items-center gap-2 font-bold text-xs"
            >
              <Sparkles size={15} className="shrink-0 text-(--accent)" />
              <span>Launch Full AI Studio</span>
              <ArrowRight size={15} className="shrink-0" />
            </Button>
          </div>

          {/* Studios Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {AI_STUDIOS.map((studio) => (
              <div
                key={studio.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (studio.path) {
                    navigate(studio.path);
                  } else {
                    handleNav('chat', '/chat');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (studio.path) {
                      navigate(studio.path);
                    } else {
                      handleNav('chat', '/chat');
                    }
                  }
                }}
                className="group p-5 rounded-2xl bg-(--bg-elevated) hover:bg-(--bg-canvas) border border-(--border-subtle) hover:border-(--secondary)/40 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${studio.bgClass}`}>
                      {studio.icon}
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-(--bg-surface) text-(--text-secondary) border border-(--border-default)">
                      {studio.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-(--text-primary) group-hover:text-(--secondary) transition-colors">
                      {studio.title}
                    </h3>
                    <p className="text-xs text-(--text-secondary) mt-1 line-clamp-2 leading-relaxed">
                      {studio.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-(--border-subtle) flex items-center justify-between text-xs font-semibold text-(--secondary) group-hover:text-(--primary) transition-colors">
                  <span>Open Studio</span>
                  <ArrowRight size={13} className="shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LANGUAGE R&D LAYER HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-linear-to-r from-(--primary) via-(--primary-hover) to-(--primary-active) text-white py-12 lg:py-14 px-6 sm:px-8 lg:px-10 rounded-3xl shadow-2xl relative overflow-hidden border border-(--border-subtle)">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <Badge variant="orange" className="text-white bg-(--accent)/20 border border-(--accent)/30 whitespace-nowrap shrink-0">
                <Globe size={13} className="shrink-0" aria-hidden="true" />
                <span>Sovereign Language R&D</span>
              </Badge>

              <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tight">
                Language is Infrastructure. <br />
                <span className="text-(--accent)">7 Connected Ecosystems.</span>
              </h2>

              <p
                style={{ color: 'rgba(255, 255, 255, 0.92)' }}
                className="text-sm text-white/95! leading-relaxed"
              >
                We research, benchmark, and deploy custom tokenizers, automatic speech recognition
                (ASR), and instruction-tuned models for Assamese, Bodo, Meitei, Khasi, Garo, Mizo,
                Nagamese & Tripuri.
              </p>

              <div className="pt-2">
                <Button
                  variant="white"
                  size="md"
                  onClick={() => handleNav('languages', '/languages')}
                  className="whitespace-nowrap inline-flex items-center gap-2 font-bold"
                >
                  <span>Explore Language R&D Lab</span>
                  <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0 w-full">
              <div className="flex items-center justify-between mb-2.5 px-0.5">
                <span className="text-xs text-white/80 font-medium inline-flex items-center gap-1.5">
                  <Globe size={13} className="text-(--accent) shrink-0" aria-hidden="true" />
                  <span>Scrollable Language Models ({Object.keys(LANGUAGES).length})</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollLanguages('left')}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    title="Scroll languages left"
                    aria-label="Scroll languages left"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollLanguages('right')}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    title="Scroll languages right"
                    aria-label="Scroll languages right"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={languagesScrollRef}
                className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth py-1.5 touch-pan-x w-full"
              >
                {Object.values(LANGUAGES).map((lang) => (
                  <div
                    key={lang.code}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleNav('languages', '/languages')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleNav('languages', '/languages');
                      }
                    }}
                    className="w-48.75 sm:w-53.75 shrink-0 bg-white/10 dark:bg-white/5 backdrop-blur-md p-4 rounded-xl border border-white/15 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 cursor-pointer transition-all hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-white select-none text-left"
                  >
                    <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">
                      {lang.state}
                    </span>
                    <h4 className="text-base font-bold text-white mt-0.5 truncate">{lang.name}</h4>
                    <p className="text-xs text-amber-300 font-serif mt-1 truncate">{lang.nativeName}</p>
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
          </div>
        </div>
      </section>

      {/* 4. SCIENTIFIC RESEARCH PROOF */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen size={20} className="text-(--secondary)" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-(--text-primary)">Scientific Research Proof</h2>
            </div>
            <p className="text-xs text-(--text-secondary) mt-1">
              Peer-reviewed publications, open datasets, and reproducible benchmarks
            </p>
          </div>

          <button
            onClick={() => handleNav('research', '/research')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--secondary) hover:text-(--primary) transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View All Papers & Benchmarks</span>
            <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESEARCH_PAPERS.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>
      </section>

      {/* 5. BUILD CTA BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-linear-to-r from-(--primary) via-(--primary-hover) to-(--primary-active) text-white p-8 lg:p-12 rounded-3xl shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8 relative overflow-hidden border border-(--border-subtle)">
          <div className="space-y-3 max-w-xl z-10">
            <span className="text-xs uppercase font-bold text-(--accent) tracking-wider">
              No-Code Agent Builder
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug drop-shadow-sm">
              Build an Agent for your Community, Institution, or Workflow.
            </h2>
            <p
              style={{ color: 'rgba(255, 255, 255, 0.92)' }}
              className="text-xs sm:text-sm text-white/95! leading-relaxed"
            >
              Upload local PDFs, websites, or curated datasets. Configure boundaries, test prompts
              across 8 languages, evaluate accuracy, and deploy instantly.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 z-10 w-full lg:w-auto">
            <Button
              variant="white"
              size="lg"
              onClick={() => handleNav('builder', '/builder')}
              className="w-full sm:w-auto justify-center whitespace-nowrap inline-flex items-center gap-2 font-bold"
            >
              <PlusCircle size={16} aria-hidden="true" className="shrink-0" />
              <span>Start Building Free</span>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
