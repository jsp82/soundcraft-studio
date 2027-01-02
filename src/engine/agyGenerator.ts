import {
  AgyStatus,
  FinalSunoPromptBundle,
  ModelOption,
  PromptResult,
  StudioPatch,
  TargetPlatform,
} from '../types/music';
import {
  WebAiDraftContext,
  buildMasterPromptForFinalBundle,
  parseFinalBundleResponse,
  parseWebAiResponse,
} from './webAiBridge';

export const STATIC_MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'local-studio',
    label: '로컬 즉시 생성 (무료)',
    provider: 'local',
    badge: '즉시 사용',
    description: 'API 키·로그인 없이 0초 만에 137종 패치와 가사를 즉시 조합합니다.',
  },
  {
    id: 'agy:gemini-4-neon',
    label: 'Gemini 4 Neon',
    provider: 'agy',
    apiModelId: 'gemini-4-neon',
    badge: 'Antigravity',
    description: '최상위 추론·작사 모델 (agy CLI 로그인 시 API 키 없이 사용)',
  },
  {
    id: 'agy:gemini-helium',
    label: 'Gemini Helium',
    provider: 'agy',
    apiModelId: 'gemini-helium',
    badge: 'Antigravity',
    description: '빠르고 균형 잡힌 생성 모델 (agy CLI 로그인 시 API 키 없이 사용)',
  },
  {
    id: 'agy:gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    provider: 'agy',
    apiModelId: 'gemini-4-carbon',
    badge: 'Antigravity',
    description: '고성능 프론티어 모델 (agy CLI 로그인 시 사용)',
  },
  {
    id: 'agy:gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    provider: 'agy',
    apiModelId: 'gemini-4-hydrogen',
    badge: 'Antigravity',
    description: '모든 플랜에서 사용 가능한 경량 모델 (agy CLI)',
  },
  {
    id: 'gemini:gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    provider: 'gemini',
    apiModelId: 'gemini-2.5-pro',
    badge: 'API 키',
    description: '고품질 작사와 세밀한 프로덕션 프롬프트 생성',
  },
  {
    id: 'gemini:gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    provider: 'gemini',
    apiModelId: 'gemini-2.5-flash',
    badge: 'API 키',
    description: '빠른 속도와 높은 가성비의 표준 Gemini API 모델',
  },
  {
    id: 'gemini:gemini-2.5-flash-lite',
    label: 'Gemini 2.5 Flash-Lite',
    provider: 'gemini',
    apiModelId: 'gemini-2.5-flash-lite',
    badge: 'API 키',
    description: '초고속 경량 생성 모델',
  },
];

const PREFERRED_AGY_ORDER = [
  'gemini-helium-medium',
  'gemini-helium-high',
  'gemini-4-neon-medium',
  'gemini-4-neon-high',
  'gemini-4-neon-xhigh',
  'gemini-helium-low',
  'gemini-4-neon-low',
  'gemini-4-carbon-high',
  'gemini-4-carbon-medium',
  'gemini-4-hydrogen-medium',
];

function describeAgyModel(id: string): string {
  const lower = id.toLowerCase();
  if (lower.includes('helium')) return '빠른 응답과 고품질 가사·프롬프트 생성 (추천)';
  if (lower.includes('neon')) return '최상위 추론·작사·편곡 디렉션 모델 (추천)';
  if (lower.includes('carbon')) return '균형 잡힌 프론티어 Gemini 모델';
  if (lower.includes('hydrogen')) return '경량 고속 Gemini 모델';
  if (lower.includes('orchestrator')) return '기획·실행 복합 오케스트레이터 모델';
  if (lower.includes('claude')) return 'Antigravity 계정으로 사용 가능한 Claude 모델';
  return '현재 로그인된 Antigravity 계정 모델';
}

export function buildAvailableModelList(agyStatus: AgyStatus): ModelOption[] {
  if (!agyStatus.loggedIn || agyStatus.models.length === 0) {
    return STATIC_MODEL_OPTIONS;
  }

  const localOpt = STATIC_MODEL_OPTIONS.filter((m) => m.provider === 'local');
  const geminiOpts = STATIC_MODEL_OPTIONS.filter((m) => m.provider === 'gemini');

  const sortedAgy = [...agyStatus.models].sort((a, b) => {
    const ai = PREFERRED_AGY_ORDER.indexOf(a.id.toLowerCase());
    const bi = PREFERRED_AGY_ORDER.indexOf(b.id.toLowerCase());
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  const dynamicAgyOpts: ModelOption[] = sortedAgy.map((item) => ({
    id: `agy:${item.id}`,
    label: item.label,
    provider: 'agy',
    apiModelId: item.id,
    badge: 'Antigravity',
    description: describeAgyModel(item.id),
  }));

  return [...localOpt, ...dynamicAgyOpts, ...geminiOpts];
}

export async function fetchAgyStatus(): Promise<AgyStatus> {
  if (
    typeof window !== 'undefined' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname)
  ) {
    return { checked: true, installed: false, loggedIn: false, version: null, models: [] };
  }
  try {
    const res = await fetch('/api/agy/status');
    if (!res.ok) {
      return { checked: true, installed: false, loggedIn: false, version: null, models: [] };
    }
    const data = (await res.json()) as Partial<AgyStatus>;
    return {
      checked: true,
      installed: Boolean(data.installed),
      loggedIn: Boolean(data.loggedIn),
      version: data.version ?? null,
      models: Array.isArray(data.models) ? data.models : [],
    };
  } catch {
    return { checked: true, installed: false, loggedIn: false, version: null, models: [] };
  }
}

export async function generateWithAgyCli(
  modelId: string,
  modelLabel: string,
  context: WebAiDraftContext,
): Promise<PromptResult> {
  const res = await fetch('/api/agy/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelId,
      prompt: context.masterPrompt,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!res.ok || !data.text) {
    throw new Error(data.error || 'Antigravity CLI(agy) 호출에 실패했습니다.');
  }

  const parsed = parseWebAiResponse(data.text, context);
  return {
    ...parsed,
    engineUsed: 'agy',
    modelLabel,
  };
}

export async function generateFinalBundleWithAgyCli(
  modelId: string,
  modelLabel: string,
  patch: StudioPatch,
  rawLyrics: string,
  platform: TargetPlatform,
  songTitleHint = '',
  themeStyleHint = '',
  themeExcludeHint = '',
): Promise<FinalSunoPromptBundle> {
  const prompt = buildMasterPromptForFinalBundle(
    patch,
    rawLyrics,
    platform,
    songTitleHint,
    themeStyleHint,
  );

  const res = await fetch('/api/agy/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelId,
      prompt,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!res.ok || !data.text) {
    throw new Error(data.error || 'Antigravity CLI(agy) 호출에 실패했습니다.');
  }

  return parseFinalBundleResponse(
    data.text,
    patch,
    rawLyrics,
    platform,
    'agy',
    modelLabel,
    songTitleHint,
    themeStyleHint,
    themeExcludeHint,
  );
}
