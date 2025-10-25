// 🎯 파인만 기법: Content Script는 웹페이지의 "비밀 요원"
// 웹페이지 안에 숨어서 DOM을 조작할 수 있어요!

console.log('✅ 폼 채우기 확장 프로그램이 로드되었습니다!');

// 메시지 리스너 - 팝업에서 오는 메시지를 기다림
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fillForm') {
    console.log('📨 폼 채우기 요청 받음:', request.data);

    const result = fillFormFields(request.data);
    sendResponse(result);
  }

  return true; // 비동기 응답을 위해 필요
});

// 폼 필드 채우기 함수
function fillFormFields(data) {
  let filledCount = 0;

  // 📝 이름 필드 찾기 및 채우기
  const nameFields = findInputs(['name', 'username', 'fullname', '이름']);
  nameFields.forEach(input => {
    if (data.name) {
      input.value = data.name;
      triggerInputEvent(input);
      filledCount++;
    }
  });

  // 📧 이메일 필드 찾기 및 채우기
  const emailFields = findInputs(['email', 'mail', '이메일']);
  emailFields.forEach(input => {
    if (data.email) {
      input.value = data.email;
      triggerInputEvent(input);
      filledCount++;
    }
  });

  // 📱 전화번호 필드 찾기 및 채우기
  const phoneFields = findInputs(['phone', 'tel', 'mobile', '전화', '휴대폰']);
  phoneFields.forEach(input => {
    if (data.phone) {
      input.value = data.phone;
      triggerInputEvent(input);
      filledCount++;
    }
  });

  // 🏠 주소 필드 찾기 및 채우기
  const addressFields = findInputs(['address', 'addr', '주소']);
  addressFields.forEach(input => {
    if (data.address) {
      input.value = data.address;
      triggerInputEvent(input);
      filledCount++;
    }
  });

  // 시각적 피드백 - 채워진 필드 하이라이트
  highlightFilledFields();

  return {
    success: filledCount > 0,
    filledCount: filledCount
  };
}

// 키워드로 input 필드 찾기
function findInputs(keywords) {
  const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input:not([type])');
  const matches = [];

  inputs.forEach(input => {
    const id = input.id?.toLowerCase() || '';
    const name = input.name?.toLowerCase() || '';
    const placeholder = input.placeholder?.toLowerCase() || '';
    const ariaLabel = input.getAttribute('aria-label')?.toLowerCase() || '';

    // 모든 속성에서 키워드 검색
    const searchText = `${id} ${name} ${placeholder} ${ariaLabel}`;

    keywords.forEach(keyword => {
      if (searchText.includes(keyword.toLowerCase())) {
        matches.push(input);
      }
    });
  });

  return matches;
}

// Input 이벤트 트리거 (React/Vue 등을 위해)
function triggerInputEvent(element) {
  // 여러 이벤트를 발생시켜 모던 프레임워크 호환성 확보
  const events = ['input', 'change', 'blur'];

  events.forEach(eventType => {
    const event = new Event(eventType, { bubbles: true });
    element.dispatchEvent(event);
  });
}

// 채워진 필드 하이라이트
function highlightFilledFields() {
  const inputs = document.querySelectorAll('input');

  inputs.forEach(input => {
    if (input.value && input.value.trim() !== '') {
      // 원래 스타일 저장
      const originalBorder = input.style.border;
      const originalBackground = input.style.background;

      // 하이라이트 효과
      input.style.border = '2px solid #51cf66';
      input.style.background = '#d3f9d8';

      // 2초 후 원래대로
      setTimeout(() => {
        input.style.border = originalBorder;
        input.style.background = originalBackground;
      }, 2000);
    }
  });
}

// 🎓 학습 포인트:
// 1. chrome.runtime.onMessage - 메시지 수신
// 2. document.querySelectorAll - DOM 요소 검색
// 3. input.value - 필드 값 설정
// 4. dispatchEvent - 이벤트 트리거 (React/Vue 호환)
// 5. 스마트한 필드 인식 (id, name, placeholder 등)

// 🧪 테스트용 함수 (콘솔에서 실행 가능)
window.testFormFiller = function() {
  fillFormFields({
    name: '테스트 이름',
    email: 'test@example.com',
    phone: '010-1234-5678',
    address: '서울시 테스트구'
  });
};

console.log('💡 테스트하려면 콘솔에서 testFormFiller() 실행!');
