// 🎯 파인만 기법: Background Script는 "24시간 일하는 경비원"
// 브라우저가 켜져 있는 동안 항상 실행됩니다!

console.log('🔧 폼 채우기 Background Service Worker 시작!');

// 확장 설치 시 실행
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('🎉 폼 채우기 확장이 설치되었습니다!');

    // 컨텍스트 메뉴 추가
    createContextMenu();

    // 환영 메시지
    showWelcomeNotification();
  } else if (details.reason === 'update') {
    console.log('🔄 폼 채우기 확장이 업데이트되었습니다!');
  }
});

// 우클릭 메뉴 생성
function createContextMenu() {
  chrome.contextMenus.create({
    id: 'fillFormContext',
    title: '✨ 폼 자동 채우기',
    contexts: ['editable'] // input 필드에서만 표시
  });

  console.log('✅ 컨텍스트 메뉴 생성 완료');
}

// 컨텍스트 메뉴 클릭 처리
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'fillFormContext') {
    console.log('🖱️ 컨텍스트 메뉴에서 폼 채우기 실행');

    // 저장된 데이터 가져오기
    const result = await chrome.storage.sync.get(['userData']);

    if (result.userData) {
      // 해당 탭에 메시지 전송
      chrome.tabs.sendMessage(tab.id, {
        action: 'fillForm',
        data: result.userData
      });
    } else {
      console.log('⚠️ 저장된 데이터가 없습니다');
    }
  }
});

// 환영 알림 (선택사항)
async function showWelcomeNotification() {
  // 알림 권한이 있다면
  if ('Notification' in self && Notification.permission === 'granted') {
    self.registration.showNotification('폼 채우기 확장 설치 완료!', {
      body: '이제 반복적인 폼 입력을 자동화할 수 있습니다.',
      icon: 'icon48.png'
    });
  }
}

// 단축키 명령 처리 (manifest에 commands 추가 시)
chrome.commands?.onCommand.addListener(async (command) => {
  if (command === 'fill-form') {
    console.log('⌨️ 단축키로 폼 채우기 실행');

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const result = await chrome.storage.sync.get(['userData']);

    if (result.userData && tab) {
      chrome.tabs.sendMessage(tab.id, {
        action: 'fillForm',
        data: result.userData
      });
    }
  }
});

// Storage 변경 감지 (디버깅용)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.userData) {
    console.log('💾 사용자 데이터 변경됨:', changes.userData.newValue);
  }
});

// 🎓 학습 포인트:
// 1. chrome.runtime.onInstalled - 설치/업데이트 감지
// 2. chrome.contextMenus - 우클릭 메뉴
// 3. chrome.commands - 키보드 단축키
// 4. chrome.storage.onChanged - 저장소 변경 감지
// 5. Service Worker 패턴 (Manifest V3)

// 💡 Manifest V3 주요 변경사항:
// - Background Page → Service Worker
// - 항상 실행 X → 이벤트 기반 실행
// - 더 나은 성능과 배터리 수명
