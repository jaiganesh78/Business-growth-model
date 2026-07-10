'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, 
  AlertTriangle, 
  Lightbulb, 
  Hourglass, 
  ArrowUpRight, 
  ShieldAlert, 
  Activity,
  CheckCircle2,
  Clock,
  Play,
  Layers,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Target,
  AlertCircle,
  Lock,
  Globe,
  Upload,
  Database,
  ArrowRight,
  Settings,
  ChevronUp,
  Loader2
} from 'lucide-react';

interface KPITreeNode {
  name: string;
  value: string;
  metricKey: string;
  trend: 'UP' | 'DOWN' | 'STABLE';
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  children?: KPITreeNode[];
}

interface AIRecommendTask {
  id: string;
  title: string;
  time: string;
  impact: 'High' | 'Medium' | 'Low';
  engines: string;
  gain: number;
  actionType: 'discovery' | 'website' | 'document';
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simCommand, setSimCommand] = useState('Scale mid-market organic marketing outreach channels');
  
  // Onboarding/Discovery completion status
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null);

  // Business telemetry details
  const [coverageScore, setCoverageScore] = useState(0);
  const [understandingScore, setUnderstandingScore] = useState(0);
  const [businessId, setBusinessId] = useState<string>('default-biz-id');

  // Dashboard states
  const [brief, setBrief] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [consensus, setConsensus] = useState<any[]>([]);
  const [kpiTree, setKpiTree] = useState<KPITreeNode | null>(null);
  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [operatingPlan, setOperatingPlan] = useState<any>(null);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'overall_health': true,
    'growth_score': true,
    'customer_health': true
  });

  // Inline inputs for Recommendation Center
  const [activeInlineTask, setActiveInlineTask] = useState<string | null>(null);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [crawling, setCrawling] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI Activity timeline logs
  const [activityLogs, setActivityLogs] = useState([
    { time: 'Just now', event: 'Strategy regenerated successfully based on v1 twin snapshot.' },
    { time: '10 mins ago', event: 'Digital Twin v1 frozen context package created.' },
    { time: '12 mins ago', event: 'Website crawling parsed: Pricing page blocks extracted.' },
    { time: '20 mins ago', event: 'Financial document statements parsed.' }
  ]);

  // Intelligent tasks
  const [aiTasks, setAiTasks] = useState<AIRecommendTask[]>([
    { id: 'pricing', title: 'Improve Pricing Understanding', time: '2 mins', impact: 'High', engines: 'Strategy, Sales', gain: 19, actionType: 'discovery' },
    { id: 'website', title: 'Upload Website Ingestion', time: '1 min', impact: 'High', engines: 'Marketing, Lead Gen', gain: 17, actionType: 'website' },
    { id: 'pitch', title: 'Upload Pitch Deck', time: '2 mins', engines: 'Strategy, Executive Board', gain: 11, impact: 'Medium', actionType: 'document' },
    { id: 'finance', title: 'Add Financial Report', time: '3 mins', engines: 'Analytics, Forecasting', gain: 14, impact: 'High', actionType: 'document' },
    { id: 'customer', title: 'Continue Customer Discovery', time: '2 mins', engines: 'Customer Success', gain: 8, impact: 'Medium', actionType: 'discovery' }
  ]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const sessionRes = await fetch(`/api/discovery/chat/session`);
      if (sessionRes.ok) {
        const sessionData = await sessionRes.json();
        if (sessionData.success) {
          const bizId = sessionData.data.businessId;
          setOnboardingCompleted(sessionData.data.onboardingCompleted);
          setBusinessId(bizId);

          // Get discovery state telemetry scores
          const stateRes = await fetch(`/api/discovery/${bizId}/state`);
          if (stateRes.ok) {
            const stateData = await stateRes.json();
            if (stateData.success) {
              setCoverageScore(stateData.data.overallCoverage);
              setUnderstandingScore(stateData.data.overallUnderstanding);
            }
          }

          if (!sessionData.data.onboardingCompleted) {
            setLoading(false);
            return; 
          }

          // Fetch Board data if onboarding is complete
          const runRes = await fetch(`/api/executive-board/run/${bizId}`, { method: 'POST' });
          if (runRes.ok) {
            const runData = await runRes.json();
            if (runData.success) {
              setBrief(runData.brief);
              setRecommendations(runData.recommendations || []);
              setConflicts(runData.conflicts || []);
              setConsensus(runData.consensus || []);
            }
          }

          // Fetch KPI Tree
          const treeRes = await fetch(`/api/executive-board/kpi-tree/${bizId}`);
          if (treeRes.ok) {
            const treeData = await treeRes.json();
            if (treeData.success) {
              setKpiTree(treeData.tree);
            }
          }

          // Fetch Roadmap
          const roadmapRes = await fetch(`/api/executive-board/roadmap/${bizId}`);
          if (roadmapRes.ok) {
            const roadmapData = await roadmapRes.json();
            if (roadmapData.success) {
              setRoadmap(roadmapData.roadmap || []);
            }
          }

          // Fetch Operating Plan
          const planRes = await fetch(`/api/executive-board/plan/${bizId}`);
          if (planRes.ok) {
            const planData = await planRes.json();
            if (planData.success) {
              setOperatingPlan(planData.plan);
            }
          }
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard board assets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async () => {
    if (!simCommand.trim() || !businessId) return;
    setSimulating(true);
    setSimulationResult(null);
    try {
      const res = await fetch(`/api/executive-board/simulate/${businessId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: simCommand })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSimulationResult(data.simulation);
        }
      }
    } catch (err) {
      console.error('Error simulating command:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleInlineWebsiteSubmit = async () => {
    if (!websiteUrl.trim() || crawling) return;
    setCrawling(true);
    try {
      const res = await fetch('/api/acquisition/website', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId, url: websiteUrl })
      });
      if (res.ok) {
        setTimeout(async () => {
          setCrawling(false);
          setWebsiteUrl('');
          setActiveInlineTask(null);
          // remove task from list
          setAiTasks(prev => prev.filter(t => t.id !== 'website'));
          // Log timeline
          setActivityLogs(prev => [
            { time: 'Just now', event: `Website crawling parsed: ${websiteUrl} analyzed.` },
            ...prev
          ]);
          await fetchDashboardData();
        }, 3000);
      }
    } catch {
      setCrawling(false);
    }
  };

  const handleInlineFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || uploading) return;
    setUploading(true);

    try {
      const fileContent = `Statement for pricing and leads CAC model of ${file.name}.`;
      const res = await fetch('/api/acquisition/document/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          fileName: file.name,
          fileContent,
          category: 'BUSINESS_PLAN',
          uploadedBy: 'Analyst'
        })
      });
      if (res.ok) {
        setUploading(false);
        setActiveInlineTask(null);
        setUploadedCount(prev => prev + 1);
        setAiTasks(prev => prev.filter(t => t.id !== activeInlineTask));
        setActivityLogs(prev => [
          { time: 'Just now', event: `Uploaded document indexed: ${file.name}` },
          ...prev
        ]);
        await fetchDashboardData();
      }
    } catch {
      setUploading(false);
    }
  };

  const renderKPITreeNode = (node: KPITreeNode, depth = 0) => {
    const isExpanded = expandedNodes[node.metricKey];
    const hasChildren = node.children && node.children.length > 0;
    
    const statusColors = {
      HEALTHY: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      WARNING: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      CRITICAL: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };

    return (
      <div key={node.metricKey} className="space-y-1.5">
        <div 
          onClick={hasChildren ? () => setExpandedNodes(prev => ({ ...prev, [node.metricKey]: !prev[node.metricKey] })) : undefined}
          className={`flex items-center justify-between p-2.5 rounded-lg border bg-white/5 border-white/5 transition-all ${hasChildren ? 'cursor-pointer hover:bg-white/10' : ''}`}
          style={{ marginLeft: `${depth * 12}px` }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            {hasChildren ? (
              isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-slate-400" /> : <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <span className="w-3.5 h-3.5 block" />
            )}
            <span className="text-xs font-medium text-slate-200 truncate">{node.name}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-300 font-bold">{node.value}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${statusColors[node.status]}`}>
              {node.trend === 'UP' ? '↑' : node.trend === 'DOWN' ? '↓' : '→'}
            </span>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-1.5">
            {node.children!.map(child => renderKPITreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Synchronizing Command center state...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 select-none font-sans">
      
      {/* Top Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight uppercase">Executive AI Command Center</h1>
          <p className="text-slate-400 text-xs mt-1">Unified consensus execution roadmap and KPI root-cause monitoring.</p>
        </div>
        {onboardingCompleted && (
          <button 
            onClick={fetchDashboardData}
            className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all border border-indigo-500/20 flex items-center gap-2 active:scale-95 text-white"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Sync Board Session</span>
          </button>
        )}
      </div>

      {/* LOCKED STATE: Onboarding Incomplete */}
      {onboardingCompleted === false && (
        <div className="space-y-6">
          {/* Twin progress header bar */}
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1.5 text-center sm:text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Discovery Status</span>
              <h2 className="text-lg font-black text-white uppercase tracking-tight">Business Twin: {Math.round(understandingScore)}% Complete</h2>
              <p className="text-xs text-slate-400">Complete your Business Discovery to unlock Strategy, Marketing, Sales, Forecasting, CS, and Analytics.</p>
            </div>
            <button 
              onClick={() => router.push('/onboarding')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-lg shadow-indigo-600/10 active:scale-95 transition-all border border-indigo-500/20 shrink-0"
            >
              <span>Resume Discovery</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Persistent Recommendation Center - AI Tasks */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Recommended Next Tasks</span>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {aiTasks.map(task => (
                <div key={task.id} className="bg-slate-900/60 border border-white/10 rounded-2xl p-4.5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border ${
                        task.impact === 'High' ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' : 'text-slate-400 bg-white/5 border-white/5'
                      }`}>{task.impact} Impact</span>
                      <span className="text-[10px] text-emerald-400 font-bold font-mono">+{task.gain}% AI Gain</span>
                    </div>
                    <h3 className="text-xs font-bold text-slate-200">{task.title}</h3>
                    <div className="text-[10px] text-slate-500 font-medium">
                      <p>Time: {task.time} | Affects: {task.engines}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5">
                    {activeInlineTask === task.id ? (
                      <div className="space-y-2 pt-1">
                        {task.actionType === 'website' && (
                          <div className="space-y-2">
                            <input 
                              type="text" 
                              placeholder="https://..." 
                              value={websiteUrl}
                              onChange={(e) => setWebsiteUrl(e.target.value)}
                              className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-[10px] text-white focus:outline-none focus:border-indigo-500 font-mono"
                            />
                            <div className="flex gap-2">
                              <button 
                                onClick={handleInlineWebsiteSubmit}
                                disabled={crawling}
                                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] font-bold"
                              >
                                {crawling ? 'Crawling...' : 'Submit'}
                              </button>
                              <button onClick={() => setActiveInlineTask(null)} className="px-3 py-1 bg-white/5 rounded text-[10px] text-slate-400">Cancel</button>
                            </div>
                          </div>
                        )}
                        {task.actionType === 'document' && (
                          <div className="space-y-2">
                            <input type="file" ref={fileInputRef} onChange={handleInlineFileUpload} className="hidden" accept=".pdf,.docx,.txt" />
                            <button 
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading}
                              className="w-full py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/35 rounded text-[10px] font-bold"
                            >
                              {uploading ? 'Parsing...' : 'Select & Upload File'}
                            </button>
                            <button onClick={() => setActiveInlineTask(null)} className="w-full py-1 text-[9px] text-slate-500 text-center font-bold">Cancel</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (task.actionType === 'discovery') {
                            router.push('/onboarding');
                          } else {
                            setActiveInlineTask(task.id);
                          }
                        }}
                        className="w-full py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[10px] font-bold transition-all border border-white/5 hover:border-white/10 flex items-center justify-center gap-1"
                      >
                        {task.actionType === 'discovery' ? 'Start Task' : 'Upload Now'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Locked Downstream growth engine cards grid */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Downstream Growth Engines</span>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'Strategy Engine', needs: 'Pricing model, Customers, Website goals', gain: 18 },
                { name: 'Marketing Engine', needs: 'Customer personas, Ad spend, Channels', gain: 12 },
                { name: 'Sales Engine', needs: 'Sales pipeline, Conversion rate, Pricing', gain: 15 },
                { name: 'Forecasting (CS/Analytics)', needs: 'Monthly revenue, Headcount, Run-rates', gain: 14 },
                { name: 'Customer Success', needs: 'Churn rate, Support tickets, CAC scale', gain: 11 },
                { name: 'Analytics Engine', needs: 'KPI metrics, Revenue profiles, Operations', gain: 16 }
              ].map((engine, idx) => (
                <div key={idx} className="bg-slate-900/40 border border-white/10 rounded-3xl p-5 flex flex-col justify-between min-h-[170px] relative overflow-hidden">
                  {/* Backdrop lock icon */}
                  <div className="absolute right-4 top-4 text-slate-700/40">
                    <Lock className="h-10 w-10" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <Lock className="h-4 w-4 text-indigo-400 shrink-0" />
                      <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider">{engine.name}</h3>
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium space-y-1">
                      <p className="text-rose-400/80">Status: LOCKED</p>
                      <p>Requires: {engine.needs}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px]">
                    <span className="text-indigo-400 font-bold">Accuracy Gain: +{engine.gain}%</span>
                    <button 
                      onClick={() => router.push('/onboarding')}
                      className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-indigo-600 hover:text-white rounded-lg text-[9px] font-bold text-slate-300 transition-all shrink-0"
                    >
                      Resume Discovery
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE DASHBOARD STATE: Onboarding Completed */}
      {onboardingCompleted === true && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Main workspace panels (Left 3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Decision Simulator Panel */}
            <div className="bg-slate-900/80 border border-white/10 rounded-3xl p-5 space-y-4 backdrop-blur-lg">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-400" />
                <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Executive Decision Simulator</h2>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={simCommand}
                  onChange={(e) => setSimCommand(e.target.value)}
                  placeholder="Type simulated command (e.g. Increase ad budget by 20%, Hire 2 SDR representatives)..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button 
                  onClick={handleSimulate}
                  disabled={simulating}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-2 active:scale-95 transition-all border border-emerald-500/20"
                >
                  <Play className="h-3.5 w-3.5" />
                  {simulating ? 'Simulating...' : 'Simulate'}
                </button>
              </div>

              {/* Simulation Result */}
              {simulationResult && (
                <div className="mt-4 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-3 animate-fadeIn">
                  <div className="flex justify-between items-center pb-2 border-b border-emerald-500/20">
                    <span className="text-xs font-bold text-emerald-400">Simulation Projections Summary</span>
                    <span className="text-[10px] font-mono bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-300 font-bold">Confidence: {simulationResult.confidence}%</span>
                  </div>
                  <p className="text-xs text-slate-350 leading-relaxed font-medium">{simulationResult.executiveSummary}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <span className="text-[9px] text-slate-500 uppercase tracking-wide">Revenue Impact</span>
                      <p className="font-bold text-white mt-0.5">{simulationResult.revenueImpact}</p>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <span className="text-[9px] text-slate-500 uppercase tracking-wide">CAC Delta</span>
                      <p className="font-bold text-white mt-0.5">{simulationResult.cacImpact}</p>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <span className="text-[9px] text-slate-500 uppercase tracking-wide">LTV Projections</span>
                      <p className="font-bold text-white mt-0.5">{simulationResult.ltvImpact}</p>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                      <span className="text-[9px] text-slate-500 uppercase tracking-wide">Growth Index</span>
                      <p className="font-bold text-white mt-0.5">{simulationResult.growthScoreImpact}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Grid layout for KPI Tree & Debate dialogues */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* KPI Hierarchy (2 cols) */}
              <div className="md:col-span-2 bg-slate-900/50 border border-white/10 rounded-3xl p-5 backdrop-blur-md">
                <div className="flex items-center gap-2 pb-3 border-b border-white/5 mb-4">
                  <Activity className="h-4.5 w-4.5 text-indigo-400" />
                  <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Root-Cause KPI Hierarchy</h2>
                </div>
                <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                  {kpiTree ? renderKPITreeNode(kpiTree) : (
                    <div className="py-6 text-center text-xs text-slate-500">Loading KPI tree...</div>
                  )}
                </div>
              </div>

              {/* Debate logs (3 cols) */}
              <div className="md:col-span-3 bg-slate-900/50 border border-white/10 rounded-3xl p-5 backdrop-blur-md flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
                    <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Board Consensus Debate Logs</h2>
                  </div>
                  {brief && (
                    <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">
                      Consensus: {brief.consensus}%
                    </span>
                  )}
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto max-h-[320px] pr-1">
                  {consensus.length > 0 ? consensus.map((cMsg, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-white/5 bg-white/5 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-indigo-300 uppercase tracking-wide">{cMsg.engineName} representative</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${cMsg.voteType === 'SUPPORT' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>{cMsg.voteType}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">"{cMsg.reason}"</p>
                    </div>
                  )) : (
                    <div className="py-6 text-center text-slate-500 text-xs">No active consensus debate logs.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Growth Engines Workspace Portal */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Growth Engine Portals</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: 'Strategy Engine', path: '/strategy', desc: 'Strategic objectives, swot indices, roadmap models.', status: 'Active' },
                  { name: 'Marketing Engine', path: '/marketing', desc: 'Campaign structures, channels mix, messaging vectors.', status: 'Active' },
                  { name: 'Lead Gen Engine', path: '/leads', desc: 'ICP segments and pipeline forecast modeling.', status: 'Active' },
                  { name: 'Sales Engine', path: '/sales', desc: 'Pipeline deal health scoring metrics.', status: 'Active' },
                  { name: 'Analytics Engine', path: '/analytics', desc: 'Deep business health scoring trend metrics.', status: 'Active' },
                  { name: 'Customer Success', path: '/customer-success', desc: 'LTV CAC projections and churn alerts.', status: 'Active' }
                ].map((engine, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => router.push(engine.path)}
                    className="bg-slate-900/40 border border-white/10 hover:border-indigo-500/20 cursor-pointer rounded-2xl p-4.5 space-y-3 flex flex-col justify-between hover:shadow-lg transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-200">{engine.name}</span>
                        <span className="text-[8px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-extrabold uppercase">Ready</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">{engine.desc}</p>
                    </div>
                    <span className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                      <span>Open Workspace</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right sidebar: AI timeline activity log, Action items, and Plan logs (Right 1 col) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Living Activity Log Timeline */}
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-5 space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">AI activity timeline</span>
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {activityLogs.map((log, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start text-xs">
                    <Clock className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-500 block font-mono">{log.time}</span>
                      <p className="text-slate-300 leading-normal font-medium">{log.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CEO action items */}
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">CEO action items</span>
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {recommendations.length > 0 ? recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-white/5 bg-white/5 text-xs space-y-1">
                    <span className="font-bold text-indigo-400 font-semibold">{rec.title}</span>
                    <p className="text-slate-350">{rec.description}</p>
                    <div className="text-[9px] text-slate-500 pt-1 flex justify-between font-mono">
                      <span>Owner: {rec.representative}</span>
                      <span>Impact: {rec.estimatedValue || 'High'}</span>
                    </div>
                  </div>
                )) : (
                  <div className="py-6 text-center text-xs text-slate-500">No action items recommendation.</div>
                )}
              </div>
            </div>

            {/* Plan Priorities */}
            <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-5 space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Execution Plan</span>
              <div className="space-y-2 text-xs">
                <span className="text-[9px] text-slate-500 font-mono block">Today's priority</span>
                {operatingPlan ? (
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/5 leading-relaxed text-slate-300">
                    {JSON.parse(operatingPlan.todayPriorities || '[]').join(', ') || 'Audit operations'}
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Loading priorities...</p>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
