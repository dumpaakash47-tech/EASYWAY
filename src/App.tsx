import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { LegalPageView, LegalPageSlug } from './components/LegalPages';

const LEGAL_PATHS: Record<string, LegalPageSlug> = {
  '/terms': 'terms',
  '/privacy': 'privacy',
  '/refunds': 'refunds',
  '/contact': 'contact',
};

const AppContent = () => {
  const { user, loading } = useAuth();
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setPathname(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const legalSlug = LEGAL_PATHS[pathname];
  if (legalSlug) {
    return <LegalPageView slug={legalSlug} onNavigate={navigate} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isVerifiedUser = Boolean(user && user.email_confirmed_at);

  return isVerifiedUser ? (
    <Dashboard onNavigateExternal={navigate} />
  ) : (
    <LandingPage onNavigateExternal={navigate} />
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;