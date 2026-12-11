import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff } from 'lucide-react';

export const VoiceSupport = () => {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setIsActive(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.onend = () => setIsActive(false);
    utterance.onerror = () => setIsActive(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceSupport = () => {
    if (!isActive) {
      setIsActive(true);
      speak(
        'Welcome to EasyWay, your local services marketplace. Choose Search for a Worker to browse verified neighborhood specialists, or select Register as a Worker to create your service profile.'
      );
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsActive(false);
    }
  };

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleVoiceSupport}
      title={isActive ? 'Stop voice guide' : 'Play voice guide'}
      aria-label={isActive ? 'Stop voice guide' : 'Play voice guide'}
      className={`fixed bottom-24 right-4 sm:right-6 w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center z-50 transition-all border ${
        isActive
          ? 'bg-amber-600 border-amber-700 text-white shadow-amber-900/20 ring-4 ring-amber-500/20'
          : 'bg-white hover:bg-amber-50 border-stone-200 text-amber-800 shadow-stone-900/10'
      }`}
    >
      {isActive ? (
        <MicOff className="w-5 h-5" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </motion.button>
  );
};