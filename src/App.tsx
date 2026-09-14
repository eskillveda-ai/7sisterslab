import { useState, useEffect } from 'react';
import type { TabType, Agent, UserProfile } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { AuthModal } from './components/AuthModal';
import { authService } from './services/authService';
import { HomeView } from './views/HomeView';
import { ExploreView } from './views/ExploreView';
import { PlaygroundView } from './views/PlaygroundView';
import { BuilderView } from './views/BuilderView';
import { LanguagesView } from './views/LanguagesView';
import { ResearchView } from './views/ResearchView';
import { DevelopersView } from './views/DevelopersView';
import { AnamCaraLandingPage } from './views/AnamCaraLandingPage';
import { ChatInterfaceView } from './views/ChatInterfaceView';
import { WebAppAgentView } from './views/WebAppAgentView';
import { FEATURED_AGENTS } from './data/mockData';
import type { LLMModelSpec } from './services/llmService';
import { WebsiteAgentWidget } from './components/WebsiteAgentWidget';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('as');
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(FEATURED_AGENTS[0]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isDedicatedBookingLanding, setIsDedicatedBookingLanding] = useState<boolean>(false);
  
  // Auth state for header and app
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(authService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');

  // LLM Model Provider & Subscription State
  const [selectedModelId, setSelectedModelId] = useState<string>('gemini-3.6-flash');
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState<boolean>(false);
  const [targetSubscriptionModel, setTargetSubscriptionModel] = useState<LLMModelSpec | null>(null);

  // Subscribe to auth updates
  useEffect(() => {
    const unsub = authService.subscribe((user) => setCurrentUser(user));
    return unsub;
  }, []);

  // Auto-detect dedicated Anam Cara Facebook Book Now URL and /chat route
  useEffect(() => {
    const search = window.location.search.toLowerCase();
    const pathname = window.location.pathname.toLowerCase();

    if (pathname.includes('/chat') || search.includes('tab=chat')) {
      setActiveTab('chat');
    }

    if (pathname.includes('/web-app-agent') || search.includes('tab=web-app-agent')) {
      setActiveTab('web-app-agent');
    }

    if (
      search.includes('agent=anam-cara') ||
      search.includes('agent=mr-booking-agent') ||
      search.includes('agent=anamcara') ||
      search.includes('agent=anamcare') ||
      pathname.includes('/anam-cara') ||
      pathname.includes('/anamcara') ||
      pathname.includes('/anam-care') ||
      pathname.includes('/book-now')
    ) {
      setIsDedicatedBookingLanding(true);
      const anamAgent = FEATURED_AGENTS.find(a => a.id === 'mr-booking-agent' || a.name.toLowerCase().includes('anam cara'));
      if (anamAgent) setSelectedAgent(anamAgent);
    }
  }, []);

  const handleOpenSubscription = (model?: LLMModelSpec) => {
    setTargetSubscriptionModel(model || null);
    setIsSubscriptionOpen(true);
  };

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
  };

  // If opening dedicated Facebook Page Book Now Landing URL
  if (isDedicatedBookingLanding) {
    return (
      <AnamCaraLandingPage
        setActiveTab={(tab) => {
          setIsDedicatedBookingLanding(false);
          setActiveTab(tab);
        }}
        onOpenPlayground={() => {
          const anamAgent = FEATURED_AGENTS.find(a => a.id === 'mr-booking-agent' || a.name.toLowerCase().includes('anam cara'));
          if (anamAgent) setSelectedAgent(anamAgent);
          setIsDedicatedBookingLanding(false);
          setActiveTab('playground');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf9] text-[#0B252C] font-sans selection:bg-[#087E8B]/20 selection:text-[#063B45]">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedLanguage={selectedLanguage}
        setSelectedLanguage={setSelectedLanguage}
        onOpenSearch={() => setIsSearchOpen(true)}
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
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
            onOpenLandingPage={() => setIsDedicatedBookingLanding(true)}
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
            onOpenLandingPage={() => setIsDedicatedBookingLanding(true)}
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
            onOpenLandingPage={() => setIsDedicatedBookingLanding(true)}
          />
        )}

        {activeTab === 'builder' && (
          <BuilderView setActiveTab={setActiveTab} selectedLanguage={selectedLanguage} />
        )}

        {activeTab === 'chat' && (
          <ChatInterfaceView
            currentUser={currentUser}
            onOpenAuth={handleOpenAuth}
            onLogout={handleLogout}
            selectedLanguage={selectedLanguage}
            onSelectLanguage={setSelectedLanguage}
            onOpenSubscriptionModal={handleOpenSubscription}
          />
        )}

        {activeTab === 'web-app-agent' && (
          <WebAppAgentView
            currentUser={currentUser}
            onOpenAuth={() => handleOpenAuth('signin')}
            selectedLanguage={selectedLanguage}
          />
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

      {/* Global Footer (Hidden in full-height chat studio & web app agent for seamless dual-console experience) */}
      {activeTab !== 'chat' && activeTab !== 'web-app-agent' && (
        <Footer setActiveTab={setActiveTab} selectedLanguage={selectedLanguage} />
      )}

      {/* Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        setActiveTab={setActiveTab}
        onSelectAgent={(agent) => {
          setSelectedAgent(agent);
          setActiveTab('playground');
        }}
      />

      {/* Subscription / LLM Plan Modal */}
      <SubscriptionModal
        isOpen={isSubscriptionOpen}
        onClose={() => setIsSubscriptionOpen(false)}
        targetModel={targetSubscriptionModel}
      />

      {/* Auth Modal (Sign In / Sign Up) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => setCurrentUser(user)}
      />

      {/* Floating Northeast AI Agent Widget (Bottom Right) - ONLY visible on Home page */}
      {activeTab === 'home' && (
        <WebsiteAgentWidget
          setActiveTab={setActiveTab}
          onSelectAgent={(agent) => setSelectedAgent(agent)}
          selectedLanguage={selectedLanguage}
          selectedModelId={selectedModelId}
          onSelectModelId={setSelectedModelId}
          onOpenSubscriptionModal={handleOpenSubscription}
        />
      )}

    </div>
  );
}

export default App;
