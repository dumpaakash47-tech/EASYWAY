import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, CheckCircle2, X, AlertCircle, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FeedbackModalProps {
  bookingId: string;
  workerId: string;
  onClose: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor experience',
  2: 'Below expectations',
  3: 'Good, met expectations',
  4: 'Great service',
  5: 'Exceptional neighborhood pro',
};

export const FeedbackModal = ({ bookingId, workerId, onClose }: FeedbackModalProps) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [issueType, setIssueType] = useState('None');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { user } = useAuth();

  const issueTypes = ['None', 'Late', 'Poor Quality', 'Payment Error'];
  const activeRating = hoveredRating || rating;

  const handleSubmit = async () => {
    if (!user || rating === 0 || submitting) return;
    setSubmitting(true);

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
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-8 sm:p-10 text-center border border-stone-200 shadow-2xl max-w-sm w-full"
        >
          <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-extrabold text-stone-900 tracking-tight mb-1.5">
            Thank You!
          </h3>
          <p className="text-sm text-stone-500">
            Your feedback has been recorded and helps keep EasyWay trusted.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-3xl w-full max-w-md border border-stone-200 shadow-2xl text-stone-900 overflow-hidden"
      >
        {/* Top Confirmation Banner */}
        <div className="bg-[#FAF8F5] border-b border-stone-200/80 px-6 py-5 relative text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feedback modal"
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 border border-stone-200 text-stone-500 flex items-center justify-center absolute right-4 top-4 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Booking Confirmed & Paid
          </h2>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Share a quick rating for your booking experience
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Star Rating Selector */}
          <div className="text-center">
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3 block">
              Rate Your Experience
            </label>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= activeRating;
                return (
                  <motion.button
                    key={star}
                    type="button"
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    aria-label={`Rate ${star} out of 5 stars`}
                    className="p-1 focus:outline-none"
                  >
                    <Star
                      className={`w-9 h-9 transition-colors ${
                        isFilled
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-stone-300 hover:text-amber-300'
                      }`}
                    />
                  </motion.button>
                );
              })}
            </div>
            <p className="text-xs font-medium text-teal-800 h-4 mt-2">
              {activeRating > 0 ? RATING_LABELS[activeRating] : 'Tap a star to select a rating'}
            </p>
          </div>

          {/* Issue Type Selector */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-stone-400" />
              Report an Issue <span className="font-normal text-stone-400">(Optional)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {issueTypes.map((issue) => {
                const isSelected = issueType === issue;
                const isNone = issue === 'None';

                let buttonStyle =
                  'bg-[#FAF8F5] text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-white';
                if (isSelected && isNone) {
                  buttonStyle = 'bg-teal-800 text-white border-teal-800 shadow-2xs';
                } else if (isSelected && !isNone) {
                  buttonStyle = 'bg-red-50 text-red-700 border-red-300 font-semibold';
                }

                return (
                  <button
                    key={issue}
                    type="button"
                    onClick={() => setIssueType(issue)}
                    className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-medium transition-all border ${buttonStyle}`}
                  >
                    {issue === 'None' ? 'No Issues' : issue}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Comments */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-stone-400" />
              Comments <span className="font-normal text-stone-400">(Optional)</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell neighbors what went well or how we can improve..."
              className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all min-h-[92px]"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={rating === 0 || submitting}
              className="flex-1 py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-md shadow-teal-900/15 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};