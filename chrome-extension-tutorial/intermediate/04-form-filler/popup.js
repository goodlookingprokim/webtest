// 🎯 파인만 기법: 메시지 전달 시스템
// 팝업(당신) ↔ Background(우체국) ↔ Content Script(웹페이지 요원)
// 편지를 주고받듯이 메시지를 전달합니다!

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const saveBtn = document.getElementById('saveBtn');
const fillBtn = document.getElementById('fillBtn');
const statusDiv = document.getElementById('status');

// 페이지 로드 시 저장된 데이터 불러오기
document.addEventListener('DOMContentLoaded', loadSavedData);

// 💾 저장하기 버튼
saveBtn.addEventListener('click', async () => {
  const userData = {
    name: nameInput.value,
    email: emailInput.value,
    phone: phoneInput.value,
    address: addressInput.value
  };

  // Chrome Storage API로 데이터 저장
  try {
    await chrome.storage.sync.set({ userData });
    showStatus('저장 완료! ✅', 'success');
  } catch (error) {
    showStatus('저장 실패 ❌', 'error');
  }
});

// ✨ 채우기 버튼
fillBtn.addEventListener('click', async () => {
  // 저장된 데이터 가져오기
  const result = await chrome.storage.sync.get(['userData']);

  if (!result.userData) {
    showStatus('먼저 데이터를 저장해주세요!', 'error');
    return;
  }

  // 현재 활성 탭에 메시지 전송
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.tabs.sendMessage(tab.id, {
    action: 'fillForm',
    data: result.userData
  }, (response) => {
    if (chrome.runtime.lastError) {
      showStatus('페이지에 폼이 없습니다', 'error');
    } else if (response && response.success) {
      showStatus(`${response.filledCount}개 입력 완료! 🎉`, 'success');
    }
  });
});

// 저장된 데이터 불러오기
async function loadSavedData() {
  const result = await chrome.storage.sync.get(['userData']);

  if (result.userData) {
    nameInput.value = result.userData.name || '';
    emailInput.value = result.userData.email || '';
    phoneInput.value = result.userData.phone || '';
    addressInput.value = result.userData.address || '';
  }
}

// 상태 메시지 표시
function showStatus(message, type) {
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;

  setTimeout(() => {
    statusDiv.className = 'status';
  }, 3000);
}

// 🎓 학습 포인트:
// 1. chrome.storage.sync - 클라우드 동기화 저장소
// 2. chrome.tabs.query - 현재 활성 탭 찾기
// 3. chrome.tabs.sendMessage - 탭에 메시지 전송
// 4. async/await - 비동기 처리
// 5. try/catch - 에러 처리
