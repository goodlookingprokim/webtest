# 💪 레벨 4: 스마트 폼 채우기 도구

## 📖 스토리

> **준호의 고민**
>
> 준호는 매일 50개의 회원가입 폼을 테스트해야 했습니다.
> 이름, 이메일, 전화번호, 주소... 하루 종일 똑같은 정보를 입력하는 게 지겨웠죠.
>
> "이거 자동화할 수 없을까?" 라는 생각으로 만든 것이 바로 이 확장입니다.
>
> 한 번 정보를 저장하면, 어떤 웹사이트든 버튼 하나로 자동 입력!
> 준호는 하루에 3시간을 절약할 수 있게 되었습니다.

## 🎯 학습 목표

이 예제를 완성하면:
- ✅ Message Passing (메시지 통신) 이해
- ✅ Chrome Storage API 활용
- ✅ Content Script와 Background Script 차이 이해
- ✅ DOM 조작 고급 기술
- ✅ Context Menu API 사용

## 🧩 파일 구조

```
04-form-filler/
├── manifest.json       # 📋 설계도 (권한 포함)
├── popup.html          # 🎨 팝업 UI
├── popup.js            # 💾 데이터 저장 로직
├── content.js          # 🔧 웹페이지 폼 채우기
├── background.js       # 🏢 백그라운드 관리
└── README.md           # 📖 가이드
```

## 🔍 파인만 기법으로 이해하기

### Message Passing = 우편 시스템

```
[Popup]        →  메시지 전송  →  [Background]  →  [Content Script]
 "폼 채워줘!"                     "우체국"          "알았어, 채울게!"

다시 답장:
[Content]      →   응답        →  [Background]  →  [Popup]
 "3개 채웠어!"                     "우체국"          "성공 메시지!"
```

**5살 아이에게 설명:**
> "친구에게 편지를 보내려면 우체국을 거쳐야 하잖아?
> 크롬 확장도 마찬가지예요!
> 팝업(나) → Background(우체국) → Content Script(친구)
> 이렇게 메시지를 주고받아요!"

### Chrome Storage vs LocalStorage

| Chrome Storage | LocalStorage |
|---------------|--------------|
| ✅ 모든 디바이스 동기화 | ❌ 현재 디바이스만 |
| ✅ 확장 전체에서 접근 | ❌ 같은 도메인만 |
| ✅ 100KB+ 저장 가능 | ❌ 5MB 제한 |

**비유:**
```
Chrome Storage = 클라우드 드라이브 (어디서든 접근)
LocalStorage = USB 메모리 (이 컴퓨터만)
```

## 🚀 핵심 코드 분석

### 1. Popup에서 Content로 메시지 보내기

```javascript
// popup.js
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

chrome.tabs.sendMessage(tab.id, {
  action: 'fillForm',
  data: userData
}, (response) => {
  console.log('응답:', response);
});
```

**단계별 설명:**
1. `chrome.tabs.query` - 현재 활성 탭 찾기
2. `chrome.tabs.sendMessage` - 탭에 메시지 전송
3. 콜백 함수로 응답 받기

### 2. Content Script에서 메시지 받기

```javascript
// content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    const result = fillFormFields(request.data);
    sendResponse({ success: true, filledCount: 3 });
  }

  return true; // ⚠️ 비동기 응답을 위해 필수!
});
```

**중요:**
- `return true`를 빼먹으면 응답이 전달되지 않아요!
- `sendResponse`는 콜백으로 한 번만 호출 가능

### 3. 스마트 필드 인식

```javascript
// content.js
function findInputs(keywords) {
  const inputs = document.querySelectorAll('input');

  inputs.forEach(input => {
    const id = input.id?.toLowerCase() || '';
    const name = input.name?.toLowerCase() || '';
    const placeholder = input.placeholder?.toLowerCase() || '';

    const searchText = `${id} ${name} ${placeholder}`;

    keywords.forEach(keyword => {
      if (searchText.includes(keyword)) {
        matches.push(input);
      }
    });
  });

  return matches;
}
```

**왜 이렇게 할까요?**

웹사이트마다 폼 필드 이름이 다릅니다:
- 이름: `name`, `userName`, `fullName`, `user_name`
- 이메일: `email`, `mail`, `userEmail`, `e-mail`

모든 경우를 커버하기 위해 **여러 속성을 검색**합니다!

### 4. React/Vue 호환을 위한 이벤트 트리거

```javascript
function triggerInputEvent(element) {
  const events = ['input', 'change', 'blur'];

  events.forEach(eventType => {
    const event = new Event(eventType, { bubbles: true });
    element.dispatchEvent(event);
  });
}
```

**왜 필요할까요?**

```javascript
// 단순히 값만 변경하면:
input.value = 'hello'; // ❌ React가 감지 못함

// 이벤트를 트리거해야:
input.value = 'hello';
input.dispatchEvent(new Event('input')); // ✅ React가 감지!
```

**스토리:**
> 민수는 폼을 채웠는데 "제출" 버튼이 활성화되지 않았어요.
> 왜? React가 값이 바뀐 걸 몰랐거든요.
> 이벤트를 발생시키니 React도 "아, 값이 바뀌었구나!" 하고 인식했죠.

## 🎨 권한(Permissions) 이해하기

### manifest.json
```json
"permissions": [
  "storage",      // 💾 데이터 저장
  "activeTab",    // 📑 현재 탭 접근
  "contextMenus"  // 🖱️ 우클릭 메뉴
]
```

### 각 권한이 필요한 이유:

**1. storage**
```javascript
chrome.storage.sync.set({ userData });
// ❌ 권한 없으면: "storage is not defined" 에러
```

**2. activeTab**
```javascript
chrome.tabs.sendMessage(tab.id, message);
// ❌ 권한 없으면: "Cannot access tab" 에러
```

**3. contextMenus**
```javascript
chrome.contextMenus.create({ title: '폼 채우기' });
// ❌ 권한 없으면: "contextMenus is not defined" 에러
```

## 💡 고급 기능

### 1. Context Menu (우클릭 메뉴)

```javascript
// background.js
chrome.contextMenus.create({
  id: 'fillFormContext',
  title: '✨ 폼 자동 채우기',
  contexts: ['editable'] // input 필드에서만 표시
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  // 우클릭 메뉴 클릭 시 실행
});
```

**사용자 경험:**
- 팝업 열 필요 없이
- input 필드에서 우클릭
- "폼 자동 채우기" 선택
- 즉시 입력 완료!

### 2. Storage 동기화

```javascript
// sync vs local
chrome.storage.sync.set({ data }); // 모든 기기 동기화
chrome.storage.local.set({ data }); // 이 기기만
```

**언제 뭘 쓸까?**
- 사용자 설정 → `sync` (어디서든 같게)
- 캐시 데이터 → `local` (각 기기별로)
- 민감 정보 → `local` (동기화 X)

## 🐛 자주 하는 실수

### 실수 1: return true 빼먹기

```javascript
// ❌ 잘못된 코드
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  sendResponse({ success: true });
  // return true가 없음!
});

// ✅ 올바른 코드
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  sendResponse({ success: true });
  return true; // 필수!
});
```

### 실수 2: 비동기 처리 안 함

```javascript
// ❌ 잘못된 코드
chrome.storage.sync.get(['userData']);
console.log(userData); // undefined!

// ✅ 올바른 코드
chrome.storage.sync.get(['userData'], (result) => {
  console.log(result.userData); // 정상 출력
});

// ✅ 더 좋은 코드 (async/await)
const result = await chrome.storage.sync.get(['userData']);
console.log(result.userData);
```

### 실수 3: Content Script 로딩 타이밍

```javascript
// content.js가 로드되기 전에 메시지를 보내면?
// → "Could not establish connection" 에러

// 해결책: 에러 처리
chrome.tabs.sendMessage(tab.id, message, (response) => {
  if (chrome.runtime.lastError) {
    console.log('Content script가 로드되지 않았습니다');
  }
});
```

## 🎯 실습 과제

### 초급 과제 (30분)

1. **회사 정보 추가**
   - 회사명, 부서 필드 추가
   - 저장 및 자동 입력 구현

2. **성공 알림 개선**
   - 채워진 필드 개수 표시
   - 애니메이션 효과 추가

### 중급 과제 (60분)

3. **여러 프로필 관리**
   - 개인, 회사, 테스트용 등 여러 프로필
   - 드롭다운으로 선택
   - 각각 다른 정보 저장

4. **선택적 필드 채우기**
   - 체크박스로 필드 선택
   - 원하는 필드만 자동 입력

### 고급 과제 (120분)

5. **스마트 감지**
   - 페이지에 폼이 있으면 배지에 숫자 표시
   - 채울 수 있는 필드 개수 미리 알림

6. **AI 기반 필드 인식**
   - 레이블 텍스트 분석
   - 한국어/영어 동시 지원
   - 새로운 필드 타입 자동 학습

## 📊 테스트 웹사이트

직접 만든 테스트 페이지:

```html
<!DOCTYPE html>
<html>
<head>
  <title>폼 테스트</title>
</head>
<body>
  <h1>회원가입</h1>
  <form>
    <input type="text" name="name" placeholder="이름">
    <input type="email" name="email" placeholder="이메일">
    <input type="tel" name="phone" placeholder="전화번호">
    <input type="text" name="address" placeholder="주소">
    <button type="submit">가입하기</button>
  </form>

  <!-- React 스타일 -->
  <h1>React Form</h1>
  <input id="userName" placeholder="Name">
  <input id="userEmail" type="email" placeholder="Email">
</body>
</html>
```

**실전 테스트 사이트:**
- Google Forms
- 회원가입 페이지
- 설문조사 페이지

## 🔒 보안 고려사항

### ⚠️ 주의할 점

1. **비밀번호는 저장하지 마세요!**
```javascript
// ❌ 절대 안 됨
chrome.storage.sync.set({ password: 'secret123' });

// ✅ 비밀번호 필드는 건너뛰기
if (input.type === 'password') {
  return; // 채우지 않음
}
```

2. **민감 정보 암호화**
```javascript
// 카드 번호 등은 암호화 후 저장
const encrypted = encrypt(cardNumber);
chrome.storage.local.set({ card: encrypted });
```

3. **HTTPS 사이트에서만**
```javascript
// content.js
if (window.location.protocol !== 'https:') {
  console.warn('비보안 사이트에서는 작동하지 않습니다');
  return;
}
```

## 📚 다음 단계

축하합니다! 중급 레벨을 완료했습니다! 🎊

**배운 내용:**
- ✅ Message Passing 완벽 이해
- ✅ Chrome Storage API 마스터
- ✅ DOM 조작 고급 기술
- ✅ 실용적인 확장 프로그램 개발

**다음 레벨:**
- 🎨 웹페이지 텍스트 하이라이터
- 💱 실시간 환율 변환기
- 🔔 알림 시스템

## 💬 자주 묻는 질문

**Q: React/Vue 앱에서 작동하지 않아요**
A: `triggerInputEvent` 함수에서 이벤트를 트리거했나요? React는 이벤트를 감지해야 상태가 업데이트됩니다.

**Q: 일부 사이트에서만 안 돼요**
A: Shadow DOM을 사용하는 사이트일 수 있어요. `input.shadowRoot`를 검색해야 합니다.

**Q: 저장 용량 제한이 있나요?**
A: `chrome.storage.sync`는 100KB, `local`은 5MB까지 가능합니다.

---

**Made with ❤️ for Junior Developers**

*"반복은 컴퓨터에게, 창의성은 개발자에게!"* 🚀
