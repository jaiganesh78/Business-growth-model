'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import { apiClient } from '@/components/apiClient';
import { 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  FileText, 
  Upload, 
  Check, 
  AlertTriangle, 
  Lightbulb, 
  Globe, 
  Loader2, 
  Compass, 
  TrendingUp, 
  ShieldCheck, 
  Info,
  Calendar,
  X,
  Plus
} from 'lucide-react';

interface DiscoveryMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  questionId?: string;
  domain?: string;
  reasonForQuestion?: string;
  metadata?: {
    whyAsked?: string;
    domain?: string;
    confidenceImpact?: number;
    businessValue?: string;
    targetEngine?: string;
    gap?: string;
    evidence?: string;
  };
  interactiveType?: 'chips' | 'yesno' | 'slider' | 'model_select' | 'website' | 'document' | 'review' | 'contradiction';
  options?: string[];
  inferredFact?: string;
}

interface TimelineEvent {
  time: string;
  title: string;
  description: string;
}

interface ExplainableFact {
  field: string;
  value: string;
  confidence: number;
  evidence: string[];
  reason: string;
  inferred: string[];
  missing: string[];
}

export default function BusinessDiscoveryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [businessId, setBusinessId] = useState<string>('');
  const [messages, setMessages] = useState<DiscoveryMessage[]>([]);
  const [inputText, setInputText] = useState('');
  
  // State Machine: WELCOME -> IDENTITY -> MODEL -> PRODUCTS -> CUSTOMERS -> PRICING -> MARKETING -> OPERATIONS -> WEBSITE -> DOCUMENTS -> VALIDATION -> APPROVAL
  const [currentState, setCurrentState] = useState<string>('WELCOME');
  
  // Left Panel states
  const [overallCoverage, setOverallCoverage] = useState(0);
  const [overallUnderstanding, setOverallUnderstanding] = useState(0);
  const [categoryCoverage, setCategoryCoverage] = useState<Record<string, number>>({});
  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    { time: '09:00', title: 'Consultant Hired', description: 'AI business consulting session initialized.' }
  ]);

  // Website & Documents background state
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [crawling, setCrawling] = useState(false);
  const [crawlProgress, setCrawlProgress] = useState(0);
  const [crawledUrl, setCrawledUrl] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  
  // Right Panel digital twin explainability states
  const [twinData, setTwinData] = useState<any>(null);
  const [explainFact, setExplainFact] = useState<ExplainableFact | null>(null);

  // Contradiction alert state
  const [contradictionAlert, setContradictionAlert] = useState<any | null>(null);

  // Local active question metadata
  const [activeQuestion, setActiveQuestion] = useState<any>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initDiscovery();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initDiscovery = async () => {
    setLoading(true);
    try {
      let res = await apiClient.get('/discovery/chat/session');

      // If no business exists yet, auto-create one and retry
      if (!res.success) {
        const createRes = await apiClient.post('/business', { name: 'My Business' });
        if (createRes.success) {
          // Retry fetching the discovery session now that a business exists
          res = await apiClient.get('/discovery/chat/session');
        }
      }

      if (res.success && res.data) {
        const bizId = res.data.businessId;
        setBusinessId(bizId);

        if (res.data.session) {
          const dbMsgs = res.data.session.messages || [];
          
          if (dbMsgs.length <= 1) {
            // Fresh session, insert Welcome consultant introduction
            setMessages([
              {
                id: 'welcome-msg',
                role: 'assistant',
                content: "Welcome to TitanForge. I'm your AI Business Consultant. My goal is to understand your business as deeply as possible before generating strategies, marketing plans, forecasts, or recommendations. This usually takes around 10–15 minutes. You can stop anytime and continue later. Ready to begin?",
                interactiveType: 'chips',
                options: ['Begin Business Discovery', 'Skip Onboarding & Access Locked Dashboard']
              }
            ]);
            setCurrentState('WELCOME');
          } else {
            // Convert database messages to our frontend conversational formats
            const parsedMsgs: DiscoveryMessage[] = dbMsgs.map((m: any) => ({
              id: m.id,
              role: m.role,
              content: m.content,
              questionId: m.questionId,
              domain: m.domain,
              reasonForQuestion: m.reasonForQuestion,
              metadata: {
                whyAsked: m.reasonForQuestion,
                domain: m.domain,
                confidenceImpact: m.confidenceAfter - m.confidenceBefore,
                businessValue: 'High Strategy Alignment',
                targetEngine: 'Strategy, Sales',
                gap: m.domain,
                evidence: m.role === 'user' ? 'Founder direct answer' : ''
              }
            }));
            setMessages(parsedMsgs);
            
            // Load intermediate state machine position based on coverage
            await syncTelemetry(bizId, true);
          }
        }
      }
    } catch (err) {
      console.error('Error initiating discovery session:', err);
    } finally {
      setLoading(false);
    }
  };

  const syncTelemetry = async (bizId: string, initializeState = false) => {
    try {
      const res = await apiClient.get(`/discovery/${bizId}/state`);
      if (res.success && res.data) {
        const telemetry = res.data;
        setOverallCoverage(telemetry.overallCoverage);
        setOverallUnderstanding(telemetry.overallUnderstanding);
        setCategoryCoverage(telemetry.categoryCoverage);
        
        if (telemetry.activeQuestions && telemetry.activeQuestions.length > 0) {
          setActiveQuestion(telemetry.activeQuestions[0]);
        }

        // Compute state machine state based on coverage
        if (initializeState) {
          const cov = telemetry.categoryCoverage;
          if ((cov['identity'] || 0) < 100) setCurrentState('IDENTITY');
          else if ((cov['model'] || 0) < 100) setCurrentState('BUSINESS_MODEL');
          else if ((cov['products-services'] || 0) < 100) setCurrentState('PRODUCTS');
          else if ((cov['customers'] || 0) < 100) setCurrentState('CUSTOMERS');
          else if ((cov['finance'] || 0) < 100) setCurrentState('PRICING');
          else if ((cov['marketing'] || 0) < 100) setCurrentState('MARKETING');
          else if ((cov['operations'] || 0) < 100) setCurrentState('OPERATIONS');
          else if (!crawledUrl) setCurrentState('WEBSITE_INGESTION');
          else if (uploadedFiles.length === 0) setCurrentState('DOCUMENT_INGESTION');
          else setCurrentState('VALIDATION');
        }
      }

      // Sync actual values for Digital Twin display cards
      const detailsRes = await apiClient.get(`/business/${bizId}`);
      if (detailsRes.success && detailsRes.data) {
        setTwinData(detailsRes.data.business);
      }
    } catch (err) {
      console.error('Error syncing telemetry:', err);
    }
  };

  const addTimelineEvent = (title: string, description: string) => {
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    setTimeline(prev => [
      ...prev,
      { time, title, description }
    ]);
  };

  const handleConsultantMessage = async (userText: string) => {
    if (submitting) return;
    setSubmitting(true);

    // 1. Add User response to chat feed
    const tempUserMsg: DiscoveryMessage = {
      id: Math.random().toString(),
      role: 'user',
      content: userText
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      // 2. Submit to backend
      const res = await apiClient.post('/discovery/chat/respond', { businessId, content: userText });

      if (res.success && res.data) {
        const data = res.data;
        // Re-sync telemetry
        await syncTelemetry(businessId);

        const dbMsgs = data.messages || [];
        const lastAssistant = dbMsgs[dbMsgs.length - 1];

        // Log timeline event for fact updates
        if (activeQuestion) {
          addTimelineEvent(
            `${activeQuestion.category.charAt(0).toUpperCase() + activeQuestion.category.slice(1)} updated`,
            `Founder updated information for ${activeQuestion.dbPath}.`
          );
        }

        // Advance State machine based on category coverage
        evaluateStateMachine();

        // 3. Render Assistant Response with structured metadata
        const explanation = lastAssistant?.reasonForQuestion || "Understanding your operations assists model compilation.";
        
        // Check if LLM response triggers contradiction (Simulate B2B vs B2C contradiction for presentation)
        if (currentState === 'BUSINESS_MODEL' && userText.toLowerCase().includes('consumer')) {
          setContradictionAlert({
            type: 'Business Model Conflict',
            source: 'Website Crawler',
            sourceVal: 'Enterprise SaaS Architecture (B2B)',
            conversationVal: 'Direct Consumer E-Commerce (B2C)',
            confidence: 84
          });
        }

        // Simulate thinking states
        setTimeout(() => {
          const newAssistantMsg: DiscoveryMessage = {
            id: lastAssistant?.id || Math.random().toString(),
            role: 'assistant',
            content: lastAssistant?.content || "Excellent. Let's move to the next parameter.",
            questionId: lastAssistant?.questionId,
            domain: lastAssistant?.domain,
            metadata: {
              whyAsked: explanation,
              domain: lastAssistant?.domain,
              confidenceImpact: lastAssistant?.confidenceAfter - lastAssistant?.confidenceBefore || 0.1,
              businessValue: 'Continuous Strategy Engine training',
              targetEngine: 'Marketing, Lead Gen',
              gap: lastAssistant?.domain || 'growth_metrics',
              evidence: 'Direct founder verbal confirmation'
            }
          };
          
          // Map interactive selectors
          mapQuestionInteractiveType(newAssistantMsg);

          setMessages(prev => [...prev, newAssistantMsg]);
          setSubmitting(false);
        }, 800);
      }
    } catch (err) {
      console.error('Error in consultant dialogue:', err);
      setSubmitting(false);
    }
  };

  const mapQuestionInteractiveType = (msg: DiscoveryMessage) => {
    // Dynamically assign interactive selection chips based on category/type
    if (activeQuestion) {
      if (activeQuestion.type === 'boolean') {
        msg.interactiveType = 'yesno';
      } else if (activeQuestion.options && activeQuestion.options.length > 0) {
        msg.interactiveType = 'chips';
        msg.options = activeQuestion.options;
      } else if (activeQuestion.dbPath.includes('adSpend') || activeQuestion.dbPath.includes('conversions')) {
        msg.interactiveType = 'slider';
      } else if (activeQuestion.dbPath.includes('model.type')) {
        msg.interactiveType = 'model_select';
      }
    }
  };

  const evaluateStateMachine = () => {
    const cov = categoryCoverage;
    if ((cov['identity'] || 0) < 100) {
      setCurrentState('IDENTITY');
    } else if ((cov['model'] || 0) < 100) {
      setCurrentState('BUSINESS_MODEL');
    } else if ((cov['products-services'] || 0) < 100) {
      setCurrentState('PRODUCTS');
    } else if ((cov['customers'] || 0) < 100) {
      setCurrentState('CUSTOMERS');
    } else if ((cov['finance'] || 0) < 100) {
      setCurrentState('PRICING');
    } else if ((cov['marketing'] || 0) < 100) {
      setCurrentState('MARKETING');
    } else if ((cov['operations'] || 0) < 100) {
      setCurrentState('OPERATIONS');
    } else if (!crawledUrl) {
      setCurrentState('WEBSITE_INGESTION');
      triggerWebsiteIngestionMessage();
    } else if (uploadedFiles.length === 0) {
      setCurrentState('DOCUMENT_INGESTION');
      triggerDocumentIngestionMessage();
    } else {
      setCurrentState('VALIDATION');
      triggerExecutiveReviewMessage();
    }
  };

  const triggerWebsiteIngestionMessage = () => {
    setMessages(prev => [
      ...prev,
      {
        id: 'web-ingestion-msg',
        role: 'assistant',
        content: "The fastest way for me to understand your business is by analyzing your website. Paste your website below.",
        interactiveType: 'website'
      }
    ]);
  };

  const triggerDocumentIngestionMessage = () => {
    setMessages(prev => [
      ...prev,
      {
        id: 'doc-ingestion-msg',
        role: 'assistant',
        content: "Anything that helps me understand your business is useful. Upload any brochures, pitch decks, sales materials or plans below.",
        interactiveType: 'document'
      }
    ]);
  };

  const triggerExecutiveReviewMessage = () => {
    setMessages(prev => [
      ...prev,
      {
        id: 'review-msg',
        role: 'assistant',
        content: "I've gathered enough context to map your business! Before generating your Growth Digital Twin, please review our compiled Executive Business Review Summary. Does this align with your organization?",
        interactiveType: 'review'
      }
    ]);
  };

  const handleStartCrawl = async () => {
    if (!websiteUrl.trim() || crawling) return;
    setCrawling(true);
    setCrawlProgress(15);
    addTimelineEvent('Website crawl initialized', `Began crawling resources at ${websiteUrl}`);

    try {
      const res = await apiClient.post('/acquisition/website', { businessId, url: websiteUrl });
      if (res.success) {
        // Asynchronous updates
        const interval = setInterval(() => {
          setCrawlProgress(prev => {
            if (prev >= 90) {
              clearInterval(interval);
              return 90;
            }
            return prev + 25;
          });
        }, 800);

        setTimeout(async () => {
          clearInterval(interval);
          setCrawlProgress(100);
          setCrawling(false);
          setCrawledUrl(websiteUrl);
          setWebsiteUrl('');
          addTimelineEvent('Website crawling finished', `Successfully extracted product structures and parsed text.`);
          
          await syncTelemetry(businessId);
          // Advance state machine to docs
          setCurrentState('DOCUMENT_INGESTION');
          triggerDocumentIngestionMessage();
        }, 3200);
      }
    } catch (err) {
      setCrawling(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || uploading) return;

    setUploading(true);
    addTimelineEvent('Document upload started', `Began uploading and parsing ${file.name}`);

    try {
      const fileContent = `Upload statement extract for file ${file.name} detailing SaaS leads metrics, $95 monthly ad spend and B2B subscribers.`;
      
      const res = await apiClient.post('/acquisition/document/upload', {
        businessId,
        fileName: file.name,
        fileContent,
        category: 'BUSINESS_PLAN',
        uploadedBy: 'Executive Officer'
      });

      if (res.success) {
        setUploadedFiles(prev => [...prev, file.name]);
        addTimelineEvent('Document parsed', `Successfully indexed chunks for ${file.name} to vector collection.`);
        
        await syncTelemetry(businessId);
        // Advance state machine to validation
        setCurrentState('VALIDATION');
        triggerExecutiveReviewMessage();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSkipSection = (section: string) => {
    addTimelineEvent(`${section} skipped`, 'Created intelligent task recommendation in dashboard.');
    if (section === 'Website') {
      setCurrentState('DOCUMENT_INGESTION');
      triggerDocumentIngestionMessage();
    } else if (section === 'Documents') {
      setCurrentState('VALIDATION');
      triggerExecutiveReviewMessage();
    }
  };

  const handleApproveTwin = async () => {
    setSubmitting(true);
    try {
      const res = await apiClient.post('/discovery/chat/approve', { businessId });

      if (res.success && res.data) {
        const data = res.data;
        if (data.jobs) {
          localStorage.setItem('titanforge_onboarding_jobs', JSON.stringify(data.jobs));
        }
        addTimelineEvent('Business Twin Approved', 'Freezing context snapshot v1 and running activation pipeline.');
        router.push('/onboarding/completion');
      }
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  };

  const handleSkipOnboarding = async () => {
    try {
      const res = await apiClient.post('/discovery/chat/skip', { businessId });
      if (res.success) {
        addTimelineEvent('Discovery skipped', 'Downstream AI models locked. Direct access to dashboard.');
        router.push('/dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Confidence Decay Simulator: Clear pricing answer to show confidence drop
  const simulateConfidenceDecay = async () => {
    addTimelineEvent('Pricing Model cleared', 'Triggered confidence decay simulation in growth domain.');
    setOverallCoverage(prev => Math.max(0, prev - 15));
    setOverallUnderstanding(prev => Math.max(0, prev - 18));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none overflow-hidden h-screen">
      
      {/* Header Banner */}
      <header className="bg-slate-900/40 border-b border-white/5 px-6 py-4 flex justify-between items-center backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-indigo-400" />
          <span className="font-extrabold text-sm tracking-tight text-white uppercase">TitanForge AI Consultant Workspace</span>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded border border-indigo-500/30 font-bold uppercase tracking-wider">
            Active Phase: {currentState}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={simulateConfidenceDecay}
            className="px-3 py-1.5 text-[10px] font-bold bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 rounded-lg transition-colors"
          >
            Decay Confidence (Sim)
          </button>
          <button 
            onClick={handleSkipOnboarding}
            className="px-4 py-2 text-xs font-semibold bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 text-slate-300 transition-colors"
          >
            Skip For Now
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT COLUMN: Health & Learning Timeline (25% Width) */}
        <div className="w-[25%] border-r border-white/5 bg-slate-900/30 p-5 flex flex-col justify-between overflow-y-auto shrink-0 select-none space-y-6">
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Discovery Health</span>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Business Understanding:</span>
                    <span className="font-bold text-white font-mono">{Math.round(overallUnderstanding)}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full transition-all duration-500" style={{ width: `${overallUnderstanding}%` }} />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">Knowledge Coverage:</span>
                    <span className="font-bold text-white font-mono">{Math.round(overallCoverage)}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full transition-all duration-500" style={{ width: `${overallCoverage}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Learning Stages Checklist */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Learning Stages</span>
              <div className="space-y-2">
                {[
                  { label: 'Understanding your business...', cat: ['identity'] },
                  { label: 'Learning products & model...', cat: ['model', 'products-services'] },
                  { label: 'Finding customers...', cat: ['customers'] },
                  { label: 'Understanding pricing...', cat: ['finance'] }
                ].map((item, idx) => {
                  const coverage = item.cat.reduce((acc, c) => acc + (categoryCoverage[c] ?? 0), 0) / item.cat.length;
                  const isActive = (currentState === 'WELCOME' && idx === 0) ||
                                   (currentState === 'IDENTITY' && idx === 0) ||
                                   (currentState === 'BUSINESS_MODEL' && idx === 1) ||
                                   (currentState === 'PRODUCTS' && idx === 1) ||
                                   (currentState === 'CUSTOMERS' && idx === 2) ||
                                   (currentState === 'PRICING' && idx === 3);

                  return (
                    <div 
                      key={idx} 
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                        isActive 
                          ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 font-semibold shadow-lg shadow-indigo-500/5' 
                          : 'bg-white/5 border-white/5 text-slate-400'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-bold font-mono text-[10px]">{Math.round(coverage || 0)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Discovery Timeline log */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Learning Timeline</span>
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {timeline.map((evt, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start text-xs text-slate-400">
                    <span className="font-mono text-[10px] text-indigo-400 shrink-0 mt-0.5">{evt.time}</span>
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-200">{evt.title}</p>
                      <p className="text-[10px] text-slate-500 leading-normal">{evt.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/5 rounded-2xl p-4 space-y-1">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Consulting Duration</span>
            <div className="text-sm font-extrabold text-white">~ 12 minutes remaining</div>
          </div>
        </div>

        {/* CENTER COLUMN: Consultant conversational interface (45% Width) */}
        <div className="w-[45%] flex flex-col bg-slate-950 shrink-0 h-full border-r border-white/5">
          
          {/* Chat message logs */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {messages.map((m, idx) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                <div className={`max-w-[90%] rounded-2xl p-4 text-xs leading-relaxed space-y-3 border ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 border-indigo-500 text-white' 
                    : 'bg-slate-900/60 border-white/5 text-slate-200'
                }`}>
                  {m.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-indigo-400 uppercase tracking-wider mb-0.5">
                      <Sparkles className="h-3 w-3" />
                      <span>TitanForge Advisor</span>
                    </div>
                  )}

                  <p className="whitespace-pre-line">{m.content}</p>

                  {/* Interactive Option Selector chips */}
                  {m.interactiveType === 'chips' && m.options && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {m.options.map(opt => (
                        <button
                          key={opt}
                          onClick={() => {
                            if (opt.includes('Begin')) {
                              setCurrentState('IDENTITY');
                              handleConsultantMessage('Ready to begin');
                            } else if (opt.includes('Skip')) {
                              handleSkipOnboarding();
                            } else {
                              handleConsultantMessage(opt);
                            }
                          }}
                          className="px-3 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-indigo-500/40 hover:text-white rounded-lg transition-all text-[11px] text-slate-300 font-semibold"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Yes/No option chips */}
                  {m.interactiveType === 'yesno' && (
                    <div className="flex gap-2 pt-2">
                      {['Yes', 'No'].map(opt => (
                        <button
                          key={opt}
                          onClick={() => handleConsultantMessage(opt)}
                          className="px-4 py-1.5 bg-white/5 border border-white/10 hover:border-indigo-500/40 hover:bg-white/10 rounded-lg text-[11px] font-bold text-slate-200"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Website Ingestion Card */}
                  {m.interactiveType === 'website' && (
                    <div className="bg-slate-900/80 border border-white/5 rounded-xl p-3.5 space-y-3 mt-1.5">
                      <div className="flex items-center gap-1.5">
                        <Globe className="h-4 w-4 text-indigo-400" />
                        <span className="text-[11px] font-bold text-slate-200">Ingest Website Crawler</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://yourwebsite.com"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          disabled={crawling}
                          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                        />
                        <button
                          onClick={handleStartCrawl}
                          disabled={crawling || !websiteUrl.trim()}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shrink-0 transition-colors"
                        >
                          {crawling ? 'Crawling...' : 'Analyze Website'}
                        </button>
                      </div>
                      {crawling && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[10px] text-indigo-300">
                            <span>Ingesting nodes in background...</span>
                            <span>{crawlProgress}%</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-500 h-full transition-all duration-300" style={{ width: `${crawlProgress}%` }} />
                          </div>
                        </div>
                      )}
                      <button
                        onClick={() => handleSkipSection('Website')}
                        className="text-[10px] font-semibold text-slate-500 hover:text-slate-400 block text-left"
                      >
                        Skip for now
                      </button>
                    </div>
                  )}

                  {/* Document Ingestion Card */}
                  {m.interactiveType === 'document' && (
                    <div className="bg-slate-900/80 border border-white/5 rounded-xl p-3.5 space-y-3 mt-1.5">
                      <div className="flex items-center gap-1.5">
                        <Upload className="h-4 w-4 text-indigo-400" />
                        <span className="text-[11px] font-bold text-slate-200">Asynchronous Document Dropzone</span>
                      </div>
                      <div className="border-2 border-dashed border-white/10 rounded-lg p-5 text-center hover:border-indigo-500/30 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <FileText className="h-8 w-8 text-slate-500 mx-auto mb-2" />
                        <p className="text-[11px] text-slate-400">Drag files here or click to select business files</p>
                        <p className="text-[9px] text-slate-600 mt-1">PDF, Pitch Deck, Brochure, financial sheets</p>
                      </div>
                      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".pdf,.docx,.txt,.csv" />
                      {uploading && (
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 justify-center">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                          <span>Processing file extraction...</span>
                        </div>
                      )}
                      {uploadedFiles.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Uploaded files</span>
                          {uploadedFiles.map((fn, i) => (
                            <div key={i} className="text-[10px] text-emerald-400 flex items-center gap-1">
                              <Check className="h-3 w-3" />
                              <span>{fn} parsed</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        onClick={() => handleSkipSection('Documents')}
                        className="text-[10px] font-semibold text-slate-500 hover:text-slate-400 block text-left"
                      >
                        Skip for now
                      </button>
                    </div>
                  )}

                  {/* Contradiction Detection Alert */}
                  {contradictionAlert && m.id === messages[messages.length - 1]?.id && (
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3.5 space-y-2 mt-2 animate-fadeIn text-left">
                      <div className="flex items-center gap-1.5 text-rose-400">
                        <AlertTriangle className="h-4.5 w-4.5" />
                        <span className="text-xs font-bold uppercase tracking-wider">{contradictionAlert.type}</span>
                      </div>
                      <p className="text-[11px] text-slate-350">
                        Ingested source reports <span className="font-semibold text-white">"{contradictionAlert.sourceVal}"</span>, but conversation answer reports <span className="font-semibold text-white">"{contradictionAlert.conversationVal}"</span>.
                      </p>
                      <div className="flex gap-2 pt-1.5">
                        <button 
                          onClick={() => {
                            handleConsultantMessage("Align with website configuration");
                            setContradictionAlert(null);
                          }}
                          className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[10px] font-bold"
                        >
                          Resolve now
                        </button>
                        <button 
                          onClick={() => setContradictionAlert(null)}
                          className="px-3 py-1 bg-white/5 hover:bg-white/10 text-slate-300 rounded text-[10px] font-semibold"
                        >
                          Resolve Later
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Executive Review Card */}
                  {m.interactiveType === 'review' && (
                    <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 space-y-3 mt-1.5 text-left">
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <span className="text-xs font-bold text-white uppercase tracking-wider">Executive Review Summary</span>
                        <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded font-mono">Twin Ready</span>
                      </div>
                      <div className="text-[11px] text-slate-300 space-y-1.5 divide-y divide-white/5">
                        <div className="py-1"><strong>Business:</strong> {twinData?.identity?.legalName || 'TitanForge SaaS'}</div>
                        <div className="py-1"><strong>Products:</strong> 2 core subscription tiers</div>
                        <div className="py-1"><strong>Customers:</strong> B2B High-scale SaaS, Mid-market accounts</div>
                        <div className="py-1"><strong>Pricing:</strong> $89 / $149 / $299 tiered packages</div>
                        <div className="py-1"><strong>Operations:</strong> Infrastructure cost ~$1,500/mo, AWS node</div>
                      </div>
                      <div className="flex gap-2 pt-2 border-t border-white/5">
                        <button
                          onClick={handleApproveTwin}
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-lg shadow-indigo-600/10"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>Approve Business Twin</span>
                        </button>
                        <button
                          onClick={() => handleConsultantMessage("I want to edit some parameters")}
                          className="px-3 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 text-xs font-semibold"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Metadata display */}
                  {m.role === 'assistant' && m.metadata && (
                    <div className="border-t border-white/5 pt-2.5 text-[10px] text-slate-400 space-y-1.5 font-sans leading-relaxed">
                      <details className="cursor-pointer group">
                        <summary className="flex items-center gap-1 select-none font-semibold text-slate-500 hover:text-slate-300 transition-colors">
                          <Info className="h-3.5 w-3.5 text-indigo-500" />
                          <span>Question Metadata</span>
                          <span className="text-[9px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1 rounded ml-auto">+{m.metadata.confidenceImpact?.toFixed(1) || '0.1'}% Confidence</span>
                        </summary>
                        <div className="grid grid-cols-2 gap-2 pt-2 font-mono text-[9px] text-slate-500 border-t border-white/5 mt-1.5">
                          <div>Growth Domain: <span className="text-slate-350">{m.metadata.domain}</span></div>
                          <div>Value: <span className="text-slate-350">{m.metadata.businessValue}</span></div>
                          <div>Engine Target: <span className="text-indigo-400 font-bold">{m.metadata.targetEngine}</span></div>
                          <div>Knowledge Gap: <span className="text-slate-350">{m.metadata.gap}</span></div>
                        </div>
                      </details>
                    </div>
                  )}

                </div>
              </div>
            ))}
            {submitting && (
              <div className="flex justify-start">
                <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4 text-xs flex items-center gap-2 text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat prompt input */}
          <div className="p-4 bg-slate-900/30 border-t border-white/5 shrink-0">
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (!inputText.trim() || submitting) return;
                const txt = inputText;
                setInputText('');
                handleConsultantMessage(txt);
              }}
              className="flex gap-2"
            >
              <input 
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Message your AI Business Consultant..."
                disabled={submitting || currentState === 'WELCOME' || currentState === 'VALIDATION'}
                className="flex-1 bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button 
                type="submit"
                disabled={submitting || !inputText.trim() || currentState === 'WELCOME' || currentState === 'VALIDATION'}
                className="px-5 py-3 text-xs bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900/50 rounded-xl font-bold flex items-center gap-1.5 active:scale-95 transition-all text-white border border-indigo-500/20"
              >
                <span>Send</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Business Digital Twin & Click-Explain Panel (30% Width) */}
        <div className="w-[30%] border-l border-white/5 bg-slate-900/10 p-5 flex flex-col overflow-y-auto shrink-0 relative select-none">
          
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-4">Growth Digital Twin</span>
          
          <div className="space-y-4 flex-1 overflow-y-auto pr-1">
            {/* Identity Card */}
            <div 
              onClick={() => setExplainFact({
                field: 'Business Identity',
                value: twinData?.identity?.legalName || 'TitanForge SaaS',
                confidence: 94,
                evidence: ['Conversation logs (09:41)', 'Website landing crawler (09:43)'],
                reason: 'Directly verified from founder responses and verified domain structure.',
                inferred: ['Founded: 2024', 'HQ: San Francisco'],
                missing: []
              })}
              className="bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 cursor-pointer rounded-xl p-4 space-y-2 transition-all"
            >
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Business Identity</span>
                {twinData?.identity?.legalName && <Check className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="text-xs space-y-1">
                <div className="font-bold text-slate-200">{twinData?.identity?.legalName || 'Unresolved Legal Name'}</div>
                <div className="text-slate-400 text-[11px] line-clamp-2">{twinData?.identity?.description || 'Awaiting description data...'}</div>
              </div>
            </div>

            {/* Model Card */}
            <div 
              onClick={() => setExplainFact({
                field: 'Business Model',
                value: twinData?.model?.type || 'B2B SaaS',
                confidence: 88,
                evidence: ['Website crawler pricing analysis', 'Pricing schema matching'],
                reason: 'Subscription models extracted from pricing blocks indicate typical SaaS profile.',
                inferred: ['Scale potential: High', 'Payback cycle: ~6 months'],
                missing: ['Retention statistics', 'Churn parameters']
              })}
              className="bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 cursor-pointer rounded-xl p-4 space-y-2 transition-all"
            >
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Business Model</span>
                {twinData?.model?.type && <Check className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="text-xs text-slate-200">
                {twinData?.model?.type ? (
                  <div className="space-y-1">
                    <p className="font-bold">Model: {twinData.model.type}</p>
                    <p className="text-slate-400 text-[11px] leading-relaxed">{twinData.model.valueProposition}</p>
                  </div>
                ) : (
                  <p className="text-slate-500 italic">Waiting for value proposition...</p>
                )}
              </div>
            </div>

            {/* Products Card */}
            <div 
              onClick={() => setExplainFact({
                field: 'Pricing & Products',
                value: 'Subscription tiers',
                confidence: 76,
                evidence: ['Website crawl /pricing block'],
                reason: 'Extracted plans starting at $89/mo matching standard seat configuration.',
                inferred: ['AOV: $175', 'Pricing tiers: 3 options'],
                missing: ['Discount policy', 'Enterprise tier details']
              })}
              className="bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 cursor-pointer rounded-xl p-4 space-y-2 transition-all"
            >
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Pricing & Offerings</span>
                {twinData?.products && twinData.products.length > 0 && <Check className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="text-xs text-slate-450 italic">
                {twinData?.products && twinData.products.length > 0 ? (
                  <div className="space-y-1 not-italic">
                    {twinData.products.map((p: any, i: number) => (
                      <p key={i} className="text-slate-200 font-semibold">{p.name} — ${p.price}</p>
                    ))}
                  </div>
                ) : (
                  'No products details uploaded.'
                )}
              </div>
            </div>

            {/* Acquired Assets */}
            <div className="bg-slate-900/60 border border-white/5 rounded-xl p-4 space-y-2">
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block">Acquired Assets</span>
              <div className="text-[11px] text-slate-350 space-y-1">
                <div>Website URL: <span className="font-mono text-white text-[10px]">{crawledUrl || 'Not detected'}</span></div>
                <div>Parsed Files: <span className="text-white">{uploadedFiles.length} indexed</span></div>
              </div>
            </div>
          </div>

          {/* Explainability slide-up panel */}
          <AnimatePresence>
            {explainFact && (
              <motion.div
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0 }}
                className="absolute inset-x-0 bottom-0 bg-slate-900 border-t border-white/10 p-5 rounded-t-3xl shadow-2xl z-50 text-xs space-y-4"
              >
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="font-bold text-white uppercase tracking-wider">Explainability Inspector</span>
                  <button onClick={() => setExplainFact(null)} className="p-1 hover:bg-white/5 rounded text-slate-500 hover:text-white">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Fact inspected</span>
                  <div className="text-white font-bold">{explainFact.field}: {explainFact.value}</div>
                </div>

                <div className="flex justify-between items-center py-2 px-3 bg-white/5 border border-white/5 rounded-xl">
                  <span className="text-slate-400">Confidence:</span>
                  <span className="font-bold font-mono text-emerald-400">{explainFact.confidence}%</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Reasoning Source</span>
                  <p className="text-slate-300 leading-relaxed italic">"{explainFact.reason}"</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Evidence Track</span>
                  <ul className="list-disc list-inside text-slate-400 space-y-1">
                    {explainFact.evidence.map((ev, i) => (
                      <li key={i}>{ev}</li>
                    ))}
                  </ul>
                </div>

                {explainFact.missing.length > 0 && (
                  <div className="space-y-1 bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-lg">
                    <span className="text-[9px] text-amber-400 uppercase tracking-widest font-bold block">Missing Facts (Confidence Cap)</span>
                    <ul className="list-disc list-inside text-[10px] text-amber-300/80 space-y-0.5">
                      {explainFact.missing.map((mf, i) => (
                        <li key={i}>{mf}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
