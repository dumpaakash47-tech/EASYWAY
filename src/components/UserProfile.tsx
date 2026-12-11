import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Home,
  Hash,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Calendar,
  Clock,
  IndianRupee,
  XCircle,
  AlertCircle,
  UserCheck,
  Minus,
  Plus,
  Check,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';

interface WorkerSummary {
  id: string;
  full_name: string;
  category: string;
  phone: string;
  hourly_rate: number;
  availability: Record<string, string[]>;
}

interface BookingRecord {
  id: string;
  booking_date: string;
  time_slot: string;
  hours: number;
  total_cost: number;
  status: string;
  payment_status: string;
  worker?: WorkerSummary | null;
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

export const UserProfile = () => {
  const { user, signOut } = useAuth();

  // Personal details state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedToast, setProfileSavedToast] = useState(false);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
    locality: '',
    address: '',
    pincode: '',
  });

  // Bookings & history state
  const [customerBookings, setCustomerBookings] = useState<BookingRecord[]>([]);
  const [workerJobs, setWorkerJobs] = useState<BookingRecord[]>([]);
  const [isWorker, setIsWorker] = useState(false);
  const [tab, setTab] = useState<'customer' | 'worker'>('customer');
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Edit / Reschedule booking modal state
  const [editingBooking, setEditingBooking] = useState<BookingRecord | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editDay, setEditDay] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editHours, setEditHours] = useState(1);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [updatingBooking, setUpdatingBooking] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const meta = user.user_metadata || {};
    setProfileForm({
      full_name: meta.full_name || '',
      phone: meta.phone || '',
      locality: meta.locality || '',
      address: meta.address || '',
      pincode: meta.pincode || '',
    });
  }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    setLoadingBookings(true);
    setErrorMsg(null);

    try {
      const { data: myBookings, error: custErr } = await supabase
        .from('bookings')
        .select(
          'id, booking_date, time_slot, hours, total_cost, status, payment_status, worker:workers(id, full_name, category, phone, hourly_rate, availability)'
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
          .select('id, booking_date, time_slot, hours, total_cost, status, payment_status')
          .eq('worker_id', workerProfile.id)
          .order('booking_date', { ascending: false });

        if (!jobErr && jobs) {
          setWorkerJobs(jobs as BookingRecord[]);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load booking history');
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [user]);

  useEffect(() => {
    if (!editingBooking?.worker?.id || !editDate) {
      setBookedSlots([]);
      return;
    }

    let active = true;
    const fetchSlots = async () => {
      setLoadingSlots(true);
      const { data, error } = await supabase.rpc('get_booked_slots', {
        p_worker_id: editingBooking.worker!.id,
        p_date: editDate,
      });

      if (active) {
        if (!error && Array.isArray(data)) {
          const taken = data.map((row: { time_slot: string }) => row.time_slot.trim());
          const filtered =
            editDate === editingBooking.booking_date
              ? taken.filter((s) => s !== editingBooking.time_slot.trim())
              : taken;
          setBookedSlots(filtered);
        } else {
          setBookedSlots([]);
        }
        setLoadingSlots(false);
      }
    };

    fetchSlots();
    return () => {
      active = false;
    };
  }, [editingBooking, editDate]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || savingProfile) return;
    setSavingProfile(true);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: profileForm.full_name.trim(),
          phone: profileForm.phone.trim(),
          locality: profileForm.locality.trim(),
          address: profileForm.address.trim(),
          pincode: profileForm.pincode.trim(),
        },
      });

      if (error) throw error;

      setIsEditingProfile(false);
      setProfileSavedToast(true);
      setTimeout(() => setProfileSavedToast(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile details');
    } finally {
      setSavingProfile(false);
    }
  };

  const openEditBookingModal = (booking: BookingRecord) => {
    setEditingBooking(booking);
    setEditDate(booking.booking_date);
    const parsedDate = new Date(`${booking.booking_date}T00:00:00`);
    setEditDay(parsedDate.toLocaleDateString('en-US', { weekday: 'long' }));
    setEditSlot(booking.time_slot.trim());
    setEditHours(booking.hours || 1);
  };

  const handleUpdateBooking = async () => {
    if (!editingBooking || !editDate || !editSlot || updatingBooking) return;
    setUpdatingBooking(true);

    try {
      const hourlyRate = editingBooking.worker?.hourly_rate || 0;
      const updatedTotal = hourlyRate > 0 ? editHours * hourlyRate : editingBooking.total_cost;

      const { error } = await supabase
        .from('bookings')
        .update({
          booking_date: editDate,
          time_slot: editSlot.trim(),
          hours: editHours,
          total_cost: updatedTotal,
        })
        .eq('id', editingBooking.id);

      if (error) throw error;

      await loadBookings();
      setEditingBooking(null);
    } catch (err: any) {
      alert(err.message || 'Failed to update booking');
    } finally {
      setUpdatingBooking(false);
    }
  };

  const handleCancelBooking = async (booking: BookingRecord) => {
    const proName = booking.worker?.full_name || 'this professional';
    if (!confirm(`Cancel your booking with ${proName} on ${formatDisplayDate(booking.booking_date)}?`)) {
      return;
    }

    setCancellingId(booking.id);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', booking.id);

      if (error) throw error;
      await loadBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const displayName = profileForm.full_name || user?.email?.split('@')[0] || 'EasyWay Member';
  const avatarInitials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      })
    : '2026';

  const confirmedCount = customerBookings.filter((b) => b.status === 'confirmed').length;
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
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* SECTION 1: USER DETAILS & LOGOUT */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-stone-200/80">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-teal-800 text-amber-50 font-extrabold text-xl flex items-center justify-center shadow-xs shrink-0">
              {avatarInitials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200/80">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Account
                </span>
              </div>
              <p className="text-sm text-stone-500 mt-0.5">
                {user?.email} • Member since {memberSince}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            {profileSavedToast && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Details saved
              </span>
            )}

            {!isEditingProfile && (
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-teal-50 border border-stone-200 hover:border-teal-200 text-stone-800 hover:text-teal-900 text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4 text-teal-700" />
                Edit Details
              </button>
            )}

            <button
              type="button"
              onClick={() => signOut()}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 text-stone-700 hover:text-red-700 text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Account Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Total Bookings
            </div>
            <div className="text-2xl font-extrabold text-stone-900 mt-1 tabular-nums">
              {customerBookings.length}
            </div>
          </div>
          <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Confirmed Visits
            </div>
            <div className="text-2xl font-extrabold text-teal-800 mt-1 tabular-nums">
              {confirmedCount}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Saved Locality
            </div>
            <div className="text-base font-bold text-stone-800 mt-1.5 truncate">
              {profileForm.locality || 'Not set yet'}
            </div>
          </div>
        </div>

        {/* View or Edit Personal Details */}
        {isEditingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={profileForm.full_name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, full_name: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Default Locality / Neighborhood
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Anna Nagar, Velachery, Avadi"
                    value={profileForm.locality}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, locality: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Pincode
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="600062"
                    value={profileForm.pincode}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, pincode: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Home / Service Address
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Door no., street name, apartment, landmark"
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, address: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Save Details'}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="text-xs font-semibold text-stone-400 flex items-center gap-1.5 mb-1">
                <Mail className="w-3.5 h-3.5 text-teal-700" />
                Email Address
              </div>
              <div className="font-semibold text-stone-800 truncate">{user?.email || '—'}</div>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="text-xs font-semibold text-stone-400 flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-teal-700" />
                Phone Number
              </div>
              <div className="font-semibold text-stone-800">
                {profileForm.phone || <span className="text-stone-400 font-normal">Not added</span>}
              </div>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="text-xs font-semibold text-stone-400 flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-teal-700" />
                Locality & Pincode
              </div>
              <div className="font-semibold text-stone-800 truncate">
                {profileForm.locality || profileForm.pincode ? (
                  <>
                    {profileForm.locality}
                    {profileForm.locality && profileForm.pincode ? ' — ' : ''}
                    {profileForm.pincode}
                  </>
                ) : (
                  <span className="text-stone-400 font-normal">Not added</span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200/70">
              <div className="text-xs font-semibold text-stone-400 flex items-center gap-1.5 mb-1">
                <Home className="w-3.5 h-3.5 text-teal-700" />
                Saved Address
              </div>
              <div className="font-semibold text-stone-800">
                {profileForm.address || (
                  <span className="text-stone-400 font-normal">
                    Click &ldquo;Edit Details&rdquo; to save your home address for faster bookings.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.section>

      {/* SECTION 2: MANAGE BOOKINGS & BOOKING HISTORY */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-stone-900 tracking-tight">
              Your Bookings & History
            </h2>
            <p className="text-sm text-stone-500 mt-0.5">
              Reschedule upcoming appointments, cancel bookings, or review past service receipts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isWorker && (
              <div className="inline-flex p-1 rounded-2xl bg-white border border-stone-200 shadow-2xs mr-1">
                <button
                  type="button"
                  onClick={() => setTab('customer')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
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
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    tab === 'worker'
                      ? 'bg-teal-800 text-white shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Worker Jobs ({workerJobs.length})
                </button>
              </div>
            )}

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

        {loadingBookings ? (
          <div className="py-14 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-stone-500">Loading your booking history...</p>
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

              const canManage = tab === 'customer' && booking.status === 'confirmed';

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.25) }}
                  className="bg-white rounded-3xl p-6 border border-stone-200 hover:border-stone-300 shadow-2xs transition-all"
                >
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

                    <div className="flex flex-wrap items-center gap-2">
                      {renderStatusBadge(booking.status, booking.payment_status)}

                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditBookingModal(booking)}
                            className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100/80 border border-teal-200/80 text-teal-900 text-xs font-semibold transition-colors flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-teal-700" />
                            Update Booking
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCancelBooking(booking)}
                            disabled={cancellingId === booking.id}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 text-stone-600 hover:text-red-700 text-xs font-semibold transition-colors disabled:opacity-50"
                          >
                            {cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        </>
                      )}
                    </div>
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
      </section>

      {/* UPDATE / RESCHEDULE BOOKING MODAL */}
      <AnimatePresence>
        {editingBooking && (
          <div className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              className="bg-white rounded-3xl w-full max-w-lg border border-stone-200 shadow-2xl overflow-hidden"
            >
              <div className="bg-[#FAF8F5] border-b border-stone-200/80 px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-stone-900 tracking-tight">
                    Update Booking Schedule
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    With {editingBooking.worker?.full_name || 'Professional'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 border border-stone-200 text-stone-500 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal-700" />
                    Service Date
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setEditDate(e.target.value);
                      const d = new Date(`${e.target.value}T00:00:00`);
                      setEditDay(d.toLocaleDateString('en-US', { weekday: 'long' }));
                      setEditSlot('');
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 font-medium text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                  />
                </div>

                {editingBooking.worker?.availability && editDay && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-teal-700" />
                        Time Slot ({editDay})
                      </label>
                      {loadingSlots && (
                        <span className="text-xs font-medium text-teal-700">Checking slots...</span>
                      )}
                    </div>

                    {(editingBooking.worker.availability[editDay] || []).length > 0 ? (
                      <div className="grid grid-cols-3 gap-2">
                        {editingBooking.worker.availability[editDay].map((slot) => {
                          const isBooked = bookedSlots.includes(slot.trim());
                          const isSelected = editSlot === slot.trim();
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => !isBooked && setEditSlot(slot.trim())}
                              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                                isBooked
                                  ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-teal-800 border-teal-800 text-white shadow-2xs'
                                  : 'bg-white border-stone-200 text-stone-700 hover:border-teal-700'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                        Not available on <strong>{editDay}s</strong>. Please pick another date.
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 block">
                    Duration (Hours)
                  </label>
                  <div className="flex items-center justify-between bg-[#FAF8F5] border border-stone-200 rounded-2xl p-3">
                    <span className="text-sm font-medium text-stone-700 pl-1">
                      Booked Hours
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditHours((h) => Math.max(1, h - 1))}
                        disabled={editHours <= 1}
                        className="w-8 h-8 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-700 disabled:opacity-40"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-bold text-stone-900 tabular-nums">
                        {editHours}h
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditHours((h) => Math.min(12, h + 1))}
                        disabled={editHours >= 12}
                        className="w-8 h-8 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-stone-700 hover:border-teal-700 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {editingBooking.worker?.hourly_rate ? (
                  <div className="bg-[#FAF8F5] rounded-2xl px-4 py-3 border border-stone-200 flex items-center justify-between text-sm">
                    <span className="text-stone-600">Updated Total</span>
                    <span className="text-lg font-extrabold text-teal-800 tabular-nums">
                      ₹{editHours * editingBooking.worker.hourly_rate}
                    </span>
                  </div>
                ) : null}

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingBooking(null)}
                    className="px-5 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={handleUpdateBooking}
                    disabled={!editDate || !editSlot || updatingBooking}
                    className="flex-1 py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {updatingBooking ? 'Saving Changes...' : 'Save Booking Changes'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};