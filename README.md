# SOUNDCRAFT — AI 음악 프롬프트 & 가사 스튜디오

Suno AI · Udio에 최적화된 음악 프롬프트와 구조화 가사를 생성하는 개인용 로컬 웹 스튜디오입니다.

## 주요 기능

1. **장르별 가사 생성기**
   - 34종 장르(로파이, 힙합, 재즈 힙합, 발라드, K-POP, UK 개러지, 슈게이즈, 아프로비츠, 플러그앤비 등) 지원
   - 10종 가사 생성 방식 조합 (직설적인 표현, 시처럼 서정적인 표현, 대화체, 은유·상징, 펀치라인 등)
   - 4가지 곡 구성(`스탠다드 풀곡`, `기승전결 발라드`, `벌스 중심 (힙합)`, `랩 중심 (훅 전용)`) 세부 타임라인 프리뷰
   - 2번째 코러스/훅 직후 장르 악기 간주(`[Instrumental Interlude]`) 자동 배치 & 마지막 코러스 변주 가사 생성
2. **감성 문구 → 프롬프트 변환기**
   - `"새벽 감성 째즈 힙합"`, `"힘들어 하는 사람을 위로하는 노래"` 등 문구를 영문 Style Prompt·부정 태그·곡 구조로 자동 변환
3. **멀티 테마 패치 빌더**
   - 최신 트렌드 포함 137종 요소(장르 34 · 악기 36 · 분위기 28 · 보컬 24 · 믹싱 질감 15) 검색·필터 및 BPM·조성·에너지 조절
4. **선택 스타일 + 별도 가사 통합 스튜디오**
   - 3번 패치 설정을 자동 연동해 별도 가사에 `[Verse]`, `[Chorus]`, `[Instrumental Interlude]` 메타태그 및 맞춤 Style Prompt 생성

## 모델 선택 (API 키 불필요 옵션 포함)

- **로컬 즉시 생성 (오프라인)**: API 키·로그인 없이 즉시 생성
- **Antigravity CLI (`agy`) 로컬 연동**: `agy` 로그인 계정으로 Gemini Helium / Gemini Neon / Carbon / Hydrogen 등 직접 호출
- **구독 웹 AI 브릿지**: 마스터 프롬프트 원클릭 복사·실행(Gemini · ChatGPT · Claude) 및 응답 자동 파싱
- **Gemini API**: 브라우저 `localStorage`에 키 입력 시 `gemini-2.5-pro` / `flash` / `flash-lite` 호출

## 로컬 실행 방법

```powershell
npm install
npm run dev
```

Windows에서는 `SOUNDCRAFT_실행.bat`을 더블클릭하면 로컬 서버가 시작되고 Chrome으로 `http://localhost:5173`이 자동으로 열립니다.
