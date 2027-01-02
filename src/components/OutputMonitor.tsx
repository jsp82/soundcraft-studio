import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookmarkPlus,
  Check,
  Copy,
  History,
  Loader2,
  Pencil,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PromptResult, StudioPatch, TargetPlatform } from '../types/music';

interface OutputMonitorProps {
  result: PromptResult | null;
  platform: TargetPlatform;
  onChangePlatform: (next: TargetPlatform) => void;
  isLoading: boolean;
  error: string | null;
  history: PromptResult[];
  onSelectHistory: (item: PromptResult) => void;
  onClearHistory: () => void;
  onUpdateResultLyrics: (nextLyrics: string) => void;
  onSaveToNotes: (title: string, lyrics: string) => void;
  onProceedToBuilder: (lyrics: string) => void;
  onProceedToSunoPrompt: (lyrics?: string) => void;
  onApplyPatchToBuilder: (patch: StudioPatch) => void;
  onNotify: (msg: string) => void;
}

export const OutputMonitor: React.FC<OutputMonitorProps> = ({
  result,
  platform,
  onChangePlatform,
  isLoading,
  error,
  history,
  onSelectHistory,
  onClearHistory,
  onUpdateResultLyrics,
  onSaveToNotes,
  onProceedToBuilder,
  onProceedToSunoPrompt,
  onApplyPatchToBuilder,
  onNotify,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEditingLyrics, setIsEditingLyrics] = useState(false);

  useEffect(() => {
    setIsEditingLyrics(false);
  }, [result?.id]);

  const handleCopy = async (text: string, key: string, label: string) => {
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
    if (!result) return;
    const bundle = [
      `[${result.platform.toUpperCase()} STYLE PROMPT]`,
      result.stylePrompt,
      result.excludePrompt ? `\n[EXCLUDE STYLES]\n${result.excludePrompt}` : '',
      result.lyrics ? `\n[LYRICS / STRUCTURE]\n${result.lyrics}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    handleCopy(bundle, 'all', '전체 프롬프트');
  };

  const styleLen = result?.stylePrompt.length ?? 0;
  const maxGuide = platform === 'suno' ? 1000 : 800;

  return (
    <aside className="output-monitor" aria-label="생성 결과 모니터">
      <div className="monitor-header">
        <div className="monitor-title-group">
          <span
            className={`monitor-status-dot ${isLoading ? 'loading' : ''}`}
            aria-hidden="true"
          />
          <h3 className="monitor-heading">출력 모니터</h3>
        </div>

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
      </div>

      <div className="monitor-body">
        {error && (
          <div className="monitor-error" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="monitor-empty">
            <div className="monitor-empty-icon">
              <Loader2 size={22} className="spin" />
            </div>
            <h3>프롬프트를 조율하고 있습니다</h3>
            <p>선택한 음악 요소와 가사 리듬을 분석해 {platform.toUpperCase()} 규격으로 구성 중입니다.</p>
          </div>
        ) : !result ? (
          <div className="monitor-empty">
            <div className="monitor-empty-icon">
              <Sparkles size={20} />
            </div>
            <h3>아직 생성된 프롬프트가 없습니다</h3>
            <p>
              왼쪽 패널에서 주제를 입력하거나 장르·악기를 선택한 뒤 생성 버튼을 누르면 바로 복사 가능한 {platform.toUpperCase()} 프롬프트가 표시됩니다.
            </p>
          </div>
        ) : (
          <>
            <div className="result-meta">
              <h4 className="result-track-title">{result.title}</h4>
              <div className="meta-badges">
                <span className="meta-chip highlight">
                  {result.modelLabel
                    ? result.modelLabel.toUpperCase()
                    : result.engineUsed === 'gemini'
                      ? 'GEMINI API'
                      : result.engineUsed === 'agy'
                        ? 'ANTIGRAVITY CLI'
                        : result.engineUsed === 'web-ai'
                          ? 'WEB AI'
                          : 'LOCAL ENGINE'}
                </span>
                <span className="meta-chip">{result.metaSummary.bpm} BPM</span>
                <span className="meta-chip">{result.metaSummary.key}</span>
                {result.metaSummary.genreLabels.map((g) => (
                  <span key={g} className="meta-chip">
                    {g}
                  </span>
                ))}
                <span className="meta-chip">{result.metaSummary.vocalLabel}</span>
              </div>
            </div>

            {/* Style Prompt (hidden when lyrics-only mode returns empty stylePrompt) */}
            {result.stylePrompt && (
              <section className="output-block" aria-label="스타일 프롬프트">
                <div className="output-block-head">
                  <span className="output-block-label">Style Prompt ({result.platform.toUpperCase()})</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`char-meter ${styleLen > 200 && platform === 'suno' ? 'warn' : ''}`}>
                      {styleLen} / {maxGuide}자
                    </span>
                    <button
                      type="button"
                      className={`copy-mini-btn ${copiedKey === 'style' ? 'copied' : ''}`}
                      onClick={() => handleCopy(result.stylePrompt, 'style', 'Style Prompt')}
                    >
                      {copiedKey === 'style' ? <Check size={13} /> : <Copy size={13} />}
                      {copiedKey === 'style' ? '복사됨' : '복사'}
                    </button>
                  </div>
                </div>
                <pre className="output-code">{result.stylePrompt}</pre>
              </section>
            )}

            {/* Exclude Prompt */}
            {result.excludePrompt && (
              <section className="output-block" aria-label="제외 스타일">
                <div className="output-block-head">
                  <span className="output-block-label">Exclude Styles (부정 태그)</span>
                  <button
                    type="button"
                    className={`copy-mini-btn ${copiedKey === 'exclude' ? 'copied' : ''}`}
                    onClick={() => handleCopy(result.excludePrompt, 'exclude', 'Exclude Styles')}
                  >
                    {copiedKey === 'exclude' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedKey === 'exclude' ? '복사됨' : '복사'}
                  </button>
                </div>
                <pre className="output-code">{result.excludePrompt}</pre>
              </section>
            )}

            {/* Lyrics / Structure */}
            {(result.lyrics || isEditingLyrics) && (
              <section className="output-block" aria-label="가사 및 곡 구조">
                <div className="output-block-head">
                  <span className="output-block-label">
                    {(() => {
                      const lines = result.lyrics.split('\n').map((l) => l.trim()).filter(Boolean);
                      const hasMetaTags = lines.some((l) => /^\[.*\]$/.test(l));
                      const hasLyricLines = lines.some((l) => !/^\[.*\]$/.test(l));
                      if (!hasLyricLines) return 'Song Structure Blueprint';
                      return hasMetaTags
                        ? 'Structured Lyrics (메타태그 포함)'
                        : 'Pure Lyrics (메타태그 제외)';
                    })()}
                    {result.originalLyrics &&
                      result.originalLyrics !== result.lyrics && (
                        <span className="edited-badge">수정됨</span>
                      )}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {result.originalLyrics &&
                      result.originalLyrics !== result.lyrics && (
                        <button
                          type="button"
                          className="copy-mini-btn"
                          onClick={() => {
                            onUpdateResultLyrics(result.originalLyrics!);
                            onNotify('생성 직후 원본 가사로 복원했습니다');
                          }}
                        >
                          <RotateCcw size={12} />
                          원본 복원
                        </button>
                      )}
                    <button
                      type="button"
                      className="copy-mini-btn"
                      onClick={() => onSaveToNotes(result.title, result.lyrics)}
                      title="이 가사를 내 작사 레퍼런스 노트에 저장"
                    >
                      <BookmarkPlus size={12} />
                      노트 저장
                    </button>
                    <button
                      type="button"
                      className={`copy-mini-btn ${isEditingLyrics ? 'editing-active' : ''}`}
                      onClick={() => {
                        if (isEditingLyrics) {
                          setIsEditingLyrics(false);
                          onNotify('수정한 가사가 저장되었습니다');
                        } else {
                          setIsEditingLyrics(true);
                        }
                      }}
                    >
                      {isEditingLyrics ? <Check size={13} /> : <Pencil size={12} />}
                      {isEditingLyrics ? '편집 완료' : '가사 수정'}
                    </button>
                    <button
                      type="button"
                      className={`copy-mini-btn ${copiedKey === 'lyrics' ? 'copied' : ''}`}
                      onClick={() => handleCopy(result.lyrics, 'lyrics', '가사/구조')}
                    >
                      {copiedKey === 'lyrics' ? <Check size={13} /> : <Copy size={13} />}
                      {copiedKey === 'lyrics' ? '복사됨' : '복사'}
                    </button>
                  </div>
                </div>
                {isEditingLyrics ? (
                  <textarea
                    className="lyrics-edit-area"
                    value={result.lyrics}
                    onChange={(e) => onUpdateResultLyrics(e.target.value)}
                    aria-label="결과 가사 직접 수정"
                    placeholder="가사와 [Intro], [Verse], [Chorus] 메타태그를 자유롭게 수정하세요."
                  />
                ) : (
                  <div className="lyrics-output">
                    {result.lyrics.split('\n').map((line, i) => {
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
                )}
              </section>
            )}

            {/* Production Notes */}
            {result.productionNotes.length > 0 && (
              <ul className="notes-list">
                {result.productionNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            )}

            {/* Cross-menu workflow bridges */}
            <div className="monitor-actions">
              <button
                type="button"
                className="monitor-action-btn"
                onClick={handleCopyAll}
              >
                {copiedKey === 'all' ? <Check size={15} /> : <Copy size={15} />}
                전체 복사
              </button>

              {result.sourceTab === 'lyrics' && result.lyrics && (
                <button
                  type="button"
                  className="monitor-action-btn primary"
                  onClick={() => onProceedToBuilder(result.lyrics)}
                >
                  다음: 2. 테마 빌더로 이동
                  <ArrowRight size={15} />
                </button>
              )}

              {result.sourceTab === 'builder' && (
                <button
                  type="button"
                  className="monitor-action-btn primary"
                  onClick={() => onProceedToSunoPrompt()}
                >
                  다음: 3. Suno AI 프롬프트 생성
                  <ArrowRight size={15} />
                </button>
              )}

              {result.sourceTab === 'vibe' && result.extractedPatch && (
                <button
                  type="button"
                  className="monitor-action-btn primary"
                  onClick={() => onApplyPatchToBuilder(result.extractedPatch!)}
                >
                  <SlidersHorizontal size={15} />
                  2. 테마 빌더에 적용
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Recent History Drawer */}
      {history.length > 0 && (
        <div className="history-drawer">
          <div className="history-head">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <History size={13} />
              최근 생성 기록 ({history.length})
            </span>
            <button
              type="button"
              className="copy-mini-btn"
              onClick={onClearHistory}
            >
              <Trash2 size={12} />
              비우기
            </button>
          </div>
          <div className="history-list">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`history-item ${result?.id === item.id ? 'active' : ''}`}
                onClick={() => onSelectHistory(item)}
              >
                <span className="history-item-title">{item.title}</span>
                <span className="history-item-meta">
                  {item.platform.toUpperCase()} · {item.metaSummary.bpm}BPM · {item.createdAt}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
