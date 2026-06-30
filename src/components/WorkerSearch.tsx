import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Phone, MapPin, IndianRupee, Navigation, IndianRupeeIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BookingModal } from './BookingModal';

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
  '➕ Other Services',
];

interface Worker {
  id: string;
  full_name: string;
  phone: string;
  category: string;
  locality: string;
  address: string;
  work_description: string;
  hourly_rate: number;
  latitude: number | null;
  longitude: number | null;
  availability: Record<string, string[]>;
}

interface WorkerSearchProps {
  onBack: () => void;
}

export const WorkerSearch = ({ onBack }: WorkerSearchProps) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [locality, setLocality] = useState('');
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<Worker[]>([]);
  const [localities, setLocalities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    const { data, error } = await supabase
      .from('workers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching workers:', error);
      return;
    }

    if (data) {
      setWorkers(data);
      const uniqueLocalities = Array.from(new Set(data.map((w) => w.locality)));
      setLocalities(uniqueLocalities);
    }
  };

  const handleSearch = () => {
    setLoading(true);
    const category = selectedCategory === '➕ Other Services' ? customCategory : selectedCategory;

    const filtered = workers.filter((worker) => {
      const matchesCategory = !category || worker.category.toLowerCase().includes(category.toLowerCase());
      const matchesLocality = !locality || worker.locality.toLowerCase().includes(locality.toLowerCase());
      return matchesCategory && matchesLocality;
    });

    setFilteredWorkers(filtered);
    setLoading(false);
  };

  const getDirections = (worker: Worker) => {
    if (worker.latitude && worker.longitude) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${worker.latitude},${worker.longitude}`,
        '_blank'
      );
    } else {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(worker.address)}`,
        '_blank'
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] py-8 px-4">
      <div className="max-w-6xl mx-auto">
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
          className="backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10 mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <Search className="w-8 h-8" />
            Search for a Worker
          </h1>

          <div className="space-y-4">
            <div>
              <label className="text-white font-medium mb-2 block">Select Service Category</label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {categories.map((cat) => (
                  <motion.button
                    key={cat}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-3 rounded-xl text-sm font-medium transition-all ${
                      selectedCategory === cat
                        ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/50'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>
              {selectedCategory === '➕ Other Services' && (
                <input
                  type="text"
                  placeholder="Enter service type"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full mt-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              )}
            </div>

            <div>
              <label className="text-white font-medium mb-2 block">Enter Your Locality</label>
              <input
                type="text"
                placeholder="Type your locality..."
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                list="localities"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <datalist id="localities">
                {localities.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSearch}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/60 transition-all"
            >
              <Search className="w-5 h-5 inline mr-2" />
              Search Workers
            </motion.button>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center text-white">
            <div className="inline-block w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <AnimatePresence>
            {filteredWorkers.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredWorkers.map((worker, idx) => (
                  <motion.div
                    key={worker.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="backdrop-blur-xl bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-cyan-500/50 transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{worker.full_name}</h3>
                        <p className="text-cyan-400 text-sm">{worker.category}</p>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-400">
                        <IndianRupeeIcon className="w-4 h-4" />
                        <span className="font-bold">{worker.hourly_rate}/hr</span>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Phone className="w-4 h-4" />
                        <a href={`tel:${worker.phone}`} className="hover:text-cyan-400">
                          {worker.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <MapPin className="w-4 h-4" />
                        <span>{worker.locality}</span>
                      </div>
                    </div>

                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{worker.work_description}</p>

                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => getDirections(worker)}
                        className="flex-1 py-2 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 hover:bg-blue-500/30 transition-all flex items-center justify-center gap-2"
                      >
                        <Navigation className="w-4 h-4" />
                        Directions
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedWorker(worker)}
                        className="flex-1 py-2 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 hover:bg-green-500/30 transition-all"
                      >
                        Book Now
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {filteredWorkers.length === 0 && locality && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-gray-400 py-12"
              >
                <p className="text-xl">No workers found matching your criteria</p>
                <p className="text-sm mt-2">Try adjusting your search filters</p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      {selectedWorker && (
        <BookingModal
          worker={selectedWorker}
          onClose={() => setSelectedWorker(null)}
        />
      )}
    </div>
  );
};
