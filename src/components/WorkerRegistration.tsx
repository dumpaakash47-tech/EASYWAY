import { useState, useEffect } from 'react';
import {
  Briefcase,
  User,
  Phone,
  MapPin,
  IndianRupee,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getCategorySymbol, formatCategoryLabel } from './ServiceSymbols';

interface WorkerRegistrationProps {
  onBack: () => void;
}

interface ExistingWorkerProfile {
  id: string;
  full_name: string;
  category: string;
  phone: string;
  hourly_rate: number;
  locality: string;
  experience?: number;
  bio?: string;
  availability?: string[];
  is_verified: boolean;
}

const SERVICE_CATEGORIES = [
  'plumber',
  'electrician',
  'carpenter',
  'cleaner',
  'appliance_repair',
  'painter',
];

const AVAILABILITY_SLOTS = [
  'Morning (8 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 8 PM)',
];

export const WorkerRegistration = ({ onBack }: WorkerRegistrationProps) => {
  const { user } = useAuth();

  const [existingProfile, setExistingProfile] = useState<ExistingWorkerProfile | null>(null);
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [submittedPending, setSubmittedPending] = useState(false);

  const [fullName, setFullName] = useState(
    (user?.user_metadata?.full_name as string) || ''
  );
  const [category, setCategory] = useState<string>('plumber');
  const [phone, setPhone] = useState('');
  const [hourlyRate, setHourlyRate] = useState('350');
  const [experience, setExperience] = useState('2');
  const [locality, setLocality] = useState('');
  const [bio, setBio] = useState('');
  const [availability, setAvailability] = useState<string[]>([
    'Morning (8 AM – 12 PM)',
    'Afternoon (12 PM – 4 PM)',
  ]);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadExistingWorker = async () => {
      if (!user) {
        setCheckingExisting(false);
        return;
      }

      try {
        const { data } = await supabase
          .from('workers')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data) {
          setExistingProfile(data as ExistingWorkerProfile);
        }
      } finally {
        setCheckingExisting(false);
      }
    };

    loadExistingWorker();
  }, [user]);

  const toggleAvailability = (slot: string) => {
    setAvailability((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setLocating(false);
      },
      () => {
        setErrorMsg('Unable to read GPS coordinates. You can still submit with your locality name.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setErrorMsg(null);

    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    const numericRate = Number(hourlyRate);
    if (Number.isNaN(numericRate) || numericRate < 50) {
      setErrorMsg('Please enter a valid hourly rate (minimum ₹50/hr).');
      return;
    }

    if (availability.length === 0) {
      setErrorMsg('Please select at least one preferred working time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase
        .from('workers')
        .insert({
          user_id: user.id,
          full_name: fullName.trim(),
          category,
          phone: phone.trim(),
          hourly_rate: numericRate,
          locality: locality.trim(),
          experience: Number(experience) || 0,
          bio: bio.trim(),
          availability,
          latitude,
          longitude,
          is_verified: false,
        })
        .select()
        .single();

      if (error) throw error;

      setExistingProfile(data as ExistingWorkerProfile);
      setSubmittedPending(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit worker application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingExisting) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-teal-800 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-stone-500 font-medium">Checking registration status...</p>
      </main>
    );
  }

  if (submittedPending || existingProfile) {
    const isVerified = existingProfile?.is_verified ?? false;

    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xs space-y-6">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${
              isVerified
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="w-7 h-7" />
            ) : (
              <Clock className="w-7 h-7" />
            )}
          </div>

          <div className="space-y-2">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                isVerified
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {isVerified ? 'Verified & Published Live' : 'Pending Admin Verification'}
            </span>

            <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
              {isVerified
                ? 'Your professional profile is live!'
                : 'Application Submitted for Verification'}
            </h1>

            <p className="text-sm text-stone-600 leading-relaxed">
              {isVerified
                ? 'Customers in your area can now discover your profile and book time slots directly on EasyWay.'
                : 'Our team will review your profile details and activate your public listing within 24 hours.'}
            </p>
          </div>

          {existingProfile && (
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div>
                  <div className="font-bold text-stone-900">{existingProfile.full_name}</div>
                  <div className="text-xs text-stone-500">
                    {formatCategoryLabel(existingProfile.category)} • {existingProfile.locality}
                  </div>
                </div>
                <div className="text-right font-extrabold text-teal-800">
                  ₹{existingProfile.hourly_rate}/hr
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-stone-600">
                <div>
                  <span className="text-stone-400 block">Contact Phone</span>
                  <strong className="text-stone-800">{existingProfile.phone}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block">Experience</span>
                  <strong className="text-stone-800">
                    {existingProfile.experience ?? 0} years
                  </strong>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="w-full py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Service Marketplace
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-teal-800 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Search
        </button>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
          Register as a Service Professional
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Submit your trade details for manual verification before going live to local customers.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-6"
      >
        {errorMsg && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs font-medium text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Service Trade Picker */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2.5">
            Select Your Primary Trade
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {SERVICE_CATEGORIES.map((item) => {
              const SymbolIcon = getCategorySymbol(item);
              const selected = category === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-2.5 ${
                    selected
                      ? 'bg-teal-50/80 border-teal-700 text-teal-950 ring-2 ring-teal-700/15'
                      : 'bg-[#FAF8F5] border-stone-200 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <SymbolIcon className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold">{formatCategoryLabel(item)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Name & Phone */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. Karthik Subramanian"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Mobile Number (For Customer Calls)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                placeholder="e.g. 98400 12345"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>
        </div>

        {/* Hourly Rate & Experience */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Hourly Rate (₹ INR)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min={50}
                max={10000}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Years of Experience
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min={0}
                max={60}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>
          </div>
        </div>

        {/* Locality & Optional GPS Pin */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-stone-600">
            Service Locality / Area
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="e.g. Avadi, Ambattur, Anna Nagar"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
              />
            </div>

            <button
              type="button"
              onClick={handleCaptureLocation}
              disabled={locating}
              className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors ${
                latitude != null
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-[#FAF8F5] hover:bg-stone-100 border-stone-300 text-stone-700'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              {locating
                ? 'Detecting GPS...'
                : latitude != null
                ? 'GPS Pin Saved'
                : 'Add GPS Pin (Optional)'}
            </button>
          </div>
        </div>

        {/* Preferred Time Slots */}
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-2">
            Available Time Windows
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABILITY_SLOTS.map((slot) => {
              const active = availability.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleAvailability(slot)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-teal-800 text-white border-teal-800'
                      : 'bg-[#FAF8F5] text-stone-600 border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${active ? 'text-amber-200' : 'text-stone-400'}`} />
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bio / Skills */}
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1.5">
            Skills & Service Summary
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
            <textarea
              rows={3}
              required
              placeholder="Describe the repairs, installations, or maintenance work you specialize in..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-sm text-stone-900 focus:outline-none focus:bg-white focus:border-teal-700"
            />
          </div>
        </div>

        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            New registrations remain hidden from public search until an EasyWay administrator
            reviews and approves your profile.
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-md shadow-teal-900/15 transition-all disabled:opacity-50"
        >
          {submitting ? 'Submitting Application...' : 'Submit Profile for Verification'}
        </button>
      </form>
    </main>
  );
};