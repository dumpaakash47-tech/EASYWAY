import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, IndianRupeeIcon, Calendar, IndianRupee } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { LocationPicker } from './LocationPicker';

const categories = [
  '⚡ Electrician',
  '🚰 Plumber',
  '❄️ AC Repair Technician',
  '🛠️ Carpenter',
  '🎨 Painter',
  '🧰 Mechanic',
  '🧹 Cleaner',
  '📺 Appliance Repair',
  '🔧 Technician',
  '➕ Not Related to Above Works',
];

const timeSlots = ['9AM', '12PM', '3PM', '6PM', '9PM'];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface WorkerRegistrationProps {
  onBack: () => void;
}

export const WorkerRegistration = ({ onBack }: WorkerRegistrationProps) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    category: '',
    customCategory: '',
    locality: '',
    address: '',
    pincode: '',
    workDescription: '',
    hourlyRate: '',
    latitude: null as number | null,
    longitude: null as number | null,
  });

  const [availability, setAvailability] = useState<Record<string, string[]>>({});

  const toggleTimeSlot = (day: string, slot: string) => {
    setAvailability((prev) => {
      const daySlots = prev[day] || [];
      if (daySlots.includes(slot)) {
        return { ...prev, [day]: daySlots.filter((s) => s !== slot) };
      } else {
        return { ...prev, [day]: [...daySlots, slot] };
      }
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const category = formData.category === '➕ Not Related to Above Works'
        ? formData.customCategory
        : formData.category;

      const { error } = await supabase.from('workers').insert({
        user_id: user?.id || null,
        full_name: formData.fullName,
        phone: formData.phone,
        category,
        locality: formData.locality,
        address: formData.address,
        pincode: formData.pincode,
        work_description: formData.workDescription,
        hourly_rate: parseFloat(formData.hourlyRate) || 0,
        latitude: formData.latitude,
        longitude: formData.longitude,
        availability,
      });

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => onBack(), 2000);
    } catch (error: any) {
      alert(error.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
            <motion.div
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5 }}
            >
              <svg className="w-12 h-12 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </motion.div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Registration Successful!</h2>
          <p className="text-gray-400">Redirecting back...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-2 text-white hover:text-cyan-400 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Register as a Worker</h1>
            <div className="flex gap-2 mt-4">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`flex-1 h-2 rounded-full transition-all ${
                    s <= step ? 'bg-cyan-500' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
          </div>

          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-semibold text-white mb-4">Choose Your Work</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <motion.button
                    key={cat}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`p-4 rounded-xl text-left transition-all ${
                      formData.category === cat
                        ? 'bg-cyan-500/20 border-2 border-cyan-500'
                        : 'bg-white/5 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-white font-medium">{cat}</span>
                  </motion.button>
                ))}
              </div>
              {formData.category === '➕ Not Related to Above Works' && (
                <input
                  type="text"
                  placeholder="Enter your work category"
                  value={formData.customCategory}
                  onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              )}
              <button
                onClick={() => setStep(2)}
                disabled={!formData.category || (formData.category === '➕ Not Related to Above Works' && !formData.customCategory)}
                className="w-full py-3 rounded-xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-semibold text-white mb-4">Enter Your Details</h2>
              <input
                type="text"
                placeholder="👤 Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="tel"
                placeholder="📞 Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="text"
                placeholder="📍 Locality"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="text"
                placeholder="🏠 Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <input
                type="text"
                placeholder="📮 Pincode"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <textarea
                placeholder="🛠️ Work Description"
                value={formData.workDescription}
                onChange={(e) => setFormData({ ...formData, workDescription: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 min-h-[100px]"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl bg-white/5 text-white font-semibold hover:bg-white/10 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!formData.fullName || !formData.phone || !formData.locality || !formData.address || !formData.pincode || !formData.workDescription}
                  className="flex-1 py-3 rounded-xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                <MapPin className="w-6 h-6 inline mr-2" />
                Pin Your Location
              </h2>
              <LocationPicker
                onLocationSelect={(lat, lng) => {
                  setFormData({ ...formData, latitude: lat, longitude: lng });
                }}
              />
              <div className="mt-4">
                <label className="text-white font-medium mb-2 block flex items-center gap-2">
                  <IndianRupee className="w-5 h-5" />
                  Hourly Rate (₹)
                </label>
                <input
                  type="number"
                  placeholder="Enter your hourly rate"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 rounded-xl bg-white/5 text-white font-semibold hover:bg-white/10 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!formData.latitude || !formData.longitude || !formData.hourlyRate}
                  className="flex-1 py-3 rounded-xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-6 h-6" />
                Set Your Availability
              </h2>
              <div className="space-y-3">
                {days.map((day) => (
                  <div key={day} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <h3 className="text-white font-medium mb-3">{day}</h3>
                    <div className="flex flex-wrap gap-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => toggleTimeSlot(day, slot)}
                          className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            availability[day]?.includes(slot)
                              ? 'bg-cyan-500 text-white'
                              : 'bg-white/10 text-gray-400 hover:bg-white/20'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 py-3 rounded-xl bg-white/5 text-white font-semibold hover:bg-white/10 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold hover:shadow-xl hover:shadow-green-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Registering...' : 'Complete Registration'}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
