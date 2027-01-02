import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { getTagLabels } from '../data/musicCatalog';
import { FinalSunoPromptBundle, StudioPatch, TargetPlatform } from '../types/music';

interface LyricStudioPanelProps {
  patch: StudioPatch;
  customLyrics: string;
  platform: TargetPlatform;
  onChangePlatform: (next: TargetPlatform) => void;
  finalBundle: FinalSunoPromptBundle | null;
  onGenerateFinalPrompt: () => void;
  onUpdateSongTitle: (title: string) => void;
  activeModelLabel: string;
  onGoToBuilder: () => void;
  onGoToLyrics: () => void;
  onNotify: (msg: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const LyricStudioPanel: React.FC<LyricStudioPanelProps> = ({
  patch,
  customLyrics,
  platform,
  onChangePlatform,
  finalBundle,
  onGenerateFinalPrompt,
  onUpdateSongTitle,
  activeModelLabel,
  onGoToBuilder,
  onGoToLyrics,
  onNotify,
  isLoading,
  error,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const genreLabels = getTagLabels(patch.genres);
  const vocalLabels = patch.instrumental ? ['연주곡'] : getTagLabels(patch.vocals);
  const lyricLineCount = customLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => Boolean(l) && !/^\[.*\]$/.test(l)).length;
  const themeTagCount =
    patch.genres.length +
    patch.instruments.length +
    patch.moods.length +
    patch.vocals.length +
    patch.textures.length;

  const maxGuide = platform === 'suno' ? 1000 : 800;

  const handleCopy = async (text: string, key: string, label: string) => {
    if (!text.trim()) {
      onNotify(`복사할 ${label} 내용이 없습니다.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`${label} 복사 완료`);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify('클립보드 복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.');
    }
  };

  const handleCopyAll = () => {
    if (!finalBundle) return;
    const allText = [
      `[노래 제목]\n${finalBundle.songTitle}`,
      finalBundle.lyrics ? `\n[가사]\n${finalBundle.lyrics}` : '',
      `\n[구분 프롬프트]\n${finalBundle.structuredPrompt}`,
      `\n[${finalBundle.platform.toUpperCase()} STYLE PROMPT]\n${finalBundle.compactStylePrompt}`,
      finalBundle.excludePrompt ? `\n[EXCLUDE STYLES]\n${finalBundle.excludePrompt}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    void handleCopy(allText, 'all', '제목·가사·프롬프트 전체');
  };

  return (
    <section className="export-desk" aria-label="3단계 최종 프롬프트 생성">
      {/* Header & Primary Action Bar */}
      <div className="export-desk-head">
        <div>
          <h2 className="export-desk-title">3. 프롬프트 생성</h2>
          <div className="meta-badges" style={{ marginTop: 6 }}>
            <span className="meta-chip highlight">
              1단계 가사 {lyricLineCount > 0 ? `${lyricLineCount}줄 준비됨` : '미작성'}
            </span>
            <span className="meta-chip">
              2단계 테마 {themeTagCount}개 · {patch.bpm} BPM · {patch.musicalKey}
            </span>
            {genreLabels.map((g) => (
              <span key={g} className="meta-chip">
                {g}
              </span>
            ))}
            {vocalLabels.map((v) => (
              <span key={v} className="meta-chip">
                {v}
              </span>
            ))}
          </div>
        </div>

        <div className="export-head-actions">
          <div className="platform-switch" role="group" aria-label="타겟 플랫폼">
            <button
              type="button"
              className={`platform-btn ${platform === 'suno' ? 'active' : ''}`}
              onClick={() => onChangePlatform('suno')}
            >
              SUNO
            </button>
            <button
              type="button"
              className={`platform-btn ${platform === 'udio' ? 'active' : ''}`}
              onClick={() => onChangePlatform('udio')}
            >
              UDIO
            </button>
          </div>

          <button type="button" className="monitor-action-btn compact" onClick={onGoToLyrics}>
            <FileText size={14} />
            1. 가사 보기
          </button>
          <button type="button" className="monitor-action-btn compact" onClick={onGoToBuilder}>
            <SlidersHorizontal size={14} />
            2. 테마 보기
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ minHeight: 38, padding: '0 16px', fontSize: 13.5 }}
            disabled={isLoading}
            onClick={onGenerateFinalPrompt}
            title={`현재 모델(${activeModelLabel})로 가사·테마 궁합 검토 후 최종 프롬프트 생성`}
          >
            {isLoading ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
            {isLoading ? '가사·테마 검토 및 생성 중...' : '프롬프트 생성'}
          </button>
          {finalBundle && (
            <button
              type="button"
              className="monitor-action-btn compact primary"
              onClick={handleCopyAll}
            >
              {copiedKey === 'all' ? <Check size={14} /> : <Copy size={14} />}
              전체 복사
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="monitor-error" role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="monitor-empty export-empty-box">
          <div className="monitor-empty-icon">
            <Loader2 size={22} className="spin" />
          </div>
          <h3>가사와 테마의 궁합을 검토하고 최종 프롬프트를 생성 중입니다</h3>
          <p>
            장르·곡 구성·보컬 스타일·악기·분위기를 항목별로 정리하고 있습니다 ({activeModelLabel}).
          </p>
        </div>
      ) : !finalBundle ? (
        <div className="monitor-empty export-empty-box">
          <div className="monitor-empty-icon">
            <Sparkles size={20} />
          </div>
          <h3>[프롬프트 생성] 버튼을 눌러 최종 결과를 만들어 주세요</h3>
          <p>
            1단계에서 만든 가사와 2단계 테마 설정이 잘 맞는지 자동으로 검토한 뒤,
            <strong> 노래 제목 → 가사 → 항목별 구분 프롬프트</strong> 순서로 깔끔하게 생성합니다.
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: 8 }}
            onClick={onGenerateFinalPrompt}
          >
            <Sparkles size={15} />
            프롬프트 생성
          </button>
        </div>
      ) : (
        <div className="final-bundle-stack">
          {/* 1. 노래 제목 */}
          <section className="output-block" aria-label="1. 노래 제목">
            <div className="output-block-head">
              <span className="output-block-label">
                1. 노래 제목
                <span className="meta-chip highlight" style={{ marginLeft: 6 }}>
                  {finalBundle.modelLabel
                    ? finalBundle.modelLabel.toUpperCase()
                    : finalBundle.engineUsed.toUpperCase()}
                </span>
              </span>
              <button
                type="button"
                className={`copy-mini-btn ${copiedKey === 'title' ? 'copied' : ''}`}
                onClick={() => void handleCopy(finalBundle.songTitle, 'title', '노래 제목')}
              >
                {copiedKey === 'title' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'title' ? '복사됨' : '복사'}
              </button>
            </div>
            <div className="song-title-box">
              <input
                type="text"
                className="song-title-input"
                value={finalBundle.songTitle}
                onChange={(e) => onUpdateSongTitle(e.target.value)}
                aria-label="노래 제목 수정"
              />
            </div>
          </section>

          {/* 2. 가사 (심플 구성 메타태그 1개 박스) */}
          <section className="output-block" aria-label="2. 가사">
            <div className="output-block-head">
              <span className="output-block-label">
                2. 가사 ([Intro] · [Verse 1] · [Chorus] 구성 메타태그)
              </span>
              <button
                type="button"
                className={`copy-mini-btn ${copiedKey === 'lyrics' ? 'copied' : ''}`}
                onClick={() => void handleCopy(finalBundle.lyrics, 'lyrics', '가사')}
              >
                {copiedKey === 'lyrics' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'lyrics' ? '복사됨' : '복사'}
              </button>
            </div>
            {finalBundle.lyrics ? (
              <div className="lyrics-output export-lyrics-tall">
                {finalBundle.lyrics.split('\n').map((line, i) => {
                  const isMetaTag = /^\[.*\]$/.test(line.trim());
                  return (
                    <div
                      key={i}
                      className={isMetaTag ? 'lyric-tag-line' : 'lyric-text-line'}
                    >
                      {line || '\u00A0'}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="output-code" style={{ color: 'var(--ink-monitor-muted)' }}>
                (1단계 가사가 없어 연주곡 모드로 생성되었습니다)
              </div>
            )}
          </section>

          {/* 3. 생성 프롬프트 (검토 리포트 + 항목별 구분 프롬프트 + Suno 한줄 복사 + Exclude) */}
          <section className="output-block" aria-label="3. 생성 프롬프트">
            <div className="output-block-head">
              <span className="output-block-label">
                3. 생성 프롬프트 (항목별 구분)
              </span>
              <button
                type="button"
                className={`copy-mini-btn ${copiedKey === 'structured' ? 'copied' : ''}`}
                onClick={() =>
                  void handleCopy(finalBundle.structuredPrompt, 'structured', '구분 프롬프트')
                }
              >
                {copiedKey === 'structured' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'structured' ? '복사됨' : '구분 프롬프트 복사'}
              </button>
            </div>

            {/* Compatibility Review Strip */}
            <div className="review-banner">
              <div className="review-banner-head">
                <CheckCircle2 size={14} />
                <strong>가사 · 테마 궁합 검토: {finalBundle.compatibilityScore}</strong>
              </div>
              <ul className="review-points">
                {finalBundle.compatibilityReview.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            {/* Categorized Prompt Breakdown */}
            <div className="breakdown-grid">
              <div className="breakdown-item">
                <span className="breakdown-label">장르 (Genre)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.genre}</p>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">곡 구성 (Song Structure)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.structure}</p>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">보컬 스타일 (Vocal Style)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.vocalStyle}</p>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">악기 구성 (Instruments)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.instruments}</p>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">분위기 (Mood & Atmosphere)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.mood}</p>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">템포 · 조성 · 믹싱 (Tempo / Key / Mix)</span>
                <p className="breakdown-value">{finalBundle.sectionsBreakdown.tempoAndMix}</p>
              </div>
            </div>
          </section>

          {/* Compact Suno/Udio Paste-Ready Prompt & Exclude */}
          <div className="export-prompt-grid">
            <section className="output-block" aria-label="Suno 한줄 Style Prompt">
              <div className="output-block-head">
                <span className="output-block-label">
                  {finalBundle.platform.toUpperCase()} 바로 붙여넣기용 Style Prompt
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className={`char-meter ${finalBundle.compactStylePrompt.length > 200 && platform === 'suno' ? 'warn' : ''}`}
                  >
                    {finalBundle.compactStylePrompt.length} / {maxGuide}자
                  </span>
                  <button
                    type="button"
                    className={`copy-mini-btn ${copiedKey === 'compact' ? 'copied' : ''}`}
                    onClick={() =>
                      void handleCopy(finalBundle.compactStylePrompt, 'compact', 'Style Prompt')
                    }
                  >
                    {copiedKey === 'compact' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === 'compact' ? '복사됨' : '복사'}
                  </button>
                </div>
              </div>
              <pre className="output-code">{finalBundle.compactStylePrompt}</pre>
            </section>

            {finalBundle.excludePrompt && (
              <section className="output-block" aria-label="제외 스타일">
                <div className="output-block-head">
                  <span className="output-block-label">Exclude Styles (부정 태그)</span>
                  <button
                    type="button"
                    className={`copy-mini-btn ${copiedKey === 'exclude' ? 'copied' : ''}`}
                    onClick={() =>
                      void handleCopy(finalBundle.excludePrompt, 'exclude', 'Exclude Styles')
                    }
                  >
                    {copiedKey === 'exclude' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === 'exclude' ? '복사됨' : '복사'}
                  </button>
                </div>
                <pre className="output-code">{finalBundle.excludePrompt}</pre>
              </section>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
