// 🎯 파인만 기법: 이 코드를 5살 아이에게 설명한다면?
// "버튼을 누르면 메시지가 나타나는 마법 상자예요!"

// 버튼 요소를 찾아서 변수에 저장
const greetBtn = document.getElementById('greetBtn');
const messageDiv = document.getElementById('message');

// 인사말 배열 - 클릭할 때마다 다른 메시지
const greetings = [
  '안녕하세요! 👋',
  '반가워요! 😊',
  '좋은 하루 되세요! ☀️',
  '화이팅! 💪',
  '멋진 개발자시네요! 🚀'
];

// 클릭 카운터
let clickCount = 0;

// 버튼 클릭 이벤트 리스너
greetBtn.addEventListener('click', () => {
  // 배열에서 순서대로 인사말 가져오기
  const greeting = greetings[clickCount % greetings.length];

  // 메시지 표시
  messageDiv.textContent = greeting;
  messageDiv.style.animation = 'fadeIn 0.5s';

  // 카운터 증가
  clickCount++;

  // 버튼 텍스트 변경
  if (clickCount === 1) {
    greetBtn.textContent = '또 인사하기';
  } else if (clickCount >= 5) {
    greetBtn.textContent = `${clickCount}번째 인사! 🎊`;
  }
});

// CSS 애니메이션 추가
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

// 🎓 학습 포인트:
// 1. getElementById로 HTML 요소 선택
// 2. addEventListener로 이벤트 처리
// 3. textContent로 텍스트 변경
// 4. 배열과 모듈러 연산(%)으로 순환하는 메시지
// 5. CSS 애니메이션으로 사용자 경험 개선
