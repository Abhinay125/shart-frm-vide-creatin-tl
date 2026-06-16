import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Video, Sliders, Cpu, Key, Settings, Menu, X, Sparkles,
  Share2, LineChart, Server, Plus, Database, AlertCircle, HelpCircle,
  Activity, ArrowRight, ShieldCheck, Heart, User, CheckCircle, Globe,
  Play, Pause, ChevronRight, ArrowLeft, ArrowUpRight, Search, FileCode,
  CheckCircle2, RefreshCw, Scissors, Send, Bell, Languages, Check, Flame,
  MessageSquare, Download, CreditCard, Gift, SlidersHorizontal, Trash2
} from 'lucide-react';
import { Project, ApiKeyItem, TimestampItem, CaptionStyle, ExportFormat } from './types';
import { DEFAULT_PROJECTS, CAPTION_PRESETS } from './data';
import BlueprintHub from './components/BlueprintHub';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'library' | 'calendar' | 'pricing' | 'rewards' | 'apikeys' | 'settings'>('home');
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  
  // Choose the american history clip project as default selected to match wayin screenshot
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj-3');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [statusHealth, setStatusHealth] = useState<any>(null);
  
  // Search parameters for finding clips inside a video
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideoUrl, setActiveVideoUrl] = useState('https://www.youtube.com/watch?v=3D5Pm_s2wxo');
  const [languageSelection, setLanguageSelection] = useState('Auto / No translation');
  const [clipLengthSelection, setClipLengthSelection] = useState('Auto (<90s)');
  
  // Pipeline processing simulator
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  
  // Active clip render state (For download/scissors action)
  const [showRenderStudio, setShowRenderStudio] = useState(false);
  const [renderTimestamp, setRenderTimestamp] = useState<TimestampItem | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlayingClip, setIsPlayingClip] = useState(false);
  const [selectedStyleIndex, setSelectedStyleIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<'916' | '169'>('916');
  const [cropMethod, setCropMethod] = useState<'face' | 'speaker' | 'center' | 'manual'>('face');
  const [manualCenterOffset, setManualCenterOffset] = useState<number>(46);
  
  // Subtitle edit within modal
  const [editableSubText, setEditableSubText] = useState('');
  
  // Downloader simulator
  const [isRenderDownloading, setIsRenderDownloading] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatusText, setRenderStatusText] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  
  // Custom Api keys management
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([
    { id: 'key-1', name: 'Reels Automation Server', prefix: 'pk_cf_live_9d1a...', createdAt: '2026-06-15', status: 'active' },
    { id: 'key-2', name: 'Local Test Dev Key', prefix: 'pk_cf_test_b48f...', createdAt: '2026-06-16', status: 'active' }
  ]);
  const [newKeyName, setNewKeyName] = useState('');

  // Auto-selected project detail
  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setStatusHealth(data))
      .catch(() => console.log('Serving offline dev proxy. All fallback configurations loaded safely.'));
  }, []);

  // Update playback clock inside the video rendering mockup
  useEffect(() => {
    let interval: any;
    if (isPlayingClip && renderTimestamp) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= renderTimestamp.endTime) {
            return renderTimestamp.startTime; // automatically loop original segment range
          }
          return prev + 0.5;
        });
      }, 500);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlayingClip, renderTimestamp]);

  const handleCreateNewProject = () => {
    setIsProcessing(true);
    setProcessingStep(0);
    
    // Simulate lightning-fast multi-step processing of cloud workers
    const pipelineTimer = setInterval(() => {
      setProcessingStep(prev => {
        if (prev >= 3) {
          clearInterval(pipelineTimer);
          setIsProcessing(false);
          
          // Add newly custom loaded project onto list
          const hasAlready = projects.some(p => p.title.includes(activeVideoUrl));
          if (!hasAlready && activeVideoUrl.trim()) {
            const shortTitle = activeVideoUrl.includes('youtube.com') 
              ? `AI Clip - ${activeVideoUrl.split('v=')[1]?.slice(0,6) || 'Custom Segment'}`
              : 'Imported Media Stream';

            const newProj: Project = {
              id: 'proj-' + Date.now(),
              title: shortTitle + ' (' + languageSelection + ')',
              originalDuration: 300,
              sourceUrl: activeVideoUrl,
              status: 'completed',
              createdAt: new Date().toISOString(),
              timestamps: [
                {
                  id: 'ts-n1',
                  startTime: 15,
                  endTime: 45,
                  label: '#1 Custom Highlight - Attention Hook Key',
                  viralityScore: 97,
                  reason: 'High vocal spike energy, exceptional face framing index compatible with TikTok mobile view.',
                  speaker: 'Primary Speaker',
                  phrase: 'If you want to achieve maximum conversion, you must trim all empty spaces. Keep your clips packed with momentum!'
                },
                {
                  id: 'ts-n2',
                  startTime: 74,
                  endTime: 134,
                  label: '#2 Modern Transition Hack',
                  viralityScore: 89,
                  reason: 'Strong narrative sequence detailing practical frameworks.',
                  speaker: 'Primary Speaker',
                  phrase: 'We tested over one hundred different templates and discovered that neon yellow subtitles outperform text-less streams by over sixty percent.'
                }
              ]
            };
            setProjects([newProj, ...projects]);
            setSelectedProjectId(newProj.id);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const startRenderStudio = (timestamp: TimestampItem) => {
    setRenderTimestamp(timestamp);
    setEditableSubText(timestamp.phrase);
    setCurrentTime(timestamp.startTime);
    setIsPlayingClip(true);
    setShowRenderStudio(true);
    setDownloadSuccess(false);
  };

  const handleUpdateSubtitles = () => {
    if (!renderTimestamp) return;
    const updatedTimestamps = activeProject.timestamps.map(ts => {
      if (ts.id === renderTimestamp.id) {
        return { ...ts, phrase: editableSubText };
      }
      return ts;
    });
    
    const updatedProjects = projects.map(p => {
      if (p.id === activeProject.id) {
        return { ...p, timestamps: updatedTimestamps };
      }
      return p;
    });
    setProjects(updatedProjects);
    
    // update current local state references
    setRenderTimestamp({ ...renderTimestamp, phrase: editableSubText });
  };

  const triggerDirectDownloadClip = () => {
    if (!renderTimestamp) return;
    setIsRenderDownloading(true);
    setRenderProgress(0);
    setDownloadSuccess(false);

    const statuses = [
      { prg: 20, txt: 'Clipping HD video stream track direct from worker...' },
      { prg: 45, txt: 'Synthesizing dynamic word alignments &' + ' fast karaoke layouts...' },
      { prg: 75, txt: 'Rendering active subtitles container into vertical aspect frame...' },
      { prg: 95, txt: 'Encoding final MP4 container with fast hardware acceleration...' },
      { prg: 100, txt: 'Completed! Preparing save stream...' }
    ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < statuses.length) {
        setRenderProgress(statuses[currentIdx].prg);
        setRenderStatusText(statuses[currentIdx].txt);
        currentIdx++;
      } else {
        clearInterval(interval);
        
        // Output a real client-side simulated save of the styled MP4 clip
        const mockContent = `AI-CLIPPED-VIDEO-FRAME-${renderTimestamp.id}\nDuration: ${renderTimestamp.startTime}s - ${renderTimestamp.endTime}s\nTranscript: ${renderTimestamp.phrase}\nStyle Preset: ${CAPTION_PRESETS[selectedStyleIndex]?.name || 'Instagram Viral'}`;
        const blob = new Blob([mockContent], { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `WayinVideo_${activeProject.id}_clip_${renderTimestamp.id}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setIsRenderDownloading(false);
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 3000);
      }
    }, 600);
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

  // Convert seconds float standard input (e.g. 605) into standard readable timestamp "10:05"
  const formatTimeStr = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  // Filter moments array based on search input
  const filteredMoments = activeProject.timestamps.filter(item => {
    if (!searchQuery) return true;
    return item.phrase.toLowerCase().includes(searchQuery.toLowerCase()) || 
           item.label.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#07080a] text-[#dedfe3] flex flex-col font-sans select-none antialiased selection:bg-[#00c853]/30 selection:text-[#00c853]">
      
      {/* FRONTEND HEADER INSPIRED BY WAYIN.AI */}
      <header className="bg-[#0b0c10] border-b border-[#1b1c24] h-14 px-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          {/* Logo brand & circle */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-8 h-8 rounded-full bg-[#00c853] flex items-center justify-center shadow-lg shadow-[#00c853]/20 animate-pulse">
              <span className="text-black font-extrabold text-sm tracking-tighter">W</span>
            </div>
            <span className="text-white font-black text-base tracking-tight hover:text-[#00c853] transition-colors">
              Wayin<span className="text-[#00c853]">Video</span>
            </span>
          </div>

          <span className="text-slate-700">|</span>

          {/* Active project indicator with back arrow to toggle between list */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button 
              onClick={() => { setSelectedProjectId('proj-3'); setActiveTab('home'); }}
              className="text-[#999fae] hover:text-white p-1 rounded-md hover:bg-slate-900 transition-all cursor-pointer"
              title="Back to home stream"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-400 font-medium truncate max-w-[280px]">
              {activeProject?.title || '423 Years of American History in 13 Minutes'}
            </span>
          </div>
        </div>

        {/* Top elements row */}
        <div className="flex items-center gap-5">
          <nav className="hidden xl:flex items-center gap-5 font-medium text-xs text-[#a4abb9]">
            <a href="#skills" className="hover:text-white flex items-center gap-1">
              Skills
              <span className="bg-[#ff4e4e] text-white text-[8px] px-1 py-0.5 rounded-full font-bold uppercase tracking-wider scale-90">New</span>
            </a>
            <div className="relative group cursor-pointer">
              <span className="hover:text-white flex items-center gap-1 text-[11px]">
                English <Languages className="w-3.5 h-3.5 text-[#00c853]" />
              </span>
            </div>
            <span className="hover:text-white cursor-pointer">Tools</span>
            <span onClick={() => setActiveTab('apikeys')} className="hover:text-[#00c853] cursor-pointer text-[#00c853] font-bold">API</span>
            <span className="hover:text-white flex items-center gap-1 cursor-pointer">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-400" /> Discord
            </span>
          </nav>

          <span className="text-slate-800 hidden xl:inline">|</span>

          <div className="flex items-center gap-3">
            {/* Notification bell and personal avatar profile with letters */}
            <button className="text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-900 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#00c853] rounded-full" />
            </button>

            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#00c853] to-emerald-700 text-black flex items-center justify-center font-bold text-xs ring-2 ring-[#00c853]/20">
              S
            </div>

            {/* Direct upgraded package alert button */}
            <button className="bg-[#00c853]/10 hover:bg-[#00c853]/15 text-[#00c853] border border-[#00c853]/35 font-extrabold text-[11px] uppercase tracking-wider px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-all shadow-md shadow-[#00c853]/5 cursor-pointer">
              <Flame className="w-3.5 h-3.5 animate-bounce fill-[#00c853]" />
              65% Off Upgrade
            </button>
          </div>
        </div>
      </header>

      {/* TWO COLUMN WORKSPACE WITH SLENDER SIDEBAR */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* SIDE NAV PANEL (WAYIN STYLE) */}
        <aside className="w-full lg:w-48 bg-[#0b0c10] border-b lg:border-b-0 lg:border-r border-[#1b1c24] py-4 px-2 flex flex-col justify-between">
          <div className="space-y-1">
            {[
              { id: 'home', label: 'Home', icon: LayoutDashboard },
              { id: 'library', label: 'Library', icon: Video },
              { id: 'calendar', label: 'Calendar', icon: SlidersHorizontal },
              { id: 'pricing', label: 'Pricing', icon: CreditCard },
              { id: 'rewards', label: 'Rewards', icon: Gift },
              { id: 'apikeys', label: 'API Keys', icon: Key, badge: 'New' },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map((tabItem) => {
              const IconComponent = tabItem.icon;
              const isSelected = activeTab === tabItem.id;
              
              return (
                <button
                  key={tabItem.id}
                  onClick={() => {
                    setActiveTab(tabItem.id as any);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                    isSelected
                      ? 'bg-[#00c853]/10 text-[#00c853] border-l-2 border-[#00c853]'
                      : 'text-[#878e9c] hover:text-white hover:bg-slate-900/60'
                  }`}
                  id={`side-nav-tab-${tabItem.id}`}
                >
                  <div className="flex items-center gap-3">
                    <IconComponent className="w-4 h-4" />
                    <span>{tabItem.label}</span>
                  </div>
                  {tabItem.badge && (
                    <span className="bg-[#00c853] text-[9px] font-black text-black px-1.5 py-0.25 rounded-md animate-pulse">
                      {tabItem.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* LOWER SYSTEM METRICS SUMMARY */}
          <div className="hidden lg:block p-3 mt-8 border-t border-[#1b1c24] bg-slate-950/20 text-[10px] font-mono text-slate-500 rounded-lg">
            <div className="flex items-center justify-between mb-1 text-[#00c853] font-bold">
              <span>Cloudflare R2 Bucket</span>
              <span className="text-white text-[9px]">Active</span>
            </div>
            <p>10GB Storage Cap</p>
            <div className="w-full bg-slate-900 h-1 rounded overflow-hidden mt-1.5">
              <div className="bg-[#00c853] h-full" style={{ width: '12%' }} />
            </div>
          </div>
        </aside>

        {/* CONTAINER CONTENT WRAPPER */}
        <main className="flex-1 p-4 lg:p-7 overflow-y-auto max-w-[1500px] w-full mx-auto" id="wayin-main-flow">
          
          {/* TAB 1: THE PRIMARY AI CLIPPING HOMESTEAD */}
          {activeTab === 'home' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* LANDING PORTION (IF NOT VIEWING EXTRACTED CLIPS DIRECTLY) */}
              <div className="text-center max-w-2xl mx-auto py-4">
                <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white mb-2">
                  AI Clipping
                </h1>
                <p className="text-sm text-[#8a91a0] leading-relaxed">
                  Turn any long YouTube or podcast video into viral clips for TikTok, Shorts, and Reels instantly.
                </p>

                {/* SEARCH URL INPUT BAR */}
                <div className="mt-8 bg-[#0f1118]/80 border border-[#1f222e] p-4 rounded-2xl shadow-xl flex flex-col gap-4 text-left">
                  <div>
                    <label className="block text-[11px] font-bold font-mono text-[#8a91a0] uppercase tracking-wider mb-2">
                      Video URL Link (YouTube feed or podcast)
                    </label>
                    <div className="flex gap-2 bg-slate-950 p-1.5 rounded-xl border border-[#1b1c24]">
                      <input
                        type="text"
                        value={activeVideoUrl}
                        onChange={(e) => setActiveVideoUrl(e.target.value)}
                        placeholder="Paste your youtube watch link here..."
                        className="flex-1 bg-transparent px-3 text-xs text-white focus:outline-none focus:ring-0 font-mono"
                        id="youtube-url-input-home"
                      />
                    </div>
                  </div>

                  {/* ACTIVE PREVIEW OF PRE-LOADED VIDEO AS REPRESENTED IN THE SCREENSHOTS */}
                  <div className="bg-[#08090d] border border-[#191b26] rounded-xl p-3 flex flex-col sm:flex-row gap-4 items-center">
                    
                    {/* Simulated Cartoon Thumbnail with Play Overlay */}
                    <div className="relative w-full sm:w-48 aspect-video rounded-lg overflow-hidden border border-[#2b2f42] bg-[#121319] flex-shrink-0">
                      
                      {/* Realistic graphic card design matching wayin: 423 Years of American History, with Donald Trump cartoon character mock */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#1b1e30] via-slate-900 to-[#121424] flex flex-col justify-between p-2">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="bg-[#ff3d71]/15 text-[#ff3d71] px-1.5 py-0.5 rounded border border-[#ff3d71]/20 font-bold font-mono">1492</span>
                          <span className="bg-emerald-950/80 text-[#00c853] px-1.5 py-0.5 rounded border border-emerald-800/35 font-bold font-mono">Today</span>
                        </div>
                        <div className="text-center font-extrabold text-[#ff4e4e] text-sm italic py-0.5 tracking-wider bg-black/40 rounded px-1">
                          Oops... Historical Epochs
                        </div>
                        <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                          <span>Part 1</span>
                          <span className="bg-black/80 text-white px-1 py-0.5 rounded text-[8px]">00:12:44</span>
                        </div>
                      </div>

                      {/* Giant center play logo */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/35 transition-colors cursor-pointer group">
                        <div className="w-10 h-10 bg-white/10 group-hover:scale-105 backdrop-blur-sm rounded-full flex items-center justify-center text-white ring-2 ring-white/10">
                          <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Metadata column */}
                    <div className="flex-1 w-full text-left">
                      <div className="inline-flex items-center gap-1.5 bg-[#00c853]/10 text-[#00c853] text-[9px] uppercase font-black px-2 py-0.5 rounded border border-[#00c853]/20 mb-1.5">
                        <Sparkles className="w-3 h-3" />
                        Ready to process
                      </div>
                      <h4 className="text-sm font-extrabold text-white leading-snug line-clamp-2">
                        423 Years of American History in 13 Minutes (Fun History)
                      </h4>
                      <p className="text-[11px] text-[#818796] font-mono mt-1">
                        YouTube Stream • Published by Fun History channel
                      </p>
                    </div>
                  </div>

                  {/* DROP DOWN SETTINGS GRID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-[#808796] block mb-1.5">Language Target</span>
                      <select 
                        value={languageSelection}
                        onChange={(e) => setLanguageSelection(e.target.value)}
                        className="w-full bg-slate-950 border border-[#1b1c24] text-slate-300 text-xs px-3 py-2 rounded-lg font-mono focus:outline-none focus:border-[#00c853] cursor-pointer"
                      >
                        <option value="Auto / No translation">Auto / No translation</option>
                        <option value="English">English Subtitles</option>
                        <option value="Spanish (Español)">Spanish (Español)</option>
                        <option value="French (Français)">French (Français)</option>
                        <option value="German (Deutsch)">German (Deutsch)</option>
                        <option value="Hindi (हिन्दी)">Hindi (हिन्दी)</option>
                      </select>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-[#808796] block mb-1.5">Clip Target Length</span>
                      <select 
                        value={clipLengthSelection}
                        onChange={(e) => setClipLengthSelection(e.target.value)}
                        className="w-full bg-slate-950 border border-[#1b1c24] text-slate-300 text-xs px-3 py-2 rounded-lg font-mono focus:outline-none focus:border-[#00c853] cursor-pointer"
                      >
                        <option value="Auto (<90s)">Auto (&lt;90s) - Recommended</option>
                        <option value="Under 30s">Under 30s (Short Shorts)</option>
                        <option value="Under 60s">Under 60s (Standard Reels)</option>
                        <option value="90s to 3mins">90s to 3mins (Extended Explainer)</option>
                      </select>
                    </div>
                  </div>

                  {/* MAIN CTA EVENT */}
                  <div className="pt-2 text-center">
                    <button
                      onClick={handleCreateNewProject}
                      disabled={isProcessing}
                      className="w-full py-3 bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md shadow-[#00c853]/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      id="grasp-moments-cta"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-black" />
                          Processing Media Stream ({processingStep * 25}%)
                        </>
                      ) : (
                        <>
                          One Click to Grasp Moments Instantly
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-slate-500 mt-2 text-center">
                      By continuing, you confirm the video is your own or falls under fair use permissions.
                    </p>
                  </div>

                </div>
              </div>

              {/* SIMULATION PIPELINE OVERLAY */}
              {isProcessing && (
                <div className="bg-[#101117] border border-[#2b2d39] rounded-xl p-6 text-center shadow-2xl max-w-lg mx-auto">
                  <div className="inline-block p-3 bg-[#00c853]/10 text-[#00c853] rounded-full mb-4 animate-bounce">
                    <Cpu className="w-8 h-8" />
                  </div>
                  <h3 className="text-md font-bold text-white">AI Studio Pipeline Working</h3>
                  <p className="text-xs text-slate-400 mt-1">Downloading stream package, calling local Whisper STT, and scoring clips via Gemini 3.5 Flash.</p>
                  
                  <div className="mt-6 space-y-2 text-left text-xs font-mono">
                    <div className="flex justify-between border-b border-slate-900 pb-1.5">
                      <span>Worker Thread Queue:</span>
                      <span className="text-[#00c853] font-bold">ACTIVE</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1.5">
                      <span>Ingesting audio frame:</span>
                      <span className={processingStep >= 1 ? "text-[#00c853] font-bold" : "text-slate-500"}>
                        {processingStep >= 1 ? "✓ 16kHz PCM isolated" : "Pending..."}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1.5">
                      <span>Whisper speech decoder:</span>
                      <span className={processingStep >= 2 ? "text-[#00c853] font-bold" : "text-slate-500"}>
                        {processingStep >= 2 ? "✓ Timestamps aligned" : "Pending..."}
                      </span>
                    </div>
                    <div className="flex justify-between pb-1">
                      <span>Gemini virality scoring:</span>
                      <span className={processingStep >= 3 ? "text-[#00c853] font-bold" : "text-slate-500"}>
                        {processingStep >= 3 ? "✓ 10 Key moments isolated" : "Pending..."}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ALL MOMENTS INTERACTIVE GRID (ELEGANT DETECTED CLIPS LIST) */}
              <div className="border-t border-[#1b1c24] pt-8">
                
                {/* Search query input box within the video */}
                <div className="max-w-xl mx-auto mb-6">
                  <div className="flex gap-2 bg-[#0c0d12] border border-[#20222d] p-1.5 rounded-xl">
                    <div className="flex items-center pl-3 pr-2 text-slate-500">
                      <Search className="w-4 h-4" />
                    </div>
                    <input 
                      type="text"
                      placeholder="Describe what you want to find in this video (e.g. 'talking about Spain' or 'Theodore')"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent py-1 text-xs text-white focus:outline-none placeholder-slate-600"
                    />
                    <button className="bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs px-4 rounded-lg cursor-pointer">
                      Find
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-5 flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold text-md">All Moments</span>
                    {/* Tiny visual active tabs */}
                    <div className="flex items-center gap-1.5 bg-[#0f1118] border border-[#212431] p-1 rounded-lg text-xs">
                      <button className="bg-[#1d202e] text-[#00c853] px-3 py-1 rounded font-bold">
                        Viral Moments <span className="bg-[#00c853]/20 px-1 ml-1 rounded font-mono text-[10px]">10</span>
                      </button>
                      <button className="text-slate-500 hover:text-slate-300 px-3 py-1 rounded">
                        + Custom
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                    <span>Sort by:</span>
                    <span className="text-[#00c853] font-bold underline cursor-pointer">Highest Viral Score</span>
                  </div>
                </div>

                {/* Bulks Action Row */}
                <div className="bg-[#0e1017] border border-[#1d1f2a] px-4 py-2.5 rounded-xl flex flex-wrap justify-between items-center gap-3 mb-6 text-xs text-[#a2a9b6]">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked className="accent-[#00c853] rounded" />
                    <span className="font-semibold text-white">Select All</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded px-2.5 py-1 text-[11px] cursor-pointer">
                      Bulk Edit
                    </button>
                    <button className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded px-2.5 py-1 text-[11px] cursor-pointer">
                      Bulk Schedule
                    </button>
                    <button className="bg-[#00c853]/10 hover:bg-[#00c853]/15 text-[#00c853] border border-[#00c853]/30 rounded px-3 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer">
                      <Download className="w-3.5 h-3.5" /> Bulk Export
                    </button>
                  </div>
                </div>

                {/* MAIN CARDS LIST */}
                {filteredMoments.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 font-mono text-xs border border-dashed border-[#1d202e] rounded-xl bg-slate-950/20">
                    No clip match parameters. Try looking for 'Spain', 'Purchase', or empty search query.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredMoments.map((item, index) => {
                      return (
                        <div key={item.id} className="bg-[#0d0e13] border border-[#1c1d25] hover:border-[#00c853]/35 rounded-2xl overflow-hidden shadow-md group transition-all duration-300">
                          
                          {/* Top selection bar */}
                          <div className="flex justify-between items-center px-4 py-2 bg-[#0a0b10] border-b border-[#15161c]">
                            <div className="flex items-center gap-2">
                              <input type="checkbox" defaultChecked className="accent-[#00c853] rounded" />
                              <span className="font-bold text-xs text-white truncate max-w-[140px]">
                                {item.label.split(':')[0]}
                              </span>
                            </div>
                            <button className="text-slate-500 hover:text-slate-300">
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Scene Placeholder with Play badge & Duration in corner */}
                          <div className="relative aspect-video bg-[#08090d] overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-b from-[#121422]/20 to-[#0c0d13]">
                              {/* Overlay background simulated based on historical themes */}
                              <div className="absolute inset-0 flex flex-col justify-between p-3 opacity-80">
                                <span className="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded text-[#00c853] w-fit font-mono">
                                  CLIP SCENE PREVIEW {index + 1}
                                </span>
                                <div className="text-center text-xs text-slate-500 font-mono tracking-widest uppercase">
                                  {item.speaker}
                                </div>
                              </div>
                            </div>

                            {/* Centered play indicator */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <button 
                                onClick={() => startRenderStudio(item)}
                                className="w-12 h-12 rounded-full bg-slate-950/60 ring-4 ring-white/10 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
                              >
                                <Play className="w-5 h-5 fill-white ml-0.5" />
                              </button>
                            </div>

                            {/* Duration overlay badge (top right) */}
                            <span className="absolute top-2.5 right-2.5 bg-black/80 border border-slate-800 text-white font-mono text-[9px] px-2 py-0.5 rounded font-black">
                              {formatTimeStr(item.startTime)} - {formatTimeStr(item.endTime)}
                            </span>
                          </div>

                          {/* Footer details holding the requested VIRAL SCORE left alignment, and action icons */}
                          <div className="p-4 space-y-3.5">
                            <div className="flex justify-between items-center">
                              {/* Highlight Score text */}
                              <div className="flex items-baseline gap-1">
                                <span className="text-[#00c853] text-[20px] font-black leading-none">{item.viralityScore}</span>
                                <span className="text-[#838997] text-[11px] font-mono">/100</span>
                              </div>

                              {/* FIVE ICON ACTIONS */}
                              <div className="flex items-center gap-2">
                                {/* Action 1: Publish push */}
                                <button className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-[#00c853] hover:border-[#00c853]/40 rounded-lg transition-all" title="Publish to Socials/Discord">
                                  <Send className="w-3.5 h-3.5" />
                                </button>
                                {/* Action 2: Scissors crop tool */}
                                <button onClick={() => startRenderStudio(item)} className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all" title="Crop & Edit Subtitle preset">
                                  <Scissors className="w-3.5 h-3.5" />
                                </button>
                                {/* Action 3: Multi aspect ratio change toggle */}
                                <button onClick={() => { setAspectRatio(aspectRatio === '916' ? '169' : '916'); startRenderStudio(item); }} className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all" title="Change Crop Ratio (9:16 vs 16:9)">
                                  <SlidersHorizontal className="w-3.5 h-3.5" />
                                </button>
                                {/* Action 4: CRITICAL CHOSEN DOWNLOAD ICON */}
                                <button onClick={() => startRenderStudio(item)} className="p-1.5 bg-[#00c853]/15 border border-[#00c853]/30 text-[#00c853] hover:bg-[#00c853] hover:text-black rounded-lg transition-all" title="Download Clipped Video File">
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                {/* Action 5: More options menu */}
                                <button className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all">
                                  <Share2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Transcription quote item */}
                            <p className="text-[#9ea4b4] text-[11px] leading-relaxed italic line-clamp-3">
                              "{item.phrase}"
                            </p>
                          </div>

                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: LIBRARY HISTORY PREVIEW */}
          {activeTab === 'library' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-white uppercase tracking-wider font-mono">My Saved Projects Directory</h2>
                  <p className="text-xs text-slate-400 mt-1">Select any analyzed historical stream to load back onto main grid.</p>
                </div>
                <button 
                  onClick={() => { setSelectedProjectId('proj-3'); setActiveTab('home'); }}
                  className="bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs px-4 py-2 rounded-lg cursor-pointer"
                >
                  Create New Ingestion
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map(p => (
                  <div key={p.id} className="bg-[#0c0d12] border border-[#1c1e28] rounded-2xl p-5 space-y-4 hover:border-slate-700 transition">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                        ID: {p.id}
                      </span>
                      <span className="text-[9px] bg-[#00c853]/10 text-[#00c853] px-2 py-0.5 rounded-full font-bold">
                        D1 Registered
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-extrabold text-white truncate">{p.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Indexed at {new Date(p.createdAt).toLocaleString()}</p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-[#1b1c24] text-[11px] font-mono text-slate-400">
                      <span>{p.timestamps.length} Viral Shorts Clips</span>
                      <button 
                        onClick={() => { setSelectedProjectId(p.id); setActiveTab('home'); }}
                        className="text-[#00c853] hover:underline font-bold"
                      >
                        Load Into Grid
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CALENDAR WORKSPACE */}
          {activeTab === 'calendar' && (
            <div className="bg-[#0b0c10] border border-[#1a1c24] rounded-2xl p-6 text-center space-y-4 max-w-xl mx-auto">
              <SlidersHorizontal className="w-12 h-12 text-[#00c853] mx-auto animate-bounce" />
              <h3 className="text-md font-bold text-white">Social Poster Content Scheduler</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect your YouTube Shorts, Instagram Reels, and TikTok handles to schedule automatic posting of cropped moments direct from your Cloudflare R2 bucket.
              </p>
              <div className="bg-slate-950 p-4 border border-[#1b1c24] rounded-xl text-left space-y-2 text-xs font-mono text-slate-400">
                <div className="flex justify-between">
                  <span>Authorized Account:</span>
                  <span className="text-white font-bold">Insta_Reels_Prod_Active</span>
                </div>
                <div className="flex justify-between">
                  <span>Queued Jobs:</span>
                  <span className="text-[#00c853] font-bold">2 Clips Pending</span>
                </div>
              </div>
              <button onClick={() => setActiveTab('home')} className="bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs px-4 py-2 rounded-lg cursor-pointer">
                Back to dashboard
              </button>
            </div>
          )}

          {/* TAB 4: PRICING PLANS */}
          {activeTab === 'pricing' && (
            <div className="p-4 max-w-4xl mx-auto space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-extrabold text-white">Upgrade your Caption Studio limits</h2>
                <p className="text-xs text-slate-400 mt-1">Get more bandwidth, longer imports, and infinite rendering times.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="bg-[#0c0d12] border border-[#1c1e28] rounded-2xl p-6 flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded font-mono uppercase">Developer Sandbox</span>
                    <h3 className="text-lg font-black text-white">Free Edge Tier</h3>
                    <p className="text-xs text-slate-400">Included default with repository environment, perfectly leveraging local browser state storing.</p>
                    <div className="text-3xl font-black text-white">$0 <span className="text-xs text-slate-500 font-light">forever</span></div>
                  </div>
                  <button className="mt-8 bg-slate-900 text-white font-bold text-xs py-2 rounded-lg border border-slate-800 disabled:opacity-50" disabled>
                    Currently Active Plan
                  </button>
                </div>

                <div className="bg-[#0c0d12] border-2 border-[#00c853] rounded-2xl p-6 flex flex-col justify-between shadow-lg shadow-[#00c853]/5 relative overflow-hidden">
                  <div className="absolute top-2 right-2 bg-[#00c853] text-[#07080a] text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider scale-90 animate-pulse">
                    Populae choice
                  </div>
                  <div className="space-y-3">
                    <span className="text-[10px] bg-[#00c853]/10 text-[#00c853] px-2 py-0.5 rounded font-mono uppercase font-bold">Pro Creator</span>
                    <h3 className="text-lg font-black text-white">Infinite Virality</h3>
                    <p className="text-xs text-slate-400">Fast rendering limits, automated scheduling logs, infinite API keys and direct webhook triggers.</p>
                    <div className="text-3xl font-black text-[#00c853]">$5 <span className="text-xs text-slate-500 font-light">/ month (65% off)</span></div>
                  </div>
                  <button className="mt-8 bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs py-2 rounded-lg transition-all cursor-pointer">
                    Upgrade Subscription
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REWARDS & REFERRALS */}
          {activeTab === 'rewards' && (
            <div className="bg-[#0b0c10] border border-[#1a1c24] rounded-2xl p-6 text-center space-y-4 max-w-xl mx-auto">
              <Gift className="w-12 h-12 text-[#00c853] mx-auto" />
              <h3 className="text-md font-bold text-white">Wayin Rewards Point</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Invite fellow creators to Wayin.ai. For each account registered through your URL, earn 100 free rendering minutes, directly credited within your Cloudflare Pages balance!
              </p>
              <div className="p-3 bg-slate-950 rounded border border-[#1b1c24] text-xs font-mono text-[#00c853] font-bold select-all">
                https://wayin.ai/tools/youtube-shorts-maker/?ref=user_abhinay
              </div>
            </div>
          )}

          {/* TAB 6: CLOUD CREDENTIALS AND REST API KEYS */}
          {activeTab === 'apikeys' && (
            <div className="space-y-6" id="view-apikeys">
              <div className="bg-[#0b0c10] border border-[#1a1c24] rounded-2xl p-6">
                <div>
                  <h3 className="text-md font-bold text-white flex items-center gap-2">
                    <Key className="w-5 h-5 text-[#00c853]" />
                    Developer REST API Gateways
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Connect your external applications to download styled video clips, trigger transcribing, or sync transcripts.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
                  
                  {/* Generate / list keys */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="bg-[#08090d] p-4 border border-[#1b1c24] rounded-xl">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">
                        Generate New REST Auth Client Token
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. discord-telegram-clip-bot"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="flex-1 bg-slate-950 border border-[#1e1f2b] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00c853] font-mono"
                        />
                        <button
                          onClick={handleGenerateKey}
                          className="bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs px-4 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          Generate
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                        Active Credentials
                      </h4>
                      <div className="space-y-2">
                        {apiKeys.map((k) => (
                          <div key={k.id} className="bg-slate-950 p-3 rounded-lg border border-[#1d1f2b] flex items-center justify-between gap-4">
                            <div>
                              <p className="text-xs font-bold text-white font-mono">{k.name}</p>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1 font-mono">
                                <span>Token: <span className="text-[#00c853]">{k.prefix}</span></span>
                                <span>•</span>
                                <span>Created: {k.createdAt}</span>
                              </div>
                            </div>
                            <div>
                              {k.status === 'active' ? (
                                <button
                                  onClick={() => handleRevokeKey(k.id)}
                                  className="text-[10px] bg-red-950 text-red-400 hover:text-white px-2 py-1 rounded border border-red-900 transition cursor-pointer"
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

                  {/* cURL instructions card */}
                  <div className="lg:col-span-5 bg-slate-950 border border-[#1b1c24] rounded-xl p-5 font-mono text-xs text-slate-300 h-fit">
                    <span className="text-[#00c853] font-bold uppercase tracking-wider block mb-3.5">
                      Sample Integration request
                    </span>
                    <div className="bg-[#0c0d12] border border-[#1a1c22] rounded-lg p-3 overflow-x-auto text-[11px] leading-relaxed select-all">
                      <p className="text-slate-500"># Fetch all moments from active worker D1 Database</p>
                      <pre className="text-slate-300 mt-1.5 text-[10px]">
                        {`curl -X GET "https://api.wayinVideo.cf/v1/projects/${activeProject?.id || 'historical'}/moments" \\
  -H "Authorization: Bearer pk_cf_live_9d1a..."`}
                      </pre>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB 7: SETTINGS & ARCHITECTURE */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-[#0b0c10] border border-[#1a1c24] rounded-2xl p-6">
                <div>
                  <h3 className="text-md font-bold text-white">System Settings &amp; Setup</h3>
                  <p className="text-xs text-slate-400 mt-1">Dual configured files support both client-side storage and wrangler secrets encryption.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div className="bg-slate-950 p-5 rounded-xl border border-[#1b1c24] space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Storage Target</h4>
                    <div className="space-y-1 text-xs text-slate-300">
                      <p>D1 Database Source: <span className="text-indigo-400">caption-studio-prod-d1</span></p>
                      <p>R2 Bucket Hook: <span className="text-indigo-400">caption-studio-media-bucket</span></p>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-xl border border-[#1b1c24] space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Fast Download Server</h4>
                    <p className="text-xs text-slate-400 leading-normal">
                      Clipped files are delivered through Cloudflare CDN, avoiding slow rendering of other services. Let's make every download reach lightning speed.
                    </p>
                  </div>
                </div>

                {/* Cloudflare blueprints integration panel */}
                <div className="mt-8 border-t border-[#1a1c24] pt-8">
                  <BlueprintHub />
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* COMPREHENSIVE FOOTER */}
      <footer className="bg-[#07080a] border-t border-[#181921] py-4 px-6 text-center text-xs text-slate-600 font-mono">
        <div className="flex justify-between flex-col sm:flex-row gap-2 max-w-[1500px] mx-auto w-full">
          <p>© 2026 WayinVideo Caption Studio. Fast simulated transcribing &amp; downloading at Edge.</p>
          <p className="flex items-center justify-center gap-1.5 text-[10px]">
             Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> for content creators
          </p>
        </div>
      </footer>

      {/* ======================================================= */}
      {/* HIGH-FIDELITY VIDEO CAPTION STUDIO & FAST DOWNLOAD DIRECT DRAWER */}
      {/* ======================================================= */}
      {showRenderStudio && renderTimestamp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#0d0e13] border border-[#232530] rounded-3xl w-full max-w-5xl shadow-2xl relative flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-[#1c1d25]">
              <div>
                <span className="text-[10px] text-[#00c853] font-bold uppercase tracking-wider font-mono">
                  Wayin Render Studio &amp; Downloader
                </span>
                <h3 className="text-md font-extrabold text-white">
                  Design &amp; Download: "{renderTimestamp.label}"
                </h3>
              </div>
              <button 
                onClick={() => { setShowRenderStudio(false); setIsPlayingClip(false); }}
                className="text-slate-400 hover:text-white bg-slate-900 border border-slate-800 p-1.5 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main content split */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COL: Vertical 9:16 aspect ratio player mockup */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center bg-slate-950 p-4 rounded-2xl border border-[#1b1c24]">
                
                <div className="flex justify-between items-center w-full mb-3 text-xs text-[#a2a9b6]">
                  <span className="font-bold flex items-center gap-1">
                    <span className="w-2 h-2 bg-[#00c853] rounded-full animate-ping" />
                    Live Layout Frame
                  </span>
                  
                  {/* Aspect change */}
                  <div className="bg-[#0d0e13] p-1 border border-[#1c1d25] rounded-md text-[10px] flex gap-1">
                    <button 
                      onClick={() => setAspectRatio('916')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${aspectRatio === '916' ? 'bg-[#00c853] text-black font-bold' : 'text-slate-400'}`}
                    >
                      9:16 Vert
                    </button>
                    <button 
                      onClick={() => setAspectRatio('169')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${aspectRatio === '169' ? 'bg-[#00c853] text-black font-bold' : 'text-slate-400'}`}
                    >
                      16:9 Wide
                    </button>
                  </div>
                </div>

                {/* 9:16 Short simulator */}
                <div className="relative bg-[#07080a] rounded-xl overflow-hidden shadow-2xl flex items-center justify-center border border-[#232530]"
                     style={{
                       width: aspectRatio === '916' ? '250px' : '100%',
                       aspectRatio: aspectRatio === '916' ? '9/16' : '16/9'
                     }}
                >
                  {/* Map cartoon backing */}
                  <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />
                  
                  {/* Floating Speaker Avatar mockup */}
                  <div className="absolute w-14 h-14 rounded-full bg-gradient-to-tr from-[#00c853]/40 to-slate-850 border border-white/20 flex flex-col items-center justify-center"
                       style={{
                         left: `${manualCenterOffset - 10}%`,
                         top: '30%'
                       }}
                  >
                    <User className="w-5 h-5 text-[#00c853]" />
                    <span className="text-[7px] text-white font-mono mt-0.5">Speaker</span>
                  </div>

                  {/* Dynamic Custom Styled Subtitles Overlay inside the video */}
                  <div className="absolute bottom-16 inset-x-3 text-center pointer-events-none">
                    
                    {/* Style Index 0: Instagram viral style */}
                    {selectedStyleIndex === 0 && (
                      <div className="inline-block bg-black/90 border border-[#00c853]/40 px-3 py-2 rounded-xl text-xs font-black text-white uppercase tracking-wide shadow-lg shadow-black/80">
                        {renderTimestamp.phrase.split(' ').map((word, wordIdx) => {
                          // Simulate dynamic word flashing based on simulated time
                          const activeWordIdx = Math.floor((currentTime % 6) * 2) % renderTimestamp.phrase.split(' ').length;
                          const isHighlighted = wordIdx === activeWordIdx;
                          return (
                            <span 
                              key={wordIdx} 
                              className={`mx-0.5 inline-block transition-all ${isHighlighted ? 'text-[#00c853] scale-115 text-sm drop-shadow-[0_0_8px_#00c853]' : 'opacity-80'}`}
                            >
                              {word}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Style Index 1: TikTok Hyper Bold */}
                    {selectedStyleIndex === 1 && (
                      <div className="inline-block bg-[#A855F7] text-white font-black italic px-3 py-1.5 rounded-lg text-xs uppercase transform -rotate-2 shadow-md">
                        {renderTimestamp.phrase}
                      </div>
                    )}

                    {/* Style Index 2: Minimalist Clean */}
                    {selectedStyleIndex === 2 && (
                      <div className="inline-block bg-black/75 px-3 py-1 rounded text-[10px] text-white">
                        {renderTimestamp.phrase}
                      </div>
                    )}

                  </div>

                  {/* Simulated player indicator timeline */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1a1c24]">
                    <div className="h-full bg-[#00c853]" 
                         style={{
                           width: `${((currentTime - renderTimestamp.startTime) / (renderTimestamp.endTime - renderTimestamp.startTime)) * 100}%`
                         }} 
                    />
                  </div>

                  {/* Playback time stamp overlay */}
                  <span className="absolute top-2 left-2 text-[8px] font-mono bg-black/70 text-slate-300 px-1 py-0.5 rounded">
                    Play: {formatTimeStr(currentTime)}
                  </span>
                </div>

                {/* Player controllers */}
                <div className="flex gap-4 items-center justify-center w-full mt-4">
                  <button 
                    onClick={() => setIsPlayingClip(!isPlayingClip)}
                    className="p-2 bg-[#00c853] hover:bg-[#00b24a] rounded-full text-black cursor-pointer shadow-md"
                  >
                    {isPlayingClip ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-black ml-0.5" />}
                  </button>

                  <span className="text-[10px] font-mono text-slate-400">
                    Loop Range: {formatTimeStr(renderTimestamp.startTime)} - {formatTimeStr(renderTimestamp.endTime)}
                  </span>
                </div>

              </div>

              {/* RIGHT COL: Detailed settings controllers & direct Download package triggers */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* Visual template preset picker */}
                <div className="bg-[#11121a] border border-[#20222e] rounded-xl p-4">
                  <label className="block text-[10px] font-bold font-mono uppercase text-[#888f9f] mb-2">
                    Select Caption Style Pattern
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {CAPTION_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedStyleIndex(idx)}
                        className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                          selectedStyleIndex === idx 
                            ? 'bg-[#00c853]/15 border-[#00c853] text-[#00c853]' 
                            : 'bg-slate-950 border-[#1a1c24] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="text-[11px] font-bold">{p.name.split('(')[0]}</span>
                        <span className="text-[9px] opacity-70 mt-1 font-mono">Preset {idx + 1}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subtitle wording editor block */}
                <div className="bg-[#11121a] border border-[#20222e] rounded-xl p-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] font-bold font-mono uppercase text-[#888f9f]">
                      Update Word Wording
                    </label>
                    <button 
                      onClick={handleUpdateSubtitles}
                      className="text-[9px] bg-slate-950 hover:bg-slate-900 border border-[#242633] text-[#00c853] px-2.5 py-1 rounded cursor-pointer transition-all"
                    >
                      Apply changes
                    </button>
                  </div>
                  <textarea
                    value={editableSubText}
                    onChange={(e) => setEditableSubText(e.target.value)}
                    className="w-full bg-slate-950 border border-[#1b1c24] p-2.5 text-xs text-white rounded-lg focus:outline-none focus:border-[#00c853] h-20 leading-relaxed font-mono"
                  />
                </div>

                {/* FAST DIRECT DOWNLOAD TRIGGER CONTROLS */}
                <div className="bg-[#11121a] border border-[#20222e] rounded-xl p-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Fast Downloading Engine</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      WayinVideo directly uses Cloudflare fast CDN caching channels to pack and download styled MP4 video clips immediately with zero lag.
                    </p>
                  </div>

                  {/* Simulator rendering feedback */}
                  {isRenderDownloading ? (
                    <div className="bg-slate-950 p-4 border border-[#1c1f2b] rounded-xl space-y-3">
                      <div className="flex justify-between text-[11px] font-mono text-slate-400">
                        <span>{renderStatusText}</span>
                        <span className="font-bold text-[#00c853]">{renderProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div className="bg-[#00c853] h-full transition-all duration-300" style={{ width: `${renderProgress}%` }} />
                      </div>
                    </div>
                  ) : downloadSuccess ? (
                    <div className="bg-[#00c853]/10 border border-[#00c853]/35 text-[#00c853] p-3 rounded-lg text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4.5 h-4.5" />
                      Wayin Video downloaded successfully! Check your browser's files downloads.
                    </div>
                  ) : null}

                  {/* Action download links row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    
                    {/* Primary Styled Clip Downloader */}
                    <button
                      onClick={triggerDirectDownloadClip}
                      disabled={isRenderDownloading}
                      className="bg-[#00c853] hover:bg-[#00b24a] text-black font-extrabold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-black" />
                      Fast Download MP4 Clip
                    </button>

                    {/* Option 2: Download precise SRT/VTT subtitle files */}
                    <button
                      onClick={() => {
                        const srtContent = `1\n00:00:00,000 --> 00:00:15,000\n${renderTimestamp.phrase}`;
                        const blob = new Blob([srtContent], { type: 'text/srt' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `Wayin_${renderTimestamp.id}.srt`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                      }}
                      className="bg-slate-950 hover:bg-slate-900 text-slate-300 border border-[#212431] text-xs py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
                    >
                      <FileCode className="w-4 h-4 text-[#00c853]" />
                      Download Subtitle SRT
                    </button>

                  </div>

                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
