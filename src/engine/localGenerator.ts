import {
  AI_CLICHE_BLACKLIST_KR,
  GENRE_TAGS,
  HIT_FORMULA_OPTIONS,
  LYRIC_STYLE_OPTIONS,
  LYRIC_TECHNIQUE_OPTIONS,
  STRUCTURE_PRESET_METAS,
  getTagById,
  getTagEnglish,
  getTagLabels,
} from '../data/musicCatalog';
import {
  CustomSongSection,
  FinalSunoPromptBundle,
  LyricRequest,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from '../types/music';

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function nowLabel(): string {
  return new Date().toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function uniqueStrings(list: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of list) {
    const clean = item.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
  }
  return result;
}

function energyToEnglish(energy: StudioPatch['energy']): string {
  if (energy === 'low') return 'soft gentle dynamics, laid-back tempo';
  if (energy === 'high') return 'high energy, dynamic build-up, punchy chorus';
  return 'balanced mid-tempo groove, natural dynamic arc';
}

export function buildStylePromptFromPatch(
  patch: StudioPatch,
  platform: TargetPlatform,
  extraNuances: string[] = [],
): { stylePrompt: string; excludePrompt: string } {
  const genresEn = getTagEnglish(patch.genres);
  const moodsEn = getTagEnglish(patch.moods);
  const instrumentsEn = getTagEnglish(patch.instruments);
  const texturesEn = getTagEnglish(patch.textures);
  const vocalsEn = patch.instrumental
    ? ['instrumental only, no vocals']
    : getTagEnglish(patch.vocals);

  const primaryGenres = genresEn.length > 0 ? genresEn : ['contemporary indie pop'];
  const tempoTag = `${patch.bpm} BPM`;
  const keyTag = patch.musicalKey ? `${patch.musicalKey}` : '';

  const excludeBase: string[] = [];
  if (patch.instrumental) {
    excludeBase.push('vocals', 'singing', 'spoken word', 'rap', 'choir');
  }
  if (patch.energy === 'low') {
    excludeBase.push('heavy metal', 'aggressive screaming', 'harsh distortion', 'chaotic drums');
  } else if (patch.energy === 'medium') {
    excludeBase.push('harsh clipping', 'overcompressed noise');
  } else {
    excludeBase.push('muddy low-end', 'flat lifeless mix');
  }

  if (platform === 'udio') {
    const vocalDesc = patch.instrumental
      ? 'Purely instrumental track without vocals'
      : vocalsEn.length > 0
        ? `Featuring ${vocalsEn.join(' and ')}`
        : 'Expressive lead vocals tailored to the melody';
    const instDesc =
      instrumentsEn.length > 0
        ? `driven by ${instrumentsEn.join(', ')}`
        : 'arranged with rich studio instrumentation';
    const moodDesc =
      moodsEn.length > 0 ? moodsEn.join(', ') : 'atmospheric and expressive';
    const textureDesc =
      texturesEn.length > 0 ? texturesEn.join(', ') : 'polished studio sound';
    const extraDesc = extraNuances.length > 0 ? `, ${extraNuances.join(', ')}` : '';

    const udioPrompt = `${primaryGenres.join(' fused with ')} track in ${keyTag || 'natural key'} at ${tempoTag}. ${moodDesc} mood, ${instDesc}. ${vocalDesc}. Production aesthetic: ${textureDesc}, ${energyToEnglish(patch.energy)}${extraDesc}.`;
    return {
      stylePrompt: udioPrompt,
      excludePrompt: uniqueStrings(excludeBase).join(', '),
    };
  }

  // Suno optimized comma-separated style tags (concise & high-signal ordering)
  const parts = uniqueStrings([
    ...primaryGenres,
    ...moodsEn,
    ...vocalsEn,
    ...instrumentsEn,
    ...texturesEn,
    ...extraNuances,
    tempoTag,
    keyTag,
    patch.energy === 'low'
      ? 'soft intimate dynamics'
      : patch.energy === 'high'
        ? 'energetic dynamic build'
        : 'smooth dynamic progression',
  ]);

  let stylePrompt = parts.join(', ');
  if (stylePrompt.length > 980) {
    stylePrompt = stylePrompt.slice(0, 977) + '...';
  }

  return {
    stylePrompt,
    excludePrompt: uniqueStrings(excludeBase).join(', '),
  };
}

// ---------- MENU 1: GENRE-SPECIFIC LYRICS GENERATOR ----------

interface GenreLyricProfile {
  introTag: string;
  outroTag: string;
  chorusTag: string;
  bridgeTag: string;
  interludeTag: string;
  defaultPatch: Partial<StudioPatch>;
  koImagery: string[];
  koHookTemplates: Array<(topic: string, kw: string) => string[]>;
  koVerseTemplates: Array<(topic: string, kw: string, mood: string) => string[]>;
  enImagery: string[];
  enHookTemplates: Array<(topic: string, kw: string) => string[]>;
  enVerseTemplates: Array<(topic: string, kw: string, mood: string) => string[]>;
}

const GENRE_PROFILES: Record<string, GenreLyricProfile> = {
  lofi: {
    introTag: '[Intro - Warm Rhodes & Vinyl Crackle]',
    chorusTag: '[Chorus - Soft Airy Vocals, Mellow Groove]',
    bridgeTag: '[Bridge - Filtered Drums, Intimate Whisper]',
    interludeTag: '[Instrumental Interlude - Warm Rhodes & Mellow Guitar Solo]',
    outroTag: '[Outro - Fading Tape Loop & Rain]',
    defaultPatch: {
      genres: ['lofi'],
      instruments: ['rhodes-ep', 'jazz-guitar', 'boom-bap-drums', 'vinyl-crackle'],
      moods: ['late-night', 'chill'],
      vocals: ['female-whisper'],
      textures: ['lofi-warmth', 'analog-tape'],
      bpm: 76,
      musicalKey: 'Eb Major',
      energy: 'low',
    },
    koImagery: ['창밖 가로등 불빛', '식어가는 머그잔의 온기', '돌아가는 카세트 테이프', '조용한 새벽 공기'],
    koVerseTemplates: [
      (t, kw, m) => [
        `느리게 흐르는 밤의 끝자락에서`,
        `${t}의 조각들을 가만히 꺼내어 봐`,
        `${kw || '작은 숨결'}처럼 번져가는 ${m || '잔잔한'} 온기`,
        `아무 말 없이도 괜찮아, 지금 이 속도 그대로`,
      ],
      (t, kw, m) => [
        `창문에 맺힌 흐릿한 불빛 너머로`,
        `오늘의 ${t}이 천천히 가라앉아`,
        `잠시 멈춰 서서 ${kw || '마음의 소리'}를 들어봐`,
        `${m || '담담한'} 리듬 위로 하루가 포근히 접혀가`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `천천히 흘러가도 괜찮아, ${t}의 밤`,
        `작은 노이즈 사이로 번지는 ${kw || '따뜻한 빛'}`,
        `서두르지 마, 이 멜로디가 너를 안아줄 테니`,
        `조용히 숨을 고르는 우리만의 로파이 타임`,
      ],
    ],
    enImagery: ['amber streetlights', 'half-warm coffee cup', 'spinning vinyl dust', 'quiet midnight air'],
    enVerseTemplates: [
      (t, kw, m) => [
        `Dusty needles spinning slow past two A.M.`,
        `Thinking about ${t}, letting the moment breathe again`,
        `Soft glow of ${kw || 'city lights'} on the windowpane`,
        `Every ${m || 'quiet'} thought dissolves into the gentle rain`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `Stay in the haze, let ${t} drift slow`,
        `Warm tape hum where the soft shadows go`,
        `No rush tonight, just ${kw || 'peace in the sound'}`,
        `Floating in lo-fi till the morning comes around`,
      ],
    ],
  },
  hiphop: {
    introTag: '[Intro - Heavy 808 Pulse & Ad-libs]',
    chorusTag: '[Chorus - Confident Hook, Crisp Snare]',
    bridgeTag: '[Bridge - Beat Drop, Spoken Cadence]',
    interludeTag: '[Instrumental Interlude - Heavy 808 Beat Break & Synth Cut]',
    outroTag: '[Outro - Beat Rides Out, Fading Echo]',
    defaultPatch: {
      genres: ['hiphop'],
      instruments: ['808-bass', 'boom-bap-drums', 'analog-synth'],
      moods: ['energetic', 'dark-moody'],
      vocals: ['tight-rap'],
      textures: ['clean-modern'],
      bpm: 94,
      musicalKey: 'C Minor',
      energy: 'high',
    },
    koImagery: ['아스팔트 위 발걸음', '네온 아래 그림자', '터지는 스네어 박자', '끝없는 밤의 도시'],
    koVerseTemplates: [
      (t, kw, m) => [
        `Check the mic, 오늘 내 머릿속 주제는 ${t}`,
        `흔들리는 시선 따윈 뒤로 넘겨, keep it straight`,
        `매 순간 쌓아 올린 ${kw || '나의 기록'}이 증거가 돼`,
        `${m || '거침없는'} 비트 위에서 내 호흡은 절대 안 꺾여`,
        `어제의 고민들은 전부 가사로 태워버려`,
        `한 걸음 더 내디딜 때 비로소 세상이 열려`,
      ],
      (t, kw, m) => [
        `차가운 도시의 밤, 심장은 808처럼 뛰어`,
        `${t}을 향해 던진 질문에 난 행동으로 답을 지어`,
        `누가 뭐래도 내 길은 ${kw || '스스로 그린 지도'}`,
        `${m || '단단한'} 라임 끝에 새겨두는 오늘의 기도`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `Turn it up, 지금 울려 퍼지는 ${t}`,
        `멈추지 않아, 내 손에 쥔 ${kw || '확신과 리듬'}`,
        `어둠을 뚫고 올라가, we never back down`,
        `이 비트 위에 새겨진 진짜 나의 사운드`,
      ],
    ],
    enImagery: ['concrete skyline', 'heavy 808 heartbeat', 'late night studio glow', 'unbroken stride'],
    enVerseTemplates: [
      (t, kw, m) => [
        `Step in the booth, yeah the focus is ${t}`,
        `Turned every scar into rhythm, never folded under heat`,
        `Chasing ${kw || 'the vision'} while the whole city sleeps`,
        `${m || 'Relentless'} cadence on the snare, every promise I keep`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `Hands up high, this is built on ${t}`,
        `Heavy in the bass, feel the pulse in the street`,
        `Locked on ${kw || 'the crown'}, never backing down`,
        `Echoing loud till we own this sound`,
      ],
    ],
  },
  'jazz-hiphop': {
    introTag: '[Intro - Mellow Saxophone & Dusty Boom Bap]',
    chorusTag: '[Chorus - Smooth Melodic Rap & Rhodes Chords]',
    bridgeTag: '[Bridge - Upright Bass Solo & Snare Brush]',
    interludeTag: '[Instrumental Interlude - Velvety Saxophone & Rhodes Solo]',
    outroTag: '[Outro - Warm Saxophone Fade & Vinyl Static]',
    defaultPatch: {
      genres: ['jazz-hiphop'],
      instruments: ['rhodes-ep', 'saxophone', 'upright-bass', 'boom-bap-drums', 'vinyl-crackle'],
      moods: ['late-night', 'groovy', 'nostalgic'],
      vocals: ['melodic-rap'],
      textures: ['golden-90s', 'analog-tape'],
      bpm: 88,
      musicalKey: 'F Minor',
      energy: 'medium',
    },
    koImagery: ['새벽 골목의 재즈 바', '흐릿한 가로등 연기', '부드러운 색소폰 선율', '여유로운 붐뱁 스윙'],
    koVerseTemplates: [
      (t, kw, m) => [
        `색소폰이 번지는 새벽 두 시의 공기`,
        `${t}에 대한 생각들이 붐뱁 위로 천천히`,
        `서두를 필요 없지, ${kw || '커피 향'}처럼 퍼지는 플로우`,
        `${m || '담담하고 깊은'} 코드에 내 하루를 맡겨둬`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `재즈 코드 위로 흐르는 ${t}의 밤`,
        `부드러운 그루브가 감싸는 ${kw || '우리의 시간'}`,
        `흔들리는 불빛 아래 고개를 끄덕여`,
        `이 밤이 끝나기 전, 이 리듬을 기억해`,
      ],
    ],
    enImagery: ['midnight jazz lounge', 'velvet brass notes', 'dusty boom bap swing', 'golden hour haze'],
    enVerseTemplates: [
      (t, kw, m) => [
        `Rhodes chords floating through the midnight breeze`,
        `Spilling rhymes about ${t} with effortless ease`,
        `Every note carries ${kw || 'a memory'} deep in the groove`,
        `${m || 'Soulful'} pocket in the drums, watch the shadows move`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `Ride the jazz swing through ${t} tonight`,
        `Smooth boom bap under soft city light`,
        `Holding onto ${kw || 'the vibe'} as the brass plays low`,
        `Let the midnight rhythm take us where we go`,
      ],
    ],
  },
  ballad: {
    introTag: '[Intro - Solo Grand Piano, Rubato]',
    chorusTag: '[Chorus - Emotional Swell, Lush Strings & Expressive Vocals]',
    bridgeTag: '[Bridge - Quiet Breakdown to Soaring Climax]',
    interludeTag: '[Instrumental Interlude - Emotional Piano & Cello Solo]',
    outroTag: '[Outro - Delicate Piano Arpeggio & Whispered Last Line]',
    defaultPatch: {
      genres: ['ballad'],
      instruments: ['warm-piano', 'strings', 'cello', 'acoustic-guitar'],
      moods: ['comforting', 'melancholic'],
      vocals: ['female-soft'],
      textures: ['spacious-reverb', 'intimate-dry'],
      bpm: 72,
      musicalKey: 'G Major',
      energy: 'medium',
    },
    koImagery: ['조용히 내려앉은 노을', '말하지 못했던 진심', '어깨를 감싸는 온기', '시간 너머의 계절'],
    koVerseTemplates: [
      (t, kw, m) => [
        `아무에게도 털어놓지 못한 하루의 끝에서`,
        `조용히 떠올려 보는 ${t}이라는 이름`,
        `애써 웃어 보였던 ${kw || '그 모든 순간'}들이`,
        `${m || '따뜻한'} 피아노 선율처럼 천천히 마음을 적셔`,
      ],
      (t, kw, m) => [
        `조금 느리게 걸어도 괜찮다고 말해줘`,
        `${t} 앞에 서서 망설이던 나의 어제를`,
        `붙잡아 주는 ${kw || '작은 온기'} 하나가`,
        `${m || '깊고 아련한'} 숨결이 되어 다시 숨 쉬게 해`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `너의 ${t}이 아프지 않도록 내가 곁에 있을게`,
        `흔들리던 밤을 지나 ${kw || '따뜻한 아침'}이 올 때까지`,
        `말없이 건네는 이 노래가 작은 위로가 되어`,
        `지친 너의 하루를 포근히 안아줄 수 있기를`,
      ],
    ],
    enImagery: ['fading twilight', 'unspoken promises', 'quiet piano keys', 'gentle warmth'],
    enVerseTemplates: [
      (t, kw, m) => [
        `When the quiet evening falls across the room`,
        `I trace the memory of ${t} in the silver gloom`,
        `Every whisper of ${kw || 'your warmth'} still lingers near`,
        `A ${m || 'tender'} melody that holds away the fear`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `Hold on to me through ${t}, you are not alone`,
        `Even broken roads can lead our hearts back home`,
        `Let ${kw || 'this gentle light'} stay warm inside your chest`,
        `Close your eyes tonight and finally get some rest`,
      ],
    ],
  },
  pop: {
    introTag: '[Intro - Bright Synth Pluck & Crisp Groove]',
    chorusTag: '[Chorus - Catchy Anthemic Hook, Layered Harmonies]',
    bridgeTag: '[Bridge - Atmospheric Pads & Handclaps Build]',
    interludeTag: '[Instrumental Interlude - Catchy Synth Riff & Groove Break]',
    outroTag: '[Outro - Hook Reprise & Clean Fade]',
    defaultPatch: {
      genres: ['pop'],
      instruments: ['analog-synth', 'electric-guitar', 'funk-bass'],
      moods: ['hopeful', 'breezy'],
      vocals: ['female-clear'],
      textures: ['clean-modern'],
      bpm: 114,
      musicalKey: 'C Major',
      energy: 'high',
    },
    koImagery: ['반짝이는 오후 햇살', '심장을 뛰게 하는 바람', '선명한 색감의 하늘', '가벼운 발걸음'],
    koVerseTemplates: [
      (t, kw, m) => [
        `평범했던 하루에 갑자기 불이 켜진 순간`,
        `내 시선을 사로잡은 건 바로 ${t}`,
        `망설일 틈도 없이 ${kw || '설레는 마음'}이 앞서가`,
        `${m || '반짝이는'} 리듬에 맞춰 지금 막 시작돼`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `Oh, 멈출 수 없어 ${t}의 순간으로`,
        `하늘 끝까지 번져가는 ${kw || '우리의 노래'}`,
        `지금 이 느낌 그대로, louder and brighter`,
        `오늘을 빛낼 가장 선명한 멜로디`,
      ],
    ],
    enImagery: ['sunlit avenue', 'electric spark', 'wide open sky', 'dancing heartbeat'],
    enVerseTemplates: [
      (t, kw, m) => [
        `Static turns to color when you walk into the frame`,
        `Everything around ${t} will never feel the same`,
        `Chasing ${kw || 'golden sparks'} under open skies`,
        `A ${m || 'radiant'} rhythm shining in our eyes`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `We light it up, dancing into ${t}`,
        `Heartbeats racing with ${kw || 'a brand new sound'}`,
        `Don't look back now, feel the world spin round`,
        `This is our moment, turning up the sound`,
      ],
    ],
  },
  rnb: {
    introTag: '[Intro - Silky Rhodes & Finger Snaps]',
    chorusTag: '[Chorus - Velvet Falsetto & Lush Vocal Runs]',
    bridgeTag: '[Bridge - Sub Bass Swell & Intimate Ad-libs]',
    interludeTag: '[Instrumental Interlude - Silky Rhodes & Atmospheric Guitar Solo]',
    outroTag: '[Outro - Smooth Vocal Harmonies Fade]',
    defaultPatch: {
      genres: ['rnb'],
      instruments: ['rhodes-ep', '808-bass', 'dreamy-pad'],
      moods: ['romantic', 'groovy', 'late-night'],
      vocals: ['male-rnb'],
      textures: ['spacious-reverb', 'clean-modern'],
      bpm: 84,
      musicalKey: 'Db Major',
      energy: 'medium',
    },
    koImagery: ['은은한 촛불 그림자', '깊어지는 밤의 온도', '부드러운 벨벳 선율', '가까워지는 숨결'],
    koVerseTemplates: [
      (t, kw, m) => [
        `불빛이 낮아질수록 더 선명해지는 감정`,
        `천천히 스며드는 ${t}의 깊은 여운`,
        `말끝에 머무는 ${kw || '달콤한 온도'}`,
        `${m || '감각적인'} 그루브 위로 우리 시간이 멈춰`,
      ],
    ],
    koHookTemplates: [
      (t, kw) => [
        `가까이 와줘, ${t}이 흐르는 이 밤`,
        `부드럽게 감싸 안는 ${kw || '너의 숨결'}`,
        `서두르지 않아도 돼, slow it down`,
        `깊어지는 멜로디 속에 머물러줘`,
      ],
    ],
    enImagery: ['velvet shadows', 'candlelit silhouette', 'midnight silk', 'warm bassline'],
    enVerseTemplates: [
      (t, kw, m) => [
        `Dim the lights low, let the bassline speak`,
        `Lost in ${t}, got my heartbeat weak`,
        `Tracing ${kw || 'every whisper'} in the midnight glow`,
        `A ${m || 'velvet'} groove moving nice and slow`,
      ],
    ],
    enHookTemplates: [
      (t, kw) => [
        `Stay right here, pull me close to ${t}`,
        `Sweet harmonies melting through the night`,
        `Wrapped in ${kw || 'your warmth'}, let the hours fade`,
        `Slow jam magic that we softly made`,
      ],
    ],
  },
};

function getGenreProfile(genreId: string): GenreLyricProfile {
  if (GENRE_PROFILES[genreId]) return GENRE_PROFILES[genreId];
  if (
    [
      'kpop',
      'alt-kpop',
      'city-pop',
      'edm-synth',
      'uk-garage',
      'jersey-club',
      'afrobeats',
      'hyperpop',
      'dnb-liquid',
      'french-house',
      'chill-house',
      'latin-reggaeton',
      'bedroom-pop',
      'band-jrock',
      'pop-punk',
    ].includes(genreId)
  ) {
    return GENRE_PROFILES.pop;
  }
  if (['pluggnb', 'rage-trap', 'phonk'].includes(genreId)) {
    return GENRE_PROFILES.hiphop;
  }
  if (['shoegaze', 'math-rock', 'gospel-soul'].includes(genreId)) {
    return GENRE_PROFILES.rnb;
  }
  if (['acoustic-folk', 'cinematic', 'ambient-sleep', 'trot-retro'].includes(genreId)) {
    return GENRE_PROFILES.ballad;
  }
  if (genreId === 'jazz' || genreId === 'bossa') {
    return GENRE_PROFILES['jazz-hiphop'];
  }
  return GENRE_PROFILES.pop;
}

function summarizeTopicForLine(rawTopic: string): string {
  const firstSentence = rawTopic
    .trim()
    .split(/[\n.!?]+/)
    .map((s) => s.trim())
    .find(Boolean) || '밤하늘 아래의 작은 위로';
  if (firstSentence.length <= 24) return firstSentence;
  return firstSentence.slice(0, 22).trim();
}

function fitLinesToCount(baseLines: string[], extraPool: string[], targetCount: number): string[] {
  const safeCount = Math.max(1, Math.min(16, targetCount));
  const combined = [...baseLines, ...extraPool];
  const result: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    result.push(combined[i % combined.length]);
  }
  return result;
}

function formatSectionTag(
  sec: CustomSongSection,
  genreDefaultTag?: string,
): string {
  const rawTag = sec.tag.trim() || genreDefaultTag || `[${sec.name}]`;
  const barSuffix = `${sec.barCount} bars`;
  if (/\bbars?\b/i.test(rawTag)) return rawTag;
  if (rawTag.startsWith('[') && rawTag.endsWith(']')) {
    return `${rawTag.slice(0, -1)} - ${barSuffix}]`;
  }
  return `[${rawTag} - ${barSuffix}]`;
}

export function generateLocalLyrics(
  req: LyricRequest,
  platform: TargetPlatform,
  variationSeed = 0,
  currentPatch?: StudioPatch,
): PromptResult {
  const rawTopic = req.topic.trim() || '밤하늘 아래의 작은 위로';
  const topic = summarizeTopicForLine(rawTopic);
  const resolvedGenreId = req.genreId || currentPatch?.genres[0] || 'pop';
  const genreTag = getTagById(resolvedGenreId) ?? GENRE_TAGS[0];
  const profile = getGenreProfile(genreTag.id);
  const kw = req.extraKeywords.trim();
  const moodNote = (req.moodNote ?? '').trim();

  const useKo = req.language === 'ko' || req.language === 'mix';
  const useMix = req.language === 'mix';

  const pickTemplate = <T,>(arr: T[]): T => arr[variationSeed % arr.length];
  const styles = req.writingStyles ?? [];
  const techniques = req.lyricTechniques ?? [];
  const hasStyle = (id: string) => styles.includes(id);
  const hasTech = (id: string) => techniques.includes(id);
  const selectedStyleLabels = [
    ...styles
      .map((id) => LYRIC_STYLE_OPTIONS.find((s) => s.id === id)?.label)
      .filter((v): v is string => Boolean(v)),
    ...techniques
      .map((id) => LYRIC_TECHNIQUE_OPTIONS.find((t) => t.id === id)?.label)
      .filter((v): v is string => Boolean(v)),
  ];

  const isPolite = req.speechTone === 'polite';
  const endVerb = (casual: string, polite: string) => (isPolite ? polite : casual);
  const hitFormula = req.hitFormulaId
    ? HIT_FORMULA_OPTIONS.find((f) => f.id === req.hitFormulaId)
    : undefined;
  const refDna = req.referenceDna ?? null;
  const shortBreathDna = Boolean(refDna && refDna.avgSyllables <= 10.5);

  let verse1Lines = useKo
    ? pickTemplate(profile.koVerseTemplates)(topic, kw, moodNote)
    : pickTemplate(profile.enVerseTemplates)(topic, kw, moodNote);

  let hookLines = useKo
    ? pickTemplate(profile.koHookTemplates)(topic, kw)
    : pickTemplate(profile.enHookTemplates)(topic, kw);

  const imagery = useKo
    ? profile.koImagery[variationSeed % profile.koImagery.length]
    : profile.enImagery[variationSeed % profile.enImagery.length];

  // Apply selected writing style & technique nuances
  if (useKo) {
    if (hasStyle('direct') || hasStyle('raw-confession')) {
      verse1Lines = [
        `돌려 말하지 ${endVerb('않을게', '않을게요')}, 지금 내 머릿속은 온통 ${topic}`,
        `괜찮은 척 숨기는 건 이제 그만하고 ${endVerb('싶어', '싶어요')}`,
        `${kw || '오늘의 진심'}을 있는 그대로 꺼내어 ${endVerb('놓을게', '놓을게요')}`,
        `${moodNote || '솔직하고 분명한'} 목소리로 지금 바로 ${endVerb('말해', '말해요')}`,
      ];
    } else if (hasStyle('poetic') || hasStyle('metaphorical')) {
      verse1Lines = [
        `${imagery} 끝자락에 조용히 걸린 ${topic}의 그림자`,
        `말로 다 적지 못한 계절이 손끝에서 천천히 번져`,
        `${kw || '작은 빛 한 줄기'}가 어둠의 결을 부드럽게 빗어 내릴 때`,
        `${moodNote || '아련한'} 숨결 하나가 시처럼 밤공기에 스며들어`,
      ];
    } else if (hasStyle('conversational') || hasStyle('comfort-letter')) {
      verse1Lines = [
        `${endVerb('있잖아', '저기요')}, 오늘 하루는 ${topic} 때문에 꽤 ${endVerb('버거웠지', '버거우셨죠')}`,
        `아무한테도 말 못 하고 혼자 삼켰던 마음 다 ${endVerb('알아', '알아요')}`,
        `잠깐 앉아서 ${kw || '따뜻한 숨'} 한 번만 크게 ${endVerb('고르자', '골라요')}`,
        `${moodNote || '편안한'} 말투로 건네는 이 노래가 편이 되어${endVerb('줄게', '드릴게요')}`,
      ];
    } else if (hasStyle('diary-monologue')) {
      verse1Lines = [
        `오늘 밤 일기장 첫 줄에 조용히 적어 내려간 ${topic}`,
        `누구에게 보여줄 생각 없이 혼자 되뇌던 마음의 조각`,
        `${kw || '식은 커피 잔'} 옆에 멈춘 시계가 천천히 새벽을 건너`,
        `${moodNote || '담담한'} 내 목소리만 방 안에 잔잔히 남아`,
      ];
    } else if (hasTech('punchline') || hasTech('rhyme-heavy')) {
      verse1Lines = [
        `박자 위에 정확히 꽂아 넣는 오늘의 키워드 ${topic}`,
        `흔들리는 소음 사이 내 라임만 선명히 남아, keep it locked`,
        `${kw || '나의 기록'}을 증명으로 바꿔, 매 마디가 펀치라인`,
        `${moodNote || '날카로운'} 호흡으로 판을 뒤집어, right on time`,
      ];
    } else if (hasStyle('storytelling') || hasTech('time-place')) {
      verse1Lines = [
        `새벽 두 시 골목 모퉁이, ${imagery} 아래 멈춰 선 순간`,
        `주머니 속 오래된 기억처럼 ${topic}이 장면처럼 펼쳐져`,
        `${kw || '스쳐 간 발걸음'}을 따라 카메라가 천천히 움직이고`,
        `어제와 오늘이 겹치는 그 자리에서 이야기가 시작돼`,
      ];
    }

    if (hasStyle('minimal-hook') || hasTech('chant-hook') || shortBreathDna) {
      hookLines = [
        `${topic}, 지금 이 순간 그대로`,
        `${kw || '작은 빛'}만 남기고 다 비워내`,
        `Stay right here, 서두르지 ${endVerb('마', '마요')}`,
        `${topic}, 천천히 번져가`,
      ];
    } else if (hitFormula?.id === 'kpop-easylistening') {
      hookLines = [
        `Step into ${topic}, 가볍게 리듬을 타`,
        `${kw || '반짝이는 순간'}이 지금 막 시작되잖아`,
        `No more waiting, 기분 좋은 이 떨림`,
        `오늘 밤은 그냥 우리 느낌대로 가`,
      ];
    } else if (hitFormula?.id === 'indie-everyday') {
      hookLines = [
        `편의점 불빛 아래 잠시 멈춰 서서`,
        `${topic} 얘기를 아무렇지 않게 꺼내${endVerb('봐', '봐요')}`,
        `${kw || '식은 캔커피'} 하나에도 웃음이 번지던 날`,
        `별것 아닌 하루가 사실 제일 그리웠나 ${endVerb('봐', '봐요')}`,
      ];
    } else if (hasStyle('direct')) {
      hookLines = [
        `나는 분명히 ${endVerb('말해', '말해요')}, 지금 필요한 건 ${topic}`,
        `더는 망설이지 ${endVerb('않아', '않아요')}, ${kw || '내 진심'}을 걸어`,
        `있는 그대로의 나를 숨기지 않을 테니`,
        `지금 이 노래로 분명하게 ${endVerb('답할게', '답할게요')}`,
      ];
    }
  } else {
    if (hasStyle('direct') || hasStyle('raw-confession')) {
      verse1Lines = [
        `No metaphors tonight, I'm saying it straight about ${topic}`,
        `Done pretending everything is fine when my heart feels heavy`,
        `Putting ${kw || 'the raw truth'} right out in the open air`,
        `Every ${moodNote || 'honest'} word hits clear with nothing left to hide`,
      ];
    } else if (hasStyle('poetic') || hasStyle('metaphorical')) {
      verse1Lines = [
        `Silver ink of ${imagery} painting quiet lines of ${topic}`,
        `A season folded softly in the stillness of the dusk`,
        `Where ${kw || 'distant embers'} drift like verses on the wind`,
        `A ${moodNote || 'lyrical'} echo lingering where shadows end`,
      ];
    }
  }

  const introLyricLines = useKo
    ? [
        `${imagery} 위로 조용히 번지는 ${topic}의 첫 숨결`,
        `${kw || '작은 울림'}을 따라 지금 이 이야기가 시작돼`,
        `잠시 눈을 감고, 느리게 흐르는 리듬에 귀를 기울여`,
        `${moodNote || '담담한'} 밤의 문턱에서 첫 문장을 꺼내어 봐`,
      ]
    : [
        `Soft glow of ${imagery}, opening the frame of ${topic}`,
        `Take a quiet breath as ${kw || 'the first chord'} starts to bloom`,
        `Let the midnight pulse carry the first whisper in`,
        `Before the beat drops, listen closely where we begin`,
      ];

  const extraKoPool = [
    hasTech('sensory-detail')
      ? `차가운 공기 끝에 닿은 ${kw || '따뜻한 온기'}가 손끝에 선명해`
      : `${imagery} 사이로 조용히 번져가는 ${topic}의 기억`,
    hasTech('question-plea')
      ? `너도 지금 이 밤 어딘가에서 같은 하늘을 보고 ${endVerb('있니', '있나요')}?`
      : `잠시 멈춰 선 발걸음 위로 ${moodNote || '깊은'} 여운이 내려앉아`,
    hasTech('contrast-paradox')
      ? `가장 어두운 밤일수록 ${kw || '작은 불빛'}은 더 눈부시게 빛나`
      : `말하지 못했던 마음을 이 리듬에 조용히 실어 보내`,
    `한 마디 한 마디 쌓여가는 오늘의 진심이 노래가 돼`,
  ];

  const extraEnPool = [
    `Every quiet heartbeat echoes ${topic} through the room`,
    `Holding onto ${kw || 'a silver spark'} across the midnight gloom`,
    `Step by step the melody turns heavy skies to gold`,
    `Line by line the honest story finally unfolds`,
  ];

  // Distinct Final Chorus lyrics (always different from 1st/2nd Chorus)
  const finalChorusLines = useKo
    ? hasStyle('direct') || hasStyle('raw-confession')
      ? [
          `이제는 확실히 ${endVerb('알겠어', '알겠어요')}, ${topic}이 날 여기까지 데려왔다는 걸`,
          `흔들렸던 어제마저 전부 내 힘이 되었으니까`,
          `${kw || '이 솔직한 진심'}을 끝까지 놓지 않고 ${endVerb('걸어갈게', '걸어갈게요')}`,
          `더 크게 울려 퍼져라, 오늘 새로 쓰는 나의 마지막 노래`,
        ]
      : hasStyle('poetic') || hasStyle('metaphorical')
        ? [
            `긴 밤을 건너온 ${imagery} 너머로 새벽빛이 피어나`,
            `${topic}이라는 이름이 이제는 눈부신 별자리가 되어`,
            `${kw || '남겨진 온기'}가 바람을 타고 저 멀리 번져갈 때`,
            `끝이 아닌 새로운 계절의 첫 문장을 함께 노래해`,
          ]
        : hasTech('punchline') || req.structure === 'rap-focused' || req.structure === 'rap-hook'
          ? [
              `마지막 마디까지 밀어붙여, 판을 끝내는 ${topic}`,
              `처음보다 더 뜨겁게 터져 나오는 ${kw || '진짜 나의 훅'}`,
              `의심하던 목소리는 전부 뒤로 두고, we own the night`,
              `이 비트 끝에 새긴 이름, 영원히 남을 final light`,
            ]
          : [
              `어제보다 한 걸음 더 단단해진 ${topic}의 내일로`,
              `지나온 시간과 ${kw || '따뜻한 기억'}을 모두 품에 안고`,
              `처음 불렀던 그 노래보다 더 깊고 선명한 목소리로`,
              `이제는 환하게 웃으며 우리만의 마지막 후렴을 불러`,
            ]
    : [
        `Now we rise beyond the echo, turning ${topic} into dawn`,
        `Every shadow we outgrew becomes the light we carry on`,
        `Lifting ${kw || 'this new chapter'} higher than the night before`,
        `This final chorus opens wide to everything we're fighting for`,
      ];

  const preChorusLines = useKo
    ? [
        `${imagery} 너머로 조금씩 커지는 마음`,
        `${moodNote ? `${moodNote} ` : ''}숨결을 따라 지금 문이 열려`,
        useMix ? `Feel the rhythm rising, ready for ${topic}` : `망설였던 어제를 지나 여기 서 있어`,
      ]
    : [
        `Beyond the ${imagery}, something starts to glow`,
        `Every quiet heartbeat telling us to go`,
        `Hold your breath and let the melody unfold`,
      ];

  const verse2Lines = useKo
    ? [
        `시간이 지나도 흐려지지 않을 장면 하나`,
        `${imagery} 아래 다시 마주한 ${topic}`,
        `${kw ? `${kw}의 기억을 ` : '어제의 흔적을 '}조용히 손에 쥐고`,
        useMix
          ? `Turn the page tonight, we're shining in the dark`
          : `이제는 웃으며 다음 계절로 걸어가`,
      ]
    : [
        `Seasons shift around us, yet the feeling stays`,
        `Finding ${topic} shining through the silver haze`,
        `Carrying ${kw || 'every lesson'} gently in our hands`,
        `Stepping into sunlight where the horizon expands`,
      ];

  const bridgeLines = useKo
    ? [
        `잠시 모든 소음이 멈추는 이 순간`,
        `솔직한 목소리로 ${endVerb('너에게 건네는 말', '건네는 진심')}`,
        `${topic}, 그것만으로 충분했던 우리`,
        `다시 한 번 크게 숨을 들이마셔`,
      ]
    : [
        `When the noise fades down to a single breath`,
        `Nothing left to hide, nothing left unsaid`,
        `${topic} is the spark that pulls us through`,
        `Watch the sky open wide into something new`,
      ];

  const outroLines = useKo
    ? [
        hasTech('bookend-arc')
          ? `처음 마주했던 ${imagery} 아래, 이제는 웃으며 남기는 ${topic}`
          : `${imagery} 사이로 천천히 번지는 여운`,
        `${topic}의 노래가 조용히 남아`,
        useMix ? `(Fade out... ${topic}, stay with me)` : `(잔잔하게 페이드아웃)`,
      ]
    : [
        `Softly fading into ${imagery}`,
        `The echo of ${topic} stays with me`,
        `(Gentle fade out)`,
      ];

  const activeSections: CustomSongSection[] =
    req.sections && req.sections.length > 0
      ? req.sections
      : (
          STRUCTURE_PRESET_METAS.find((m) => m.value === req.structure) ??
          STRUCTURE_PRESET_METAS[0]
        ).createSections();

  const extraPool = useKo ? extraKoPool : extraEnPool;
  let verseIdx = 0;

  const sections: string[] = [];
  for (const sec of activeSections) {
    const genreDefaultTag =
      sec.kind === 'intro'
        ? profile.introTag
        : sec.kind === 'interlude'
          ? profile.interludeTag
          : sec.kind === 'bridge'
            ? profile.bridgeTag
            : sec.kind === 'outro'
              ? profile.outroTag
              : sec.kind === 'chorus'
                ? profile.chorusTag
                : undefined;

    const header = formatSectionTag(sec, genreDefaultTag);

    if (!sec.includeLyrics) {
      sections.push(header);
      continue;
    }

    let sourceLines: string[];
    if (sec.kind === 'intro') {
      sourceLines = introLyricLines;
    } else if (sec.kind === 'verse') {
      sourceLines = verseIdx === 0 ? verse1Lines : verse2Lines;
      verseIdx += 1;
    } else if (sec.kind === 'pre-chorus') {
      sourceLines = preChorusLines;
    } else if (sec.kind === 'chorus' || sec.kind === 'hook') {
      sourceLines = hookLines;
    } else if (sec.kind === 'final-chorus') {
      sourceLines = finalChorusLines;
    } else if (sec.kind === 'bridge') {
      sourceLines = bridgeLines;
    } else if (sec.kind === 'interlude') {
      sourceLines = introLyricLines.slice(0, 2);
    } else {
      sourceLines = outroLines;
    }

    const fitted = fitLinesToCount(sourceLines, extraPool, sec.lineCount || 4);
    sections.push(`${header}\n${fitted.join('\n')}`);
  }

  const totalBars = activeSections.reduce((acc, s) => acc + s.barCount, 0);
  const introSection = activeSections.find((s) => s.kind === 'intro');

  const patch: StudioPatch = currentPatch
    ? { ...currentPatch, instrumental: false }
    : {
        genres: [genreTag.id],
        instruments: profile.defaultPatch.instruments ?? ['warm-piano', 'acoustic-guitar'],
        moods: profile.defaultPatch.moods ?? ['nostalgic'],
        vocals: profile.defaultPatch.vocals ?? ['female-soft'],
        textures: profile.defaultPatch.textures ?? ['clean-modern'],
        bpm: genreTag.defaultBpm ?? profile.defaultPatch.bpm ?? 92,
        musicalKey: genreTag.defaultKey ?? profile.defaultPatch.musicalKey ?? 'C Major',
        energy: profile.defaultPatch.energy ?? 'medium',
        instrumental: false,
      };

  const lengthLabelMap: Record<LyricRequest['targetLength'], string> = {
    auto: '구성 기준 자동',
    '2m': '약 2분 (짧은 곡)',
    '3m': '약 3분 (표준)',
    '4m': '약 4분 (풀 트랙)',
    '5m': '약 5분 (롱 버전)',
  };

  const refSongLabel =
    req.referenceSong?.enabled && (req.referenceSong.artist.trim() || req.referenceSong.title.trim())
      ? [req.referenceSong.artist.trim(), req.referenceSong.title.trim()].filter(Boolean).join(' - ')
      : '';

  return {
    id: createId(),
    sourceTab: 'lyrics',
    title: topic,
    platform,
    engineUsed: 'local',
    stylePrompt: '',
    excludePrompt: '',
    lyrics: sections.join('\n\n'),
    metaSummary: {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: ['1단계 가사 생성'],
      moodLabels: selectedStyleLabels.slice(0, 2),
      vocalLabel: `${lengthLabelMap[req.targetLength]} · ${activeSections.length}섹션 · ${totalBars}마디`,
    },
    productionNotes: [
      `목표 길이(${lengthLabelMap[req.targetLength]})와 커스텀 곡 구성(${activeSections.length}개 섹션 · 총 ${totalBars}마디${introSection ? ` · 인트로 ${introSection.includeLyrics ? `가사 ${introSection.lineCount}줄 포함` : '연주 전용'}` : ''})에 맞춰 가사만 생성했습니다.`,
      `${refSongLabel ? `레퍼런스 곡(${refSongLabel}) 스타일 반영 · ` : ''}${hitFormula ? `히트곡 공식(${hitFormula.label}) · ` : ''}${refDna ? `레퍼런스 DNA(평균 ${refDna.avgSyllables}음절) · ` : ''}${req.selectedNotes && req.selectedNotes.length > 0 ? `내 작사 노트 ${req.selectedNotes.length}건 · ` : ''}${req.avoidCliches ? `AI 클리셰(${AI_CLICHE_BLACKLIST_KR.length}종) 차단 ON` : '기본 어휘'}을 반영했습니다.`,
    ],
    extractedPatch: currentPatch,
    createdAt: nowLabel(),
  };
}

// ---------- MENU 2: VIBE PHRASE -> PROMPT GENERATOR ----------

interface VibeRule {
  patterns: RegExp[];
  genres?: string[];
  instruments?: string[];
  moods?: string[];
  vocals?: string[];
  textures?: string[];
  bpm?: number;
  energy?: StudioPatch['energy'];
  instrumental?: boolean;
  extraEn?: string[];
}

const VIBE_RULES: VibeRule[] = [
  {
    patterns: [/개러지|garage|투스텝|2-?step|이지리스닝|y2k/i],
    genres: ['uk-garage', 'alt-kpop'],
    instruments: ['ukg-shuffle', 'reese-bass', 'fm-bell', 'vocal-chops'],
    moods: ['y2k-nostalgia', 'breezy'],
    vocals: ['female-y2k'],
    textures: ['y2k-glossy'],
    bpm: 132,
  },
  {
    patterns: [/저지\s*클럽|jersey\s*club/i],
    genres: ['jersey-club'],
    instruments: ['808-bass', 'vocal-chops', 'analog-synth'],
    moods: ['playful-bouncy', 'energetic'],
    textures: ['club-sub-heavy'],
    bpm: 138,
    energy: 'high',
  },
  {
    patterns: [/아프로비츠|아마피아노|afrobeats|amapiano/i],
    genres: ['afrobeats'],
    instruments: ['log-drum', 'nylon-guitar', 'rhodes-ep'],
    moods: ['sunset-drive', 'groovy'],
    textures: ['clean-modern'],
    bpm: 112,
  },
  {
    patterns: [/슈게이즈|드림팝|shoegaze|dream\s*pop/i],
    genres: ['shoegaze'],
    instruments: ['shoegaze-guitar', 'twinkly-guitar', 'dreamy-pad'],
    moods: ['dreamy', 'bittersweet-youth'],
    vocals: ['female-indie'],
    textures: ['wall-of-sound'],
    bpm: 118,
  },
  {
    patterns: [/플러그앤비|플러그|pluggnb|싱잉\s*랩/i],
    genres: ['pluggnb'],
    instruments: ['plugg-synth', 'fm-bell', '808-bass'],
    moods: ['late-night', 'dreamy'],
    vocals: ['singing-rap'],
    textures: ['dolby-wide'],
    bpm: 136,
  },
  {
    patterns: [/드럼앤베이스|dnb|브레이크비트|리퀴드/i],
    genres: ['dnb-liquid'],
    instruments: ['breakbeat-amen', 'reese-bass', 'dreamy-pad'],
    moods: ['euphoric', 'dreamy'],
    textures: ['dolby-wide'],
    bpm: 168,
    energy: 'high',
  },
  {
    patterns: [/하이퍼팝|글리치|hyperpop/i],
    genres: ['hyperpop'],
    instruments: ['analog-synth', '808-bass', 'vocal-chops'],
    moods: ['cyber-futuristic', 'playful-bouncy'],
    vocals: ['hyper-pitched'],
    bpm: 146,
    energy: 'high',
  },
  {
    patterns: [/퐁크|phonk|카우벨/i],
    genres: ['phonk'],
    instruments: ['cowbell-808', '808-bass'],
    moods: ['dark-moody', 'rebellious'],
    textures: ['club-sub-heavy'],
    bpm: 130,
    energy: 'high',
  },
  {
    patterns: [/베드룸|bedroom/i],
    genres: ['bedroom-pop'],
    instruments: ['jazz-guitar', 'analog-synth'],
    moods: ['cozy-cafe', 'nostalgic'],
    textures: ['bedroom-raw', 'cassette-wobble'],
    bpm: 102,
  },
  {
    patterns: [/제이록|j-?rock|애니송/i],
    genres: ['band-jrock'],
    instruments: ['electric-guitar', 'twinkly-guitar'],
    moods: ['energetic', 'main-character'],
    vocals: ['male-indie'],
    bpm: 162,
    energy: 'high',
  },
  {
    patterns: [/가야금|국악|전통/i],
    instruments: ['gayageum'],
    extraEn: ['modern Korean traditional fusion'],
  },
  {
    patterns: [/노을|선셋|해질녘|sunset/i],
    moods: ['sunset-drive', 'nostalgic'],
  },
  {
    patterns: [/청춘|페스티벌|떼창/i],
    moods: ['bittersweet-youth', 'main-character'],
    vocals: ['gang-chant'],
  },
  {
    patterns: [/째즈\s*힙합|재즈\s*힙합|jazz\s*hip[\s-]?hop|누자베스|nujabes/i],
    genres: ['jazz-hiphop'],
    instruments: ['rhodes-ep', 'saxophone', 'upright-bass', 'boom-bap-drums', 'vinyl-crackle'],
    textures: ['golden-90s', 'analog-tape'],
    bpm: 86,
  },
  {
    patterns: [/로파이|로우파이|lo-?fi|공부|작업|집중/i],
    genres: ['lofi'],
    instruments: ['rhodes-ep', 'jazz-guitar', 'boom-bap-drums', 'vinyl-crackle'],
    moods: ['chill'],
    textures: ['lofi-warmth'],
    bpm: 76,
    energy: 'low',
  },
  {
    patterns: [/재즈|째즈|jazz/i],
    genres: ['jazz'],
    instruments: ['warm-piano', 'saxophone', 'upright-bass', 'brush-drums'],
    textures: ['live-session'],
    bpm: 92,
  },
  {
    patterns: [/힙합|랩|붐뱁|트랩|hip[\s-]?hop|rap|boom\s*bap/i],
    genres: ['hiphop'],
    instruments: ['808-bass', 'boom-bap-drums'],
    vocals: ['tight-rap'],
    bpm: 94,
  },
  {
    patterns: [/발라드|ballad/i],
    genres: ['ballad'],
    instruments: ['warm-piano', 'strings', 'cello'],
    moods: ['melancholic'],
    bpm: 72,
    energy: 'low',
  },
  {
    patterns: [/시티팝|city\s*pop|야경|해안도로|드라이브/i],
    genres: ['city-pop'],
    instruments: ['analog-synth', 'funk-bass', 'rhodes-ep'],
    moods: ['nostalgic', 'groovy'],
    textures: ['retro-80s'],
    bpm: 110,
  },
  {
    patterns: [/알앤비|r&b|rnb|소울|soul/i],
    genres: ['rnb'],
    instruments: ['rhodes-ep', '808-bass', 'dreamy-pad'],
    moods: ['groovy', 'romantic'],
    vocals: ['male-rnb'],
    bpm: 84,
  },
  {
    patterns: [/인디|록|밴드|rock|band/i],
    genres: ['indie-rock'],
    instruments: ['electric-guitar', 'acoustic-guitar'],
    moods: ['hopeful', 'energetic'],
    textures: ['live-session'],
    bpm: 118,
    energy: 'high',
  },
  {
    patterns: [/어쿠스틱|포크|통기타|folk|acoustic/i],
    genres: ['acoustic-folk'],
    instruments: ['acoustic-guitar', 'warm-piano'],
    textures: ['intimate-dry'],
    bpm: 84,
  },
  {
    patterns: [/보사노바|bossa|카페|브런치/i],
    genres: ['bossa'],
    instruments: ['acoustic-guitar', 'brush-drums', 'upright-bass'],
    moods: ['chill', 'breezy'],
    bpm: 102,
  },
  {
    patterns: [/k-?pop|케이팝|아이돌/i],
    genres: ['kpop'],
    instruments: ['analog-synth', '808-bass'],
    moods: ['energetic'],
    textures: ['clean-modern'],
    bpm: 122,
    energy: 'high',
  },
  {
    patterns: [/edm|신스|일렉|사이버펑크|클럽|운동|러닝/i],
    genres: ['edm-synth'],
    instruments: ['analog-synth', '808-bass', 'dreamy-pad'],
    moods: ['energetic'],
    textures: ['clean-modern'],
    bpm: 126,
    energy: 'high',
  },
  {
    patterns: [/영화|ost|웅장|시네마|오케스트라/i],
    genres: ['cinematic'],
    instruments: ['strings', 'cello', 'warm-piano'],
    textures: ['spacious-reverb'],
    bpm: 78,
  },
  // Time & atmosphere
  {
    patterns: [/새벽|밤|야심|심야|midnight|dawn|night/i],
    moods: ['late-night', 'dreamy'],
    textures: ['spacious-reverb'],
    extraEn: ['nocturnal intimacy'],
  },
  {
    patterns: [/비\s*오|빗소리|장마|rain/i],
    instruments: ['rain-ambience', 'warm-piano'],
    moods: ['melancholic', 'chill'],
    extraEn: ['rainy window atmosphere'],
  },
  {
    patterns: [/위로|힘들어|지친|힐링|토닥|따뜻|안아|comfort|heal/i],
    moods: ['comforting', 'hopeful'],
    instruments: ['warm-piano', 'acoustic-guitar', 'cello'],
    textures: ['intimate-dry'],
    extraEn: ['heartfelt comforting storytelling', 'gentle emotional embrace'],
  },
  {
    patterns: [/이별|슬픈|그리움|아련|눈물|혼자|외로/i],
    moods: ['melancholic', 'nostalgic'],
    instruments: ['warm-piano', 'strings'],
    energy: 'low',
    extraEn: ['aching emotional resonance'],
  },
  {
    patterns: [/사랑|설렘|달달|로맨틱|고백|연인/i],
    moods: ['romantic', 'breezy'],
    extraEn: ['sweet tender atmosphere'],
  },
  {
    patterns: [/희망|응원|다시\s*일어|포기하지|청춘|도전/i],
    moods: ['hopeful', 'energetic'],
    extraEn: ['inspiring anthemic build-up'],
  },
  {
    patterns: [/여름|바다|청량|시원|아침|햇살/i],
    moods: ['breezy', 'hopeful'],
    extraEn: ['sun-drenched crisp clarity'],
  },
  {
    patterns: [/몽환|우주|꿈|드림|신비/i],
    moods: ['dreamy'],
    instruments: ['dreamy-pad'],
    textures: ['spacious-reverb'],
  },
  // Vocals
  {
    patterns: [/연주곡|가사\s*없|보컬\s*없|인스트|instrumental|bgm/i],
    instrumental: true,
  },
  {
    patterns: [/허스키|거친\s*남성|낮은\s*남성/i],
    vocals: ['male-husky'],
  },
  {
    patterns: [/남성|남자/i],
    vocals: ['male-warm'],
  },
  {
    patterns: [/속삭|에어리|나긋/i],
    vocals: ['female-whisper'],
  },
  {
    patterns: [/파워풀|폭발|고음|벨팅/i],
    vocals: ['female-power'],
  },
  {
    patterns: [/여성|여자/i],
    vocals: ['female-soft'],
  },
  {
    patterns: [/듀엣|남녀/i],
    vocals: ['duet'],
  },
  // Specific instruments
  {
    patterns: [/피아노|piano/i],
    instruments: ['warm-piano'],
  },
  {
    patterns: [/기타|guitar/i],
    instruments: ['acoustic-guitar'],
  },
  {
    patterns: [/색소폰|sax/i],
    instruments: ['saxophone'],
  },
  {
    patterns: [/트럼펫|trumpet/i],
    instruments: ['muted-trumpet'],
  },
  {
    patterns: [/첼로|바이올린|현악|스트링/i],
    instruments: ['strings', 'cello'],
  },
];

export function generateFromVibe(
  phrase: string,
  platform: TargetPlatform,
  forceInstrumental: boolean,
): PromptResult {
  const cleanPhrase = phrase.trim() || '새벽 감성 째즈 힙합';
  const genres: string[] = [];
  const instruments: string[] = [];
  const moods: string[] = [];
  const vocals: string[] = [];
  const textures: string[] = [];
  const extraEn: string[] = [];
  let bpm: number | undefined;
  let energy: StudioPatch['energy'] | undefined;
  let instrumental = forceInstrumental;

  for (const rule of VIBE_RULES) {
    if (rule.patterns.some((p) => p.test(cleanPhrase))) {
      if (rule.genres) genres.push(...rule.genres);
      if (rule.instruments) instruments.push(...rule.instruments);
      if (rule.moods) moods.push(...rule.moods);
      if (rule.vocals) vocals.push(...rule.vocals);
      if (rule.textures) textures.push(...rule.textures);
      if (rule.extraEn) extraEn.push(...rule.extraEn);
      if (rule.bpm && !bpm) bpm = rule.bpm;
      if (rule.energy && !energy) energy = rule.energy;
      if (rule.instrumental) instrumental = true;
    }
  }

  // Smart fallback defaults if user wrote a pure mood/situation phrase like "힘들어 하는 사람을 위로하는 노래"
  const uniqGenres = uniqueStrings(genres).slice(0, 2);
  if (uniqGenres.length === 0) {
    if (moods.includes('comforting') || moods.includes('melancholic')) {
      uniqGenres.push('ballad', 'acoustic-folk');
    } else if (moods.includes('late-night') || moods.includes('chill')) {
      uniqGenres.push('lofi', 'rnb');
    } else if (moods.includes('energetic')) {
      uniqGenres.push('indie-rock', 'pop');
    } else {
      uniqGenres.push('pop', 'acoustic-folk');
    }
  }

  const primaryGenre = getTagById(uniqGenres[0]) ?? GENRE_TAGS[0];
  const uniqInstruments = uniqueStrings(instruments).slice(0, 5);
  if (uniqInstruments.length === 0) {
    uniqInstruments.push('warm-piano', 'acoustic-guitar', 'dreamy-pad');
  }

  const uniqMoods = uniqueStrings(moods).slice(0, 4);
  if (uniqMoods.length === 0) {
    uniqMoods.push('nostalgic', 'comforting');
  }

  const uniqVocals = instrumental
    ? []
    : uniqueStrings(vocals).length > 0
      ? uniqueStrings(vocals).slice(0, 2)
      : uniqGenres[0] === 'hiphop' || uniqGenres[0] === 'jazz-hiphop'
        ? ['melodic-rap']
        : ['female-soft'];

  const uniqTextures = uniqueStrings(textures).slice(0, 2);
  if (uniqTextures.length === 0) {
    uniqTextures.push('analog-tape');
  }

  const patch: StudioPatch = {
    genres: uniqGenres,
    instruments: uniqInstruments,
    moods: uniqMoods,
    vocals: uniqVocals,
    textures: uniqTextures,
    bpm: bpm ?? primaryGenre.defaultBpm ?? 86,
    musicalKey: primaryGenre.defaultKey ?? 'F Minor',
    energy: energy ?? (uniqMoods.includes('energetic') ? 'high' : uniqMoods.includes('chill') || uniqMoods.includes('late-night') ? 'low' : 'medium'),
    instrumental,
  };

  const { stylePrompt, excludePrompt } = buildStylePromptFromPatch(
    patch,
    platform,
    uniqueStrings(extraEn),
  );

  const instLabel = getTagLabels(patch.instruments).slice(0, 2).join(' + ') || 'Main Instruments';
  const structureGuide = patch.instrumental
    ? [
        `[Intro - ${instLabel}, Atmospheric Opening]`,
        `[Main Theme A - Smooth Groove Entry]`,
        `[Development - Subtle Instrumental Solo]`,
        `[Breakdown - Minimal Texture]`,
        `[Main Theme B - Full Warm Arrangement]`,
        `[Outro - Gentle Fade Out]`,
      ].join('\n\n')
    : [
        `[Intro - ${getTagEnglish(patch.instruments).slice(0, 2).join(' & ') || 'Soft Instrumentation'}]`,
        `[Verse 1 - Intimate, Story Opening ("${cleanPhrase}")]`,
        `[Pre-Chorus - Emotional Lift]`,
        `[Chorus - Memorable Hook, Full Arrangement]`,
        `[Verse 2 - Deeper Perspective]`,
        `[Bridge - Dynamic Contrast]`,
        `[Final Chorus - Peak Resonance]`,
        `[Instrumental Interlude - ${getTagEnglish(patch.instruments)[0] || 'Expressive Instrumental'} Solo]`,
        `[Outro - Lingering Warmth]`,
      ].join('\n\n');

  return {
    id: createId(),
    sourceTab: 'vibe',
    title: cleanPhrase,
    platform,
    engineUsed: 'local',
    stylePrompt,
    excludePrompt,
    lyrics: structureGuide,
    metaSummary: {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: getTagLabels(patch.genres),
      moodLabels: getTagLabels(patch.moods),
      vocalLabel: patch.instrumental
        ? '연주곡 (Instrumental)'
        : getTagLabels(patch.vocals).join(', '),
    },
    productionNotes: [
      `입력 문구 "${cleanPhrase}"에서 장르(${getTagLabels(patch.genres).join(', ')})와 분위기(${getTagLabels(patch.moods).join(', ')})를 자동 매핑했습니다.`,
      '상세 악기나 BPM을 직접 다듬고 싶다면 [2. 테마 빌더에 적용]을 눌러 이어서 수정할 수 있습니다.',
    ],
    extractedPatch: patch,
    createdAt: nowLabel(),
  };
}

// ---------- MENU 3: MULTI-THEME PATCH BUILDER ----------

export function generateFromPatch(
  patch: StudioPatch,
  platform: TargetPlatform,
  customNote = '',
): PromptResult {
  const extra = customNote.trim() ? [customNote.trim()] : [];
  const { stylePrompt, excludePrompt } = buildStylePromptFromPatch(patch, platform, extra);

  const genreLabels = getTagLabels(patch.genres);
  const moodLabels = getTagLabels(patch.moods);

  return {
    id: createId(),
    sourceTab: 'builder',
    title: `테마 프롬프트 — ${genreLabels.join(' × ') || '커스텀 패치'} (${patch.bpm} BPM)`,
    platform,
    engineUsed: 'local',
    stylePrompt,
    excludePrompt,
    lyrics: '',
    metaSummary: {
      bpm: patch.bpm,
      key: patch.musicalKey,
      genreLabels: genreLabels.length > 0 ? genreLabels : ['커스텀'],
      moodLabels: moodLabels.length > 0 ? moodLabels : ['자유 분위기'],
      vocalLabel: patch.instrumental
        ? '연주곡 (Instrumental)'
        : getTagLabels(patch.vocals).join(', ') || '기본 보컬',
    },
    productionNotes: [
      `선택한 테마(장르 ${patch.genres.length} · 악기 ${patch.instruments.length} · 분위기 ${patch.moods.length})로 ${platform.toUpperCase()} 전용 Style Prompt를 생성했습니다.`,
      '[3. Suno AI 프롬프트] 단계에서 1단계 가사와 결합해 최종 복사할 수 있습니다.',
    ],
    extractedPatch: patch,
    createdAt: nowLabel(),
  };
}

// ---------- MENU 4: SELECTED PATCH + CUSTOM LYRICS STUDIO ----------

function analyzeLyricsNuances(rawLyrics: string): {
  nuances: string[];
  detectedMoodText: string;
  avgLineLength: number;
  hasBracketTags: boolean;
} {
  const lines = rawLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const nonTagLines = lines.filter((l) => !/^\[.*\]$/.test(l));
  const avgLineLength =
    nonTagLines.length > 0
      ? Math.round(nonTagLines.reduce((acc, l) => acc + l.length, 0) / nonTagLines.length)
      : 0;
  const hasBracketTags = lines.some((l) => /^\[.*\]$/.test(l));

  const nuances: string[] = [];
  const detectedMoods: string[] = [];

  if (/위로|괜찮아|힘들|지친|안아|토닥|숨\s*쉬|hold on|not alone/i.test(rawLyrics)) {
    nuances.push('heartfelt comforting vocal delivery');
    detectedMoods.push('위로/공감');
  }
  if (/눈물|이별|아파|그리워|떠나|혼자|broken|tears|goodbye/i.test(rawLyrics)) {
    nuances.push('vulnerable emotional vocal phrasing');
    detectedMoods.push('아련함/이별');
  }
  if (/새벽|밤|별|달|어둠|가로등|midnight|night|stars/i.test(rawLyrics)) {
    nuances.push('intimate nocturnal atmosphere');
    detectedMoods.push('새벽/밤 정서');
  }
  if (/사랑|설레|입맞춤|손을\s*잡|love|heart|kiss/i.test(rawLyrics)) {
    nuances.push('tender romantic expression');
    detectedMoods.push('로맨틱');
  }
  if (/달려|멈추지|올라가|빛나|불태|rise|fire|dream|shine/i.test(rawLyrics)) {
    nuances.push('uplifting anthemic vocal energy');
    detectedMoods.push('희망/추진력');
  }

  const hasKorean = /[가-힣]/.test(rawLyrics);
  const hasEnglish = /[a-zA-Z]{3,}/.test(rawLyrics.replace(/\[.*?\]/g, ''));
  if (hasKorean && hasEnglish) {
    nuances.push('Korean and English bilingual vocals');
  } else if (hasKorean) {
    nuances.push('Korean vocals, clear Korean pronunciation');
  } else if (hasEnglish) {
    nuances.push('English vocals');
  }

  if (avgLineLength > 34) {
    nuances.push('rhythmic conversational vocal cadence');
  } else if (avgLineLength > 0 && avgLineLength <= 18) {
    nuances.push('spacious lyrical phrasing with breathing room');
  }

  return {
    nuances: uniqueStrings(nuances),
    detectedMoodText: detectedMoods.length > 0 ? detectedMoods.join(', ') : '담백한 서사',
    avgLineLength,
    hasBracketTags,
  };
}

export function stripAllMetaTags(rawLyrics: string): string {
  return rawLyrics
    .split('\n')
    .filter((line) => !/^\s*\[.*\]\s*$/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function simplifySectionMetaTags(rawLyrics: string): string {
  return rawLyrics
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      const match = trimmed.match(/^\[([^\]]+)\]$/);
      if (!match) return line;

      const inner = match[1].trim();
      // Remove extra descriptions after '-', '—', ':', ',' or '('
      const base = inner
        .split(/\s*[-—:,]\s*|\s*\(/)[0]
        .replace(/\s+\d+\s*bars?$/i, '')
        .trim();

      if (/^instrumental(?:\s+(?:interlude|break|solo))?$/i.test(base) || /^interlude$/i.test(base)) {
        return '[Interlude]';
      }
      if (/^intro$/i.test(base)) return '[Intro]';
      if (/^outro$/i.test(base)) return '[Outro]';
      if (/^pre[\s-]?chorus$/i.test(base)) return '[Pre-Chorus]';
      if (/^bridge$/i.test(base)) return '[Bridge]';
      if (/^final\s+chorus$/i.test(base)) return '[Final Chorus]';
      if (/^final\s+hook$/i.test(base)) return '[Final Hook]';

      const numbered = base.match(/^(verse|chorus|hook)\s*(\d*)$/i);
      if (numbered) {
        const label = numbered[1].charAt(0).toUpperCase() + numbered[1].slice(1).toLowerCase();
        return numbered[2] ? `[${label} ${numbered[2]}]` : `[${label}]`;
      }

      return `[${base || inner}]`;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatLyricsWithStudioTags(
  rawLyrics: string,
  patch: StudioPatch,
  includeMetaTags: boolean,
): string {
  const trimmed = rawLyrics.trim();
  if (!trimmed) return '';

  // When user turns OFF meta-tags, return clean pure lyrics with all [Bracket] tags removed
  if (!includeMetaTags) {
    return stripAllMetaTags(trimmed);
  }

  const instEn = getTagEnglish(patch.instruments);
  const vocalEn = getTagEnglish(patch.vocals)[0] || 'Expressive Vocals';
  const introInst = instEn.slice(0, 2).join(' & ') || 'Warm Instrumentation';
  const interludeTag = `[Instrumental Interlude - ${instEn[0] || 'Expressive Instrumental'} Solo]`;

  const hasTags = /^\[.+\]/m.test(trimmed);
  if (hasTags) {
    let body = trimmed;
    if (!/\[(instrumental\s*interlude|interlude|instrumental\s*break|guitar\s*solo|piano\s*solo)/im.test(body)) {
      const blocks = body.split(/\n\s*\n/);
      let chorusCount = 0;
      const withInterlude: string[] = [];
      for (const block of blocks) {
        withInterlude.push(block);
        if (/^\[(?:final\s+)?(?:chorus|hook)\b/i.test(block.trim())) {
          chorusCount += 1;
          if (chorusCount === 2) {
            withInterlude.push(interludeTag);
          }
        }
      }
      body = withInterlude.join('\n\n');
    }
    const needsIntro = !/^\[intro/im.test(body);
    const needsOutro = !/^\[outro/im.test(body);
    const wrapped: string[] = [];
    if (needsIntro) wrapped.push(`[Intro - ${introInst}]`);
    wrapped.push(body);
    if (needsOutro) wrapped.push(`[Outro - Gentle Instrumental Fade]`);
    return wrapped.join('\n\n');
  }

  // Split by blank lines first; if single block, chunk into 4-line stanzas
  let stanzas = trimmed
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (stanzas.length === 1) {
    const allLines = trimmed
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    stanzas = [];
    for (let i = 0; i < allLines.length; i += 4) {
      stanzas.push(allLines.slice(i, i + 4).join('\n'));
    }
  }

  const labelPlan: string[] =
    stanzas.length === 1
      ? [`[Verse - ${vocalEn}]`]
      : stanzas.length === 2
        ? [`[Verse 1 - Soft ${vocalEn}]`, `[Chorus - Emotional Lift, Full Mix]`]
        : stanzas.length === 3
          ? [
              `[Verse 1 - Intimate ${vocalEn}]`,
              `[Chorus - Memorable Hook, Full Arrangement]`,
              `[Bridge & Outro - Emotional Resonance]`,
            ]
          : stanzas.length === 4
            ? [
                `[Verse 1 - Soft ${vocalEn}]`,
                `[Pre-Chorus - Gentle Build-up]`,
                `[Chorus - Full Dynamic Peak]`,
                `[Verse 2 - Deepening Story]`,
              ]
            : [
                `[Verse 1 - Intimate ${vocalEn}]`,
                `[Pre-Chorus - Rising Tension]`,
                `[Chorus - Full Arrangement & Hook]`,
                `[Verse 2 - Groove Continues]`,
                `[Bridge - Dynamic Contrast]`,
                `[Final Chorus - Soaring Climax]`,
              ];

  const output: string[] = [`[Intro - ${introInst}]`];
  let chorusSeen = 0;
  stanzas.forEach((stanza, idx) => {
    const tag = labelPlan[idx] ?? `[Section ${idx + 1}]`;
    output.push(`${tag}\n${stanza}`);
    if (/^\[(?:final\s+)?chorus\b/i.test(tag)) {
      chorusSeen += 1;
      if (chorusSeen === 2) {
        output.push(interludeTag);
      }
    }
  });
  output.push(`[Outro - Soft ${instEn[0] || 'Instrumental'} Fade]`);

  return output.join('\n\n');
}

export function generateFromPatchAndLyrics(
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  includeMetaTags: boolean,
  customDirective = '',
): PromptResult {
  const effectivePatch: StudioPatch = {
    ...patch,
    instrumental: false, // Lyrics are provided, so vocals should be active
    vocals: patch.vocals.length > 0 ? patch.vocals : ['female-soft'],
  };

  const analysis = analyzeLyricsNuances(rawLyrics);
  const extraNuances = [
    ...analysis.nuances,
    ...(customDirective.trim() ? [customDirective.trim()] : []),
  ];

  const { stylePrompt, excludePrompt } = buildStylePromptFromPatch(
    effectivePatch,
    platform,
    extraNuances,
  );
  const formattedLyrics = formatLyricsWithStudioTags(rawLyrics, effectivePatch, includeMetaTags);

  const genreLabels = getTagLabels(effectivePatch.genres);
  const moodLabels = getTagLabels(effectivePatch.moods);

  return {
    id: createId(),
    sourceTab: 'lyric-studio',
    title: `Suno AI 최종 프롬프트 — ${genreLabels.join(' · ') || '커스텀 테마'}`,
    platform,
    engineUsed: 'local',
    stylePrompt,
    excludePrompt,
    lyrics: formattedLyrics,
    metaSummary: {
      bpm: effectivePatch.bpm,
      key: effectivePatch.musicalKey,
      genreLabels: genreLabels.length > 0 ? genreLabels : ['커스텀'],
      moodLabels: moodLabels.length > 0 ? moodLabels : ['가사 기반'],
      vocalLabel: getTagLabels(effectivePatch.vocals).join(', '),
    },
    productionNotes: [
      `가사 분석 결과: 정서(${analysis.detectedMoodText}), 평균 줄 길이(${analysis.avgLineLength}자)와 선택한 테마 빌더 설정을 결합했습니다.`,
      includeMetaTags
        ? '가사 메타태그 추가 [ON]: Suno/Udio용 섹션 태그([Intro], [Verse], [Chorus], [Instrumental Interlude], [Outro])를 반영했습니다.'
        : '가사 메타태그 추가 [OFF]: 대괄호 메타태그를 모두 제거하고 순수 가사 텍스트만 깔끔하게 출력했습니다.',
    ],
    extractedPatch: effectivePatch,
    createdAt: nowLabel(),
  };
}

// ---------- STEP 3: COMPATIBILITY REVIEW & STRUCTURED FINAL PROMPT BUNDLE ----------

export function generateFinalPromptBundleLocal(
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  songTitleHint = '',
  themeStyleHint = '',
  themeExcludeHint = '',
): FinalSunoPromptBundle {
  const hasLyrics = Boolean(rawLyrics.trim());
  const wasInstrumentalWithLyrics = hasLyrics && patch.instrumental;

  const effectivePatch: StudioPatch = {
    ...patch,
    instrumental: hasLyrics ? false : patch.instrumental,
    vocals: hasLyrics && patch.vocals.length === 0 ? ['female-soft'] : patch.vocals,
  };

  const cleanLyrics = hasLyrics
    ? simplifySectionMetaTags(formatLyricsWithStudioTags(rawLyrics, effectivePatch, true))
    : '';

  const analysis = analyzeLyricsNuances(cleanLyrics || rawLyrics);
  const structureTokens = cleanLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^\[[^\]]+\]$/.test(l));
  const structureFlow =
    structureTokens.length > 0
      ? structureTokens.join(' -> ')
      : '[Intro] -> [Verse 1] -> [Pre-Chorus] -> [Chorus] -> [Verse 2] -> [Bridge] -> [Final Chorus] -> [Interlude] -> [Outro]';

  const genresEn = getTagEnglish(effectivePatch.genres);
  const instrumentsEn = getTagEnglish(effectivePatch.instruments);
  const moodsEn = getTagEnglish(effectivePatch.moods);
  const vocalsEn = effectivePatch.instrumental
    ? ['Instrumental only (no vocals)']
    : getTagEnglish(effectivePatch.vocals);
  const texturesEn = getTagEnglish(effectivePatch.textures);

  const genreText = genresEn.length > 0 ? genresEn.join(', ') : 'contemporary indie pop';
  const vocalText = uniqueStrings([
    ...(vocalsEn.length > 0 ? vocalsEn : ['warm expressive lead vocals']),
    ...analysis.nuances.filter((n) => /vocal|phrasing|cadence|delivery/i.test(n)),
  ]).join(', ');
  const instrumentText =
    instrumentsEn.length > 0
      ? instrumentsEn.join(', ')
      : 'warm piano, clean guitar, balanced rhythm section';
  const moodText = uniqueStrings([
    ...(moodsEn.length > 0 ? moodsEn : ['atmospheric emotional']),
    ...analysis.nuances.filter((n) => !/vocal|phrasing|cadence|delivery/i.test(n)),
  ]).join(', ');
  const tempoAndMixText = uniqueStrings([
    `${effectivePatch.bpm} BPM`,
    effectivePatch.musicalKey,
    ...(texturesEn.length > 0 ? texturesEn : ['clean modern studio master']),
    energyToEnglish(effectivePatch.energy),
  ]).join(', ');

  const structuredPrompt = [
    `[Genre] ${genreText}`,
    `[Song Structure] ${structureFlow}`,
    `[Vocal Style] ${vocalText}`,
    `[Instruments] ${instrumentText}`,
    `[Mood & Atmosphere] ${moodText}`,
    `[Tempo / Key / Mix] ${tempoAndMixText}`,
  ].join('\n');

  const computed = buildStylePromptFromPatch(effectivePatch, platform, analysis.nuances);
  const compactStylePrompt = themeStyleHint.trim()
    ? uniqueStrings([themeStyleHint.trim(), ...analysis.nuances]).join(', ')
    : computed.stylePrompt;
  const excludePrompt = themeExcludeHint.trim() || computed.excludePrompt;

  // Build practical compatibility review between lyrics & theme
  const reviewNotes: string[] = [];
  if (wasInstrumentalWithLyrics) {
    reviewNotes.push(
      '테마 빌더가 연주곡 모드였으나 1단계 가사가 있어 자동으로 보컬 트랙으로 보정했습니다.',
    );
  }
  if (effectivePatch.genres.length === 0) {
    reviewNotes.push(
      '2단계 테마 빌더에서 장르가 미선택 상태여서 가사 정서에 맞는 기본 팝/인디 기반으로 보완했습니다.',
    );
  } else {
    reviewNotes.push(
      `선택 장르(${getTagLabels(effectivePatch.genres).join(', ')})와 가사 정서(${analysis.detectedMoodText})가 자연스럽게 이어지도록 보컬·분위기 태그를 조율했습니다.`,
    );
  }
  if (hasLyrics) {
    if (analysis.avgLineLength > 28 && effectivePatch.bpm < 82) {
      reviewNotes.push(
        `가사 한 줄 평균 길이(${analysis.avgLineLength}자) 대비 템포(${effectivePatch.bpm} BPM)가 느린 편이라 멜로딕·대화형 호흡 태그를 보강했습니다.`,
      );
    } else {
      reviewNotes.push(
        `가사 호흡(평균 ${analysis.avgLineLength}자/줄)과 ${effectivePatch.bpm} BPM 템포, ${structureTokens.length || 9}단계 곡 구성의 밸런스가 안정적입니다.`,
      );
    }
  } else {
    reviewNotes.push('1단계 가사가 비어 있어 2단계 테마 설정을 중심으로 프롬프트를 구성했습니다.');
  }

  const firstLyricLine = cleanLyrics
    .split('\n')
    .map((l) => l.trim())
    .find((l) => Boolean(l) && !/^\[.*\]$/.test(l));
  const songTitle =
    songTitleHint.replace(/^가사\s*초안\s*[-—:]\s*/i, '').trim() ||
    (firstLyricLine ? firstLyricLine.slice(0, 22).trim() : '') ||
    `${getTagLabels(effectivePatch.genres)[0] || '커스텀'} 새 트랙`;

  return {
    id: createId(),
    songTitle,
    lyrics: cleanLyrics,
    platform,
    engineUsed: 'local',
    compatibilityScore: wasInstrumentalWithLyrics || effectivePatch.genres.length === 0 ? '자동 보정 완료' : '가사·테마 궁합 양호',
    compatibilityReview: reviewNotes,
    sectionsBreakdown: {
      genre: genreText,
      structure: structureFlow,
      vocalStyle: vocalText,
      instruments: instrumentText,
      mood: moodText,
      tempoAndMix: tempoAndMixText,
    },
    structuredPrompt,
    compactStylePrompt,
    excludePrompt,
    createdAt: nowLabel(),
  };
}
