import React, { useState } from 'react';
import type { TabType } from '../types';
import { Logo } from './Logo';
import { Sparkles, Search, Globe, ChevronDown, PlusCircle, Menu, X, Bot, Code, BookOpen, Layers } from 'lucide-react';
import { LANGUAGES } from '../data/mockData';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedLanguage,
  setSelectedLanguage,
  onOpenSearch
}) => {
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Layers size={16} /> },
    { id: 'explore', label: 'Explore Agents', icon: <Bot size={16} /> },
    { id: 'builder', label: 'Build (Studio)', icon: <PlusCircle size={16} /> },
    { id: 'languages', label: 'Languages Lab', icon: <Globe size={16} /> },
    { id: 'research', label: 'Research', icon: <BookOpen size={16} /> },
    { id: 'developers', label: 'Developers API', icon: <Code size={16} /> },
  ];

  const currentLang = LANGUAGES[selectedLanguage] || LANGUAGES.as;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#063B45]/10 px-4 lg:px-8 py-3.5 transition-all shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Official 7 Sisters Lab Logo */}
        <div onClick={() => setActiveTab('home')}>
          <Logo variant="header" size="md" showTagline={true} />
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#F0F4F8] p-1.5 rounded-full border border-[#063B45]/10">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#063B45] text-white shadow-md'
                    : 'text-[#526B74] hover:text-[#063B45] hover:bg-white/60'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Quick Search Button */}
          <button 
            onClick={onOpenSearch}
            className="p-2.5 rounded-full text-[#526B74] hover:text-[#063B45] hover:bg-[#F0F4F8] transition-all flex items-center gap-2 border border-transparent hover:border-[#063B45]/10 text-xs font-medium"
            title="Search agents, languages & papers"
          >
            <Search size={18} />
            <span className="hidden xl:inline text-xs text-[#526B74]">Search...</span>
          </button>

          {/* Global Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#087E8B]/30 bg-[#087E8B]/5 hover:bg-[#087E8B]/10 text-xs font-semibold text-[#063B45] transition-all"
            >
              <Globe size={15} className="text-[#087E8B]" />
              <span className="hidden sm:inline">{currentLang.name}</span>
              <span className="text-[10px] bg-[#087E8B] text-white px-1.5 py-0.5 rounded-md">
                {currentLang.nativeName}
              </span>
              <ChevronDown size={14} className="text-[#526B74]" />
            </button>

            {isLangDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-[#063B45]/10 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-[#E1E9EC]">
                  <p className="text-[11px] font-bold uppercase text-[#526B74] tracking-wider">
                    Select Active Language
                  </p>
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {Object.values(LANGUAGES).map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setSelectedLanguage(lang.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-[#F0F4F8] transition-colors ${
                        selectedLanguage === lang.code ? 'bg-[#087E8B]/10 text-[#063B45] font-bold' : 'text-[#526B74]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{lang.name}</div>
                        <div className="text-[10px] text-[#526B74]">{lang.state}</div>
                      </div>
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 font-medium">
                        {lang.nativeName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Buttons */}
          <button 
            onClick={() => setActiveTab('explore')}
            className="btn-primary text-xs hidden sm:inline-flex"
          >
            <Sparkles size={14} />
            <span>Try an Agent</span>
          </button>

          <button 
            onClick={() => setActiveTab('builder')}
            className="btn-secondary text-xs hidden md:inline-flex"
          >
            <PlusCircle size={14} />
            <span>Build Agent</span>
          </button>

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
              <span>{item.label}</span>
            </button>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <button 
              onClick={() => { setActiveTab('explore'); setIsMobileMenuOpen(false); }}
              className="btn-primary justify-center text-xs w-full py-2.5"
            >
              <Sparkles size={14} />
              <span>Try an Agent</span>
            </button>
            <button 
              onClick={() => { setActiveTab('builder'); setIsMobileMenuOpen(false); }}
              className="btn-secondary justify-center text-xs w-full py-2.5"
            >
              <PlusCircle size={14} />
              <span>Build an Agent</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
