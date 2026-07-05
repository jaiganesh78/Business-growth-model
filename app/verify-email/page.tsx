'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { refreshSession } = useAuth();

  const [verifying, setVerifying] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [localToken, setLocalToken] = useState('');

  useEffect(() => {
    // Read user from localStorage to show their email and get simulation token
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          setUserEmail(parsed.email || '');
          if (parsed.verificationToken) {
            setLocalToken(parsed.verificationToken);
          }
          // If already verified, direct straight to onboarding
          if (parsed.emailVerified) {
            router.push('/onboarding');
          }
        } catch (e) {}
      }
    }
  }, [router]);

  useEffect(() => {
    // If token exists in URL, verify automatically
    if (token) {
      handleVerify(token);
    }
  }, [token]);

  const handleVerify = async (verifyToken: string) => {
    setVerifying(true);
    setError('');
    try {
      const res = await fetch(`/api/auth/verify-email?token=${verifyToken}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess(true);
        // Update user emailVerified status in localStorage
        if (typeof window !== 'undefined') {
          const storedUser = localStorage.getItem('user');
          if (storedUser) {
            try {
              const parsed = JSON.parse(storedUser);
              parsed.emailVerified = true;
              parsed.verificationToken = null;
              localStorage.setItem('user', JSON.stringify(parsed));
            } catch (e) {}
          }
        }
        // Sync context state
        await refreshSession();
        setTimeout(() => {
          router.push('/onboarding');
        }, 2000);
      } else {
        setError(data.message || data.error?.message || 'Invalid or expired verification token.');
      }
    } catch (err) {
      setError('Connection to auth service failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const simulateVerification = () => {
    if (localToken) {
      handleVerify(localToken);
    } else {
      // If we don't have a local token (e.g. log in flow), make a call to get me or mock it
      // Let's generate a mock verify action or show alert
      setError('No verification token found. Please register or check console.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden select-none font-sans">
      {/* Glow Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[20%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[130px]" />
      </div>

      <div className="w-full max-w-[420px] relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6 text-center"
        >
          {success ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4 py-4"
            >
              <div className="size-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="size-8" />
              </div>
              <h2 className="text-lg font-bold text-white">Email Verified Successfully</h2>
              <p className="text-xs text-slate-400">
                Synchronizing with TitanForge. Preparing your Discovery workspace...
              </p>
              <div className="flex justify-center">
                <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
              </div>
            </motion.div>
          ) : verifying ? (
            <div className="space-y-4 py-8">
              <div className="flex justify-center">
                <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
              </div>
              <p className="text-xs text-slate-400">Verifying secure activation token...</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="size-16 bg-indigo-500/10 border border-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mx-auto">
                <Mail className="size-8" />
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-bold text-white">Verify Your Email Address</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  We've sent a verification link to <span className="font-semibold text-slate-200">{userEmail || 'your email'}</span>. Please click the link to verify your account.
                </p>
              </div>

              {error && (
                <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-start gap-2.5 text-left">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Dev Sandbox simulation */}
              {localToken && (
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-3.5 text-left">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Dev Sandbox Simulation
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Click below to simulate clicking the email link.
                  </p>
                  <button
                    onClick={simulateVerification}
                    className="w-full text-xs font-bold rounded-xl h-10 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/35 text-indigo-400 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Simulate Verification</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              )}

              <div className="text-center text-[10px] text-slate-500">
                Please reload this page once verified or check your spam directory.
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Loading Email Verification Portal...</p>
      </div>
    }>
      <VerifyEmailContent />
    </React.Suspense>
  );
}
