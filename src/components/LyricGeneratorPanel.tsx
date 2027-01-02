import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookmarkCheck,
  BookmarkPlus,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Dna,
  ExternalLink,
  Feather,
  FileText,
  Flame,
  GripVertical,
  Layers,
  ListMusic,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  HIT_FORMULA_OPTIONS,
  LYRIC_STYLE_OPTIONS,
  LYRIC_TECHNIQUE_OPTIONS,
  STRUCTURE_PRESET_METAS,
} from '../data/musicCatalog';
import { analyzeLyricStyleDna } from '../engine/lyricDnaAnalyzer';
import {
  CustomSongSection,
  LyricLanguage,
  LyricPerspective,
  LyricRequest,
  LyricSpeechTone,
  SavedLyricNote,
  SectionKind,
  SongLengthPreset,
  SongStructurePreset,
} from '../types/music';

interface LyricGeneratorPanelProps {
  onGenerate: (req: LyricRequest, variationSeed: number) => void;
  onSendToWebAi: (req: LyricRequest) => void;
  onGoToThemeBuilder: () => void;
  currentBpm: number;
  savedNotes: SavedLyricNote[];
  onSaveNote: (title: string, lyrics: string) => void;
  onDeleteNote: (id: string) => void;
  isLoading: boolean;
}

const SHORT_TOPIC_EXAMPLES = [
  '비 오는 날의 퇴근길',
  '힘들어 하는 친구에게 건네는 위로',
  '새벽 2시 한강을 걷는 기분',
  '포기하지 않고 다시 시작하는 내일',
  '오래된 사진첩 속 첫사랑의 기억',
];

const LONG_TOPIC_EXAMPLES = [
  '오랫동안 마음을 주었던 사람과 헤어진 뒤 비 오는 밤 버스를 타고 집으로 돌아가는 길. 창밖으로 번지는 가로등 불빛을 보며 후회와 고마움이 동시에 밀려오지만, 내일부터는 조금 더 단단하게 살아가겠다고 다짐하는 이야기.',
  '하루 종일 회사에서 지쳐 말 한마디 꺼낼 힘도 없는 친구와 새벽 편의점 앞 테이블에 마주 앉아 따뜻한 캔커피를 건네며, 잘 해내지 못해도 괜찮으니 오늘 밤만큼은 쉬어가자는 진심 어린 위로를 전하는 노래.',
  '아무도 내 꿈을 믿어주지 않던 지하 연습실에서 밤을 새우며 비트 위에 라임을 적던 시절부터, 마침내 무대 조명 아래 서서 나를 증명해 내는 순간까지의 거침없는 성장 스토리.',
];

const LANGUAGE_OPTIONS: Array<{ value: LyricLanguage; label: string }> = [
  { value: 'ko', label: '한국어' },
  { value: 'mix', label: '한영 믹스' },
  { value: 'en', label: '영어' },
];

const PERSPECTIVE_OPTIONS: Array<{ value: LyricPerspective; label: string }> = [
  { value: 'first-to-you', label: '나 → 너 (1인칭)' },
  { value: 'first-solo', label: '나 혼자 독백' },
  { value: 'we-together', label: '우리 함께' },
  { value: 'third-person', label: '3인칭 관찰자' },
];

const SPEECH_TONE_OPTIONS: Array<{ value: LyricSpeechTone; label: string }> = [
  { value: 'casual', label: '반말 (친밀·솔직)' },
  { value: 'polite', label: '존댓말 (정중·다정)' },
  { value: 'mixed', label: '자연스럽게 혼합' },
];

const SONG_LENGTH_OPTIONS: Array<{
  value: SongLengthPreset;
  label: string;
  targetSeconds?: number;
}> = [
  { value: 'auto', label: '구성 자동' },
  { value: '2m', label: '짧게 (~2분)', targetSeconds: 120 },
  { value: '3m', label: '표준 (~3분)', targetSeconds: 185 },
  { value: '4m', label: '풀곡 (~4분)', targetSeconds: 240 },
  { value: '5m', label: '롱 버전 (~5분)', targetSeconds: 300 },
];

function scaleSectionsForLength(
  current: CustomSongSection[],
  lengthPreset: SongLengthPreset,
  bpm: number,
): CustomSongSection[] {
  const opt = SONG_LENGTH_OPTIONS.find((o) => o.value === lengthPreset);
  if (!opt?.targetSeconds || current.length === 0) return current;

  const currentBars = current.reduce((sum, s) => sum + s.barCount, 0) || 60;
  const desiredTotalBars = Math.max(
    16,
    Math.round((opt.targetSeconds * Math.max(65, bpm)) / 240),
  );
  const ratio = desiredTotalBars / currentBars;

  return current.map((sec) => {
    const rawBars = Math.round((sec.barCount * ratio) / 2) * 2;
    const minBars = sec.kind === 'intro' || sec.kind === 'outro' ? 2 : 4;
    const barCount = Math.max(minBars, Math.min(32, rawBars));

    if (!sec.includeLyrics) {
      return { ...sec, barCount };
    }
    const rawLines = Math.round(sec.lineCount * Math.pow(ratio, 0.72));
    const lineCount = Math.max(2, Math.min(16, rawLines));
    return { ...sec, barCount, lineCount };
  });
}

const ADDABLE_SECTION_TEMPLATES: Array<{
  kind: SectionKind;
  label: string;
  create: () => Omit<CustomSongSection, 'uid'>;
}> = [
  {
    kind: 'intro',
    label: 'Intro',
    create: () => ({
      kind: 'intro',
      name: 'Intro',
      tag: '[Intro]',
      includeLyrics: false,
      lineCount: 2,
      barCount: 4,
      role: '도입부 분위기·악기 제시 (가사 포함 선택 가능)',
      energy: 1,
    }),
  },
  {
    kind: 'verse',
    label: 'Verse',
    create: () => ({
      kind: 'verse',
      name: 'Verse',
      tag: '[Verse]',
      includeLyrics: true,
      lineCount: 4,
      barCount: 8,
      role: '이야기와 장면을 전개하는 벌스 구간',
      energy: 2,
    }),
  },
  {
    kind: 'pre-chorus',
    label: 'Pre-Chorus',
    create: () => ({
      kind: 'pre-chorus',
      name: 'Pre-Chorus',
      tag: '[Pre-Chorus]',
      includeLyrics: true,
      lineCount: 3,
      barCount: 4,
      role: '코러스 직전 감정을 끌어올리는 구간',
      energy: 3,
    }),
  },
  {
    kind: 'chorus',
    label: 'Chorus',
    create: () => ({
      kind: 'chorus',
      name: 'Chorus',
      tag: '[Chorus]',
      includeLyrics: true,
      lineCount: 4,
      barCount: 8,
      role: '핵심 메시지와 메인 훅이 터지는 후렴',
      energy: 4,
      accent: true,
    }),
  },
  {
    kind: 'hook',
    label: 'Hook',
    create: () => ({
      kind: 'hook',
      name: 'Hook',
      tag: '[Hook]',
      includeLyrics: true,
      lineCount: 4,
      barCount: 8,
      role: '중독적인 랩·리듬 훅 구간',
      energy: 4,
      accent: true,
    }),
  },
  {
    kind: 'interlude',
    label: '간주',
    create: () => ({
      kind: 'interlude',
      name: 'Interlude',
      tag: '[Instrumental Interlude]',
      includeLyrics: false,
      lineCount: 0,
      barCount: 8,
      role: '보컬 없이 악기 솔로·비트 브레이크로 여운 확장',
      energy: 3,
    }),
  },
  {
    kind: 'bridge',
    label: 'Bridge',
    create: () => ({
      kind: 'bridge',
      name: 'Bridge',
      tag: '[Bridge]',
      includeLyrics: true,
      lineCount: 4,
      barCount: 8,
      role: '리듬·화성 전환으로 몰입감을 높이는 구간',
      energy: 3,
    }),
  },
  {
    kind: 'final-chorus',
    label: 'Final Chorus',
    create: () => ({
      kind: 'final-chorus',
      name: 'Final Chorus',
      tag: '[Final Chorus - Evolved Variation]',
      includeLyrics: true,
      lineCount: 4,
      barCount: 8,
      role: '앞선 코러스와 다른 변주 가사로 클라이맥스 완성',
      energy: 5,
      accent: true,
    }),
  },
  {
    kind: 'outro',
    label: 'Outro',
    create: () => ({
      kind: 'outro',
      name: 'Outro',
      tag: '[Outro]',
      includeLyrics: true,
      lineCount: 3,
      barCount: 4,
      role: '여운을 남기며 마무리하는 엔딩 구간',
      energy: 1,
    }),
  },
];

function estimateDurationText(totalBars: number, bpm = 92): string {
  const seconds = Math.round((totalBars * 4 * 60) / Math.max(60, bpm));
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `약 ${min}분 ${sec < 10 ? `0${sec}` : sec}초`;
}

export const LyricGeneratorPanel: React.FC<LyricGeneratorPanelProps> = ({
  onGenerate,
  onSendToWebAi,
  onGoToThemeBuilder,
  currentBpm,
  savedNotes,
  onSaveNote,
  onDeleteNote,
  isLoading,
}) => {
  const [topicMode, setTopicMode] = useState<'short' | 'long'>('short');
  const [topic, setTopic] = useState('비 오는 날의 퇴근길');
  const [language, setLanguage] = useState<LyricLanguage>('ko');
  const [targetLength, setTargetLength] = useState<SongLengthPreset>('3m');
  const [structure, setStructure] = useState<SongStructurePreset>('standard');
  const [sections, setSections] = useState<CustomSongSection[]>(() =>
    STRUCTURE_PRESET_METAS[0].createSections(),
  );
  const [writingStyles, setWritingStyles] = useState<string[]>(['poetic']);
  const [lyricTechniques, setLyricTechniques] = useState<string[]>(['sensory-detail']);
  const [perspective, setPerspective] = useState<LyricPerspective>('first-to-you');
  const [speechTone, setSpeechTone] = useState<LyricSpeechTone>('casual');
  const [extraKeywords, setExtraKeywords] = useState('가로등, 우산, 커피');

  // Hit formula, AI cliché guard, Reference Lyric DNA & Personal Lyric Notes
  const [hitFormulaId, setHitFormulaId] = useState<string>('');
  const [avoidCliches, setAvoidCliches] = useState<boolean>(true);
  const [referenceLyrics, setReferenceLyrics] = useState<string>('');
  const [showRefDnaBox, setShowRefDnaBox] = useState<boolean>(false);
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState<string>('');
  const [newNoteBody, setNewNoteBody] = useState<string>('');
  const [showAddNoteForm, setShowAddNoteForm] = useState<boolean>(false);

  const [showStructureEditor, setShowStructureEditor] = useState(true);
  const [seed, setSeed] = useState(0);

  const referenceDna = useMemo(
    () => analyzeLyricStyleDna(referenceLyrics),
    [referenceLyrics],
  );

  const selectedNotes = useMemo(
    () => savedNotes.filter((n) => selectedNoteIds.includes(n.id)),
    [savedNotes, selectedNoteIds],
  );

  const handleToggleHitFormula = (id: string) => {
    if (hitFormulaId === id) {
      setHitFormulaId('');
      return;
    }
    setHitFormulaId(id);
    const found = HIT_FORMULA_OPTIONS.find((f) => f.id === id);
    if (found) {
      setWritingStyles(found.recommendedStyles);
      setLyricTechniques(found.recommendedTechniques);
    }
  };

  const toggleNoteSelection = (id: string) => {
    setSelectedNoteIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return prev.length >= 2 ? [...prev.slice(1), id] : [...prev, id];
    });
  };

  const handleAddManualNote = () => {
    if (!newNoteBody.trim()) return;
    onSaveNote(newNoteTitle.trim() || '직접 추가한 레퍼런스 노트', newNoteBody);
    setNewNoteTitle('');
    setNewNoteBody('');
    setShowAddNoteForm(false);
  };

  // Drag-and-drop state for section reordering
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverInfo, setDragOverInfo] = useState<{
    index: number;
    position: 'top' | 'bottom';
  } | null>(null);

  const selectedPresetMeta = useMemo(
    () => STRUCTURE_PRESET_METAS.find((m) => m.value === structure) ?? STRUCTURE_PRESET_METAS[0],
    [structure],
  );

  const totalBars = useMemo(
    () => sections.reduce((sum, s) => sum + s.barCount, 0),
    [sections],
  );

  const totalLyricLines = useMemo(
    () => sections.reduce((sum, s) => sum + (s.includeLyrics ? s.lineCount : 0), 0),
    [sections],
  );

  const introSection = useMemo(
    () => sections.find((s) => s.kind === 'intro'),
    [sections],
  );

  const handleSelectStructurePreset = (preset: SongStructurePreset) => {
    setStructure(preset);
    const meta = STRUCTURE_PRESET_METAS.find((m) => m.value === preset);
    if (meta) {
      const base = meta.createSections();
      setSections(
        targetLength === 'auto'
          ? base
          : scaleSectionsForLength(base, targetLength, currentBpm),
      );
    }
  };

  const handleSelectLength = (nextLength: SongLengthPreset) => {
    setTargetLength(nextLength);
    if (nextLength === 'auto') return;
    const base = selectedPresetMeta.createSections();
    // Preserve current section list shape/order/intro toggle while scaling bars & lines cleanly
    setSections((prev) =>
      scaleSectionsForLength(prev.length > 0 ? prev : base, nextLength, currentBpm),
    );
  };

  const handleResetSections = () => {
    setTargetLength('auto');
    setSections(selectedPresetMeta.createSections());
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    const target = e.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      e.preventDefault();
      return;
    }
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIdx === null || draggedIdx === index) {
      setDragOverInfo(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'top' | 'bottom' =
      e.clientY < rect.top + rect.height / 2 ? 'top' : 'bottom';
    setDragOverInfo({ index, position });
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    dropIndex: number,
  ) => {
    e.preventDefault();
    const fromIdx =
      draggedIdx !== null ? draggedIdx : Number(e.dataTransfer.getData('text/plain'));
    if (Number.isNaN(fromIdx) || fromIdx === dropIndex) {
      setDraggedIdx(null);
      setDragOverInfo(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const placeAfter = e.clientY >= rect.top + rect.height / 2;

    setSections((prev) => {
      if (fromIdx < 0 || fromIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      let insertAt = placeAfter ? dropIndex + 1 : dropIndex;
      if (fromIdx < insertAt) insertAt -= 1;
      insertAt = Math.max(0, Math.min(next.length, insertAt));
      next.splice(insertAt, 0, moved);
      return next;
    });

    setDraggedIdx(null);
    setDragOverInfo(null);
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    setDragOverInfo(null);
  };

  const updateSection = (uid: string, patch: Partial<CustomSongSection>) => {
    setSections((prev) =>
      prev.map((sec) => (sec.uid === uid ? { ...sec, ...patch } : sec)),
    );
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const removeSection = (uid: string) => {
    setSections((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.uid !== uid)));
  };

  const addSection = (kind: SectionKind) => {
    const tpl = ADDABLE_SECTION_TEMPLATES.find((t) => t.kind === kind);
    if (!tpl) return;
    const newSec: CustomSongSection = {
      ...tpl.create(),
      uid: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setSections((prev) => {
      // Insert before Outro if adding non-outro section so flow stays natural
      if (kind !== 'outro' && kind !== 'intro') {
        const outroIdx = prev.findIndex((s) => s.kind === 'outro');
        if (outroIdx !== -1) {
          const copy = [...prev];
          copy.splice(outroIdx, 0, newSec);
          return copy;
        }
      }
      if (kind === 'intro') {
        return [newSec, ...prev];
      }
      return [...prev, newSec];
    });
  };

  const toggleMulti = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string,
    max: number,
  ) => {
    setter((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      return prev.length >= max ? [...prev.slice(1), id] : [...prev, id];
    });
  };

  const buildRequest = (): LyricRequest => ({
    topic,
    topicMode,
    language,
    targetLength,
    structure,
    sections,
    writingStyles,
    lyricTechniques,
    perspective,
    speechTone,
    hitFormulaId: hitFormulaId || undefined,
    avoidCliches,
    referenceLyrics: referenceLyrics.trim() || undefined,
    referenceDna,
    selectedNotes,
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
          <h2 className="deck-title">1. 가사 생성</h2>
          <p className="deck-desc">
            주제·작사 기법·곡 구성을 정해 가사를 먼저 완성하세요. 장르와 악기는 다음 단계인 [2. 테마 빌더]에서 선택합니다.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={onGoToThemeBuilder}
        >
          2. 테마 빌더로
          <ArrowRight size={14} />
        </button>
      </div>

      {/* 1. Topic Input: Short or Long */}
      <div className="field-group">
        <div className="field-label-row">
          <label htmlFor="lyric-topic" className="field-label">
            <FileText size={15} />
            가사 주제
          </label>
          <div className="mini-mode-switch" role="group" aria-label="주제 입력 길이 모드">
            <button
              type="button"
              className={`mini-mode-btn ${topicMode === 'short' ? 'active' : ''}`}
              onClick={() => setTopicMode('short')}
            >
              짧게 (한 줄)
            </button>
            <button
              type="button"
              className={`mini-mode-btn ${topicMode === 'long' ? 'active' : ''}`}
              onClick={() => setTopicMode('long')}
            >
              길게 (사연·스토리)
            </button>
          </div>
        </div>

        {topicMode === 'short' ? (
          <input
            id="lyric-topic"
            type="text"
            className="studio-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="예: 비 오는 날의 퇴근길, 지친 하루 끝 위로"
            required
          />
        ) : (
          <div className="field-group" style={{ gap: 4 }}>
            <textarea
              id="lyric-topic"
              className="studio-textarea topic-long-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="곡에 담고 싶은 구체적인 사연, 배경, 감정 변화, 꼭 들어가야 할 장면을 길게 자유롭게 적어주세요."
              required
            />
            <span className="field-hint" style={{ textAlign: 'right' }}>
              {topic.length}자 입력됨 · 긴 사연은 AI 모델(Gemini Helium/Neon)에서 특히 풍부하게 반영됩니다
            </span>
          </div>
        )}

        <div className="chip-grid" aria-label="추천 주제 예시">
          {(topicMode === 'short' ? SHORT_TOPIC_EXAMPLES : LONG_TOPIC_EXAMPLES).map(
            (example, idx) => (
              <button
                key={idx}
                type="button"
                className="example-chip"
                onClick={() => setTopic(example)}
              >
                {topicMode === 'short' ? example : `긴 사연 예시 ${idx + 1}: ${example.slice(0, 26)}…`}
              </button>
            ),
          )}
        </div>
      </div>

      {/* Extra Keywords moved directly under Topic */}
      <div className="field-group">
        <div className="field-label-row">
          <label htmlFor="lyric-keywords" className="field-label">
            꼭 넣고 싶은 소재 (선택)
          </label>
          <span className="field-hint">가사 속에 자연스럽게 녹여낼 단어·이미지</span>
        </div>
        <input
          id="lyric-keywords"
          type="text"
          className="studio-input"
          value={extraKeywords}
          onChange={(e) => setExtraKeywords(e.target.value)}
          placeholder="예: 가로등, 우산, 커피, 새벽 공기"
        />
      </div>

      {/* Hit Song Formula + AI Cliché Filter + Reference DNA + Personal Notes Deck */}
      <div className="dna-studio-deck">
        {/* 2. Hit Song Formula Presets & AI Cliché Filter */}
        <div className="field-group">
          <div className="field-label-row">
            <span className="field-label">
              <Flame size={15} />
              히트곡 작사 공식 프리셋 (선택)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={avoidCliches}
              className={`toggle-btn compact ${avoidCliches ? 'on' : ''}`}
              onClick={() => setAvoidCliches((v) => !v)}
              title="'어둠을 뚫고', '찬란한 내일' 같은 상투적 AI 표현을 자동 차단합니다"
            >
              <ShieldCheck size={13} />
              {avoidCliches ? 'AI 클리셰 차단 ON' : 'AI 클리셰 차단 OFF'}
            </button>
          </div>
          <div className="formula-grid">
            {HIT_FORMULA_OPTIONS.map((formula) => {
              const active = hitFormulaId === formula.id;
              return (
                <button
                  key={formula.id}
                  type="button"
                  aria-pressed={active}
                  className={`formula-card ${active ? 'active' : ''}`}
                  onClick={() => handleToggleHitFormula(formula.id)}
                >
                  <span className="formula-title">{formula.label}</span>
                  <span className="formula-summary">{formula.summary}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1. Reference Lyric Style DNA Analyzer */}
        <div className="dna-sub-box">
          <div className="field-label-row">
            <span className="field-label">
              <Dna size={15} />
              레퍼런스 가사 '스타일 DNA' 분석기
              {referenceDna && (
                <span className="channel-badge">DNA 추출 완료</span>
              )}
            </span>
            <button
              type="button"
              className="btn-ghost"
              style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
              onClick={() => setShowRefDnaBox((v) => !v)}
            >
              {showRefDnaBox ? '접기' : '좋아하는 가사 분석하기'}
              {showRefDnaBox ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          {showRefDnaBox && (
            <div className="field-group" style={{ marginTop: 6 }}>
              <textarea
                className="studio-textarea"
                style={{ minHeight: 105, fontSize: 13 }}
                value={referenceLyrics}
                onChange={(e) => setReferenceLyrics(e.target.value)}
                placeholder="좋아하는 노래 가사(1절~후렴 정도)를 붙여넣으세요. 원문 문장은 절대 복사하지 않고, 한 줄 음절 호흡·종결 어미·영어 비율·훅 반복 리듬 DNA만 추출해 새 곡에 적용합니다."
              />

              {referenceDna ? (
                <div className="dna-result-strip">
                  <div className="dna-metrics">
                    <span className="dna-metric-pill">
                      평균 {referenceDna.avgSyllables}음절/줄
                    </span>
                    <span className="dna-metric-pill">{referenceDna.breathFeel}</span>
                    <span className="dna-metric-pill">{referenceDna.endingStyle}</span>
                    <span className="dna-metric-pill">
                      영어 비중 {referenceDna.englishRatio}%
                    </span>
                    <span className="dna-metric-pill">{referenceDna.repetitionLabel}</span>
                  </div>
                  <div className="dna-actions-row">
                    <span className="field-hint">
                      저작권 안전: 원문 구절 복제 없이 위 리듬·어미 DNA만 모델에 전달됩니다.
                    </span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ minHeight: 28, fontSize: 12 }}
                      onClick={() =>
                        onSaveNote(
                          `레퍼런스 DNA (${referenceDna.avgSyllables}음절)`,
                          referenceLyrics,
                        )
                      }
                    >
                      <BookmarkPlus size={13} />
                      내 작사 노트에 저장
                    </button>
                  </div>
                </div>
              ) : (
                <span className="field-hint">
                  2줄 이상 붙여넣으면 음절 호흡·어미·훅 리듬 DNA가 자동 분석됩니다.
                </span>
              )}
            </div>
          )}
        </div>

        {/* 3. Personal Saved Lyric Reference Notes */}
        <div className="dna-sub-box">
          <div className="field-label-row">
            <span className="field-label">
              <BookmarkCheck size={15} />
              내 작사 레퍼런스 노트 ({savedNotes.length}건 · 최대 2개 참고 선택)
            </span>
            <button
              type="button"
              className="btn-ghost"
              style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
              onClick={() => setShowAddNoteForm((v) => !v)}
            >
              <Plus size={13} />
              {showAddNoteForm ? '닫기' : '직접 추가'}
            </button>
          </div>

          {showAddNoteForm && (
            <div className="note-add-form">
              <input
                type="text"
                className="studio-input"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="노트 제목 (예: 내가 좋아하는 새벽 감성 톤)"
              />
              <textarea
                className="studio-textarea"
                style={{ minHeight: 86, fontSize: 13 }}
                value={newNoteBody}
                onChange={(e) => setNewNoteBody(e.target.value)}
                placeholder="기억해 두고 싶은 내 가사나 선호하는 표현 예시를 적어두세요."
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 34, fontSize: 12.5 }}
                  disabled={!newNoteBody.trim()}
                  onClick={handleAddManualNote}
                >
                  <BookmarkPlus size={13} />
                  노트 저장
                </button>
              </div>
            </div>
          )}

          {savedNotes.length > 0 ? (
            <div className="saved-notes-list">
              {savedNotes.map((note) => {
                const picked = selectedNoteIds.includes(note.id);
                return (
                  <div
                    key={note.id}
                    className={`saved-note-item ${picked ? 'selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="saved-note-pick"
                      aria-pressed={picked}
                      onClick={() => toggleNoteSelection(note.id)}
                    >
                      <span className="saved-note-title">
                        {picked ? '✓ ' : ''}
                        {note.title}
                      </span>
                      <span className="saved-note-meta">
                        {note.dnaSummary} · {note.savedAt}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="icon-tiny-btn danger"
                      aria-label={`${note.title} 삭제`}
                      onClick={() => {
                        setSelectedNoteIds((prev) => prev.filter((x) => x !== note.id));
                        onDeleteNote(note.id);
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <span className="field-hint">
              마음에 드는 가사가 나오면 우측 출력 모니터의 [노트 저장]을 눌러 나만의 취향 라이브러리를 쌓아보세요.
            </span>
          )}
        </div>
      </div>

      {/* 2. Detailed Lyric Writing Style & Techniques */}
      <div className="writing-style-deck">
        <div className="field-group">
          <div className="field-label-row">
            <span className="field-label">
              <Feather size={15} />
              표현 문체 ({LYRIC_STYLE_OPTIONS.length}종 · 최대 3개 조합)
            </span>
            <span className="field-hint">{writingStyles.length}개 선택됨</span>
          </div>
          <div className="chip-grid" role="group" aria-label="표현 문체 선택">
            {LYRIC_STYLE_OPTIONS.map((opt) => {
              const selected = writingStyles.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.hint}
                  aria-pressed={selected}
                  className={`patch-chip ${selected ? 'selected-accent' : ''}`}
                  onClick={() => toggleMulti(setWritingStyles, opt.id, 3)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <div className="field-label-row">
            <span className="field-label">
              <Sliders size={15} />
              세부 작사 기법 ({LYRIC_TECHNIQUE_OPTIONS.length}종 · 최대 3개 조합)
            </span>
            <span className="field-hint">{lyricTechniques.length}개 선택됨</span>
          </div>
          <div className="chip-grid" role="group" aria-label="세부 작사 기법 선택">
            {LYRIC_TECHNIQUE_OPTIONS.map((opt) => {
              const selected = lyricTechniques.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.hint}
                  aria-pressed={selected}
                  className={`patch-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleMulti(setLyricTechniques, opt.id, 3)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-row">
          <div className="field-group">
            <span className="field-label">화자 시점</span>
            <div className="segment-group">
              {PERSPECTIVE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`segment-btn ${perspective === opt.value ? 'active' : ''}`}
                  onClick={() => setPerspective(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">말투 / 어미</span>
            <div className="segment-group">
              {SPEECH_TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`segment-btn ${speechTone === opt.value ? 'active' : ''}`}
                  onClick={() => setSpeechTone(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Song Length Selector */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Clock size={15} />
            음악 길이 선택
          </span>
          <span className="field-hint">
            길이를 고르면 아래 곡 구성의 마디·줄 수가 목표 시간에 맞춰 자동 조정됩니다
          </span>
        </div>
        <div className="segment-group" role="group" aria-label="목표 음악 길이 선택">
          {SONG_LENGTH_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`segment-btn ${targetLength === opt.value ? 'active' : ''}`}
              onClick={() => handleSelectLength(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language & Structure Preset Selector */}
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
          <span className="field-label">곡 구성 프리셋</span>
          <div className="segment-group">
            {STRUCTURE_PRESET_METAS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segment-btn ${structure === opt.value ? 'active' : ''}`}
                onClick={() => handleSelectStructurePreset(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 & 4. Editable Detailed Song Structure Blueprint */}
      <div className="structure-blueprint" aria-label="커스텀 곡 세부 구성 편집기">
        <div className="structure-blueprint-head">
          <div className="structure-meta-title">
            <span className="field-label">
              <ListMusic size={15} />
              곡 세부 구성 편집 ({selectedPresetMeta.label})
            </span>
            <span className="structure-meta-pills">
              <span className="structure-pill">
                <Layers size={12} />
                {sections.length}섹션 · 총 {totalBars}마디 · {totalLyricLines}줄
              </span>
              <span className="structure-pill">
                <Clock size={12} />
                {estimateDurationText(totalBars, currentBpm)}
              </span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button type="button" className="btn-ghost" onClick={handleResetSections}>
              <RotateCcw size={13} />
              기본값
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowStructureEditor((v) => !v)}
            >
              {showStructureEditor ? '세부 편집 접기' : '세부 편집 펼치기'}
              {showStructureEditor ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        <p className="structure-summary">
          {selectedPresetMeta.summary}{' '}
          <span className="structure-bestfor">추천 장르: {selectedPresetMeta.bestFor}</span>
        </p>

        {/* Quick Intro Lyrics Control Banner */}
        {introSection && (
          <div className="intro-quick-bar">
            <div className="intro-quick-left">
              <span className="field-label" style={{ fontSize: 13 }}>
                인트로(Intro) 가사 설정
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={introSection.includeLyrics}
                className={`toggle-btn compact ${introSection.includeLyrics ? 'on' : ''}`}
                onClick={() =>
                  updateSection(introSection.uid, {
                    includeLyrics: !introSection.includeLyrics,
                    lineCount: !introSection.includeLyrics
                      ? Math.max(2, introSection.lineCount)
                      : introSection.lineCount,
                  })
                }
              >
                {introSection.includeLyrics ? '인트로 가사 넣기 ON' : '인트로 연주만 (가사 없음)'}
              </button>
            </div>
            <div className="intro-quick-steppers">
              {introSection.includeLyrics && (
                <div className="mini-stepper" aria-label="인트로 가사 줄 수">
                  <span className="stepper-label">가사</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      updateSection(introSection.uid, {
                        lineCount: Math.max(1, introSection.lineCount - 1),
                      })
                    }
                    aria-label="인트로 줄 수 감소"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="stepper-val">{introSection.lineCount}줄</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() =>
                      updateSection(introSection.uid, {
                        lineCount: Math.min(12, introSection.lineCount + 1),
                      })
                    }
                    aria-label="인트로 줄 수 증가"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              )}
              <div className="mini-stepper" aria-label="인트로 마디 수">
                <span className="stepper-label">길이</span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSection(introSection.uid, {
                      barCount: Math.max(2, introSection.barCount - 2),
                    })
                  }
                  aria-label="인트로 마디 수 감소"
                >
                  <Minus size={12} />
                </button>
                <span className="stepper-val">{introSection.barCount}마디</span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() =>
                    updateSection(introSection.uid, {
                      barCount: Math.min(16, introSection.barCount + 2),
                    })
                  }
                  aria-label="인트로 마디 수 증가"
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Visual Flow Timeline */}
        <div className="structure-flow" aria-label="곡 진행 순서">
          {sections.map((sec, idx) => (
            <React.Fragment key={sec.uid}>
              <div
                className={`flow-node ${sec.accent ? 'accent' : ''}`}
                title={`${sec.tag} — ${sec.role}`}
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
                <span className="flow-node-lines">
                  {sec.includeLyrics ? `${sec.lineCount}줄` : '연주'} · {sec.barCount}마디
                </span>
              </div>
              {idx < sections.length - 1 && (
                <ChevronRight size={13} className="flow-arrow" aria-hidden="true" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Editable Section-by-Section Rows (Drag & Drop supported) */}
        {showStructureEditor && (
          <div className="structure-detail-list">
            <div className="drag-hint-bar">
              <GripVertical size={13} />
              <span>각 섹션 왼쪽 손잡이를 마우스로 끌어 순서를 자유롭게 바꿀 수 있습니다.</span>
            </div>
            {sections.map((sec, idx) => {
              const isDragging = draggedIdx === idx;
              const isOverTop =
                dragOverInfo?.index === idx && dragOverInfo.position === 'top';
              const isOverBottom =
                dragOverInfo?.index === idx && dragOverInfo.position === 'bottom';

              return (
                <div
                  key={sec.uid}
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDrop={(e) => handleDrop(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`structure-detail-row editable ${sec.accent ? 'accent' : ''} ${isDragging ? 'dragging' : ''} ${isOverTop ? 'drag-over-top' : ''} ${isOverBottom ? 'drag-over-bottom' : ''}`}
                >
                  <span
                    className="drag-handle"
                    title="마우스로 드래그해 순서 변경"
                    aria-hidden="true"
                  >
                    <GripVertical size={15} />
                  </span>
                  <span className="structure-step-index">{idx + 1}</span>
                  <div className="structure-detail-main">
                    <div className="structure-edit-top">
                      <input
                        type="text"
                        className="section-inline-name"
                        value={sec.name}
                        onChange={(e) => updateSection(sec.uid, { name: e.target.value })}
                        aria-label={`${idx + 1}번 섹션 이름`}
                      />
                      <input
                        type="text"
                        className="section-inline-tag"
                        value={sec.tag}
                        onChange={(e) => updateSection(sec.uid, { tag: e.target.value })}
                        aria-label={`${sec.name} 메타태그`}
                      />

                      <button
                        type="button"
                        className={`lyric-toggle-pill ${sec.includeLyrics ? 'on' : ''}`}
                        onClick={() =>
                          updateSection(sec.uid, {
                            includeLyrics: !sec.includeLyrics,
                            lineCount: !sec.includeLyrics
                              ? Math.max(2, sec.lineCount)
                              : sec.lineCount,
                          })
                        }
                      >
                        {sec.includeLyrics ? '가사 포함' : '연주 전용'}
                      </button>

                      {sec.includeLyrics && (
                        <div className="mini-stepper">
                          <button
                            type="button"
                            className="stepper-btn"
                            onClick={() =>
                              updateSection(sec.uid, {
                                lineCount: Math.max(1, sec.lineCount - 1),
                              })
                            }
                            aria-label={`${sec.name} 줄 수 감소`}
                          >
                            <Minus size={11} />
                          </button>
                          <span className="stepper-val">{sec.lineCount}줄</span>
                          <button
                            type="button"
                            className="stepper-btn"
                            onClick={() =>
                              updateSection(sec.uid, {
                                lineCount: Math.min(16, sec.lineCount + 1),
                              })
                            }
                            aria-label={`${sec.name} 줄 수 증가`}
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      )}

                      <div className="mini-stepper">
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() =>
                            updateSection(sec.uid, {
                              barCount: Math.max(2, sec.barCount - 2),
                            })
                          }
                          aria-label={`${sec.name} 마디 수 감소`}
                        >
                          <Minus size={11} />
                        </button>
                        <span className="stepper-val">{sec.barCount}마디</span>
                        <button
                          type="button"
                          className="stepper-btn"
                          onClick={() =>
                            updateSection(sec.uid, {
                              barCount: Math.min(32, sec.barCount + 2),
                            })
                          }
                          aria-label={`${sec.name} 마디 수 증가`}
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      <div className="section-row-actions">
                        <button
                          type="button"
                          className="icon-tiny-btn"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                          aria-label={`${sec.name} 위로 이동`}
                          title="위로 이동"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-tiny-btn"
                          disabled={idx === sections.length - 1}
                          onClick={() => moveSection(idx, 1)}
                          aria-label={`${sec.name} 아래로 이동`}
                          title="아래로 이동"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-tiny-btn danger"
                          disabled={sections.length <= 1}
                          onClick={() => removeSection(sec.uid)}
                          aria-label={`${sec.name} 삭제`}
                          title="섹션 삭제"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      className="section-inline-role"
                      value={sec.role}
                      onChange={(e) => updateSection(sec.uid, { role: e.target.value })}
                      placeholder="이 섹션의 역할이나 보컬·연주 디렉션을 입력하세요"
                      aria-label={`${sec.name} 역할 메모`}
                    />
                  </div>
                </div>
              );
            })}

            {/* Add Section Bar */}
            <div className="add-section-bar">
              <span className="field-hint" style={{ fontWeight: 600 }}>
                섹션 추가:
              </span>
              {ADDABLE_SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.kind}
                  type="button"
                  className="add-section-btn"
                  onClick={() => addSection(tpl.kind)}
                >
                  <Plus size={12} />
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>
        )}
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
          {isLoading ? '가사 생성 중...' : '가사 생성'}
        </button>
      </div>
    </form>
  );
};
