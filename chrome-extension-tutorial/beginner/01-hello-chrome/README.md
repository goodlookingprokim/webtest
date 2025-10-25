# 🌟 레벨 1: Hello Chrome 확장 프로그램

## 📖 스토리

> **준호의 첫 도전**
>
> 준호는 개발자가 된 첫날, 상사로부터 "크롬 확장 프로그램 하나 만들어봐"라는 미션을 받았습니다.
> 막막했지만, 가장 간단한 것부터 시작하기로 했죠.
> "Hello, Chrome!" 메시지만 띄우는 확장 프로그램!
>
> 준호는 레고를 조립하듯 파일 3개만 만들면 된다는 걸 알게 되었어요.

## 🎯 학습 목표

이 예제를 완성하면:
- ✅ Manifest 파일이 무엇인지 이해
- ✅ Popup UI를 만들 수 있음
- ✅ 크롬에 확장 프로그램 설치 가능
- ✅ 기본적인 이벤트 처리 방법 습득

## 🧩 파일 구조

```
01-hello-chrome/
├── manifest.json      # 📋 설계도 (건축 허가증)
├── popup.html         # 🎨 화면 (집의 외관)
├── popup.js           # 🧠 두뇌 (집의 전기 시스템)
└── README.md          # 📖 설명서 (조립 가이드)
```

## 🔍 파인만 기법으로 이해하기

### Manifest.json = 건축 허가증

```json
{
  "manifest_version": 3,        // 건축 법규 버전
  "name": "Hello Chrome 확장",  // 건물 이름
  "version": "1.0.0",           // 건물 버전
  "action": {
    "default_popup": "popup.html"  // 누르면 나오는 문
  }
}
```

**5살 아이에게 설명:**
> "레고 상자에 붙어있는 스티커 있잖아?
> 거기에 '레고 성', '6세 이상', '조각 100개' 이렇게 쓰여 있는 것처럼,
> Manifest는 우리 확장 프로그램에 대한 정보가 담긴 스티커예요!"

### Popup.html = 집의 외관

```html
<button id="greetBtn">인사하기</button>
```

**비유:**
> 집에 초인종 버튼이 있는 것처럼,
> popup.html은 사용자가 볼 수 있는 버튼과 화면을 만듭니다.

### Popup.js = 집의 전기 시스템

```javascript
greetBtn.addEventListener('click', () => {
  messageDiv.textContent = '안녕하세요!';
});
```

**비유:**
> 초인종을 누르면(click) 집 안에서 소리가 나는(메시지 표시) 것처럼,
> JavaScript는 버튼 클릭에 반응하는 코드예요.

## 🚀 설치 방법

### 1단계: 크롬 확장 프로그램 페이지 열기

```
주소창에 입력: chrome://extensions/
```

또는
```
메뉴 → 도구 더보기 → 확장 프로그램
```

### 2단계: 개발자 모드 켜기

오른쪽 상단의 "개발자 모드" 토글 스위치를 ON으로!

### 3단계: 압축해제된 확장 프로그램 로드

1. "압축해제된 확장 프로그램을 로드합니다" 버튼 클릭
2. `01-hello-chrome` 폴더 선택
3. 완료! 🎉

### 4단계: 실행하기

1. 툴바에 나타난 확장 아이콘 클릭
2. "인사하기" 버튼 클릭
3. 메시지 확인!

## 💡 핵심 개념

### 1. Manifest Version 3

```
Manifest V2 (구버전) → Manifest V3 (신버전)

왜 바뀌었을까?
- 보안 강화 🔒
- 성능 향상 ⚡
- 개인정보 보호 🛡️
```

### 2. Action vs Browser Action

```javascript
// V2 (옛날)
"browser_action": { ... }

// V3 (요즘)
"action": { ... }
```

**스토리:**
> 예전에는 "browser_action"이라고 불렀는데,
> 너무 길어서 "action"으로 이름을 바꿨어요.
> 컴퓨터도 간결한 걸 좋아해요!

### 3. Popup의 생명주기

```
확장 아이콘 클릭 → popup.html 로드 → popup.js 실행
다른 곳 클릭 → popup 닫힘 → 메모리에서 제거
```

**중요:**
> Popup은 매번 새로 시작합니다!
> 데이터를 저장하려면 Chrome Storage API를 사용해야 해요.
> (다음 레벨에서 배울 예정)

## 🎨 커스터마이징 아이디어

### 초급 과제 (10분)

1. 버튼 색상 바꾸기
   ```css
   button {
     background-color: #ff6b6b; /* 빨간색으로 변경 */
   }
   ```

2. 다른 메시지 추가하기
   ```javascript
   const greetings = [
     '안녕하세요! 👋',
     '여기에 새 메시지 추가!',
     // 여러분만의 메시지를 넣어보세요!
   ];
   ```

### 중급 과제 (30분)

3. 현재 시간 표시하기
   ```javascript
   const now = new Date();
   const timeString = now.toLocaleTimeString('ko-KR');
   messageDiv.textContent = `현재 시간: ${timeString}`;
   ```

4. 랜덤 배경색 생성
   ```javascript
   const randomColor = `#${Math.floor(Math.random()*16777215).toString(16)}`;
   document.body.style.background = randomColor;
   ```

### 고급 과제 (60분)

5. 사용자 이름 입력받기
   - input 필드 추가
   - 이름을 포함한 개인화 메시지 표시

6. 클릭 기록 표시
   - 총 클릭 횟수
   - 마지막 클릭 시간
   - 가장 많이 본 메시지

## 🐛 흔한 에러와 해결법

### 에러 1: "Manifest file is missing or unreadable"

**원인:**
- manifest.json 파일이 없거나
- 파일 이름이 잘못됨 (Manifest.json ❌, manifest.json ✅)

**해결:**
```bash
# 파일 존재 확인
ls -la manifest.json

# 파일 이름이 정확한지 확인 (대소문자 구분!)
```

### 에러 2: "Unexpected token in JSON"

**원인:**
- JSON 문법 오류
- 쉼표(,) 누락 또는 추가
- 따옴표(" ") 누락

**해결:**
```
JSON Validator 사용: https://jsonlint.com/
```

### 에러 3: 아이콘이 안 보여요!

**원인:**
- icon 파일이 없음

**해결:**
```javascript
// manifest.json에서 icons 부분을 임시로 제거
// 또는 간단한 아이콘 생성 사이트 이용:
// https://favicon.io/
```

## 📚 다음 단계

축하합니다! 첫 확장 프로그램을 만들었어요! 🎊

**다음 레벨에서 배울 내용:**
- 🔖 버튼 클릭으로 현재 탭 URL 저장하기
- 💾 Chrome Storage API 사용법
- 🔑 Permissions 이해하기

**추가 학습:**
- [Chrome Extensions 공식 튜토리얼](https://developer.chrome.com/docs/extensions/mv3/getstarted/)
- [Popup 디자인 가이드](https://developer.chrome.com/docs/extensions/mv3/user_interface/)

## 💬 질문 있으세요?

**Q: Popup 크기를 어떻게 조절하나요?**
A: popup.html의 body width와 height를 CSS로 조절하면 됩니다.

**Q: 아이콘을 꼭 만들어야 하나요?**
A: 아니요! 없으면 기본 아이콘이 표시됩니다. 하지만 나중에 추가하는 게 좋아요.

**Q: 이 확장을 친구에게 공유하려면?**
A: 폴더를 압축해서 보내면 됩니다! (Chrome Web Store 배포는 고급 레벨에서 다룰게요)

---

**🎉 다음 레벨로 가기: [02-url-saver](../02-url-saver/)**

*"첫 걸음을 떼신 걸 축하합니다! 이제 여러분은 크롬 확장 개발자입니다!"* 🚀
