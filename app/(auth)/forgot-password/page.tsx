'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, Loader2, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess(true);
      } else {
        setError(data.message || 'Failed to submit password reset request.');
      }
    } catch (err) {
      setError('Unable to reach the authentication server.');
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
              <h2 className="text-lg font-bold text-white">Reset Link Dispatched</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                If the email is registered, you will receive a secure password reset link. Please check your spam folder if it doesn't appear.
              </p>
              <Link
                href="/login"
                className="w-full text-xs font-bold rounded-xl h-11 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-200 transition-all flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="size-4" />
                <span>Return to Login</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header */}
              <div className="space-y-2">
                <Link className="inline-flex items-center gap-2 mb-2 group" href="/login">
                  <ArrowLeft className="size-4 text-slate-400 group-hover:text-white transition-colors" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-white transition-colors">
                    Back to Login
                  </span>
                </Link>
                <h1 className="text-xl font-bold text-white tracking-tight">
                  Recover Password
                </h1>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter your email address and we'll send a link to securely recover your account credentials.
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Work Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                    <input
                      className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      type="email"
                      value={email}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <button
                  className="w-full text-xs font-bold rounded-xl h-11 bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10"
                  disabled={isLoading || !email}
                  type="submit"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Recovery Link</span>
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
