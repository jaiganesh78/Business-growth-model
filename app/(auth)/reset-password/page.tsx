'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Loader2, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Missing token parameter in URL.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Failed to reset password.');
      }
    } catch (err) {
      setError('Authentication server communication failed.');
    } finally {
      setIsLoading(false);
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
          className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6"
        >
          {success ? (
            <div className="space-y-4 text-center">
              <div className="size-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="size-8" />
              </div>
              <h2 className="text-lg font-bold text-white">Password Updated Successfully</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Your new security configuration is active. You may now log in to your workspace.
              </p>
              <Link
                href="/login"
                className="w-full text-xs font-bold rounded-xl h-11 bg-white text-slate-950 hover:bg-slate-100 transition-all flex items-center justify-center gap-1.5"
              >
                <span>Proceed to Login</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <h1 className="text-xl font-bold text-white tracking-tight">
                  Update Account Password
                </h1>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter and confirm your new secure password configuration below.
                </p>
              </div>

              {!token && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold rounded-xl text-center">
                  ⚠️ Verification Link Invalid: No token parameter found. Please re-request recovery link.
                </div>
              )}

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <input
                      className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      type="password"
                      value={password}
                      required
                      disabled={isLoading || !token}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <input
                      className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      type="password"
                      value={confirmPassword}
                      required
                      disabled={isLoading || !token}
                    />
                  </div>
                </div>

                <button
                  className="w-full text-xs font-bold rounded-xl h-11 bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10"
                  disabled={isLoading || !token}
                  type="submit"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Saving password...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Password Update</span>
                      <ArrowRight className="size-3.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Loading Password Reset Interface...</p>
      </div>
    }>
      <ResetPasswordContent />
    </React.Suspense>
  );
}
