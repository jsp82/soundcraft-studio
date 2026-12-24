import { CatalogTag, LyricStyleOption, StudioPatch } from '../types/music';

export const GENRE_TAGS: CatalogTag[] = [
  // 트렌드 & 클럽 / 일렉트로닉
  { id: 'uk-garage', label: 'UK 개러지 (2-Step)', en: 'UK garage, bouncy 2-step rhythm, crisp shuffled hi-hats', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '경쾌한 2스텝 셔플 리듬의 최신 팝·클럽 트렌드', defaultBpm: 132, defaultKey: 'F Minor' },
  { id: 'jersey-club', label: '저지 클럽', en: 'Jersey club, bouncy kick pattern, energetic club pop', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '통통 튀는 5연타 킥 리듬의 하이텐션 사운드', defaultBpm: 138, defaultKey: 'G Minor' },
  { id: 'afrobeats', label: '아프로비츠 / 아마피아노', en: 'Afrobeats, amapiano log drum groove, warm syncopated percussion', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '중독적인 로그 드럼과 리드미컬한 글로벌 그루브', defaultBpm: 112, defaultKey: 'D Minor' },
  { id: 'dnb-liquid', label: '리퀴드 드럼앤베이스', en: 'liquid drum and bass, fast breakbeat, dreamy atmospheric pads', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '빠른 브레이크비트 위 몽환적 멜로디', defaultBpm: 168, defaultKey: 'Eb Major' },
  { id: 'hyperpop', label: '하이퍼팝 / 글리치', en: 'hyperpop, maximalist glitch synths, futuristic kinetic pop', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '과감한 신스와 실험적 사운드 디자인', defaultBpm: 146, defaultKey: 'C# Minor' },
  { id: 'phonk', label: '퐁크 / 브라질리언 퐁크', en: 'drift phonk, distorted 808 cowbell, aggressive dark bass', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '강렬한 카우벨과 묵직한 베이스의 숏폼 대세', defaultBpm: 130, defaultKey: 'F# Minor' },
  { id: 'french-house', label: '프렌치 하우스 / 누디스코', en: 'French house, nu-disco, filtered funk bassline, four-on-the-floor', category: 'genre', group: '트렌드·일렉', hint: '세련된 필터 디스코와 탄력 있는 댄스 그루브', defaultBpm: 122, defaultKey: 'A Minor' },
  { id: 'chill-house', label: '멜로딕 딥하우스', en: 'melodic deep house, sunset poolside groove, lush warm chords', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '노을·라운지 감성의 세련된 하우스', defaultBpm: 120, defaultKey: 'C Minor' },
  { id: 'edm-synth', label: '신스웨이브 / EDM', en: 'melodic synthwave, neon retro-futuristic electronic', category: 'genre', group: '트렌드·일렉', hint: '화려한 아날로그 신스와 몰입감 있는 드롭', defaultBpm: 126, defaultKey: 'F# Minor' },
  { id: 'ambient-sleep', label: '앰비언트 / 사운드스케이프', en: 'ethereal ambient soundscape, floating drone pads, weightless calm', category: 'genre', group: '트렌드·일렉', hint: '명상·수면·집중을 위한 공간적 음향', defaultBpm: 64, defaultKey: 'C Major' },

  // 힙합 & R&B / 칠
  { id: 'lofi', label: '로파이 (Lo-fi)', en: 'lo-fi hip-hop, chillhop, dusty warm beats', category: 'genre', group: '힙합·R&B', hint: '차분한 비트와 따뜻한 테이프 노이즈', defaultBpm: 76, defaultKey: 'Eb Major' },
  { id: 'jazz-hiphop', label: '재즈 힙합', en: 'jazz hip-hop, soulful boom bap jazz', category: 'genre', group: '힙합·R&B', hint: '재즈 화성과 부드러운 붐뱁 그루브', defaultBpm: 88, defaultKey: 'F Minor' },
  { id: 'pluggnb', label: '플러그앤비 (Pluggnb)', en: 'pluggnb, dreamy bell synths, smooth melodic R&B trap bounce', category: 'genre', group: '힙합·R&B', isTrend: true, hint: '몽환적 신스와 R&B 멜로디가 섞인 최신 힙합', defaultBpm: 136, defaultKey: 'Db Major' },
  { id: 'rage-trap', label: '레이지 / 멜로딕 트랩', en: 'melodic rage trap, futuristic wide synths, booming 808s', category: 'genre', group: '힙합·R&B', isTrend: true, hint: '웅장한 신스 리드와 강렬한 808 트랩', defaultBpm: 142, defaultKey: 'G Minor' },
  { id: 'hiphop', label: '힙합 / 붐뱁', en: 'classic boom bap hip-hop, crisp punchy drums', category: 'genre', group: '힙합·R&B', hint: '단단한 드럼과 타이트한 랩 플로우', defaultBpm: 94, defaultKey: 'C Minor' },
  { id: 'rnb', label: '얼터너티브 R&B / 소울', en: 'alternative R&B, neo-soul, silky late-night groove', category: 'genre', group: '힙합·R&B', hint: '감각적인 화성과 벨벳 같은 보컬 무드', defaultBpm: 84, defaultKey: 'Db Major' },
  { id: 'gospel-soul', label: '모던 가스펠 소울', en: 'modern gospel soul, rich Hammond organ chords, uplifting groove', category: 'genre', group: '힙합·R&B', hint: '깊은 소울과 풍성한 합창 화음', defaultBpm: 82, defaultKey: 'Ab Major' },

  // 팝 & K-POP / 글로벌
  { id: 'alt-kpop', label: '이지리스닝 Y2K K-POP', en: 'easy-listening Y2K K-pop, breezy nostalgic R&B pop groove', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '부담 없이 감기는 세련된 최신 K-POP 감성', defaultBpm: 118, defaultKey: 'Eb Major' },
  { id: 'kpop', label: '퍼포먼스 K-POP', en: 'polished K-pop anthem, dynamic synth hooks, punchy chorus', category: 'genre', group: '팝·K-POP', hint: '화려한 전개와 강렬한 후렴 훅', defaultBpm: 124, defaultKey: 'A Minor' },
  { id: 'pop', label: '모던 팝 (Pop)', en: 'modern radio pop, catchy melodic hook, crisp production', category: 'genre', group: '팝·K-POP', hint: '세련되고 대중적인 팝 사운드', defaultBpm: 114, defaultKey: 'C Major' },
  { id: 'bedroom-pop', label: '베드룸 팝', en: 'bedroom pop, intimate lo-fi indie synth pop, warm nostalgic charm', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '방 안에서 녹음한 듯 포근하고 솔직한 감성', defaultBpm: 102, defaultKey: 'F Major' },
  { id: 'city-pop', label: '시티팝 (City Pop)', en: '80s Tokyo city pop, retro funk pop, glossy urban groove', category: 'genre', group: '팝·K-POP', hint: '도회적 야경과 청량한 80s 신스 펑크', defaultBpm: 108, defaultKey: 'Ab Major' },
  { id: 'latin-reggaeton', label: '라틴 팝 / 레게톤', en: 'modern Latin pop, reggaeton dembow rhythm, warm nylon guitar', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '관능적이고 리드미컬한 뎀보우 비트', defaultBpm: 98, defaultKey: 'B Minor' },

  // 록 & 밴드 / 인디
  { id: 'shoegaze', label: '슈게이즈 / 드림팝', en: 'shoegaze, reverb-drenched fuzzy guitars, hazy dream pop', category: 'genre', group: '록·밴드', isTrend: true, hint: '몽환적인 기타 노이즈 벽과 아련한 보컬 (Z세대 리바이벌)', defaultBpm: 116, defaultKey: 'E Major' },
  { id: 'indie-rock', label: '인디 록 / 청춘 밴드', en: 'Korean indie rock, youthful bright band sound, soaring chorus', category: 'genre', group: '록·밴드', isTrend: true, hint: '벅차오르는 밴드 붐 감성과 라이브 기타', defaultBpm: 122, defaultKey: 'D Major' },
  { id: 'band-jrock', label: 'J-ROCK / 애니송 밴드', en: 'energetic Japanese rock, fast melodic lead guitars, driving drums', category: 'genre', group: '록·밴드', isTrend: true, hint: '질주감 넘치는 기타 리프와 드라마틱한 전개', defaultBpm: 162, defaultKey: 'F# Minor' },
  { id: 'pop-punk', label: '팝 펑크 / Y2K 록', en: 'Y2K pop punk, crunchy power chords, anthemic youth energy', category: 'genre', group: '록·밴드', hint: '시원한 디스토션 기타와 에너제틱한 리듬', defaultBpm: 154, defaultKey: 'A Major' },
  { id: 'math-rock', label: '매스록 / 미드웨스트 이모', en: 'twinkly Midwest emo, clean math rock guitar arpeggios, emotional indie', category: 'genre', group: '록·밴드', isTrend: true, hint: '영롱한 클린 기타 아르페지오와 아련한 청춘감', defaultBpm: 128, defaultKey: 'G Major' },

  // 발라드 & 어쿠스틱 / 재즈 / OST
  { id: 'ballad', label: '감성 발라드', en: 'Korean emotional ballad, expressive piano pop ballad', category: 'genre', group: '발라드·어쿠스틱', hint: '서정적 멜로디와 깊은 감정선', defaultBpm: 72, defaultKey: 'G Major' },
  { id: 'acoustic-folk', label: '어쿠스틱 포크', en: 'intimate indie folk, warm fingerpicked acoustic ballad', category: 'genre', group: '발라드·어쿠스틱', hint: '담백한 통기타와 따뜻한 여운', defaultBpm: 82, defaultKey: 'D Major' },
  { id: 'jazz', label: '스무스 / 모던 재즈', en: 'late night smooth jazz, contemporary jazz quartet', category: 'genre', group: '발라드·어쿠스틱', hint: '즉흥적 화성과 여유로운 스윙', defaultBpm: 92, defaultKey: 'Bb Major' },
  { id: 'bossa', label: '보사노바 / 카페 재즈', en: 'bossa nova, soft Brazilian acoustic guitar jazz', category: 'genre', group: '발라드·어쿠스틱', hint: '나른한 오후 카페 감성', defaultBpm: 104, defaultKey: 'F Major' },
  { id: 'cinematic', label: '시네마틱 / 영화 OST', en: 'cinematic orchestral score, sweeping emotional film soundtrack', category: 'genre', group: '발라드·어쿠스틱', hint: '영화처럼 웅장하고 서사적인 사운드', defaultBpm: 78, defaultKey: 'D Minor' },
  { id: 'trot-retro', label: '뉴트로 / 90s 레트로 발라드', en: '90s Korean nostalgic retro pop ballad, warm vintage synths', category: 'genre', group: '발라드·어쿠스틱', hint: '향수를 자극하는 90년대 감성 멜로디', defaultBpm: 78, defaultKey: 'C Major' },
];

export const INSTRUMENT_TAGS: CatalogTag[] = [
  // 건반 & 신스
  { id: 'warm-piano', label: '따뜻한 그랜드 피아노', en: 'warm grand piano', category: 'instrument', group: '건반·신스' },
  { id: 'rhodes-ep', label: '로즈 일렉 피아노', en: 'vintage Rhodes electric piano', category: 'instrument', group: '건반·신스' },
  { id: 'analog-synth', label: '아날로그 신스', en: 'warm analog synthesizer', category: 'instrument', group: '건반·신스' },
  { id: 'dreamy-pad', label: '드림 앰비언트 패드', en: 'airy ambient synth pads', category: 'instrument', group: '건반·신스' },
  { id: 'fm-bell', label: 'Y2K FM 벨 / 차임', en: 'sparkling Y2K FM bell synth, glassy chime', category: 'instrument', group: '건반·신스', isTrend: true },
  { id: 'plugg-synth', label: '플러그 드림 신스', en: 'ethereal pluggnb synth leads and airy bells', category: 'instrument', group: '건반·신스', isTrend: true },
  { id: 'hammond-organ', label: '해먼드 B3 오르간', en: 'warm soulful Hammond B3 organ', category: 'instrument', group: '건반·신스' },
  { id: 'acid-303', label: '애시드 303 신스', en: 'squelchy resonant 303 acid synth', category: 'instrument', group: '건반·신스', isTrend: true },

  // 기타 & 현악
  { id: 'acoustic-guitar', label: '어쿠스틱 통기타', en: 'fingerpicked acoustic guitar', category: 'instrument', group: '기타·현악' },
  { id: 'nylon-guitar', label: '나일론 클래식 기타', en: 'warm Spanish nylon-string guitar', category: 'instrument', group: '기타·현악', isTrend: true },
  { id: 'jazz-guitar', label: '재즈 클린 기타', en: 'mellow clean jazz guitar', category: 'instrument', group: '기타·현악' },
  { id: 'electric-guitar', label: '일렉트릭 기타', en: 'expressive electric guitar', category: 'instrument', group: '기타·현악' },
  { id: 'shoegaze-guitar', label: '슈게이즈 퍼즈 기타', en: 'wall-of-sound shoegaze fuzz reverb guitar', category: 'instrument', group: '기타·현악', isTrend: true },
  { id: 'twinkly-guitar', label: '영롱한 아르페지오 기타', en: 'bright twinkly math-rock clean electric guitar', category: 'instrument', group: '기타·현악', isTrend: true },
  { id: 'strings', label: '스트링 앙상블', en: 'lush orchestral strings', category: 'instrument', group: '기타·현악' },
  { id: 'cello', label: '솔로 첼로', en: 'emotional solo cello', category: 'instrument', group: '기타·현악' },
  { id: 'harp', label: '시네마틱 하프', en: 'shimmering harp arpeggios', category: 'instrument', group: '기타·현악' },
  { id: 'gayageum', label: '가야금 (K-퓨전)', en: 'traditional Korean gayageum plucked strings', category: 'instrument', group: '기타·현악', isTrend: true },

  // 베이스 & 드럼 / 비트
  { id: '808-bass', label: '808 서브 베이스', en: 'deep 808 sub bass', category: 'instrument', group: '베이스·드럼' },
  { id: 'reese-bass', label: '리스 베이스 (DnB/UKG)', en: 'deep wobbling Reese synth bass', category: 'instrument', group: '베이스·드럼', isTrend: true },
  { id: 'log-drum', label: '아마피아노 로그 드럼', en: 'percussive amapiano log drum bass', category: 'instrument', group: '베이스·드럼', isTrend: true },
  { id: 'upright-bass', label: '콘트라베이스', en: 'warm upright double bass', category: 'instrument', group: '베이스·드럼' },
  { id: 'funk-bass', label: '그루비 슬랩 베이스', en: 'groovy slap funk bassline', category: 'instrument', group: '베이스·드럼' },
  { id: 'ukg-shuffle', label: 'UKG 2-Step 셔플 드럼', en: 'syncopated UK garage 2-step hi-hats and crisp snare', category: 'instrument', group: '베이스·드럼', isTrend: true },
  { id: 'breakbeat-amen', label: '브레이크비트 드럼', en: 'crisp chopped breakbeat drums', category: 'instrument', group: '베이스·드럼', isTrend: true },
  { id: 'boom-bap-drums', label: '붐뱁 / 로파이 드럼', en: 'dusty boom bap drums', category: 'instrument', group: '베이스·드럼' },
  { id: 'brush-drums', label: '브러시 재즈 드럼', en: 'soft brushed snare drums', category: 'instrument', group: '베이스·드럼' },
  { id: 'cowbell-808', label: '퐁크 808 카우벨', en: 'distorted 808 phonk cowbell melody', category: 'instrument', group: '베이스·드럼', isTrend: true },

  // 관악 & 텍스처 / 앰비언스
  { id: 'saxophone', label: '재즈 색소폰', en: 'velvety tenor saxophone', category: 'instrument', group: '관악·특수' },
  { id: 'muted-trumpet', label: '뮤트 트럼펫', en: 'soft muted trumpet', category: 'instrument', group: '관악·특수' },
  { id: 'brass-section', label: '소울 브라스 섹션', en: 'punchy soulful brass horn section', category: 'instrument', group: '관악·특수' },
  { id: 'flute', label: '몽환적 플루트', en: 'airy expressive flute', category: 'instrument', group: '관악·특수' },
  { id: 'kalimba', label: '칼림바 / 오르골', en: 'delicate kalimba and music box plucks', category: 'instrument', group: '관악·특수' },
  { id: 'vocal-chops', label: '보컬 찹 샘플', en: 'rhythmic pitched vocal chop textures', category: 'instrument', group: '관악·특수', isTrend: true },
  { id: 'vinyl-crackle', label: '바이닐 LP 노이즈', en: 'subtle warm vinyl crackle', category: 'instrument', group: '관악·특수' },
  { id: 'rain-ambience', label: '빗소리 앰비언스', en: 'gentle rain window ambience', category: 'instrument', group: '관악·특수' },
];

export const MOOD_TAGS: CatalogTag[] = [
  // 감성 & 시간대
  { id: 'late-night', label: '새벽 감성', en: 'late night introspective', category: 'mood', group: '감성·시간' },
  { id: 'sunset-drive', label: '노을 드라이브', en: 'golden hour sunset drive, warm breeze', category: 'mood', group: '감성·시간', isTrend: true },
  { id: 'midnight-city', label: '네온 야경 / 도시 밤', en: 'neon-lit midnight city, sleek urban glow', category: 'mood', group: '감성·시간', isTrend: true },
  { id: 'cozy-cafe', label: '포근한 오후 카페', en: 'cozy sunlit cafe afternoon, gentle warmth', category: 'mood', group: '감성·시간' },
  { id: 'y2k-nostalgia', label: 'Y2K 레트로 감성', en: 'Y2K nostalgic, early 2000s sentimental glow', category: 'mood', group: '감성·시간', isTrend: true },
  { id: 'bittersweet-youth', label: '아련한 청춘 / 여름날', en: 'bittersweet youth, nostalgic summer memories', category: 'mood', group: '감성·시간', isTrend: true },
  { id: 'nostalgic', label: '노스탤지어 / 추억', en: 'nostalgic sentimental', category: 'mood', group: '감성·시간' },

  // 위로 & 정서
  { id: 'comforting', label: '따뜻한 위로 / 힐링', en: 'warm comforting healing', category: 'mood', group: '위로·서정' },
  { id: 'melancholic', label: '쓸쓸함 / 아련함', en: 'bittersweet melancholic', category: 'mood', group: '위로·서정' },
  { id: 'heartbreak', label: '먹먹한 이별 / 여운', en: 'heartbroken, aching emotional resonance', category: 'mood', group: '위로·서정' },
  { id: 'romantic', label: '로맨틱 / 설렘', en: 'intimate romantic tender', category: 'mood', group: '위로·서정' },
  { id: 'hopeful', label: '희망찬 / 벅차오르는', en: 'uplifting hopeful soaring', category: 'mood', group: '위로·서정' },
  { id: 'main-character', label: '주인공 모먼트 / 벅참', en: 'main character energy, cinematic emotional euphoria', category: 'mood', group: '위로·서정', isTrend: true },
  { id: 'meditative', label: '깊은 평온 / 명상', en: 'meditative serene, weightless tranquility', category: 'mood', group: '위로·서정' },

  // 무드 & 바이브
  { id: 'dreamy', label: '몽환적 / 드림팝', en: 'dreamy atmospheric ethereal', category: 'mood', group: '바이브·몽환' },
  { id: 'liminal', label: '몽롱한 / 리미널', en: 'hazy liminal twilight, hypnotic drift', category: 'mood', group: '바이브·몽환', isTrend: true },
  { id: 'chill', label: '차분한 / 칠한', en: 'laid-back chill relaxed', category: 'mood', group: '바이브·몽환' },
  { id: 'groovy', label: '그루비 / 세련된', en: 'stylish groovy smooth', category: 'mood', group: '바이브·몽환' },
  { id: 'sensual', label: '관능적 / 딥 무드', en: 'sensual slow-burn, velvety seductive mood', category: 'mood', group: '바이브·몽환', isTrend: true },
  { id: 'hypnotic', label: '중독적 / 최면적', en: 'hypnotic entrancing groove', category: 'mood', group: '바이브·몽환', isTrend: true },
  { id: 'breezy', label: '청량한 / 산뜻한', en: 'breezy refreshing sunlit', category: 'mood', group: '바이브·몽환' },
  { id: 'playful-bouncy', label: '통통 튀는 / 키치한', en: 'playful bouncy, kitschy witty charm', category: 'mood', group: '바이브·몽환', isTrend: true },

  // 에너지 & 임팩트
  { id: 'energetic', label: '에너제틱 / 질주감', en: 'energetic driving anthemic', category: 'mood', group: '에너지·강렬' },
  { id: 'euphoric', label: '황홀한 / 해방감', en: 'euphoric liberating ecstatic release', category: 'mood', group: '에너지·강렬', isTrend: true },
  { id: 'dark-moody', label: '다크 / 시크한', en: 'dark moody cinematic tension', category: 'mood', group: '에너지·강렬' },
  { id: 'rebellious', label: '반항적 / 거침없는', en: 'rebellious edgy unapologetic attitude', category: 'mood', group: '에너지·강렬', isTrend: true },
  { id: 'cyber-futuristic', label: '사이버 / 미래지향적', en: 'futuristic sci-fi neon, sleek cybernetic', category: 'mood', group: '에너지·강렬', isTrend: true },
  { id: 'epic-heroic', label: '웅장한 / 서사적', en: 'epic heroic, grand dramatic climax', category: 'mood', group: '에너지·강렬' },
];

export const VOCAL_TAGS: CatalogTag[] = [
  // 여성 보컬
  { id: 'female-y2k', label: '여성 Y2K 이지리스닝', en: 'effortless Y2K cool female pop vocals, soft smooth tone', category: 'vocal', group: '여성 보컬', isTrend: true },
  { id: 'female-soft', label: '여성 감성 보컬', en: 'warm intimate female vocals', category: 'vocal', group: '여성 보컬' },
  { id: 'female-clear', label: '여성 청아한 보컬', en: 'crystal clear expressive female vocals', category: 'vocal', group: '여성 보컬' },
  { id: 'female-whisper', label: '속삭이는 에어리 보컬', en: 'breathy whispered airy female vocals', category: 'vocal', group: '여성 보컬' },
  { id: 'female-indie', label: '여성 몽환 인디 보컬', en: 'hazy dreamy shoegaze indie female vocals, soft reverb', category: 'vocal', group: '여성 보컬', isTrend: true },
  { id: 'female-jazz', label: '여성 스모키 재즈 보컬', en: 'smoky velvety jazz lounge female vocals', category: 'vocal', group: '여성 보컬' },
  { id: 'female-power', label: '여성 파워풀 벨팅', en: 'powerful soulful female belting vocals', category: 'vocal', group: '여성 보컬' },

  // 남성 보컬
  { id: 'male-warm', label: '남성 담백한 보컬', en: 'warm gentle male vocals', category: 'vocal', group: '남성 보컬' },
  { id: 'male-indie', label: '남성 청량 밴드 보컬', en: 'youthful soaring indie rock male vocals', category: 'vocal', group: '남성 보컬', isTrend: true },
  { id: 'male-husky', label: '남성 허스키 보컬', en: 'raspy husky emotional male vocals', category: 'vocal', group: '남성 보컬' },
  { id: 'male-rnb', label: '소울풀 R&B 팔세토', en: 'smooth R&B falsetto vocals', category: 'vocal', group: '남성 보컬' },
  { id: 'male-falsetto', label: '남성 미성 / 소프트 하이톤', en: 'delicate airy high-register male vocals', category: 'vocal', group: '남성 보컬', isTrend: true },
  { id: 'male-baritone', label: '남성 깊은 저음 바리톤', en: 'deep resonant warm baritone male vocals', category: 'vocal', group: '남성 보컬' },

  // 랩 & 트렌드 이펙트
  { id: 'melodic-rap', label: '멜로딕 랩', en: 'laid-back melodic rap flow', category: 'vocal', group: '랩·이펙트' },
  { id: 'singing-rap', label: '싱잉 랩 / 이모 트랩', en: 'emotional auto-tuned singing rap, melodic trap cadence', category: 'vocal', group: '랩·이펙트', isTrend: true },
  { id: 'tight-rap', label: '타이트 붐뱁 랩', en: 'crisp rhythmic hip-hop rap vocals', category: 'vocal', group: '랩·이펙트' },
  { id: 'hyper-pitched', label: '하이퍼팝 피치업 보컬', en: 'pitched-up hyperpop vocal effects, sleek glitch autotune', category: 'vocal', group: '랩·이펙트', isTrend: true },
  { id: 'vocoder-talkbox', label: '보코더 / 토크박스', en: 'funky retro vocoder and talkbox vocals', category: 'vocal', group: '랩·이펙트', isTrend: true },
  { id: 'whisper-asmr', label: '초근접 속삭임 (ASMR)', en: 'ultra-close whispered intimate ASMR-like vocals', category: 'vocal', group: '랩·이펙트', isTrend: true },
  { id: 'spoken-narration', label: '감성 낭독 / 내레이션', en: 'intimate poetic spoken word narration', category: 'vocal', group: '랩·이펙트' },

  // 듀엣 & 합창
  { id: 'duet', label: '남녀 듀엣 하모니', en: 'intimate male and female duet harmonies', category: 'vocal', group: '듀엣·합창' },
  { id: 'choir-backing', label: '풍성한 코러스 / 하모니', en: 'layered ethereal backing vocal harmonies', category: 'vocal', group: '듀엣·합창' },
  { id: 'gang-chant', label: '청춘 떼창 / 앤섬 챈트', en: 'anthemic crowd gang vocals, energetic sing-along chorus', category: 'vocal', group: '듀엣·합창', isTrend: true },
  { id: 'gospel-choir', label: '가스펠 파워 합창', en: 'rich soulful gospel choir harmonies', category: 'vocal', group: '듀엣·합창' },
];

export const TEXTURE_TAGS: CatalogTag[] = [
  { id: 'y2k-glossy', label: 'Y2K 글로시 팝 믹스', en: 'early 2000s glossy R&B pop mix, crisp sheen', category: 'texture', isTrend: true },
  { id: 'analog-tape', label: '아날로그 테이프 질감', en: 'warm analog tape saturation', category: 'texture' },
  { id: 'cassette-wobble', label: '카세트 테이프 워블', en: 'warped cassette tape flutter, nostalgic pitch drift', category: 'texture', isTrend: true },
  { id: 'lofi-warmth', label: '로우파이 웜톤', en: 'dusty lo-fi warmth, soft high-cut', category: 'texture' },
  { id: 'bedroom-raw', label: '베드룸 인디 날것 질감', en: 'raw intimate bedroom indie recording feel', category: 'texture', isTrend: true },
  { id: 'wall-of-sound', label: '슈게이즈 월 오브 사운드', en: 'dense wall-of-sound reverb-drenched mix', category: 'texture', isTrend: true },
  { id: 'club-sub-heavy', label: '클럽 딥 서브 & 사이드체인', en: 'club-ready heavy sub bass, tight sidechain pump', category: 'texture', isTrend: true },
  { id: 'dolby-wide', label: '3D 와이드 공간 음향', en: 'ultra-wide 3D spatial atmospheric soundstage', category: 'texture', isTrend: true },
  { id: 'spacious-reverb', label: '공간감 있는 리버브', en: 'spacious lush reverb, wide stereo', category: 'texture' },
  { id: 'intimate-dry', label: '친밀한 근접 마이킹', en: 'intimate close-mic recording, crisp detail', category: 'texture' },
  { id: 'minimal-space', label: '여백 중심 미니멀 편곡', en: 'sparse minimalist arrangement with breathing space', category: 'texture', isTrend: true },
  { id: 'retro-80s', label: '80년대 레트로 사운드', en: 'vintage 1980s glossy production', category: 'texture' },
  { id: 'golden-90s', label: '90년대 골든에라', en: '90s golden-era warm vinyl mix', category: 'texture' },
  { id: 'clean-modern', label: '선명한 현대 마스터링', en: 'clean modern studio master, punchy mix', category: 'texture' },
  { id: 'live-session', label: '라이브 세션 사운드', en: 'organic live studio session feel', category: 'texture' },
];

export const ALL_CATALOG_TAGS: CatalogTag[] = [
  ...GENRE_TAGS,
  ...INSTRUMENT_TAGS,
  ...MOOD_TAGS,
  ...VOCAL_TAGS,
  ...TEXTURE_TAGS,
];

export const MUSICAL_KEYS = [
  'C Major', 'A Minor', 'G Major', 'E Minor', 'D Major', 'B Minor',
  'F Major', 'D Minor', 'Bb Major', 'G Minor', 'Eb Major', 'C Minor',
  'Ab Major', 'F Minor', 'Db Major', 'F# Minor',
];

export const DEFAULT_PATCH: StudioPatch = {
  genres: ['jazz-hiphop'],
  instruments: ['rhodes-ep', 'upright-bass', 'boom-bap-drums', 'vinyl-crackle'],
  moods: ['late-night', 'chill'],
  vocals: ['melodic-rap'],
  textures: ['analog-tape'],
  bpm: 86,
  musicalKey: 'F Minor',
  energy: 'low',
  instrumental: false,
};

export interface StudioPreset {
  id: string;
  name: string;
  description: string;
  isTrend?: boolean;
  patch: StudioPatch;
}

export const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: 'y2k-ukg-kpop',
    name: 'Y2K 이지리스닝 UK 개러지',
    description: '2-Step 셔플 비트와 FM 벨이 어우러진 최신 트렌드 K-POP',
    isTrend: true,
    patch: {
      genres: ['uk-garage', 'alt-kpop'],
      instruments: ['ukg-shuffle', 'reese-bass', 'fm-bell', 'rhodes-ep', 'vocal-chops'],
      moods: ['y2k-nostalgia', 'breezy', 'playful-bouncy'],
      vocals: ['female-y2k'],
      textures: ['y2k-glossy', 'clean-modern'],
      bpm: 132,
      musicalKey: 'Eb Major',
      energy: 'medium',
      instrumental: false,
    },
  },
  {
    id: 'afro-sunset',
    name: '선셋 아프로비츠 & 아마피아노',
    description: '로그 드럼과 나일론 기타가 흐르는 노을 드라이브 그루브',
    isTrend: true,
    patch: {
      genres: ['afrobeats', 'rnb'],
      instruments: ['log-drum', 'nylon-guitar', 'rhodes-ep', 'dreamy-pad'],
      moods: ['sunset-drive', 'groovy', 'sensual'],
      vocals: ['male-rnb'],
      textures: ['clean-modern', 'dolby-wide'],
      bpm: 112,
      musicalKey: 'D Minor',
      energy: 'medium',
      instrumental: false,
    },
  },
  {
    id: 'shoegaze-youth',
    name: '아련한 청춘 슈게이즈 / 드림팝',
    description: '리버브 가득한 퍼즈 기타와 몽환적 보컬의 Z세대 밴드 사운드',
    isTrend: true,
    patch: {
      genres: ['shoegaze', 'indie-rock'],
      instruments: ['shoegaze-guitar', 'twinkly-guitar', 'dreamy-pad'],
      moods: ['bittersweet-youth', 'dreamy', 'main-character'],
      vocals: ['female-indie'],
      textures: ['wall-of-sound', 'analog-tape'],
      bpm: 118,
      musicalKey: 'E Major',
      energy: 'high',
      instrumental: false,
    },
  },
  {
    id: 'pluggnb-dawn',
    name: '새벽 몽환 플러그앤비 (Pluggnb)',
    description: '영롱한 벨 신스와 싱잉 랩이 어우러진 최신 새벽 힙합',
    isTrend: true,
    patch: {
      genres: ['pluggnb', 'rnb'],
      instruments: ['plugg-synth', 'fm-bell', '808-bass', 'dreamy-pad'],
      moods: ['late-night', 'liminal', 'dreamy'],
      vocals: ['singing-rap'],
      textures: ['dolby-wide', 'clean-modern'],
      bpm: 136,
      musicalKey: 'Db Major',
      energy: 'medium',
      instrumental: false,
    },
  },
  {
    id: 'dawn-jazz-hop',
    name: '새벽 2시 재즈 힙합',
    description: '로즈 피아노와 바이닐 노이즈가 흐르는 깊은 밤의 붐뱁 그루브',
    patch: {
      genres: ['jazz-hiphop', 'lofi'],
      instruments: ['rhodes-ep', 'saxophone', 'upright-bass', 'boom-bap-drums', 'vinyl-crackle'],
      moods: ['late-night', 'nostalgic', 'chill'],
      vocals: [],
      textures: ['analog-tape', 'lofi-warmth'],
      bpm: 84,
      musicalKey: 'F Minor',
      energy: 'low',
      instrumental: true,
    },
  },
  {
    id: 'comfort-ballad',
    name: '지친 하루를 위로하는 발라드',
    description: '피아노와 첼로 위에 담담하고 따뜻한 보컬이 번지는 힐링곡',
    patch: {
      genres: ['ballad', 'acoustic-folk'],
      instruments: ['warm-piano', 'cello', 'strings', 'acoustic-guitar'],
      moods: ['comforting', 'hopeful', 'melancholic'],
      vocals: ['female-soft'],
      textures: ['intimate-dry', 'spacious-reverb'],
      bpm: 72,
      musicalKey: 'G Major',
      energy: 'medium',
      instrumental: false,
    },
  },
  {
    id: 'seoul-city-pop',
    name: '한강 야경 시티팝',
    description: '청량한 80년대 신스와 그루비한 베이스가 어우러진 드라이브 트랙',
    patch: {
      genres: ['city-pop', 'pop'],
      instruments: ['analog-synth', 'funk-bass', 'jazz-guitar', 'rhodes-ep'],
      moods: ['midnight-city', 'breezy', 'groovy'],
      vocals: ['female-clear'],
      textures: ['retro-80s', 'clean-modern'],
      bpm: 110,
      musicalKey: 'Ab Major',
      energy: 'high',
      instrumental: false,
    },
  },
  {
    id: 'youth-band-anthem',
    name: '청춘 페스티벌 떼창 밴드',
    description: '청량한 일렉 기타와 떼창 코러스가 터지는 밴드 붐 앤섬',
    isTrend: true,
    patch: {
      genres: ['indie-rock', 'band-jrock'],
      instruments: ['electric-guitar', 'twinkly-guitar', 'warm-piano'],
      moods: ['main-character', 'euphoric', 'hopeful'],
      vocals: ['male-indie', 'gang-chant'],
      textures: ['live-session', 'clean-modern'],
      bpm: 148,
      musicalKey: 'D Major',
      energy: 'high',
      instrumental: false,
    },
  },
];

export const LYRIC_STYLE_OPTIONS: LyricStyleOption[] = [
  {
    id: 'direct',
    label: '직설적인 표현',
    en: 'direct, candid, plainspoken lyrics with zero ambiguity',
    hint: '돌려 말하지 않고 감정을 솔직하고 선명하게 전달',
  },
  {
    id: 'poetic',
    label: '시처럼 서정적인 표현',
    en: 'poetic, lyrical imagery with rich sensory metaphors and rhythm',
    hint: '빛·계절·숨결 등 감각적 이미지와 운율이 흐르는 시적 문체',
  },
  {
    id: 'conversational',
    label: '대화하듯 편안한 말투',
    en: 'natural conversational everyday tone as if speaking right beside the listener',
    hint: '옆에서 말을 건네듯 자연스러운 구어체와 일상 어휘',
  },
  {
    id: 'metaphorical',
    label: '은유·상징적 표현',
    en: 'layered symbolism and subtle visual metaphors leaving deep aftertaste',
    hint: '풍경과 사물에 감정을 빗대어 여운을 남기는 상징적 화법',
  },
  {
    id: 'storytelling',
    label: '영화 장면 같은 스토리텔링',
    en: 'cinematic narrative storytelling unfolding scene by scene',
    hint: '시간과 공간의 흐름 따라 한 편의 드라마처럼 전개',
  },
  {
    id: 'punchline',
    label: '라임·펀치라인 강조',
    en: 'sharp multi-syllable rhymes, rhythmic wordplay, and memorable punchlines',
    hint: '리듬감 있는 각운과 귀에 꽂히는 강렬한 한 줄',
  },
  {
    id: 'raw-confession',
    label: '거친 고백 / 날것의 감정',
    en: 'raw unfiltered emotional confession with gritty honesty',
    hint: '꾸밈없이 뜨겁고 솔직하게 내면을 토해내는 직구 화법',
  },
  {
    id: 'comfort-letter',
    label: '편지처럼 다정한 위로',
    en: 'warm comforting letter-like tone speaking gently to a tired heart',
    hint: '지친 마음을 조용히 어루만져 주는 따뜻한 편지체',
  },
  {
    id: 'witty-trendy',
    label: '위트·트렌디한 감각',
    en: 'witty modern phrasing, playful irony, and stylish contemporary word choices',
    hint: '재치 있는 비유와 요즘 감성의 세련된 표현',
  },
  {
    id: 'minimal-hook',
    label: '여백·반복 중심 미니멀',
    en: 'minimalist short phrases with spacious phrasing and hypnotic hook repetition',
    hint: '짧고 간결한 문장과 중독성 있는 리듬 여백 강조',
  },
];

export const VIBE_EXAMPLES: string[] = [
  '새벽 감성 째즈 힙합',
  '힘들어 하는 사람을 위로하는 따뜻한 피아노 발라드',
  'Y2K 이지리스닝 감성의 청량한 UK 개러지 팝',
  '노을 지는 해안도로에서 듣는 아프로비츠 드라이브',
  '아련한 여름 청춘이 떠오르는 몽환적인 슈게이즈 밴드',
  '비 오는 날 혼자 걷는 밤거리의 감성 로파이',
  '새벽 감성 싱잉랩이 어울리는 몽환적인 플러그앤비',
];

export function getTagById(id: string): CatalogTag | undefined {
  return ALL_CATALOG_TAGS.find((t) => t.id === id);
}

export function getTagLabels(ids: string[]): string[] {
  return ids
    .map((id) => getTagById(id)?.label)
    .filter((v): v is string => Boolean(v));
}

export function getTagEnglish(ids: string[]): string[] {
  return ids
    .map((id) => getTagById(id)?.en)
    .filter((v): v is string => Boolean(v));
}
