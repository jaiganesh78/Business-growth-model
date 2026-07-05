'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ShieldCheck, Cpu, Target, Layers, Compass, HelpCircle } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/30 font-sans antialiased overflow-x-hidden relative">
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-indigo-500/10 blur-[130px]" />
        <div className="absolute top-[30%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[700px] h-[700px] rounded-full bg-blue-500/10 blur-[180px]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]"
        />
      </div>

      {/* Top Navigation */}
      <header className="bg-slate-900/40 border-b border-white/5 px-6 py-4 flex justify-between items-center backdrop-blur-md relative z-10">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 font-extrabold text-sm shadow-lg">
            TF
          </div>
          <div className="flex flex-col justify-center">
            <span className="font-bold text-sm tracking-widest text-white leading-none uppercase">
              TitanForge
            </span>
            <span className="text-[8px] font-semibold text-indigo-400 tracking-widest mt-1 leading-none uppercase">
              AI Growth Operating System
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-xs font-bold bg-white text-slate-950 hover:bg-white/90 rounded-lg transition-all shadow-md active:scale-95"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-20 text-center max-w-4xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-[10px] font-bold uppercase tracking-wider text-indigo-400"
        >
          <Sparkles className="size-3.5" />
          <span>Meet Your AI Business Consultant</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent"
        >
          Continuous Strategy. <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Deterministic Growth.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed"
        >
          TitanForge constructs a unified Growth Digital Twin of your business, executing simulations, coordinating board consensus debate loops, and auditing commercial gaps.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
        >
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-indigo-500/20 hover:from-indigo-500 hover:to-indigo-400 hover:shadow-lg hover:shadow-indigo-500/10 active:scale-95 transition-all"
          >
            <span>Meet your AI Consultant</span>
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center transition-all"
          >
            Access Portal
          </Link>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-20 border-t border-white/5 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4 hover:border-indigo-500/20 transition-all group backdrop-blur-sm">
            <div className="size-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Compass className="size-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Discovery Workspace</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ditch static forms. Embark on a natural, contextual dialogue that maps pricing structures, target customer segments, and organizational milestones.
            </p>
          </div>

          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4 hover:border-emerald-500/20 transition-all group backdrop-blur-sm">
            <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Layers className="size-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Growth Digital Twin</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ingest business blueprints, marketing PDFs, and websites in the background. Watch your Business Twin grow as details integrate in real-time.
            </p>
          </div>

          <div className="bg-white/5 border border-white/5 rounded-2xl p-6 space-y-4 hover:border-purple-500/20 transition-all group backdrop-blur-sm">
            <div className="size-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Cpu className="size-5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Growth Engines</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Execute playbooks across Strategy, Marketing, Sales, Analytics, and Customer Success modules. Validate metrics against automated board consensus loops.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-900/20 py-8 text-center text-[10px] text-slate-500 z-10">
        <p>© 2026 TitanForge Platform. All Rights Reserved. V14.5 Enterprise Consulting Suite.</p>
      </footer>
    </div>
  );
}
