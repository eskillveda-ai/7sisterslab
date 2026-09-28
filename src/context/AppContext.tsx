import React, { useState } from 'react';
import type { Agent } from '../types';
import { FEATURED_AGENTS } from '../data/mockData';
import { AppContext } from './AppContextBase';

export type { AppContextValue } from './AppContextBase';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedLanguage, setSelectedLanguageState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('7s-active-lang') || 'en';
    }
    return 'en';
  });

  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(FEATURED_AGENTS[0]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const setSelectedLanguage = (lang: string) => {
    setSelectedLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('7s-active-lang', lang);
    }
  };

  return (
    <AppContext.Provider
      value={{
        selectedLanguage,
        setSelectedLanguage,
        selectedAgent,
        setSelectedAgent,
        isSearchOpen,
        setIsSearchOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
