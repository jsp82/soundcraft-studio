import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Disc3,
  ExternalLink,
  Flame,
  Gauge,
  Info,
  Mic,
  Piano,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import {
  DEFAULT_PATCH,
  GENRE_TAGS,
  INSTRUMENT_TAGS,
  MOOD_TAGS,
  MUSICAL_KEYS,
  STUDIO_PRESETS,
  TEXTURE_TAGS,
  VOCAL_TAGS,
  getTagById,
} from '../data/musicCatalog';
import { CatalogTag, StudioPatch } from '../types/music';

interface PatchBuilderPanelProps {
  patch: StudioPatch;
  onChangePatch: (next: StudioPatch) => void;
  onGenerate: (customNote: string) => void;
  onSendToWebAi: (customNote: string) => void;
  onGoToLyricStudio: () => void;
  lyricsLineCount: number;
  isLoading: boolean;
}

function getGroups(tags: CatalogTag[]): string[] {
  const seen = new Set<string>();
  const groups: string[] = [];
  for (const tag of tags) {
    if (tag.group && !seen.has(tag.group)) {
      seen.add(tag.group);
      groups.push(tag.group);
    }
  }
  return groups;
}

export const PatchBuilderPanel: React.FC<PatchBuilderPanelProps> = ({
  patch,
  onChangePatch,
  onGenerate,
  onSendToWebAi,
  onGoToLyricStudio,
  lyricsLineCount,
  isLoading,
}) => {
  const [customNote, setCustomNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [trendOnly, setTrendOnly] = useState(false);

  const [genreGroup, setGenreGroup] = useState('전체');
  const [instGroup, setInstGroup] = useState('전체');
  const [moodGroup, setMoodGroup] = useState('전체');
  const [vocalGroup, setVocalGroup] = useState('전체');

  const genreGroups = useMemo(() => ['전체', ...getGroups(GENRE_TAGS)], []);
  const instGroups = useMemo(() => ['전체', ...getGroups(INSTRUMENT_TAGS)], []);
  const moodGroups = useMemo(() => ['전체', ...getGroups(MOOD_TAGS)], []);
  const vocalGroups = useMemo(() => ['전체', ...getGroups(VOCAL_TAGS)], []);

  const filterTags = (tags: CatalogTag[], activeGroup: string): CatalogTag[] => {
    const q = searchQuery.trim().toLowerCase();
    return tags.filter((tag) => {
      if (trendOnly && !tag.isTrend) return false;
      if (!q && activeGroup !== '전체' && tag.group !== activeGroup) return false;
      if (q) {
        const hay = `${tag.label} ${tag.en} ${tag.group ?? ''} ${tag.hint ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  };

  const visibleGenres = filterTags(GENRE_TAGS, genreGroup);
  const visibleInstruments = filterTags(INSTRUMENT_TAGS, instGroup);
  const visibleMoods = filterTags(MOOD_TAGS, moodGroup);
  const visibleVocals = filterTags(VOCAL_TAGS, vocalGroup);
  const visibleTextures = filterTags(TEXTURE_TAGS, '전체');

  const toggleItem = (
    field: 'genres' | 'instruments' | 'moods' | 'vocals' | 'textures',
    id: string,
    maxCount: number,
  ) => {
    const current = patch[field];
    const exists = current.includes(id);
    const updated = exists
      ? current.filter((item) => item !== id)
      : current.length >= maxCount
        ? [...current.slice(1), id]
        : [...current, id];

    onChangePatch({
      ...patch,
      [field]: updated,
      ...(field === 'vocals' && !exists ? { instrumental: false } : {}),
    });
  };

  const handleReset = () => {
    onChangePatch(DEFAULT_PATCH);
    setCustomNote('');
    setSearchQuery('');
    setTrendOnly(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(customNote);
  };

  const selectedEntries: Array<{
    field: 'genres' | 'instruments' | 'moods' | 'vocals' | 'textures';
    categoryLabel: string;
    tag: CatalogTag;
  }> = [
    ...patch.genres.map((id) => ({ field: 'genres' as const, categoryLabel: '장르', tag: getTagById(id) })),
    ...patch.instruments.map((id) => ({ field: 'instruments' as const, categoryLabel: '악기', tag: getTagById(id) })),
    ...patch.moods.map((id) => ({ field: 'moods' as const, categoryLabel: '분위기', tag: getTagById(id) })),
    ...(patch.instrumental
      ? []
      : patch.vocals.map((id) => ({ field: 'vocals' as const, categoryLabel: '보컬', tag: getTagById(id) }))),
    ...patch.textures.map((id) => ({ field: 'textures' as const, categoryLabel: '질감', tag: getTagById(id) })),
  ].filter(
    (entry): entry is {
      field: 'genres' | 'instruments' | 'moods' | 'vocals' | 'textures';
      categoryLabel: string;
      tag: CatalogTag;
    } => Boolean(entry.tag),
  );

  return (
    <form className="console-deck" onSubmit={handleSubmit}>
      <div className="deck-header">
        <div>
          <h2 className="deck-title">2. 테마 빌더</h2>
          <p className="deck-desc">
            장르·악기·분위기·보컬·질감({GENRE_TAGS.length + INSTRUMENT_TAGS.length + MOOD_TAGS.length + VOCAL_TAGS.length + TEXTURE_TAGS.length}종)을 선택해 스타일 프롬프트만 깔끔하게 생성하세요.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={`sync-status-pill ${lyricsLineCount > 0 ? 'ready' : ''}`}>
            {lyricsLineCount > 0 ? `1단계 가사 ${lyricsLineCount}줄 연동됨` : '1단계 가사 미작성'}
          </span>
          <button type="button" className="btn-ghost" onClick={handleReset}>
            <RotateCcw size={14} />
            초기화
          </button>
        </div>
      </div>

      {/* Selected Theme Explanation Inspector */}
      <div className="selected-inspector" aria-label="선택한 테마 상세 설명">
        <div className="selected-inspector-head">
          <span className="field-label">
            <Info size={15} />
            선택한 테마 상세 설명 ({selectedEntries.length}개 · {patch.bpm} BPM · {patch.musicalKey})
          </span>
          <span className="field-hint">
            항목을 선택하면 어떤 사운드·분위기인지 바로 설명이 표시됩니다
          </span>
        </div>
        {selectedEntries.length > 0 ? (
          <div className="inspector-list">
            {selectedEntries.map(({ field, categoryLabel, tag }) => (
              <div key={`${field}-${tag.id}`} className="inspector-row">
                <span className={`inspector-cat ${field}`}>{categoryLabel}</span>
                <div className="inspector-text">
                  <div className="inspector-top-line">
                    <strong>{tag.label}</strong>
                    <code className="inspector-en">{tag.en}</code>
                  </div>
                  {tag.hint && <p className="inspector-hint">{tag.hint}</p>}
                </div>
                <button
                  type="button"
                  className="icon-tiny-btn"
                  aria-label={`${tag.label} 선택 해제`}
                  onClick={() => toggleItem(field, tag.id, 6)}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="field-hint" style={{ margin: 0 }}>
            아래에서 장르·악기·분위기·보컬을 선택하면 각 항목의 사운드 특징이 여기에 정리됩니다.
          </p>
        )}
      </div>

      {/* Quick Presets */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">추천 스튜디오 프리셋</span>
          <span className="field-hint">
            <span className="trend-dot-inline" aria-hidden="true" /> 표시는 최신 트렌드
          </span>
        </div>
        <div className="preset-strip">
          {STUDIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-btn"
              onClick={() => onChangePatch({ ...preset.patch })}
            >
              <span className="preset-name">
                {preset.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                {preset.name}
              </span>
              <span className="preset-desc">{preset.description}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search & Trend Filter Toolbar */}
      <div className="filter-toolbar">
        <div className="search-input-wrap">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="text"
            className="studio-input search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="장르, 악기, 분위기, 보컬 검색 (예: 개러지, Y2K, 기타, 몽환, 랩)"
            aria-label="음악 패치 검색"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          type="button"
          className={`trend-filter-btn ${trendOnly ? 'active' : ''}`}
          aria-pressed={trendOnly}
          onClick={() => setTrendOnly((v) => !v)}
        >
          <Flame size={14} />
          최신 트렌드만
        </button>
      </div>

      {/* Genres */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Disc3 size={15} />
            장르 ({GENRE_TAGS.length}종 · 최대 3개)
          </span>
          <span className="field-hint">{patch.genres.length}개 선택됨</span>
        </div>
        {!searchQuery && (
          <div className="subgroup-tabs" role="tablist" aria-label="장르 분류">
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
        )}
        <div className="chip-grid">
          {visibleGenres.length > 0 ? (
            visibleGenres.map((tag) => {
              const selected = patch.genres.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  title={tag.hint || tag.en}
                  className={`patch-chip ${selected ? 'selected-accent' : ''}`}
                  onClick={() => toggleItem('genres', tag.id, 3)}
                >
                  {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {tag.label}
                </button>
              );
            })
          ) : (
            <span className="field-hint">조건에 맞는 장르가 없습니다.</span>
          )}
        </div>
      </div>

      {/* Instruments */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Piano size={15} />
            악기 & 사운드 소스 ({INSTRUMENT_TAGS.length}종 · 최대 6개)
          </span>
          <span className="field-hint">{patch.instruments.length}개 선택됨</span>
        </div>
        {!searchQuery && (
          <div className="subgroup-tabs" role="tablist" aria-label="악기 분류">
            {instGroups.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={instGroup === g}
                className={`subgroup-tab ${instGroup === g ? 'active' : ''}`}
                onClick={() => setInstGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        <div className="chip-grid">
          {visibleInstruments.length > 0 ? (
            visibleInstruments.map((tag) => {
              const selected = patch.instruments.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  title={tag.hint ? `${tag.hint} (${tag.en})` : tag.en}
                  className={`patch-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleItem('instruments', tag.id, 6)}
                >
                  {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {tag.label}
                </button>
              );
            })
          ) : (
            <span className="field-hint">조건에 맞는 악기가 없습니다.</span>
          )}
        </div>
      </div>

      {/* Moods */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Waves size={15} />
            분위기 & 감정 ({MOOD_TAGS.length}종 · 최대 4개)
          </span>
          <span className="field-hint">{patch.moods.length}개 선택됨</span>
        </div>
        {!searchQuery && (
          <div className="subgroup-tabs" role="tablist" aria-label="분위기 분류">
            {moodGroups.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={moodGroup === g}
                className={`subgroup-tab ${moodGroup === g ? 'active' : ''}`}
                onClick={() => setMoodGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        <div className="chip-grid">
          {visibleMoods.length > 0 ? (
            visibleMoods.map((tag) => {
              const selected = patch.moods.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  title={tag.hint ? `${tag.hint} (${tag.en})` : tag.en}
                  className={`patch-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleItem('moods', tag.id, 4)}
                >
                  {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {tag.label}
                </button>
              );
            })
          ) : (
            <span className="field-hint">조건에 맞는 분위기가 없습니다.</span>
          )}
        </div>
      </div>

      {/* Vocals */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <Mic size={15} />
            보컬 스타일 ({VOCAL_TAGS.length}종 · 최대 2개)
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={patch.instrumental}
            className={`toggle-btn ${patch.instrumental ? 'on' : ''}`}
            onClick={() =>
              onChangePatch({
                ...patch,
                instrumental: !patch.instrumental,
                vocals: !patch.instrumental ? [] : patch.vocals,
              })
            }
          >
            {patch.instrumental ? '연주곡 모드 (보컬 없음)' : '보컬 사용 중'}
          </button>
        </div>
        {!searchQuery && (
          <div className="subgroup-tabs" role="tablist" aria-label="보컬 분류">
            {vocalGroups.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={vocalGroup === g}
                className={`subgroup-tab ${vocalGroup === g ? 'active' : ''}`}
                onClick={() => setVocalGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>
        )}
        <div className="chip-grid">
          {visibleVocals.length > 0 ? (
            visibleVocals.map((tag) => {
              const selected = !patch.instrumental && patch.vocals.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  title={tag.hint ? `${tag.hint} (${tag.en})` : tag.en}
                  disabled={patch.instrumental}
                  className={`patch-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleItem('vocals', tag.id, 2)}
                >
                  {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {tag.label}
                </button>
              );
            })
          ) : (
            <span className="field-hint">조건에 맞는 보컬 스타일이 없습니다.</span>
          )}
        </div>
      </div>

      {/* Production Texture */}
      <div className="field-group">
        <div className="field-label-row">
          <span className="field-label">
            <SlidersHorizontal size={15} />
            믹싱 & 프로덕션 질감 ({TEXTURE_TAGS.length}종 · 최대 3개)
          </span>
          <span className="field-hint">{patch.textures.length}개 선택됨</span>
        </div>
        <div className="chip-grid">
          {visibleTextures.length > 0 ? (
            visibleTextures.map((tag) => {
              const selected = patch.textures.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  title={tag.hint ? `${tag.hint} (${tag.en})` : tag.en}
                  className={`patch-chip ${selected ? 'selected' : ''}`}
                  onClick={() => toggleItem('textures', tag.id, 3)}
                >
                  {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                  {tag.label}
                </button>
              );
            })
          ) : (
            <span className="field-hint">조건에 맞는 질감이 없습니다.</span>
          )}
        </div>
      </div>

      {/* Tempo, Key, Energy */}
      <div className="param-deck">
        <div className="field-group">
          <div className="field-label-row">
            <label htmlFor="bpm-slider" className="field-label">
              <Gauge size={14} />
              템포
            </label>
            <span className="bpm-readout">{patch.bpm} BPM</span>
          </div>
          <input
            id="bpm-slider"
            type="range"
            min={55}
            max={175}
            step={1}
            className="studio-range"
            value={patch.bpm}
            onChange={(e) =>
              onChangePatch({ ...patch, bpm: Number(e.target.value) })
            }
          />
        </div>

        <div className="field-group">
          <label htmlFor="key-select" className="field-label">
            조성 (Key)
          </label>
          <select
            id="key-select"
            className="studio-select"
            value={patch.musicalKey}
            onChange={(e) =>
              onChangePatch({ ...patch, musicalKey: e.target.value })
            }
          >
            {MUSICAL_KEYS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <span className="field-label">에너지 다이내믹</span>
          <div className="segment-group">
            {(
              [
                { value: 'low', label: '잔잔함' },
                { value: 'medium', label: '보통' },
                { value: 'high', label: '강렬함' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segment-btn ${patch.energy === opt.value ? 'active' : ''}`}
                onClick={() => onChangePatch({ ...patch, energy: opt.value })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="builder-note" className="field-label">
          추가 프로덕션 지시 (선택)
        </label>
        <input
          id="builder-note"
          type="text"
          className="studio-input"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="예: jazz piano solo in bridge, UK garage vocal chop drop"
        />
      </div>

      <div className="deck-actions">
        <div className="action-cluster">
          <button type="submit" className="btn-primary" disabled={isLoading}>
            <Sparkles size={15} />
            {isLoading ? '프롬프트 생성 중...' : '테마 프롬프트 생성'}
          </button>
          <button
            type="button"
            className="btn-bridge"
            onClick={() => onSendToWebAi(customNote)}
          >
            <ExternalLink size={15} />
            구독 웹 AI로 생성
          </button>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={onGoToLyricStudio}
        >
          다음: 3. Suno AI 프롬프트 보기
          <ArrowRight size={16} />
        </button>
      </div>
    </form>
  );
};
