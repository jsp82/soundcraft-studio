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

export type SongLengthPreset = 'auto' | '2m' | '3m' | '4m' | '5m';

export type LyricPerspective = 'first-to-you' | 'first-solo' | 'we-together' | 'third-person';

export type LyricSpeechTone = 'casual' | 'polite' | 'mixed';

export type SectionKind =
  | 'intro'
  | 'verse'
  | 'pre-chorus'
  | 'chorus'
  | 'hook'
  | 'interlude'
  | 'bridge'
  | 'final-chorus'
  | 'outro';

export interface CustomSongSection {
  uid: string;
  kind: SectionKind;
  name: string;
  tag: string;
  includeLyrics: boolean;
  lineCount: number;
  barCount: number;
  role: string;
  energy: 1 | 2 | 3 | 4 | 5;
  accent?: boolean;
}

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

export interface HitFormulaOption {
  id: string;
  label: string;
  summary: string;
  blueprintPrompt: string;
  recommendedStyles: string[];
  recommendedTechniques: string[];
}

export interface LyricDnaReport {
  lineCount: number;
  avgSyllables: number;
  breathFeel: string;
  englishRatio: number;
  endingStyle: string;
  repetitionLabel: string;
  hasQuestions: boolean;
  promptDirective: string;
}

export interface SavedLyricNote {
  id: string;
  title: string;
  lyrics: string;
  dnaSummary: string;
  savedAt: string;
}

export interface ReferenceSongConfig {
  artist: string;
  title: string;
  enabled: boolean;
}

export interface FinalSunoPromptBundle {
  id: string;
  songTitle: string;
  lyrics: string;
  platform: TargetPlatform;
  engineUsed: ResultEngineSource;
  modelLabel?: string;
  compatibilityScore: string;
  compatibilityReview: string[];
  sectionsBreakdown: {
    genre: string;
    structure: string;
    vocalStyle: string;
    instruments: string;
    mood: string;
    tempoAndMix: string;
  };
  structuredPrompt: string;
  compactStylePrompt: string;
  excludePrompt: string;
  createdAt: string;
}

export interface LyricRequest {
  topic: string;
  topicMode: 'short' | 'long';
  genreId?: string;
  language: LyricLanguage;
  targetLength: SongLengthPreset;
  structure: SongStructurePreset;
  sections: CustomSongSection[];
  writingStyles: string[];
  lyricTechniques: string[];
  perspective: LyricPerspective;
  speechTone: LyricSpeechTone;
  hitFormulaId?: string;
  avoidCliches: boolean;
  referenceSong?: ReferenceSongConfig;
  referenceLyrics?: string;
  referenceDna?: LyricDnaReport | null;
  selectedNotes?: SavedLyricNote[];
  moodNote?: string;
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
  originalLyrics?: string;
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
