export interface TimestampItem {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  label: string;
  viralityScore: number; // 0 to 100
  reason: string;
  speaker: string;
  phrase: string;
}

export type ExportFormat = 'standard' | 'youtube' | 'srt' | 'vtt' | 'json' | 'csv' | 'txt';

export interface CaptionStyle {
  fontFamily: 'sans' | 'serif' | 'mono' | 'grotesk';
  size: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  effect: 'shadow' | 'outline' | 'glow' | 'none';
  position: 'top' | 'center' | 'bottom';
  textColor: string;
  backgroundColor: string;
  preset: 'instagram-viral' | 'tiktok-bold' | 'karaoke-yellow' | 'minimal-clean';
}

export interface Project {
  id: string;
  title: string;
  originalDuration: number; // in seconds
  sourceUrl?: string;
  videoUrl?: string; // local preview
  createdAt: string;
  status: 'processing' | 'completed' | 'failed' | 'uploaded';
  timestamps: TimestampItem[];
}

export interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  status: 'active' | 'revoked';
}
