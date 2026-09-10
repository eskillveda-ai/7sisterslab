import { useState } from 'react';
import type { TabType, Agent } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { PlaygroundView } from './views/PlaygroundView';
import { BuilderView } from './views/BuilderView';
import { LanguagesView } from './views/LanguagesView';
import { ResearchView } from './views/ResearchView';
import { DevelopersView } from './views/DevelopersView';
import { FEATURED_AGENTS } from './data/mockData';
import type { LLMModelSpec } from './services/llmService';

import { WebsiteAgentWidget } from './components/WebsiteAgentWidget';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('as');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(FEATURED_AGENTS[0]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  
  // LLM Model Provider & Subscription State
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-3.6-flash'); // Default Active
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState<boolean>(false);
  const [targetSubscriptionModel, setTargetSubscriptionModel] = useState<LLMModelSpec | null>(null);

  const handleOpenSubscription = (model?: LLMModelSpec) => {
    setTargetSubscriptionModel(model || null);
    setIsSubscriptionOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FBFA] text-[#0B252C] font-sans selection:bg-[#087E8B]/20 selection:text-[#063B45]">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenSubscription={() => handleOpenSubscription()}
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
            selectedLanguage={selectedLanguage}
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
            selectedModelId={selectedModelId}
            setSelectedModelId={setSelectedModelId}
            onOpenSubscriptionModal={handleOpenSubscription}
          />
        )}

        {activeTab === 'builder' && (
          <BuilderView setActiveTab={setActiveTab} selectedLanguage={selectedLanguage} />
        )}

        {activeTab === 'languages' && (
          <LanguagesView
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
          />
        )}

        {activeTab === 'research' && (
          <ResearchView selectedLanguage={selectedLanguage} />
        )}

        {activeTab === 'developers' && (
          <DevelopersView selectedLanguage={selectedLanguage} />
        )}
      </main>

      {/* Global Footer */}
      <Footer setActiveTab={setActiveTab} selectedLanguage={selectedLanguage} />

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setActiveTab={setActiveTab}
        onSelectAgent={(agent) => setSelectedAgent(agent)}
      />

      {/* Subscription / LLM Plan Modal */}
      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        targetModel={targetSubscriptionModel}
      />

      {/* Floating Website AI Agent Widget (Bottom Right) */}
      <WebsiteAgentWidget
        setActiveTab={setActiveTab}
        onSelectAgent={(agent) => setSelectedAgent(agent)}
        selectedLanguage={selectedLanguage}
        selectedModelId={selectedModelId}
        onSelectModelId={setSelectedModelId}
        onOpenSubscriptionModal={handleOpenSubscription}
      />

    </div>
  );
}

export default App;
