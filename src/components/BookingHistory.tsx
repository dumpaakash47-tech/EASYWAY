import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  IndianRupee,
  Phone,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';

interface BookingRecord {
  id: string;
  booking_date: string;
  time_slot: string;
  hours: number;
  total_cost: number;
  status: string;
  payment_status: string;
  worker?: {
    full_name: string;
    category: string;
    phone: string;
  } | null;
}

interface BookingHistoryProps {
  onBack: () => void;
}

const formatDisplayDate = (dateStr: string) => {
  try {
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
};

export const BookingHistory = ({ onBack }: BookingHistoryProps) => {
  const { user } = useAuth();
  const [customerBookings, setCustomerBookings] = useState<BookingRecord[]>([]);
  const [workerJobs, setWorkerJobs] = useState<BookingRecord[]>([]);
  const [isWorker, setIsWorker] = useState(false);
  const [tab, setTab] = useState<'customer' | 'worker'>('customer');
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const loadBookings = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        const { data: myBookings, error: custErr } = await supabase
          .from('bookings')
          .select(
            'id, booking_date, time_slot, hours, total_cost, status, payment_status, worker:workers(full_name, category, phone)'
          )
          .eq('customer_id', user.id)
          .order('booking_date', { ascending: false });

        if (custErr) throw custErr;
        setCustomerBookings((myBookings as unknown as BookingRecord[]) || []);

        const { data: workerProfile } = await supabase
          .from('workers')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle();

        if (workerProfile?.id) {
          setIsWorker(true);
          const { data: jobs, error: jobErr } = await supabase
            .from('bookings')
            .select(
              'id, booking_date, time_slot, hours, total_cost, status, payment_status'
            )
            .eq('worker_id', workerProfile.id)
            .order('booking_date', { ascending: false });

          if (!jobErr && jobs) {
            setWorkerJobs(jobs as BookingRecord[]);
          }
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [user]);

  const activeList = tab === 'customer' ? customerBookings : workerJobs;
  const filteredBookings = activeList.filter((b) => {
    if (filter === 'confirmed') return b.status === 'confirmed';
    if (filter === 'cancelled') return b.status === 'cancelled' || b.status === 'pending';
    return true;
  });

  const renderStatusBadge = (status: string, paymentStatus: string) => {
    if (status === 'confirmed' && paymentStatus === 'paid') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Confirmed • Paid
        </span>
      );
    }
    if (status === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
          <XCircle className="w-3.5 h-3.5 text-red-600" />
          Cancelled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
        <span className="capitalize">
          {status} ({paymentStatus})
        </span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200/90">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-teal-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>

          <span className="text-xs font-semibold text-stone-500">
            {filteredBookings.length}{' '}
            {filteredBookings.length === 1 ? 'record' : 'records'}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Page Heading */}
        <div className="mb-7">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Booking History
          </h1>
          <p className="text-sm text-stone-500 mt-1">
            Track your scheduled home visits, payment receipts, and assigned professionals.
          </p>
        </div>

        {/* Controls Bar: Role Tabs (if Worker) + Status Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          {isWorker ? (
            <div className="inline-flex p-1 rounded-2xl bg-white border border-stone-200 shadow-2xs self-start">
              <button
                type="button"
                onClick={() => setTab('customer')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  tab === 'customer'
                    ? 'bg-teal-800 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                My Bookings ({customerBookings.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('worker')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  tab === 'worker'
                    ? 'bg-teal-800 text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Worker Jobs ({workerJobs.length})
              </button>
            </div>
          ) : (
            <div />
          )}

          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'confirmed', label: 'Confirmed' },
              { key: 'cancelled', label: 'Cancelled / Pending' },
            ].map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key as 'all' | 'confirmed' | 'cancelled')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-stone-900 border-stone-900 text-white'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-stone-500">Loading your bookings...</p>
          </div>
        ) : errorMsg ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-sm font-medium text-red-700">
            {errorMsg}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center max-w-lg mx-auto shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-stone-200 text-stone-500 flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-1">No bookings found</h3>
            <p className="text-sm text-stone-500">
              {filter === 'all'
                ? 'Your confirmed and past service appointments will appear here.'
                : 'No bookings match the selected status filter.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking, index) => {
              const workerName = booking.worker?.full_name || 'Service Worker';
              const rawCategory = booking.worker?.category || 'Service Booking';
              const CategorySymbol = getCategorySymbol(rawCategory);
              const cleanCategory = formatCategoryLabel(rawCategory);
              const initials = workerName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.25) }}
                  className="bg-white rounded-3xl p-6 border border-stone-200 hover:border-stone-300 shadow-2xs transition-all"
                >
                  {/* Top Row: Identity + Status */}
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    {tab === 'customer' ? (
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-teal-800 text-amber-50 font-bold text-sm flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-stone-900 tracking-tight">
                            {workerName}
                          </h3>
                          <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF8F5] text-stone-700 border border-stone-200">
                            <CategorySymbol className="w-3.5 h-3.5 shrink-0" />
                            {cleanCategory}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center shrink-0">
                          <UserCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-stone-900 tracking-tight">
                            Client Service Appointment
                          </h3>
                          <p className="text-xs font-medium text-stone-400 mt-0.5 font-mono">
                            Ref #{booking.id.slice(0, 8).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    )}

                    {renderStatusBadge(booking.status, booking.payment_status)}
                  </div>

                  {/* Metadata Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-stone-100">
                    <div className="bg-[#FAF8F5] rounded-2xl px-3.5 py-2.5 border border-stone-200/70">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1 mb-0.5">
                        <Calendar className="w-3 h-3 text-teal-700" />
                        Date
                      </div>
                      <div className="text-sm font-semibold text-stone-800">
                        {formatDisplayDate(booking.booking_date)}
                      </div>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-2xl px-3.5 py-2.5 border border-stone-200/70">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1 mb-0.5">
                        <Clock className="w-3 h-3 text-teal-700" />
                        Time & Duration
                      </div>
                      <div className="text-sm font-semibold text-stone-800">
                        {booking.time_slot} • {booking.hours} {booking.hours === 1 ? 'hr' : 'hrs'}
                      </div>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-2xl px-3.5 py-2.5 border border-stone-200/70">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1 mb-0.5">
                        <IndianRupee className="w-3 h-3 text-teal-700" />
                        Total Amount
                      </div>
                      <div className="text-sm font-extrabold text-teal-800 tabular-nums">
                        ₹{booking.total_cost}
                      </div>
                    </div>

                    {tab === 'customer' && booking.worker?.phone && booking.status === 'confirmed' ? (
                      <div className="bg-[#FAF8F5] rounded-2xl px-3.5 py-2.5 border border-stone-200/70">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1 mb-0.5">
                          <Phone className="w-3 h-3 text-teal-700" />
                          Contact Pro
                        </div>
                        <a
                          href={`tel:${booking.worker.phone}`}
                          className="text-sm font-semibold text-teal-800 hover:underline block truncate"
                        >
                          {booking.worker.phone}
                        </a>
                      </div>
                    ) : (
                      <div className="bg-[#FAF8F5] rounded-2xl px-3.5 py-2.5 border border-stone-200/70">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 mb-0.5">
                          Booking Ref
                        </div>
                        <div className="text-sm font-mono font-medium text-stone-600">
                          #{booking.id.slice(0, 8).toUpperCase()}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};