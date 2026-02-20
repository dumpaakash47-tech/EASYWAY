import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, IndianRupeeIcon, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { FeedbackModal } from './FeedbackModal';

interface Worker {
  id: string;
  full_name: string;
  phone: string;
  category: string;
  hourly_rate: number;
  availability: Record<string, string[]>;
}

interface BookingModalProps {
  worker: Worker;
  onClose: () => void;
}

export const BookingModal = ({ worker, onClose }: BookingModalProps) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [hours, setHours] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { user } = useAuth();

  const availableDays = Object.keys(worker.availability).filter(
    (day) => worker.availability[day].length > 0
  );

  const totalCost = hours * worker.hourly_rate;

  const handleBooking = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          customer_id: user.id,
          worker_id: worker.id,
          booking_date: selectedDate,
          time_slot: selectedTimeSlot,
          hours,
          total_cost: totalCost,
          status: 'pending',
          payment_status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        setBookingId(data.id);
        await handlePayment(data.id);
      }
    } catch (error: any) {
      alert(error.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (id: string) => {
    setPaying(true);

    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          payment_status: 'paid',
          status: 'confirmed',
        })
        .eq('id', id);

      if (error) throw error;

      setPaying(false);
      setShowFeedback(true);
    } catch (error: any) {
      alert(error.message || 'Payment failed');
      setPaying(false);
    }
  };

  if (showFeedback && bookingId) {
    return (
      <FeedbackModal
        bookingId={bookingId}
        workerId={worker.id}
        onClose={onClose}
      />
    );
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-[#1e293b] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/10"
        >
          <div className="sticky top-0 bg-[#1e293b] border-b border-white/10 p-6 flex items-center justify-between z-10">
            <h2 className="text-2xl font-bold text-white">Book {worker.full_name}</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {paying ? (
              <div className="text-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4"
                />
                <h3 className="text-xl font-semibold text-white mb-2">Processing Payment...</h3>
                <p className="text-gray-400">Please wait while we process your payment</p>
              </div>
            ) : (
              <>
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400">Service</span>
                    <span className="text-white font-semibold">{worker.category}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Rate</span>
                    <span className="text-cyan-400 font-semibold">₹{worker.hourly_rate}/hour</span>
                  </div>
                </div>

                <div>
                  <label className="text-white font-medium mb-2 block flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      const date = new Date(e.target.value);
                      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                      setSelectedDay(dayName);
                      setSelectedTimeSlot('');
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                {selectedDay && worker.availability[selectedDay] && (
                  <div>
                    <label className="text-white font-medium mb-2 block flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Available Time Slots for {selectedDay}
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {worker.availability[selectedDay].map((slot) => (
                        <motion.button
                          key={slot}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`py-3 rounded-xl font-medium transition-all ${
                            selectedTimeSlot === slot
                              ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                              : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                          }`}
                        >
                          {slot}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedDay && (!worker.availability[selectedDay] || worker.availability[selectedDay].length === 0) && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <p className="text-red-400">Worker is not available on {selectedDay}</p>
                  </div>
                )}

                {selectedTimeSlot && (
                  <div>
                    <label className="text-white font-medium mb-2 block">Number of Hours</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={hours}
                      onChange={(e) => setHours(parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                )}

                {selectedTimeSlot && (
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl p-6 border border-cyan-500/20">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400">Hours</span>
                      <span className="text-white font-semibold">{hours}</span>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400">Rate per Hour</span>
                      <span className="text-white font-semibold">₹{worker.hourly_rate}</span>
                    </div>
                    <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                      <span className="text-white font-bold text-lg flex items-center gap-2">
                        <IndianRupeeIcon className="w-5 h-5" />
                        Total Cost
                      </span>
                      <span className="text-cyan-400 font-bold text-2xl">₹{totalCost}</span>
                    </div>
                  </div>
                )}

                {selectedTimeSlot && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleBooking}
                    disabled={loading}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold shadow-lg shadow-green-500/50 hover:shadow-xl hover:shadow-green-500/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    {loading ? 'Processing...' : 'Pay Now'}
                  </motion.button>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
