
export interface AudioAnalysisState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

export interface AnalysisFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'core' | 'advanced' | 'tech';
}

export interface TechSpecSection {
  title: string;
  content: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  RECORDING = 'RECORDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface TimelineEvent {
  startTime: number;
  endTime: number;
  label: string;
  type: 'structure' | 'chord' | 'mood' | 'dynamics';
  description?: string;
}

export interface GeminiAnalysisResult {
  summary: {
    mood: string;
    energy: number; // 0-100
    positivity: number; // 0-100
    key: string;
    bpm: number;
    timeSignature: string;
    scale: string;
  };
  instruments: string[];
  technicalTags: string[];
  timeline: TimelineEvent[];
  vocalAnalysis?: {
    pitchAccuracy: number;
    vibratoQuality: string;
    technique: string;
  };
}
