import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Mail, TrendingUp, AlertCircle, ArrowRight, ShieldCheck, RefreshCw, Edit2, CheckCircle2 } from 'lucide-react';

declare global {
  interface Window {
    google?: any;
  }
}

export const Login: React.FC = () => {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGisRendered, setIsGisRendered] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const googleButtonRef = useRef<HTMLDivElement>(null);

  const { sendOtp, verifyOtp, googleLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  // Focus first input box when step switches to OTP
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  // Initialize Google Identity Services (GIS)
  useEffect(() => {
    const handleCredentialResponse = async (response: any) => {
      if (!response.credential) return;
      setError('');
      setIsGoogleLoading(true);
      try {
        await googleLogin(response.credential);
        setSuccessMsg('Signed in successfully! Redirecting...');
        setTimeout(() => navigate('/'), 500);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Google Sign-In failed. Please try again.');
      } finally {
        setIsGoogleLoading(false);
      }
    };

    const loadGoogleScript = () => {
      if (document.getElementById('google-jssdk')) {
        if (window.google?.accounts?.id) {
          initGis();
        }
        return;
      }
      const script = document.createElement('script');
      script.id = 'google-jssdk';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initGis();
      };
      document.body.appendChild(script);
    };

    const initGis = () => {
      if (!window.google?.accounts?.id) return;
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '1057492850381-mockgoogleclientid.apps.googleusercontent.com';
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
          auto_select: false,
        });

        if (googleButtonRef.current) {
          window.google.accounts.id.renderButton(googleButtonRef.current, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: 'continue_with',
            shape: 'rectangular',
          });
          setIsGisRendered(true);
        }
      } catch (e) {
        console.warn('Google Identity Services initialization skipped:', e);
      }
    };

    loadGoogleScript();
  }, [googleLogin, navigate]);

  const handleCustomGoogleClick = () => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setError('Google Sign-In service is initializing. Please try again in a moment or use Email OTP.');
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    console.log('[Login] Form submitted - Initiating sendOtp for:', cleanEmail);
    try {
      await sendOtp(cleanEmail);
      console.log('[Login] sendOtp API call succeeded. Transitioning to 6-box OTP input step.');
      setStep('otp');
      setCountdown(60);
      setOtpDigits(['', '', '', '', '', '']);
      setSuccessMsg(`We sent a 6-digit verification code to ${cleanEmail}`);
    } catch (err: any) {
      console.error('[Login] sendOtp API call failed:', err);
      const serverDetail = err.response?.data?.detail;
      const networkMsg = err.message;
      if (networkMsg && networkMsg.includes('Network Error')) {
        setError('Unable to connect to backend server. Please check backend CORS and API URL settings.');
      } else {
        setError(serverDetail || networkMsg || 'Failed to send OTP code. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || isSubmitting) return;
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      await sendOtp(cleanEmail);
      setCountdown(60);
      setOtpDigits(['', '', '', '', '', '']);
      setSuccessMsg(`A new 6-digit verification code was sent to ${cleanEmail}`);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to resend OTP code. Please wait and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeEmail = () => {
    setStep('email');
    setOtpDigits(['', '', '', '', '', '']);
    setCountdown(0);
    setError('');
    setSuccessMsg('');
  };

  const handleDigitChange = (index: number, value: string) => {
    const numericVal = value.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (!numericVal) {
      newDigits[index] = '';
      setOtpDigits(newDigits);
      return;
    }

    const char = numericVal.slice(-1);
    newDigits[index] = char;
    setOtpDigits(newDigits);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (otpDigits.join('').length === 6 && !isSubmitting) {
        handleVerifyOtp(e);
      }
      return;
    }

    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        const newDigits = [...otpDigits];
        newDigits[index] = '';
        setOtpDigits(newDigits);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const newDigits = ['', '', '', '', '', ''];
    for (let i = 0; i < pastedData.length; i++) {
      newDigits[i] = pastedData[i];
    }
    setOtpDigits(newDigits);

    const nextFocusIndex = Math.min(pastedData.length, 5);
    inputRefs.current[nextFocusIndex]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const fullOtp = otpDigits.join('');
    if (fullOtp.length !== 6) {
      setError('Please enter the complete 6-digit OTP code.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyOtp(email.trim().toLowerCase(), fullOtp);
      setSuccessMsg('OTP verified successfully! Redirecting...');
      setTimeout(() => navigate('/'), 500);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid verification code. Please check and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isOtpComplete = otpDigits.join('').length === 6;

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-6 bg-[#171717] border border-[#2A2A2A]">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] text-[#22C55E] mb-2 shadow-inner">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Continue to Investor View</h1>
          <p className="text-xs text-[#808080]">
            Access your personalized portfolio, isolated watchlist, and market analytics.
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="p-3 bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg flex items-start gap-2 text-xs text-[#EF4444]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && !error && (
          <div className="p-3 bg-[#22C55E]/10 border border-[#22C55E]/30 rounded-lg flex items-start gap-2 text-xs text-[#22C55E]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Step 1: Email Input & Google Sign-In */}
        {step === 'email' && (
          <div className="space-y-4">
            {/* Single Official Google Sign-In Button Container */}
            <div className="space-y-2">
              <div ref={googleButtonRef} className="w-full min-h-[44px]"></div>
              
              {/* Render fallback button ONLY if GIS hasn't rendered */}
              {!isGisRendered && (
                <button
                  type="button"
                  onClick={handleCustomGoogleClick}
                  disabled={isGoogleLoading}
                  className="w-full py-2.5 bg-[#0A0A0A] hover:bg-[#1F1F1F] border border-[#2A2A2A] text-white font-semibold text-sm rounded-lg transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-2">
              <div className="border-t border-[#2A2A2A] w-full"></div>
              <span className="bg-[#171717] px-3 text-[11px] font-bold text-[#808080] uppercase tracking-wider absolute">
                Or Email OTP
              </span>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#808080] block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#808080] absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="investor@example.com"
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#3E3E3E] rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-white text-black font-bold text-sm rounded-lg hover:bg-white/90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Sending OTP...' : 'Send OTP Code'}</span>
                {isSubmitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: 6-Box OTP Verification */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            {/* Email Change Banner */}
            <div className="flex items-center justify-between p-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-xs">
              <div className="flex items-center gap-2 text-white font-medium truncate max-w-[220px]">
                <Mail className="w-3.5 h-3.5 text-[#22C55E] shrink-0" />
                <span className="truncate">{email}</span>
              </div>
              <button
                type="button"
                onClick={handleChangeEmail}
                className="text-[#22C55E] hover:underline flex items-center gap-1 font-semibold cursor-pointer shrink-0"
              >
                <Edit2 className="w-3 h-3" />
                <span>Change Email</span>
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#808080] block mb-2 text-center">
                Enter 6-Digit Verification Code
              </label>

              {/* 6 Individual Auto-Focus Inputs */}
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={handlePaste}
                    className="w-10 h-12 sm:w-12 sm:h-14 bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#22C55E] rounded-xl text-center text-xl font-bold font-mono text-white focus:outline-none transition-colors shadow-inner"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isOtpComplete}
              className="w-full py-2.5 bg-[#22C55E] text-black font-bold text-sm rounded-lg hover:bg-[#22C55E]/90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? 'Verifying Code...' : 'Verify OTP'}</span>
              {isSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
            </button>

            {/* Resend Timer Control */}
            <div className="pt-2 flex items-center justify-between text-xs text-[#808080] border-t border-[#2A2A2A]">
              <span>Didn't receive code?</span>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={countdown > 0 || isSubmitting}
                className={`flex items-center gap-1 font-bold transition-colors cursor-pointer ${
                  countdown > 0
                    ? 'text-[#666666] cursor-not-allowed'
                    : 'text-white hover:text-[#22C55E]'
                }`}
              >
                <RefreshCw className={`w-3 h-3 ${isSubmitting ? 'animate-spin' : ''}`} />
                <span>{countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}</span>
              </button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
};
