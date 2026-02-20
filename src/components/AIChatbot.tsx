import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send } from 'lucide-react';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
}

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      text: 'Hello! How can I help you today? Ask me about how to book a service or register as a worker.',
      sender: 'bot',
    },
  ]);
  const [input, setInput] = useState('');

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('book') || lowerMessage.includes('booking')) {
      return 'To book a service:\n1. Click on "Search for a Worker"\n2. Select the service category you need\n3. Enter your locality\n4. Browse available workers\n5. Click "Book Now" on your preferred worker\n6. Select date, time slot, and duration\n7. Complete the payment';
    }

    if (lowerMessage.includes('register') || lowerMessage.includes('worker')) {
      return 'To register as a worker:\n1. Click on "Register as a Worker"\n2. Choose your work category\n3. Fill in your details (name, phone, locality, address, etc.)\n4. Pin your location on the map\n5. Set your hourly rate\n6. Select your available time slots\n7. Complete registration';
    }

    if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
      return 'Our payment system is secure and simple. After booking, you\'ll see the total cost calculated based on hours and hourly rate. Click "Pay Now" to complete your booking. You\'ll receive a success confirmation and can provide feedback afterward.';
    }

    if (lowerMessage.includes('cancel') || lowerMessage.includes('refund')) {
      return 'To cancel a booking or request a refund, please contact our customer support. You can also report issues through the feedback system after completing a booking.';
    }

    if (lowerMessage.includes('help') || lowerMessage.includes('support')) {
      return 'I can help you with:\n- How to book a service\n- How to register as a worker\n- Payment information\n- Platform features\n\nWhat would you like to know more about?';
    }

    return 'I\'m here to help! You can ask me about:\n- Booking a service\n- Registering as a worker\n- Payment process\n- Platform features\n\nWhat would you like to know?';
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: messages.length,
      text: input,
      sender: 'user',
    };

    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse: Message = {
        id: messages.length + 1,
        text: getBotResponse(input),
        sender: 'bot',
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 500);

    setInput('');
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-[#1e293b] rounded-2xl shadow-2xl border border-white/10 flex flex-col z-50"
          >
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-t-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">AI Assistant</h3>
                  <p className="text-white/80 text-xs">Always here to help</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.sender === 'user'
                        ? 'bg-cyan-500 text-white'
                        : 'bg-white/5 text-gray-300 border border-white/10'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="p-4 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  className="w-12 h-12 rounded-xl bg-cyan-500 text-white flex items-center justify-center hover:bg-cyan-600 transition-all"
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-2xl shadow-cyan-500/50 flex items-center justify-center z-50 hover:shadow-cyan-500/70 transition-all"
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
