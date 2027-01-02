import {
  AI_CLICHE_BLACKLIST_KR,
  HIT_FORMULA_OPTIONS,
  LYRIC_STYLE_OPTIONS,
  LYRIC_TECHNIQUE_OPTIONS,
  getTagById,
  getTagEnglish,
  getTagLabels,
} from '../data/musicCatalog';
import {
  FinalSunoPromptBundle,
  LyricRequest,
  MenuTab,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from '../types/music';
import {
  generateFinalPromptBundleLocal,
  simplifySectionMetaTags,
} from './localGenerator';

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
  const genreTag = req.genreId ? getTagById(req.genreId) : undefined;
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

  const techniqueLines = (req.lyricTechniques ?? [])
    .map((id) => LYRIC_TECHNIQUE_OPTIONS.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => `${t.label} (${t.en})`);

  const perspectiveMap: Record<LyricRequest['perspective'], string> = {
    'first-to-you': '1인칭 화자 → 상대방(나 → 너)',
    'first-solo': '1인칭 독백 (나 자신에게 건네는 이야기)',
    'we-together': '1인칭 복수 (우리 함께)',
    'third-person': '3인칭 관찰자 시점',
  };

  const toneMap: Record<LyricRequest['speechTone'], string> = {
    casual: '친밀하고 솔직한 반말',
    polite: '정중하고 다정한 존댓말',
    mixed: '분위기에 따라 반말·존댓말 자연스럽게 혼합',
  };

  const sectionBlueprintLines =
    req.sections && req.sections.length > 0
      ? req.sections
          .map((sec, idx) => {
            const lyricRule = sec.includeLyrics
              ? `가사 포함 (정확히 ${sec.lineCount}줄, 약 ${sec.barCount}마디 분량)`
              : `연주 전용 — 가사 없이 메타태그만 배치 (약 ${sec.barCount}마디)`;
            return `  ${idx + 1}. ${sec.name} ${sec.tag} — ${lyricRule} | 역할: ${sec.role}`;
          })
          .join('\n')
      : `  ${structureLabel[req.structure]}`;

  const lengthTextMap: Record<LyricRequest['targetLength'], string> = {
    auto: '아래 곡 세부 구성 마디 수 기준 자동',
    '2m': '약 2분 내외 (임팩트 있고 간결한 호흡)',
    '3m': '약 3분 내외 (대중적인 표준 스트리밍 길이)',
    '4m': '약 4분 내외 (서사와 여운이 풍부한 풀 트랙)',
    '5m': '약 5분 내외 (깊은 빌드업과 확장된 벌스·간주의 롱 버전)',
  };

  const hitFormula = req.hitFormulaId
    ? HIT_FORMULA_OPTIONS.find((f) => f.id === req.hitFormulaId)
    : undefined;

  const clicheGuardBlock = req.avoidCliches
    ? `\n[AI 클리셰 금지 규칙 — 실제 대중가요 퀄리티 확보]\n- 다음처럼 AI 티가 나는 상투적 표현은 절대 사용하지 마세요: ${AI_CLICHE_BLACKLIST_KR.join(', ')}, "rise from the ashes", "shadows fade", "neon lights glow"\n- 대신 실제 사람이 부르기 자연스러운 구어체·구체적 생활 사물·발음이 매끄러운 음절 리듬으로 써 주세요.`
    : '';

  const hitFormulaBlock = hitFormula
    ? `\n[적용할 히트곡 작사 공식: ${hitFormula.label}]\n- 핵심 공식: ${hitFormula.summary}\n- 프로듀싱 가이드: ${hitFormula.blueprintPrompt}`
    : '';

  const refSongBlock =
    req.referenceSong?.enabled && (req.referenceSong.artist.trim() || req.referenceSong.title.trim())
      ? `\n[레퍼런스 참고 곡 — 반영함 ON]\n- 참고 가수 / 노래 제목: ${[req.referenceSong.artist.trim(), req.referenceSong.title.trim()].filter(Boolean).join(' - ')}\n- 지시: 이 노래의 실제 곡 구성 흐름, 음절 호흡, 감정선, 어미와 가사 스타일 특징을 깊이 분석해 반영하세요. 단, 저작권 준수를 위해 원곡의 실제 가사 문장이나 구절은 절대 복제하지 말고 100% 새로운 오리지널 가사로 작성하세요.`
      : '';

  const dnaBlock = req.referenceDna
    ? `\n${req.referenceDna.promptDirective}`
    : '';

  const savedNotesBlock =
    req.selectedNotes && req.selectedNotes.length > 0
      ? `\n[사용자 '내 작사 노트' 취향 레퍼런스 (${req.selectedNotes.length}건) — 문장은 복제하지 말고 선호 어조·리듬·단어 감각만 참고]\n${req.selectedNotes
          .map(
            (n, i) =>
              `(${i + 1}) "${n.title}" [${n.dnaSummary}]\n${n.lyrics.slice(0, 360)}`,
          )
          .join('\n\n')}`
      : '';

  const masterPrompt = `당신은 최정상급 K-POP·글로벌 작사가입니다.
아래 요청과 세부 곡 구성(목표 길이·섹션 순서·인트로 가사 여부·줄 수·마디 수)을 정확히 지켜 실제 차트 음원처럼 자연스럽고 완성도 높은 가사만 작성해 주세요. (Style Prompt는 다음 단계에서 작성하므로 생략해도 됩니다.)

- 가사 주제 (${req.topicMode === 'long' ? '상세 스토리/사연' : '핵심 주제'}):
"""
${req.topic || '밤하늘 아래의 작은 위로'}
"""
- 꼭 녹여낼 키워드/소재: ${req.extraKeywords || '주제에 맞는 감각적인 이미지 자유롭게 활용'}
- 목표 음악 길이: ${lengthTextMap[req.targetLength]}
- 가사 언어: ${langLabel}
- 표현 문체: ${writingStyleLines.length > 0 ? writingStyleLines.join(' + ') : '주제에 가장 자연스러운 문체'}
- 세부 작사 기법: ${techniqueLines.length > 0 ? techniqueLines.join(' + ') : '자연스러운 리듬과 이미지 활용'}
- 화자 시점 / 말투: ${perspectiveMap[req.perspective]} / ${toneMap[req.speechTone]}${refSongBlock}${hitFormulaBlock}${clicheGuardBlock}${dnaBlock}${savedNotesBlock}

[사용자 지정 곡 세부 구성 — 순서, 인트로 가사 여부, 줄 수, 마디 수를 반드시 준수]
${sectionBlueprintLines}

- 핵심 작사 지침:
  1) 위 섹션 순서와 각 섹션의 [가사 포함/연주 전용], [줄 수], [마디 수]를 엄격히 지켜주세요.
  2) '연주 전용'으로 표시된 섹션(예: Intro 또는 Interlude)에는 가사 줄을 넣지 말고 대괄호 메타태그만 작성하세요. 반대로 Intro가 '가사 포함'이면 지정된 줄 수만큼 인트로 가사를 작성하세요.
  3) 마지막 코러스(Final Chorus / Final Hook)는 앞선 1·2번째 코러스 가사와 똑같이 반복하지 말고, 핵심 정서만 이어가며 문장과 표현을 새롭게 발전·변주해 주세요.
  4) 레퍼런스 가사나 노트의 기존 구절을 절대 그대로 베끼지 말고, 100% 새롭고 독창적인 가사로 작성해 주세요.

[출력 형식 규칙 — 반드시 아래 구분자를 사용해 가사만 답변해 주세요]
===TITLE===
곡의 느낌을 담은 짧은 한국어 제목
===LYRICS===
위 곡 구성을 따른 완성 가사
===NOTES===
- 작사 포인트 1~2줄 (한국어)`;

  return {
    sourceTab: 'lyrics',
    title: `가사 초안 — ${(req.topic || '새 트랙').slice(0, 26)}`,
    platform,
    masterPrompt,
    fallbackMeta: {
      bpm: genreTag?.defaultBpm ?? 90,
      key: genreTag?.defaultKey ?? 'C Major',
      genreLabels: genreTag ? [genreTag.label] : ['테마 미지정 (2단계에서 선택)'],
      moodLabels: req.moodNote ? [req.moodNote] : ['가사 중심'],
      vocalLabel: '보컬',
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

  const masterPrompt = `당신은 최정상급 AI 음악(Suno/Udio) 사운드 디자이너입니다.
아래 스튜디오 테마 조합이 서로 충돌하지 않고 하나의 완성된 상업 음원처럼 어우러지도록 영문 Style Prompt와 Exclude Styles 프롬프트만 작성해 주세요. (가사는 작성하지 마세요.)

- ${platformRuleText(platform)}
- 장르: ${genresKr}${genresEn ? ` (${genresEn})` : ''}
- 악기 & 사운드 소스: ${instKr}${instEn ? ` (${instEn})` : ''}
- 분위기 & 감정: ${moodsKr}
- 보컬 설정: ${vocalsKr}
- 믹싱 & 프로덕션 질감: ${texturesKr}
- 템포 / 조성 / 에너지: ${patch.bpm} BPM / ${patch.musicalKey} / Energy: ${patch.energy}
- 추가 프로듀서 요청: ${customNote.trim() || '없음'}

[출력 형식 규칙 — 반드시 아래 구분자를 사용해 프롬프트만 답변해 주세요]
===TITLE===
테마를 대표하는 짧은 한국어 제목
===STYLE===
타겟 플랫폼에 최적화된 고품질 영문 Style Prompt (아티스트 실명 제외)
===EXCLUDE===
피해야 할 사운드 요소 영문 콤마 태그
===NOTES===
- 이 사운드 조합의 핵심 포인트 1~2줄 (한국어)`;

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
  includeMetaTags: boolean,
  customDirective = '',
): WebAiDraftContext {
  const genresKr = getTagLabels(patch.genres).join(', ') || '가사에 어울리는 장르';
  const instKr = getTagLabels(patch.instruments).join(', ') || '가사 정서에 맞는 악기';
  const moodsKr = getTagLabels(patch.moods).join(', ') || '가사 분위기 반영';
  const vocalsKr = getTagLabels(patch.vocals).join(', ') || '가사에 최적화된 보컬';
  const texturesKr = getTagLabels(patch.textures).join(', ') || '선명한 스튜디오 마스터';

  const masterPrompt = `당신은 최정상급 AI 음악(Suno/Udio) 프로듀서이자 보컬 디렉터입니다.
아래 선택된 사운드 테마와 사용자가 준비한 가사를 결합해 완성된 ${platform.toUpperCase()} 프롬프트를 만들어 주세요.

- ${platformRuleText(platform)}
- 선택된 장르: ${genresKr}
- 선택된 악기: ${instKr}
- 선택된 분위기: ${moodsKr}
- 선택된 보컬: ${vocalsKr}
- 믹싱 & 질감: ${texturesKr}
- 템포 / 조성 / 에너지: ${patch.bpm} BPM / ${patch.musicalKey} / Energy: ${patch.energy}
- 추가 연출 지시: ${customDirective.trim() || '없음'}
- 가사 메타태그 추가 여부: ${
    includeMetaTags
      ? '메타태그 포함 (ON) — 사용자의 가사 원문 단어는 유지하면서 각 구간에 효과적인 [Intro], [Verse], [Pre-Chorus], [Chorus], [Instrumental Interlude], [Bridge], [Outro] 및 보컬·악기 연출 대괄호 태그를 세심하게 배치해 주세요.'
      : '메타태그 제외 (OFF) — 출력의 ===LYRICS=== 항목에는 [Intro], [Verse], [Chorus], [Outro] 같은 대괄호 메타태그를 절대 넣지 말고, 기존에 대괄호 태그가 있더라도 모두 제거하여 오직 순수 가사 텍스트만 빈 줄 문단 구분으로 출력해 주세요.'
  }

[사용자 입력 가사]
"""
${rawLyrics.trim()}
"""
${OUTPUT_FORMAT_GUIDE}`;

  return {
    sourceTab: 'lyric-studio',
    title: `Suno AI 최종 프롬프트 — ${getTagLabels(patch.genres).join(' · ') || '커스텀 테마'}`,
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
  if (!stylePrompt && /===\s*(?:STYLE|LYRICS|TITLE)\s*===/i.test(text)) {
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

  // Enforce clean stage separation
  if (context.sourceTab === 'lyrics') {
    stylePrompt = '';
    excludePrompt = '';
  } else if (context.sourceTab === 'builder') {
    lyrics = '';
  }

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

// ---------- STEP 3: FINAL REVIEWED & STRUCTURED PROMPT BUNDLE BRIDGE ----------

export function buildMasterPromptForFinalBundle(
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  songTitleHint = '',
  themeStyleHint = '',
): string {
  const genresKr = getTagLabels(patch.genres).join(', ') || '가사에 가장 잘 어울리는 장르 추천';
  const instKr = getTagLabels(patch.instruments).join(', ') || '장르에 어울리는 핵심 악기';
  const moodsKr = getTagLabels(patch.moods).join(', ') || '가사 정서에 맞는 분위기';
  const vocalsKr = patch.instrumental && !rawLyrics.trim()
    ? '보컬 없음 (Instrumental)'
    : getTagLabels(patch.vocals).join(', ') || '가사 호흡에 어울리는 보컬';
  const texturesKr = getTagLabels(patch.textures).join(', ') || '선명한 스튜디오 마스터';

  return `당신은 최정상급 Suno/Udio AI 음악 프로듀서입니다.
1단계에서 작성된 [가사]와 2단계 [테마 빌더] 설정 및 기존 테마 프롬프트가 서로 잘 어울리는지 꼼꼼히 검토한 뒤, 장르·곡 구성·보컬 스타일·악기·분위기·템포/믹싱을 항목별로 깔끔하게 구분한 최종 프롬프트를 만들어 주세요.

- ${platformRuleText(platform)}
- 현재 노래 제목 초안: ${songTitleHint || '(가사에 어울리는 매력적인 한국어 제목 생성)'}
- 2단계 선택 테마:
  * 장르: ${genresKr}
  * 악기: ${instKr}
  * 분위기: ${moodsKr}
  * 보컬: ${vocalsKr}
  * 믹싱/질감: ${texturesKr}
  * BPM / 조성 / 에너지: ${patch.bpm} BPM / ${patch.musicalKey} / ${patch.energy}
- 2단계 테마 프롬프트 초안: ${themeStyleHint || '없음'}

[1단계 생성 가사]
"""
${rawLyrics.trim() || '(가사 없음 — 연주곡 구성)'}
"""

[출력 형식 규칙 — 반드시 아래 구분자를 그대로 사용해 답변해 주세요]
===SONG_TITLE===
가사와 테마에 가장 잘 어울리는 완성된 한국어 노래 제목 (1줄)
===REVIEW_SCORE===
가사·테마 궁합 판정 요약 (예: 가사·테마 궁합 최상 / 템포·보컬 미세 보정 완료)
===REVIEW===
- 가사와 선택한 장르/분위기/보컬의 궁합 검토 결과 1 (한국어)
- 더 자연스러운 결과물을 위해 보강·조율한 프로덕션 포인트 2 (한국어)
===GENRE===
영문 장르 설명 (예: jazz hip-hop, lo-fi boom bap)
===STRUCTURE===
실제 가사에 맞춘 곡 구성 흐름 (예: [Intro] -> [Verse 1] -> [Pre-Chorus] -> [Chorus] -> [Verse 2] -> [Bridge] -> [Final Chorus] -> [Interlude] -> [Outro])
===VOCAL===
영문 보컬 스타일 및 가창 디렉션
===INSTRUMENTS===
영문 핵심 악기 및 사운드 소스
===MOOD===
영문 분위기 및 정서 뉘앙스
===TEMPO_MIX===
영문 BPM, 조성(Key), 믹싱/질감 지시
===COMPACT_STYLE===
Suno/Udio Style 입력칸에 그대로 붙여넣을 수 있는 통합 영문 Style Prompt (아티스트 실명 제외)
===EXCLUDE===
피해야 할 사운드 영문 부정 태그 (콤마 구분)
===LYRICS===
사용자의 가사 원문 단어는 그대로 유지하되, 메타태그는 반드시 [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Final Chorus], [Interlude], [Outro] 처럼 부가 설명 없는 심플한 구성 태그만 남긴 최종 가사`;
}

export function parseFinalBundleResponse(
  rawText: string,
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  engineUsed: FinalSunoPromptBundle['engineUsed'],
  modelLabel: string | undefined,
  songTitleHint = '',
  themeStyleHint = '',
  themeExcludeHint = '',
): FinalSunoPromptBundle {
  const fallback = generateFinalPromptBundleLocal(
    patch,
    rawLyrics,
    platform,
    songTitleHint,
    themeStyleHint,
    themeExcludeHint,
  );
  const text = rawText.trim();
  if (!text) return fallback;

  const extract = (tag: string): string => {
    const regex = new RegExp(
      `===\\s*${tag}\\s*===\\s*([\\s\\S]*?)(?====\\s*[A-Z_]+\\s*===|$)`,
      'i',
    );
    const match = text.match(regex);
    return match ? match[1].replace(/^```[\w]*\n?|\n?```$/g, '').trim() : '';
  };

  const songTitle = extract('SONG_TITLE').replace(/^["'`#*\-\s]+|["'`\s]+$/g, '') || fallback.songTitle;
  const compatibilityScore = extract('REVIEW_SCORE') || 'AI 가사·테마 검토 완료';
  const reviewRaw = extract('REVIEW');
  const compatibilityReview = reviewRaw
    ? reviewRaw
        .split('\n')
        .map((l) => l.trim().replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '').trim())
        .filter(Boolean)
    : fallback.compatibilityReview;

  const genre = extract('GENRE') || fallback.sectionsBreakdown.genre;
  const structure = extract('STRUCTURE') || fallback.sectionsBreakdown.structure;
  const vocalStyle = extract('VOCAL') || fallback.sectionsBreakdown.vocalStyle;
  const instruments = extract('INSTRUMENTS') || fallback.sectionsBreakdown.instruments;
  const mood = extract('MOOD') || fallback.sectionsBreakdown.mood;
  const tempoAndMix = extract('TEMPO_MIX') || fallback.sectionsBreakdown.tempoAndMix;

  const structuredPrompt = [
    `[Genre] ${genre}`,
    `[Song Structure] ${structure}`,
    `[Vocal Style] ${vocalStyle}`,
    `[Instruments] ${instruments}`,
    `[Mood & Atmosphere] ${mood}`,
    `[Tempo / Key / Mix] ${tempoAndMix}`,
  ].join('\n');

  const compactStylePrompt = extract('COMPACT_STYLE') || fallback.compactStylePrompt;
  const excludePrompt = extract('EXCLUDE') || fallback.excludePrompt;
  const parsedLyrics = extract('LYRICS');
  const lyrics = parsedLyrics
    ? simplifySectionMetaTags(parsedLyrics)
    : fallback.lyrics;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    songTitle,
    lyrics,
    platform,
    engineUsed,
    modelLabel,
    compatibilityScore,
    compatibilityReview,
    sectionsBreakdown: {
      genre,
      structure,
      vocalStyle,
      instruments,
      mood,
      tempoAndMix,
    },
    structuredPrompt,
    compactStylePrompt,
    excludePrompt,
    createdAt: new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}
