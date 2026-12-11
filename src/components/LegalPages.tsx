import { ArrowLeft, Mail, Phone, MapPin, ShieldCheck, Clock } from 'lucide-react';
import { EasyWayMark } from './ServiceSymbols';

export type LegalPageSlug = 'terms' | 'privacy' | 'refunds' | 'contact';

interface LegalPageViewProps {
  slug: LegalPageSlug;
  onNavigate: (path: string) => void;
}

export const PublicFooter = ({ onNavigate }: { onNavigate: (path: string) => void }) => {
  return (
    <footer className="border-t border-stone-200/90 bg-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-teal-800 text-amber-50 flex items-center justify-center">
            <EasyWayMark className="w-3.5 h-3.5 text-amber-50" />
          </div>
          <span className="font-semibold text-stone-700">EasyWay Local Services</span>
          <span>• © {new Date().getFullYear()} All rights reserved.</span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 font-medium">
          <button
            type="button"
            onClick={() => onNavigate('/terms')}
            className="hover:text-teal-800 transition-colors"
          >
            Terms & Conditions
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/privacy')}
            className="hover:text-teal-800 transition-colors"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/refunds')}
            className="hover:text-teal-800 transition-colors"
          >
            Cancellation & Refunds
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="hover:text-teal-800 transition-colors"
          >
            Contact Us
          </button>
        </nav>
      </div>
    </footer>
  );
};

export const LegalPageView = ({ slug, onNavigate }: LegalPageViewProps) => {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/90">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-teal-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to EasyWay
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-800 text-amber-50 flex items-center justify-center">
              <EasyWayMark className="w-4 h-4 text-amber-50" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-stone-900">
              Easy<span className="text-teal-800">Way</span>
            </span>
          </div>
        </div>
      </header>

      {/* Document Content */}
      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200 shadow-xs space-y-6 text-sm sm:text-base text-stone-600 leading-relaxed">
          {slug === 'terms' && (
            <>
              <div className="border-b border-stone-200 pb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Legal Agreement
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
                  Terms & Conditions
                </h1>
                <p className="text-xs text-stone-400 mt-1">Last updated: December 2026</p>
              </div>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">1. Platform Overview</h2>
                <p>
                  EasyWay (&ldquo;Platform&rdquo;) operates an online marketplace connecting
                  households and businesses with independent local service professionals (including
                  plumbers, electricians, carpenters, cleaners, and appliance technicians). By
                  registering an account or booking a service, you agree to these Terms.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">2. User Accounts & Verification</h2>
                <p>
                  Users must register with a valid, verified email address and provide accurate
                  contact and service address details. You are responsible for maintaining the
                  confidentiality of your login credentials.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">3. Bookings & Pricing</h2>
                <p>
                  Service charges are calculated transparently based on the professional&apos;s
                  published hourly rate and the duration selected at checkout. Any additional spare
                  parts or materials required on-site must be mutually agreed upon between the
                  customer and the professional prior to installation.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">4. Governing Law</h2>
                <p>
                  These Terms are governed by the laws of India. Any disputes arising from use of
                  the Platform shall be subject to the exclusive jurisdiction of the courts in
                  Chennai, Tamil Nadu.
                </p>
              </section>
            </>
          )}

          {slug === 'privacy' && (
            <>
              <div className="border-b border-stone-200 pb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Data Protection
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
                  Privacy Policy
                </h1>
                <p className="text-xs text-stone-400 mt-1">Last updated: December 2026</p>
              </div>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">1. Information We Collect</h2>
                <p>
                  We collect your name, verified email address, phone number, locality, service
                  address, and optional GPS coordinates solely to facilitate service bookings,
                  enable navigation for assigned professionals, and send booking confirmations.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">2. Payment Security</h2>
                <p>
                  All online payments are processed securely through Razorpay Software Private
                  Limited. EasyWay does not store your UPI PIN, credit/debit card numbers, or
                  netbanking credentials on our servers.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">3. Data Sharing & Retention</h2>
                <p>
                  Your contact phone number and service address are shared only with the specific
                  professional you book after payment confirmation. We never sell or rent user
                  data to third-party advertisers. You may update or delete your profile data at
                  any time from your account settings or by emailing support.
                </p>
              </section>
            </>
          )}

          {slug === 'refunds' && (
            <>
              <div className="border-b border-stone-200 pb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Customer Protection
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
                  Cancellation & Refund Policy
                </h1>
                <p className="text-xs text-stone-400 mt-1">Last updated: December 2026</p>
              </div>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">1. Rescheduling a Booking</h2>
                <p>
                  Customers may reschedule a confirmed appointment date or time slot free of
                  charge from their Profile section at least <strong>2 hours</strong> prior to the
                  scheduled start time, subject to the professional&apos;s slot availability.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">2. Cancellation & Refund Eligibility</h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong>More than 2 hours before start time:</strong> 100% full refund of the
                    paid booking amount.
                  </li>
                  <li>
                    <strong>Professional no-show or cancellation:</strong> 100% full refund or free
                    reassignment to another verified professional.
                  </li>
                  <li>
                    <strong>Less than 2 hours before start time:</strong> A nominal ₹50 dispatch
                    fee may be deducted, and the remaining balance will be refunded.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="text-lg font-bold text-stone-900">3. Refund Processing Timeline</h2>
                <p>
                  Approved refunds are initiated within <strong>24–48 hours</strong> back to your
                  original payment method (UPI, bank account, or card) via Razorpay and typically
                  reflect within <strong>5–7 business days</strong> depending on your bank.
                </p>
              </section>
            </>
          )}

          {slug === 'contact' && (
            <>
              <div className="border-b border-stone-200 pb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  Support & Grievance Redressal
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
                  Contact Us
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                  Reach out for booking assistance, payment queries, or worker verification support.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-teal-700" />
                    Customer & Payment Support
                  </div>
                  <p className="font-bold text-stone-900">support@easywayservices.in</p>
                  <p className="text-xs text-stone-500">Response within 4 business hours</p>
                </div>

                <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-teal-700" />
                    Support Helpline
                  </div>
                  <p className="font-bold text-stone-900">+91 98400 00000</p>
                  <p className="text-xs text-stone-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Mon – Sat, 9:00 AM – 7:00 PM IST
                  </p>
                </div>

                <div className="sm:col-span-2 bg-[#FAF8F5] rounded-2xl p-5 border border-stone-200 space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-700" />
                    Registered Operating Address
                  </div>
                  <p className="font-bold text-stone-900">EasyWay Local Services</p>
                  <p className="text-sm text-stone-600">
                    Vellanur, Avadi, Chennai, Tamil Nadu — 600062, India
                  </p>
                </div>
              </div>

              <div className="bg-teal-50/70 border border-teal-200/80 rounded-2xl p-5 text-xs text-teal-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                  Grievance Officer (Consumer Protection E-Commerce Rules)
                </div>
                <p>
                  For escalated payment disputes or service complaints, contact our Grievance
                  Officer at <strong>grievance@easywayservices.in</strong>. All grievances are
                  acknowledged within 48 hours and resolved within 15 days.
                </p>
              </div>
            </>
          )}
        </div>
      </main>

      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
};