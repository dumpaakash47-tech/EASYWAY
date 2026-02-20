import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Search, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { WorkerRegistration } from './WorkerRegistration';
import { WorkerSearch } from './WorkerSearch';
import { AdminPanel } from './AdminPanel';
import { AIChatbot } from './AIChatbot';
import { VoiceSupport } from './VoiceSupport';

export const Dashboard = () => {
  const [view, setView] = useState<'home' | 'register' | 'search' | 'admin'>('home');
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const { signOut } = useAuth();

  const handleAdminAccess = () => {
    if (adminPassword === 'WORK') {
      setView('admin');
      setShowAdminPrompt(false);
      setAdminPassword('');
      setAdminError('');
    } else {
      setAdminError('Incorrect password');
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (view === 'register') {
    return <WorkerRegistration onBack={() => setView('home')} />;
  }

  if (view === 'search') {
    return <WorkerSearch onBack={() => setView('home')} />;
  }

  if (view === 'admin') {
    return <AdminPanel onBack={() => setView('home')} />;
  }

  return (
    <div className="min-h-screen bg-[#0f172a] relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10" />

      <div className="absolute top-4 right-4 flex gap-2 z-50">
        <motion.button
          onClick={() => setShowAdminPrompt(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10 transition-all flex items-center gap-2"
        >
          <Shield className="w-4 h-4" />
          ADMIN
        </motion.button>
        <motion.button
          onClick={handleLogout}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 rounded-xl bg-red-500/20 backdrop-blur-xl border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </motion.button>
      </div>

      {showAdminPrompt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#1e293b] rounded-2xl p-6 w-full max-w-md border border-white/10"
          >
            <h3 className="text-xl font-bold text-white mb-4">Admin Access</h3>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAdminAccess()}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 mb-4"
              autoFocus
            />
            {adminError && (
              <p className="text-red-400 text-sm mb-4">{adminError}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleAdminAccess}
                className="flex-1 py-2 rounded-xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-all"
              >
                Access
              </button>
              <button
                onClick={() => {
                  setShowAdminPrompt(false);
                  setAdminPassword('');
                  setAdminError('');
                }}
                className="flex-1 py-2 rounded-xl bg-white/5 text-white font-semibold hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <div className="relative z-10 container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl font-bold text-white mb-4">
            Connect. Work. Grow.
          </h1>
          <p className="text-xl text-gray-400">
            Choose an option to get started
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            whileHover={{ scale: 1.05, y: -10 }}
            onClick={() => setView('register')}
            className="group cursor-pointer"
          >
            <div className="backdrop-blur-xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-3xl p-8 border border-green-500/20 hover:border-green-500/40 transition-all shadow-xl hover:shadow-green-500/20">
              <div className="w-20 h-20 rounded-2xl bg-green-500/20 flex items-center justify-center mb-6 group-hover:bg-green-500/30 transition-all">
                <UserPlus className="w-10 h-10 text-green-400" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Register as a Worker</h2>
              <p className="text-gray-400">
                Are you a skilled professional? Join our network and start receiving local job requests.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            whileHover={{ scale: 1.05, y: -10 }}
            onClick={() => setView('search')}
            className="group cursor-pointer"
          >
            <div className="backdrop-blur-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-3xl p-8 border border-blue-500/20 hover:border-blue-500/40 transition-all shadow-xl hover:shadow-blue-500/20">
              <div className="w-20 h-20 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-6 group-hover:bg-blue-500/30 transition-all">
                <Search className="w-10 h-10 text-blue-400" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Search for a Worker</h2>
              <p className="text-gray-400">
                Need a reliable professional near you? We make it simple to find and connect.
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="max-w-4xl mx-auto backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10"
        >
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Why Choose Our Platform?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'Fast & Easy', desc: 'Quick registration and instant search results' },
              { title: 'Location-Based', desc: 'Find workers in your exact locality' },
              { title: 'Direct Contact', desc: 'Connect directly with professionals' },
              { title: 'All Professions', desc: 'Support for all types of skilled workers' },
              { title: 'Simple Interface', desc: 'User-friendly and intuitive design' },
              { title: 'Secure Platform', desc: 'Your data is safe and protected' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + idx * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center mx-auto mb-3">
                  <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                </div>
                <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <AIChatbot />
      <VoiceSupport />
    </div>
  );
};
