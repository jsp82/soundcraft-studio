import {
  GENRE_TAGS,
  LYRIC_STYLE_OPTIONS,
  getTagById,
  getTagEnglish,
  getTagLabels,
} from '../data/musicCatalog';
import {
  LyricRequest,
  MenuTab,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from '../types/music';

export interface WebAiDraftContext {
  sourceTab: MenuTab;
  title: string;
  platform: TargetPlatform;
  masterPrompt: string;
  fallbackMeta: PromptResult['metaSummary'];
  extractedPatch?: StudioPatch;
}

const OUTPUT_FORMAT_GUIDE = `
[출력 형식 규칙 — 반드시 아래 구분자를 그대로 사용해 답변해 주세요]
===TITLE===
곡의 느낌을 담은 짧은 한국어 제목
===STYLE===
타겟 플랫폼에 최적화된 고품질 영문 Style Prompt (아티스트 실명 제외, 장르·무드·보컬·악기·질감·BPM·조성 순서로 자연스럽게 작성)
===EXCLUDE===
피해야 할 사운드 요소를 영문 콤마 태그로 작성 (예: harsh distortion, muddy mix)
===LYRICS===
[Intro - ...], [Verse 1], [Pre-Chorus], [Chorus - ...], [Bridge], [Instrumental Interlude - ...], [Final Chorus - ...], [Outro] 등 연주·보컬 디렉션 메타태그가 포함된 완성 가사
(필수 규칙 1: 2번째 코러스/훅 바로 뒤에는 반드시 장르 악기에 어울리는 간주 태그 [Instrumental Interlude - ...]를 넣어주세요.
 필수 규칙 2: 마지막 코러스/훅(Final Chorus / Final Hook)은 앞선 1·2번째 코러스 가사를 그대로 반복하지 말고, 감정이 확장·승화되도록 완전히 새로운 변주 가사로 작성해 주세요.)
===NOTES===
- 이 프롬프트의 핵심 편곡 포인트 1 (한국어)
- Suno/Udio에서 더 좋은 결과를 얻기 위한 팁 2 (한국어)`;

function platformRuleText(platform: TargetPlatform): string {
  if (platform === 'udio') {
    return '타겟 플랫폼: Udio (생생한 음악적 묘사 문장과 핵심 프로덕션 태그를 조합, 700자 이내)';
  }
  return '타겟 플랫폼: Suno AI v4.5 (핵심 키워드 중심의 콤마 구분 영문 Style Prompt, 200~900자 사이 고밀도 작성)';
}

export function buildMasterPromptForLyrics(
  req: LyricRequest,
  platform: TargetPlatform,
): WebAiDraftContext {
  const genreTag = getTagById(req.genreId) ?? GENRE_TAGS[0];
  const langLabel =
    req.language === 'ko'
      ? '한국어 (자연스럽고 리듬감 있는 한국어 작사)'
      : req.language === 'mix'
        ? '한국어 + 자연스러운 영어 훅 믹스 (트렌디한 K-POP 스타일)'
        : '영어 (원어민 감각의 자연스러운 영문 작사)';
  const structureLabel: Record<LyricRequest['structure'], string> = {
    standard:
      '스탠다드 풀곡 (Intro - Verse 1 - Pre-Chorus - Chorus 1 - Verse 2 - Bridge - Final Chorus(1차와 다른 변주 가사) - Instrumental Interlude(간주) - Outro)',
    'ballad-arc':
      '기승전결 발라드 (Intro - Verse 1 - Pre-Chorus - Chorus 1 - Verse 2 - Bridge - Final Chorus(1차와 다른 클라이맥스 변주 가사) - Instrumental Interlude(간주) - Outro)',
    'rap-focused':
      '힙합 벌스 중심 (Intro - Verse 1 - Chorus 1 - Verse 2 - Chorus 2 - Instrumental Interlude(간주) - Bridge - Final Chorus(1·2차와 다른 변주 가사) - Outro)',
    'rap-hook':
      '랩 중심 훅 전용 (Intro - Hook 1 - Verse 1(타이트 랩) - Hook 2 - Instrumental Interlude(간주) - Verse 2(플로우 변주 랩) - Final Hook(1·2차와 다른 변주 훅) - Outro)',
  };

  const writingStyleLines = (req.writingStyles ?? [])
    .map((id) => LYRIC_STYLE_OPTIONS.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => `${s.label} (${s.en})`);

  const masterPrompt = `당신은 최정상급 K-POP·글로벌 작사가이자 AI 음악(Suno/Udio) 프로듀서입니다.
아래 요청에 맞춰 실제 노래로 불렀을 때 발음과 운율이 자연스럽게 살아나는 고품질 가사와 최적의 Style Prompt를 만들어 주세요.

- ${platformRuleText(platform)}
- 가사 주제: ${req.topic || '밤하늘 아래의 작은 위로'}
- 선택 장르: ${genreTag.label} (${genreTag.en})
- 가사 언어: ${langLabel}
- 곡 구성: ${structureLabel[req.structure]}
- 가사 생성 방식 (표현 스타일): ${writingStyleLines.length > 0 ? writingStyleLines.join(' + ') : '장르와 주제에 가장 자연스러운 표현 방식'}
- 정서/문체 톤: ${req.moodNote || '주제와 장르에 가장 잘 어울리는 자연스러운 톤'}
- 꼭 녹여낼 키워드/소재: ${req.extraKeywords || '주제에 맞는 감각적인 이미지 자유롭게 활용'}
- 핵심 작사 지침:
  1) 선택한 곡 구성의 섹션 순서를 정확히 지켜주세요.
  2) 2번째 코러스(또는 2번째 훅) 바로 뒤에는 반드시 장르 악기 간주 태그([Instrumental Interlude - ...])를 넣어주세요.
  3) 마지막 코러스(Final Chorus / Final Hook)는 앞선 1·2번째 코러스 가사와 똑같이 복붙하지 말고, 핵심 정서만 이어가며 문장과 표현을 새롭게 발전·변주해 주세요.
${OUTPUT_FORMAT_GUIDE}`;

  return {
    sourceTab: 'lyrics',
    title: `${genreTag.label} 가사 — ${req.topic || '새 트랙'}`,
    platform,
    masterPrompt,
    fallbackMeta: {
      bpm: genreTag.defaultBpm ?? 90,
      key: genreTag.defaultKey ?? 'C Major',
      genreLabels: [genreTag.label],
      moodLabels: req.moodNote ? [req.moodNote] : ['웹 AI 맞춤 분위기'],
      vocalLabel: '장르 맞춤 보컬',
    },
  };
}

export function buildMasterPromptForVibe(
  phrase: string,
  platform: TargetPlatform,
  forceInstrumental: boolean,
  extractedPatch?: StudioPatch,
): WebAiDraftContext {
  const cleanPhrase = phrase.trim() || '새벽 감성 째즈 힙합';
  const masterPrompt = `당신은 최정상급 AI 음악(Suno/Udio) 사운드 디자이너이자 프로듀서입니다.
사용자의 감성 문구에 담긴 숨은 정서, 시간대, 공간감, 최신 트렌드 질감까지 깊이 해석하여 프로 수준의 음악 프롬프트를 설계해 주세요.

- ${platformRuleText(platform)}
- 사용자가 원하는 음악 문구: "${cleanPhrase}"
- 보컬 여부: ${forceInstrumental ? '연주곡 전용 (Instrumental only, 보컬 완전 제외)' : '문구에 가장 어울리는 보컬 스타일 자동 추천 및 섹션 구조 가이드 포함'}
- 요청사항: 아티스트 실명은 쓰지 말고 사운드 질감·악기 톤·리듬 패턴·믹싱 공간감을 구체적으로 표현해 주세요.
${OUTPUT_FORMAT_GUIDE}`;

  return {
    sourceTab: 'vibe',
    title: cleanPhrase,
    platform,
    masterPrompt,
    fallbackMeta: {
      bpm: extractedPatch?.bpm ?? 88,
      key: extractedPatch?.musicalKey ?? 'F Minor',
      genreLabels: extractedPatch ? getTagLabels(extractedPatch.genres) : ['감성 변환'],
      moodLabels: extractedPatch ? getTagLabels(extractedPatch.moods) : ['맞춤 무드'],
      vocalLabel: forceInstrumental
        ? '연주곡 (Instrumental)'
        : extractedPatch && extractedPatch.vocals.length > 0
          ? getTagLabels(extractedPatch.vocals).join(', ')
          : 'AI 추천 보컬',
    },
    extractedPatch,
  };
}

export function buildMasterPromptForPatch(
  patch: StudioPatch,
  platform: TargetPlatform,
  customNote = '',
): WebAiDraftContext {
  const genresKr = getTagLabels(patch.genres).join(', ') || '자유 선택';
  const genresEn = getTagEnglish(patch.genres).join(', ');
  const instKr = getTagLabels(patch.instruments).join(', ') || '장르 어울리는 악기';
  const instEn = getTagEnglish(patch.instruments).join(', ');
  const moodsKr = getTagLabels(patch.moods).join(', ') || '균형 잡힌 분위기';
  const vocalsKr = patch.instrumental
    ? '보컬 없음 (Instrumental Only)'
    : getTagLabels(patch.vocals).join(', ') || '트랙에 어울리는 리드 보컬';
  const texturesKr = getTagLabels(patch.textures).join(', ') || '현대적 스튜디오 마스터';

  const masterPrompt = `당신은 최정상급 AI 음악(Suno/Udio) 프로듀서입니다.
아래 스튜디오 패치 조합이 서로 충돌하지 않고 하나의 완성된 상업 음원처럼 어우러지도록 영문 Style Prompt와 곡 전개 블루프린트를 정교하게 다듬어 주세요.

- ${platformRuleText(platform)}
- 장르: ${genresKr}${genresEn ? ` (${genresEn})` : ''}
- 악기 & 사운드 소스: ${instKr}${instEn ? ` (${instEn})` : ''}
- 분위기 & 감정: ${moodsKr}
- 보컬 설정: ${vocalsKr}
- 믹싱 & 프로덕션 질감: ${texturesKr}
- 템포 / 조성 / 에너지: ${patch.bpm} BPM / ${patch.musicalKey} / Energy: ${patch.energy}
- 추가 프로듀서 요청: ${customNote.trim() || '없음'}
${OUTPUT_FORMAT_GUIDE}`;

  return {
    sourceTab: 'builder',
    title: `${getTagLabels(patch.genres).join(' × ') || '커스텀 패치'} (${patch.bpm} BPM)`,
    platform,
    masterPrompt,
    fallbackMeta: {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: getTagLabels(patch.genres),
      moodLabels: getTagLabels(patch.moods),
      vocalLabel: patch.instrumental
        ? '연주곡 (Instrumental)'
        : getTagLabels(patch.vocals).join(', ') || '기본 보컬',
    },
    extractedPatch: patch,
  };
}

export function buildMasterPromptForLyricStudio(
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  autoStructure: boolean,
  customDirective = '',
): WebAiDraftContext {
  const genresKr = getTagLabels(patch.genres).join(', ') || '가사에 어울리는 장르';
  const instKr = getTagLabels(patch.instruments).join(', ') || '가사 정서에 맞는 악기';
  const moodsKr = getTagLabels(patch.moods).join(', ') || '가사 분위기 반영';
  const vocalsKr = getTagLabels(patch.vocals).join(', ') || '가사에 최적화된 보컬';
  const texturesKr = getTagLabels(patch.textures).join(', ') || '선명한 스튜디오 마스터';

  const masterPrompt = `당신은 최정상급 AI 음악(Suno/Udio) 프로듀서이자 보컬 디렉터입니다.
아래 선택된 사운드 패치와 사용자가 직접 작성한 가사를 완벽하게 결합해 주세요.

- ${platformRuleText(platform)}
- 선택된 장르: ${genresKr}
- 선택된 악기: ${instKr}
- 선택된 분위기: ${moodsKr}
- 선택된 보컬: ${vocalsKr}
- 믹싱 & 질감: ${texturesKr}
- 템포 / 조성 / 에너지: ${patch.bpm} BPM / ${patch.musicalKey} / Energy: ${patch.energy}
- 추가 연출 지시: ${customDirective.trim() || '없음'}
- 가사 처리 방식: ${
    autoStructure
      ? '사용자의 가사 원문 단어는 절대 바꾸지 말고, 각 구간에 가장 효과적인 [Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], [Outro] 및 보컬·악기 다이나믹 메타태그만 세심하게 배치해 주세요.'
      : '사용자의 가사 원문을 그대로 유지하되 필요한 경우 [Intro]와 [Outro]만 최소한으로 추가해 주세요.'
  }

[사용자 입력 가사]
"""
${rawLyrics.trim()}
"""
${OUTPUT_FORMAT_GUIDE}`;

  return {
    sourceTab: 'lyric-studio',
    title: `가사 맞춤 트랙 — ${getTagLabels(patch.genres).join(' · ') || '커스텀'}`,
    platform,
    masterPrompt,
    fallbackMeta: {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: getTagLabels(patch.genres),
      moodLabels: getTagLabels(patch.moods),
      vocalLabel: getTagLabels(patch.vocals).join(', ') || '맞춤 보컬',
    },
    extractedPatch: { ...patch, instrumental: false },
  };
}

// Flexible parser supporting ===SECTION=== delimiters, JSON, or standard markdown headers
export function parseWebAiResponse(
  rawText: string,
  context: WebAiDraftContext,
): PromptResult {
  const text = rawText.trim();
  if (!text) {
    throw new Error('붙여넣은 AI 응답이 비어 있습니다.');
  }

  let title = context.title;
  let stylePrompt = '';
  let excludePrompt = '';
  let lyrics = '';
  let productionNotes: string[] = [];

  // 1) Try JSON first if user/AI replied in JSON
  const cleanedJson = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (cleanedJson.startsWith('{') && cleanedJson.endsWith('}')) {
    try {
      const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
      if (typeof parsed.stylePrompt === 'string') {
        title = typeof parsed.title === 'string' && parsed.title ? parsed.title : title;
        stylePrompt = parsed.stylePrompt.trim();
        excludePrompt = typeof parsed.excludePrompt === 'string' ? parsed.excludePrompt.trim() : '';
        lyrics = typeof parsed.lyrics === 'string' ? parsed.lyrics.trim() : '';
        productionNotes = Array.isArray(parsed.productionNotes)
          ? parsed.productionNotes.map(String)
          : [];
      }
    } catch {
      // Fall through to delimiter/markdown parser
    }
  }

  // 2) Try ===SECTION=== delimiter format
  if (!stylePrompt && /===\s*STYLE\s*===/i.test(text)) {
    const extractBlock = (tag: string): string => {
      const regex = new RegExp(
        `===\\s*${tag}\\s*===\\s*([\\s\\S]*?)(?====\\s*[A-Z]+\\s*===|$)`,
        'i',
      );
      const match = text.match(regex);
      return match ? match[1].trim() : '';
    };

    const parsedTitle = extractBlock('TITLE');
    if (parsedTitle) title = parsedTitle.replace(/^["'`#*\-\s]+|["'`\s]+$/g, '');
    stylePrompt = extractBlock('STYLE').replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    excludePrompt = extractBlock('EXCLUDE').replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    lyrics = extractBlock('LYRICS').replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    const notesBlock = extractBlock('NOTES');
    if (notesBlock) {
      productionNotes = notesBlock
        .split('\n')
        .map((line) => line.trim().replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim())
        .filter(Boolean);
    }
  }

  // 3) Fallback markdown heading / labeled section parser
  if (!stylePrompt) {
    const styleMatch = text.match(
      /(?:^|\n)(?:#{1,4}\s*|\*{1,2})?(?:Style\s*Prompt|Style|스타일\s*프롬프트)(?:\s*\([^)]*\))?(?:\*{1,2})?[:：]?\s*\n?([\s\S]*?)(?=\n(?:#{1,4}\s*|\*{1,2})?(?:Exclude|Negative|Lyrics|가사|Notes|프로덕션)|$)/i,
    );
    const excludeMatch = text.match(
      /(?:^|\n)(?:#{1,4}\s*|\*{1,2})?(?:Exclude\s*Styles?|Exclude|Negative\s*Prompt|제외\s*스타일)(?:\*{1,2})?[:：]?\s*\n?([\s\S]*?)(?=\n(?:#{1,4}\s*|\*{1,2})?(?:Lyrics|가사|Song\s*Structure|Notes|프로덕션)|$)/i,
    );
    const lyricsMatch = text.match(
      /(?:^|\n)(?:#{1,4}\s*|\*{1,2})?(?:Structured\s*Lyrics|Lyrics|Song\s*Structure|가사|곡\s*구조)(?:\*{1,2})?[:：]?\s*\n?([\s\S]*?)(?=\n(?:#{1,4}\s*|\*{1,2})?(?:Notes|Production\s*Notes|프로덕션\s*팁|팁)|$)/i,
    );

    if (styleMatch) {
      stylePrompt = styleMatch[1].replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    }
    if (excludeMatch) {
      excludePrompt = excludeMatch[1].replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    }
    if (lyricsMatch) {
      lyrics = lyricsMatch[1].replace(/^```[\w]*\n?|\n?```$/g, '').trim();
    }
  }

  // 4) Ultimate safe fallback: keep full pasted text usable immediately
  if (!stylePrompt && !lyrics) {
    const hasLyricBrackets = /\[(Intro|Verse|Chorus|Bridge|Outro)/i.test(text);
    if (hasLyricBrackets) {
      lyrics = text;
      stylePrompt = '구독 웹 AI 답변에서 가사/구조를 가져왔습니다. Style Prompt가 있다면 ===STYLE=== 블록으로 포함해 주세요.';
    } else {
      stylePrompt = text;
    }
  }

  if (productionNotes.length === 0) {
    productionNotes = ['구독 중인 외부 웹 AI의 응답을 SOUNDCRAFT 출력 모니터 규격으로 자동 정리했습니다.'];
  }

  // Extract BPM if present in style prompt
  const bpmMatch = stylePrompt.match(/(\d{2,3})\s*BPM/i);
  const parsedBpm = bpmMatch ? Number(bpmMatch[1]) : context.fallbackMeta.bpm;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceTab: context.sourceTab,
    title,
    platform: context.platform,
    engineUsed: 'web-ai',
    stylePrompt,
    excludePrompt,
    lyrics,
    metaSummary: {
      ...context.fallbackMeta,
      bpm: parsedBpm,
    },
    productionNotes,
    extractedPatch: context.extractedPatch,
    createdAt: new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
