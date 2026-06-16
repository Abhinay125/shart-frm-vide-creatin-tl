import { Project, CaptionStyle } from './types';

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Habits That Change Your Focus (Andrew Huberman Style)',
    originalDuration: 180, // 3 mins Focus podcast
    sourceUrl: 'https://www.youtube.com/watch?v=HubermanHabits101',
    status: 'completed',
    createdAt: '2026-06-15T14:32:00Z',
    timestamps: [
      {
        id: 'ts-1',
        startTime: 12,
        endTime: 42,
        label: 'The 10-Second Morning Trick',
        viralityScore: 94,
        reason: 'Strong intrinsic mental hook, high emphasis on actionable daily habit trigger.',
        speaker: 'Dr. Huberman',
        phrase: 'The moment you step outside and look at low-angle sunlight, your nervous system resets.'
      },
      {
        id: 'ts-2',
        startTime: 55,
        endTime: 110,
        label: 'Dopamine Stacking Pitfall',
        viralityScore: 89,
        reason: 'Emotional moment detailing why listeners burnout, has high social sharing appeal.',
        speaker: 'Dr. Huberman',
        phrase: 'Do not stack energy drinks, loud music, and perfect triggers all at once. You lose your dopamine baseline.'
      },
      {
        id: 'ts-3',
        startTime: 125,
        endTime: 165,
        label: 'Why Action Trumps Motivation',
        viralityScore: 78,
        reason: 'Answering a massive community question. Transitions cleanly onto motivational soundtrack.',
        speaker: 'Dr. Huberman',
        phrase: 'Action leads to dopamine release, which builds motivation. You have the sequence completely backward.'
      }
    ]
  },
  {
    id: 'proj-2',
    title: 'Alex Hormozi: The Multi-Million Dollar Sales Close Technique',
    originalDuration: 240, // 4 mins
    sourceUrl: 'https://www.youtube.com/watch?v=HormoziSalesScript',
    status: 'completed',
    createdAt: '2026-06-15T18:10:00Z',
    timestamps: [
      {
        id: 'ts-4',
        startTime: 8,
        endTime: 38,
        label: 'The Free Value Offer Close',
        viralityScore: 98,
        reason: 'Incredibly punchy high-energy hook, speaker emphasis, and extreme rapid pacing.',
        speaker: 'Alex Hormozi',
        phrase: "If you make your offer so good they feel stupid saying no, you do not need to be a sales master."
      },
      {
        id: 'ts-5',
        startTime: 50,
        endTime: 105,
        label: 'Eliminate Negotiation Friction',
        viralityScore: 85,
        reason: 'Answers primary customer pain points with high-density visual list compatibility.',
        speaker: 'Alex Hormozi',
        phrase: 'Stop defending your pricing over email. State the absolute price with confidence, and shut up.'
      }
    ]
  }
];

export const CAPTION_PRESETS: { name: string; style: CaptionStyle }[] = [
  {
    name: 'Instagram Viral (Alex Hormozi Style)',
    style: {
      preset: 'instagram-viral',
      fontFamily: 'grotesk',
      size: 'xl',
      effect: 'glow',
      position: 'center',
      textColor: '#FACC15', // Yellow yellow accent
      backgroundColor: 'rgba(0,0,0,0.85)'
    }
  },
  {
    name: 'TikTok Hyper bold (Neon Purple Accent)',
    style: {
      preset: 'tiktok-bold',
      fontFamily: 'sans',
      size: '2xl',
      effect: 'outline',
      position: 'bottom',
      textColor: '#A855F7', // Bright purple purple
      backgroundColor: 'rgba(15,23,42,0.9)'
    }
  },
  {
    name: 'Minimal Clean (Classic Sub)',
    style: {
      preset: 'minimal-clean',
      fontFamily: 'serif',
      size: 'md',
      effect: 'shadow',
      position: 'bottom',
      textColor: '#FFFFFF',
      backgroundColor: 'rgba(0,0,0,0.4)'
    }
  }
];
