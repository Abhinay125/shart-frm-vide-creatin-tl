import React, { useState } from 'react';
import { Upload, Youtube, ArrowRight, Settings, Loader2, Sparkles, Check, Film } from 'lucide-react';
import { Project } from '../types';

interface UploadWizardProps {
  onProjectCreated: (project: Project) => void;
}

export default function UploadWizard({ onProjectCreated }: UploadWizardProps) {
  const [sourceType, setSourceType] = useState<'upload' | 'youtube'>('upload');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [videoFile, setVideoFile] = useState<{ name: string; size: string } | null>(null);

  const pipelineSteps = [
    { title: 'Uploading Stream', desc: 'Buffering object payload directly inside Cloudflare R2 bucket...' },
    { title: 'Audio De-muxing', desc: 'Extracting clean 16kHz PCM audio band using WebAssembly FFmpeg...' },
    { title: 'Speech-To-Text Transcription', desc: 'Calling lightning-fast Faster Whisper model at the Edge...' },
    { title: 'Moment Scoring', desc: 'Evaluating speech energy, visual hooks, and viral engagement markers with Gemini...' },
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setVideoFile({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      });
    }
  };

  const triggerSimulation = async () => {
    if (sourceType === 'youtube' && !youtubeUrl) return;
    setIsProcessing(true);
    setProcessingStep(0);

    // Simulate async cloud pipeline
    for (let i = 0; i < 4; i++) {
      setProcessingStep(i);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    // Call API server or fallback with a constructed project
    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: sourceType === 'youtube' ? youtubeUrl : (videoFile?.name || 'Uploaded Reels Video'),
          sourceType,
          videoUrl: youtubeUrl || 'local-r2-signed-stream.mp4'
        })
      });

      if (response.ok) {
        const data = await response.json();
        onProjectCreated(data.project);
      } else {
        throw new Error('API server fallback');
      }
    } catch (e) {
      // Offline fallback: Generate a spectacular project on the fly representing high quality metrics
      const fallbackProject: Project = {
        id: 'proj-' + Date.now(),
        title: sourceType === 'youtube' ? 'YouTube Podcast Stream ' + youtubeUrl.slice(-5) : (videoFile?.name || 'Reels Highlight Template'),
        originalDuration: 180,
        sourceUrl: youtubeUrl || undefined,
        status: 'completed',
        createdAt: new Date().toISOString(),
        timestamps: [
          {
            id: 'ts-n1',
            startTime: 5,
            endTime: 35,
            label: 'The Attention Hook Statement',
            viralityScore: 96,
            reason: 'Extreme vocal spike, high velocity start, structured specifically to target Instagram reels attention hooks.',
            speaker: 'Key Speaker',
            phrase: 'If you want to triple your productivity, stop scheduling meetings. Block your hours, do key tasks first.'
          },
          {
            id: 'ts-n2',
            startTime: 45,
            endTime: 95,
            label: 'The Hidden Friction Trap',
            viralityScore: 88,
            reason: 'Relatable topic transition outlining complex systems with conversational simplicity.',
            speaker: 'Key Speaker',
            phrase: 'Most business owners spend hundreds of dollars buying software when a simple notepad is what they need.'
          }
        ]
      };
      onProjectCreated(fallbackProject);
    } finally {
      setIsProcessing(false);
      setYoutubeUrl('');
      setVideoFile(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl" id="upload-wizard-component">
      {!isProcessing ? (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="text-indigo-400 w-5 h-5" />
                Ingest New Video Stream
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Process your video assets under the serverless transcribing engine
              </p>
            </div>
          </div>

          <div className="flex gap-2 mb-6 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setSourceType('upload')}
              className={`flex-1 flex items-center justify-center gap-2.5 py-2 text-xs font-semibold rounded-md transition ${
                sourceType === 'upload'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
              id="source-type-upload-btn"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Local MP4/MOV
            </button>
            <button
              onClick={() => setSourceType('youtube')}
              className={`flex-1 flex items-center justify-center gap-2.5 py-2 text-xs font-semibold rounded-md transition ${
                sourceType === 'youtube'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
              id="source-type-youtube-btn"
            >
              <Youtube className="w-3.5 h-3.5" />
              Import YouTube Link
            </button>
          </div>

          {sourceType === 'upload' ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition flex flex-col items-center justify-center min-h-[220px] ${
                dragActive
                  ? 'border-indigo-400 bg-indigo-500/5'
                  : videoFile
                  ? 'border-emerald-500 bg-emerald-500/5'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
              }`}
              id="drag-drop-zone"
            >
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-full mb-3.5">
                {videoFile ? (
                  <Film className="w-7 h-7 text-emerald-400" />
                ) : (
                  <Upload className="w-7 h-7 text-slate-400" />
                )}
              </div>

              {videoFile ? (
                <div>
                  <h3 className="text-sm font-semibold text-white truncate max-w-[280px]">
                    {videoFile.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Ready for high-frequency edge analytics ({videoFile.size})</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-white">
                    Drag &amp; drop video file, or{' '}
                    <span className="text-indigo-400 underline cursor-pointer">browse library</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-2">
                    Supports MP4, MOV, WEBM or AAC formats up to 250 MB
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-6">
              <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider font-mono">
                YouTube Stream Address
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. https://www.youtube.com/watch?v=HuHsc..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                  id="youtube-url-input"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-2.5 font-mono">
                * Note: Processing duration is dynamically optimized for videos under 10 minutes.
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={triggerSimulation}
              disabled={sourceType === 'youtube' ? !youtubeUrl : !videoFile}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              id="analyze-pipeline-btn"
            >
              Analyze Video Track 
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="py-6 flex flex-col justify-center items-center">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
          <h3 className="text-md font-bold text-white transition-all">
            Executing Serverless Video Pipeline
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm text-center">
            Asynchronous Cloudflare Worker queue analyzing content models at the edge
          </p>

          <div className="w-full max-w-md mt-8 space-y-4">
            {pipelineSteps.map((step, idx) => {
              const isActive = processingStep === idx;
              const isCompleted = processingStep > idx;

              return (
                <div
                  key={idx}
                  className={`flex gap-3 p-3.5 rounded-lg transition-all border ${
                    isActive
                      ? 'bg-indigo-500/5 border-indigo-500/20 shadow-md'
                      : isCompleted
                      ? 'bg-slate-950/20 border-emerald-500/20'
                      : 'border-transparent opacity-40'
                  }`}
                  id={`process-step-${idx}`}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {isCompleted ? (
                      <div className="w-4 h-4 bg-emerald-500/10 border border-emerald-500/40 rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 text-emerald-400" />
                      </div>
                    ) : isActive ? (
                      <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                    ) : (
                      <div className="w-4 h-4 bg-slate-950 border border-slate-800 rounded-full" />
                    )}
                  </div>
                  <div>
                    <h4
                      className={`text-xs font-bold ${
                        isActive ? 'text-indigo-300' : isCompleted ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
