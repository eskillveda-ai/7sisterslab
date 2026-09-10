import { useState } from 'react';
import type { TabType, Agent } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { PlaygroundView } from './views/PlaygroundView';
import { BuilderView } from './views/BuilderView';
import { LanguagesView } from './views/LanguagesView';
import { ResearchView } from './views/ResearchView';
import { DevelopersView } from './views/DevelopersView';
import { FEATURED_AGENTS } from './data/mockData';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('as');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(FEATURED_AGENTS[0]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FBFA] text-[#0B252C] font-sans selection:bg-[#087E8B]/20 selection:text-[#063B45]">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Main Content Surfaces Switch */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            setActiveTab={setActiveTab}
            onSelectAgent={(agent) => {
              setSelectedAgent(agent);
              setActiveTab('playground');
            }}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreView
            setActiveTab={setActiveTab}
            onSelectAgent={(agent) => {
              setSelectedAgent(agent);
              setActiveTab('playground');
            }}
            selectedLanguage={selectedLanguage}
          />
        )}

        {activeTab === 'playground' && (
          <PlaygroundView
            agent={selectedAgent}
            setActiveTab={setActiveTab}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
          />
        )}

        {activeTab === 'builder' && (
          <BuilderView setActiveTab={setActiveTab} />
        )}

        {activeTab === 'languages' && (
          <LanguagesView
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
          />
        )}

        {activeTab === 'research' && (
          <ResearchView />
        )}

        {activeTab === 'developers' && (
          <DevelopersView />
        )}
      </main>

      {/* Global Footer */}
      <Footer setActiveTab={setActiveTab} />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setActiveTab={setActiveTab}
        onSelectAgent={(agent) => setSelectedAgent(agent)}
      />

    </div>
  );
}

export default App;
