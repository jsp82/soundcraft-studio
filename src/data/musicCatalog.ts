import {
  CatalogTag,
  CustomSongSection,
  HitFormulaOption,
  LyricStyleOption,
  SongStructurePreset,
  StudioPatch,
} from '../types/music';

export const GENRE_TAGS: CatalogTag[] = [
  // 트렌드 & 클럽 / 일렉트로닉
  { id: 'uk-garage', label: 'UK 개러지 (2-Step)', en: 'UK garage, bouncy 2-step rhythm, crisp shuffled hi-hats', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '경쾌한 2스텝 셔플 리듬과 찹 보컬의 최신 팝·클럽 트렌드', defaultBpm: 132, defaultKey: 'F Minor' },
  { id: 'jersey-club', label: '저지 클럽', en: 'Jersey club, bouncy kick pattern, energetic club pop', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '통통 튀는 5연타 킥 리듬의 하이텐션 댄스 사운드', defaultBpm: 138, defaultKey: 'G Minor' },
  { id: 'afrobeats', label: '아프로비츠 / 아마피아노', en: 'Afrobeats, amapiano log drum groove, warm syncopated percussion', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '중독적인 로그 드럼과 따뜻하고 리드미컬한 글로벌 그루브', defaultBpm: 112, defaultKey: 'D Minor' },
  { id: 'dnb-liquid', label: '리퀴드 드럼앤베이스', en: 'liquid drum and bass, fast breakbeat, dreamy atmospheric pads', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '빠른 브레이크비트 위에 흐르는 몽환적이고 서정적인 멜로디', defaultBpm: 168, defaultKey: 'Eb Major' },
  { id: 'hyperpop', label: '하이퍼팝 / 글리치', en: 'hyperpop, maximalist glitch synths, futuristic kinetic pop', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '과감한 신스와 피치 이펙트가 돋보이는 실험적 미래 팝', defaultBpm: 146, defaultKey: 'C# Minor' },
  { id: 'phonk', label: '퐁크 / 브라질리언 퐁크', en: 'drift phonk, distorted 808 cowbell, aggressive dark bass', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '강렬한 카우벨 멜로디와 묵직한 디스토션 베이스의 숏폼 대세', defaultBpm: 130, defaultKey: 'F# Minor' },
  { id: 'french-house', label: '프렌치 하우스 / 누디스코', en: 'French house, nu-disco, filtered funk bassline, four-on-the-floor', category: 'genre', group: '트렌드·일렉', hint: '세련된 필터 디스코와 탄력 있는 4박자 댄스 그루브', defaultBpm: 122, defaultKey: 'A Minor' },
  { id: 'chill-house', label: '멜로딕 딥하우스', en: 'melodic deep house, sunset poolside groove, lush warm chords', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '노을·라운지 감성의 세련되고 부드러운 하우스 비트', defaultBpm: 120, defaultKey: 'C Minor' },
  { id: 'house-tech', label: '테크 하우스', en: 'groovy tech house, punchy club kick, hypnotic rolling bassline', category: 'genre', group: '트렌드·일렉', isTrend: true, hint: '탄탄한 킥과 최면적인 롤링 베이스의 페스티벌 클럽 사운드', defaultBpm: 126, defaultKey: 'G Minor' },
  { id: 'trance-melodic', label: '멜로딕 트랜스', en: 'euphoric melodic trance, soaring supersaw arpeggios, emotional drop', category: 'genre', group: '트렌드·일렉', hint: '벅차오르는 슈퍼소우 아르페지오와 황홀한 해방감의 드롭', defaultBpm: 136, defaultKey: 'A Minor' },
  { id: 'edm-synth', label: '신스웨이브 / EDM', en: 'melodic synthwave, neon retro-futuristic electronic', category: 'genre', group: '트렌드·일렉', hint: '80년대 네온 감성의 아날로그 신스와 몰입감 있는 드롭', defaultBpm: 126, defaultKey: 'F# Minor' },
  { id: 'vaporwave', label: '베이퍼웨이브 / 칠웨이브', en: 'nostalgic vaporwave, slowed dreamy retro synths, hazy VHS glow', category: 'genre', group: '트렌드·일렉', hint: '느리게 흐르는 VHS 레트로 신스와 몽롱한 향수', defaultBpm: 88, defaultKey: 'Eb Major' },
  { id: 'ambient-sleep', label: '앰비언트 / 사운드스케이프', en: 'ethereal ambient soundscape, floating drone pads, weightless calm', category: 'genre', group: '트렌드·일렉', hint: '명상·수면·집중을 위한 공간적이고 잔잔한 음향', defaultBpm: 64, defaultKey: 'C Major' },

  // 힙합 & R&B / 칠
  { id: 'lofi', label: '로파이 (Lo-fi)', en: 'lo-fi hip-hop, chillhop, dusty warm beats', category: 'genre', group: '힙합·R&B', hint: '차분한 비트와 따뜻한 테이프·바이닐 노이즈의 휴식 사운드', defaultBpm: 76, defaultKey: 'Eb Major' },
  { id: 'jazz-hiphop', label: '재즈 힙합', en: 'jazz hip-hop, soulful boom bap jazz', category: 'genre', group: '힙합·R&B', hint: '재즈 피아노·색소폰 화성과 부드러운 붐뱁 그루브의 조화', defaultBpm: 88, defaultKey: 'F Minor' },
  { id: 'pluggnb', label: '플러그앤비 (Pluggnb)', en: 'pluggnb, dreamy bell synths, smooth melodic R&B trap bounce', category: 'genre', group: '힙합·R&B', isTrend: true, hint: '몽환적 벨 신스와 감미로운 R&B 멜로디가 섞인 최신 힙합', defaultBpm: 136, defaultKey: 'Db Major' },
  { id: 'rage-trap', label: '레이지 / 멜로딕 트랩', en: 'melodic rage trap, futuristic wide synths, booming 808s', category: 'genre', group: '힙합·R&B', isTrend: true, hint: '웅장한 와이드 신스 리드와 강렬하게 터지는 808 트랩', defaultBpm: 142, defaultKey: 'G Minor' },
  { id: 'drill', label: 'UK / NY 드릴', en: 'dark UK drill, sliding 808 bass, syncopated snappy hi-hats', category: 'genre', group: '힙합·R&B', isTrend: true, hint: '미끄러지는 슬라이딩 808 베이스와 긴장감 넘치는 드릴 리듬', defaultBpm: 140, defaultKey: 'C Minor' },
  { id: 'hiphop', label: '힙합 / 붐뱁', en: 'classic boom bap hip-hop, crisp punchy drums', category: 'genre', group: '힙합·R&B', hint: '단단한 킥·스네어와 타이트한 랩 플로우 중심의 정통 힙합', defaultBpm: 94, defaultKey: 'C Minor' },
  { id: 'rnb', label: '얼터너티브 R&B / 소울', en: 'alternative R&B, neo-soul, silky late-night groove', category: 'genre', group: '힙합·R&B', hint: '감각적인 화성과 벨벳처럼 부드러운 새벽 보컬 무드', defaultBpm: 84, defaultKey: 'Db Major' },
  { id: 'gospel-soul', label: '모던 가스펠 소울', en: 'modern gospel soul, rich Hammond organ chords, uplifting groove', category: 'genre', group: '힙합·R&B', hint: '깊은 소울과 해먼드 오르간, 풍성한 합창 화음', defaultBpm: 82, defaultKey: 'Ab Major' },
  { id: 'blues-soul', label: '블루스 / 빈티지 소울', en: 'warm vintage blues soul, expressive guitar licks, deep groove', category: 'genre', group: '힙합·R&B', hint: '끈적한 기타 프레이즈와 깊은 감정의 올드스쿨 소울', defaultBpm: 78, defaultKey: 'E Minor' },

  // 팝 & K-POP / 글로벌
  { id: 'alt-kpop', label: '이지리스닝 Y2K K-POP', en: 'easy-listening Y2K K-pop, breezy nostalgic R&B pop groove', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '부담 없이 감기는 세련되고 청량한 최신 이지리스닝 K-POP', defaultBpm: 118, defaultKey: 'Eb Major' },
  { id: 'kpop', label: '퍼포먼스 K-POP', en: 'polished K-pop anthem, dynamic synth hooks, punchy chorus', category: 'genre', group: '팝·K-POP', hint: '화려한 구성 전개와 강렬한 후렴 훅이 돋보이는 타이틀곡 스타일', defaultBpm: 124, defaultKey: 'A Minor' },
  { id: 'k-indie-ballad', label: 'K-인디 감성 팝', en: 'Korean indie pop, warm acoustic-electric blend, heartfelt melody', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '담백한 보컬과 일상적 정서가 스며드는 한국 인디 팝 감성', defaultBpm: 96, defaultKey: 'G Major' },
  { id: 'pop', label: '모던 팝 (Pop)', en: 'modern radio pop, catchy melodic hook, crisp production', category: 'genre', group: '팝·K-POP', hint: '누구나 쉽게 흥얼거리는 세련되고 대중적인 팝 사운드', defaultBpm: 114, defaultKey: 'C Major' },
  { id: 'bedroom-pop', label: '베드룸 팝', en: 'bedroom pop, intimate lo-fi indie synth pop, warm nostalgic charm', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '방 안에서 녹음한 듯 포근하고 솔직한 로우파이 인디 팝', defaultBpm: 102, defaultKey: 'F Major' },
  { id: 'city-pop', label: '시티팝 (City Pop)', en: '80s Tokyo city pop, retro funk pop, glossy urban groove', category: 'genre', group: '팝·K-POP', hint: '도회적 야경과 청량한 80년대 신스·펑크 베이스 그루브', defaultBpm: 108, defaultKey: 'Ab Major' },
  { id: 'funk-disco', label: '펑크 / 리바이벌 디스코', en: 'modern disco funk, groovy slap bass, shimmering rhythm guitar', category: 'genre', group: '팝·K-POP', hint: '어깨가 절로 들썩이는 화려한 리듬 기타와 디스코 그루브', defaultBpm: 116, defaultKey: 'D Minor' },
  { id: 'latin-reggaeton', label: '라틴 팝 / 레게톤', en: 'modern Latin pop, reggaeton dembow rhythm, warm nylon guitar', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '관능적이고 탄력 있는 뎀보우 비트와 나일론 기타의 조합', defaultBpm: 98, defaultKey: 'B Minor' },
  { id: 'country-pop', label: '모던 컨트리 팝', en: 'modern country pop, bright acoustic strumming, warm storytelling', category: 'genre', group: '팝·K-POP', isTrend: true, hint: '탁 트인 도로를 달리는 듯한 밝은 어쿠스틱과 서사적 팝', defaultBpm: 104, defaultKey: 'G Major' },

  // 록 & 밴드 / 인디
  { id: 'shoegaze', label: '슈게이즈 / 드림팝', en: 'shoegaze, reverb-drenched fuzzy guitars, hazy dream pop', category: 'genre', group: '록·밴드', isTrend: true, hint: '몽환적인 기타 노이즈 벽과 아련하게 번지는 보컬 (Z세대 밴드 트렌드)', defaultBpm: 116, defaultKey: 'E Major' },
  { id: 'indie-rock', label: '인디 록 / 청춘 밴드', en: 'Korean indie rock, youthful bright band sound, soaring chorus', category: 'genre', group: '록·밴드', isTrend: true, hint: '벅차오르는 청춘 밴드 붐 감성과 생동감 있는 라이브 기타', defaultBpm: 122, defaultKey: 'D Major' },
  { id: 'band-jrock', label: 'J-ROCK / 애니송 밴드', en: 'energetic Japanese rock, fast melodic lead guitars, driving drums', category: 'genre', group: '록·밴드', isTrend: true, hint: '질주감 넘치는 리드 기타와 드라마틱한 전개', defaultBpm: 162, defaultKey: 'F# Minor' },
  { id: 'pop-punk', label: '팝 펑크 / Y2K 록', en: 'Y2K pop punk, crunchy power chords, anthemic youth energy', category: 'genre', group: '록·밴드', hint: '시원한 디스토션 파워코드와 폭발적인 청춘 에너지', defaultBpm: 154, defaultKey: 'A Major' },
  { id: 'math-rock', label: '매스록 / 미드웨스트 이모', en: 'twinkly Midwest emo, clean math rock guitar arpeggios, emotional indie', category: 'genre', group: '록·밴드', isTrend: true, hint: '영롱하게 반짝이는 클린 기타 아르페지오와 아련한 감성', defaultBpm: 128, defaultKey: 'G Major' },
  { id: 'post-rock', label: '포스트 록 / 앰비언트 록', en: 'cinematic post-rock, echoing delay guitars, slow emotional crescendo', category: 'genre', group: '록·밴드', hint: '고요한 딜레이 기타에서 거대한 파도처럼 터지는 서사적 크레센도', defaultBpm: 84, defaultKey: 'D Major' },

  // 발라드 & 어쿠스틱 / 재즈 / OST
  { id: 'ballad', label: '감성 발라드', en: 'Korean emotional ballad, expressive piano pop ballad', category: 'genre', group: '발라드·어쿠스틱', hint: '서정적 멜로디와 피아노·스트링이 어우러진 깊은 감정선', defaultBpm: 72, defaultKey: 'G Major' },
  { id: 'acoustic-folk', label: '어쿠스틱 포크', en: 'intimate indie folk, warm fingerpicked acoustic ballad', category: 'genre', group: '발라드·어쿠스틱', hint: '담백한 통기타 핑거피킹과 소박하고 따뜻한 여운', defaultBpm: 82, defaultKey: 'D Major' },
  { id: 'jazz', label: '스무스 / 모던 재즈', en: 'late night smooth jazz, contemporary jazz quartet', category: 'genre', group: '발라드·어쿠스틱', hint: '즉흥적 화성과 여유로운 스윙감이 흐르는 라운지 재즈', defaultBpm: 92, defaultKey: 'Bb Major' },
  { id: 'bossa', label: '보사노바 / 카페 재즈', en: 'bossa nova, soft Brazilian acoustic guitar jazz', category: 'genre', group: '발라드·어쿠스틱', hint: '나른한 오후 햇살 카페에 어울리는 브라질리언 어쿠스틱 리듬', defaultBpm: 104, defaultKey: 'F Major' },
  { id: 'classical-piano', label: '네오클래식 / 솔로 피아노', en: 'modern neoclassical piano, delicate chamber strings, intimate acoustic', category: 'genre', group: '발라드·어쿠스틱', hint: '섬세한 피아노 터치와 실내악 현악이 만드는 서정적 미학', defaultBpm: 70, defaultKey: 'A Minor' },
  { id: 'cinematic', label: '시네마틱 / 영화 OST', en: 'cinematic orchestral score, sweeping emotional film soundtrack', category: 'genre', group: '발라드·어쿠스틱', hint: '영화의 한 장면처럼 웅장하고 드라마틱한 오케스트라 사운드', defaultBpm: 78, defaultKey: 'D Minor' },
  { id: 'trot-retro', label: '뉴트로 / 90s 레트로 발라드', en: '90s Korean nostalgic retro pop ballad, warm vintage synths', category: 'genre', group: '발라드·어쿠스틱', hint: '90년대 카세트 감성과 향수를 자극하는 서정 멜로디', defaultBpm: 78, defaultKey: 'C Major' },
];

export const INSTRUMENT_TAGS: CatalogTag[] = [
  // 건반 & 신스
  { id: 'warm-piano', label: '따뜻한 그랜드 피아노', en: 'warm grand piano', category: 'instrument', group: '건반·신스', hint: '깊고 포근한 울림으로 발라드·서정곡의 중심을 잡아주는 피아노' },
  { id: 'rhodes-ep', label: '로즈 일렉 피아노', en: 'vintage Rhodes electric piano', category: 'instrument', group: '건반·신스', hint: '몽글몽글하고 부드러운 빈티지 일렉트릭 피아노 (로파이·R&B·재즈 핵심)' },
  { id: 'analog-synth', label: '아날로그 신스', en: 'warm analog synthesizer', category: 'instrument', group: '건반·신스', hint: '두툼하고 따뜻한 아날로그 신시사이저 리드 및 코드' },
  { id: 'synth-arp', label: '신스 아르페지오', en: 'shimmering pulsing synth arpeggio', category: 'instrument', group: '건반·신스', isTrend: true, hint: '반짝이며 빠르게 흐르는 아르페지오 신스로 속도감과 세련미 부여' },
  { id: 'dreamy-pad', label: '드림 앰비언트 패드', en: 'airy ambient synth pads', category: 'instrument', group: '건반·신스', hint: '배경을 구름처럼 폭신하고 몽환적으로 감싸는 공간 패드' },
  { id: 'fm-bell', label: 'Y2K FM 벨 / 차임', en: 'sparkling Y2K FM bell synth, glassy chime', category: 'instrument', group: '건반·신스', isTrend: true, hint: '유리구슬처럼 영롱한 2000년대 감성의 디지털 벨 신스' },
  { id: 'plugg-synth', label: '플러그 드림 신스', en: 'ethereal pluggnb synth leads and airy bells', category: 'instrument', group: '건반·신스', isTrend: true, hint: '플러그앤비 특유의 몽환적이고 맑은 리드·벨 사운드' },
  { id: 'hammond-organ', label: '해먼드 B3 오르간', en: 'warm soulful Hammond B3 organ', category: 'instrument', group: '건반·신스', hint: '풍성하고 소울풀한 울림의 빈티지 가스펠·재즈 오르간' },
  { id: 'acid-303', label: '애시드 303 신스', en: 'squelchy resonant 303 acid synth', category: 'instrument', group: '건반·신스', isTrend: true, hint: '톡톡 튀는 필터 공명감이 매력적인 클럽·일렉트로닉 신스' },
  { id: 'accordion', label: '아코디언', en: 'nostalgic Parisian accordion', category: 'instrument', group: '건반·신스', hint: '유럽 골목길과 향수를 불러일으키는 따뜻한 아코디언 선율' },

  // 기타 & 현악
  { id: 'acoustic-guitar', label: '어쿠스틱 통기타', en: 'fingerpicked acoustic guitar', category: 'instrument', group: '기타·현악', hint: '손끝의 따스함이 느껴지는 담백한 통기타 아르페지오·스트럼' },
  { id: 'nylon-guitar', label: '나일론 클래식 기타', en: 'warm Spanish nylon-string guitar', category: 'instrument', group: '기타·현악', isTrend: true, hint: '부드럽고 관능적인 음색의 나일론 기타 (보사노바·라틴·아프로비츠)' },
  { id: 'jazz-guitar', label: '재즈 클린 기타', en: 'mellow clean jazz guitar', category: 'instrument', group: '기타·현악', hint: '둥글고 차분한 톤의 할로우바디 재즈 기타 코드' },
  { id: 'electric-guitar', label: '일렉트릭 기타', en: 'expressive electric guitar', category: 'instrument', group: '기타·현악', hint: '밴드 사운드의 에너지를 이끄는 생동감 있는 일렉 기타 리프' },
  { id: 'shoegaze-guitar', label: '슈게이즈 퍼즈 기타', en: 'wall-of-sound shoegaze fuzz reverb guitar', category: 'instrument', group: '기타·현악', isTrend: true, hint: '짙은 리버브와 퍼즈로 몽환적 소리의 벽을 만드는 기타' },
  { id: 'twinkly-guitar', label: '영롱한 아르페지오 기타', en: 'bright twinkly math-rock clean electric guitar', category: 'instrument', group: '기타·현악', isTrend: true, hint: '맑고 청량하게 흩어지는 인디·매스록 클린 기타 멜로디' },
  { id: 'strings', label: '스트링 앙상블', en: 'lush orchestral strings', category: 'instrument', group: '기타·현악', hint: '곡의 감정을 웅장하고 드라마틱하게 밀어 올리는 현악단' },
  { id: 'violin-solo', label: '솔로 바이올린', en: 'expressive emotional solo violin', category: 'instrument', group: '기타·현악', hint: '애절하고 섬세한 선율로 귀를 사로잡는 독주 바이올린' },
  { id: 'cello', label: '솔로 첼로', en: 'emotional solo cello', category: 'instrument', group: '기타·현악', hint: '깊고 중후한 저음 울림으로 먹먹한 위로를 더하는 첼로' },
  { id: 'harp', label: '시네마틱 하프', en: 'shimmering harp arpeggios', category: 'instrument', group: '기타·현악', hint: '동화처럼 반짝이고 우아하게 흐르는 하프 아르페지오' },
  { id: 'gayageum', label: '가야금 (K-퓨전)', en: 'traditional Korean gayageum plucked strings', category: 'instrument', group: '기타·현악', isTrend: true, hint: '한국적 여운과 현대 비트가 어우러지는 가야금 현악' },

  // 베이스 & 드럼 / 비트
  { id: '808-bass', label: '808 서브 베이스', en: 'deep 808 sub bass', category: 'instrument', group: '베이스·드럼', hint: '가슴을 울리는 묵직한 힙합·트랩·R&B 핵심 저음 베이스' },
  { id: 'reese-bass', label: '리스 베이스 (DnB/UKG)', en: 'deep wobbling Reese synth bass', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '부드럽게 일렁이며 공간감을 채우는 UKG·드럼앤베이스 저음' },
  { id: 'log-drum', label: '아마피아노 로그 드럼', en: 'percussive amapiano log drum bass', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '통통 울리는 중독적인 타악기형 베이스 (아마피아노·아프로비츠)' },
  { id: 'electric-bass', label: '밴드 일렉 베이스', en: 'warm melodic electric bass guitar', category: 'instrument', group: '베이스·드럼', hint: '인디 록·팝 밴드의 리듬과 멜로디를 단단히 받치는 베이스 기타' },
  { id: 'upright-bass', label: '콘트라베이스', en: 'warm upright double bass', category: 'instrument', group: '베이스·드럼', hint: '어쿠스틱한 나무 울림의 재즈·재즈 힙합 워킹 베이스' },
  { id: 'funk-bass', label: '그루비 슬랩 베이스', en: 'groovy slap funk bassline', category: 'instrument', group: '베이스·드럼', hint: '탄력 있고 펑키하게 튀어 오르는 시티팝·디스코 베이스' },
  { id: 'ukg-shuffle', label: 'UKG 2-Step 셔플 드럼', en: 'syncopated UK garage 2-step hi-hats and crisp snare', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '엇박 스윙감이 살아있는 경쾌한 2스텝 하이햇·스네어 패턴' },
  { id: 'breakbeat-amen', label: '브레이크비트 드럼', en: 'crisp chopped breakbeat drums', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '잘게 쪼개진 빠른 속도감의 드럼앤베이스·Y2K 브레이크비트' },
  { id: 'boom-bap-drums', label: '붐뱁 / 로파이 드럼', en: 'dusty boom bap drums', category: 'instrument', group: '베이스·드럼', hint: '빈티지 샘플러 질감의 묵직하고 차분한 90년대 힙합 드럼' },
  { id: 'brush-drums', label: '브러시 재즈 드럼', en: 'soft brushed snare drums', category: 'instrument', group: '베이스·드럼', hint: '스네어를 부드럽게 쓸어내리는 카페·재즈 발라드 드럼' },
  { id: 'finger-snap', label: '핑거 스냅 / 핸드클랩', en: 'crisp rhythmic finger snaps and organic handclaps', category: 'instrument', group: '베이스·드럼', hint: '미니멀 R&B·어쿠스틱 팝에 친밀한 박자감을 더하는 손가락 튕김' },
  { id: 'janggu', label: '장구 / 국악 퍼커션', en: 'modern Korean janggu traditional percussion', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '웅장하고 독특한 장단 리듬을 더하는 K-퓨전 전통 타악' },
  { id: 'cowbell-808', label: '퐁크 808 카우벨', en: 'distorted 808 phonk cowbell melody', category: 'instrument', group: '베이스·드럼', isTrend: true, hint: '강렬하고 중독적인 금속성 멜로디의 드리프트 퐁크 시그니처' },

  // 관악 & 텍스처 / 앰비언스
  { id: 'saxophone', label: '재즈 색소폰', en: 'velvety tenor saxophone', category: 'instrument', group: '관악·특수', hint: '새벽 감성과 깊은 여운을 불어넣는 부드러운 테너 색소폰' },
  { id: 'muted-trumpet', label: '뮤트 트럼펫', en: 'soft muted trumpet', category: 'instrument', group: '관악·특수', hint: '약음기를 끼워 차분하고 고독하게 울리는 밤의 트럼펫' },
  { id: 'brass-section', label: '소울 브라스 섹션', en: 'punchy soulful brass horn section', category: 'instrument', group: '관악·특수', hint: '화려하고 에너제틱하게 터지는 펑크·소울·K-POP 금관 앙상블' },
  { id: 'flute', label: '몽환적 플루트', en: 'airy expressive flute', category: 'instrument', group: '관악·특수', hint: '맑고 가벼운 숨결처럼 공중에 떠다니는 플루트 멜로디' },
  { id: 'harmonica', label: '감성 하모니카', en: 'warm nostalgic blues harmonica', category: 'instrument', group: '관악·특수', hint: '포크·컨트리·블루스에 소박한 향수를 더하는 하모니카' },
  { id: 'marimba-vibe', label: '마림바 / 비브라폰', en: 'warm wooden marimba and dreamy vibraphone', category: 'instrument', group: '관악·특수', isTrend: true, hint: '부드러운 목재·금속 울림으로 청량하고 세련된 리듬감 연출' },
  { id: 'kalimba', label: '칼림바 / 오르골', en: 'delicate kalimba and music box plucks', category: 'instrument', group: '관악·특수', hint: '여리고 영롱한 음색으로 힐링·자장가·인트로에 어울리는 악기' },
  { id: 'steel-drum', label: '스틸 드럼 / 트로피컬', en: 'sunny Caribbean steel drums', category: 'instrument', group: '관악·특수', hint: '여름 바다와 휴양지 청량감을 한 번에 불러오는 트로피컬 타악' },
  { id: 'vocal-chops', label: '보컬 찹 샘플', en: 'rhythmic pitched vocal chop textures', category: 'instrument', group: '관악·특수', isTrend: true, hint: '목소리 조각을 리듬 악기처럼 잘라 배치하는 트렌디 팝·UKG 기법' },
  { id: 'sub-drop-fx', label: '시네마틱 라이저 / 드롭', en: 'atmospheric risers and deep sub impact drops', category: 'instrument', group: '관악·특수', isTrend: true, hint: '후렴 직전 긴장감을 극대화하고 묵직하게 터뜨리는 사운드 이펙트' },
  { id: 'vinyl-crackle', label: '바이닐 LP 노이즈', en: 'subtle warm vinyl crackle', category: 'instrument', group: '관악·특수', hint: 'LP판이 돌아가는 듯한 자글자글하고 아늑한 아날로그 질감' },
  { id: 'rain-ambience', label: '빗소리 앰비언스', en: 'gentle rain window ambience', category: 'instrument', group: '관악·특수', hint: '창밖으로 잔잔히 내리는 빗소리를 배경에 깔아 몰입감 상승' },
];

export const MOOD_TAGS: CatalogTag[] = [
  // 감성 & 시간대
  { id: 'late-night', label: '새벽 감성', en: 'late night introspective', category: 'mood', group: '감성·시간', hint: '모두가 잠든 깊은 밤, 조용히 내면을 들여다보는 차분한 정서' },
  { id: 'sunset-drive', label: '노을 드라이브', en: 'golden hour sunset drive, warm breeze', category: 'mood', group: '감성·시간', isTrend: true, hint: '해 질 녘 붉은 노을 아래 바람을 맞으며 달리는 황금빛 무드' },
  { id: 'midnight-city', label: '네온 야경 / 도시 밤', en: 'neon-lit midnight city, sleek urban glow', category: 'mood', group: '감성·시간', isTrend: true, hint: '화려한 도시 불빛과 세련된 야경이 어우러진 도회적 분위기' },
  { id: 'healing-morning', label: '상쾌한 아침 햇살', en: 'bright peaceful morning sunlight, gentle fresh start', category: 'mood', group: '감성·시간', isTrend: true, hint: '커튼 사이로 햇살이 드는 맑고 기분 좋은 아침의 시작' },
  { id: 'rainy-window', label: '비 오는 창가', en: 'cozy rainy day by the window, soft grey melancholy', category: 'mood', group: '감성·시간', hint: '빗방울 떨어지는 소리를 들으며 차 한 잔 마시는 아늑한 쓸쓸함' },
  { id: 'cozy-cafe', label: '포근한 오후 카페', en: 'cozy sunlit cafe afternoon, gentle warmth', category: 'mood', group: '감성·시간', hint: '나른한 오후 카페에서 흘러나오는 편안하고 기분 좋은 온기' },
  { id: 'y2k-nostalgia', label: 'Y2K 레트로 감성', en: 'Y2K nostalgic, early 2000s sentimental glow', category: 'mood', group: '감성·시간', isTrend: true, hint: '2000년대 초반 특유의 풋풋하고 반짝이는 레트로 팝 무드' },
  { id: 'bittersweet-youth', label: '아련한 청춘 / 여름날', en: 'bittersweet youth, nostalgic summer memories', category: 'mood', group: '감성·시간', isTrend: true, hint: '찬란해서 더 아련하게 기억되는 청춘과 여름의 한 페이지' },
  { id: 'nostalgic', label: '노스탤지어 / 추억', en: 'nostalgic sentimental', category: 'mood', group: '감성·시간', hint: '오래된 사진첩을 넘기듯 그리운 과거를 떠올리게 하는 향수' },

  // 위로 & 정서
  { id: 'comforting', label: '따뜻한 위로 / 힐링', en: 'warm comforting healing', category: 'mood', group: '위로·서정', hint: '지친 어깨를 말없이 감싸 안아주는 포근하고 다정한 치유감' },
  { id: 'melancholic', label: '쓸쓸함 / 아련함', en: 'bittersweet melancholic', category: 'mood', group: '위로·서정', hint: '과하게 슬프지 않으면서 가슴 한켠이 아릿하게 저며오는 정서' },
  { id: 'lonely-walk', label: '혼자 걷는 밤길', en: 'solitary quiet night walk, reflective solitude', category: 'mood', group: '위로·서정', hint: '이어폰을 끼고 홀로 골목을 걸으며 생각을 정리하는 고독감' },
  { id: 'heartbreak', label: '먹먹한 이별 / 여운', en: 'heartbroken, aching emotional resonance', category: 'mood', group: '위로·서정', hint: '이별 직후의 공허함과 오래 남는 깊은 감정의 파동' },
  { id: 'romantic', label: '로맨틱 / 설렘', en: 'intimate romantic tender', category: 'mood', group: '위로·서정', hint: '사랑에 빠진 순간의 두근거림과 다정하고 달콤한 온도' },
  { id: 'hopeful', label: '희망찬 / 벅차오르는', en: 'uplifting hopeful soaring', category: 'mood', group: '위로·서정', hint: '구름이 걷히고 새 내일이 열리는 듯한 가슴 벅찬 응원' },
  { id: 'main-character', label: '주인공 모먼트 / 벅참', en: 'main character energy, cinematic emotional euphoria', category: 'mood', group: '위로·서정', isTrend: true, hint: '영화 속 엔딩 크레딧 주인공이 된 듯한 압도적 벅차오름' },
  { id: 'meditative', label: '깊은 평온 / 명상', en: 'meditative serene, weightless tranquility', category: 'mood', group: '위로·서정', hint: '마음의 소음이 가라앉고 고요하게 숨 쉬는 평온한 상태' },

  // 무드 & 바이브
  { id: 'dreamy', label: '몽환적 / 드림팝', en: 'dreamy atmospheric ethereal', category: 'mood', group: '바이브·몽환', hint: '꿈속을 유영하는 듯 현실의 경계가 흐려지는 신비로운 공간감' },
  { id: 'liminal', label: '몽롱한 / 리미널', en: 'hazy liminal twilight, hypnotic drift', category: 'mood', group: '바이브·몽환', isTrend: true, hint: '새벽안개 속 텅 빈 공간처럼 기묘하고 몽롱하게 빠져드는 무드' },
  { id: 'mysterious', label: '신비로운 / 미스터리', en: 'mysterious enigmatic nocturnal aura', category: 'mood', group: '바이브·몽환', hint: '비밀을 품은 듯 호기심과 긴장감을 자극하는 오묘한 매력' },
  { id: 'chill', label: '차분한 / 칠한', en: 'laid-back chill relaxed', category: 'mood', group: '바이브·몽환', hint: '힘을 빼고 여유롭게 리듬에 몸을 맡기는 편안한 그루브' },
  { id: 'groovy', label: '그루비 / 세련된', en: 'stylish groovy smooth', category: 'mood', group: '바이브·몽환', hint: '고개가 자연스럽게 끄덕여지는 감각적이고 스타일리시한 리듬' },
  { id: 'sensual', label: '관능적 / 딥 무드', en: 'sensual slow-burn, velvety seductive mood', category: 'mood', group: '바이브·몽환', isTrend: true, hint: '낮은 조명 아래 깊고 매혹적으로 스며드는 슬로우 번 무드' },
  { id: 'hypnotic', label: '중독적 / 최면적', en: 'hypnotic entrancing groove', category: 'mood', group: '바이브·몽환', isTrend: true, hint: '반복되는 비트와 훅에 자연스럽게 빠져드는 강한 중독성' },
  { id: 'breezy', label: '청량한 / 산뜻한', en: 'breezy refreshing sunlit', category: 'mood', group: '바이브·몽환', hint: '시원한 바람과 탄산수처럼 맑고 경쾌하게 터지는 청량감' },
  { id: 'playful-bouncy', label: '통통 튀는 / 키치한', en: 'playful bouncy, kitschy witty charm', category: 'mood', group: '바이브·몽환', isTrend: true, hint: '장난스럽고 재치 있게 통통 튀어 오르는 밝은 매력' },

  // 에너지 & 임팩트
  { id: 'energetic', label: '에너제틱 / 질주감', en: 'energetic driving anthemic', category: 'mood', group: '에너지·강렬', hint: '심장 박동을 끌어올리며 앞을 향해 힘차게 달리는 추진력' },
  { id: 'euphoric', label: '황홀한 / 해방감', en: 'euphoric liberating ecstatic release', category: 'mood', group: '에너지·강렬', isTrend: true, hint: '모든 답답함이 한순간에 날아가는 듯한 짜릿한 해방감' },
  { id: 'passionate', label: '뜨거운 열정 / 절절함', en: 'passionate fiery heartfelt intensity', category: 'mood', group: '에너지·강렬', hint: '숨기지 않고 뜨겁게 타오르는 강렬하고 진한 감정 에너지' },
  { id: 'festive-party', label: '페스티벌 / 파티 분위기', en: 'festive upbeat party celebration energy', category: 'mood', group: '에너지·강렬', hint: '여름 페스티벌과 환호성 속에서 다 함께 즐기는 들뜬 분위기' },
  { id: 'dark-moody', label: '다크 / 시크한', en: 'dark moody cinematic tension', category: 'mood', group: '에너지·강렬', hint: '차갑고 묵직한 카리스마가 느껴지는 어둡고 세련된 긴장감' },
  { id: 'rebellious', label: '반항적 / 거침없는', en: 'rebellious edgy unapologetic attitude', category: 'mood', group: '에너지·강렬', isTrend: true, hint: '규칙을 깨뜨리는 거침없고 당당한 록·힙합 태도' },
  { id: 'cyber-futuristic', label: '사이버 / 미래지향적', en: 'futuristic sci-fi neon, sleek cybernetic', category: 'mood', group: '에너지·강렬', isTrend: true, hint: '사이버펑크 네온 도시와 미래 테크 감성의 날카로운 세련미' },
  { id: 'epic-heroic', label: '웅장한 / 서사적', en: 'epic heroic, grand dramatic climax', category: 'mood', group: '에너지·강렬', hint: '대서사시의 클라이맥스처럼 장대하고 압도적인 스케일' },
];

export const VOCAL_TAGS: CatalogTag[] = [
  // 여성 보컬
  { id: 'female-y2k', label: '여성 Y2K 이지리스닝', en: 'effortless Y2K cool female pop vocals, soft smooth tone', category: 'vocal', group: '여성 보컬', isTrend: true, hint: '힘을 뺀 듯 자연스럽고 쿨하게 흐르는 최신 걸그룹·팝 음색' },
  { id: 'female-soft', label: '여성 감성 보컬', en: 'warm intimate female vocals', category: 'vocal', group: '여성 보컬', hint: '귀 가까이에서 다정하게 노래하듯 따뜻하고 섬세한 여성 보컬' },
  { id: 'female-clear', label: '여성 청아한 보컬', en: 'crystal clear expressive female vocals', category: 'vocal', group: '여성 보컬', hint: '유리처럼 맑고 투명하며 음정이 또렷하게 뻗는 청량한 음색' },
  { id: 'female-whisper', label: '속삭이는 에어리 보컬', en: 'breathy whispered airy female vocals', category: 'vocal', group: '여성 보컬', hint: '공기 반 소리 반으로 나긋하게 속삭이는 새벽·로파이 감성' },
  { id: 'female-indie', label: '여성 몽환 인디 보컬', en: 'hazy dreamy shoegaze indie female vocals, soft reverb', category: 'vocal', group: '여성 보컬', isTrend: true, hint: '리버브에 부드럽게 스며드는 몽환적 슈게이즈·드림팝 보컬' },
  { id: 'female-jazz', label: '여성 스모키 재즈 보컬', en: 'smoky velvety jazz lounge female vocals', category: 'vocal', group: '여성 보컬', hint: '재즈 바의 깊은 밤처럼 농밀하고 여유로운 중저음 음색' },
  { id: 'female-soul-diva', label: '여성 소울풀 R&B 디바', en: 'rich soulful R&B diva vocals with expressive runs', category: 'vocal', group: '여성 보컬', isTrend: true, hint: '화려한 기교와 깊은 그루브가 살아있는 R&B·네오소울 보컬' },
  { id: 'female-cute-pop', label: '여성 상큼·발랄 팝 보컬', en: 'bright playful sweet pop female vocals', category: 'vocal', group: '여성 보컬', hint: '통통 튀는 에너지와 사랑스럽고 경쾌한 톤의 팝 보컬' },
  { id: 'female-power', label: '여성 파워풀 벨팅', en: 'powerful soulful female belting vocals', category: 'vocal', group: '여성 보컬', hint: '후렴에서 시원하게 폭발하는 압도적 성량과 고음 벨팅' },
  { id: 'ethereal-soprano', label: '몽환적 소프라노 / 성악풍', en: 'ethereal celestial soprano vocals, cinematic echo', category: 'vocal', group: '여성 보컬', hint: '영화 OST·앰비언트에 신비로움을 더하는 천상의 하이 소프라노' },

  // 남성 보컬
  { id: 'male-warm', label: '남성 담백한 보컬', en: 'warm gentle male vocals', category: 'vocal', group: '남성 보컬', hint: '과한 기교 없이 진심을 담담히 전하는 따뜻한 남성 보컬' },
  { id: 'male-sweet-ballad', label: '남성 감미로운 발라드', en: 'silky tender emotional Korean ballad male vocals', category: 'vocal', group: '남성 보컬', hint: '섬세한 강약 조절과 깊은 호소력의 정통 감성 발라드 음색' },
  { id: 'male-indie', label: '남성 청량 밴드 보컬', en: 'youthful soaring indie rock male vocals', category: 'vocal', group: '남성 보컬', isTrend: true, hint: '시원하게 뻗어 올라가는 청춘 밴드·J-ROCK 스타일 보컬' },
  { id: 'male-husky', label: '남성 허스키 보컬', en: 'raspy husky emotional male vocals', category: 'vocal', group: '남성 보컬', hint: '거칠고 긁히는 듯한 매력으로 애절함과 짙은 여운을 남기는 음색' },
  { id: 'male-rnb', label: '소울풀 R&B 팔세토', en: 'smooth R&B falsetto vocals', category: 'vocal', group: '남성 보컬', hint: '진성과 가성을 유연하게 오가는 세련된 어반 R&B 보컬' },
  { id: 'male-falsetto', label: '남성 미성 / 소프트 하이톤', en: 'delicate airy high-register male vocals', category: 'vocal', group: '남성 보컬', isTrend: true, hint: '여리고 맑은 하이톤으로 아련하고 트렌디한 무드를 만드는 미성' },
  { id: 'male-baritone', label: '남성 깊은 저음 바리톤', en: 'deep resonant warm baritone male vocals', category: 'vocal', group: '남성 보컬', hint: '동굴처럼 낮고 묵직한 울림으로 안정감과 카리스마를 주는 저음' },
  { id: 'male-rock-shout', label: '남성 파워 록 / 샤우팅', en: 'gritty powerful alternative rock male vocals with passionate grit', category: 'vocal', group: '남성 보컬', hint: '강렬한 기타 사운드를 뚫고 나오는 거칠고 폭발적인 록 보컬' },

  // 랩 & 트렌드 이펙트
  { id: 'melodic-rap', label: '멜로딕 랩', en: 'laid-back melodic rap flow', category: 'vocal', group: '랩·이펙트', hint: '노래와 랩의 경계를 부드럽게 넘나드는 감각적인 플로우' },
  { id: 'singing-rap', label: '싱잉 랩 / 이모 트랩', en: 'emotional auto-tuned singing rap, melodic trap cadence', category: 'vocal', group: '랩·이펙트', isTrend: true, hint: '오토튠 질감과 애절한 멜로디가 어우러진 최신 힙합·플러그앤비' },
  { id: 'tight-rap', label: '타이트 붐뱁 랩', en: 'crisp rhythmic hip-hop rap vocals', category: 'vocal', group: '랩·이펙트', hint: '정확한 딕션과 쫀득한 박자감으로 비트를 찢는 정통 랩' },
  { id: 'hyper-pitched', label: '하이퍼팝 피치업 보컬', en: 'pitched-up hyperpop vocal effects, sleek glitch autotune', category: 'vocal', group: '랩·이펙트', isTrend: true, hint: '음정을 높이고 글리치 이펙트를 입힌 미래적·키치 보컬' },
  { id: 'vocoder-talkbox', label: '보코더 / 토크박스', en: 'funky retro vocoder and talkbox vocals', category: 'vocal', group: '랩·이펙트', isTrend: true, hint: '신디사이저처럼 울리는 펑키·시티팝·프렌치하우스 시그니처 보컬' },
  { id: 'whisper-asmr', label: '초근접 속삭임 (ASMR)', en: 'ultra-close whispered intimate ASMR-like vocals', category: 'vocal', group: '랩·이펙트', isTrend: true, hint: '바로 귀 옆에서 숨결까지 들릴 듯한 극강의 친밀한 속삭임' },
  { id: 'spoken-narration', label: '감성 낭독 / 내레이션', en: 'intimate poetic spoken word narration', category: 'vocal', group: '랩·이펙트', hint: '시를 읊거나 편지를 읽어주듯 담백하게 흐르는 나레이션 스타일' },

  // 듀엣 & 합창
  { id: 'duet', label: '남녀 듀엣 하모니', en: 'intimate male and female duet harmonies', category: 'vocal', group: '듀엣·합창', hint: '남녀 보컬이 대화를 주고받듯 어우러지는 로맨틱·서사 하모니' },
  { id: 'kpop-group-harmony', label: 'K-POP 그룹 레이어드 보컬', en: 'polished K-pop group vocals with tight multi-part harmonies', category: 'vocal', group: '듀엣·합창', isTrend: true, hint: '여러 음색이 파트를 나누고 후렴에서 풍성하게 겹쳐지는 아이돌 보컬' },
  { id: 'choir-backing', label: '풍성한 코러스 / 하모니', en: 'layered ethereal backing vocal harmonies', category: 'vocal', group: '듀엣·합창', hint: '리드 보컬 뒤를 따뜻하고 입체적으로 받쳐주는 다층 화음' },
  { id: 'gang-chant', label: '청춘 떼창 / 앤섬 챈트', en: 'anthemic crowd gang vocals, energetic sing-along chorus', category: 'vocal', group: '듀엣·합창', isTrend: true, hint: '페스티벌 관객들이 함께 외치는 듯한 벅차고 뜨거운 떼창 구간' },
  { id: 'gospel-choir', label: '가스펠 파워 합창', en: 'rich soulful gospel choir harmonies', category: 'vocal', group: '듀엣·합창', hint: '가슴을 울리는 장엄하고 깊은 소울의 가스펠 성가대 화음' },
];

export const TEXTURE_TAGS: CatalogTag[] = [
  { id: 'y2k-glossy', label: 'Y2K 글로시 팝 믹스', en: 'early 2000s glossy R&B pop mix, crisp sheen', category: 'texture', isTrend: true, hint: '2000년대 팝 특유의 매끈하고 반짝이는 고음질 R&B 마스터링' },
  { id: 'analog-tape', label: '아날로그 테이프 질감', en: 'warm analog tape saturation', category: 'texture', hint: '부드러운 배음과 따뜻한 온기가 감도는 아날로그 릴 테이프 질감' },
  { id: 'cassette-wobble', label: '카세트 테이프 워블', en: 'warped cassette tape flutter, nostalgic pitch drift', category: 'texture', isTrend: true, hint: '미세하게 음정이 흔들리는 낡은 카세트 특유의 아련한 노스탤지어' },
  { id: 'lofi-warmth', label: '로우파이 웜톤', en: 'dusty lo-fi warmth, soft high-cut', category: 'texture', hint: '날카로운 고음을 부드럽게 눌러 눈과 귀가 편안한 포근한 톤' },
  { id: 'vinyl-dusty-mono', label: '올드 바이닐 모노 질감', en: 'vintage dusty mono vinyl sample aesthetic', category: 'texture', hint: '오래된 재즈 LP에서 샘플링한 듯한 빈티지하고 응축된 음색' },
  { id: 'bedroom-raw', label: '베드룸 인디 날것 질감', en: 'raw intimate bedroom indie recording feel', category: 'texture', isTrend: true, hint: '꾸미지 않은 홈레코딩 특유의 솔직하고 가까운 인디 감성' },
  { id: 'wall-of-sound', label: '슈게이즈 월 오브 사운드', en: 'dense wall-of-sound reverb-drenched mix', category: 'texture', isTrend: true, hint: '악기와 리버브가 거대한 소리의 장막처럼 겹쳐지는 몽환적 믹스' },
  { id: 'club-sub-heavy', label: '클럽 딥 서브 & 사이드체인', en: 'club-ready heavy sub bass, tight sidechain pump', category: 'texture', isTrend: true, hint: '킥에 맞춰 울렁이는 사이드체인과 묵직한 클럽용 서브 베이스' },
  { id: 'dolby-wide', label: '3D 와이드 공간 음향', en: 'ultra-wide 3D spatial atmospheric soundstage', category: 'texture', isTrend: true, hint: '좌우 앞뒤로 넓게 펼쳐져 이어폰 몰입감을 극대화하는 입체 음향' },
  { id: 'arena-stadium', label: '스타디움 라이브 공간감', en: 'massive arena concert hall reverb, anthemic live scale', category: 'texture', hint: '대형 공연장에서 울려 퍼지는 듯한 시원하고 웅장한 스케일' },
  { id: 'spacious-reverb', label: '공간감 있는 리버브', en: 'spacious lush reverb, wide stereo', category: 'texture', hint: '소리의 잔향이 우아하고 길게 번지는 몽환적·서정적 공간감' },
  { id: 'intimate-dry', label: '친밀한 근접 마이킹', en: 'intimate close-mic recording, crisp detail', category: 'texture', hint: '울림을 줄이고 악기·목소리의 숨결을 바로 앞에서 듣는 듯한 디테일' },
  { id: 'minimal-space', label: '여백 중심 미니멀 편곡', en: 'sparse minimalist arrangement with breathing space', category: 'texture', isTrend: true, hint: '악기를 적게 써서 음표 사이의 고요한 여백과 긴장감을 살린 구성' },
  { id: 'ambient-underwater', label: '물속에 잠긴 로우패스 필터', en: 'muffled underwater low-pass filter ambience, dreamy haze', category: 'texture', isTrend: true, hint: '물속에 잠긴 듯 몽롱하고 아득하게 들리는 감각적 필터 효과' },
  { id: 'retro-80s', label: '80년대 레트로 사운드', en: 'vintage 1980s glossy production', category: 'texture', hint: '게이트 리버브 스네어와 화려한 신스가 돋보이는 80s 프로덕션' },
  { id: 'golden-90s', label: '90년대 골든에라', en: '90s golden-era warm vinyl mix', category: 'texture', hint: '90년대 힙합·R&B 전성기의 묵직하고 따뜻한 샘플링 믹스' },
  { id: 'crispy-hi-fi', label: '초선명 하이파이 클린', en: 'ultra-crisp hi-fi audiophile clarity, sparkling transients', category: 'texture', isTrend: true, hint: '모든 악기의 윤곽이 칼같이 선명하게 분리되는 최상급 하이파이 믹스' },
  { id: 'clean-modern', label: '선명한 현대 마스터링', en: 'clean modern studio master, punchy mix', category: 'texture', hint: '음원 스트리밍 차트에 바로 올려도 손색없는 밸런스 잡힌 현대 마스터' },
  { id: 'live-session', label: '라이브 세션 사운드', en: 'organic live studio session feel', category: 'texture', hint: '연주자들이 한 공간에서 호흡을 맞추며 녹음한 생동감 있는 사운드' },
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

export const EMPTY_PATCH: StudioPatch = {
  genres: [],
  instruments: [],
  moods: [],
  vocals: [],
  textures: [],
  bpm: 92,
  musicalKey: 'C Major',
  energy: 'medium',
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
    id: 'cinematic-visual',
    label: '시네마틱 장면 묘사',
    en: 'visual film-still phrasing highlighting lighting, camera movement, and atmosphere',
    hint: '영화 스틸컷처럼 빛·구도·움직임을 눈앞에 그려주는 문체',
  },
  {
    id: 'diary-monologue',
    label: '일기장 같은 독백체',
    en: 'intimate diary-like internal monologue full of quiet self-reflection',
    hint: '혼자 속으로 되뇌듯 담담하게 털어놓는 내면 독백',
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
    id: 'dreamy-abstract',
    label: '몽환·초현실적 표현',
    en: 'dreamy surreal hazy imagery floating between dream and reality',
    hint: '꿈과 현실의 경계처럼 흐릿하고 몽롱한 이미지 전개',
  },
  {
    id: 'retro-analog',
    label: '아날로그·90s 감성체',
    en: 'nostalgic 90s analog sentiment evoking cassette tapes, payphones, and handwritten notes',
    hint: '카세트·손편지·오래된 골목 같은 아날로그 향수와 여운',
  },
  {
    id: 'minimal-dry',
    label: '건조하고 담백한 절제체',
    en: 'understated dry minimalism conveying deep emotion through restrained words',
    hint: '과장된 감정 없이 절제된 단어로 깊은 여운을 남김',
  },
  {
    id: 'warm-folk',
    label: '소박한 일상 포크체',
    en: 'humble everyday folk lyricism celebrating small warm moments of daily life',
    hint: '산책·계절·따뜻한 식탁 같은 소소한 일상의 온기',
  },
  {
    id: 'fierce-swagger',
    label: '당당한 자신감 / 스웨그',
    en: 'bold unapologetic confidence, charismatic swagger, and self-assured attitude',
    hint: '눈치 보지 않는 에너지와 당당하고 카리스마 있는 태도',
  },
  {
    id: 'dramatic-epic',
    label: '극적·서사적 고조체',
    en: 'grand dramatic phrasing with destiny, storms, and sweeping emotional stakes',
    hint: '운명·약속·폭풍 같은 장대한 감정선과 드라마틱한 어휘',
  },
  {
    id: 'witty-trendy',
    label: '위트·트렌디한 감각',
    en: 'witty modern phrasing, playful irony, and stylish contemporary word choices',
    hint: '재치 있는 비유와 요즘 감성의 세련된 표현',
  },
  {
    id: 'playful-kitsch',
    label: '키치·발랄한 팝 감성',
    en: 'bubbly kitschy playful pop wordplay with bright bouncy rhythm',
    hint: '통통 튀는 리듬감과 귀엽고 톡톡 튀는 표현',
  },
  {
    id: 'minimal-hook',
    label: '여백·반복 중심 미니멀',
    en: 'minimalist short phrases with spacious phrasing and hypnotic hook repetition',
    hint: '짧고 간결한 문장과 중독성 있는 리듬 여백 강조',
  },
];

export const LYRIC_TECHNIQUE_OPTIONS: LyricStyleOption[] = [
  {
    id: 'rhyme-heavy',
    label: '라임·각운 극대화',
    en: 'tight internal rhymes and multi-syllable end rhymes',
    hint: '말맛과 리듬감이 살아나는 촘촘한 라임 배치',
  },
  {
    id: 'punchline',
    label: '강렬한 펀치라인',
    en: 'memorable punchlines and sharp unexpected turns',
    hint: '한 번 들으면 잊히지 않는 임팩트 있는 핵심 문장',
  },
  {
    id: 'sensory-detail',
    label: '오감 디테일 (색·온도·향기)',
    en: 'vivid sensory details of color, temperature, sound, and scent',
    hint: '시각·촉각·청각 이미지를 촘촘히 녹여 현장감 강화',
  },
  {
    id: 'time-place',
    label: '구체적 시간·장소 묘사',
    en: 'specific timestamps, street names, and everyday scenes',
    hint: '새벽 2시, 2호선 창가, 식은 커피 등 구체적 장면 삽입',
  },
  {
    id: 'metaphor-nature',
    label: '자연·날씨 은유 (비·바람·계절)',
    en: 'projecting inner feelings onto weather, rain, wind, sea, and shifting seasons',
    hint: '감정을 비, 노을, 눈, 파도 등 자연 현상에 투영',
  },
  {
    id: 'contrast-paradox',
    label: '대조·역설 표현',
    en: 'emotional contrast and poetic paradox (light vs shadow, smile vs ache)',
    hint: '빛과 어둠, 웃음과 아픔처럼 대비되는 이미지로 감정 극대화',
  },
  {
    id: 'bookend-arc',
    label: '수미상관 (처음과 끝 연결)',
    en: 'bookend motif connecting the opening line with a transformed closing echo',
    hint: '도입부 이미지를 아웃트로에서 새로운 의미로 되돌려 여운 완성',
  },
  {
    id: 'gradual-climax',
    label: '점층적 감정 고조',
    en: 'escalating emotional crescendo building phrase by phrase toward climax',
    hint: '같은 모티브나 감정을 점점 강하게 쌓아 올려 클라이맥스 형성',
  },
  {
    id: 'question-plea',
    label: '질문·호소형 문장',
    en: 'rhetorical questions and heartfelt direct appeals',
    hint: '"괜찮아?", "기억해?" 같은 질문으로 청자의 감정을 끌어당김',
  },
  {
    id: 'dialogue-quote',
    label: '실제 대사 인용 ("...")',
    en: 'quoting realistic spoken dialogue lines inside the lyrics for vivid drama',
    hint: '"잘 지내?", "가지 마" 같은 직접 화법 대사로 몰입감 상승',
  },
  {
    id: 'onomatopoeia',
    label: '의성어·의태어 리듬감',
    en: 'playful sound-symbolic words and rhythmic onomatopoeia enhancing groove',
    hint: '사각사각, 톡톡, 두근두근 등 소리와 움직임으로 리듬 살리기',
  },
  {
    id: 'short-breath',
    label: '짧은 호흡·끊어치기',
    en: 'short staccato lines with deliberate pauses and rhythmic breathing room',
    hint: '한 줄을 짧게 끊어 그루브와 보컬 여백을 강조하는 리듬 배치',
  },
  {
    id: 'english-hook',
    label: '영어 훅 포인트 믹스',
    en: 'weaving crisp, memorable English hook phrases naturally into Korean lyrics',
    hint: '한국어 서사 속에 귀에 꽂히는 짧은 영어 핵심 구절 배치',
  },
  {
    id: 'adlib-backing',
    label: '애드리브·추임새 괄호 연출',
    en: 'expressive parenthetical vocal ad-libs and backing echoes like (yeah), (oh~)',
    hint: '(yeah), (oh~), (stay with me) 등 보컬 호흡·코러스 연출 삽입',
  },
  {
    id: 'chant-hook',
    label: '중독성 있는 훅 반복',
    en: 'catchy rhythmic chant and earworm melodic hook repetition',
    hint: '따라 부르기 쉬운 짧은 리듬 프레이즈를 반복해 중독성 극대화',
  },
  {
    id: 'call-response',
    label: '주고받기 / 떼창 유도',
    en: 'interactive call-and-response lines built for live sing-along energy',
    hint: '리드 보컬과 코러스·관객이 주고받는 콜앤리스폰스 구성',
  },
];

export interface StructurePresetMeta {
  value: SongStructurePreset;
  label: string;
  summary: string;
  bestFor: string;
  createSections: () => CustomSongSection[];
}

export const STRUCTURE_PRESET_METAS: StructurePresetMeta[] = [
  {
    value: 'standard',
    label: '스탠다드 풀곡',
    summary:
      '대중음악 표준 풀곡 전개이며, 마지막 코러스는 1차 코러스와 다른 변주 가사로 작성되고 직후에 간주가 이어집니다.',
    bestFor: '팝 · K-POP · 로파이 · 인디 록 · R&B',
    createSections: () => [
      { uid: 'std-1', kind: 'intro', name: 'Intro', tag: '[Intro]', includeLyrics: false, lineCount: 2, barCount: 4, role: '장르 대표 악기와 분위기로 곡의 문을 엽니다.', energy: 1 },
      { uid: 'std-2', kind: 'verse', name: 'Verse 1', tag: '[Verse 1]', includeLyrics: true, lineCount: 4, barCount: 8, role: '주제와 장면을 담백하게 소개하며 이야기를 시작합니다.', energy: 2 },
      { uid: 'std-3', kind: 'pre-chorus', name: 'Pre-Chorus', tag: '[Pre-Chorus]', includeLyrics: true, lineCount: 3, barCount: 4, role: '후렴 직전 멜로디와 긴장감을 부드럽게 끌어올립니다.', energy: 3 },
      { uid: 'std-4', kind: 'chorus', name: 'Chorus 1', tag: '[Chorus]', includeLyrics: true, lineCount: 4, barCount: 8, role: '곡의 핵심 메시지와 가장 기억에 남는 메인 훅이 터집니다.', energy: 4, accent: true },
      { uid: 'std-5', kind: 'verse', name: 'Verse 2', tag: '[Verse 2]', includeLyrics: true, lineCount: 4, barCount: 8, role: '시간의 변화나 심화된 감정으로 서사를 확장합니다.', energy: 2 },
      { uid: 'std-6', kind: 'bridge', name: 'Bridge', tag: '[Bridge]', includeLyrics: true, lineCount: 4, barCount: 8, role: '화성과 리듬에 변주를 주어 단조로움을 깨뜨립니다.', energy: 3 },
      { uid: 'std-7', kind: 'final-chorus', name: 'Final Chorus', tag: '[Final Chorus - Evolved Variation]', includeLyrics: true, lineCount: 4, barCount: 8, role: '1차 코러스와 다른 새로운 변주 가사로 감정을 확장해 정점을 찍습니다.', energy: 5, accent: true },
      { uid: 'std-8', kind: 'interlude', name: 'Interlude', tag: '[Instrumental Interlude]', includeLyrics: false, lineCount: 0, barCount: 8, role: '2번째 코러스 직후 보컬 없이 장르 대표 악기 솔로로 여운을 확장합니다.', energy: 3 },
      { uid: 'std-9', kind: 'outro', name: 'Outro', tag: '[Outro]', includeLyrics: true, lineCount: 3, barCount: 4, role: '잔잔한 여운과 페이드아웃으로 마무리합니다.', energy: 1 },
    ],
  },
  {
    value: 'ballad-arc',
    label: '기승전결 발라드',
    summary:
      '절제된 1절에서 시작해 1차와 다른 새로운 클라이맥스 변주 코러스로 폭발한 뒤, 깊은 간주로 여운을 남기는 서사형입니다.',
    bestFor: '감성 발라드 · 어쿠스틱 포크 · 시네마틱 OST',
    createSections: () => [
      { uid: 'bal-1', kind: 'intro', name: 'Intro', tag: '[Intro - Solo Piano]', includeLyrics: false, lineCount: 2, barCount: 4, role: '피아노·스트링 등 여백 있는 사운드로 정서를 깔아줍니다.', energy: 1 },
      { uid: 'bal-2', kind: 'verse', name: 'Verse 1', tag: '[Verse 1 - Soft & Intimate]', includeLyrics: true, lineCount: 4, barCount: 8, role: '속삭이듯 친밀하고 담담한 톤으로 이야기를 꺼냅니다.', energy: 1 },
      { uid: 'bal-3', kind: 'pre-chorus', name: 'Pre-Chorus', tag: '[Pre-Chorus - Gentle Build]', includeLyrics: true, lineCount: 3, barCount: 4, role: '악기가 하나씩 더해지며 감정선이 천천히 차오릅니다.', energy: 2 },
      { uid: 'bal-4', kind: 'chorus', name: 'Chorus 1', tag: '[Chorus]', includeLyrics: true, lineCount: 4, barCount: 8, role: '따뜻하고 깊은 첫 번째 감정 개방 구간입니다.', energy: 3, accent: true },
      { uid: 'bal-5', kind: 'verse', name: 'Verse 2', tag: '[Verse 2 - Deeper Emotion]', includeLyrics: true, lineCount: 4, barCount: 8, role: '1절보다 짙어진 호소력과 리듬감으로 몰입을 높입니다.', energy: 2 },
      { uid: 'bal-6', kind: 'bridge', name: 'Bridge', tag: '[Bridge]', includeLyrics: true, lineCount: 4, barCount: 8, role: '잠시 숨을 고른 뒤 최고조로 도약하는 전환점입니다.', energy: 3 },
      { uid: 'bal-7', kind: 'final-chorus', name: 'Final Chorus', tag: '[Final Chorus - Evolved Emotional Climax]', includeLyrics: true, lineCount: 4, barCount: 8, role: '1차 코러스와 다른 가사로 감정과 고음이 정점에 달하는 클라이맥스입니다.', energy: 5, accent: true },
      { uid: 'bal-8', kind: 'interlude', name: 'Interlude', tag: '[Instrumental Interlude]', includeLyrics: false, lineCount: 0, barCount: 8, role: '클라이맥스 직후 피아노·첼로 등 서정적 악기 솔로로 감정을 정리합니다.', energy: 3 },
      { uid: 'bal-9', kind: 'outro', name: 'Outro', tag: '[Outro]', includeLyrics: true, lineCount: 3, barCount: 4, role: '악기가 걷히며 마지막 한 줄의 여운을 남깁니다.', energy: 1 },
    ],
  },
  {
    value: 'rap-focused',
    label: '벌스 중심 (힙합)',
    summary:
      '2번째 코러스 뒤 [간주 → 브릿지 → 변주된 마지막 코러스 → 아웃트로]로 이어지는 드라마틱한 풀 힙합 구조입니다.',
    bestFor: '힙합 · 재즈 힙합 · 붐뱁 · 플러그앤비 · 멜로딕 트랩',
    createSections: () => [
      { uid: 'rap-1', kind: 'intro', name: 'Intro', tag: '[Intro]', includeLyrics: false, lineCount: 2, barCount: 4, role: '808·붐뱁 드럼과 애드리브로 그루브를 점화합니다.', energy: 2 },
      { uid: 'rap-2', kind: 'verse', name: 'Verse 1', tag: '[Verse 1 - Rhythmic Flow]', includeLyrics: true, lineCount: 6, barCount: 16, role: '긴 호흡과 촘촘한 라임으로 주제와 태도를 강하게 각인합니다.', energy: 3 },
      { uid: 'rap-3', kind: 'chorus', name: 'Chorus 1', tag: '[Chorus]', includeLyrics: true, lineCount: 4, barCount: 8, role: '단번에 귀에 꽂히는 첫 번째 시그니처 훅입니다.', energy: 4, accent: true },
      { uid: 'rap-4', kind: 'verse', name: 'Verse 2', tag: '[Verse 2 - Double Time]', includeLyrics: true, lineCount: 6, barCount: 16, role: '플로우 변주와 자신감 있는 딜리버리로 에너지를 끌어올립니다.', energy: 4 },
      { uid: 'rap-5', kind: 'chorus', name: 'Chorus 2', tag: '[Chorus 2 - Heavy Groove Hook]', includeLyrics: true, lineCount: 4, barCount: 8, role: '메인 훅을 한 번 더 각인시키며 전반부 에너지를 완성합니다.', energy: 4, accent: true },
      { uid: 'rap-6', kind: 'interlude', name: 'Interlude', tag: '[Instrumental Interlude]', includeLyrics: false, lineCount: 0, barCount: 8, role: '2번째 코러스 직후 보컬을 비우고 비트·악기 솔로로 분위기를 환기합니다.', energy: 3 },
      { uid: 'rap-7', kind: 'bridge', name: 'Bridge', tag: '[Bridge]', includeLyrics: true, lineCount: 4, barCount: 8, role: '간주 뒤 리듬을 잠시 낮추며 마지막 폭발을 준비하는 전환 구간입니다.', energy: 3 },
      { uid: 'rap-8', kind: 'final-chorus', name: 'Final Chorus', tag: '[Final Chorus - Evolved Anthemic Variation]', includeLyrics: true, lineCount: 4, barCount: 8, role: '1·2차 코러스와 다른 새로운 변주 가사로 마지막 정점을 터뜨립니다.', energy: 5, accent: true },
      { uid: 'rap-9', kind: 'outro', name: 'Outro', tag: '[Outro]', includeLyrics: true, lineCount: 3, barCount: 4, role: '비트가 흘러가며 에코·페이드로 여운 있게 마무리합니다.', energy: 2 },
    ],
  },
  {
    value: 'rap-hook',
    label: '랩 중심 (훅 전용)',
    summary:
      '브릿지·프리코러스 없이 타이트한 랩 벌스와 중독성 있는 훅으로만 몰아치는 트렌디한 랩 전용 구성입니다.',
    bestFor: '트랩 · 레이지 · 저지 클럽 · 퐁크 · 드릴 · 붐뱁',
    createSections: () => [
      { uid: 'hook-1', kind: 'intro', name: 'Intro', tag: '[Intro]', includeLyrics: false, lineCount: 2, barCount: 4, role: '시그니처 베이스와 비트 시그널로 시작과 동시에 몰입시킵니다.', energy: 2 },
      { uid: 'hook-2', kind: 'hook', name: 'Hook 1', tag: '[Hook 1 - Signature Catchy Hook]', includeLyrics: true, lineCount: 4, barCount: 8, role: '초반부터 중독적인 시그니처 훅을 먼저 던져 귀를 사로잡습니다.', energy: 4, accent: true },
      { uid: 'hook-3', kind: 'verse', name: 'Verse 1', tag: '[Verse 1 - Tight Rhythmic Rap]', includeLyrics: true, lineCount: 8, barCount: 16, role: '펀치라인과 타이트한 박자로 랩 중심 서사를 전개합니다.', energy: 3 },
      { uid: 'hook-4', kind: 'hook', name: 'Hook 2', tag: '[Hook 2 - Punchy Hook Reprise]', includeLyrics: true, lineCount: 4, barCount: 8, role: '강력한 드럼 위에서 훅의 중독성을 다시 한번 각인합니다.', energy: 4, accent: true },
      { uid: 'hook-5', kind: 'interlude', name: 'Interlude', tag: '[Instrumental Interlude]', includeLyrics: false, lineCount: 0, barCount: 8, role: '2번째 훅 직후 비트 브레이크와 신스·악기 컷으로 호흡을 전환합니다.', energy: 3 },
      { uid: 'hook-6', kind: 'verse', name: 'Verse 2', tag: '[Verse 2 - Flow Switch & Punchlines]', includeLyrics: true, lineCount: 8, barCount: 16, role: '플로우를 바꿔 더욱 거침없고 날카로운 랩 벌스를 쏟아냅니다.', energy: 4 },
      { uid: 'hook-7', kind: 'final-chorus', name: 'Final Hook', tag: '[Final Hook - Evolved Variation Hook]', includeLyrics: true, lineCount: 4, barCount: 8, role: '1·2차 훅과 다른 새로운 변주 가사로 강렬한 피날레를 장식합니다.', energy: 5, accent: true },
      { uid: 'hook-8', kind: 'outro', name: 'Outro', tag: '[Outro]', includeLyrics: true, lineCount: 2, barCount: 4, role: '비트 여운과 짧은 애드리브로 깔끔하게 끝냅니다.', energy: 2 },
    ],
  },
];

export const AI_CLICHE_BLACKLIST_KR = [
  '어둠을 뚫고',
  '찬란한 내일',
  '밤하늘의 별빛',
  '부서진 조각',
  '영원한 빛',
  '차가운 바람 속',
  '운명의 장난',
  '심장이 미친 듯이 뛰어',
  '끝없는 어둠 속',
  '빛나는 별처럼',
];

export const HIT_FORMULA_OPTIONS: HitFormulaOption[] = [
  {
    id: 'kpop-easylistening',
    label: 'K-POP 이지리스닝 훅 공식',
    summary: '8~12음절의 짧고 쫀득한 호흡 + 귀에 박히는 영어 포인트 훅 + 중독적 리듬 반복',
    blueprintPrompt:
      'Modern easy-listening K-POP hit songwriting formula: keep lines crisp (8-12 syllables), weave natural short English earworm phrases into the chorus hook, avoid overly dramatic clichés, prioritize effortless singable rhythm and everyday witty phrasing.',
    recommendedStyles: ['witty-trendy', 'minimal-hook'],
    recommendedTechniques: ['english-hook', 'chant-hook', 'short-breath'],
  },
  {
    id: 'k-ballad-narrative',
    label: '한국 정통 감성 발라드 공식',
    summary: '구체적 일상 장면으로 담담히 시작 → 절제된 1절 → 2절 호소력 → 파이널 감정 폭발과 여운',
    blueprintPrompt:
      'Chart-topping Korean emotional ballad formula: open Verse 1 with one vivid concrete everyday scene (place, object, or season), hold back emotion in Verse 1, lift yearning in Pre-Chorus, open the heart in Chorus, deepen the confession in Verse 2, and transform the Final Chorus into an unforgettable emotional peak.',
    recommendedStyles: ['storytelling', 'conversational'],
    recommendedTechniques: ['time-place', 'gradual-climax', 'bookend-arc'],
  },
  {
    id: 'youth-band-anthem',
    label: '청춘 밴드·페스티벌 공식',
    summary: '시원한 바람·빛·달리기 이미지 + 벅차오르는 떼창 후렴 + 청춘의 솔직한 외침',
    blueprintPrompt:
      'Korean youth rock band anthem formula: combine bright open-air imagery (wind, twilight sky, running footsteps) with honest vulnerability in verses, leading into a soaring, sing-along anthemic chorus with wide vowels easy to belt at live festivals.',
    recommendedStyles: ['direct', 'cinematic-visual'],
    recommendedTechniques: ['call-response', 'metaphor-nature', 'gradual-climax'],
  },
  {
    id: 'hiphop-punchline',
    label: '정통 힙합 라임·펀치라인 공식',
    summary: '2~3음절 각운·내부 라임 배치 + 4마디마다 펀치라인 반전 + 리듬감 있는 훅',
    blueprintPrompt:
      'Authentic Korean hip-hop & boom bap songwriting formula: craft tight multi-syllable internal and end rhymes that match natural Korean pronunciation, place a sharp punchline or witty twist every 2-4 bars, and contrast dense verses with a clean high-impact hook.',
    recommendedStyles: ['fierce-swagger', 'raw-confession'],
    recommendedTechniques: ['rhyme-heavy', 'punchline', 'adlib-backing'],
  },
  {
    id: 'dawn-rnb-lofi',
    label: '새벽 R&B · 로파이 무드 공식',
    summary: '여백 있는 호흡 + 온도·촉감·공간 디테일 + 속삭이듯 감기는 감각적 후렴',
    blueprintPrompt:
      'Late-night alternative R&B & lo-fi songwriting formula: emphasize tactile sensory details (temperature, dim light, soft breath, quiet room), leave breathing space between phrases, and write silky intimate lines that glide smoothly over groove.',
    recommendedStyles: ['poetic', 'dreamy-abstract'],
    recommendedTechniques: ['sensory-detail', 'short-breath', 'adlib-backing'],
  },
  {
    id: 'indie-everyday',
    label: '한국 인디 일상 공감 공식',
    summary: '과장 없는 소소한 생활 어휘 + 옆에서 말하는 듯한 구어체 + 담백한 여운',
    blueprintPrompt:
      'Beloved Korean indie folk/pop songwriting formula: avoid grand abstract words; write using grounded everyday objects (convenience store, bus window, lukewarm coffee, laundry, sunset walk) in a warm conversational voice that feels like a handwritten diary.',
    recommendedStyles: ['warm-folk', 'diary-monologue'],
    recommendedTechniques: ['time-place', 'dialogue-quote', 'bookend-arc'],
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
