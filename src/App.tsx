import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AppProvider } from './context/AppContext';
import { ToastProvider } from './components/ui/Toast';
import { AppShell } from './components/layout/AppShell';
import { SkeletonCard } from './components/ui/Skeleton';
import { WebsiteAgentWidget } from './components/WebsiteAgentWidget';

// Code-split page chunks for optimal performance & zero initial blocking
const HomeView = lazy(() =>
  import('./views/HomeView').then((m) => ({ default: m.HomeView }))
);
const ExploreView = lazy(() =>
  import('./views/ExploreView').then((m) => ({ default: m.ExploreView }))
);
const PlaygroundView = lazy(() =>
  import('./views/PlaygroundView').then((m) => ({ default: m.PlaygroundView }))
);
const BuilderView = lazy(() =>
  import('./views/BuilderView').then((m) => ({ default: m.BuilderView }))
);
const LanguagesView = lazy(() =>
  import('./views/LanguagesView').then((m) => ({ default: m.LanguagesView }))
);
const ResearchView = lazy(() =>
  import('./views/ResearchView').then((m) => ({ default: m.ResearchView }))
);
const DevelopersView = lazy(() =>
  import('./views/DevelopersView').then((m) => ({ default: m.DevelopersView }))
);
const ChatInterfaceView = lazy(() =>
  import('./views/ChatInterfaceView').then((m) => ({ default: m.ChatInterfaceView }))
);
const AnamCaraLandingPage = lazy(() =>
  import('./views/AnamCaraLandingPage').then((m) => ({ default: m.AnamCaraLandingPage }))
);
const WebAppAgentView = lazy(() =>
  import('./views/WebAppAgentView').then((m) => ({ default: m.WebAppAgentView }))
);
const GrihAIView = lazy(() =>
  import('./views/GrihAIView').then((m) => ({ default: m.GrihAIView }))
);
const YouTubeStudioView = lazy(() =>
  import('./views/YouTubeStudioView').then((m) => ({ default: m.YouTubeStudioView }))
);
const SocialAgentStudioView = lazy(() =>
  import('./views/SocialAgentStudioView').then((m) => ({ default: m.SocialAgentStudioView }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (
      !pathname.startsWith('/chat') &&
      !pathname.startsWith('/web-app-agent') &&
      !pathname.startsWith('/grihai') &&
      !pathname.startsWith('/interior-designer') &&
      !pathname.startsWith('/spatial-craft') &&
      !pathname.startsWith('/vastucraft') &&
      !pathname.startsWith('/youtube-studio') &&
      !pathname.startsWith('/youtube-agent') &&
      !pathname.startsWith('/social-agent') &&
      !pathname.startsWith('/social-studio')
    ) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

function FloatingWidget() {
  const { pathname } = useLocation();
  // Only render on Home view
  if (pathname !== '/') return null;
  return <WebsiteAgentWidget />;
}

function PageLoadingFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 animate-fade-in" aria-busy="true">
      <div className="h-48 w-full rounded-3xl bg-(--bg-elevated) animate-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppProvider>
        <ToastProvider>
          <AppShell>
            <Suspense fallback={<PageLoadingFallback />}>
              <Routes>
                <Route path="/" element={<HomeView />} />
                <Route path="/chat" element={<ChatInterfaceView />} />
                <Route path="/explore" element={<ExploreView />} />
                <Route path="/playground" element={<PlaygroundView />} />
                <Route path="/playground/:agentId" element={<PlaygroundView />} />
                <Route path="/builder" element={<BuilderView />} />
                <Route path="/web-app-agent" element={<WebAppAgentView />} />
                <Route path="/web-builder" element={<WebAppAgentView />} />
                <Route path="/grihai" element={<GrihAIView />} />
                <Route path="/interior-designer" element={<GrihAIView />} />
                <Route path="/spatial-craft" element={<GrihAIView />} />
                <Route path="/vastucraft" element={<GrihAIView />} />
                <Route path="/youtube-studio" element={<YouTubeStudioView />} />
                <Route path="/youtube-agent" element={<YouTubeStudioView />} />
                <Route path="/social-agent" element={<SocialAgentStudioView />} />
                <Route path="/social-studio" element={<SocialAgentStudioView />} />
                <Route path="/social-ai-studio" element={<SocialAgentStudioView />} />
                <Route path="/languages" element={<LanguagesView />} />
                <Route path="/research" element={<ResearchView />} />
                <Route path="/developers" element={<DevelopersView />} />
                <Route path="/anam-cara" element={<AnamCaraLandingPage setActiveTab={() => {}} />} />
                <Route path="/book-now" element={<AnamCaraLandingPage setActiveTab={() => {}} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
            <FloatingWidget />
          </AppShell>
          <Analytics />
        </ToastProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
