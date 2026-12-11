import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { EasyWayMark } from './ServiceSymbols';
import { PublicFooter } from './LegalPages';

type AuthMode = 'signin' | 'signup' | 'verify' | 'forgot';

interface LandingPageProps {
  onNavigateExternal?: (path: string) => void;
}

export const LandingPage = ({ onNavigateExternal }: LandingPageProps) => {
  const { signIn, signUp, signInWithGoogle, resendVerification, sendPasswordReset } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [showResendOnLogin, setShowResendOnLogin] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setShowResendOnLogin(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setShowResendOnLogin(false);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }

        const result = await signUp(email, password, fullName);
        if (result.requiresEmailVerification) {
          setMode('verify');
          setResendCooldown(60);
        }
      } else if (mode === 'signin') {
        await signIn(email, password);
      } else if (mode === 'forgot') {
        await sendPasswordReset(email);
        setInfoMsg('Password reset link sent! Check your inbox and spam folder.');
      }
    } catch (err: any) {
      const message = err?.message || 'Authentication failed. Please try again.';
      setErrorMsg(message);

      if (message.toLowerCase().includes('email not confirmed')) {
        setShowResendOnLogin(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email || resendCooldown > 0 || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      await resendVerification(email);
      setResendCooldown(60);
      setInfoMsg(`A fresh verification link was sent to ${email.trim()}.`);
      setShowResendOnLogin(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not resend verification email. Please wait a moment.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Google sign-in failed.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col justify-between">
      {/* Top Brand Header */}
      <header className="border-b border-stone-200/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-800 text-amber-50 flex items-center justify-center shadow-2xs">
              <EasyWayMark className="w-5 h-5 text-amber-50" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-stone-900">
              Easy<span className="text-teal-800">Way</span>
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200/80 text-teal-900 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
            Verified Neighborhood Services
          </span>
        </div>
      </header>

      {/* Main Two-Column Content */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Value Proposition */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/90 text-amber-900 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            Trusted Home & Trade Specialists
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-900 tracking-tight leading-[1.12]">
            Book reliable local pros in{' '}
            <span className="text-teal-800">minutes, not days.</span>
          </h1>

          <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl">
            Compare verified plumbers, electricians, carpenters, and home technicians in your
            locality with transparent hourly pricing and instant slot reservations.
          </p>

          <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
            {[
              'Verified email & identity accounts',
              'Upfront hourly rates with zero hidden fees',
              'Live slot availability & instant booking',
              'Protected Razorpay checkout & receipts',
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-2.5 bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm font-semibold text-stone-700">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xl shadow-stone-900/5 max-w-md mx-auto"
          >
            {mode === 'verify' ? (
              <div className="text-center space-y-5 py-2">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center mx-auto">
                  <Mail className="w-8 h-8" />
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-stone-900 tracking-tight">
                    Verify your email
                  </h2>
                  <p className="text-sm text-stone-500 mt-2 leading-relaxed">
                    We sent a verification link to{' '}
                    <strong className="text-stone-900">{email}</strong>. Click the link in your
                    inbox to activate your EasyWay account.
                  </p>
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700 flex items-start gap-2 text-left">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {infoMsg && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-medium text-emerald-800 flex items-start gap-2 text-left">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-stone-200 text-xs text-stone-600 text-left space-y-1.5">
                  <p className="font-semibold text-stone-800">Didn&apos;t receive the email?</p>
                  <p>• Check your Spam or Promotions folder.</p>
                  <p>• Confirm that <strong>{email}</strong> is spelled correctly.</p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleResendEmail}
                    disabled={resendCooldown > 0 || loading}
                    className="w-full py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    {resendCooldown > 0
                      ? `Resend link in ${resendCooldown}s`
                      : 'Resend Verification Email'}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="w-full py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-stone-700 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Sign In
                  </button>
                </div>
              </div>
            ) : (
              <>
                {mode !== 'forgot' ? (
                  <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#FAF8F5] border border-stone-200 mb-6">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                        mode === 'signin'
                          ? 'bg-white text-stone-900 shadow-2xs border border-stone-200/80'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                        mode === 'signup'
                          ? 'bg-white text-stone-900 shadow-2xs border border-stone-200/80'
                          : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>
                ) : (
                  <div className="mb-6">
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-teal-800 mb-3"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Back to Sign In
                    </button>
                    <h2 className="text-xl font-extrabold text-stone-900">Reset your password</h2>
                    <p className="text-xs text-stone-500 mt-1">
                      Enter your verified email address to receive a password reset link.
                    </p>
                  </div>
                )}

                {errorMsg && (
                  <div className="mb-4 rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs font-medium text-red-700 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                    {showResendOnLogin && (
                      <button
                        type="button"
                        onClick={handleResendEmail}
                        disabled={resendCooldown > 0 || loading}
                        className="w-full py-2 px-3 rounded-xl bg-white border border-red-200 text-red-800 font-semibold hover:bg-red-100/50 transition-colors"
                      >
                        {resendCooldown > 0
                          ? `Verification sent (wait ${resendCooldown}s)`
                          : 'Resend Verification Email'}
                      </button>
                    )}
                  </div>
                )}

                {infoMsg && (
                  <div className="mb-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs font-medium text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' && (
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ananya Krishnan"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                      />
                    </div>
                  </div>

                  {mode !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold text-stone-600">
                          Password
                        </label>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => switchMode('forgot')}
                            className="text-xs font-semibold text-teal-800 hover:underline"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={mode === 'signup' ? 8 : undefined}
                          placeholder={
                            mode === 'signup' ? 'Minimum 8 characters' : 'Enter your password'
                          }
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-semibold text-sm shadow-md shadow-teal-900/15 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading
                      ? 'Please wait...'
                      : mode === 'signup'
                      ? 'Create Verified Account'
                      : mode === 'forgot'
                      ? 'Send Reset Link'
                      : 'Sign In'}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>

                {mode !== 'forgot' && (
                  <>
                    <div className="relative my-5">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-stone-200" />
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="px-3 bg-white text-stone-400 font-medium">
                          or continue with
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading}
                      className="w-full py-3 px-4 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-stone-800 text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                        />
                      </svg>
                      Google (Verified Email)
                    </button>
                  </>
                )}
              </>
            )}
          </motion.div>
        </div>
      </main>

      <PublicFooter onNavigate={(path) => onNavigateExternal?.(path)} />
    </div>
  );
};