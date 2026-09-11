import React, { useState } from 'react';
import type { TabType } from '../types';
import { Logo } from './Logo';
import { Search, Globe, ChevronDown, PlusCircle, Menu, X, Bot, Code, BookOpen, Layers, Zap } from 'lucide-react';
import { LANGUAGES } from '../data/mockData';
import { translate } from '../utils/translations';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  onOpenSearch: () => void;
  onOpenSubscription?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedLanguage,
  setSelectedLanguage,
  onOpenSearch,
  onOpenSubscription
}) => {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems: { id: TabType; labelKey: string; icon: React.ReactNode }[] = [
    { id: 'home', labelKey: 'nav.home', icon: <Layers size={15} /> },
    { id: 'explore', labelKey: 'nav.explore', icon: <Bot size={15} /> },
    { id: 'builder', labelKey: 'nav.builder', icon: <PlusCircle size={15} /> },
    { id: 'languages', labelKey: 'nav.languages', icon: <Globe size={15} /> },
    { id: 'research', labelKey: 'nav.research', icon: <BookOpen size={15} /> },
    { id: 'developers', labelKey: 'nav.developers', icon: <Code size={15} /> },
  ];

  const currentLang = LANGUAGES[selectedLanguage] || LANGUAGES.as;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#063B45]/10 px-4 lg:px-8 py-3 transition-all shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Official 7 Sisters Lab Logo */}
        <div onClick={() => setActiveTab('home')} className="flex-shrink-0">
          <Logo variant="header" size="md" showTagline={true} />
        </div>

        {/* Desktop Navigation Bar */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F0F4F8] p-1.5 rounded-full border border-[#063B45]/10">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#063B45] text-white shadow-md'
                    : 'text-[#526B74] hover:text-[#063B45] hover:bg-white/60'
                }`}
              >
                {item.icon}
                <span>{translate(item.labelKey, selectedLanguage)}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          
          {/* Quick Search Button */}
          <button 
            onClick={onOpenSearch}
            className="p-2.5 rounded-full text-[#526B74] hover:text-[#063B45] hover:bg-[#F0F4F8] transition-all flex items-center gap-2 border border-transparent hover:border-[#063B45]/10 text-xs font-medium"
            title="Search agents, languages & papers"
          >
            <Search size={17} />
            <span className="hidden xl:inline text-xs text-[#526B74]">
              {translate('btn.search', selectedLanguage)}
            </span>
          </button>

          {/* Facebook Page Book Now Agent Quick Button */}
          <button
            onClick={() => setActiveTab('playground')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-400/40 bg-blue-50 hover:bg-blue-100/80 text-xs font-bold text-blue-900 transition-all shadow-sm"
            title="Launch Facebook Page Book Now Agent & MCP Tools"
          >
            <Zap size={14} className="text-blue-600 fill-blue-600" />
            <span className="hidden sm:inline">FB Book Now</span>
            <span className="text-[10px] bg-[#1877F2] text-white px-1.5 py-0.2 rounded font-extrabold">MCP</span>
          </button>

          {/* LLM Models & Subscription Button */}
          {onOpenSubscription && (
            <button
              onClick={onOpenSubscription}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-amber-400/40 bg-amber-50 hover:bg-amber-100/70 text-xs font-bold text-amber-900 transition-all shadow-sm"
              title="View LLM Providers & Membership Plans"
            >
              <Zap size={14} className="text-amber-600 fill-amber-500" />
              <span className="hidden sm:inline">LLM Models & Plans</span>
              <span className="text-[10px] bg-amber-600 text-white px-1.5 py-0.2 rounded font-extrabold">Free</span>
            </button>
          )}

          {/* Global Language Selector Dropdown */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#087E8B]/30 bg-[#087E8B]/5 hover:bg-[#087E8B]/10 text-xs font-semibold text-[#063B45] transition-all"
            >
              <Globe size={15} className="text-[#087E8B]" />
              <span className="hidden sm:inline text-xs">{currentLang.name}</span>
              <span className="text-[10px] bg-[#087E8B] text-white px-1.5 py-0.5 rounded font-medium">
                {currentLang.nativeName}
              </span>
              <ChevronDown size={14} className="text-[#526B74]" />
            </button>

            {isLangDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-[#063B45]/10 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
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
                        className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between transition-colors ${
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

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 text-[#063B45] hover:bg-[#F0F4F8] rounded-lg"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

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
