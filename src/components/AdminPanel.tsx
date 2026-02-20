import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Trash2, Edit, Save, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Worker {
  id: string;
  full_name: string;
  phone: string;
  category: string;
  locality: string;
  address: string;
  pincode: string;
  work_description: string;
  hourly_rate: number;
}

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel = ({ onBack }: AdminPanelProps) => {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Worker>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    setLoading(true);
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
    }
    setLoading(false);
  };

  const handleEdit = (worker: Worker) => {
    setEditingId(worker.id);
    setEditForm(worker);
  };

  const handleSave = async () => {
    if (!editingId) return;

    try {
      const { error } = await supabase
        .from('workers')
        .update(editForm)
        .eq('id', editingId);

      if (error) throw error;

      await fetchWorkers();
      setEditingId(null);
      setEditForm({});
    } catch (error: any) {
      alert(error.message || 'Failed to update worker');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this worker?')) return;

    try {
      const { error } = await supabase
        .from('workers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchWorkers();
    } catch (error: any) {
      alert(error.message || 'Failed to delete worker');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] py-8 px-4">
      <div className="max-w-7xl mx-auto">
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
          <h1 className="text-3xl font-bold text-white mb-6">Admin Panel</h1>
          <p className="text-gray-400 mb-6">Manage all registered workers</p>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : workers.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              No workers registered yet
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Name</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Phone</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Category</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Locality</th>
                    <th className="text-left text-gray-400 font-medium py-3 px-4">Rate</th>
                    <th className="text-right text-gray-400 font-medium py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((worker) => (
                    <tr
                      key={worker.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-all"
                    >
                      {editingId === worker.id ? (
                        <>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={editForm.full_name || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, full_name: e.target.value })
                              }
                              className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={editForm.phone || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, phone: e.target.value })
                              }
                              className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={editForm.category || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, category: e.target.value })
                              }
                              className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={editForm.locality || ''}
                              onChange={(e) =>
                                setEditForm({ ...editForm, locality: e.target.value })
                              }
                              className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <input
                              type="number"
                              value={editForm.hourly_rate || 0}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  hourly_rate: parseFloat(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex justify-end gap-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={handleSave}
                                className="w-8 h-8 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 flex items-center justify-center"
                              >
                                <Save className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  setEditingId(null);
                                  setEditForm({});
                                }}
                                className="w-8 h-8 rounded-lg bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 flex items-center justify-center"
                              >
                                <X className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 px-4 text-white">{worker.full_name}</td>
                          <td className="py-3 px-4 text-gray-400">{worker.phone}</td>
                          <td className="py-3 px-4 text-gray-400">{worker.category}</td>
                          <td className="py-3 px-4 text-gray-400">{worker.locality}</td>
                          <td className="py-3 px-4 text-cyan-400">${worker.hourly_rate}/hr</td>
                          <td className="py-3 px-4">
                            <div className="flex justify-end gap-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleEdit(worker)}
                                className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 flex items-center justify-center"
                              >
                                <Edit className="w-4 h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleDelete(worker.id)}
                                className="w-8 h-8 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 flex items-center justify-center"
                              >
                                <Trash2 className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
