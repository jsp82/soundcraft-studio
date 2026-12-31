import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Cpu,
  KeyRound,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import { AgyStatus, ModelOption } from '../types/music';

interface ModelSelectorProps {
  models: ModelOption[];
  selectedModelId: string;
  onSelectModel: (model: ModelOption) => void;
  agyStatus: AgyStatus;
  isCheckingAgy: boolean;
  onRefreshAgy: () => void;
  hasApiKey: boolean;
  onOpenApiKeyModal: () => void;
  onNotify: (msg: string) => void;
}

const AGY_INSTALL_CMD = 'irm https://antigravity.google/cli/install.ps1 | iex';

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
  agyStatus,
  isCheckingAgy,
  onRefreshAgy,
  hasApiKey,
  onOpenApiKeyModal,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isLocalHost =
    typeof window === 'undefined' ||
    ['localhost', '127.0.0.1'].includes(window.location.hostname);

  const selectedModel =
    models.find((m) => m.id === selectedModelId) ?? models[0];

  const isModelReady = (model: ModelOption): boolean => {
    if (model.provider === 'local') return true;
    if (model.provider === 'agy') return agyStatus.installed && agyStatus.loggedIn;
    return hasApiKey;
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const localModels = models.filter((m) => m.provider === 'local');
  const agyModels = models.filter((m) => m.provider === 'agy');
  const geminiModels = models.filter((m) => m.provider === 'gemini');

  const handlePick = (model: ModelOption) => {
    if (model.provider === 'gemini' && !hasApiKey) {
      onSelectModel(model);
      setOpen(false);
      onOpenApiKeyModal();
      return;
    }
    if (model.provider === 'agy' && !(agyStatus.installed && agyStatus.loggedIn)) {
      onNotify(
        agyStatus.installed
          ? '터미널에서 agy login 을 먼저 완료한 뒤 새로고침을 눌러주세요.'
          : '아래 PowerShell 명령어로 agy CLI를 설치하고 로그인하면 바로 사용할 수 있습니다.',
      );
      return;
    }
    onSelectModel(model);
    setOpen(false);
    onNotify(`모델 변경: ${model.label}`);
  };

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(AGY_INSTALL_CMD);
      setCopiedCmd(true);
      onNotify('agy CLI 설치 명령어를 복사했습니다 (PowerShell에 붙여넣기)');
      window.setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      onNotify('복사에 실패했습니다. 명령어를 직접 선택해 복사해 주세요.');
    }
  };

  const selectedReady = isModelReady(selectedModel);

  return (
    <div className="model-selector-wrap" ref={containerRef}>
      <button
        type="button"
        className={`engine-pill model-trigger ${open ? 'open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={`engine-dot ${
            selectedModel.provider === 'local'
              ? ''
              : selectedReady
                ? 'ai'
                : 'warn'
          }`}
          aria-hidden="true"
        />
        <span className="model-trigger-text">{selectedModel.label}</span>
        <ChevronDown size={15} className={`model-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="model-dropdown" role="listbox" aria-label="사용 가능한 모델 선택">
          <div className="model-dropdown-head">
            <span className="model-dropdown-title">
              <Cpu size={14} />
              생성 모델 선택
            </span>
            <button
              type="button"
              className="btn-ghost"
              style={{ minHeight: 28, padding: '0 8px', fontSize: 12 }}
              onClick={onRefreshAgy}
              disabled={isCheckingAgy}
            >
              <RefreshCw size={12} className={isCheckingAgy ? 'spin' : ''} />
              상태 확인
            </button>
          </div>

          {/* 1. Local Offline Engine */}
          <div className="model-group">
            <div className="model-group-label">
              <span>즉시 사용 (오프라인)</span>
              <span className="status-tag ready">사용 가능</span>
            </div>
            {localModels.map((model) => {
              const active = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`model-option-btn ${active ? 'active' : ''}`}
                  onClick={() => handlePick(model)}
                >
                  <div className="model-option-main">
                    <span className="model-option-name">{model.label}</span>
                    <span className="model-option-desc">{model.description}</span>
                  </div>
                  {active && <Check size={15} className="model-check" />}
                </button>
              );
            })}
          </div>

          {/* 2. Antigravity CLI Models (No API key) */}
          <div className="model-group">
            <div className="model-group-label">
              <span>Antigravity 구독 모델 (API 키 없음)</span>
              {!isLocalHost ? (
                <span className="status-tag need">로컬 PC 전용</span>
              ) : agyStatus.installed && agyStatus.loggedIn ? (
                <span className="status-tag ready">agy 연결됨</span>
              ) : agyStatus.installed ? (
                <span className="status-tag need">agy login 필요</span>
              ) : (
                <span className="status-tag need">agy 미설치</span>
              )}
            </div>

            {agyModels.map((model) => {
              const active = model.id === selectedModelId;
              const ready = agyStatus.installed && agyStatus.loggedIn;
              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`model-option-btn ${active ? 'active' : ''} ${!ready ? 'locked' : ''}`}
                  onClick={() => handlePick(model)}
                >
                  <div className="model-option-main">
                    <span className="model-option-name">
                      {model.label}
                      {!ready && <span className="model-mini-status">설정 필요</span>}
                    </span>
                    <span className="model-option-desc">{model.description}</span>
                  </div>
                  {active && <Check size={15} className="model-check" />}
                </button>
              );
            })}

            {!(agyStatus.installed && agyStatus.loggedIn) && (
              <div className="agy-setup-tip">
                <div className="agy-setup-head">
                  <Terminal size={13} />
                  <span>
                    {!isLocalHost
                      ? '원격 웹에서는 로컬 즉시 생성·구독 웹 AI 브릿지·Gemini API를 사용하세요 (Helium/Neon은 내 PC 실행 시 지원)'
                      : agyStatus.installed
                        ? 'PowerShell에서 agy login 실행 후 [상태 확인] 클릭'
                        : 'PowerShell에 아래 1줄 설치 + agy login 후 바로 사용 가능'}
                  </span>
                </div>
                {isLocalHost && !agyStatus.installed && (
                  <div className="agy-cmd-row">
                    <code>{AGY_INSTALL_CMD}</code>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ minHeight: 26, padding: '0 7px', fontSize: 11.5 }}
                      onClick={() => void handleCopyInstall()}
                    >
                      {copiedCmd ? <Check size={12} /> : <Copy size={12} />}
                      {copiedCmd ? '복사됨' : '복사'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Gemini API Key Models */}
          <div className="model-group">
            <div className="model-group-label">
              <span>Gemini API 모델</span>
              <button
                type="button"
                className="status-tag-btn"
                onClick={() => {
                  setOpen(false);
                  onOpenApiKeyModal();
                }}
              >
                <KeyRound size={11} />
                {hasApiKey ? 'API 키 관리' : 'API 키 연결'}
              </button>
            </div>
            {geminiModels.map((model) => {
              const active = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`model-option-btn ${active ? 'active' : ''} ${!hasApiKey ? 'locked' : ''}`}
                  onClick={() => handlePick(model)}
                >
                  <div className="model-option-main">
                    <span className="model-option-name">
                      {model.label}
                      {!hasApiKey && <span className="model-mini-status">키 필요</span>}
                    </span>
                    <span className="model-option-desc">{model.description}</span>
                  </div>
                  {active && <Check size={15} className="model-check" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
