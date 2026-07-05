'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock, User, Building, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !company) {
      setError('Please fill in all registration fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          organizationName: company,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        login(data.data.accessToken, data.data.user);
      } else {
        setError(data.message || data.error?.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden select-none font-sans">
      {/* Glow Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[10%] left-[10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[130px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[150px]" />
      </div>

      <div className="w-full max-w-[420px] relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6"
        >
          {/* Header */}
          <div className="text-left space-y-2">
            <Link className="inline-flex items-center gap-2 mb-2 group" href="/">
              <div className="size-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 font-extrabold text-xs group-hover:scale-105 transition-transform">
                TF
              </div>
              <span className="font-bold text-xs tracking-widest text-white uppercase">
                TITANFORGE
              </span>
            </Link>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Create Consultant Account
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Register below to begin your business discovery workspace session.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form className="space-y-4 pt-1" onSubmit={handleRegister}>
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                <input
                  className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jai Ganesh"
                  type="text"
                  value={name}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Company */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Company / Organization
              </label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
                <input
                  className="w-full bg-white/5 border border-white/10 rounded-xl h-11 pl-10 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. TitanForge LLC"
                  type="text"
                  value={company}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Email */}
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

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Password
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
                  disabled={isLoading}
                />
              </div>
            </div>

            <button
              className="w-full text-xs font-bold rounded-xl h-11 bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/10 mt-6"
              disabled={isLoading}
              type="submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Signin anchor */}
          <div className="text-center pt-1">
            <p className="text-xs text-slate-400 font-medium">
              Already have an account?{' '}
              <Link
                className="text-indigo-400 hover:underline font-bold transition-all"
                href="/login"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
