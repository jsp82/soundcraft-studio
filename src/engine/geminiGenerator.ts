import { GoogleGenAI } from '@google/genai';
import {
  AI_CLICHE_BLACKLIST_KR,
  HIT_FORMULA_OPTIONS,
  LYRIC_STYLE_OPTIONS,
  LYRIC_TECHNIQUE_OPTIONS,
  getTagById,
  getTagLabels,
} from '../data/musicCatalog';
import {
  LyricRequest,
  MenuTab,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from '../types/music';

interface GeminiMusicPayload {
  title: string;
  stylePrompt: string;
  excludePrompt: string;
  lyrics: string;
  bpm?: number;
  key?: string;
  productionNotes: string[];
}

const SYSTEM_INSTRUCTION = `You are an elite AI Music Producer specializing in Suno AI (v4 / v4.5) and Udio prompt engineering and songwriting.
Always return STRICT valid JSON matching this schema:
{
  "title": "Short evocative title in Korean",
  "stylePrompt": "High-signal English style prompt optimized for the target platform (Suno: concise comma-separated tags under 900 chars, Udio: vivid musical description + tags)",
  "excludePrompt": "Comma-separated English negative tags to avoid unwanted artifacts",
  "lyrics": "Complete structured lyrics or instrumental arrangement cues using [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Bridge], [Outro] meta-tags",
  "bpm": 88,
  "key": "F Minor",
  "productionNotes": ["2 to 3 concise Korean tips explaining the musical arrangement choices"]
}
Rules:
- Never include artist names that might trigger copyright filters; describe sonic traits instead.
- Match the requested language for lyrics faithfully (Korean, English, or Korean-English mix).
- Whenever the song structure includes a 2nd Chorus/Hook, ALWAYS place an instrumental interlude tag (e.g. [Instrumental Interlude - ... Solo]) immediately after the 2nd Chorus/Hook.
- For EVERY song structure, the FINAL Chorus/Hook MUST use freshly evolved, different lyrics from the 1st and 2nd Chorus/Hook (never copy-paste the exact same lines for the final chorus).
- Style prompts must always be in crisp, idiomatic music production English.`;

function parseJsonResponse(text: string): GeminiMusicPayload {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned) as Partial<GeminiMusicPayload>;
  if (!parsed.stylePrompt && !parsed.lyrics) {
    throw new Error('AI 응답에 프롬프트나 가사가 포함되지 않았습니다.');
  }
  return {
    title: parsed.title || 'AI 생성 트랙',
    stylePrompt: parsed.stylePrompt || '',
    excludePrompt: parsed.excludePrompt || '',
    lyrics: parsed.lyrics || '',
    bpm: typeof parsed.bpm === 'number' ? parsed.bpm : undefined,
    key: parsed.key || undefined,
    productionNotes: Array.isArray(parsed.productionNotes)
      ? parsed.productionNotes
      : ['Gemini AI 엔진으로 생성되었습니다.'],
  };
}

async function callGemini(
  apiKey: string,
  modelId: string,
  userPrompt: string,
): Promise<GeminiMusicPayload> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: modelId || 'gemini-2.5-flash',
    contents: userPrompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      temperature: 0.85,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini API로부터 빈 응답을 받았습니다.');
  }
  return parseJsonResponse(text);
}

function buildResult(
  sourceTab: MenuTab,
  platform: TargetPlatform,
  payload: GeminiMusicPayload,
  fallbackMeta: PromptResult['metaSummary'],
  modelLabel: string,
  extractedPatch?: StudioPatch,
): PromptResult {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceTab,
    title: payload.title,
    platform,
    engineUsed: 'gemini',
    modelLabel,
    stylePrompt: payload.stylePrompt,
    excludePrompt: payload.excludePrompt,
    lyrics: payload.lyrics,
    metaSummary: {
      bpm: payload.bpm ?? fallbackMeta.bpm,
      key: payload.key ?? fallbackMeta.key,
      genreLabels: fallbackMeta.genreLabels,
      moodLabels: fallbackMeta.moodLabels,
      vocalLabel: fallbackMeta.vocalLabel,
    },
    productionNotes: payload.productionNotes,
    extractedPatch,
    createdAt: new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export async function generateLyricsWithGemini(
  apiKey: string,
  modelId: string,
  modelLabel: string,
  req: LyricRequest,
  platform: TargetPlatform,
): Promise<PromptResult> {
  const genreTag = req.genreId ? getTagById(req.genreId) : undefined;
  const langMap = {
    ko: 'Korean (natural, poetic Korean)',
    en: 'English',
    mix: 'Korean with natural English hook phrases (K-Pop / modern Korean style)',
  };

  const structureGuideMap: Record<LyricRequest['structure'], string> = {
    standard: 'Intro -> Verse 1 -> Pre-Chorus -> Chorus 1 -> Verse 2 -> Bridge -> Final Chorus (different lyrics from Chorus 1) -> Instrumental Interlude -> Outro',
    'ballad-arc': 'Intro -> Verse 1 -> Pre-Chorus -> Chorus 1 -> Verse 2 -> Bridge -> Final Chorus (different emotional climax lyrics from Chorus 1) -> Instrumental Interlude -> Outro',
    'rap-focused': 'Intro -> Verse 1 -> Chorus 1 -> Verse 2 -> Chorus 2 -> Instrumental Interlude -> Bridge -> Final Chorus (different lyrics from Chorus 1 & 2) -> Outro',
    'rap-hook': 'Intro -> Hook 1 -> Verse 1 (tight rap) -> Hook 2 -> Instrumental Interlude -> Verse 2 (flow switch rap) -> Final Hook (different lyrics from Hook 1 & 2) -> Outro',
  };

  const writingStylesDesc = (req.writingStyles ?? [])
    .map((id) => LYRIC_STYLE_OPTIONS.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => `${s.label} (${s.en})`)
    .join('; ');

  const techniquesDesc = (req.lyricTechniques ?? [])
    .map((id) => LYRIC_TECHNIQUE_OPTIONS.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => `${t.label} (${t.en})`)
    .join('; ');

  const customSectionSpec =
    req.sections && req.sections.length > 0
      ? req.sections
          .map(
            (s, i) =>
              `  ${i + 1}. ${s.name} ${s.tag} | ${s.includeLyrics ? `Lyrics: ${s.lineCount} lines` : 'Instrumental ONLY (no lyrics)'} | ${s.barCount} bars | Role: ${s.role}`,
          )
          .join('\n')
      : structureGuideMap[req.structure];

  const lengthGuideMap: Record<LyricRequest['targetLength'], string> = {
    auto: 'Follow total bars of the section structure',
    '2m': 'Compact ~2 minutes track',
    '3m': 'Standard ~3 minutes track',
    '4m': 'Full ~4 minutes track with rich emotional arc',
    '5m': 'Extended ~5 minutes long-form track with spacious build-up',
  };

  const hitFormula = req.hitFormulaId
    ? HIT_FORMULA_OPTIONS.find((f) => f.id === req.hitFormulaId)
    : undefined;
  const clicheRule = req.avoidCliches
    ? `- AVOID AI CLICHÉS strictly (never use: ${AI_CLICHE_BLACKLIST_KR.join(', ')}, "shadows fade", "rise from the ashes", "neon lights"); prefer grounded everyday Korean imagery and natural singable rhythm.`
    : '';
  const dnaRule = req.referenceDna
    ? `\n${req.referenceDna.promptDirective}`
    : '';
  const notesRule =
    req.selectedNotes && req.selectedNotes.length > 0
      ? `\n- User's saved personal lyric style notes (absorb voice/rhythm ONLY, never copy lines):\n${req.selectedNotes
          .map((n) => `  * ${n.title} (${n.dnaSummary}): ${n.lyrics.slice(0, 260)}`)
          .join('\n')}`
      : '';

  const prompt = `Task: Write original, chart-quality singable song lyrics only.
- Topic (${req.topicMode === 'long' ? 'detailed story' : 'concise topic'}): ${req.topic}
- Extra keywords/motifs to weave in: ${req.extraKeywords || 'None'}
- Target song length: ${lengthGuideMap[req.targetLength]}
- Language: ${langMap[req.language]}
- Lyric writing style(s): ${writingStylesDesc || 'Natural expression matching the topic'}
- Lyric techniques: ${techniquesDesc || 'Natural imagery and rhythm'}
- Perspective: ${req.perspective} | Speech tone: ${req.speechTone}
${hitFormula ? `- Hit songwriting formula: ${hitFormula.label} — ${hitFormula.blueprintPrompt}` : ''}
${clicheRule}${dnaRule}${notesRule}
- Exact section structure (follow strictly including Intro lyrics toggle, exact line counts, and bar counts):
${customSectionSpec}
- IMPORTANT: Write distinct, evolved lyrics for the Final Chorus/Hook so it differs from the earlier Chorus/Hook(s). Do NOT write lyric lines for any section marked "Instrumental ONLY". Never copy phrases from any reference lyrics.`;

  const payload = await callGemini(apiKey, modelId, prompt);
  return buildResult(
    'lyrics',
    platform,
    { ...payload, stylePrompt: '', excludePrompt: '' },
    {
      bpm: genreTag?.defaultBpm ?? 90,
      key: genreTag?.defaultKey ?? 'C Major',
      genreLabels: ['1단계 가사 생성'],
      moodLabels: req.moodNote ? [req.moodNote] : ['가사 중심'],
      vocalLabel: '가사 전용',
    },
    modelLabel,
  );
}

export async function generateVibeWithGemini(
  apiKey: string,
  modelId: string,
  modelLabel: string,
  phrase: string,
  platform: TargetPlatform,
  forceInstrumental: boolean,
  fallbackPatch: StudioPatch,
): Promise<PromptResult> {
  const prompt = `Task: Convert this Korean/English musical vibe description into a production-ready ${platform.toUpperCase()} prompt.
- User phrase: "${phrase}"
- Instrumental only: ${forceInstrumental ? 'YES (no vocals, output instrumental arrangement tags in lyrics field)' : 'NO (include appropriate vocal style & section structure blueprint in lyrics field)'}
Analyze the subtle emotional context, time of day, instrumentation, mix texture, BPM, and vocal tone implied by the phrase.`;

  const payload = await callGemini(apiKey, modelId, prompt);
  return buildResult(
    'vibe',
    platform,
    payload,
    {
      bpm: fallbackPatch.bpm,
      key: fallbackPatch.musicalKey,
      genreLabels: getTagLabels(fallbackPatch.genres),
      moodLabels: getTagLabels(fallbackPatch.moods),
      vocalLabel: forceInstrumental
        ? '연주곡 (Instrumental)'
        : getTagLabels(fallbackPatch.vocals).join(', ') || 'AI 추천 보컬',
    },
    modelLabel,
    fallbackPatch,
  );
}

export async function generatePatchWithGemini(
  apiKey: string,
  modelId: string,
  modelLabel: string,
  patch: StudioPatch,
  platform: TargetPlatform,
  customNote: string,
): Promise<PromptResult> {
  const prompt = `Task: Refine these selected musical studio parameters into an ultra-cohesive ${platform.toUpperCase()} prompt and song structure blueprint.
- Genres: ${getTagLabels(patch.genres).join(', ') || 'Open'}
- Instruments: ${getTagLabels(patch.instruments).join(', ') || 'Producer choice'}
- Moods: ${getTagLabels(patch.moods).join(', ') || 'Balanced'}
- Vocals: ${patch.instrumental ? 'Instrumental only (no vocals)' : getTagLabels(patch.vocals).join(', ') || 'Matched lead vocal'}
- Textures / Mix: ${getTagLabels(patch.textures).join(', ') || 'Modern studio'}
- Tempo: ${patch.bpm} BPM | Key: ${patch.musicalKey} | Energy: ${patch.energy}
- Extra producer note: ${customNote || 'None'}`;

  const payload = await callGemini(apiKey, modelId, prompt);
  return buildResult(
    'builder',
    platform,
    { ...payload, lyrics: '' },
    {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: getTagLabels(patch.genres),
      moodLabels: getTagLabels(patch.moods),
      vocalLabel: patch.instrumental
        ? '연주곡 (Instrumental)'
        : getTagLabels(patch.vocals).join(', ') || '기본 보컬',
    },
    modelLabel,
    patch,
  );
}

export async function generateLyricStudioWithGemini(
  apiKey: string,
  modelId: string,
  modelLabel: string,
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  includeMetaTags: boolean,
  customDirective: string,
): Promise<PromptResult> {
  const prompt = `Task: Fuse the user's selected musical arrangement with their custom lyrics to generate the ultimate ${platform.toUpperCase()} Style Prompt and final lyrics output.
Selected Studio Patch:
- Genres: ${getTagLabels(patch.genres).join(', ') || 'Match lyrics'}
- Instruments: ${getTagLabels(patch.instruments).join(', ') || 'Match genre'}
- Moods: ${getTagLabels(patch.moods).join(', ') || 'Match lyrics'}
- Vocals: ${getTagLabels(patch.vocals).join(', ') || 'Expressive vocal suited to lyrics'}
- Production texture: ${getTagLabels(patch.textures).join(', ') || 'Studio master'}
- Tempo: ${patch.bpm} BPM | Key: ${patch.musicalKey} | Energy: ${patch.energy}
- Extra directive: ${customDirective || 'None'}
- Meta-tags in lyrics: ${
    includeMetaTags
      ? 'INCLUDE META-TAGS (keep every word of the user lyrics intact and add fitting [Intro], [Verse], [Chorus], [Instrumental Interlude], [Bridge], [Outro] vocal/instrument cue brackets)'
      : 'NO META-TAGS (strip all square-bracket [Intro]/[Verse]/[Chorus]/[Outro] tags and output ONLY clean pure lyrics separated by blank lines)'
  }

User's Custom Lyrics:
"""
${rawLyrics}
"""`;

  const payload = await callGemini(apiKey, modelId, prompt);
  if (!includeMetaTags && payload.lyrics) {
    payload.lyrics = payload.lyrics
      .split('\n')
      .filter((line) => !/^\s*\[.*\]\s*$/.test(line))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  return buildResult(
    'lyric-studio',
    platform,
    payload,
    {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: getTagLabels(patch.genres),
      moodLabels: getTagLabels(patch.moods),
      vocalLabel: getTagLabels(patch.vocals).join(', ') || '맞춤 보컬',
    },
    modelLabel,
    patch,
  );
}
