import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { EasyWayMark } from './ServiceSymbols';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
}

const QUICK_PROMPTS = [
  'How do I book a worker?',
  'Register as a worker',
  'How does payment work?',
];

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: 'Hello! How can I help you today? Ask me about booking a neighborhood specialist or registering your skills on EasyWay.',
      sender: 'bot',
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('book') || lowerMessage.includes('booking')) {
      return 'To book a service:\n1. Select "Search for a Worker" on the dashboard\n2. Pick a trade category or enter your locality\n3. Compare hourly rates and open days\n4. Click "Book Now" on your preferred professional\n5. Choose your date, time slot, and duration\n6. Complete checkout via Razorpay';
    }

    if (lowerMessage.includes('register') || lowerMessage.includes('worker')) {
      return 'To register as a worker:\n1. Select "Register as a Worker" on the dashboard\n2. Choose your primary trade\n3. Enter your contact details and locality\n4. Pin your service location and set your hourly rate\n5. Select your weekly available time slots\n6. Publish your profile to go live';
    }

    if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
      return 'Your total is calculated automatically from the professional’s hourly rate and selected hours. Click "Pay Now" to complete checkout securely through Razorpay—you will receive instant confirmation and can leave a rating afterward.';
    }

    if (lowerMessage.includes('cancel') || lowerMessage.includes('refund')) {
      return 'To cancel a booking or request a refund, please reach out to our support team. You can also flag any service or payment issue directly through the feedback prompt after your booking.';
    }

    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return 'I can help you with:\n• Booking a local specialist\n• Creating a worker profile\n• Hourly pricing and Razorpay checkout\n• Managing your booking history\n\nWhat would you like to know?';
    }

    return 'I’m here to help! Ask me about:\n• Booking a service\n• Registering as a worker\n• Payment and checkout\n• Managing appointments';
  };

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      text: trimmed,
      sender: 'user',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        text: getBotResponse(trimmed),
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 400);
  };

  const handleSend = () => {
    sendMessage(input);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 h-[510px] bg-white rounded-3xl shadow-2xl shadow-stone-900/15 border border-stone-200 flex flex-col overflow-hidden z-50"
          >
            {/* Header */}
            <div className="bg-teal-800 text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                  <EasyWayMark className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight flex items-center gap-1.5">
                    EasyWay Assistant
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </h3>
                  <p className="text-teal-100/80 text-xs">Instant booking & platform help</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF8F5]">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.sender === 'user'
                        ? 'bg-teal-800 text-white rounded-br-sm shadow-2xs'
                        : 'bg-white text-stone-700 border border-stone-200/90 rounded-bl-sm shadow-2xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{message.text}</p>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick-Prompt Chips */}
            <div className="px-3.5 py-2 bg-white border-t border-stone-100 flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="shrink-0 px-3 py-1.5 rounded-full bg-[#FAF8F5] hover:bg-teal-50 border border-stone-200 hover:border-teal-200 text-xs font-medium text-stone-700 hover:text-teal-900 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-3.5 bg-white border-t border-stone-200 shrink-0">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask a question..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSend}
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="w-11 h-11 rounded-xl bg-teal-800 hover:bg-teal-900 text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close AI assistant' : 'Open AI assistant'}
        className="fixed bottom-6 right-4 sm:right-6 w-14 h-14 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white shadow-xl shadow-teal-950/20 border border-teal-700/40 flex items-center justify-center z-50 transition-colors"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </motion.button>
    </>
  );
};