import React, { useState } from 'react';
import { ExternalLink, MessageSquareText, Music2, Sparkles } from 'lucide-react';
import { VIBE_EXAMPLES } from '../data/musicCatalog';

interface VibePromptPanelProps {
  onGenerate: (phrase: string, forceInstrumental: boolean) => void;
  onSendToWebAi: (phrase: string, forceInstrumental: boolean) => void;
  isLoading: boolean;
}

export const VibePromptPanel: React.FC<VibePromptPanelProps> = ({
  onGenerate,
  onSendToWebAi,
  isLoading,
}) => {
  const [phrase, setPhrase] = useState('새벽 감성 째즈 힙합');
  const [forceInstrumental, setForceInstrumental] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phrase.trim()) return;
    onGenerate(phrase, forceInstrumental);
  };

  return (
    <form className="console-deck" onSubmit={handleSubmit}>
      <div className="deck-header">
        <div>
          <h2 className="deck-title">감성 문구 프롬프트 변환기</h2>
          <p className="deck-desc">
            원하는 분위기, 시간대, 상황을 문장으로 입력하면 장르·악기·BPM·질감을 해석해 영문 프롬프트로 변환합니다.
          </p>
        </div>
      </div>

      <div className="field-group">
        <div className="field-label-row">
          <label htmlFor="vibe-input" className="field-label">
            <MessageSquareText size={15} />
            원하는 음악 문구 입력
          </label>
          <span className="field-hint">한국어·영어 자유롭게 입력 가능</span>
        </div>
        <textarea
          id="vibe-input"
          className="studio-textarea"
          value={phrase}
          onChange={(e) => setPhrase(e.target.value)}
          placeholder="예: 새벽 감성 째즈 힙합 / 힘들어 하는 사람을 위로하는 따뜻한 피아노 노래"
          required
        />
      </div>

      <div className="field-group">
        <span className="field-label">빠른 테스트 문구</span>
        <div className="chip-grid">
          {VIBE_EXAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="example-chip"
              onClick={() => setPhrase(sample)}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <div className="toggle-row">
        <div className="toggle-copy">
          <div className="field-label">
            <Music2 size={15} />
            보컬 없는 연주곡(Instrumental)으로 생성
          </div>
          <span className="field-hint">
            작업용 BGM이나 로파이 연주곡이 필요할 때 켜두세요.
          </span>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={forceInstrumental}
          className={`toggle-btn ${forceInstrumental ? 'on' : ''}`}
          onClick={() => setForceInstrumental((v) => !v)}
        >
          {forceInstrumental ? '연주곡 ON' : '보컬 포함'}
        </button>
      </div>

      <div className="deck-actions">
        <button
          type="button"
          className="btn-bridge"
          disabled={!phrase.trim()}
          onClick={() => onSendToWebAi(phrase, forceInstrumental)}
        >
          <ExternalLink size={15} />
          구독 웹 AI로 생성
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isLoading || !phrase.trim()}
        >
          <Sparkles size={16} />
          {isLoading ? '문구 분석 및 생성 중...' : '맞춤 프롬프트 생성'}
        </button>
      </div>
    </form>
  );
};
