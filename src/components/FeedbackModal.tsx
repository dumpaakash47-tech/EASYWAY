import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FeedbackModalProps {
  bookingId: string;
  workerId: string;
  onClose: () => void;
}

export const FeedbackModal = ({ bookingId, workerId, onClose }: FeedbackModalProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [issueType, setIssueType] = useState('None');
  const [submitted, setSubmitted] = useState(false);
  const { user } = useAuth();

  const issueTypes = ['None', 'Late', 'Poor Quality', 'Payment Error'];

  const handleSubmit = async () => {
    if (!user || rating === 0) return;

    try {
      const { error } = await supabase.from('feedback').insert({
        booking_id: bookingId,
        customer_id: user.id,
        worker_id: workerId,
        rating,
        comment,
        issue_type: issueType,
      });

      if (error) throw error;

      setSubmitted(true);
      setTimeout(() => onClose(), 2000);
    } catch (error: any) {
      alert(error.message || 'Failed to submit feedback');
    }
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-[#1e293b] rounded-2xl p-8 text-center border border-white/10"
        >
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Thank You!</h3>
          <p className="text-gray-400">Your feedback has been submitted</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#1e293b] rounded-2xl w-full max-w-md border border-white/10"
      >
        <div className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
            <p className="text-gray-400">Please rate your experience</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="text-white font-medium mb-3 block text-center">Rate the Service</label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="focus:outline-none"
                  >
                    <Star
                      className={`w-10 h-10 transition-all ${
                        star <= (hoveredRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-600'
                      }`}
                    />
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-white font-medium mb-2 block">Report an Issue (Optional)</label>
              <div className="grid grid-cols-2 gap-2">
                {issueTypes.map((issue) => (
                  <button
                    key={issue}
                    onClick={() => setIssueType(issue)}
                    className={`py-2 rounded-xl font-medium transition-all ${
                      issueType === issue
                        ? 'bg-red-500/20 text-red-400 border-2 border-red-500'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {issue}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-white font-medium mb-2 block">Comments (Optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 min-h-[100px]"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-white/5 text-white font-semibold hover:bg-white/10 transition-all"
              >
                Skip
              </button>
              <button
                onClick={handleSubmit}
                disabled={rating === 0}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Feedback
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
