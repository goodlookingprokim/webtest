// 🎯 파인만 기법: AI API 호출
// "AI에게 편지를 보내면, AI가 답장을 보내줍니다!"

const apiKeyInput = document.getElementById('apiKey');
const summarizeBtn = document.getElementById('summarizeBtn');
const loading = document.getElementById('loading');
const summaryBox = document.getElementById('summaryBox');
const summaryText = document.getElementById('summaryText');
const errorDiv = document.getElementById('error');
const originalWords = document.getElementById('originalWords');
const summaryWords = document.getElementById('summaryWords');
const compressionRate = document.getElementById('compressionRate');

// 페이지 로드 시 저장된 API 키 불러오기
document.addEventListener('DOMContentLoaded', loadApiKey);

// API 키 입력 시 자동 저장
apiKeyInput.addEventListener('input', saveApiKey);

// 요약 버튼 클릭
summarizeBtn.addEventListener('click', summarizePage);

// API 키 불러오기
async function loadApiKey() {
  const result = await chrome.storage.local.get(['openaiApiKey']);
  if (result.openaiApiKey) {
    apiKeyInput.value = result.openaiApiKey;
    summarizeBtn.disabled = false;
  }
}

// API 키 저장
async function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();

  if (apiKey) {
    await chrome.storage.local.set({ openaiApiKey: apiKey });
    summarizeBtn.disabled = false;
  } else {
    summarizeBtn.disabled = true;
  }
}

// 웹페이지 요약
async function summarizePage() {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    showError('API 키를 입력해주세요!');
    return;
  }

  // UI 상태 변경
  hideError();
  hideSummary();
  showLoading();

  try {
    // 1. 현재 탭의 텍스트 추출
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const [result] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractPageText
    });

    const pageText = result.result;

    if (!pageText || pageText.length < 100) {
      throw new Error('페이지에 충분한 텍스트가 없습니다');
    }

    // 2. OpenAI API 호출
    const summary = await callOpenAI(apiKey, pageText);

    // 3. 결과 표시
    displaySummary(summary, pageText);

  } catch (error) {
    console.error('요약 오류:', error);
    showError(error.message || '요약 중 오류가 발생했습니다');
  } finally {
    hideLoading();
  }
}

// 페이지 텍스트 추출 (Content Script에서 실행)
function extractPageText() {
  // 메인 콘텐츠 영역 찾기
  const selectors = [
    'article',
    'main',
    '[role="main"]',
    '.content',
    '.post',
    '#content',
    'body'
  ];

  let content = null;

  for (const selector of selectors) {
    content = document.querySelector(selector);
    if (content && content.innerText.length > 500) {
      break;
    }
  }

  if (!content) {
    content = document.body;
  }

  // 텍스트 추출 및 정리
  let text = content.innerText;

  // 불필요한 부분 제거
  text = text
    .replace(/\s+/g, ' ')  // 여러 공백을 하나로
    .replace(/\n{3,}/g, '\n\n')  // 여러 줄바꿈을 두 개로
    .trim();

  // 처음 5000자만 (토큰 제한)
  return text.substring(0, 5000);
}

// OpenAI API 호출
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
          content: '당신은 긴 글을 핵심만 추출하여 3-5줄로 요약하는 전문가입니다. 중요한 정보만 간결하게 정리해주세요.'
        },
        {
          role: 'user',
          content: `다음 텍스트를 3-5줄로 요약해주세요:\n\n${text}`
        }
      ],
      temperature: 0.5,
      max_tokens: 500
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'API 호출 실패');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// 요약 결과 표시
function displaySummary(summary, originalText) {
  summaryText.textContent = summary;

  // 통계 계산
  const originalWordCount = originalText.split(/\s+/).length;
  const summaryWordCount = summary.split(/\s+/).length;
  const compression = Math.round((1 - summaryWordCount / originalWordCount) * 100);

  originalWords.textContent = originalWordCount.toLocaleString();
  summaryWords.textContent = summaryWordCount.toLocaleString();
  compressionRate.textContent = `${compression}%`;

  summaryBox.classList.add('active');
}

// UI 헬퍼 함수
function showLoading() {
  loading.classList.add('active');
}

function hideLoading() {
  loading.classList.remove('active');
}

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.classList.add('active');
}

function hideError() {
  errorDiv.classList.remove('active');
}

function hideSummary() {
  summaryBox.classList.remove('active');
}

// 🎓 학습 포인트:
// 1. chrome.scripting.executeScript - 동적 스크립트 실행
// 2. fetch API - OpenAI API 호출
// 3. async/await - 비동기 처리
// 4. 에러 처리 및 사용자 피드백
// 5. DOM 텍스트 추출 전략

// 💡 고급 기능:
// - 토큰 제한 관리
// - 에러 핸들링
// - 프로그레스 표시
// - 통계 계산
