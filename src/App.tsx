import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { DownloadPage } from './pages/DownloadPage';
import { CompanionPage } from './pages/CompanionPage';
import { DocsPage } from './pages/DocsPage';
import { TroubleshootingPage } from './pages/TroubleshootingPage';
import { PrivacyPage, TermsPage } from './pages/LegalPages';
import type { PageRoute } from './types/routes';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'how-it-works',
  'features',
  'download',
  'companion',
  'docs',
  'troubleshooting',
  'privacy',
  'terms',
];

function readHashRoute(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (VALID_ROUTES.includes(raw as PageRoute)) {
    return raw as PageRoute;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(readHashRoute);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#090A0F] text-[#F8FAFC]">
      <Header activeRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        <div key={route} className="animate-frigl-page">
          {route === 'home' && <HomePage onNavigate={navigate} />}
          {route === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}
          {route === 'features' && <FeaturesPage onNavigate={navigate} />}
          {route === 'download' && <DownloadPage onNavigate={navigate} />}
          {route === 'companion' && <CompanionPage />}
          {route === 'docs' && <DocsPage />}
          {route === 'troubleshooting' && <TroubleshootingPage />}
          {route === 'privacy' && <PrivacyPage />}
          {route === 'terms' && <TermsPage />}
        </div>
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
