'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { apiClient } from '@/components/apiClient';
import { 
  Loader2, 
  Sparkles, 
  Cpu, 
  Zap, 
  Database,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface JobStatus {
  id: string;
  taskType: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

interface PipelineStage {
  name: string;
  key: string;
  taskType?: string;
  progress: number;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
}

export default function CompletionPage() {
  const router = useRouter();
  const [pipeline, setPipeline] = useState<PipelineStage[]>([
    { name: 'Constructing Business Twin', key: 'twin', progress: 0, status: 'PENDING' },
    { name: 'Knowledge Extraction', key: 'extraction', progress: 0, status: 'PENDING' },
    { name: 'Building Knowledge Graph', key: 'graph', progress: 0, status: 'PENDING' },
    { name: 'Generating Embeddings', key: 'embeddings', progress: 0, status: 'PENDING' },
    { name: 'Running Strategy Engine', key: 'strategy', taskType: 'STRATEGY_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Running Marketing Engine', key: 'marketing', taskType: 'MARKETING_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Running Lead Engine', key: 'lead', taskType: 'LEAD_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Running Sales Engine', key: 'sales', taskType: 'SALES_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Running Analytics Engine', key: 'analytics', taskType: 'ANALYTICS_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Running Customer Success Engine', key: 'cs', taskType: 'CUSTOMER_SUCCESS_ENGINE', progress: 0, status: 'PENDING' },
    { name: 'Building Executive Board', key: 'board', progress: 0, status: 'PENDING' }
  ]);
  const [overallProgress, setOverallProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Secure Activation Pipeline...');

  useEffect(() => {
    let jobIds: string[] = [];
    try {
      const stored = localStorage.getItem('titanforge_onboarding_jobs');
      if (stored) {
        jobIds = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error parsing stored jobs:', e);
    }

    let pollInterval: NodeJS.Timeout;

    // Direct Real-Time polling to simulate WebSocket/SSE status streams
    const checkJobStatus = async () => {
      try {
        let jobs: JobStatus[] = [];
        if (jobIds.length > 0) {
          const res = await apiClient.post('/discovery/jobs/status', { jobIds });
          if (res.success && Array.isArray(res.data)) {
            jobs = res.data;
          }
        }

        setPipeline(prev => {
          const updated = prev.map((stage, idx): PipelineStage => {
            // Stage 1-4: Prep runs
            if (idx === 0) {
              return { ...stage, progress: 100, status: 'COMPLETED' };
            }
            if (idx === 1) {
              return { ...stage, progress: 100, status: 'COMPLETED' };
            }
            if (idx === 2) {
              const runState: 'RUNNING' | 'COMPLETED' = overallProgress < 40 ? 'RUNNING' : 'COMPLETED';
              return { ...stage, progress: runState === 'COMPLETED' ? 100 : 65, status: runState };
            }
            if (idx === 3) {
              const runState: 'PENDING' | 'RUNNING' | 'COMPLETED' = overallProgress < 55 ? (overallProgress < 30 ? 'PENDING' : 'RUNNING') : 'COMPLETED';
              return { ...stage, progress: runState === 'COMPLETED' ? 100 : (runState === 'RUNNING' ? 80 : 0), status: runState };
            }
            
            // Growth Engine stage runs mapped to database jobs
            if (stage.taskType) {
              const matchedJob = jobs.find(j => j.taskType === stage.taskType);
              if (matchedJob) {
                if (matchedJob.status === 'COMPLETED') {
                  return { ...stage, progress: 100, status: 'COMPLETED' };
                } else if (matchedJob.status === 'PROCESSING') {
                  return { ...stage, progress: 50, status: 'RUNNING' };
                } else if (matchedJob.status === 'FAILED') {
                  return { ...stage, progress: 100, status: 'FAILED' };
                }
              }
              // If jobs are complete up to this point, set to running/completed
              const prevCompleted = prev.slice(0, idx).every(s => s.status === 'COMPLETED');
              if (prevCompleted) {
                return { ...stage, progress: 30, status: 'RUNNING' };
              }
              return stage;
            }

            // Stage 10: Executive Board compilation
            if (idx === 10) {
              const enginesDone = prev.slice(4, 10).every(s => s.status === 'COMPLETED');
              if (enginesDone) {
                return { ...stage, progress: 100, status: 'COMPLETED' };
              } else if (prev[9].status === 'COMPLETED') {
                return { ...stage, progress: 40, status: 'RUNNING' };
              }
            }

            return stage;
          });

          // Calculate average total progress
          const total = updated.reduce((acc, stage) => acc + stage.progress, 0);
          const avg = Math.round(total / updated.length);
          setOverallProgress(avg);

          // Update message
          if (avg < 25) {
            setStatusText('Constructing B2B SaaS Digital Twin...');
          } else if (avg < 55) {
            setStatusText('Compiling vector indexes & strategy rules...');
          } else if (avg < 85) {
            setStatusText('Running downstream growth models...');
          } else {
            setStatusText('Finalizing Executive Simulator command console...');
          }

          // Check if activation finished
          const allCompleted = updated.every(s => s.status === 'COMPLETED' || s.status === 'FAILED');
          if (allCompleted || avg === 100) {
            clearInterval(pollInterval);
            setTimeout(() => {
              router.push('/dashboard');
            }, 1000);
          }

          return updated;
        });

      } catch (err) {
        console.error(err);
      }
    };

    checkJobStatus();
    pollInterval = setInterval(checkJobStatus, 1500);

    return () => clearInterval(pollInterval);
  }, [overallProgress, router]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 select-none font-sans">
      <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-8 max-w-lg w-full backdrop-blur-xl space-y-6 shadow-2xl relative overflow-hidden">
        
        {/* Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex justify-center">
          <div className="relative">
            <Loader2 className="h-14 w-14 text-indigo-500 animate-spin" />
            <Sparkles className="h-5 w-5 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
          </div>
        </div>

        <div className="text-center space-y-1.5">
          <h1 className="text-lg font-black text-white tracking-tight uppercase">Twin Activation Pipeline</h1>
          <p className="text-slate-400 text-xs leading-relaxed max-w-xs mx-auto">
            Freezing context snapshot v1 and running downstream engines.
          </p>
        </div>

        {/* Global Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-slate-400">Pipeline Progress</span>
            <span className="text-indigo-400 font-extrabold">{overallProgress}%</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full transition-all duration-500" 
              style={{ width: `${overallProgress}%` }} 
            />
          </div>
        </div>

        {/* Dynamic status ticker */}
        <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-xs font-semibold text-indigo-300 flex items-center gap-2">
          <Zap className="h-4 w-4 text-indigo-400 animate-pulse shrink-0" />
          <span className="truncate">{statusText}</span>
        </div>

        {/* Pipeline Stage Indicators */}
        <div className="border-t border-white/5 pt-4 space-y-2 text-left">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Activation nodes</span>
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {pipeline.map((stage) => {
              const statusColors = {
                PENDING: 'text-slate-600 bg-white/5 border-white/5',
                RUNNING: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
                COMPLETED: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                FAILED: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
              };

              return (
                <div key={stage.key} className="flex flex-col gap-1.5 p-2 bg-white/5 border border-white/5 rounded-lg">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${stage.status === 'PENDING' ? 'text-slate-500' : 'text-slate-200'}`}>
                      {stage.name}
                    </span>
                    <span className={`text-[8px] font-mono px-2 py-0.5 rounded border uppercase font-extrabold ${statusColors[stage.status]}`}>
                      {stage.status}
                    </span>
                  </div>
                  {stage.status === 'RUNNING' && (
                    <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full animate-pulse" style={{ width: `${stage.progress}%` }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
