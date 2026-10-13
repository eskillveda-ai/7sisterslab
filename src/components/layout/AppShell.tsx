import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import { LANGUAGES } from '../../data/mockData';
import { Logo } from '../Logo';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { Dropdown } from '../ui/Dropdown';
import { SearchModal } from '../SearchModal';
import { AuthModal } from '../AuthModal';
import { SubscriptionModal } from '../SubscriptionModal';
import { authService } from '../../services/authService';
import type { UserProfile } from '../../types';
import type { LLMModelSpec } from '../../services/llmService';
import {
  Sparkles,
  Search,
  Globe,
  PlusCircle,
  Menu,
  X,
  Bot,
  Code,
  BookOpen,
  Layers,
  ChevronDown,
  LogOut,
  Rocket,
  Compass,
  Video,
  Share2,
} from 'lucide-react';
import { translate } from '../../utils/translations';
import { cn } from '../../lib/cn';

interface NavItem {
  path: string;
  labelKey: string;
  defaultLabel: string;
  icon: React.ReactNode;
  isNew?: boolean;
}

const primaryNavItems: NavItem[] = [
  {
    path: "/",
    labelKey: "nav.home",
    defaultLabel: "Home",
    icon: <Layers size={14} className="shrink-0" aria-hidden="true" />,
  },
  {
    path: "/chat",
    labelKey: "nav.chat",
    defaultLabel: "AI Studio",
    icon: <Sparkles size={14} className="shrink-0 text-amber-500 animate-pulse" aria-hidden="true" />,
    isNew: true,
  },
  {
    path: "/explore",
    labelKey: "nav.explore",
    defaultLabel: "Explore AI Agents",
    icon: <Bot size={14} className="shrink-0" aria-hidden="true" />,
  },
];

const studioSubItems = [
  {
    path: '/web-app-agent',
    label: 'Web Builder AI Agent',
    desc: 'Gemini 3.8-Flash, Neon DB, GitHub MCP & Vercel Preview Deployments',
    icon: <Rocket size={16} className="text-(--secondary)" />,
    isNew: true,
  },
  {
    path: '/grihai',
    label: 'GrihAI Home Design Agent',
    desc: 'Gemini 3.6-Flash: Complete AI Home Design Journey — Floor plans, Vastu, 2D/3D visualization & execution',
    icon: <Compass size={16} className="text-amber-500" />,
    isNew: true,
  },
  {
    path: '/youtube-studio',
    label: 'AI YouTube Studio Agent',
    desc: 'Gemini 3.8-Flash & Sarvam Indic: Video deconstruction, LivePortrait avatar compositing & YouTube v3',
    icon: <Video size={16} className="text-red-500" />,
    isNew: true,
  },
  {
    path: '/social-agent',
    label: 'Social AI Agent Studio',
    desc: 'Gemini 2.5 Flash: Multi-agent Reels & Shorts studio, 9:16 editor & multi-platform publishing',
    icon: <Share2 size={16} className="text-purple-500" />,
    isNew: true,
  },
  {
    path: '/builder',
    label: 'AI Agent Builder',
    desc: 'Custom regional Indic voice & multi-lingual conversational agent studio',
    icon: <PlusCircle size={16} className="text-(--success)" />,
  },
];


const researchSubItems = [
  {
    path: '/research',
    label: 'Research',
    desc: 'Benchmarks & Preprints',
    icon: <BookOpen size={14} className="text-(--secondary) shrink-0" aria-hidden="true" />
  },
  {
    path: '/languages',
    label: 'Languages',
    desc: '7S Language Lab',
    icon: <Globe size={14} className="text-(--success) shrink-0" aria-hidden="true" />
  },
  {
    path: '/developers',
    label: 'Developers',
    desc: 'API & MCP SDK',
    icon: <Code size={14} className="text-purple-500 shrink-0" aria-hidden="true" />
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    selectedLanguage,
    setSelectedLanguage,
    setSelectedAgent,
    isSearchOpen,
    setIsSearchOpen,
  } = useAppContext();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isStudioMenuOpen, setIsStudioMenuOpen] = useState(false);
  const [isResearchMenuOpen, setIsResearchMenuOpen] = useState(false);
  const [isMobileStudioExpanded, setIsMobileStudioExpanded] = useState(false);
  const [isMobileResearchExpanded, setIsMobileResearchExpanded] = useState(false);
  const studioMenuTimerRef = useRef<number | null>(null);
  const researchMenuTimerRef = useRef<number | null>(null);

  // User Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => authService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  // Subscription Modal State
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [targetSubModel, setTargetSubModel] = useState<LLMModelSpec | null>(null);

  const handleOpenSubscription = (model?: LLMModelSpec) => {
    setTargetSubModel(model || null);
    setIsSubscriptionModalOpen(true);
  };

  const navigate = useNavigate();
  const location = useLocation();

  const currentLang = LANGUAGES[selectedLanguage] || LANGUAGES.en || LANGUAGES.as;
  const isStudioActive = [
    '/grihai',
    '/interior-designer',
    '/web-app-agent',
    '/web-builder',
    '/spatial-craft',
    '/vastucraft',
    '/youtube-studio',
    '/youtube-agent',
    '/builder'
  ].some((p) => location.pathname.startsWith(p));
  const isResearchActive = ['/research', '/languages', '/developers'].some((p) => location.pathname.startsWith(p));
  const isChatPage = location.pathname.startsWith('/chat');

  // Subscribe to auth state updates
  useEffect(() => {
    const unsub = authService.subscribe((user) => setCurrentUser(user));
    return unsub;
  }, []);

  // Close menus on route change
  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
    setIsStudioMenuOpen(false);
    setIsResearchMenuOpen(false);
  };

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  const handleMouseEnterStudio = () => {
    if (studioMenuTimerRef.current) window.clearTimeout(studioMenuTimerRef.current);
    setIsStudioMenuOpen(true);
  };

  const handleMouseLeaveStudio = () => {
    studioMenuTimerRef.current = window.setTimeout(() => {
      setIsStudioMenuOpen(false);
    }, 150);
  };

  const handleMouseEnterResearch = () => {
    if (researchMenuTimerRef.current) window.clearTimeout(researchMenuTimerRef.current);
    setIsResearchMenuOpen(true);
  };

  const handleMouseLeaveResearch = () => {
    researchMenuTimerRef.current = window.setTimeout(() => {
      setIsResearchMenuOpen(false);
    }, 150);
  };

  return (
    <div
      className={cn(
        "w-full max-w-full flex flex-col bg-(--bg-canvas) text-(--text-primary) font-sans antialiased selection:bg-(--secondary-muted) selection:text-(--primary)",
        isChatPage ? "h-dvh overflow-hidden" : "min-h-dvh overflow-x-hidden"
      )}
    >
      {/* Skip to Content Link */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Sticky Header Bar */}
      <header className="sticky top-0 z-40 shrink-0 bg-(--bg-canvas) border-b border-(--border-default) px-4 sm:px-6 lg:px-8 py-2.5 transition-colors shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Logo (7sisterslabs brand) */}
          <Link
            to="/"
            className="focus-visible:outline-2 focus-visible:outline-(--border-focus) rounded-xl shrink-0 inline-flex items-center"
            aria-label="7sisterslabs Homepage"
            onClick={handleNavClick}
          >
            <Logo variant="header" size="md" showTagline={false} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 bg-(--bg-surface) p-1 rounded-full border border-(--border-default) shrink-0 shadow-2xs"
          >
            {primaryNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all select-none',
                    isActive
                      ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40 [&>svg]:text-white'
                      : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface)'
                  )
                }
              >
                {item.icon}
                <span className="whitespace-nowrap">{translate(item.labelKey, selectedLanguage) || item.defaultLabel}</span>
                {item.isNew && (
                  <span className="text-[9px] bg-(--accent) text-black px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider">
                    New
                  </span>
                )}
              </NavLink>
            ))}

            {/* Build Studio Suite Dropdown / Hover Menu */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnterStudio}
              onMouseLeave={handleMouseLeaveStudio}
            >
              <button
                type="button"
                onClick={() => setIsStudioMenuOpen(!isStudioMenuOpen)}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all select-none cursor-pointer',
                  isStudioActive
                    ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40 [&>svg]:text-white'
                    : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface)'
                )}
                aria-expanded={isStudioMenuOpen}
                aria-haspopup="true"
              >
                <Rocket size={14} className="shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{translate('nav.builder', selectedLanguage) || 'Build Studio'}</span>
                <span className="text-[9px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider">
                  New
                </span>
                <ChevronDown
                  size={12}
                  className={cn('shrink-0 transition-transform duration-200', isStudioMenuOpen ? 'rotate-180' : '')}
                  aria-hidden="true"
                />
              </button>

              {/* Hover Dropdown Menu Card */}
              {isStudioMenuOpen && (
                <div
                  className="absolute left-0 mt-1 w-80 sm:w-96 bg-white dark:bg-(--bg-surface) rounded-2xl shadow-2xl border border-(--border-default) p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  role="menu"
                >
                  <div className="px-3 py-2 flex items-center justify-between border-b border-(--border-subtle)">
                    <span className="text-[10px] font-bold text-(--text-muted) uppercase tracking-wider">
                      BUILD STUDIO SUITE
                    </span>
                    <span className="text-[10px] font-mono font-bold text-(--secondary) tracking-wider uppercase">
                      AGENTIC + AI
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    {studioSubItems.map((item) => {
                      const isItemActive = location.pathname.startsWith(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsStudioMenuOpen(false)}
                          className={cn(
                            'w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-all cursor-pointer group',
                            isItemActive
                              ? 'bg-(--secondary-muted) text-(--text-primary) font-bold border border-(--secondary)/30'
                              : 'hover:bg-(--bg-elevated) text-(--text-secondary) hover:text-(--text-primary)'
                          )}
                          role="menuitem"
                        >
                          <div className="p-2 rounded-xl bg-(--bg-elevated) group-hover:bg-white dark:group-hover:bg-(--bg-surface) border border-(--border-subtle) shrink-0 mt-0.5 shadow-2xs">
                            {item.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-(--text-primary) group-hover:text-(--secondary) transition-colors truncate">
                                {item.label}
                              </span>
                              {item.isNew && (
                                <span className="text-[9px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider">
                                  NEW
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-(--text-muted) leading-relaxed mt-0.5">
                              {item.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Research Dropdown / Hover Hammenu */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnterResearch}
              onMouseLeave={handleMouseLeaveResearch}
            >
              <button
                type="button"
                onClick={() => setIsResearchMenuOpen(!isResearchMenuOpen)}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-all select-none cursor-pointer',
                  isResearchActive
                    ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40 [&>svg]:text-white'
                    : 'text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface)'
                )}
                aria-expanded={isResearchMenuOpen}
                aria-haspopup="true"
              >
                <BookOpen size={14} className="shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{translate('nav.research', selectedLanguage) || 'Research'}</span>
                <ChevronDown
                  size={12}
                  className={cn('shrink-0 transition-transform duration-200', isResearchMenuOpen ? 'rotate-180' : '')}
                  aria-hidden="true"
                />
              </button>

              {/* Hover Dropdown Menu */}
              {isResearchMenuOpen && (
                <div
                  className="absolute left-0 mt-1 w-64 bg-white dark:bg-(--bg-surface) rounded-2xl shadow-2xl border border-(--border-default) p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  role="menu"
                >
                  <div className="px-3 py-1.5 text-[10px] font-bold text-(--text-muted) uppercase tracking-wider border-b border-(--border-subtle)">
                    R&D Hub
                  </div>
                  <div className="space-y-1 pt-1">
                    {researchSubItems.map((sub) => {
                      const isSubActive = location.pathname.startsWith(sub.path);
                      return (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          onClick={() => setIsResearchMenuOpen(false)}
                          className={cn(
                            'w-full flex items-start gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer',
                            isSubActive
                              ? 'bg-(--secondary-muted) text-(--text-primary) font-bold border border-(--secondary)/30'
                              : 'hover:bg-(--bg-elevated) text-(--text-secondary) hover:text-(--text-primary)'
                          )}
                          role="menuitem"
                        >
                          <div className="p-1 rounded-lg bg-(--bg-elevated) shrink-0 mt-0.5">
                            {sub.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold leading-tight truncate">{sub.label}</div>
                            <div className="text-[10px] text-(--text-muted) leading-tight mt-0.5 truncate">{sub.desc}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Search Button */}
            <button
              onClick={() => setIsSearchOpen(true)}
              type="button"
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-full text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-surface) transition-colors inline-flex items-center gap-1.5 border border-transparent hover:border-(--border-default) text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus) shrink-0 whitespace-nowrap"
              title="Search agents, languages & papers (Ctrl+K)"
              aria-label="Open global search dialog"
            >
              <Search size={16} aria-hidden="true" className="shrink-0" />
              <span className="hidden 2xl:inline text-xs text-(--text-muted) whitespace-nowrap">
                Search...
              </span>
            </button>

            {/* Global Language Selector Dropdown */}
            <Dropdown
              value={selectedLanguage}
              onChange={(val) => setSelectedLanguage(val)}
              options={Object.values(LANGUAGES).map((lang) => ({
                value: lang.code,
                label: lang.name,
                sublabel: lang.state,
                badge: lang.nativeName,
              }))}
              headerTitle="Select Active Language"
              ariaLabel="Select active language"
              align="right"
              icon={<Globe size={14} className="text-(--secondary) shrink-0" aria-hidden="true" />}
              triggerClassName="border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-elevated)"
              menuClassName="w-64"
            />

            {/* Theme Toggle Button */}
            <ThemeToggle className="shrink-0" />

            {/* User Profile / Auth Action */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenSubscription()}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-(--bg-surface) border border-(--border-default) shadow-xs hover:border-(--border-strong) transition-colors cursor-pointer text-left"
                  title="Manage Subscription & Access"
                >
                  <div className="w-5 h-5 rounded-full bg-(--secondary) text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {currentUser.name.charAt(0)}
                  </div>
                  <span className="text-xs font-semibold text-(--text-primary) max-w-22.5 truncate hidden md:inline">
                    {currentUser.name}
                  </span>
                  <span className="text-[9px] bg-(--success-light) text-(--success) px-1.5 py-0.2 rounded font-bold uppercase">
                    {currentUser.plan}
                  </span>
                </button>
                <button
                  onClick={handleLogout}
                  type="button"
                  className="p-1.5 text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-elevated) rounded-full transition-colors cursor-pointer"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleOpenAuth('signin')}
                  type="button"
                  className="px-3 py-1.5 text-xs font-bold text-(--text-secondary) hover:bg-(--bg-elevated) rounded-full transition-all cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleOpenAuth('signup')}
                  type="button"
                  className="px-3 py-1.5 text-xs font-bold text-white bg-(--secondary) hover:bg-(--primary) shadow-xs rounded-full transition-all cursor-pointer flex items-center gap-1"
                >
                  <Sparkles size={12} className="text-(--accent)" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              aria-label={isMobileMenuOpen ? 'Close mobile menu' : 'Open mobile menu'}
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden p-2 text-(--text-secondary) hover:bg-(--bg-elevated) rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--border-focus) shrink-0"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden mt-3 pt-3 border-t border-(--border-default) flex flex-col gap-3 pb-3 animate-fade-in">
            {/* Mobile Quick Search Input Bar */}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsSearchOpen(true);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) hover:bg-(--bg-elevated) border border-(--border-default) text-left flex items-center justify-between text-xs text-(--text-muted) cursor-pointer transition-colors shadow-2xs"
            >
              <div className="inline-flex items-center gap-2">
                <Search size={15} className="text-(--secondary) shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Search agents, languages, papers...</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-(--bg-elevated) border border-(--border-default) text-(--text-secondary) font-mono">
                Ctrl+K
              </span>
            </button>

            {/* Mobile User Profile Strip */}
            {currentUser ? (
              <div className="flex items-center justify-between p-2.5 bg-(--bg-elevated) rounded-xl border border-(--border-default)">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-(--secondary) text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-(--text-primary) truncate">{currentUser.name}</div>
                    <div className="text-[10px] text-(--text-muted) truncate">{currentUser.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleOpenSubscription();
                    }}
                    className="text-[10px] font-bold px-2 py-1 bg-(--bg-surface) text-(--secondary) border border-(--secondary)/30 rounded-md uppercase cursor-pointer"
                  >
                    {currentUser.plan}
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="p-1.5 text-(--text-muted) hover:text-(--text-primary) rounded-md cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 p-2 bg-(--bg-surface) rounded-xl border border-(--border-default)">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-center text-xs font-semibold"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleOpenAuth('signin');
                  }}
                >
                  Sign In
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1 justify-center text-xs font-semibold"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleOpenAuth('signup');
                  }}
                >
                  Sign Up
                </Button>
              </div>
            )}

            {/* Mobile Regional Language Switcher */}
            <div className="p-3 rounded-2xl bg-(--bg-surface) border border-(--border-default) space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-(--text-primary) inline-flex items-center gap-1.5">
                  <Globe size={14} className="text-(--secondary) shrink-0" aria-hidden="true" />
                  <span>Regional Language</span>
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-(--secondary)/15 text-(--secondary) border border-(--secondary)/30">
                  {currentLang.name} · {currentLang.nativeName}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {Object.values(LANGUAGES).map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={cn(
                      'px-2 py-1.5 rounded-xl text-center transition-all cursor-pointer select-none',
                      selectedLanguage === lang.code
                        ? 'bg-(--primary) text-white shadow-xs font-bold'
                        : 'bg-(--bg-surface) text-(--text-secondary) hover:text-(--text-primary) border border-(--border-subtle)'
                    )}
                  >
                    <span className="block text-[11px] font-bold truncate leading-tight">{lang.name}</span>
                    <span className="block text-[9px] opacity-80 font-serif truncate leading-tight mt-0.5">{lang.nativeName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Navigation Links */}
            <div className="flex flex-col gap-1">
              {primaryNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all min-h-11',
                      isActive
                        ? 'bg-(--primary) text-white shadow-xs dark:ring-1 dark:ring-(--secondary)/40'
                        : 'text-(--text-secondary) hover:bg-(--bg-elevated)'
                    )
                  }
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span className="whitespace-nowrap">{translate(item.labelKey, selectedLanguage) || item.defaultLabel}</span>
                  </div>
                  {item.isNew && (
                    <span className="text-[9px] bg-(--accent) text-black px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider">
                      New
                    </span>
                  )}
                </NavLink>
              ))}

              {/* Build Studio Suite Accordion on Mobile */}
              <div className="border-t border-(--border-default) pt-1 mt-1">
                <button
                  type="button"
                  onClick={() => setIsMobileStudioExpanded(!isMobileStudioExpanded)}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-elevated) min-h-11 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Rocket size={14} className="shrink-0 text-(--secondary)" />
                    <span>{translate('nav.builder', selectedLanguage) || 'Build Studio Suite'}</span>
                    <span className="text-[9px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider">
                      New
                    </span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={cn('transition-transform duration-200', isMobileStudioExpanded ? 'rotate-180' : '')}
                  />
                </button>

                {isMobileStudioExpanded && (
                  <div className="pl-6 space-y-1 pt-1 pb-1">
                    {studioSubItems.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          cn(
                            'inline-flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all w-full',
                            isActive
                              ? 'bg-(--secondary-muted) text-(--secondary) font-bold'
                              : 'text-(--text-secondary) hover:bg-(--bg-elevated)'
                          )
                        }
                      >
                        <div className="flex items-center gap-2.5">
                          {sub.icon}
                          <span>{sub.label}</span>
                        </div>
                        {sub.isNew && (
                          <span className="text-[9px] bg-amber-400 text-amber-950 px-1.5 py-0.2 rounded-full font-black uppercase tracking-wider">
                            NEW
                          </span>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>

              {/* Research Accordion on Mobile */}
              <div className="border-t border-(--border-default) pt-1 mt-1">
                <button
                  type="button"
                  onClick={() => setIsMobileResearchExpanded(!isMobileResearchExpanded)}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold text-(--text-secondary) hover:bg-(--bg-elevated) min-h-11 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen size={14} className="shrink-0" />
                    <span>{translate('nav.research', selectedLanguage) || 'Research & Hub'}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={cn('transition-transform duration-200', isMobileResearchExpanded ? 'rotate-180' : '')}
                  />
                </button>

                {isMobileResearchExpanded && (
                  <div className="pl-6 space-y-1 pt-1 pb-1">
                    {researchSubItems.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          cn(
                            'inline-flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all w-full',
                            isActive
                              ? 'bg-(--secondary-muted) text-(--secondary) font-bold'
                              : 'text-(--text-secondary) hover:bg-(--bg-elevated)'
                          )
                        }
                      >
                        {sub.icon}
                        <span>{sub.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Action CTAs */}
            <div className="pt-1 flex flex-col sm:flex-row gap-2">
              <Button
                variant="primary"
                size="md"
                className="justify-center w-full whitespace-nowrap"
                onClick={() => {
                  navigate('/explore');
                  setIsMobileMenuOpen(false);
                }}
              >
                <Sparkles size={14} aria-hidden="true" className="shrink-0" />
                <span>Explore Marketplace</span>
              </Button>
              <Button
                variant="secondary"
                size="md"
                className="justify-center w-full whitespace-nowrap"
                onClick={() => {
                  navigate('/builder');
                  setIsMobileMenuOpen(false);
                }}
              >
                <PlusCircle size={14} aria-hidden="true" className="shrink-0" />
                <span>Build New Agent</span>
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main
        id="main-content"
        tabIndex={-1}
        className={cn(
          "outline-none w-full max-w-full",
          isChatPage ? "flex-1 min-h-0 overflow-hidden flex flex-col" : "flex-1 overflow-x-hidden"
        )}
      >
        {children}
      </main>

      {/* Global Footer (Hidden on Chat Studio View) */}
      {!isChatPage && (
        <footer className="bg-(--primary-active) text-white pt-8 pb-6 sm:pt-10 sm:pb-8 px-4 sm:px-6 lg:px-8 border-t border-(--secondary)/20 relative overflow-hidden transition-colors w-full max-w-full">
          {/* Background Line Motif */}
          <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden" aria-hidden="true">
            <svg className="w-full h-full" viewBox="0 0 1200 600" fill="none">
              <path d="M-100 300 C 300 100, 700 500, 1300 200" stroke="var(--secondary)" strokeWidth="4" />
              <path d="M-100 350 C 400 600, 800 100, 1300 400" stroke="var(--accent)" strokeWidth="3" />
              <path d="M-100 200 C 200 400, 600 200, 1300 300" stroke="var(--success)" strokeWidth="2" />
            </svg>
          </div>

          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8 relative z-10">
            {/* Brand Column */}
            <div className="lg:col-span-2 space-y-2.5">
              <Link to="/" aria-label="7sisterslabs Home" className="inline-block">
                <Logo variant="footer" size="md" showTagline={true} />
              </Link>

              <p className="text-gray-300 text-xs sm:text-sm max-w-sm leading-relaxed">
                AI agents built for the languages and realities of Northeast India. Empowering 7
                connected state language ecosystems with scientific rigor, open datasets, and
                deployable sovereign intelligent agents.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white bg-(--secondary)/30 border border-(--secondary)/40 inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Globe size={12} aria-hidden="true" className="shrink-0" />
                  <span>7 States · 8 Core Languages</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-(--success)/30 text-emerald-300 border border-(--success)/40 whitespace-nowrap">
                  Responsible AI Grounded
                </span>
              </div>
            </div>

            {/* Product Layer Links */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-(--accent) whitespace-nowrap">
                Product Layer
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-300">
                <li>
                  <Link to="/chat" className="hover:text-white transition-colors whitespace-nowrap">
                    7S AI Studio (/chat)
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="hover:text-white transition-colors whitespace-nowrap">
                    7S Agents Marketplace
                  </Link>
                </li>
                <li>
                  <Link to="/playground" className="hover:text-white transition-colors whitespace-nowrap">
                    Agent Playground & Chat
                  </Link>
                </li>
                <li>
                  <Link to="/builder" className="hover:text-white transition-colors whitespace-nowrap">
                    7S Studio (No-Code Builder)
                  </Link>
                </li>
                <li>
                  <Link to="/anam-cara" className="hover:text-white transition-colors whitespace-nowrap">
                    Anam Cara Clinic Booking
                  </Link>
                </li>
              </ul>
            </div>

            {/* Research & Platform */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-(--secondary) whitespace-nowrap">
                R&D & Science
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-300">
                <li>
                  <Link to="/research" className="hover:text-white transition-colors whitespace-nowrap">
                    7S Benchmarks & Datasets
                  </Link>
                </li>
                <li>
                  <Link to="/languages" className="hover:text-white transition-colors whitespace-nowrap">
                    7S Language Lab
                  </Link>
                </li>
                <li>
                  <Link to="/research" className="hover:text-white transition-colors whitespace-nowrap">
                    Responsible AI & Ethics
                  </Link>
                </li>
              </ul>
            </div>

            {/* Developers */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 whitespace-nowrap">
                Developers & API
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-gray-300">
                <li>
                  <Link to="/developers" className="hover:text-white transition-colors whitespace-nowrap">
                    Developer Console
                  </Link>
                </li>
                <li>
                  <Link to="/developers" className="hover:text-white transition-colors whitespace-nowrap">
                    Python & Node.js SDKs
                  </Link>
                </li>
                <li>
                  <Link to="/developers" className="hover:text-white transition-colors whitespace-nowrap">
                    Model Endpoints & Keys
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal Line */}
          <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-(--secondary)/20 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400 gap-2">
            <p>© 2026 7 Sisters Lab - AI Platform & Northeast Language R&D. Built for the World.</p>
            <div className="flex flex-wrap items-center gap-3 text-gray-400 whitespace-nowrap text-[11px]">
              <span>Arunachal</span>
              <span>·</span>
              <span>Assam</span>
              <span>·</span>
              <span>Meghalaya</span>
              <span>·</span>
              <span>Nagaland</span>
              <span>·</span>
              <span>Manipur</span>
              <span>·</span>
              <span>Mizoram</span>
              <span>·</span>
              <span>Tripura</span>
            </div>
          </div>
        </footer>
      )}

      {/* Global Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setActiveTab={(tab) => {
          navigate(tab === 'home' ? '/' : `/${tab}`);
        }}
        onSelectAgent={(agent) => {
          setSelectedAgent(agent);
          navigate('/playground');
        }}
      />

      {/* Global Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* Global Subscription Modal */}
      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        targetModel={targetSubModel}
      />
    </div>
  );
}
