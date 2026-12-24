import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioWaveform,
  Check,
  FileAudio,
  FileText,
  MessageSquareText,
  SlidersHorizontal,
} from 'lucide-react';
import { LyricGeneratorPanel } from './components/LyricGeneratorPanel';
import { LyricStudioPanel } from './components/LyricStudioPanel';
import { ModelSelector } from './components/ModelSelector';
import { OutputMonitor } from './components/OutputMonitor';
import { PatchBuilderPanel } from './components/PatchBuilderPanel';
import { SettingsModal } from './components/SettingsModal';
import { VibePromptPanel } from './components/VibePromptPanel';
import { WebAiBridgeModal } from './components/WebAiBridgeModal';
import { DEFAULT_PATCH } from './data/musicCatalog';
import {
  buildAvailableModelList,
  fetchAgyStatus,
  generateWithAgyCli,
} from './engine/agyGenerator';
import {
  generateLyricStudioWithGemini,
  generateLyricsWithGemini,
  generatePatchWithGemini,
  generateVibeWithGemini,
} from './engine/geminiGenerator';
import {
  buildStylePromptFromPatch,
  generateFromPatch,
  generateFromPatchAndLyrics,
  generateFromVibe,
  generateLocalLyrics,
} from './engine/localGenerator';
import {
  WebAiDraftContext,
  buildMasterPromptForLyricStudio,
  buildMasterPromptForLyrics,
  buildMasterPromptForPatch,
  buildMasterPromptForVibe,
} from './engine/webAiBridge';
import {
  AgyStatus,
  LyricRequest,
  MenuTab,
  ModelOption,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from './types/music';

const STORAGE_API_KEY = 'soundcraft.geminiApiKey';
const STORAGE_HISTORY = 'soundcraft.history';
const STORAGE_SELECTED_MODEL = 'soundcraft.selectedModelId';

const CHANNELS: Array<{
  id: MenuTab;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'lyrics', label: '장르별 가사', icon: <FileText size={16} className="channel-icon" /> },
  { id: 'vibe', label: '감성 문구 변환', icon: <MessageSquareText size={16} className="channel-icon" /> },
  { id: 'builder', label: '테마 패치 빌더', icon: <SlidersHorizontal size={16} className="channel-icon" /> },
  { id: 'lyric-studio', label: '패치 + 가사 스튜디오', icon: <FileAudio size={16} className="channel-icon" /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MenuTab>('lyrics');
  const [platform, setPlatform] = useState<TargetPlatform>('suno');
  const [studioPatch, setStudioPatch] = useState<StudioPatch>(DEFAULT_PATCH);
  const [customLyrics, setCustomLyrics] = useState('');

  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_API_KEY) || '';
    } catch {
      return '';
    }
  });
  const [selectedModelId, setSelectedModelId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_SELECTED_MODEL) || 'local-studio';
    } catch {
      return 'local-studio';
    }
  });
  const [agyStatus, setAgyStatus] = useState<AgyStatus>({
    checked: false,
    installed: false,
    loggedIn: false,
    version: null,
    models: [],
  });
  const [isCheckingAgy, setIsCheckingAgy] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [webAiContext, setWebAiContext] = useState<WebAiDraftContext | null>(null);

  const [result, setResult] = useState<PromptResult | null>(null);
  const [history, setHistory] = useState<PromptResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY);
      return saved ? (JSON.parse(saved) as PromptResult[]) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const availableModels = useMemo(
    () => buildAvailableModelList(agyStatus),
    [agyStatus],
  );

  const selectedModel: ModelOption = useMemo(
    () =>
      availableModels.find((m) => m.id === selectedModelId) ?? availableModels[0],
    [availableModels, selectedModelId],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const refreshAgyStatus = useCallback(async (notify = false) => {
    setIsCheckingAgy(true);
    const status = await fetchAgyStatus();
    setAgyStatus(status);
    setIsCheckingAgy(false);
    if (notify) {
      if (status.installed && status.loggedIn) {
        showToast(
          `Antigravity CLI 연결 확인 (${status.models.length || 4}개 모델 사용 가능)`,
        );
      } else if (status.installed) {
        showToast('agy CLI는 설치되어 있으나 agy login 이 필요합니다');
      } else {
        showToast('PC에서 agy CLI가 감지되지 않았습니다');
      }
    }
  }, [showToast]);

  useEffect(() => {
    void refreshAgyStatus(false);
  }, [refreshAgyStatus]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SELECTED_MODEL, selectedModelId);
    } catch {
      // Ignore storage errors
    }
  }, [selectedModelId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handlePlatformChange = (nextPlatform: TargetPlatform) => {
    setPlatform(nextPlatform);
    setResult((prev) => {
      if (!prev || prev.platform === nextPlatform) return prev;
      if (prev.engineUsed === 'local' && prev.extractedPatch) {
        const { stylePrompt, excludePrompt } = buildStylePromptFromPatch(
          prev.extractedPatch,
          nextPlatform,
        );
        return {
          ...prev,
          platform: nextPlatform,
          stylePrompt,
          excludePrompt,
        };
      }
      return prev;
    });
  };

  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    try {
      if (key) {
        localStorage.setItem(STORAGE_API_KEY, key);
      } else {
        localStorage.removeItem(STORAGE_API_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    if (!key && selectedModel.provider === 'gemini') {
      setSelectedModelId('local-studio');
    }
    showToast(key ? 'Gemini API 키가 로컬에 저장되었습니다' : 'API 키가 삭제되었습니다');
  };

  const commitResult = (next: PromptResult) => {
    setResult(next);
    setHistory((prev) => [next, ...prev.filter((item) => item.id !== next.id)].slice(0, 12));
  };

  const runWithSelectedModel = async (
    geminiRunner: (modelId: string, modelLabel: string) => Promise<PromptResult>,
    agyContextBuilder: () => WebAiDraftContext,
    localRunner: () => PromptResult,
  ) => {
    setError(null);

    if (selectedModel.provider === 'agy') {
      if (!(agyStatus.installed && agyStatus.loggedIn)) {
        setError(
          '선택한 Antigravity 모델은 PC에 agy CLI 설치 및 로그인이 필요합니다. 로컬 즉시 생성 엔진으로 결과를 먼저 출력했습니다.',
        );
        commitResult(localRunner());
        return;
      }

      setIsLoading(true);
      try {
        const agyResult = await generateWithAgyCli(
          selectedModel.apiModelId || 'gemini-helium',
          selectedModel.label,
          agyContextBuilder(),
        );
        commitResult(agyResult);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Antigravity CLI 호출 중 오류가 발생했습니다.';
        setError(`${selectedModel.label} 호출 실패(${message}). 로컬 엔진으로 대체 결과를 생성했습니다.`);
        commitResult(localRunner());
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (selectedModel.provider === 'gemini') {
      if (!apiKey.trim()) {
        setError(
          'Gemini API 모델은 API 키 연결이 필요합니다. 상단 모델 선택에서 키를 입력해 주세요. 로컬 엔진 결과를 먼저 표시했습니다.',
        );
        commitResult(localRunner());
        return;
      }

      setIsLoading(true);
      try {
        const aiResult = await geminiRunner(
          selectedModel.apiModelId || 'gemini-2.5-flash',
          selectedModel.label,
        );
        commitResult(aiResult);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Gemini AI 호출 중 오류가 발생했습니다.';
        setError(
          `${selectedModel.label} 호출 실패(${message}). 로컬 엔진으로 대체 결과를 생성했습니다.`,
        );
        commitResult(localRunner());
      } finally {
        setIsLoading(false);
      }
      return;
    }

    commitResult(localRunner());
  };

  // Menu 1 handler
  const handleGenerateLyrics = (req: LyricRequest, variationSeed: number) => {
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generateLyricsWithGemini(apiKey, modelId, modelLabel, req, platform),
      () => buildMasterPromptForLyrics(req, platform),
      () => generateLocalLyrics(req, platform, variationSeed),
    );
  };

  // Menu 2 handler
  const handleGenerateVibe = (phrase: string, forceInstrumental: boolean) => {
    const localResult = generateFromVibe(phrase, platform, forceInstrumental);
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generateVibeWithGemini(
          apiKey,
          modelId,
          modelLabel,
          phrase,
          platform,
          forceInstrumental,
          localResult.extractedPatch ?? studioPatch,
        ),
      () =>
        buildMasterPromptForVibe(
          phrase,
          platform,
          forceInstrumental,
          localResult.extractedPatch,
        ),
      () => localResult,
    );
  };

  // Menu 3 handler
  const handleGeneratePatch = (customNote: string) => {
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generatePatchWithGemini(apiKey, modelId, modelLabel, studioPatch, platform, customNote),
      () => buildMasterPromptForPatch(studioPatch, platform, customNote),
      () => generateFromPatch(studioPatch, platform, customNote),
    );
  };

  // Menu 4 handler
  const handleGenerateLyricStudio = (
    autoStructure: boolean,
    customDirective: string,
  ) => {
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generateLyricStudioWithGemini(
          apiKey,
          modelId,
          modelLabel,
          studioPatch,
          customLyrics,
          platform,
          autoStructure,
          customDirective,
        ),
      () =>
        buildMasterPromptForLyricStudio(
          studioPatch,
          customLyrics,
          platform,
          autoStructure,
          customDirective,
        ),
      () =>
        generateFromPatchAndLyrics(
          studioPatch,
          customLyrics,
          platform,
          autoStructure,
          customDirective,
        ),
    );
  };

  // Menu 1 Web AI handler
  const handleWebAiLyrics = (req: LyricRequest) => {
    setWebAiContext(buildMasterPromptForLyrics(req, platform));
  };

  // Menu 2 Web AI handler
  const handleWebAiVibe = (phrase: string, forceInstrumental: boolean) => {
    const localPreview = generateFromVibe(phrase, platform, forceInstrumental);
    setWebAiContext(
      buildMasterPromptForVibe(
        phrase,
        platform,
        forceInstrumental,
        localPreview.extractedPatch,
      ),
    );
  };

  // Menu 3 Web AI handler
  const handleWebAiPatch = (customNote: string) => {
    setWebAiContext(buildMasterPromptForPatch(studioPatch, platform, customNote));
  };

  // Menu 4 Web AI handler
  const handleWebAiLyricStudio = (
    autoStructure: boolean,
    customDirective: string,
  ) => {
    setWebAiContext(
      buildMasterPromptForLyricStudio(
        studioPatch,
        customLyrics,
        platform,
        autoStructure,
        customDirective,
      ),
    );
  };

  // Bridge: Menu 1 -> Menu 4
  const handleSendLyricsToStudio = (lyrics: string, patch?: StudioPatch) => {
    setCustomLyrics(lyrics);
    if (patch) {
      setStudioPatch({ ...patch, instrumental: false });
    }
    setActiveTab('lyric-studio');
    showToast('가사와 추천 스타일을 4번 스튜디오로 불러왔습니다');
  };

  // Bridge: Menu 2 -> Menu 3
  const handleApplyPatchToBuilder = (patch: StudioPatch) => {
    setStudioPatch(patch);
    setActiveTab('builder');
    showToast('추출된 음악 설정을 3번 패치 빌더에 적용했습니다');
  };

  const patchCount =
    studioPatch.genres.length +
    studioPatch.instruments.length +
    studioPatch.moods.length;

  return (
    <div className="studio-shell">
      <header className="transport-bar">
        <div className="transport-inner">
          <div className="brand-block">
            <div className="brand-mark" aria-hidden="true">
              <AudioWaveform size={20} />
              <span className="brand-led" />
            </div>
            <div>
              <h1 className="brand-title">SOUNDCRAFT</h1>
              <p className="brand-sub">Suno · Udio 음악 프롬프트 & 가사 스튜디오</p>
            </div>
          </div>

          <nav className="channel-nav" aria-label="스튜디오 메뉴">
            {CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`channel-btn ${activeTab === ch.id ? 'active' : ''}`}
                onClick={() => setActiveTab(ch.id)}
              >
                {ch.icon}
                <span>{ch.label}</span>
                {ch.id === 'lyric-studio' && patchCount > 0 && (
                  <span className="channel-badge">{patchCount}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="engine-controls">
            <ModelSelector
              models={availableModels}
              selectedModelId={selectedModel.id}
              onSelectModel={(m) => setSelectedModelId(m.id)}
              agyStatus={agyStatus}
              isCheckingAgy={isCheckingAgy}
              onRefreshAgy={() => void refreshAgyStatus(true)}
              hasApiKey={Boolean(apiKey.trim())}
              onOpenApiKeyModal={() => setSettingsOpen(true)}
              onNotify={showToast}
            />
          </div>
        </div>
      </header>

      <main className="workspace-grid">
        <div>
          {activeTab === 'lyrics' && (
            <LyricGeneratorPanel
              onGenerate={handleGenerateLyrics}
              onSendToWebAi={handleWebAiLyrics}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'vibe' && (
            <VibePromptPanel
              onGenerate={handleGenerateVibe}
              onSendToWebAi={handleWebAiVibe}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'builder' && (
            <PatchBuilderPanel
              patch={studioPatch}
              onChangePatch={setStudioPatch}
              onGenerate={handleGeneratePatch}
              onSendToWebAi={handleWebAiPatch}
              onGoToLyricStudio={() => setActiveTab('lyric-studio')}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'lyric-studio' && (
            <LyricStudioPanel
              patch={studioPatch}
              onChangePatch={setStudioPatch}
              customLyrics={customLyrics}
              onChangeLyrics={setCustomLyrics}
              onGenerate={handleGenerateLyricStudio}
              onSendToWebAi={handleWebAiLyricStudio}
              onGoToBuilder={() => setActiveTab('builder')}
              isLoading={isLoading}
            />
          )}
        </div>

        <OutputMonitor
          result={result}
          platform={platform}
          onChangePlatform={handlePlatformChange}
          isLoading={isLoading}
          error={error}
          history={history}
          onSelectHistory={(item) => {
            setResult(item);
            setPlatform(item.platform);
          }}
          onClearHistory={() => {
            setHistory([]);
            showToast('생성 기록을 모두 비웠습니다');
          }}
          onSendLyricsToStudio={handleSendLyricsToStudio}
          onApplyPatchToBuilder={handleApplyPatchToBuilder}
          onNotify={showToast}
        />
      </main>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
      />

      <WebAiBridgeModal
        context={webAiContext}
        onClose={() => setWebAiContext(null)}
        onImportResult={(imported) => {
          commitResult(imported);
          showToast('구독 웹 AI 답변을 출력 모니터로 가져왔습니다');
        }}
        onNotify={showToast}
      />

      {toast && (
        <div className="studio-toast" role="status" aria-live="polite">
          <Check size={15} />
          {toast}
        </div>
      )}
    </div>
  );
}
