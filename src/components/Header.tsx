import React, { useState } from 'react';
import type { TabType, UserProfile } from '../types';
import { Logo } from './Logo';
import { Search, Globe, ChevronDown, PlusCircle, Menu, X, Bot, Code, BookOpen, Layers, Sparkles, LogOut } from 'lucide-react';
import { LANGUAGES } from '../data/mockData';
import { translate } from '../utils/translations';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  onOpenSearch: () => void;
  onOpenSubscription?: () => void;
  onOpenAuth?: (mode?: 'signin' | 'signup') => void;
  currentUser?: UserProfile | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedLanguage,
  setSelectedLanguage,
  onOpenSearch,
  onOpenAuth,
  currentUser,
  onLogout
}) => {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems: { id: TabType; labelKey: string; icon: React.ReactNode; isNew?: boolean }[] = [
    { id: 'home', labelKey: 'nav.home', icon: <Layers size={15} /> },
    { id: 'chat', labelKey: 'nav.chat', icon: <Sparkles size={15} className="text-amber-500 animate-pulse" />, isNew: true },
    { id: 'explore', labelKey: 'nav.explore', icon: <Bot size={15} /> },
    { id: 'builder', labelKey: 'nav.builder', icon: <PlusCircle size={15} /> },
    { id: 'languages', labelKey: 'nav.languages', icon: <Globe size={15} /> },
    { id: 'research', labelKey: 'nav.research', icon: <BookOpen size={15} /> },
    { id: 'developers', labelKey: 'nav.developers', icon: <Code size={15} /> },
  ];

  const currentLang = LANGUAGES[selectedLanguage] || LANGUAGES.as;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#063B45]/10 transition-all shadow-sm">
      {/* Row 1: Primary Brand, Navigation Links with Search before Home, & Auth (Sign In / Sign Up) */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        
        {/* Official 7 Sisters Labs Logo */}
        <div onClick={() => setActiveTab('home')} className="flex-shrink-0 cursor-pointer">
          <Logo variant="header" size="md" showTagline={true} />
        </div>

        {/* Desktop Navigation Bar with Search before Home Tab */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F0F4F8] p-1.5 rounded-full border border-[#063B45]/10">
          {/* Quick Search Button before Home Tab */}
          <button 
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#526B74] hover:text-[#063B45] hover:bg-white/70 transition-all cursor-pointer border border-transparent hover:border-[#063B45]/10 mr-0.5"
            title="Search agents, languages & papers"
          >
            <Search size={14} className="text-[#087E8B]" />
            <span>Search</span>
          </button>

          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#063B45] text-white shadow-md'
                    : 'text-[#526B74] hover:text-[#063B45] hover:bg-white/60'
                }`}
              >
                {item.icon}
                <span>{translate(item.labelKey, selectedLanguage)}</span>
                {item.isNew && (
                  <span className="text-[9px] bg-[#FFD166] text-black px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider">
                    New
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Primary Actions: Sign In / Sign Up & Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 shadow-2xs">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-5 h-5 rounded-full border border-slate-300"
                />
                <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                  {currentUser.name}
                </span>
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold uppercase">
                  {currentUser.plan}
                </span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut size={15} />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth?.('signin')}
                className="px-3.5 py-1.5 text-xs font-bold text-[#063B45] hover:text-[#087E8B] hover:bg-slate-100 rounded-full transition-all cursor-pointer"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth?.('signup')}
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#087E8B] hover:bg-[#063B45] shadow-xs rounded-full transition-all cursor-pointer flex items-center gap-1"
              >
                <Sparkles size={12} className="text-[#FFD166]" />
                <span>Sign Up</span>
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-[#063B45] hover:bg-[#F0F4F8] rounded-lg cursor-pointer"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Row 2 (Next Line): Sovereign Indicator & Global Language Selector (Hidden on Chat Tab to prevent collision) */}
      <div className="border-t border-[#063B45]/10 bg-slate-50/90 backdrop-blur-xs px-4 lg:px-8 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
          
          {/* Sovereign Engine Notice */}
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live
            </span>
            <span className="hidden sm:inline text-slate-600 font-medium truncate">
              7Sisters Sovereign AI Lab • Multilingual Indic & Creative Intelligence
            </span>
            <span className="sm:hidden text-slate-600 font-medium truncate">
              Sovereign Indic AI Lab
            </span>
          </div>

          {/* Global Language Selector (Shown only when NOT on Chat tab to prevent duplication and collision) */}
          {activeTab !== 'chat' ? (
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#087E8B]/30 bg-white hover:bg-[#087E8B]/10 text-xs font-semibold text-[#063B45] shadow-xs transition-all cursor-pointer"
                title="Change active interface language"
              >
                <Globe size={13} className="text-[#087E8B]" />
                <span className="text-xs">{currentLang.name}</span>
                <span className="text-[10px] bg-[#087E8B] text-white px-1.5 py-0.2 rounded font-medium">
                  {currentLang.nativeName}
                </span>
                <ChevronDown size={13} className="text-[#526B74]" />
              </button>

              {isLangDropdownOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-72 bg-white rounded-2xl shadow-2xl border border-[#063B45]/15 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-[#E1E9EC] flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase text-[#526B74] tracking-wider">
                      Select Active Language
                    </p>
                    <span className="text-[9px] bg-[#063B45]/10 text-[#063B45] px-1.5 py-0.5 rounded font-mono">
                      Auto-Translate
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto py-1">
                    {Object.values(LANGUAGES).map((lang) => {
                      const isSupported = lang.translationSupported !== false;
                      const isSelected = selectedLanguage === lang.code;

                      return (
                        <button
                          key={lang.code}
                          disabled={!isSupported}
                          onClick={() => {
                            if (isSupported) {
                              setSelectedLanguage(lang.code);
                              setIsLangDropdownOpen(false);
                            }
                          }}
                          className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            !isSupported
                              ? 'opacity-40 cursor-not-allowed bg-gray-50/80'
                              : isSelected
                                ? 'bg-[#087E8B]/10 text-[#063B45] font-bold'
                                : 'text-[#526B74] hover:bg-[#F0F4F8]'
                          }`}
                          title={!isSupported ? 'Full UI Translation coming soon for this language. Defaulting to English interface.' : `Switch page UI language to ${lang.name}`}
                        >
                          <div>
                            <div className="font-semibold text-sm flex items-center gap-1.5">
                              <span>{lang.name}</span>
                              {!isSupported && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-300/60 px-1.5 py-0.2 rounded font-normal">
                                  Disabled
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[#526B74]">{lang.state}</div>
                          </div>
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-100 font-medium">
                            {lang.nativeName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#087E8B]"></span>
              <span>Chat Studio Active • In-Session Language Controls</span>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden mt-3 pt-3 border-t border-[#E1E9EC] flex flex-col gap-2 pb-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === item.id ? 'bg-[#063B45] text-white' : 'text-[#526B74] hover:bg-[#F0F4F8]'
              }`}
            >
              {item.icon}
              <span>{translate(item.labelKey, selectedLanguage)}</span>
            </button>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <button 
              onClick={() => { setActiveTab('builder'); setIsMobileMenuOpen(false); }}
              className="btn-secondary justify-center text-xs w-full py-2.5"
            >
              <PlusCircle size={14} />
              <span>Build in Studio</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
