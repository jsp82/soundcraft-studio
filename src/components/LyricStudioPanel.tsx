import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eraser,
  ExternalLink,
  FileAudio,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  GENRE_TAGS,
  INSTRUMENT_TAGS,
  MOOD_TAGS,
  VOCAL_TAGS,
  getTagById,
} from '../data/musicCatalog';
import { StudioPatch } from '../types/music';

interface LyricStudioPanelProps {
  patch: StudioPatch;
  onChangePatch: (next: StudioPatch) => void;
  customLyrics: string;
  onChangeLyrics: (value: string) => void;
  onGenerate: (autoStructure: boolean, customDirective: string) => void;
  onSendToWebAi: (autoStructure: boolean, customDirective: string) => void;
  onGoToBuilder: () => void;
  isLoading: boolean;
}

const SAMPLE_LYRICS = `오늘도 수고 많았어, 무거운 가방을 내려놔
아무도 몰랐던 너의 한숨을 나는 다 들었어
창밖엔 조용히 비가 내리고 가로등은 번져가
잠시 멈춰 서서 숨을 고르자, 서두르지 않아도 돼

괜찮아, 조금 느리게 가도 괜찮아
흔들리는 밤이 지나면 따뜻한 빛이 찾아올 테니
혼자 견디지 마, 이 노래가 너의 곁에 머물게
지친 하루의 끝에서 너를 꼭 안아줄게`;

export const LyricStudioPanel: React.FC<LyricStudioPanelProps> = ({
  patch,
  onChangePatch,
  customLyrics,
  onChangeLyrics,
  onGenerate,
  onSendToWebAi,
  onGoToBuilder,
  isLoading,
}) => {
  const [autoStructure, setAutoStructure] = useState(true);
  const [customDirective, setCustomDirective] = useState('');
  const [showQuickEdit, setShowQuickEdit] = useState(false);
  const [quickFilter, setQuickFilter] = useState('');

  const matchQuick = (label: string, en: string) => {
    const q = quickFilter.trim().toLowerCase();
    if (!q) return true;
    return `${label} ${en}`.toLowerCase().includes(q);
  };

  const removeTag = (
    field: 'genres' | 'instruments' | 'moods' | 'vocals',
    id: string,
  ) => {
    onChangePatch({
      ...patch,
      [field]: patch[field].filter((item) => item !== id),
    });
  };

  const toggleQuickTag = (
    field: 'genres' | 'instruments' | 'moods' | 'vocals',
    id: string,
    max: number,
  ) => {
    const curr = patch[field];
    const exists = curr.includes(id);
    const updated = exists
      ? curr.filter((x) => x !== id)
      : curr.length >= max
        ? [...curr.slice(1), id]
        : [...curr, id];
    onChangePatch({
      ...patch,
      [field]: updated,
      ...(field === 'vocals' ? { instrumental: false } : {}),
    });
  };

  const lineCount = customLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLyrics.trim()) return;
    onGenerate(autoStructure, customDirective);
  };

  return (
    <form className="console-deck" onSubmit={handleSubmit}>
      <div className="deck-header">
        <div>
          <h2 className="deck-title">선택 스타일 + 별도 가사 통합 스튜디오</h2>
          <p className="deck-desc">
            3번에서 고른 장르·악기·보컬 설정에 직접 쓴 가사를 결합해, 가사 정서에 딱 맞는 최종 프롬프트와 섹션 태그를 생성합니다.
          </p>
        </div>
      </div>

      {/* Synced Patch Summary Box */}
      <div className="patch-summary-box">
        <div className="patch-summary-head">
          <span className="patch-summary-title">
            <SlidersHorizontal size={15} />
            연동된 3번 패치 설정 ({patch.bpm} BPM · {patch.musicalKey})
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShowQuickEdit((v) => !v)}
            >
              빠른 수정
              {showQuickEdit ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button type="button" className="btn-ghost" onClick={onGoToBuilder}>
              3번 빌더 열기
            </button>
          </div>
        </div>

        <div className="patch-tag-row">
          {patch.genres.map((id) => (
            <span key={`g-${id}`} className="patch-pill genre">
              {getTagById(id)?.label ?? id}
              <button
                type="button"
                className="patch-pill-remove"
                aria-label={`${getTagById(id)?.label} 제거`}
                onClick={() => removeTag('genres', id)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {patch.instruments.map((id) => (
            <span key={`i-${id}`} className="patch-pill">
              {getTagById(id)?.label ?? id}
              <button
                type="button"
                className="patch-pill-remove"
                aria-label={`${getTagById(id)?.label} 제거`}
                onClick={() => removeTag('instruments', id)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {patch.moods.map((id) => (
            <span key={`m-${id}`} className="patch-pill">
              {getTagById(id)?.label ?? id}
              <button
                type="button"
                className="patch-pill-remove"
                aria-label={`${getTagById(id)?.label} 제거`}
                onClick={() => removeTag('moods', id)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {patch.vocals.map((id) => (
            <span key={`v-${id}`} className="patch-pill vocal">
              {getTagById(id)?.label ?? id}
              <button
                type="button"
                className="patch-pill-remove"
                aria-label={`${getTagById(id)?.label} 제거`}
                onClick={() => removeTag('vocals', id)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {patch.genres.length === 0 &&
            patch.instruments.length === 0 &&
            patch.moods.length === 0 && (
              <span className="field-hint">
                선택된 패치가 없습니다. 빠른 수정을 열거나 3번 메뉴에서 스타일을 선택해 주세요.
              </span>
            )}
        </div>

        {showQuickEdit && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              paddingTop: 10,
              borderTop: '1px solid var(--border-panel)',
            }}
          >
            <input
              type="text"
              className="studio-input"
              value={quickFilter}
              onChange={(e) => setQuickFilter(e.target.value)}
              placeholder="빠른 태그 검색 (예: 개러지, Y2K, 피아노, 슈게이즈, 랩)"
            />

            <div className="field-group">
              <span className="field-hint">장르 빠른 토글</span>
              <div className="chip-grid">
                {GENRE_TAGS.filter((t) => matchQuick(t.label, t.en))
                  .slice(0, quickFilter ? 34 : 14)
                  .map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      className={`patch-chip ${patch.genres.includes(tag.id) ? 'selected-accent' : ''}`}
                      onClick={() => toggleQuickTag('genres', tag.id, 3)}
                    >
                      {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                      {tag.label}
                    </button>
                  ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-hint">악기 빠른 토글</span>
              <div className="chip-grid">
                {INSTRUMENT_TAGS.filter((t) => matchQuick(t.label, t.en))
                  .slice(0, quickFilter ? 36 : 14)
                  .map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      className={`patch-chip ${patch.instruments.includes(tag.id) ? 'selected' : ''}`}
                      onClick={() => toggleQuickTag('instruments', tag.id, 6)}
                    >
                      {tag.isTrend && <span className="trend-dot-inline" aria-hidden="true" />}
                      {tag.label}
                    </button>
                  ))}
              </div>
            </div>

            <div className="field-group">
              <span className="field-hint">분위기 / 보컬 빠른 토글</span>
              <div className="chip-grid">
                {MOOD_TAGS.filter((t) => matchQuick(t.label, t.en))
                  .slice(0, quickFilter ? 28 : 10)
                  .map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      className={`patch-chip ${patch.moods.includes(tag.id) ? 'selected' : ''}`}
                      onClick={() => toggleQuickTag('moods', tag.id, 4)}
                    >
                      {tag.label}
                    </button>
                  ))}
                {VOCAL_TAGS.filter((t) => matchQuick(t.label, t.en))
                  .slice(0, quickFilter ? 24 : 10)
                  .map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      className={`patch-chip ${patch.vocals.includes(tag.id) ? 'selected' : ''}`}
                      onClick={() => toggleQuickTag('vocals', tag.id, 2)}
                    >
                      {tag.label}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Custom Lyrics Editor */}
      <div className="field-group">
        <div className="field-label-row">
          <label htmlFor="custom-lyrics-input" className="field-label">
            <FileAudio size={15} />
            별도 가사 입력
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="field-hint">
              {lineCount}줄 · {customLyrics.length}자
            </span>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onChangeLyrics(SAMPLE_LYRICS)}
            >
              샘플 넣기
            </button>
            {customLyrics && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onChangeLyrics('')}
              >
                <Eraser size={13} />
                비우기
              </button>
            )}
          </div>
        </div>
        <textarea
          id="custom-lyrics-input"
          className="studio-textarea lyrics-editor"
          value={customLyrics}
          onChange={(e) => onChangeLyrics(e.target.value)}
          placeholder="직접 작성한 가사를 붙여넣거나, 1번 메뉴에서 생성한 가사를 보내보세요. 빈 줄로 문단을 나누면 [Verse]와 [Chorus]를 더 정확히 배치합니다."
          required
        />
      </div>

      {/* Auto-tag toggle */}
      <div className="toggle-row">
        <div className="toggle-copy">
          <div className="field-label">
            <Wand2 size={15} />
            [Verse] / [Chorus] 및 연주 지시 태그 자동 배치
          </div>
          <span className="field-hint">
            가사 원문은 유지하면서 선택한 악기와 보컬에 맞는 섹션 연출 태그를 삽입합니다.
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={autoStructure}
          className={`toggle-btn ${autoStructure ? 'on' : ''}`}
          onClick={() => setAutoStructure((v) => !v)}
        >
          {autoStructure ? '자동 배치 ON' : '원문 유지'}
        </button>
      </div>

      <div className="field-group">
        <label htmlFor="lyric-studio-directive" className="field-label">
          추가 보컬 / 편곡 연출 요청 (선택)
        </label>
        <input
          id="lyric-studio-directive"
          type="text"
          className="studio-input"
          value={customDirective}
          onChange={(e) => setCustomDirective(e.target.value)}
          placeholder="예: 후반부 후렴에서 스트링이 폭발적으로 고조되게, 1절은 속삭이듯 시작"
        />
      </div>

      <div className="deck-actions">
        <button
          type="button"
          className="btn-bridge"
          disabled={!customLyrics.trim()}
          onClick={() => onSendToWebAi(autoStructure, customDirective)}
        >
          <ExternalLink size={15} />
          구독 웹 AI로 생성
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading || !customLyrics.trim()}
        >
          <Sparkles size={16} />
          {isLoading ? '가사 맞춤 프롬프트 생성 중...' : '가사 맞춤 프롬프트 생성'}
        </button>
      </div>
    </form>
  );
};
