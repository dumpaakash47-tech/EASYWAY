import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Navbar, AppPage } from './Navbar';
import { WorkerRegistration } from './WorkerRegistration';
import { WorkerSearch } from './WorkerSearch';
import { AdminPanel } from './AdminPanel';
import { UserProfile } from './UserProfile';
import { PublicFooter } from './LegalPages';
import { AIChatbot } from './AIChatbot';
import { VoiceSupport } from './VoiceSupport';

const PAGE_PATHS: Record<AppPage, string> = {
  search: '/find-worker',
  register: '/register-worker',
  profile: '/profile',
  admin: '/admin',
};

const getPageFromPath = (pathname: string): AppPage => {
  if (pathname === '/register-worker') return 'register';
  if (pathname === '/profile' || pathname === '/bookings') return 'profile';
  if (pathname === '/admin') return 'admin';
  return 'search';
};

interface DashboardProps {
  onNavigateExternal?: (path: string) => void;
}

export const Dashboard = ({ onNavigateExternal }: DashboardProps) => {
  const [activePage, setActivePage] = useState<AppPage>(() =>
    getPageFromPath(window.location.pathname)
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '/bookings') {
      window.history.replaceState({}, '', PAGE_PATHS[activePage]);
    }

    const handlePopState = () => {
      setActivePage(getPageFromPath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  const navigateTo = (page: AppPage) => {
    if (page === 'admin' && !isAdmin) return;
    setActivePage(page);
    if (window.location.pathname !== PAGE_PATHS[page]) {
      window.history.pushState({}, '', PAGE_PATHS[page]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        isAdmin={isAdmin}
      />

      <div className="flex-1">
        {activePage === 'search' && (
          <WorkerSearch onBack={() => navigateTo('search')} />
        )}

        {activePage === 'register' && (
          <WorkerRegistration onBack={() => navigateTo('search')} />
        )}

        {activePage === 'profile' && <UserProfile />}

        {activePage === 'admin' && isAdmin && (
          <AdminPanel onBack={() => navigateTo('search')} />
        )}
      </div>

      <PublicFooter onNavigate={(path) => onNavigateExternal?.(path)} />
      <AIChatbot />
      <VoiceSupport />
    </div>
  );
};