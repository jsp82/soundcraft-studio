import { LyricDnaReport } from '../types/music';

function estimateLineSyllables(line: string): number {
  const koreanChars = (line.match(/[가-힣]/g) || []).length;
  const englishWords = line.match(/[a-zA-Z]+/g) || [];
  let englishSyllables = 0;
  for (const word of englishWords) {
    const cleaned = word.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    const vowelGroups = cleaned.match(/[aeiouy]{1,2}/g);
    englishSyllables += Math.max(1, vowelGroups ? vowelGroups.length : 1);
  }
  return koreanChars + englishSyllables;
}

export function analyzeLyricStyleDna(rawLyrics: string): LyricDnaReport | null {
  const lines = rawLyrics
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => Boolean(l) && !/^\[.*\]$/.test(l));

  if (lines.length < 2) return null;

  const syllableCounts = lines.map(estimateLineSyllables).filter((n) => n > 0);
  const avgSyllables =
    syllableCounts.length > 0
      ? Math.round(
          (syllableCounts.reduce((a, b) => a + b, 0) / syllableCounts.length) * 10,
        ) / 10
      : 12;

  let breathFeel = '표준 팝·가요 호흡';
  if (avgSyllables <= 9.5) breathFeel = '짧고 쫀득한 미니멀·이지리스닝 호흡';
  else if (avgSyllables <= 14.5) breathFeel = '부르기 편한 표준 대중가요 호흡';
  else if (avgSyllables <= 19) breathFeel = '서사가 풍부한 발라드·인디 호흡';
  else breathFeel = '밀도 높은 랩·대화형 롱 호흡';

  const totalKo = (lines.join(' ').match(/[가-힣]/g) || []).length;
  const totalEnWords = (lines.join(' ').match(/[a-zA-Z]{2,}/g) || []).length;
  const approxTotalTokens = Math.max(1, totalKo / 2.2 + totalEnWords);
  const englishRatio = Math.min(100, Math.round((totalEnWords / approxTotalTokens) * 100));

  let politeCount = 0;
  let casualCount = 0;
  let nounOrOpenCount = 0;

  for (const line of lines) {
    const cleanEnd = line.replace(/[.!?~"',)\s]+$/g, '');
    if (/(요|죠|니다|세요|까요|네요)$/.test(cleanEnd)) {
      politeCount += 1;
    } else if (/(어|아|야|지|게|네|래|자|줘|마|해|돼|서|고|려|듯|을까|겠어)$/.test(cleanEnd)) {
      casualCount += 1;
    } else if (/[가-힣]$/.test(cleanEnd)) {
      nounOrOpenCount += 1;
    }
  }

  let endingStyle = '자연스러운 구어체 혼합';
  if (politeCount > casualCount && politeCount >= lines.length * 0.35) {
    endingStyle = '다정한 존댓말 종결 (~요/~죠)';
  } else if (casualCount > politeCount && casualCount >= lines.length * 0.35) {
    endingStyle = '친밀하고 솔직한 반말 종결 (~어/~아/~게)';
  } else if (nounOrOpenCount >= lines.length * 0.4) {
    endingStyle = '여운이 남는 명사형·시적 종결';
  }

  // Measure line/phrase repetition
  const normalizedLines = lines.map((l) => l.toLowerCase().replace(/[^가-힣a-z0-9]/g, ''));
  const uniqueCount = new Set(normalizedLines.filter(Boolean)).size;
  const dupRatio = 1 - uniqueCount / Math.max(1, normalizedLines.length);

  let repetitionLabel = '서사 전개 중심 (반복 절제)';
  if (dupRatio >= 0.28) repetitionLabel = '강한 훅 반복형 (중독성 강조)';
  else if (dupRatio >= 0.12) repetitionLabel = '균형 잡힌 코러스 반복형';

  const hasQuestions = lines.some((l) => /\?$|을까|인가|있니|있나요|기억해/.test(l));

  const englishGuide =
    englishRatio === 0
      ? '순한국어 중심(영어 거의 없음)'
      : englishRatio < 25
        ? `한국어 중심 + 영어 포인트 약 ${englishRatio}% 믹스`
        : `한영 믹스 또는 영문 비중 높음(약 ${englishRatio}%)`;

  const promptDirective = [
    `[레퍼런스 가사 스타일 DNA — 원문 구절·단어 조합은 절대 복제하지 말고 아래 리듬·구조·호흡만 반영]`,
    `- 한 줄 평균 음절 수: 약 ${avgSyllables}음절 (${breathFeel}) — 이 음절 호흡 폭에 맞춰 노래 부르기 자연스럽게 작성`,
    `- 종결 어미 및 말투 패턴: ${endingStyle}`,
    `- 언어 비율: ${englishGuide}`,
    `- 반복 구조 감각: ${repetitionLabel}`,
    `- 질문/호소 활용: ${hasQuestions ? '감정을 건드리는 질문형 문장 적절히 배치' : '담담한 서술형 문장 위주'}`,
  ].join('\n');

  return {
    lineCount: lines.length,
    avgSyllables,
    breathFeel,
    englishRatio,
    endingStyle,
    repetitionLabel,
    hasQuestions,
    promptDirective,
  };
}
