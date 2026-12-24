export type MenuTab = 'lyrics' | 'vibe' | 'builder' | 'lyric-studio';

export type TargetPlatform = 'suno' | 'udio';

export type EngineMode = 'local' | 'agy' | 'gemini';

export type ResultEngineSource = 'local' | 'agy' | 'gemini' | 'web-ai';

export interface ModelOption {
  id: string;
  label: string;
  provider: EngineMode;
  badge: string;
  description: string;
  apiModelId?: string;
}

export interface AgyStatus {
  checked: boolean;
  installed: boolean;
  loggedIn: boolean;
  version: string | null;
  models: Array<{ id: string; label: string }>;
}

export type LyricLanguage = 'ko' | 'en' | 'mix';

export type SongStructurePreset = 'standard' | 'ballad-arc' | 'rap-focused' | 'rap-hook';

export interface CatalogTag {
  id: string;
  label: string;
  en: string;
  category: 'genre' | 'instrument' | 'mood' | 'vocal' | 'texture';
  group?: string;
  isTrend?: boolean;
  hint?: string;
  defaultBpm?: number;
  defaultKey?: string;
}

export interface StudioPatch {
  genres: string[];
  instruments: string[];
  moods: string[];
  vocals: string[];
  textures: string[];
  bpm: number;
  musicalKey: string;
  energy: 'low' | 'medium' | 'high';
  instrumental: boolean;
}

export interface LyricStyleOption {
  id: string;
  label: string;
  en: string;
  hint: string;
}

export interface LyricRequest {
  topic: string;
  genreId: string;
  language: LyricLanguage;
  structure: SongStructurePreset;
  writingStyles: string[];
  moodNote: string;
  extraKeywords: string;
}

export interface PromptResult {
  id: string;
  sourceTab: MenuTab;
  title: string;
  platform: TargetPlatform;
  engineUsed: ResultEngineSource;
  modelLabel?: string;
  stylePrompt: string;
  excludePrompt: string;
  lyrics: string;
  metaSummary: {
    bpm: number;
    key: string;
    genreLabels: string[];
    moodLabels: string[];
    vocalLabel: string;
  };
  productionNotes: string[];
  extractedPatch?: StudioPatch;
  createdAt: string;
}
