import React, { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, Trash2, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
}) => {
  const [draftKey, setDraftKey] = useState(apiKey);

  useEffect(() => {
    if (isOpen) setDraftKey(apiKey);
  }, [isOpen, apiKey]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(draftKey.trim());
    onClose();
  };

  const handleClearKey = () => {
    setDraftKey('');
    onSaveApiKey('');
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="engine-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal-card" onSubmit={handleSave}>
        <div className="modal-head">
          <h2 id="engine-settings-title" className="modal-title">
            Gemini API 키 설정
          </h2>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            aria-label="설정 닫기"
          >
            <X size={18} />
          </button>
        </div>

        <div className="field-group">
          <label htmlFor="gemini-api-key" className="field-label">
            <KeyRound size={15} />
            Google AI Studio API Key
          </label>
          <input
            id="gemini-api-key"
            type="password"
            className="studio-input"
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
            placeholder="AIza... 형태의 Google AI Studio 키 입력"
            autoComplete="off"
          />
        </div>

        <div className="notice-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
            <ShieldCheck size={14} />
            키 보안 안내
          </div>
          API 키는 외부 서버에 전송되지 않고 현재 브라우저의 로컬 저장소(localStorage)에만 보관됩니다.
          키를 입력하면 상단 모델 선택에서 Gemini 2.5 Pro · Flash · Flash-Lite를 바로 사용할 수 있습니다.
        </div>

        <div className="deck-actions">
          {apiKey ? (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleClearKey}
            >
              <Trash2 size={14} />
              저장된 키 삭제
            </button>
          ) : (
            <span />
          )}

          <button type="submit" className="btn-primary">
            키 저장
          </button>
        </div>
      </form>
    </div>
  );
};
