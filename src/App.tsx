import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioWaveform,
  Check,
  ChevronRight,
  FileAudio,
  FileText,
  MessageSquareText,
  RotateCcw,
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
import { analyzeLyricStyleDna } from './engine/lyricDnaAnalyzer';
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
  SavedLyricNote,
  StudioPatch,
  TargetPlatform,
} from './types/music';

const STORAGE_API_KEY = 'soundcraft.geminiApiKey';
const STORAGE_HISTORY = 'soundcraft.history';
const STORAGE_SELECTED_MODEL = 'soundcraft.selectedModelId';
const STORAGE_LYRIC_NOTES = 'soundcraft.lyricNotes';

const PIPELINE_CHANNELS: Array<{
  id: MenuTab;
  step: number;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'lyrics', step: 1, label: '1. 가사 생성', icon: <FileText size={15} className="channel-icon" /> },
  { id: 'builder', step: 2, label: '2. 테마 빌더', icon: <SlidersHorizontal size={15} className="channel-icon" /> },
  { id: 'lyric-studio', step: 3, label: '3. Suno AI 프롬프트', icon: <FileAudio size={15} className="channel-icon" /> },
];

const EXTRA_CHANNEL: {
  id: MenuTab;
  label: string;
  icon: React.ReactNode;
} = {
  id: 'vibe',
  label: '감성 문구 변환',
  icon: <MessageSquareText size={15} className="channel-icon" />,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<MenuTab>('lyrics');
  const [platform, setPlatform] = useState<TargetPlatform>('suno');
  const [studioPatch, setStudioPatch] = useState<StudioPatch>(DEFAULT_PATCH);
  const [customLyrics, setCustomLyrics] = useState('');
  const [finalStyleOverride, setFinalStyleOverride] = useState('');
  const [finalExcludeOverride, setFinalExcludeOverride] = useState('');
  const [resetVersion, setResetVersion] = useState(0);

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
  const [savedNotes, setSavedNotes] = useState<SavedLyricNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LYRIC_NOTES);
      return saved ? (JSON.parse(saved) as SavedLyricNote[]) : [];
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
      localStorage.setItem(STORAGE_LYRIC_NOTES, JSON.stringify(savedNotes.slice(0, 30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedNotes]);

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

  const handlePatchChange = (nextPatch: StudioPatch) => {
    setStudioPatch(nextPatch);
    setFinalStyleOverride('');
    setFinalExcludeOverride('');
  };

  const handlePlatformChange = (nextPlatform: TargetPlatform) => {
    setPlatform(nextPlatform);
    setFinalStyleOverride('');
    setFinalExcludeOverride('');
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
          stylePrompt: prev.sourceTab === 'lyrics' ? '' : stylePrompt,
          excludePrompt: prev.sourceTab === 'lyrics' ? '' : excludePrompt,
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
    const withOriginal: PromptResult = {
      ...next,
      originalLyrics: next.originalLyrics ?? next.lyrics,
    };
    setResult(withOriginal);
    // Keep Stage 1 generated lyrics synced for Stage 2 -> Stage 3 pipeline
    if (withOriginal.sourceTab === 'lyrics' && withOriginal.lyrics.trim()) {
      setCustomLyrics(withOriginal.lyrics);
    }
    // Keep Stage 2 / Stage 3 generated style prompts synced into Stage 3 Export Desk
    if (
      (withOriginal.sourceTab === 'builder' || withOriginal.sourceTab === 'lyric-studio') &&
      withOriginal.stylePrompt.trim()
    ) {
      setFinalStyleOverride(withOriginal.stylePrompt);
      setFinalExcludeOverride(withOriginal.excludePrompt);
    }
    setHistory((prev) =>
      [withOriginal, ...prev.filter((item) => item.id !== withOriginal.id)].slice(0, 12),
    );
  };

  const handleUpdateResultLyrics = (nextLyrics: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      const updated: PromptResult = {
        ...prev,
        originalLyrics: prev.originalLyrics ?? prev.lyrics,
        lyrics: nextLyrics,
      };
      if (updated.sourceTab === 'lyrics' || updated.sourceTab === 'lyric-studio') {
        setCustomLyrics(nextLyrics);
      }
      setHistory((hist) =>
        hist.map((item) => (item.id === updated.id ? updated : item)),
      );
      return updated;
    });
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

  // Step 1 handler: Lyrics Generation
  const handleGenerateLyrics = (req: LyricRequest, variationSeed: number) => {
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generateLyricsWithGemini(apiKey, modelId, modelLabel, req, platform),
      () => buildMasterPromptForLyrics(req, platform),
      () => generateLocalLyrics(req, platform, variationSeed, studioPatch),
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

  // Step 3 handler: Refine Final Suno AI Prompt with selected model
  const handleRefineFinalSuno = () => {
    if (!customLyrics.trim()) {
      handleGeneratePatch('');
      return;
    }
    void runWithSelectedModel(
      (modelId, modelLabel) =>
        generateLyricStudioWithGemini(
          apiKey,
          modelId,
          modelLabel,
          studioPatch,
          customLyrics,
          platform,
          true,
          '',
        ),
      () =>
        buildMasterPromptForLyricStudio(
          studioPatch,
          customLyrics,
          platform,
          true,
          '',
        ),
      () =>
        generateFromPatchAndLyrics(
          studioPatch,
          customLyrics,
          platform,
          true,
          '',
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

  const handleSaveLyricNote = useCallback(
    (title: string, lyrics: string) => {
      const cleanedLyrics = lyrics.trim();
      if (!cleanedLyrics) return;
      const dna = analyzeLyricStyleDna(cleanedLyrics);
      const dnaSummary = dna
        ? `평균 ${dna.avgSyllables}음절 · ${dna.endingStyle}`
        : `${cleanedLyrics.split('\n').filter(Boolean).length}줄 노트`;

      const newNote: SavedLyricNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: title.trim() || '저장된 작사 노트',
        lyrics: cleanedLyrics,
        dnaSummary,
        savedAt: new Date().toLocaleDateString('ko-KR', {
          month: 'short',
          day: 'numeric',
        }),
      };
      setSavedNotes((prev) => [newNote, ...prev].slice(0, 30));
      showToast(`내 작사 노트에 저장했습니다 ("${newNote.title}")`);
    },
    [showToast],
  );

  const handleDeleteLyricNote = useCallback(
    (id: string) => {
      setSavedNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('작사 노트를 삭제했습니다');
    },
    [showToast],
  );

  // Full workspace reset (preserves API key, selected model, saved notes, and history)
  const handleResetAll = () => {
    setStudioPatch(DEFAULT_PATCH);
    setCustomLyrics('');
    setFinalStyleOverride('');
    setFinalExcludeOverride('');
    setResult(null);
    setError(null);
    setWebAiContext(null);
    setResetVersion((v) => v + 1);
    setActiveTab('lyrics');
    showToast('모든 입력과 결과를 초기 상태로 리셋했습니다');
  };

  // Pipeline Bridge: Step 1 -> Step 2 (Theme Builder)
  const handleProceedToBuilder = (lyrics: string) => {
    if (lyrics.trim()) setCustomLyrics(lyrics);
    setActiveTab('builder');
    showToast('가사가 연동되었습니다. 2단계 테마 빌더에서 장르·악기·보컬을 선택하세요');
  };

  // Pipeline Bridge: Step 2 -> Step 3 (Suno AI Prompt)
  const handleProceedToSunoPrompt = (lyrics?: string) => {
    if (lyrics && lyrics.trim()) setCustomLyrics(lyrics);
    setActiveTab('lyric-studio');
    showToast('3단계 Suno AI 최종 프롬프트 결과 화면으로 이동했습니다');
  };

  // Bridge: Vibe -> Step 2 (Theme Builder)
  const handleApplyPatchToBuilder = (patch: StudioPatch) => {
    handlePatchChange(patch);
    setActiveTab('builder');
    showToast('추출된 음악 설정을 2단계 테마 빌더에 적용했습니다');
  };

  const patchCount =
    studioPatch.genres.length +
    studioPatch.instruments.length +
    studioPatch.moods.length;

  const customLyricsLineCount = customLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => Boolean(l) && !/^\[.*\]$/.test(l)).length;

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

          <nav className="channel-nav" aria-label="스튜디오 생성 프로세스">
            {PIPELINE_CHANNELS.map((ch, idx) => (
              <React.Fragment key={ch.id}>
                <button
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
                {idx < PIPELINE_CHANNELS.length - 1 && (
                  <ChevronRight size={14} className="pipeline-chevron" aria-hidden="true" />
                )}
              </React.Fragment>
            ))}
            <span className="channel-divider" aria-hidden="true" />
            <button
              type="button"
              className={`channel-btn ${activeTab === EXTRA_CHANNEL.id ? 'active' : ''}`}
              onClick={() => setActiveTab(EXTRA_CHANNEL.id)}
            >
              {EXTRA_CHANNEL.icon}
              <span>{EXTRA_CHANNEL.label}</span>
            </button>
          </nav>

          <div className="engine-controls">
            <button
              type="button"
              className="engine-pill reset-pill-btn"
              onClick={handleResetAll}
              title="현재 작업 중인 가사·테마·결과를 초기 상태로 리셋합니다"
            >
              <RotateCcw size={14} />
              <span>리셋</span>
            </button>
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

      <main className={`workspace-grid ${activeTab === 'lyric-studio' ? 'wide-single' : ''}`}>
        <div>
          {activeTab === 'lyrics' && (
            <LyricGeneratorPanel
              key={`lyrics-${resetVersion}`}
              onGenerate={handleGenerateLyrics}
              onSendToWebAi={handleWebAiLyrics}
              onGoToThemeBuilder={() => setActiveTab('builder')}
              currentBpm={studioPatch.bpm}
              savedNotes={savedNotes}
              onSaveNote={handleSaveLyricNote}
              onDeleteNote={handleDeleteLyricNote}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'vibe' && (
            <VibePromptPanel
              key={`vibe-${resetVersion}`}
              onGenerate={handleGenerateVibe}
              onSendToWebAi={handleWebAiVibe}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'builder' && (
            <PatchBuilderPanel
              key={`builder-${resetVersion}`}
              patch={studioPatch}
              onChangePatch={handlePatchChange}
              onGenerate={handleGeneratePatch}
              onSendToWebAi={handleWebAiPatch}
              onGoToLyricStudio={() => setActiveTab('lyric-studio')}
              lyricsLineCount={customLyricsLineCount}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'lyric-studio' && (
            <LyricStudioPanel
              patch={studioPatch}
              customLyrics={customLyrics}
              platform={platform}
              onChangePlatform={handlePlatformChange}
              finalStyleOverride={finalStyleOverride}
              finalExcludeOverride={finalExcludeOverride}
              activeModelLabel={selectedModel.label}
              onRefineWithAi={handleRefineFinalSuno}
              onGoToBuilder={() => setActiveTab('builder')}
              onGoToLyrics={() => setActiveTab('lyrics')}
              onNotify={showToast}
              isLoading={isLoading}
            />
          )}
        </div>

        {activeTab !== 'lyric-studio' && (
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
            onUpdateResultLyrics={handleUpdateResultLyrics}
            onSaveToNotes={handleSaveLyricNote}
            onProceedToBuilder={handleProceedToBuilder}
            onProceedToSunoPrompt={handleProceedToSunoPrompt}
            onApplyPatchToBuilder={handleApplyPatchToBuilder}
            onNotify={showToast}
          />
        )}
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
