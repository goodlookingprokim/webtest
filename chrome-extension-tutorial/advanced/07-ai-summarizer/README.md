# 🏆 레벨 7: AI 웹페이지 요약기

## 📖 스토리

> **시니어 개발자 준호의 새로운 도전**
>
> 5년 차 개발자가 된 준호는 매일 수십 개의 기술 블로그와 문서를 읽어야 했습니다.
> 하지만 시간은 부족하고, 읽을 글은 점점 늘어만 갔죠.
>
> "긴 기사를 3줄로 요약해주는 AI 비서가 있다면?"
>
> Manifest V3의 최신 기능과 OpenAI API를 결합하여,
> 어떤 웹페이지든 버튼 하나로 핵심만 추출하는 확장을 만들었습니다.
>
> 이제 준호는 하루에 10배 더 많은 정보를 습득할 수 있게 되었습니다.

## 🎯 학습 목표

이 예제를 완성하면:
- ✅ Manifest V3 Service Worker 마스터
- ✅ chrome.scripting API 활용
- ✅ 외부 API (OpenAI) 통합
- ✅ 고급 에러 처리
- ✅ 텍스트 추출 및 전처리 기술

## 🧩 파일 구조

```
07-ai-summarizer/
├── manifest.json       # 📋 Manifest V3 설계도
├── popup.html          # 🎨 메인 UI
├── popup.js            # 🤖 AI 통신 로직
├── content.js          # 📄 텍스트 추출
├── background.js       # 🏢 Service Worker
└── README.md           # 📖 고급 가이드
```

## 🔍 파인만 기법으로 이해하기

### OpenAI API = 편지 주고받기

```
[확장]  →  편지 보내기  →  [OpenAI]
"이 글 요약해줘"           AI가 읽고 생각

[확장]  ←  답장 받기    ←  [OpenAI]
"3줄 요약 완료!"           요약본 전달
```

**5살 아이에게 설명:**
> "친구에게 '이 책 읽고 중요한 부분만 알려줘'라고 부탁하는 거예요.
> 친구(AI)가 책을 읽고 중요한 3가지만 알려주죠!"

### Service Worker vs Background Page

| Manifest V2 (옛날) | Manifest V3 (요즘) |
|-------------------|-------------------|
| Background Page | Service Worker |
| 항상 실행 🔥 | 필요할 때만 🌱 |
| 메모리 많이 씀 💾 | 메모리 절약 ✨ |
| 배터리 소모 🔋 | 배터리 친화적 🌿 |

**비유:**
```
Background Page = 24시간 켜진 전등 (전기세 많이 나옴)
Service Worker = 센서등 (필요할 때만 켜짐)
```

## 🚀 핵심 개념

### 1. chrome.scripting.executeScript

**Manifest V2 (옛날 방식):**
```javascript
// ❌ 더 이상 사용 안 함
chrome.tabs.executeScript(tabId, {
  file: 'content.js'
});
```

**Manifest V3 (새로운 방식):**
```javascript
// ✅ 이제 이렇게!
const [result] = await chrome.scripting.executeScript({
  target: { tabId: tab.id },
  func: extractPageText  // 함수 직접 전달 가능!
});
```

**왜 바뀌었을까?**

1. **더 안전함** - 함수로 전달하면 코드 검증 가능
2. **더 유연함** - 동적으로 함수 생성 가능
3. **타입 안전** - TypeScript 지원

### 2. 텍스트 추출 전략

```javascript
function extractPageText() {
  // 🎯 전략 1: 메인 콘텐츠 우선 검색
  const selectors = [
    'article',      // 블로그, 뉴스
    'main',         // 시맨틱 HTML
    '[role="main"]', // ARIA 레이블
    '.content',     // 일반적인 클래스명
    'body'          // 최후의 수단
  ];

  // 🎯 전략 2: 충분한 길이의 콘텐츠 찾기
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element && element.innerText.length > 500) {
      return element.innerText;
    }
  }
}
```

**왜 이렇게 복잡할까?**

웹사이트마다 구조가 다르기 때문:
- 블로그: `<article>`
- 뉴스 사이트: `<main>`
- 위키피디아: `<div id="content">`
- 오래된 사이트: `<div class="content">`

**모든 경우를 커버하기 위한 폴백(fallback) 전략!**

### 3. OpenAI API 호출

```javascript
async function callOpenAI(apiKey, text) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '당신은 요약 전문가입니다'
        },
        {
          role: 'user',
          content: `요약해주세요: ${text}`
        }
      ],
      temperature: 0.5,  // 창의성 vs 일관성
      max_tokens: 500    // 최대 응답 길이
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}
```

**파라미터 설명:**

- **model**: `gpt-3.5-turbo` (빠르고 저렴) vs `gpt-4` (정확하지만 비쌈)
- **temperature**: 0 (일관적) ~ 2 (창의적)
- **max_tokens**: 응답 길이 제한 (비용 절약)

### 4. 토큰 관리

**토큰이 뭔가요?**

```
"Hello, world!" = 약 3개 토큰

토큰 = 단어의 조각
- 영어: 1 단어 ≈ 1 토큰
- 한국어: 1 글자 ≈ 1 토큰
```

**토큰 제한:**
```
GPT-3.5-turbo: 4,096 토큰
GPT-4: 8,192 토큰

입력 + 출력 = 총 토큰
```

**우리의 전략:**
```javascript
// 입력을 5000자로 제한 (약 2500 토큰)
text = text.substring(0, 5000);

// 출력을 500 토큰으로 제한
max_tokens: 500

// 총 약 3000 토큰 → 안전!
```

## 💰 비용 관리

### OpenAI API 가격 (2024년 기준)

**GPT-3.5-turbo:**
- 입력: $0.0015 / 1K 토큰
- 출력: $0.002 / 1K 토큰

**예시 계산:**
```
한 번 요약:
- 입력: 2,500 토큰 = $0.00375
- 출력: 500 토큰 = $0.001
- 총: $0.00475 (약 6원)

100번 요약 = 약 600원
```

### 비용 절약 팁

1. **캐싱 사용**
```javascript
// 같은 페이지는 다시 요약하지 않기
const cache = {};

if (cache[pageUrl]) {
  return cache[pageUrl]; // 캐시된 결과 반환
}

const summary = await callOpenAI(text);
cache[pageUrl] = summary; // 캐시에 저장
```

2. **토큰 최적화**
```javascript
// 불필요한 부분 제거
text = text
  .replace(/\s+/g, ' ')  // 여러 공백 제거
  .replace(/[^\w\s가-힣]/g, '')  // 특수문자 제거
  .substring(0, 3000);  // 3000자로 제한
```

3. **로컬 프리 요약 API 대안**
```javascript
// Hugging Face Inference API (무료 티어)
// Anthropic Claude API
// Google PaLM API
```

## 🔒 보안 고려사항

### 1. API 키 보관

```javascript
// ❌ 절대 안 됨
const API_KEY = 'sk-...'; // 코드에 하드코딩

// ✅ 올바른 방법
chrome.storage.local.set({ openaiApiKey: key });
```

**왜?**
- 코드에 넣으면 누구나 볼 수 있음
- Chrome Store에 업로드하면 키가 노출됨
- 사용자가 자신의 키를 입력하게 해야 함

### 2. HTTPS Only

```javascript
// manifest.json
"host_permissions": [
  "https://*/*"  // HTTPS만 허용
]
```

### 3. Content Security Policy

```javascript
// manifest.json
"content_security_policy": {
  "extension_pages": "script-src 'self'; object-src 'self'"
}
```

## 🐛 흔한 에러와 해결법

### 에러 1: "Could not establish connection"

**원인:**
Content Script가 로드되지 않은 페이지

**해결:**
```javascript
try {
  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractPageText
  });
} catch (error) {
  if (error.message.includes('Cannot access')) {
    showError('chrome:// 페이지에서는 작동하지 않습니다');
  }
}
```

### 에러 2: "API key not found"

**원인:**
- 잘못된 API 키
- 만료된 API 키
- OpenAI 계정 크레딧 소진

**해결:**
```javascript
if (response.status === 401) {
  showError('API 키가 유효하지 않습니다');
} else if (response.status === 429) {
  showError('API 사용 한도 초과');
} else if (response.status === 500) {
  showError('OpenAI 서버 오류');
}
```

### 에러 3: "Token limit exceeded"

**원인:**
페이지가 너무 길어서 토큰 제한 초과

**해결:**
```javascript
// 청크로 나누기
function chunkText(text, chunkSize = 3000) {
  const chunks = [];
  for (let i = 0; i < text.length; i += chunkSize) {
    chunks.push(text.substring(i, i + chunkSize));
  }
  return chunks;
}

// 각 청크를 요약한 후 최종 요약
const chunks = chunkText(pageText);
const summaries = await Promise.all(
  chunks.map(chunk => callOpenAI(apiKey, chunk))
);
const finalSummary = await callOpenAI(
  apiKey,
  summaries.join('\n')
);
```

## 🎯 실습 과제

### 초급 과제 (30분)

1. **번역 기능 추가**
   - 요약을 영어로 번역
   - GPT에게 번역 요청

2. **키워드 추출**
   - 요약과 함께 핵심 키워드 5개 표시

### 중급 과제 (60분)

3. **요약 히스토리**
   - 최근 요약한 10개 저장
   - Side Panel에 리스트 표시

4. **다양한 요약 스타일**
   - 짧게 (3줄)
   - 자세히 (10줄)
   - 불릿 포인트

### 고급 과제 (120분)

5. **PDF 지원**
   - PDF 페이지에서도 작동
   - PDF.js로 텍스트 추출

6. **로컬 AI 모델**
   - WebGPU로 로컬 실행
   - Transformers.js 사용
   - API 키 불필요

## 📊 성능 최적화

### 1. 응답 시간 단축

```javascript
// Before: 평균 5초
await callOpenAI(longText); // 긴 텍스트

// After: 평균 2초
const shortText = summarizeLocally(longText); // 로컬 전처리
await callOpenAI(shortText); // 짧은 텍스트
```

### 2. 스트리밍 응답

```javascript
// 실시간으로 결과 표시
const stream = await fetch('...', {
  body: JSON.stringify({ stream: true })
});

const reader = stream.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  // 실시간 업데이트
  summaryText.textContent += decode(value);
}
```

### 3. 웹 워커 활용

```javascript
// 텍스트 전처리를 워커에서
const worker = new Worker('processor.js');
worker.postMessage({ text: pageText });
worker.onmessage = (e) => {
  const processedText = e.data;
  callOpenAI(processedText);
};
```

## 🌟 고급 기능 아이디어

### 1. 음성 읽어주기 (TTS)

```javascript
const utterance = new SpeechSynthesisUtterance(summary);
utterance.lang = 'ko-KR';
speechSynthesis.speak(utterance);
```

### 2. 요약 비교

```javascript
// GPT-3.5 vs GPT-4 요약 비교
const [summary35, summary4] = await Promise.all([
  callOpenAI('gpt-3.5-turbo', text),
  callOpenAI('gpt-4', text)
]);
```

### 3. 자동 요약 모드

```javascript
// 페이지 로드 시 자동 요약
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'complete') {
    autoSummarize(tabId);
  }
});
```

## 📚 다음 단계

축하합니다! 고급 레벨을 완료했습니다! 🎊

**배운 내용:**
- ✅ Manifest V3 Service Worker
- ✅ AI API 통합
- ✅ 고급 에러 처리
- ✅ 성능 최적화

**더 알아보기:**
- [OpenAI API 문서](https://platform.openai.com/docs)
- [Manifest V3 마이그레이션](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Chrome Scripting API](https://developer.chrome.com/docs/extensions/reference/scripting/)

## 💬 자주 묻는 질문

**Q: OpenAI API 키가 없어도 되나요?**
A: 무료 대안으로 Hugging Face Inference API를 사용할 수 있어요.

**Q: 한국어 요약 품질이 낮아요**
A: GPT-4를 사용하거나, 프롬프트를 개선하세요.

**Q: Chrome Store 배포 시 주의사항?**
A: API 키는 사용자가 입력하게 하고, 개인정보 처리방침을 명확히 하세요.

---

**Made with ❤️ for Junior Developers**

*"AI와 함께하는 미래를 만들어가세요!"* 🤖✨
