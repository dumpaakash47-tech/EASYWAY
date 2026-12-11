import { useState, useEffect } from 'react';
import {
  Shield,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Phone,
  MapPin,
  IndianRupee,
  Calendar,
  ArrowLeft,
  UserCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';

interface WorkerRecord {
  id: string;
  user_id: string;
  full_name: string;
  category: string;
  phone: string;
  hourly_rate: number;
  locality: string;
  experience?: number;
  bio?: string;
  is_verified: boolean;
  created_at?: string;
}

interface AdminBookingRecord {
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
  } | null;
}

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel = ({ onBack }: AdminPanelProps) => {
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [bookings, setBookings] = useState<AdminBookingRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'verified' | 'bookings'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [workersRes, bookingsRes] = await Promise.all([
        supabase
          .from('workers')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('bookings')
          .select(
            'id, booking_date, time_slot, hours, total_cost, status, payment_status, worker:workers(full_name, category)'
          )
          .order('booking_date', { ascending: false })
          .limit(50),
      ]);

      if (workersRes.error) throw workersRes.error;
      if (bookingsRes.error) throw bookingsRes.error;

      setWorkers((workersRes.data as WorkerRecord[]) || []);
      setBookings((bookingsRes.data as unknown as AdminBookingRecord[]) || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleToggleVerification = async (worker: WorkerRecord, nextStatus: boolean) => {
    setUpdatingId(worker.id);
    try {
      const { error } = await supabase
        .from('workers')
        .update({ is_verified: nextStatus })
        .eq('id', worker.id);

      if (error) throw error;

      setWorkers((prev) =>
        prev.map((w) => (w.id === worker.id ? { ...w, is_verified: nextStatus } : w))
      );
    } catch (err: any) {
      alert(err?.message || 'Failed to update worker verification status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRejectWorker = async (worker: WorkerRecord) => {
    if (!confirm(`Reject and remove ${worker.full_name}'s worker application?`)) {
      return;
    }

    setUpdatingId(worker.id);
    try {
      const { error } = await supabase.from('workers').delete().eq('id', worker.id);
      if (error) throw error;
      setWorkers((prev) => prev.filter((w) => w.id !== worker.id));
    } catch (err: any) {
      alert(err?.message || 'Failed to remove worker record.');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingWorkers = workers.filter((w) => !w.is_verified);
  const verifiedWorkers = workers.filter((w) => w.is_verified);

  const displayedWorkers = (activeTab === 'pending' ? pendingWorkers : verifiedWorkers).filter(
    (w) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        w.full_name.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        (w.locality || '').toLowerCase().includes(q) ||
        (w.phone || '').includes(q)
      );
    }
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-teal-800 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Search
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                Admin Verification & Oversight
              </h1>
              <p className="text-sm text-stone-500">
                Approve new service professionals before their profiles appear publicly.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-2 shadow-2xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Pending Approval
          </div>
          <div className="text-3xl font-extrabold text-stone-900 mt-1 tabular-nums">
            {pendingWorkers.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5" />
            Verified Active Pros
          </div>
          <div className="text-3xl font-extrabold text-teal-800 mt-1 tabular-nums">
            {verifiedWorkers.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            Recent Bookings
          </div>
          <div className="text-3xl font-extrabold text-stone-900 mt-1 tabular-nums">
            {bookings.length}
          </div>
        </div>
      </div>

      {/* Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-white border border-stone-200 shadow-2xs self-start">
          <button
            type="button"
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'pending'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Pending Review ({pendingWorkers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('verified')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'verified'
                ? 'bg-teal-800 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Verified Workers ({verifiedWorkers.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'bookings'
                ? 'bg-stone-900 text-white shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            All Bookings ({bookings.length})
          </button>
        </div>

        {activeTab !== 'bookings' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter name, trade, locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-teal-700"
            />
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-stone-500 font-medium">Loading platform records...</p>
        </div>
      ) : activeTab === 'bookings' ? (
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 px-5 font-semibold">Ref</th>
                  <th className="py-3.5 px-5 font-semibold">Professional</th>
                  <th className="py-3.5 px-5 font-semibold">Date & Slot</th>
                  <th className="py-3.5 px-5 font-semibold">Amount</th>
                  <th className="py-3.5 px-5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-stone-400">
                      No bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAF8F5]/60">
                      <td className="py-3.5 px-5 font-mono text-xs text-stone-500">
                        #{b.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-stone-900">
                        {b.worker?.full_name || '—'}
                        {b.worker?.category && (
                          <span className="block text-xs font-normal text-stone-500">
                            {formatCategoryLabel(b.worker.category)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-stone-700">
                        {b.booking_date} • {b.time_slot} ({b.hours}h)
                      </td>
                      <td className="py-3.5 px-5 font-bold text-teal-800 tabular-nums">
                        ₹{b.total_cost}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                            b.payment_status === 'paid'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : b.status === 'cancelled'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {b.status} • {b.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : displayedWorkers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center max-w-md mx-auto">
          <CheckCircle2 className="w-10 h-10 text-teal-700 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-stone-900">
            {activeTab === 'pending' ? 'No pending applications' : 'No verified workers found'}
          </h3>
          <p className="text-sm text-stone-500 mt-1">
            {activeTab === 'pending'
              ? 'All submitted worker registrations have been reviewed.'
              : 'Approve pending applications to list professionals in public search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedWorkers.map((worker) => {
            const CategorySymbol = getCategorySymbol(worker.category);
            const isBusy = updatingId === worker.id;

            return (
              <div
                key={worker.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-2xs flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-stone-900">{worker.full_name}</h3>
                      <span className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FAF8F5] text-stone-700 border border-stone-200">
                        <CategorySymbol className="w-3.5 h-3.5" />
                        {formatCategoryLabel(worker.category)}
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        worker.is_verified
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {worker.is_verified ? 'Verified Live' : 'Pending Review'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-stone-200/70">
                      <span className="text-stone-400 flex items-center gap-1">
                        <IndianRupee className="w-3 h-3 text-teal-700" /> Rate
                      </span>
                      <span className="font-bold text-stone-800 mt-0.5 block">
                        ₹{worker.hourly_rate}/hr
                      </span>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-stone-200/70">
                      <span className="text-stone-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-teal-700" /> Locality
                      </span>
                      <span className="font-bold text-stone-800 mt-0.5 block truncate">
                        {worker.locality || '—'}
                      </span>
                    </div>

                    <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-stone-200/70">
                      <span className="text-stone-400 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-teal-700" /> Phone
                      </span>
                      <span className="font-bold text-stone-800 mt-0.5 block truncate">
                        {worker.phone || '—'}
                      </span>
                    </div>
                  </div>

                  {worker.bio && (
                    <p className="text-xs text-stone-600 bg-[#FAF8F5] rounded-xl p-3 border border-stone-200/60">
                      {worker.bio}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-stone-100">
                  {!worker.is_verified ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleVerification(worker, true)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isBusy ? 'Approving...' : 'Approve & Publish'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRejectWorker(worker)}
                        className="py-2.5 px-4 rounded-xl bg-white hover:bg-red-50 border border-stone-200 hover:border-red-200 text-stone-600 hover:text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleVerification(worker, false)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#FAF8F5] hover:bg-amber-50 border border-stone-200 hover:border-amber-200 text-stone-700 hover:text-amber-900 text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {isBusy ? 'Updating...' : 'Unpublish / Move Back to Pending'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};