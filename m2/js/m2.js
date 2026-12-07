// 모바일 메뉴 열고 닫기
(function () {
    var toggle = document.querySelector('.header__toggle');
    var gnb = document.getElementById('gnb');
    if (!toggle || !gnb) return;

    function setOpen(open) {
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.querySelector('.blind').textContent = open ? '메뉴 닫기' : '메뉴 열기';
        gnb.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // 메뉴를 누르면 닫기
    gnb.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') setOpen(false);
    });

    // Esc로 닫고 버튼으로 포커스 돌려주기
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });
})();
