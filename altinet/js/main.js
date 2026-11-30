/* =========================================================
   알티넷솔루션 지원용 포트폴리오 스크립트
   1. 모바일 메뉴 열고 닫기
   2. 화면에 들어온 요소를 부드럽게 보여 주기 (IntersectionObserver)
   ========================================================= */

// JS가 켜져 있을 때만 숨겼다가 보여 준다 (꺼져 있으면 처음부터 다 보임)
document.documentElement.classList.add('js');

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

// 2. 스크롤 등장
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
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
  // 지원하지 않는 브라우저는 바로 보여 준다
  revealItems.forEach((item) => item.classList.add('is-visible'));
}
