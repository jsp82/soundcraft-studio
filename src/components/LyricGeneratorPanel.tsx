import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  Feather,
  FileText,
  Layers,
  ListMusic,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { GENRE_TAGS, LYRIC_STYLE_OPTIONS } from '../data/musicCatalog';
import { LyricLanguage, LyricRequest, SongStructurePreset } from '../types/music';

interface LyricGeneratorPanelProps {
  onGenerate: (req: LyricRequest, variationSeed: number) => void;
  onSendToWebAi: (req: LyricRequest) => void;
  isLoading: boolean;
}

const TOPIC_EXAMPLES = [
  '비 오는 날의 퇴근길',
  '힘들어 하는 친구에게 건네는 위로',
  '새벽 2시 한강을 걷는 기분',
  '포기하지 않고 다시 시작하는 내일',
  '오래된 사진첩 속 첫사랑의 기억',
];

const LANGUAGE_OPTIONS: Array<{ value: LyricLanguage; label: string }> = [
  { value: 'ko', label: '한국어' },
  { value: 'mix', label: '한영 믹스' },
  { value: 'en', label: '영어' },
];

interface StructureSectionSpec {
  name: string;
  tagPreview: string;
  lines: string;
  role: string;
  energy: 1 | 2 | 3 | 4 | 5;
  accent?: boolean;
}

interface StructureSpec {
  value: SongStructurePreset;
  label: string;
  duration: string;
  summary: string;
  bestFor: string;
  sections: StructureSectionSpec[];
}

const STRUCTURE_SPECS: StructureSpec[] = [
  {
    value: 'standard',
    label: '스탠다드 풀곡',
    duration: '약 3분 20초 ~ 3분 50초',
    summary:
      '대중음악 표준 풀곡 전개이며, 마지막 코러스는 1차 코러스와 다른 변주 가사로 작성되고 직후에 간주가 이어집니다.',
    bestFor: '팝 · K-POP · 로파이 · 인디 록 · R&B',
    sections: [
      { name: 'Intro', tagPreview: '[Intro]', lines: '연주 도입', role: '장르 대표 악기와 분위기로 곡의 문을 엽니다.', energy: 1 },
      { name: 'Verse 1', tagPreview: '[Verse 1]', lines: '4줄', role: '주제와 장면을 담백하게 소개하며 이야기를 시작합니다.', energy: 2 },
      { name: 'Pre-Chorus', tagPreview: '[Pre-Chorus]', lines: '3줄', role: '후렴 직전 멜로디와 긴장감을 부드럽게 끌어올립니다.', energy: 3 },
      { name: 'Chorus 1', tagPreview: '[Chorus]', lines: '4줄', role: '곡의 핵심 메시지와 가장 기억에 남는 메인 훅이 터집니다.', energy: 4, accent: true },
      { name: 'Verse 2', tagPreview: '[Verse 2]', lines: '4줄', role: '시간의 변화나 심화된 감정으로 서사를 확장합니다.', energy: 2 },
      { name: 'Bridge', tagPreview: '[Bridge]', lines: '4줄', role: '화성과 리듬에 변주를 주어 단조로움을 깨뜨립니다.', energy: 3 },
      { name: 'Final Chorus', tagPreview: '[Final Chorus - Evolved Variation]', lines: '4줄 · 가사 변주', role: '1차 코러스와 다른 새로운 변주 가사로 감정을 확장해 마무리 정점을 찍습니다.', energy: 5, accent: true },
      { name: 'Interlude', tagPreview: '[Instrumental Interlude]', lines: '간주 연주', role: '2번째 코러스 직후 보컬 없이 장르 대표 악기 솔로로 여운을 확장합니다.', energy: 3 },
      { name: 'Outro', tagPreview: '[Outro]', lines: '3줄', role: '잔잔한 여운과 페이드아웃으로 마무리합니다.', energy: 1 },
    ],
  },
  {
    value: 'ballad-arc',
    label: '기승전결 발라드',
    duration: '약 3분 45초 ~ 4분 20초',
    summary:
      '절제된 1절에서 시작해 1차와 다른 새로운 클라이맥스 변주 코러스로 폭발한 뒤, 깊은 간주로 여운을 남기는 서사형입니다.',
    bestFor: '감성 발라드 · 어쿠스틱 포크 · 시네마틱 OST',
    sections: [
      { name: 'Intro', tagPreview: '[Intro]', lines: '연주 도입', role: '피아노·스트링 등 여백 있는 사운드로 정서를 깔아줍니다.', energy: 1 },
      { name: 'Verse 1', tagPreview: '[Verse 1 - Soft & Intimate]', lines: '4줄', role: '속삭이듯 친밀하고 담담한 톤으로 이야기를 꺼냅니다.', energy: 1 },
      { name: 'Pre-Chorus', tagPreview: '[Pre-Chorus - Gentle Build]', lines: '3줄', role: '악기가 하나씩 더해지며 감정선이 천천히 차오릅니다.', energy: 2 },
      { name: 'Chorus 1', tagPreview: '[Chorus]', lines: '4줄', role: '따뜻하고 깊은 첫 번째 감정 개방 구간입니다.', energy: 3, accent: true },
      { name: 'Verse 2', tagPreview: '[Verse 2 - Deeper Emotion]', lines: '4줄', role: '1절보다 짙어진 호소력과 리듬감으로 몰입을 높입니다.', energy: 2 },
      { name: 'Bridge', tagPreview: '[Bridge]', lines: '4줄', role: '잠시 숨을 고른 뒤 최고조로 도약하는 전환점입니다.', energy: 3 },
      { name: 'Final Chorus', tagPreview: '[Final Chorus - Evolved Emotional Climax]', lines: '4줄 · 가사 변주', role: '1차 코러스와 다른 가사로 감정과 고음이 정점에 달하는 클라이맥스입니다.', energy: 5, accent: true },
      { name: 'Interlude', tagPreview: '[Instrumental Interlude]', lines: '간주 연주', role: '클라이맥스 직후 피아노·첼로 등 서정적 악기 솔로로 감정을 정리합니다.', energy: 3 },
      { name: 'Outro', tagPreview: '[Outro]', lines: '3줄', role: '악기가 걷히며 마지막 한 줄의 여운을 남깁니다.', energy: 1 },
    ],
  },
  {
    value: 'rap-focused',
    label: '벌스 중심 (힙합)',
    duration: '약 3분 30초 ~ 4분 10초',
    summary:
      '2번째 코러스 뒤 [간주 → 브릿지 → 변주된 마지막 코러스 → 아웃트로]로 이어지는 드라마틱한 풀 힙합 구조입니다.',
    bestFor: '힙합 · 재즈 힙합 · 붐뱁 · 플러그앤비 · 멜로딕 트랩',
    sections: [
      { name: 'Intro', tagPreview: '[Intro]', lines: '비트 도입', role: '808·붐뱁 드럼과 애드리브로 그루브를 점화합니다.', energy: 2 },
      { name: 'Verse 1', tagPreview: '[Verse 1 - Rhythmic Flow]', lines: '6줄', role: '긴 호흡과 촘촘한 라임으로 주제와 태도를 강하게 각인합니다.', energy: 3 },
      { name: 'Chorus 1', tagPreview: '[Chorus]', lines: '4줄', role: '단번에 귀에 꽂히는 첫 번째 시그니처 훅입니다.', energy: 4, accent: true },
      { name: 'Verse 2', tagPreview: '[Verse 2 - Double Time]', lines: '4줄', role: '플로우 변주와 자신감 있는 딜리버리로 에너지를 끌어올립니다.', energy: 4 },
      { name: 'Chorus 2', tagPreview: '[Chorus 2 - Heavy Groove Hook]', lines: '4줄', role: '메인 훅을 한 번 더 각인시키며 전반부 에너지를 완성합니다.', energy: 4, accent: true },
      { name: 'Interlude', tagPreview: '[Instrumental Interlude]', lines: '간주 브레이크', role: '2번째 코러스 직후 보컬을 비우고 비트·악기 솔로로 분위기를 환기합니다.', energy: 3 },
      { name: 'Bridge', tagPreview: '[Bridge]', lines: '4줄', role: '간주 뒤 리듬을 잠시 낮추며 마지막 폭발을 준비하는 전환 구간입니다.', energy: 3 },
      { name: 'Final Chorus', tagPreview: '[Final Chorus - Evolved Anthemic Variation]', lines: '4줄 · 가사 변주', role: '1·2차 코러스와 다른 새로운 변주 가사로 마지막 정점을 터뜨립니다.', energy: 5, accent: true },
      { name: 'Outro', tagPreview: '[Outro]', lines: '3줄', role: '비트가 흘러가며 에코·페이드로 여운 있게 마무리합니다.', energy: 2 },
    ],
  },
  {
    value: 'rap-hook',
    label: '랩 중심 (훅 전용)',
    duration: '약 2분 50초 ~ 3분 30초',
    summary:
      '브릿지·프리코러스 없이 타이트한 랩 벌스와 중독성 있는 훅으로만 몰아치는 트렌디한 랩 전용 구성입니다.',
    bestFor: '트랩 · 레이지 · 저지 클럽 · 퐁크 · 드릴 · 붐뱁',
    sections: [
      { name: 'Intro', tagPreview: '[Intro]', lines: '비트 드롭', role: '시그니처 베이스와 비트 시그널로 시작과 동시에 몰입시킵니다.', energy: 2 },
      { name: 'Hook 1', tagPreview: '[Hook 1 - Signature Catchy Hook]', lines: '4줄', role: '초반부터 중독적인 시그니처 훅을 먼저 던져 귀를 사로잡습니다.', energy: 4, accent: true },
      { name: 'Verse 1', tagPreview: '[Verse 1 - Tight Rhythmic Rap]', lines: '6줄', role: '펀치라인과 타이트한 박자로 랩 중심 서사를 전개합니다.', energy: 3 },
      { name: 'Hook 2', tagPreview: '[Hook 2 - Punchy Hook Reprise]', lines: '4줄', role: '강력한 드럼 위에서 훅의 중독성을 다시 한번 각인합니다.', energy: 4, accent: true },
      { name: 'Interlude', tagPreview: '[Instrumental Interlude]', lines: '간주 브레이크', role: '2번째 훅 직후 비트 브레이크와 신스·악기 컷으로 호흡을 전환합니다.', energy: 3 },
      { name: 'Verse 2', tagPreview: '[Verse 2 - Flow Switch & Punchlines]', lines: '4줄', role: '플로우를 바꿔 더욱 거침없고 날카로운 랩 벌스를 쏟아냅니다.', energy: 4 },
      { name: 'Final Hook', tagPreview: '[Final Hook - Evolved Variation Hook]', lines: '4줄 · 가사 변주', role: '1·2차 훅과 다른 새로운 변주 가사로 강렬한 피날레를 장식합니다.', energy: 5, accent: true },
      { name: 'Outro', tagPreview: '[Outro]', lines: '2줄', role: '비트 여운과 짧은 애드리브로 깔끔하게 끝냅니다.', energy: 2 },
    ],
  },
];

function getEnergyLabel(level: 1 | 2 | 3 | 4 | 5): string {
  if (level === 1) return '여백/잔잔';
  if (level === 2) return '도입/안정';
  if (level === 3) return '고조/전환';
  if (level === 4) return '메인 훅';
  return '클라이맥스';
}

export const LyricGeneratorPanel: React.FC<LyricGeneratorPanelProps> = ({
  onGenerate,
  onSendToWebAi,
  isLoading,
}) => {
  const [topic, setTopic] = useState('비 오는 날의 퇴근길');
  const [genreId, setGenreId] = useState('lofi');
  const [language, setLanguage] = useState<LyricLanguage>('ko');
  const [structure, setStructure] = useState<SongStructurePreset>('standard');
  const [writingStyles, setWritingStyles] = useState<string[]>(['poetic']);
  const [moodNote, setMoodNote] = useState('담담하고 따뜻한');
  const [extraKeywords, setExtraKeywords] = useState('가로등, 우산, 커피');
  const [genreGroup, setGenreGroup] = useState('전체');
  const [showStructureDetail, setShowStructureDetail] = useState(true);
  const [seed, setSeed] = useState(0);

  const selectedStructureSpec = useMemo(
    () => STRUCTURE_SPECS.find((s) => s.value === structure) ?? STRUCTURE_SPECS[0],
    [structure],
  );

  const genreGroups = useMemo(() => {
    const groups = Array.from(
      new Set(GENRE_TAGS.map((g) => g.group).filter((v): v is string => Boolean(v))),
    );
    return ['전체', ...groups];
  }, []);

  const visibleGenres = useMemo(
    () =>
      genreGroup === '전체'
        ? GENRE_TAGS
        : GENRE_TAGS.filter((g) => g.group === genreGroup),
    [genreGroup],
  );

  const toggleWritingStyle = (id: string) => {
    setWritingStyles((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id];
    });
  };

  const buildRequest = (): LyricRequest => ({
    topic,
    genreId,
    language,
    structure,
    writingStyles,
    moodNote,
    extraKeywords,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(buildRequest(), seed);
  };

  const handleRegenerateVariation = () => {
    const nextSeed = seed + 1;
    setSeed(nextSeed);
    onGenerate(buildRequest(), nextSeed);
  };

  return (
    <form className="console-deck" onSubmit={handleSubmit}>
      <div className="deck-header">
        <div>
          <h2 className="deck-title">장르별 가사 생성기</h2>
          <p className="deck-desc">
            주제, 장르, 가사 생성 방식과 곡 구성을 선택하면 Suno·Udio 메타태그가 포함된 완성 가사를 작성합니다.
          </p>
        </div>
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <label htmlFor="lyric-topic" className="field-label">
            <FileText size={15} />
            가사 주제
          </label>
          <span className="field-hint">상황, 감정, 이야기를 자유롭게 적어주세요</span>
        </div>
        <input
          id="lyric-topic"
          type="text"
          className="studio-input"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="예: 지친 하루 끝에 창밖을 바라보는 순간"
          required
        />
        <div className="chip-grid" aria-label="추천 주제 예시">
          {TOPIC_EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              className="example-chip"
              onClick={() => setTopic(example)}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">가사 장르 선택 ({GENRE_TAGS.length}종)</span>
          <span className="field-hint">장르에 맞춰 어휘, 호흡, 리듬 구조가 달라집니다</span>
        </div>
        <div className="subgroup-tabs" role="tablist" aria-label="가사 장르 분류">
          {genreGroups.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={genreGroup === g}
              className={`subgroup-tab ${genreGroup === g ? 'active' : ''}`}
              onClick={() => setGenreGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="genre-matrix" role="radiogroup" aria-label="장르 선택">
          {visibleGenres.map((genre) => {
            const active = genreId === genre.id;
            return (
              <button
                key={genre.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`genre-key ${active ? 'active' : ''}`}
                onClick={() => setGenreId(genre.id)}
              >
                <span className="genre-key-title">
                  {genre.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {genre.label}
                </span>
                {genre.hint && <span className="genre-key-sub">{genre.hint}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lyric Writing Style Selector */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Feather size={15} />
            가사 생성 방식 (최대 3개 조합)
          </span>
          <span className="field-hint">
            {writingStyles.length > 0
              ? `${writingStyles.length}개 선택됨`
              : '미선택 시 장르 기본 문체 적용'}
          </span>
        </div>
        <div className="chip-grid" role="group" aria-label="가사 생성 방식 선택">
          {LYRIC_STYLE_OPTIONS.map((opt) => {
            const selected = writingStyles.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                aria-pressed={selected}
                className={`patch-chip ${selected ? 'selected-accent' : ''}`}
                onClick={() => toggleWritingStyle(opt.id)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {writingStyles.length > 0 && (
          <div className="field-hint">
            {writingStyles
              .map((id) => {
                const found = LYRIC_STYLE_OPTIONS.find((s) => s.id === id);
                return found ? `${found.label}: ${found.hint}` : '';
              })
              .filter(Boolean)
              .join(' · ')}
          </div>
        )}
      </div>

      <div className="field-row">
        <div className="field-group">
          <span className="field-label">가사 언어</span>
          <div className="segment-group">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segment-btn ${language === opt.value ? 'active' : ''}`}
                onClick={() => setLanguage(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <span className="field-label">곡 구성</span>
          <div className="segment-group">
            {STRUCTURE_SPECS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segment-btn ${structure === opt.value ? 'active' : ''}`}
                onClick={() => setStructure(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Song Structure Blueprint */}
      <div className="structure-blueprint" aria-label="선택된 곡 구성 세부 안내">
        <div className="structure-blueprint-head">
          <div className="structure-meta-title">
            <span className="field-label">
              <ListMusic size={15} />
              {selectedStructureSpec.label} 세부 구성
            </span>
            <span className="structure-meta-pills">
              <span className="structure-pill">
                <Layers size={12} />
                {selectedStructureSpec.sections.length}개 섹션
              </span>
              <span className="structure-pill">
                <Clock size={12} />
                {selectedStructureSpec.duration}
              </span>
            </span>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setShowStructureDetail((v) => !v)}
          >
            {showStructureDetail ? '세부 설명 접기' : '세부 설명 펼치기'}
            {showStructureDetail ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        <p className="structure-summary">
          {selectedStructureSpec.summary}{' '}
          <span className="structure-bestfor">추천 장르: {selectedStructureSpec.bestFor}</span>
        </p>

        {/* Visual Flow Timeline */}
        <div className="structure-flow" aria-label="곡 진행 순서">
          {selectedStructureSpec.sections.map((sec, idx) => (
            <React.Fragment key={`${sec.name}-${idx}`}>
              <div
                className={`flow-node ${sec.accent ? 'accent' : ''}`}
                title={`${sec.tagPreview} — ${sec.role}`}
              >
                <div className="flow-energy-bars" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((lv) => (
                    <span
                      key={lv}
                      className={`flow-bar ${lv <= sec.energy ? 'on' : ''}`}
                    />
                  ))}
                </div>
                <span className="flow-node-name">{sec.name}</span>
                <span className="flow-node-lines">{sec.lines}</span>
              </div>
              {idx < selectedStructureSpec.sections.length - 1 && (
                <ChevronRight size={13} className="flow-arrow" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Expandable Section-by-Section Spec Table */}
        {showStructureDetail && (
          <div className="structure-detail-list">
            {selectedStructureSpec.sections.map((sec, idx) => (
              <div
                key={`detail-${sec.name}-${idx}`}
                className={`structure-detail-row ${sec.accent ? 'accent' : ''}`}
              >
                <span className="structure-step-index">{idx + 1}</span>
                <div className="structure-detail-main">
                  <div className="structure-detail-top">
                    <span className="structure-section-name">{sec.name}</span>
                    <code className="structure-tag-code">{sec.tagPreview}</code>
                    <span className="structure-line-badge">{sec.lines}</span>
                    <span className="structure-energy-badge">
                      {getEnergyLabel(sec.energy)}
                    </span>
                  </div>
                  <p className="structure-section-role">{sec.role}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="field-row">
        <div className="field-group">
          <label htmlFor="lyric-mood" className="field-label">
            정서 / 문체 톤 (선택)
          </label>
          <input
            id="lyric-mood"
            type="text"
            className="studio-input"
            value={moodNote}
            onChange={(e) => setMoodNote(e.target.value)}
            placeholder="예: 서정적인, 거침없는, 위로하는"
          />
        </div>

        <div className="field-group">
          <label htmlFor="lyric-keywords" className="field-label">
            꼭 넣고 싶은 소재 (선택)
          </label>
          <input
            id="lyric-keywords"
            type="text"
            className="studio-input"
            value={extraKeywords}
            onChange={(e) => setExtraKeywords(e.target.value)}
            placeholder="예: 가로등, 커피, 새벽 공기"
          />
        </div>
      </div>

      <div className="deck-actions">
        <div className="action-cluster">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleRegenerateVariation}
            disabled={isLoading || !topic.trim()}
          >
            <RefreshCw size={15} />
            다른 버전 쓰기
          </button>
          <button
            type="button"
            className="btn-bridge"
            onClick={() => onSendToWebAi(buildRequest())}
            disabled={!topic.trim()}
          >
            <ExternalLink size={15} />
            구독 웹 AI로 생성
          </button>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading || !topic.trim()}
        >
          <Sparkles size={16} />
          {isLoading ? '가사 생성 중...' : '가사 및 추천 프롬프트 생성'}
        </button>
      </div>
    </form>
  );
};
