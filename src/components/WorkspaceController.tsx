import React, { useState, useRef, useEffect } from 'react';
import {
  Play, Pause, Sliders, Type, Download, Sparkles, Check, Clock,
  User, Edit, AlertCircle, RefreshCw, FileCode, CheckCircle2, ChevronRight,
  Maximize2
} from 'lucide-react';
import { Project, TimestampItem, CaptionStyle, ExportFormat } from '../types';
import { CAPTION_PRESETS } from '../data';

interface WorkspaceControllerProps {
  project: Project;
  onUpdateProject: (p: Project) => void;
}

export default function WorkspaceController({ project, onUpdateProject }: WorkspaceControllerProps) {
  const [selectedTimestampId, setSelectedTimestampId] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(180);
  
  // Crop settings
  const [aspectRatio, setAspectRatio] = useState<'916' | '169'>('916');
  const [cropMethod, setCropMethod] = useState<'face' | 'speaker' | 'center' | 'manual'>('face');
  const [manualCenterOffset, setManualCenterOffset] = useState<number>(50); // percentage 0-100%

  // Caption custom styles
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>({
    preset: 'instagram-viral',
    fontFamily: 'grotesk',
    size: 'xl',
    effect: 'glow',
    position: 'center',
    textColor: '#FACC15',
    backgroundColor: 'rgba(0,0,0,0.85)'
  });

  const [customText, setCustomText] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportComplete, setExportComplete] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('srt');

  // Load first timestamp by default
  useEffect(() => {
    if (project.timestamps && project.timestamps.length > 0) {
      const first = project.timestamps[0];
      setSelectedTimestampId(first.id);
      setCurrentTime(first.startTime);
      setCustomText(first.phrase);
    }
    setDuration(project.originalDuration);
  }, [project]);

  const selectedTimestamps = project.timestamps || [];
  const activeTimestamp = selectedTimestamps.find(ts => ts.id === selectedTimestampId);

  // Playback timer ticker sim
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentTime(prev => {
          if (activeTimestamp && prev >= activeTimestamp.endTime) {
            return activeTimestamp.startTime; // Loop segment
          }
          if (prev >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.5;
        });
      }, 500);
    } else {
      clearInterval(timer);
    }
    return () => clearInterval(timer);
  }, [isPlaying, activeTimestamp, duration]);

  const handleTimestampSelect = (ts: TimestampItem) => {
    setSelectedTimestampId(ts.id);
    setCurrentTime(ts.startTime);
    setCustomText(ts.phrase);
  };

  const handlePresetSelect = (preset: CaptionStyle) => {
    setCaptionStyle({ ...preset });
  };

  const handlePhraseSave = () => {
    if (!activeTimestamp) return;
    const updatedTimestamps = selectedTimestamps.map(ts => {
      if (ts.id === activeTimestamp.id) {
        return { ...ts, phrase: customText };
      }
      return ts;
    });
    onUpdateProject({ ...project, timestamps: updatedTimestamps });
  };

  // Convert time float (e.g. 75.5) to standard time stamp standard "01:15"
  const formatTimeStr = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const generateExportPayload = (format: ExportFormat): string => {
    switch (format) {
      case 'youtube':
        return selectedTimestamps
          .map(ts => `${formatTimeStr(ts.startTime)} ${ts.label}`)
          .join('\n');
      
      case 'srt':
        return selectedTimestamps
          .map((ts, idx) => {
            const startHour = '00';
            const startStr = `${formatTimeStr(ts.startTime)},000`;
            const endStr = `${formatTimeStr(ts.endTime)},000`;
            return `${idx + 1}\n${startHour}:${startStr} --> ${startHour}:${endStr}\n[${ts.speaker}] ${ts.phrase}\n`;
          })
          .join('\n');

      case 'vtt':
        const header = 'WEBVTT\n\n';
        const tracks = selectedTimestamps
          .map((ts, idx) => {
            const startStr = `00:${formatTimeStr(ts.startTime)}.000`;
            const endStr = `00:${formatTimeStr(ts.endTime)}.000`;
            return `${idx + 1}\n${startStr} --> ${endStr}\n<v ${ts.speaker}>${ts.phrase}`;
          })
          .join('\n\n');
        return header + tracks;

      case 'csv':
        const csvHeader = 'Index,Start Time,End Time,Label,Speaker,Transcript,Virality Score\n';
        const csvRows = selectedTimestamps
          .map((ts, idx) => 
            `"${idx + 1}","${formatTimeStr(ts.startTime)}","${formatTimeStr(ts.endTime)}","${ts.label.replace(/"/g, '""')}","${ts.speaker.replace(/"/g, '""')}","${ts.phrase.replace(/"/g, '""')}","${ts.viralityScore}"`
          )
          .join('\n');
        return csvHeader + csvRows;

      case 'json':
        return JSON.stringify({
          project: project.title,
          source: project.sourceUrl,
          totalDuration: project.originalDuration,
          timestamps: selectedTimestamps
        }, null, 2);

      case 'txt':
        return selectedTimestamps
          .map(ts => `[${formatTimeStr(ts.startTime)} - ${formatTimeStr(ts.endTime)}] [${ts.speaker}]: ${ts.phrase}`)
          .join('\n\n');

      case 'standard':
      default:
        return selectedTimestamps
          .map(ts => `${formatTimeStr(ts.startTime)} - ${ts.label} (Score: ${ts.viralityScore}/100)`)
          .join('\n');
    }
  };

  const executeDownload = () => {
    const payload = generateExportPayload(exportFormat);
    const extension = exportFormat === 'youtube' ? 'txt' : exportFormat;
    const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `captionstudio_export_${project.id}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setExportComplete(true);
      setTimeout(() => setExportComplete(false), 2000);
    }, 1200);
  };

  // Helper arrays for speech highlight animation
  const activeWords = customText.split(' ');
  const totalWords = activeWords.length;
  // Dynamic karaoke word tracking based on duration of segment ticker
  const activeWordIndex = activeTimestamp
    ? Math.floor(((currentTime - activeTimestamp.startTime) / (activeTimestamp.endTime - activeTimestamp.startTime)) * totalWords)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="workspace-controller-root">
      
      {/* LEFT COLUMN: Timestamp segment selectors & rating logs (Reels optimized) */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Detected Viral Segments
          </h3>
          <p className="text-[11px] text-slate-400 mb-4 leading-normal">
            Highlighted reels sorted using engagement thresholds based on emotional transitions and speaker hook peaks
          </p>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {selectedTimestamps.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500 font-mono">
                No active highlights analyzed. Run the upload pipeline above to ingest.
              </div>
            ) : (
              selectedTimestamps.map((ts) => {
                const isActive = ts.id === selectedTimestampId;
                const isGreat = ts.viralityScore >= 90;
                return (
                  <button
                    key={ts.id}
                    onClick={() => handleTimestampSelect(ts)}
                    className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-500/10 border-indigo-500'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                    id={`segment-btn-${ts.id}`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-bold text-white leading-snug line-clamp-1">{ts.label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                        isGreat ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-slate-900 text-slate-400 border border-slate-800'
                      }`}>
                        {ts.viralityScore}% Viral
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2 font-mono">
                      <Clock className="w-3.5 h-3.5 text-indigo-400/80" />
                      <span>{formatTimeStr(ts.startTime)} - {formatTimeStr(ts.endTime)}</span>
                      <span className="text-slate-600">|</span>
                      <User className="w-3.5 h-3.5 text-indigo-400/80" />
                      <span className="truncate max-w-[80px]">{ts.speaker}</span>
                    </div>

                    {isActive && (
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[10px] text-slate-400 italic leading-normal">
                        <span className="font-bold text-indigo-300">Virality Logic: </span>
                        {ts.reason}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* TRANSCRIPTION EDITOR & RE-CALCULATOR */}
        {activeTimestamp && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                Transcription Editor
              </label>
              <button
                onClick={handlePhraseSave}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-indigo-300 px-2 py-1 rounded border border-indigo-500/25 transition cursor-pointer flex items-center gap-1.5"
                id="save-phrase-btn"
              >
                <Check className="w-3 h-3" />
                Update Subtitles
              </button>
            </div>
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-indigo-500 h-28"
              id="raw-transcript-editor"
            />
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1 font-mono">
              <AlertCircle className="w-3 h-3" />
              <span>Editing this updates active word indexes inside export subtitle files instantly.</span>
            </div>
          </div>
        )}
      </div>

      {/* CENTER COLUMN: Real-time Cropping Canvas & Player Visualizer */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-indigo-400" />
              Aspect Crop Canvas
            </h3>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 border border-slate-800 rounded-md">
              <button
                onClick={() => setAspectRatio('916')}
                className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer ${
                  aspectRatio === '916' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
                id="aspect-916-btn"
              >
                9:16 Shorts
              </button>
              <button
                onClick={() => setAspectRatio('169')}
                className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer ${
                  aspectRatio === '169' ? 'bg-indigo-600 text-white' : 'text-slate-400'
                }`}
                id="aspect-169-btn"
              >
                16:9 Wide
              </button>
            </div>
          </div>

          {/* ACTIVE RENDER SCREEN */}
          <div className="relative bg-slate-950 border border-slate-800 rounded-lg aspect-video flex items-center justify-center overflow-hidden">
            {/* The Original 16:9 Video Canvas placeholder */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:16px_16px] flex flex-col items-center justify-center">
              <span className="text-[10px] font-mono text-slate-600 uppercase">Original 1080p Stream</span>
            </div>

            {/* Smart Face Crop box boundary in 9:16 mode */}
            {aspectRatio === '916' ? (
              <div
                className="absolute top-0 bottom-0 border-2 border-dashed border-indigo-400 bg-slate-900/60 shadow-2xl transition-all duration-300 flex flex-col justify-between p-3"
                style={{
                  width: '32%',
                  left: `${manualCenterOffset - 16}%`
                }}
                id="vertical-crop-box"
              >
                {/* Visual Face alignment circle indicators */}
                <div className="flex justify-between items-center text-[8px] font-mono text-indigo-300 bg-indigo-950/80 px-1 py-0.5 rounded border border-indigo-900/40">
                  <span className="truncate">Smart Alignment</span>
                  <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
                </div>

                {/* Subtitle styles wrapper */}
                <div className="w-full text-center space-y-1 mb-8" id="active-canvas-sub-box">
                  {captionStyle.preset === 'instagram-viral' && (
                    <div
                      className="font-bold tracking-tight rounded px-2 py-1 inline-block drop-shadow-md text-xs uppercase"
                      style={{
                        fontFamily: captionStyle.fontFamily === 'grotesk' ? 'sans-serif' : captionStyle.fontFamily === 'mono' ? 'monospace' : 'serif',
                        color: captionStyle.textColor,
                        textShadow: '0 2px 10px rgba(0,0,0,0.85), 0 0 12px #FACC15',
                        backgroundColor: captionStyle.backgroundColor
                      }}
                    >
                      {activeWords.map((word, idx) => {
                        const isCurrentWord = idx === activeWordIndex;
                        return (
                          <span
                            key={idx}
                            className={`mx-0.5 transition-all ${
                              isCurrentWord ? 'text-white scale-110 tracking-widest' : 'opacity-85'
                            }`}
                          >
                            {word}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {captionStyle.preset === 'tiktok-bold' && (
                    <div
                      className="font-black italic bg-indigo-900/95 text-white p-1 text-xs uppercase rounded transform -rotate-1 border border-purple-500 inline-block"
                      style={{
                        fontFamily: captionStyle.fontFamily === 'mono' ? 'monospace' : 'sans-serif',
                      }}
                    >
                      {customText}
                    </div>
                  )}

                  {captionStyle.preset === 'minimal-clean' && (
                    <div
                      className="text-[11px] font-medium text-white px-2 py-0.5 bg-black/60 rounded inline-block leading-tight text-center"
                      style={{
                        fontFamily: 'serif'
                      }}
                    >
                      {customText}
                    </div>
                  )}
                </div>

                <div className="flex justify-between text-[8px] font-mono text-indigo-400/80">
                  <span>Reels 9:16 Zone</span>
                  <span>1080x1920</span>
                </div>
              </div>
            ) : (
              /* Widescreen full-overlay text preview */
              <div className="absolute inset-x-0 bottom-4 text-center">
                <span className="text-white bg-slate-900/90 border border-slate-700/50 px-3 py-1 rounded text-xs">
                  {customText || 'Widescreen Caption Preview Mode'}
                </span>
              </div>
            )}

            {/* Smart simulated speaker face outline representation */}
            <div
              className="absolute w-12 h-12 rounded-full border border-slate-700/60 flex items-center justify-center bg-slate-950/80 transition-all duration-300"
              style={{
                left: `${aspectRatio === '916' ? manualCenterOffset - 4 : 45}%`,
                top: '30%'
              }}
            >
              <User className="w-5 h-5 text-slate-500" />
            </div>

            {/* Simulated timeline ticker line */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{
                  width: `${activeTimestamp ? ((currentTime - activeTimestamp.startTime) / (activeTimestamp.endTime - activeTimestamp.startTime)) * 100 : 0}%`
                }}
              />
            </div>
          </div>

          {/* PLAYER CONTROLS */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition cursor-pointer"
                id="play-pause-toggle-btn"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              </button>
              <div className="font-mono text-xs text-slate-400">
                Time: <span className="text-white font-bold">{formatTimeStr(currentTime)}</span>
                {activeTimestamp && (
                  <span className="opacity-60 text-[10px]"> (Clip Range: {formatTimeStr(activeTimestamp.startTime)} - {formatTimeStr(activeTimestamp.endTime)})</span>
                )}
              </div>
            </div>

            {aspectRatio === '916' && (
              <div className="flex items-center gap-2 text-xs bg-slate-950 px-2 py-1 rounded border border-slate-800">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-slate-400 text-[10px] font-mono">Center Offset:</span>
                <input
                  type="range"
                  min="20"
                  max="80"
                  value={manualCenterOffset}
                  onChange={(e) => {
                    setCropMethod('manual');
                    setManualCenterOffset(Number(e.target.value));
                  }}
                  className="w-16 h-1 bg-slate-800 accent-indigo-500 rounded-lg appearance-none cursor-pointer"
                  id="canvas-slider-input"
                />
              </div>
            )}
          </div>

          {/* AUTO TRACKING CONTROLS */}
          {aspectRatio === '916' && (
            <div className="mt-4 grid grid-cols-4 gap-1.5 p-1 bg-slate-950 border border-slate-800/80 rounded-lg">
              {[
                { id: 'face', title: 'Face Sync', desc: 'Dr. Huberman face' },
                { id: 'speaker', title: 'Voice Sync', desc: 'Audio target' },
                { id: 'center', title: 'Smart Center', desc: 'Exact center' },
                { id: 'manual', title: 'Manual Box', desc: 'User custom slider' }
              ].map((ctrl) => {
                const isActive = cropMethod === ctrl.id;
                return (
                  <button
                    key={ctrl.id}
                    onClick={() => {
                      setCropMethod(ctrl.id as any);
                      if (ctrl.id === 'center') setManualCenterOffset(50);
                      if (ctrl.id === 'face') setManualCenterOffset(46);
                      if (ctrl.id === 'speaker') setManualCenterOffset(54);
                    }}
                    className={`p-1.5 rounded text-center transition cursor-pointer ${
                      isActive ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30' : 'text-slate-500 hover:text-slate-300'
                    }`}
                    id={`track-method-${ctrl.id}`}
                  >
                    <p className="text-[10px] font-bold leading-none">{ctrl.title}</p>
                    <p className="text-[8px] opacity-70 mt-0.5 mt-1 font-mono">{ctrl.desc}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Studio Preset Subtitle customization & instant Exporter */}
      <div className="lg:col-span-3 flex flex-col gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
            <Type className="w-4 h-4 text-indigo-400" />
            Caption studio
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2">
                Style Templates
              </label>
              <div className="space-y-1.5">
                {CAPTION_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePresetSelect(p.style)}
                    className={`w-full p-2 rounded-lg border text-left text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                      captionStyle.preset === p.style.preset
                        ? 'bg-indigo-500/15 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    id={`preset-${idx}`}
                  >
                    <span>{p.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
              </div>
            </div>

            {/* SUBTITLE ATTRIBUTES CONTROL PANEL */}
            <div className="border-t border-slate-850 pt-4 space-y-3.5">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">
                  Text Highlights
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={captionStyle.textColor}
                    onChange={(e) => setCaptionStyle({ ...captionStyle, textColor: e.target.value })}
                    className="w-8 h-6 bg-transparent border border-slate-800 rounded cursor-pointer"
                    id="caption-color-picker"
                  />
                  <div className="flex-1 bg-slate-950 border border-slate-800 rounded text-[11px] text-slate-300 flex items-center px-2 font-mono">
                    {captionStyle.textColor}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">
                  Typography Size
                </label>
                <div className="grid grid-cols-4 gap-1 p-0.5 bg-slate-950 border border-slate-800 rounded">
                  {['sm', 'md', 'lg', 'xl'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setCaptionStyle({ ...captionStyle, size: sz as any })}
                      className={`py-0.5 text-[9px] font-bold rounded uppercase cursor-pointer ${
                        captionStyle.size === sz ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      id={`sz-control-${sz}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">
                  Visual FX Shadow
                </label>
                <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-950 border border-slate-800 rounded">
                  {['shadow', 'glow', 'none'].map((fx) => (
                    <button
                      key={fx}
                      onClick={() => setCaptionStyle({ ...captionStyle, effect: fx as any })}
                      className={`py-0.5 text-[9px] font-bold rounded uppercase cursor-pointer ${
                        captionStyle.effect === fx ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'
                      }`}
                      id={`fx-control-${fx}`}
                    >
                      {fx}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SUBTITLE & METADATA EXPORT BOX */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-mono mb-3.5 flex items-center gap-2">
            <Download className="w-4 h-4 text-indigo-400 animate-bounce" />
            File Export Studio
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">
                Target Extension Format
              </label>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs px-2.5 py-1.5 rounded-lg focus:outline-none focus:border-indigo-500 font-mono"
                id="export-format-selector"
              >
                <option value="srt">SRT Subtitles</option>
                <option value="vtt">VTT Web Subtitles</option>
                <option value="youtube">YouTube Chapter TXT</option>
                <option value="json">Standard Schema JSON</option>
                <option value="csv">Standard CSV Log</option>
                <option value="txt">Clear Transcript TXT</option>
              </select>
            </div>

            <button
              onClick={executeDownload}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-lg transition disabled:opacity-55 cursor-pointer"
              id="export-trigger-btn"
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Compiling Export Format...
                </>
              ) : exportComplete ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Successfully Downloaded!
                </>
              ) : (
                <>
                  <FileCode className="w-4 h-4" />
                  Download Subtitle file
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
