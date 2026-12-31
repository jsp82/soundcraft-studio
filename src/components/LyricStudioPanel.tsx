import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Loader2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { getTagLabels } from '../data/musicCatalog';
import {
  buildStylePromptFromPatch,
  formatLyricsWithStudioTags,
  simplifySectionMetaTags,
} from '../engine/localGenerator';
import { StudioPatch, TargetPlatform } from '../types/music';

interface LyricStudioPanelProps {
  patch: StudioPatch;
  customLyrics: string;
  platform: TargetPlatform;
  onChangePlatform: (next: TargetPlatform) => void;
  finalStyleOverride: string;
  finalExcludeOverride: string;
  activeModelLabel: string;
  onRefineWithAi: () => void;
  onGoToBuilder: () => void;
  onGoToLyrics: () => void;
  onNotify: (msg: string) => void;
  isLoading: boolean;
}

export const LyricStudioPanel: React.FC<LyricStudioPanelProps> = ({
  patch,
  customLyrics,
  platform,
  onChangePlatform,
  finalStyleOverride,
  finalExcludeOverride,
  activeModelLabel,
  onRefineWithAi,
  onGoToBuilder,
  onGoToLyrics,
  onNotify,
  isLoading,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const effectivePatch: StudioPatch = useMemo(
    () => ({
      ...patch,
      instrumental: customLyrics.trim() ? false : patch.instrumental,
      vocals:
        customLyrics.trim() && patch.vocals.length === 0
          ? ['female-soft']
          : patch.vocals,
    }),
    [patch, customLyrics],
  );

  const computedPrompts = useMemo(
    () => buildStylePromptFromPatch(effectivePatch, platform),
    [effectivePatch, platform],
  );

  const finalStylePrompt = finalStyleOverride.trim() || computedPrompts.stylePrompt;
  const finalExcludePrompt = finalExcludeOverride.trim() || computedPrompts.excludePrompt;

  // Clean structure-only meta-tags: [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Bridge], [Interlude], [Outro]
  const cleanStructuredLyrics = useMemo(() => {
    if (!customLyrics.trim()) return '';
    const structured = formatLyricsWithStudioTags(customLyrics, effectivePatch, true);
    return simplifySectionMetaTags(structured);
  }, [customLyrics, effectivePatch]);

  const genreLabels = getTagLabels(effectivePatch.genres);
  const vocalLabels = effectivePatch.instrumental
    ? ['연주곡']
    : getTagLabels(effectivePatch.vocals);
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

  const handleCopyBundle = () => {
    const bundle = [
      `[${platform.toUpperCase()} FINAL STYLE PROMPT]`,
      finalStylePrompt,
      finalExcludePrompt ? `\n[EXCLUDE STYLES]\n${finalExcludePrompt}` : '',
      cleanStructuredLyrics ? `\n[LYRICS]\n${cleanStructuredLyrics}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    void handleCopy(bundle, 'all', '최종 프롬프트 & 가사 전체');
  };

  return (
    <section className="export-desk" aria-label="3단계 Suno AI 최종 프롬프트 결과">
      {/* Compact Header Bar */}
      <div className="export-desk-head">
        <div>
          <h2 className="export-desk-title">3. Suno AI 최종 프롬프트 결과</h2>
          <div className="meta-badges" style={{ marginTop: 6 }}>
            <span className="meta-chip highlight">{platform.toUpperCase()} READY</span>
            <span className="meta-chip">{effectivePatch.bpm} BPM</span>
            <span className="meta-chip">{effectivePatch.musicalKey}</span>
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
            1. 가사 수정
          </button>
          <button type="button" className="monitor-action-btn compact" onClick={onGoToBuilder}>
            <SlidersHorizontal size={14} />
            2. 테마 수정
          </button>
          <button
            type="button"
            className="monitor-action-btn compact"
            disabled={isLoading}
            onClick={onRefineWithAi}
            title={`현재 선택 모델(${activeModelLabel})로 최종 프롬프트 다듬기`}
          >
            {isLoading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
            AI로 최종 다듬기
          </button>
          <button
            type="button"
            className="monitor-action-btn compact primary"
            onClick={handleCopyBundle}
          >
            {copiedKey === 'all' ? <Check size={14} /> : <Copy size={14} />}
            전체 복사
          </button>
        </div>
      </div>

      {/* Block 1: Final Style Prompt & Exclude Styles */}
      <div className="export-prompt-grid">
        <section className="output-block" aria-label="최종 스타일 프롬프트">
          <div className="output-block-head">
            <span className="output-block-label">
              최종 프롬프트 — Style Prompt ({platform.toUpperCase()})
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                className={`char-meter ${finalStylePrompt.length > 200 && platform === 'suno' ? 'warn' : ''}`}
              >
                {finalStylePrompt.length} / {maxGuide}자
              </span>
              <button
                type="button"
                className={`copy-mini-btn ${copiedKey === 'style' ? 'copied' : ''}`}
                onClick={() => void handleCopy(finalStylePrompt, 'style', '최종 프롬프트')}
              >
                {copiedKey === 'style' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'style' ? '복사됨' : '복사'}
              </button>
            </div>
          </div>
          <pre className="output-code">{finalStylePrompt}</pre>
        </section>

        {finalExcludePrompt && (
          <section className="output-block" aria-label="제외 스타일">
            <div className="output-block-head">
              <span className="output-block-label">Exclude Styles (부정 태그)</span>
              <button
                type="button"
                className={`copy-mini-btn ${copiedKey === 'exclude' ? 'copied' : ''}`}
                onClick={() => void handleCopy(finalExcludePrompt, 'exclude', 'Exclude Styles')}
              >
                {copiedKey === 'exclude' ? <Check size={13} /> : <Copy size={13} />}
                {copiedKey === 'exclude' ? '복사됨' : '복사'}
              </button>
            </div>
            <pre className="output-code">{finalExcludePrompt}</pre>
          </section>
        )}
      </div>

      {/* Block 2: Single Clean Lyrics Output with Structure-Only Meta-tags */}
      {customLyrics.trim() ? (
        <section className="output-block" aria-label="최종 가사 (구성 메타태그)">
          <div className="output-block-head">
            <span className="output-block-label">
              최종 가사 ([Intro] · [Verse 1] · [Chorus] 구성 태그 전용)
            </span>
            <button
              type="button"
              className={`copy-mini-btn ${copiedKey === 'lyrics' ? 'copied' : ''}`}
              onClick={() => void handleCopy(cleanStructuredLyrics, 'lyrics', '최종 가사')}
            >
              {copiedKey === 'lyrics' ? <Check size={13} /> : <Copy size={13} />}
              {copiedKey === 'lyrics' ? '복사됨' : '복사'}
            </button>
          </div>
          <div className="lyrics-output export-lyrics-tall">
            {cleanStructuredLyrics.split('\n').map((line, i) => {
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
        </section>
      ) : (
        <div className="monitor-empty export-empty-box">
          <h3>아직 1단계에서 생성된 가사가 없습니다</h3>
          <p>
            [1. 가사 생성]에서 가사를 먼저 만들면 이곳에 구성 메타태그(`[Intro]`, `[Verse 1]` 등)만 깔끔하게 정리된 최종 가사와 프롬프트가 표시됩니다.
          </p>
          <button
            type="button"
            className="monitor-action-btn compact primary"
            onClick={onGoToLyrics}
            style={{ marginTop: 6 }}
          >
            <FileText size={14} />
            1. 가사 생성으로 이동
          </button>
        </div>
      )}
    </section>
  );
};
