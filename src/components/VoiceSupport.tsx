import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff } from 'lucide-react';

export const VoiceSupport = () => {
  const [isActive, setIsActive] = useState(false);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleVoiceSupport = () => {
    setIsActive(!isActive);

    if (!isActive) {
      speak(
        'Welcome to our service marketplace. Please select a category to begin your search, or click on register as a worker to join our network of professionals.'
      );
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleVoiceSupport}
      className={`fixed bottom-28 right-6 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center z-50 transition-all ${
        isActive
          ? 'bg-red-500 shadow-red-500/50 animate-pulse'
          : 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-purple-500/50'
      }`}
    >
      {isActive ? (
        <MicOff className="w-6 h-6 text-white" />
      ) : (
        <Mic className="w-6 h-6 text-white" />
      )}
    </motion.button>
  );
};
