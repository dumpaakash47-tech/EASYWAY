import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  MapPin,
  IndianRupee,
  Clock,
  ShieldCheck,
  Navigation,
  Briefcase,
  AlertCircle,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';
import { BookingModal } from './BookingModal';

export interface Worker {
  id: string;
  user_id: string;
  full_name: string;
  category: string;
  phone: string;
  hourly_rate: number;
  locality: string;
  experience?: number;
  bio?: string;
  availability?: string[];
  latitude?: number | null;
  longitude?: number | null;
  is_verified: boolean;
  created_at?: string;
}

interface WorkerSearchProps {
  onBack?: () => void;
}

const DEFAULT_CATEGORIES = [
  'plumber',
  'electrician',
  'carpenter',
  'cleaner',
  'appliance_repair',
  'painter',
];

const calculateDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

export const WorkerSearch = ({ onBack: _onBack }: WorkerSearchProps) => {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'rate_asc' | 'exp_desc' | 'nearest'>('newest');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  useEffect(() => {
    const fetchVerifiedWorkers = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const { data, error } = await supabase
          .from('workers')
          .select('*')
          .eq('is_verified', true)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setWorkers((data as Worker[]) || []);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load verified professionals right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchVerifiedWorkers();
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setSortBy('nearest');
        setLocating(false);
      },
      () => {
        alert('Could not access your location. Please allow location permissions in your browser.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const availableCategories = useMemo(() => {
    const merged = new Set<string>(DEFAULT_CATEGORIES);
    workers.forEach((w) => {
      if (w.category) merged.add(w.category);
    });
    return Array.from(merged);
  }, [workers]);

  const filteredWorkers = useMemo(() => {
    const enriched = workers.map((w) => {
      const distanceKm =
        userCoords && w.latitude != null && w.longitude != null
          ? calculateDistanceKm(userCoords.lat, userCoords.lng, w.latitude, w.longitude)
          : null;
      return { ...w, distanceKm };
    });

    const filtered = enriched.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        w.full_name.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        formatCategoryLabel(w.category).toLowerCase().includes(q) ||
        (w.locality || '').toLowerCase().includes(q) ||
        (w.bio || '').toLowerCase().includes(q)
      );
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'rate_asc') {
        return Number(a.hourly_rate) - Number(b.hourly_rate);
      }
      if (sortBy === 'exp_desc') {
        return Number(b.experience || 0) - Number(a.experience || 0);
      }
      if (sortBy === 'nearest') {
        if (a.distanceKm != null && b.distanceKm != null) {
          return a.distanceKm - b.distanceKm;
        }
        if (a.distanceKm != null) return -1;
        if (b.distanceKm != null) return 1;
      }
      return 0;
    });
  }, [workers, selectedCategory, searchQuery, sortBy, userCoords]);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Hero Search Card */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              Admin-Verified Professionals Only
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight mt-1">
              Find a trusted local specialist
            </h1>
          </div>

          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className={`self-start sm:self-auto px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-2 ${
              userCoords
                ? 'bg-teal-50 border-teal-200 text-teal-900'
                : 'bg-[#FAF8F5] hover:bg-stone-100 border-stone-200 text-stone-700'
            }`}
          >
            <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-pulse text-teal-700' : 'text-teal-700'}`} />
            {locating
              ? 'Locating...'
              : userCoords
              ? 'Sorted by Nearest'
              : 'Use My Location'}
          </button>
        </div>

        {/* Search & Sort Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by trade, locality (e.g. Avadi, Anna Nagar), or specialist name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-4 relative">
            <SlidersHorizontal className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#FAF8F5] border border-stone-300 text-sm font-semibold text-stone-800 focus:outline-none focus:bg-white focus:border-teal-700"
            >
              <option value="newest">Sort: Recently Verified</option>
              <option value="rate_asc">Sort: Hourly Rate (Low to High)</option>
              <option value="exp_desc">Sort: Most Experienced</option>
              {userCoords && <option value="nearest">Sort: Nearest to Me</option>}
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 border transition-all ${
              selectedCategory === 'all'
                ? 'bg-teal-800 text-white border-teal-800 shadow-2xs'
                : 'bg-[#FAF8F5] text-stone-600 border-stone-200 hover:border-stone-300'
            }`}
          >
            All Services
          </button>

          {availableCategories.map((category) => {
            const SymbolIcon = getCategorySymbol(category);
            const active = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold shrink-0 border transition-all ${
                  active
                    ? 'bg-teal-800 text-white border-teal-800 shadow-2xs'
                    : 'bg-[#FAF8F5] text-stone-700 border-stone-200 hover:border-stone-300'
                }`}
              >
                <SymbolIcon className={`w-3.5 h-3.5 ${active ? 'text-amber-200' : ''}`} />
                {formatCategoryLabel(category)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-stone-500">Loading verified specialists...</p>
        </div>
      ) : filteredWorkers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF8F5] border border-stone-200 text-stone-500 flex items-center justify-center mx-auto">
            <Search className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-extrabold text-stone-900">No matching professionals</h2>
          <p className="text-sm text-stone-500">
            Try clearing your search filters or switching to another service category.
          </p>
          {(searchQuery || selectedCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-xl bg-teal-800 text-white text-xs font-semibold hover:bg-teal-900 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWorkers.map((worker) => {
            const CategorySymbol = getCategorySymbol(worker.category);

            return (
              <article
                key={worker.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-2xs hover:shadow-md hover:border-stone-300 transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Verified Pro
                      </div>
                      <h2 className="text-lg font-extrabold text-stone-900 leading-snug">
                        {worker.full_name}
                      </h2>
                      <div className="inline-flex items-center gap-1.5 mt-1 text-xs font-semibold text-stone-600">
                        <CategorySymbol className="w-4 h-4" />
                        <span>{formatCategoryLabel(worker.category)}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 bg-[#FAF8F5] border border-stone-200 rounded-2xl px-3 py-2">
                      <div className="text-base font-extrabold text-teal-800 flex items-center justify-end tabular-nums">
                        <IndianRupee className="w-3.5 h-3.5" />
                        {worker.hourly_rate}
                      </div>
                      <span className="text-[11px] font-medium text-stone-400">per hour</span>
                    </div>
                  </div>

                  {/* Locality & Experience */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
                    <span className="inline-flex items-center gap-1 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-stone-200/80">
                      <MapPin className="w-3.5 h-3.5 text-teal-700" />
                      {worker.locality || 'Local Area'}
                      {worker.distanceKm != null && (
                        <strong className="text-teal-800 ml-1">({worker.distanceKm} km)</strong>
                      )}
                    </span>

                    {worker.experience != null && worker.experience > 0 && (
                      <span className="inline-flex items-center gap-1 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-stone-200/80">
                        <Briefcase className="w-3.5 h-3.5 text-teal-700" />
                        {worker.experience} {worker.experience === 1 ? 'yr' : 'yrs'} exp
                      </span>
                    )}
                  </div>

                  {/* Bio */}
                  {worker.bio && (
                    <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                      {worker.bio}
                    </p>
                  )}

                  {/* Availability Pills */}
                  {Array.isArray(worker.availability) && worker.availability.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <Clock className="w-3.5 h-3.5 text-stone-400 mr-0.5" />
                      {worker.availability.map((slot) => (
                        <span
                          key={slot}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-50/80 text-amber-900 border border-amber-200/70"
                        >
                          {slot}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Book CTA */}
                <button
                  type="button"
                  onClick={() => setSelectedWorker(worker)}
                  className="w-full py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-xs transition-colors"
                >
                  Book Appointment
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedWorker && (
        <BookingModal
          worker={selectedWorker}
          onClose={() => setSelectedWorker(null)}
        />
      )}
    </main>
  );
};