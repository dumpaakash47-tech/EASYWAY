import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { CustomCursor } from './components/CustomCursor';

function AppContent() {
  const { user, loading } = useAuth();
  const [authenticated, setAuthenticated] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user && !authenticated) {
    return <LandingPage onAuthSuccess={() => setAuthenticated(true)} />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <CustomCursor />
      <AppContent />
    </AuthProvider>
  );
}

export default App;
