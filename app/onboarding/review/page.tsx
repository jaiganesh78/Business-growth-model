'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Check, 
  X, 
  Loader2, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  AlertCircle,
  FileText,
  Activity,
  Briefcase
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { apiClient } from '@/components/apiClient';

interface Candidate {
  id: string;
  fieldPath: string;
  value: string;
  confidence: number;
  sourceType: 'MANUAL' | 'WEBSITE' | 'DOCUMENT' | 'AI';
  sourceId: string;
  status: 'PENDING_REVIEW' | 'ACCEPTED' | 'REJECTED';
}

export default function ExecutiveReviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [businessId, setBusinessId] = useState<string>('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    initReview();
  }, []);

  const initReview = async () => {
    setLoading(true);
    try {
      const sessionRes = await apiClient.get('/discovery/chat/session');
      if (sessionRes.success && sessionRes.data) {
        const bizId = sessionRes.data.businessId;
        setBusinessId(bizId);
        
        // Fetch pending candidates
        const candidatesRes = await apiClient.get(`/acquisition/review/${bizId}`);
        if (candidatesRes.success && candidatesRes.data) {
          setCandidates(candidatesRes.data || []);
        }
      }
    } catch (err) {
      console.error('Error initiating review:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (candidateId: string, action: 'ACCEPT' | 'REJECT', editedValue?: string) => {
    try {
      const res = await apiClient.post('/acquisition/review/action', { candidateId, action, editedValue });
      if (res.success) {
        setCandidates(prev => prev.map(c => {
          if (c.id === candidateId) {
            return { 
              ...c, 
              status: action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED',
              value: editedValue !== undefined ? editedValue : c.value
            };
          }
          return c;
        }));
      }
    } catch (err) {
      console.error('Error handling candidate review action:', err);
    }
  };

  const handleConfirmAndBuild = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await apiClient.post('/discovery/chat/approve', { businessId });

      if (res.success && res.data) {
        const data = res.data;
        if (data.jobs) {
          localStorage.setItem('titanforge_onboarding_jobs', JSON.stringify(data.jobs));
        }
        router.push('/onboarding/completion');
      } else {
        setErrorMsg(res.error?.message || 'Failed to freeze context package.');
        setSubmitting(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network issue compiling twin.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Formulating Executive Audit logs...</p>
      </div>
    );
  }

  const pendingCount = candidates.filter(c => c.status === 'PENDING_REVIEW').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col p-6 md:p-12 max-w-5xl mx-auto space-y-8 font-sans selection:bg-indigo-500/30">
      
      {/* Navigation Headers */}
      <div className="flex justify-between items-center shrink-0 pb-4 border-b border-white/5">
        <button 
          onClick={() => router.push('/onboarding')}
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Resume Discovery</span>
        </button>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">v1 Context freeze</span>
      </div>

      {/* Review Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/5">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-indigo-400 animate-pulse" />
            <h1 className="text-2xl font-black tracking-tight text-white uppercase">Executive Business Review</h1>
          </div>
          <p className="text-slate-400 text-xs">Verify and audit extracted information before compiling your approved Growth Digital Twin snapshot.</p>
        </div>

        <button 
          onClick={handleConfirmAndBuild}
          disabled={submitting || pendingCount > 0}
          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/50 disabled:text-slate-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-indigo-600/10 border border-indigo-500/20"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Freezing Twin Snapshot v1...</span>
            </>
          ) : (
            <>
              <span>Approve & Build Twin v1</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {/* AI Summary Statement */}
      <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider">AI Consultant Executive Summary</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          "Based on our active discovery session, we have constructed a B2B SaaS model structure with an expected average ticket size of $175. We have crawled and indexed pricing elements from your website and matched target marketing campaigns. Let's confirm these facts below before syncing to vector embeddings."
        </p>
      </div>

      {pendingCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-300">
            <span className="font-bold">Fact Audit Pending:</span> You have <span className="font-bold font-mono">{pendingCount}</span> unreviewed candidates. Please accept or reject all extracted values to finalize configuration.
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Candidates List Grid */}
      <div className="space-y-4">
        {candidates.length > 0 ? (
          candidates.map(candidate => (
            <div 
              key={candidate.id} 
              className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                candidate.status === 'ACCEPTED' 
                  ? 'bg-emerald-500/5 border-emerald-500/20' 
                  : candidate.status === 'REJECTED' 
                  ? 'bg-rose-500/5 border-rose-500/10 opacity-60' 
                  : 'bg-slate-900/50 border-white/5 hover:border-white/10'
              }`}
            >
              {/* Candidate Info */}
              <div className="space-y-2.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[9px] font-mono bg-white/5 border border-white/10 px-2 py-0.5 rounded text-indigo-300 font-bold uppercase">
                    {candidate.fieldPath}
                  </span>
                  <span className="text-[8px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
                    {candidate.sourceType}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Confidence: {Math.round(candidate.confidence * 100)}%
                  </span>
                </div>
                
                {/* Editable Value Input */}
                <input 
                  type="text"
                  defaultValue={candidate.value}
                  onBlur={(e) => {
                    if (e.target.value !== candidate.value) {
                      handleAction(candidate.id, 'ACCEPT', e.target.value);
                    }
                  }}
                  disabled={candidate.status === 'REJECTED'}
                  className="bg-transparent border-b border-transparent focus:border-indigo-500 font-bold text-sm text-slate-200 focus:outline-none w-full max-w-lg transition-colors py-0.5 font-mono"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 shrink-0">
                <button 
                  onClick={() => handleAction(candidate.id, 'ACCEPT')}
                  disabled={candidate.status === 'ACCEPTED'}
                  className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
                    candidate.status === 'ACCEPTED' 
                      ? 'bg-emerald-600 border-emerald-500 text-white' 
                      : 'bg-white/5 border-white/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 text-slate-400 hover:text-emerald-400'
                  }`}
                  title="Accept candidate suggestion"
                >
                  <Check className="h-4 w-4" />
                </button>
                
                <button 
                  onClick={() => handleAction(candidate.id, 'REJECT')}
                  disabled={candidate.status === 'REJECTED'}
                  className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
                    candidate.status === 'REJECTED' 
                      ? 'bg-rose-600 border-rose-500 text-white' 
                      : 'bg-white/5 border-white/10 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-450'
                  }`}
                  title="Reject candidate suggestion"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-12 text-center text-xs text-slate-500">
            No candidates available for review. Complete some questions first or submit documents!
          </div>
        )}
      </div>

    </div>
  );
}
