import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  ClipboardPaste,
  Copy,
  ExternalLink,
  Sparkles,
  X,
} from 'lucide-react';
import { WebAiDraftContext, parseWebAiResponse } from '../engine/webAiBridge';
import { PromptResult } from '../types/music';

interface WebAiBridgeModalProps {
  context: WebAiDraftContext | null;
  onClose: () => void;
  onImportResult: (result: PromptResult) => void;
  onNotify: (msg: string) => void;
}

const WEB_AI_TARGETS = [
  {
    id: 'gemini',
    name: 'Gemini 열기',
    url: 'https://gemini.google.com/app',
    hint: 'Google AI 구독 모델',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT 열기',
    url: 'https://chatgpt.com/',
    hint: 'Plus / Pro 구독 모델',
  },
  {
    id: 'claude',
    name: 'Claude 열기',
    url: 'https://claude.ai/new',
    hint: 'Pro / Max 구독 모델',
  },
];

export const WebAiBridgeModal: React.FC<WebAiBridgeModalProps> = ({
  context,
  onClose,
  onImportResult,
  onNotify,
}) => {
  const [promptDraft, setPromptDraft] = useState('');
  const [pastedReply, setPastedReply] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    if (context) {
      setPromptDraft(context.masterPrompt);
      setPastedReply('');
      setCopiedPrompt(false);
      setParseError(null);
    }
  }, [context]);

  if (!context) return null;

  const copyPromptText = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(promptDraft);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
      return true;
    } catch {
      onNotify('클립보드 자동 복사에 실패했습니다. 텍스트를 직접 복사해 주세요.');
      return false;
    }
  };

  const handleLaunchAi = async (name: string, url: string) => {
    const ok = await copyPromptText();
    window.open(url, '_blank', 'noopener,noreferrer');
    if (ok) {
      onNotify(`프롬프트 복사 완료! 열린 ${name.replace(' 열기', '')} 창에 Ctrl+V 하세요`);
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) {
        setPastedReply(clip);
        setParseError(null);
        onNotify('클립보드에서 AI 답변을 붙여넣었습니다');
      } else {
        onNotify('클립보드가 비어 있습니다');
      }
    } catch {
      onNotify('브라우저 보안 정책으로 자동 읽기가 차단되었습니다. 입력창에 Ctrl+V 해주세요.');
    }
  };

  const handleImport = () => {
    try {
      setParseError(null);
      const parsed = parseWebAiResponse(pastedReply, context);
      onImportResult(parsed);
      onClose();
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : '응답을 해석할 수 없습니다.',
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="web-ai-bridge-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-wide">
        <div className="modal-head">
          <div>
            <h2 id="web-ai-bridge-title" className="modal-title">
              구독 웹 AI 브릿지 (API 키 불필요)
            </h2>
            <p className="brand-sub" style={{ marginTop: 3 }}>
              현재 설정으로 만든 마스터 프롬프트를 구독 중인 상위 AI에 붙여넣고, 답변을 가져와 정리합니다.
            </p>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            aria-label="브릿지 닫기"
          >
            <X size={18} />
          </button>
        </div>

        {/* Step 1: Copy Master Prompt & Open Web AI */}
        <div className="bridge-step">
          <div className="field-label-row">
            <span className="field-label">
              <Sparkles size={15} />
              1단계. 마스터 프롬프트 복사 후 구독 중인 AI 열기
            </span>
            <button
              type="button"
              className="btn-ghost"
              onClick={async () => {
                const ok = await copyPromptText();
                if (ok) onNotify('마스터 프롬프트가 복사되었습니다');
              }}
            >
              {copiedPrompt ? <Check size={14} /> : <Copy size={14} />}
              {copiedPrompt ? '복사됨' : '프롬프트만 복사'}
            </button>
          </div>

          <textarea
            className="studio-textarea bridge-prompt-box"
            value={promptDraft}
            onChange={(e) => setPromptDraft(e.target.value)}
            aria-label="상위 웹 AI용 마스터 프롬프트"
          />

          <div className="web-ai-launch-row">
            {WEB_AI_TARGETS.map((ai) => (
              <button
                key={ai.id}
                type="button"
                className="web-ai-launch-btn"
                onClick={() => void handleLaunchAi(ai.name, ai.url)}
              >
                <span className="web-ai-launch-name">
                  {ai.name}
                  <ExternalLink size={13} />
                </span>
                <span className="web-ai-launch-hint">자동 복사 + 새 탭 · {ai.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Paste AI Response & Auto-Parse into Monitor */}
        <div className="bridge-step">
          <div className="field-label-row">
            <label htmlFor="web-ai-reply-input" className="field-label">
              <ArrowDownToLine size={15} />
              2단계. AI 답변 붙여넣기 → 출력 모니터로 자동 정리
            </label>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => void handlePasteFromClipboard()}
            >
              <ClipboardPaste size={14} />
              클립보드 붙여넣기
            </button>
          </div>

          <textarea
            id="web-ai-reply-input"
            className="studio-textarea"
            value={pastedReply}
            onChange={(e) => setPastedReply(e.target.value)}
            placeholder="Gemini / ChatGPT / Claude가 생성한 답변 전체를 복사해서 여기(Ctrl+V)에 붙여넣으면 Style Prompt, Exclude, Lyrics를 자동으로 분리해 줍니다."
          />

          {parseError && (
            <div className="bridge-error" role="alert">
              {parseError}
            </div>
          )}
        </div>

        <div className="deck-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            닫기
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={!pastedReply.trim()}
            onClick={handleImport}
          >
            <ArrowDownToLine size={16} />
            출력 모니터로 가져오기
          </button>
        </div>
      </div>
    </div>
  );
};
