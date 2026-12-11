import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  IndianRupee,
  ShieldCheck,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { FeedbackModal } from './FeedbackModal';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';

declare global {
  interface Window {
    Razorpay: any;
  }
}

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

const getFunctionError = async (error: any): Promise<string> => {
  try {
    const body = await error.context.json();
    return body.error || error.message;
  } catch {
    return error?.message || 'Something went wrong';
  }
};

export const BookingModal = ({ worker, onClose }: BookingModalProps) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [hours, setHours] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { user } = useAuth();

  const totalCost = hours * worker.hourly_rate;
  const CategorySymbol = getCategorySymbol(worker.category);
  const cleanCategory = formatCategoryLabel(worker.category);

  const workerInitials = worker.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    if (!selectedDate) {
      setBookedSlots([]);
      return;
    }

    let active = true;
    const fetchBookedSlots = async () => {
      setLoadingSlots(true);
      const { data, error } = await supabase.rpc('get_booked_slots', {
        p_worker_id: worker.id,
        p_date: selectedDate,
      });

      if (active) {
        if (error) {
          console.error('get_booked_slots error:', error.message);
          setBookedSlots([]);
        } else if (Array.isArray(data)) {
          setBookedSlots(data.map((row: { time_slot: string }) => row.time_slot.trim()));
        } else {
          setBookedSlots([]);
        }
        setLoadingSlots(false);
      }
    };

    fetchBookedSlots();
    return () => {
      active = false;
    };
  }, [selectedDate, worker.id]);

  const cancelBooking = async (id: string) => {
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    setBookingId(null);
  };

  const handleBooking = async () => {
    if (!user || !selectedDate || !selectedTimeSlot) return;
    setLoading(true);

    let createdId: string | null = null;

    try {
      if (!window.Razorpay) {
        throw new Error('Payment system failed to load. Refresh the page and try again.');
      }

      const { data: latestSlots, error: slotCheckError } = await supabase.rpc('get_booked_slots', {
        p_worker_id: worker.id,
        p_date: selectedDate,
      });

      if (slotCheckError) {
        console.error('Slot check error:', slotCheckError.message);
      } else {
        const takenNow = Array.isArray(latestSlots)
          ? latestSlots.map((row: { time_slot: string }) => row.time_slot.trim())
          : [];

        if (takenNow.includes(selectedTimeSlot.trim())) {
          setBookedSlots(takenNow);
          setSelectedTimeSlot('');
          throw new Error('This time slot is already booked. Please choose another slot.');
        }
      }

      const { data: booking, error } = await supabase
        .from('bookings')
        .insert({
          customer_id: user.id,
          worker_id: worker.id,
          booking_date: selectedDate,
          time_slot: selectedTimeSlot.trim(),
          hours,
          total_cost: totalCost,
          status: 'pending',
          payment_status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      createdId = booking.id;
      setBookingId(booking.id);

      const { data: order, error: orderError } = await supabase.functions.invoke(
        'create-razorpay-order',
        { body: { booking_id: booking.id } }
      );

      if (orderError) {
        const msg = await getFunctionError(orderError);
        throw new Error(msg);
      }
      if (order?.error) throw new Error(order.error);

      const razorpay = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: 'EasyWay',
        description: `${cleanCategory} • ${worker.full_name}`,
        prefill: { email: user.email },
        theme: { color: '#115e59' },
        handler: async (response: any) => {
          setPaying(true);
          try {
            const { data: result, error: verifyError } = await supabase.functions.invoke(
              'verify-razorpay-payment',
              {
                body: {
                  booking_id: booking.id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              }
            );
            if (verifyError) throw new Error(await getFunctionError(verifyError));
            if (result?.error) throw new Error(result.error);

            setPaying(false);
            setLoading(false);
            setShowFeedback(true);
          } catch (e: any) {
            alert(
              (e.message || 'Payment verification failed') +
                '\n\nIf money was deducted, please contact support with payment ID: ' +
                response.razorpay_payment_id
            );
            setPaying(false);
            setLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            if (createdId) await cancelBooking(createdId);
            setLoading(false);
          },
        },
      });

      razorpay.on('payment.failed', (resp: any) => {
        alert(resp?.error?.description || 'Payment failed. Please try again.');
      });

      razorpay.open();
    } catch (error: any) {
      if (createdId) await cancelBooking(createdId);
      alert(error.message || 'Booking failed');
      setLoading(false);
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
      <div className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto border border-stone-200 shadow-2xl text-stone-900"
        >
          {/* Header */}
          <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-stone-200/80 px-6 py-5 flex items-center justify-between z-10">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-teal-800 text-amber-50 font-bold text-base flex items-center justify-center shadow-xs shrink-0">
                {workerInitials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-stone-900 tracking-tight">
                    {worker.full_name}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF8F5] text-stone-700 border border-stone-200">
                    <CategorySymbol className="w-3.5 h-3.5 shrink-0" />
                    {cleanCategory}
                  </span>
                </div>
                <p className="text-sm text-stone-500 mt-0.5">
                  <span className="font-semibold text-teal-800">₹{worker.hourly_rate}</span> / hour • Verified Professional
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {paying ? (
              <div className="text-center py-14">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-14 h-14 border-4 border-teal-700 border-t-transparent rounded-full mx-auto mb-4"
                />
                <h3 className="text-lg font-bold text-stone-900 mb-1">Confirming Your Booking...</h3>
                <p className="text-sm text-stone-500">Verifying your payment securely with Razorpay</p>
              </div>
            ) : (
              <>
                {/* Step 1: Date */}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal-700" />
                    1. Choose Service Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      const date = new Date(e.target.value + 'T00:00:00');
                      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                      setSelectedDay(dayName);
                      setSelectedTimeSlot('');
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 font-medium focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>

                {/* Step 2: Time Slots */}
                {selectedDay && worker.availability[selectedDay] && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-teal-700" />
                        2. Select Start Time ({selectedDay})
                      </label>
                      {loadingSlots && (
                        <span className="text-xs font-medium text-teal-700">
                          Checking schedule...
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {worker.availability[selectedDay].map((slot) => {
                        const isBooked = bookedSlots.includes(slot.trim());
                        const isSelected = selectedTimeSlot === slot;

                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() => !isBooked && setSelectedTimeSlot(slot)}
                            className={`py-3 px-3 rounded-xl text-sm font-semibold transition-all border flex flex-col items-center justify-center ${
                              isBooked
                                ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                                : isSelected
                                ? 'bg-teal-800 border-teal-800 text-white shadow-md shadow-teal-900/15'
                                : 'bg-white border-stone-200 text-stone-700 hover:border-teal-700 hover:bg-teal-50/50'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                              {slot}
                            </span>
                            {isBooked && (
                              <span className="text-[10px] font-medium uppercase tracking-wide text-stone-500 bg-stone-200/80 px-2 py-0.5 rounded-full mt-1">
                                Booked
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedDay &&
                  (!worker.availability[selectedDay] ||
                    worker.availability[selectedDay].length === 0) && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
                      {worker.full_name} does not take bookings on <strong>{selectedDay}s</strong>. Please pick another date.
                    </div>
                  )}

                {/* Step 3: Duration Stepper */}
                {selectedTimeSlot && (
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 block">
                      3. Estimated Duration (Hours)
                    </label>
                    <div className="flex items-center justify-between bg-[#FAF8F5] border border-stone-200 rounded-2xl p-3">
                      <span className="text-sm font-medium text-stone-700 pl-1">
                        How many hours do you need?
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setHours((h) => Math.max(1, h - 1))}
                          disabled={hours <= 1}
                          className="w-9 h-9 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-700 disabled:opacity-40 transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-bold text-stone-900 tabular-nums">
                          {hours}h
                        </span>
                        <button
                          type="button"
                          onClick={() => setHours((h) => Math.min(12, h + 1))}
                          disabled={hours >= 12}
                          className="w-9 h-9 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-700 disabled:opacity-40 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Receipt Summary */}
                {selectedTimeSlot && (
                  <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-stone-500">
                        Service Rate (₹{worker.hourly_rate} × {hours} {hours === 1 ? 'hr' : 'hrs'})
                      </span>
                      <span className="font-semibold text-stone-800 tabular-nums">
                        ₹{totalCost}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-stone-500">Schedule</span>
                      <span className="font-medium text-stone-800">
                        {selectedDate} at {selectedTimeSlot}
                      </span>
                    </div>
                    <div className="border-t border-stone-200 pt-3 flex items-center justify-between">
                      <span className="font-bold text-stone-900 flex items-center gap-1.5">
                        <IndianRupee className="w-4 h-4 text-teal-700" />
                        Total Payable
                      </span>
                      <span className="text-2xl font-extrabold text-teal-800 tabular-nums">
                        ₹{totalCost}
                      </span>
                    </div>
                  </div>
                )}

                {/* CTA */}
                {selectedTimeSlot && (
                  <div className="space-y-2.5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={handleBooking}
                      disabled={loading}
                      className="w-full py-4 rounded-2xl bg-teal-800 hover:bg-teal-900 text-white font-semibold shadow-lg shadow-teal-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-5 h-5" />
                      {loading ? 'Preparing Checkout...' : `Confirm & Pay ₹${totalCost}`}
                    </motion.button>
                    <p className="text-center text-xs text-stone-400">
                      Protected checkout powered by Razorpay • Instant slot reservation
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};