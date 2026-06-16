import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Video, Sliders, Cpu, Key, Settings, Menu, X, Sparkles,
  Share2, LineChart, Server, Plus, Database, AlertCircle, HelpCircle,
  Activity, ArrowRight, ShieldCheck, Heart, User, CheckCircle, Globe
} from 'lucide-react';
import { Project, ApiKeyItem } from './types';
import { DEFAULT_PROJECTS } from './data';
import UploadWizard from './components/UploadWizard';
import WorkspaceController from './components/WorkspaceController';
import BlueprintHub from './components/BlueprintHub';

export default function App() {
  const [activeTab, setActiveTab] = useState<'landing' | 'projects' | 'workspace' | 'blueprints' | 'apikeys' | 'settings'>('landing');
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj-1');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [statusHealth, setStatusHealth] = useState<any>(null);

  // Api key state management
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([
    { id: 'key-1', name: 'Reels Automation Server', prefix: 'pk_cf_live_9d1a...', createdAt: '2026-06-15', status: 'active' },
    { id: 'key-2', name: 'Local Test Dev Key', prefix: 'pk_cf_test_b48f...', createdAt: '2026-06-16', status: 'active' }
  ]);
  const [newKeyName, setNewKeyName] = useState('');

  // Fetch local health stats for API router check
  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setStatusHealth(data))
      .catch(() => console.log('Serving offline dev proxy. Fallback configurations loaded.'));
  }, []);

  const handleProjectCreated = (newProject: Project) => {
    setProjects([newProject, ...projects]);
    setSelectedProjectId(newProject.id);
    setActiveTab('workspace');
  };

  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const handleUpdateProject = (updated: Project) => {
    setProjects(projects.map(p => p.id === updated.id ? updated : p));
  };

  const handleGenerateKey = () => {
    if (!newKeyName.trim()) return;
    const newKey: ApiKeyItem = {
      id: 'key-' + Date.now(),
      name: newKeyName,
      prefix: 'pk_cf_live_' + Math.random().toString(36).substring(2, 6) + '...',
      createdAt: new Date().toISOString().split('T')[0],
      status: 'active'
    };
    setApiKeys([...apiKeys, newKey]);
    setNewKeyName('');
  };

  const handleRevokeKey = (id: string) => {
    setApiKeys(apiKeys.map(k => k.id === id ? { ...k, status: 'revoked' } : k));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* GLOBAL TOP TELEMETRY STATUS BAR */}
      <div className="bg-slate-900 border-b border-slate-850 px-4 py-1 text-[10px] text-slate-400 font-mono flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>Active Edge Node: <span className="text-slate-100">cf-workers-iad-04</span></span>
          <span className="text-slate-600">|</span>
          <span>Service Status: <span className="text-emerald-400">99.98% Healthy</span></span>
        </div>
        <div className="flex items-center gap-2">
          <span>Client Local Time: <span className="text-slate-300">2026-06-16 UTC</span></span>
          <span className="text-slate-600">|</span>
          <div className="flex items-center gap-1.5 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/25">
            <span className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
            <span className="text-emerald-400 text-[9px] font-bold">Cloudflare Pages Live</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* SIDE BAR / NAV NAVIGATION */}
        <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-850 flex flex-col justify-between" id="aside-navbar">
          <div>
            {/* BRAND LOGO CARD */}
            <div className="p-5 border-b border-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/15">
                  <Video className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h1 className="text-sm font-bold tracking-tight text-white leading-none">Caption Studio</h1>
                  <span className="text-[9px] text-slate-400 font-mono tracking-widest mt-1 block">REELS COMPILER</span>
                </div>
              </div>
              
              {/* Mobile menu toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden text-slate-400 hover:text-white p-1"
                id="mobile-menu-toggle"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* NAV LINKS */}
            <nav className={`p-4 space-y-1.5 ${isMobileMenuOpen ? 'block' : 'hidden md:block'}`} id="sidebar-nav">
              {[
                { id: 'landing', label: 'Overview Dashboard', icon: LayoutDashboard },
                { id: 'projects', label: 'My Cloud Projects', icon: Video },
                { id: 'workspace', label: 'Active Caption Lab', icon: Sliders },
                { id: 'blueprints', label: 'Production Blueprints', icon: Cpu },
                { id: 'apikeys', label: 'REST API & Keys', icon: Key },
                { id: 'settings', label: 'Preferences & Storage', icon: Settings },
              ].map((link) => {
                const Icon = link.icon;
                const isSelected = activeTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActiveTab(link.id as any);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all text-left cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/5'
                        : 'text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                    id={`nav-link-${link.id}`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* LOWER SPEC STATUS OVERVIEW CARDS */}
          <div className="hidden md:block p-4 border-t border-slate-850 bg-slate-950/20">
            <div className="bg-slate-950 rounded-lg p-3 border border-slate-800">
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">D1 Quota (Free Tier)</span>
              <div className="h-1.5 bg-slate-850 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '4%' }} />
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-400 mt-1.5 font-mono">
                <span>4,120 rows used</span>
                <span>/ 100K free</span>
              </div>
            </div>
            
            <p className="text-[10px] text-slate-500 text-center mt-3 font-mono">
              v1.0.4 • Cloudflare Edge App
            </p>
          </div>
        </aside>

        {/* MAIN DASHBOARD CONTENT AREA */}
        <main className="flex-1 p-6 overflow-y-auto max-w-[1400px] mx-auto w-full flex flex-col gap-6" id="main-content-dashboard">
          
          {/* TAB 1: OVERVIEW LANDING SCREEN */}
          {activeTab === 'landing' && (
            <div className="space-y-6" id="view-landing">
              {/* HERO BANNER SECTION */}
              <div className="relative bg-slate-900 border border-indigo-950 rounded-xl p-8 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
                <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-indigo-500/5 rounded-full filter blur-[100px] -mr-32 -mt-32 pointer-events-none" />
                
                <div className="space-y-3 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/35 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    Ultra Fast Caption Synthesizer
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                    Turn Long Raw Footage into Viral Reels &amp; Shorts Instantly
                  </h2>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    A zero-cold-start Edge pipeline powered by Fast Whisper + Gemini to segment speech peaks, 
                    score audience hook virality, and construct style-overlay captions matching TikTok metrics.
                  </p>
                  
                  <div className="pt-3 flex gap-3">
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                      id="launch-studio-btn"
                    >
                      Launch Clip Studio
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveTab('blueprints')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition border border-slate-700 cursor-pointer"
                      id="view-cf-arch-btn"
                    >
                      View CF Architecture
                    </button>
                  </div>
                </div>

                <div className="w-full md:w-80 bg-slate-950 border border-slate-800 rounded-xl p-5 shadow-2xl">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono mb-3.5 flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-indigo-400" />
                    Cloudflare Telemetry
                  </h3>
                  <div className="space-y-3 font-mono text-[11px] text-slate-400">
                    <div className="flex justify-between border-b border-slate-850 pb-2">
                      <span>Pages Delivery Time:</span>
                      <span className="text-emerald-400 font-bold">14ms (Anycast)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-850 pb-2">
                      <span>R2 Storage Region:</span>
                      <span className="text-slate-100">WNA (Global CDN)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-850 pb-2">
                      <span>Average Speech STT:</span>
                      <span className="text-indigo-300">0.05x Real-Time</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active database (D1):</span>
                      <span className="text-slate-100">caption-studio-prod</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* LIVE COUNTER STATS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: 'Upload Processing Time', value: '< 2.0 mins', desc: 'SaaS target limit under 10m media', icon: Activity },
                  { title: 'Subtitles Export formats', value: '7 Available extensions', desc: 'SRT, VTT, YouTube chapters, TXT', icon: Sliders },
                  { title: 'Edge Virality Analyzer', value: 'Gemini 3.5 Flash', desc: 'High hook transition rating accuracy', icon: Sparkles },
                  { title: 'Database Outbound Costs', value: '$0.00 / mo', desc: 'Perfect for Free Tier integration', icon: Database }
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className="bg-slate-900 border border-slate-850 rounded-xl p-5 flex items-start gap-4">
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-indigo-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">{stat.title}</span>
                        <p className="text-lg font-bold text-white mt-1">{stat.value}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">{stat.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CORE PIPELINE MAP VISUALIZER */}
              <div className="bg-slate-900 border border-slate-850 rounded-xl p-6">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono mb-4">
                  The Core Automated Pipeline Action
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { step: '01', title: 'Video Ingestion to R2', desc: 'User drags video files or parses a YouTube stream. R2 stores objects, triggering a processing queue.' },
                    { step: '02', title: 'Whisper STT Extraction', desc: 'Audio track is isolated inside workers, and sent to fast NVIDIA NIM Whisper nodes to align strict word metadata.' },
                    { step: '03', title: 'AI Highlight & Styling', desc: 'Gemini grades transcripts for emotional hook transitions, crops aspect boundaries, and styles social captions.' }
                  ].map((pipe, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-850 rounded-lg p-4 relative">
                      <span className="absolute top-2 right-4 font-mono font-black text-3xl text-indigo-500/10">{pipe.step}</span>
                      <h4 className="text-xs font-bold text-white mb-2">{pipe.title}</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{pipe.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROJECTS & UPLOADS MAPPING */}
          {activeTab === 'projects' && (
            <div className="space-y-6" id="view-projects">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT: Project files list */}
                <div className="lg:col-span-4 bg-slate-900 border border-slate-850 rounded-xl p-5 h-fit">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Video className="w-4.5 h-4.5 text-indigo-400" />
                      Active Video Projects
                    </h3>
                    <span className="text-[10px] bg-slate-950 p-1.5 rounded text-slate-400 font-mono">
                      {projects.length} Total
                    </span>
                  </div>

                  <div className="space-y-2">
                    {projects.map((p) => {
                      const isActive = p.id === selectedProjectId;
                      return (
                        <button
                          key={p.id}
                          onClick={() => setSelectedProjectId(p.id)}
                          className={`w-full text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                            isActive
                              ? 'bg-indigo-600/10 border-indigo-500 text-white'
                              : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-700'
                          }`}
                          id={`proj-list-item-${p.id}`}
                        >
                          <h4 className="text-xs font-bold truncate">{p.title}</h4>
                          <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-mono">
                            <span>Duration: {p.originalDuration}s</span>
                            <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                              <CheckCircle className="w-2.5 h-2.5" />
                              Ready
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* RIGHT: High-fidelity file uploader */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  <UploadWizard onProjectCreated={handleProjectCreated} />
                  
                  {activeProject && (
                    <div className="bg-slate-900 border border-slate-850 rounded-xl p-5">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mb-2">
                        Currently Selected Project Details
                      </h4>
                      <div className="space-y-3 bg-slate-950 p-4 border border-slate-850 rounded-lg">
                        <div className="font-semibold text-xs text-indigo-300 truncate">{activeProject.title}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-850 font-mono text-[10px] text-slate-400">
                          <div>
                            <span className="text-slate-500 uppercase">Project ID:</span>
                            <p className="text-white mt-0.5 text-xs truncate">{activeProject.id}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 uppercase">Created On:</span>
                            <p className="text-white mt-0.5 text-xs">{new Date(activeProject.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-slate-500 uppercase">Analysis Engine:</span>
                            <p className="text-emerald-400 mt-0.5 text-xs">Faster Whisper Large</p>
                          </div>
                        </div>

                        <div className="pt-3 flex justify-end">
                          <button
                            onClick={() => setActiveTab('workspace')}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-1.5 rounded-lg transition cursor-pointer"
                            id="edit-active-proj-btn"
                          >
                            Open in Caption Studio Studio
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: THE HIGH POWERED CAPTION / CROP / EXPORT WORKSPACE */}
          {activeTab === 'workspace' && (
            <div id="view-workspace">
              {activeProject ? (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-3">
                    <div>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider font-mono">Workspace Studio</span>
                      <h2 className="text-xl font-bold text-white truncate max-w-xl">{activeProject.title}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveTab('projects')}
                        className="bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                        id="switch-project-btn"
                      >
                        Change Source Stream
                      </button>
                    </div>
                  </div>
                  <WorkspaceController project={activeProject} onUpdateProject={handleUpdateProject} />
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-850 rounded-xl p-10 text-center flex flex-col items-center justify-center">
                  <Video className="w-12 h-12 text-slate-700 mb-4" />
                  <p className="text-sm font-semibold text-white">No active media stream identified</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm">Please import a YouTube URL or raise a custom video clip first.</p>
                  <button
                    onClick={() => setActiveTab('projects')}
                    className="mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-4 py-2 rounded-lg transition cursor-pointer"
                    id="unresolved-route-btn"
                  >
                    Go to upload page
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: BLUEPRINT HUB VIEWING PANELS */}
          {activeTab === 'blueprints' && (
            <div id="view-blueprints">
              <BlueprintHub />
            </div>
          )}

          {/* TAB 5: RE-DEVELOPER API KEY PORTAL */}
          {activeTab === 'apikeys' && (
            <div className="space-y-6" id="view-apikeys">
              <div className="bg-slate-900 border border-slate-850 rounded-xl p-6 shadow-sm">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Key className="w-5 h-5 text-indigo-400" />
                    REST Endpoint API Key Hub
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-normal max-w-2xl">
                    Integrate your vertical crops and transcription outputs directly into automation servers or discord content publishing bots. 
                    Tokens generated below grant access parameters to the hosted Cloudflare Workers.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                  
                  {/* Generate / list credentials */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">
                        Create New Developer Token
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. reels-instagram-scheduler-prod"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                          id="new-key-name-input"
                        />
                        <button
                          onClick={handleGenerateKey}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-1.5 rounded-lg transition cursor-pointer"
                          id="submit-generate-key-btn"
                        >
                          Generate Tag
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                        Active Access Keys
                      </h4>
                      <div className="space-y-2" id="key-records-list">
                        {apiKeys.map((k) => (
                          <div key={k.id} className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between gap-4">
                            <div>
                              <p className="text-xs font-bold text-white font-mono">{k.name}</p>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1 font-mono">
                                <span>Token: <span className="text-indigo-400">{k.prefix}</span></span>
                                <span>•</span>
                                <span>Created: {k.createdAt}</span>
                              </div>
                            </div>
                            <div>
                              {k.status === 'active' ? (
                                <button
                                  onClick={() => handleRevokeKey(k.id)}
                                  className="text-[10px] bg-red-950 text-red-400 hover:text-white px-2 py-1 rounded border border-red-900 transition cursor-pointer"
                                  id={`revoke-btn-${k.id}`}
                                >
                                  Revoke
                                </button>
                              ) : (
                                <span className="text-[10px] bg-slate-900 text-slate-500 px-2 py-1 rounded border border-slate-800">
                                  Revoked
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* REST Curl Request Code builder */}
                  <div className="lg:col-span-5 bg-slate-950 border border-slate-850 rounded-xl p-5 font-mono text-xs text-slate-300 h-fit">
                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block mb-3.5">
                      Sample Integration Call (JSON)
                    </span>
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 overflow-x-auto text-[11px] leading-relaxed select-all">
                      <p className="text-indigo-300"># Fetch analyzed highlights from hosted worker</p>
                      <pre className="text-slate-300 mt-1.5 text-[10px]">
                        {`curl -X GET "https://api.captionstudio.cf/v1/projects/\\
  ${activeProject?.id || 'proj-huberman'}/timestamps" \\
  -H "Authorization: Bearer pk_cf_live_9d1a..." \\
  -H "Content-Type: application/json"`}
                      </pre>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-900 flex items-start gap-2.5 text-[10px] text-slate-500">
                      <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                      <span>
                        Use of high-frequency webhook integrations is limited strictly to registered project tokens. 
                        Wrangler secrets encrypt API storage keys automatically.
                      </span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PREFERENCES & SaaS BILLING STORAGE */}
          {activeTab === 'settings' && (
            <div className="space-y-6" id="view-settings">
              <div className="bg-slate-900 border border-slate-850 rounded-xl p-6">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Settings className="w-5 h-5 text-indigo-400" />
                    App Preferences &amp; Limits
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    System defaults mapped directly to Cloudflare free-tier serverless limits
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  
                  {/* Preferences panel */}
                  <div className="space-y-4 bg-slate-950 p-5 border border-slate-850 rounded-xl">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Export Defaults
                    </h4>
                    
                    <div className="space-y-3 font-mono text-[11px] text-slate-400">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">DEFAULT SUBTITLE ENCODING</label>
                        <select className="w-full bg-slate-900 border border-slate-800 p-2 text-white rounded focus:outline-none">
                          <option>UTF-8 Unicode</option>
                          <option>UTF-16 Big Endian</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">DEFAULT EXPORT EXTENSION</label>
                        <select className="w-full bg-slate-900 border border-slate-800 p-2 text-white rounded focus:outline-none">
                          <option>SRT Format</option>
                          <option>VTT WebVTT Format</option>
                          <option>Standard CSV Structure</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* SaaS tier limits */}
                  <div className="space-y-4 bg-slate-950 p-5 border border-slate-850 rounded-xl flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Usage Tier Plan
                      </h4>
                      <p className="text-xs text-indigo-300 mt-1 font-semibold">Cloudflare Free Tier Tier</p>
                      
                      <div className="space-y-2 mt-4 font-mono text-[11px] text-slate-400">
                        <div className="flex justify-between">
                          <span>Whisper Monthly Runs:</span>
                          <span>12 / 1,000 Runs</span>
                        </div>
                        <div className="flex justify-between">
                          <span>R2 Storage Capacity:</span>
                          <span>0.4 GB / 10 GB (Free)</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Wrangler Executions Limit:</span>
                          <span>84 / 100K Daily requests</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/50 p-2.5 border border-slate-850 rounded flex items-center justify-between text-[10px] text-slate-300 mt-3 font-mono">
                      <span>Need higher quotas?</span>
                      <span className="text-indigo-400 underline font-semibold cursor-pointer">Upgrade plan ($5/mo)</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* COMPREHENSIVE FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-850 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="flex justify-between flex-col sm:flex-row gap-2 max-w-[1400px] mx-auto w-full">
          <p>© 2026 AI-Powered Caption Studio. All blueprints compatible with Cloudflare Pages &amp; D1 Databases.</p>
          <p className="flex items-center justify-center gap-1.5 text-[10px]">
            Made with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 animate-pulse" /> for viral video creators
          </p>
        </div>
      </footer>

    </div>
  );
}
