/* =========================================================
   알티넷솔루션 지원용 포트폴리오 스크립트
   1. 모바일 메뉴 열고 닫기
   2. 첫 화면 순차 등장
   3. 숫자 띠 카운트 (requestAnimationFrame)
   4. 화면에 들어온 요소를 차례로 보여 주기 (IntersectionObserver)
   ========================================================= */

// JS가 켜져 있을 때만 숨겼다가 보여 준다 (꺼져 있으면 처음부터 다 보임)
document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. 모바일 메뉴
const menuToggle = document.querySelector('.menu-toggle');
const siteNav = document.getElementById('site-nav');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
  siteNav.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  if (isOpen) {
    closeMenu();
  } else {
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', '메뉴 닫기');
    siteNav.classList.add('is-open');
  }
});

// 메뉴 링크를 누르면 메뉴를 닫는다
siteNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

// ESC로 메뉴를 닫고, 메뉴 버튼으로 포커스를 돌려준다
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

// 2. 첫 화면 순차 등장
// 각 요소의 --step 값만큼 CSS에서 늦게 나타난다. 여기서는 시작 신호(is-ready)만 준다.
const hero = document.querySelector('.hero');
requestAnimationFrame(() => {
  requestAnimationFrame(() => hero.classList.add('is-ready')); // 첫 화면이 그려진 뒤에 시작
});

// 3. 숫자 띠 카운트
const counters = document.querySelectorAll('.count');
const lateText = document.querySelector('.count-late');
const COUNT_DURATION = 1600; // 숫자가 올라가는 시간(ms)
const COUNT_DELAY = 900;     // 숫자 띠가 나타난 뒤 시작하도록 기다리는 시간(ms)

function countUp(node) {
  const target = Number(node.dataset.target);
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / COUNT_DURATION);
    const eased = 1 - Math.pow(1 - progress, 3); // 끝으로 갈수록 느려지게
    node.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

if (reduceMotion) {
  lateText.classList.add('is-visible');
} else {
  counters.forEach((node) => { node.textContent = '0'; });
  setTimeout(() => {
    counters.forEach(countUp);
    setTimeout(() => lateText.classList.add('is-visible'), COUNT_DURATION);
  }, COUNT_DELAY);
}

// 4. 스크롤 등장
// STAR 줄과 흐름도 칸도 하나씩 나오게 reveal을 붙인다
document.querySelectorAll('.star-row, .flow li').forEach((el) => el.classList.add('reveal'));

const revealItems = document.querySelectorAll('.reveal');

// 같은 부모 안에서 몇 번째인지(--i)를 주면 CSS에서 90ms씩 늦게 나온다 (최대 6번째까지)
revealItems.forEach((el) => {
  const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
  el.style.setProperty('--i', Math.min(siblings.indexOf(el), 6));
});

if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // 한 번 보이면 감시를 끝낸다
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  // 지원하지 않는 브라우저나 움직임 줄이기 설정이면 바로 보여 준다
  revealItems.forEach((item) => item.classList.add('is-visible'));
}
