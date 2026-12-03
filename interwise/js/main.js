/* interwise / 인터와이즈 지원용 포트폴리오
   - 모바일 메뉴
   - 스크롤 등장 (.reveal → .is-in)
   - 첫 화면 숫자 오도미터
   움직임 줄이기 설정을 켠 사용자에게는 모션 없이 최종 상태만 보여준다. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 모바일 메뉴 ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // 메뉴 링크를 누르면 닫기
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });

    // ESC로 닫고 메뉴 버튼으로 포커스 복귀
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    // PC 폭으로 넓어지면 열린 상태를 정리
    window.matchMedia('(min-width: 900px)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ---------- 스크롤 등장 ---------- */
  // 같은 줄에 나란히 있는 요소는 조금씩 늦게 나오게 순서를 준다
  var groups = [
    '.section-lead',
    '.process-list > li',
    '.work-item',
    '.visual-grid > figure',
    '.video-card',
    '.flow-line',
    '.decision',
    '.site-note',
    '.skill-row',
    '.career-row',
    '.contact-title',
    '.contact-text'
  ];
  var targets = [];
  groups.forEach(function (sel) {
    var list = document.querySelectorAll(sel);
    Array.prototype.forEach.call(list, function (el, i) {
      el.classList.add('reveal');
      if (list.length > 1) el.style.setProperty('--delay', (i % 5) * 0.08 + 's');
      targets.push(el);
    });
  });

  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 숫자 오도미터 ---------- */
  // "148" → 자릿수마다 0~9가 세로로 쌓인 칸을 만들고, 목표 숫자 위치로 밀어 올린다
  var odos = document.querySelectorAll('.odo');
  Array.prototype.forEach.call(odos, function (el) {
    var value = el.getAttribute('data-value') || el.textContent.trim();

    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = value;

    var cols = document.createElement('span');
    cols.className = 'odo-cols';
    cols.setAttribute('aria-hidden', 'true');

    value.split('').forEach(function (ch, i) {
      var col = document.createElement('span');
      col.className = 'odo-col';
      var track = document.createElement('span');
      track.className = 'odo-track';
      for (var n = 0; n <= 9; n++) {
        var d = document.createElement('span');
        d.textContent = n;
        track.appendChild(d);
      }
      track.setAttribute('data-digit', ch);
      track.style.transitionDelay = (i * 0.09) + 's';
      col.appendChild(track);
      cols.appendChild(col);
    });

    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(cols);
  });

  // 칸 너비를 목표 숫자의 실제 너비에 맞춘다 ("1"처럼 좁은 숫자 옆에 빈틈이 생기지 않게)
  function sizeCols() {
    var cols = document.querySelectorAll('.odo-col');
    Array.prototype.forEach.call(cols, function (col) {
      var track = col.firstChild;
      var probe = document.createElement('span');
      probe.textContent = track.getAttribute('data-digit');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
      col.parentNode.appendChild(probe);
      var size = parseFloat(window.getComputedStyle(col).fontSize) || 16;
      col.style.width = (probe.getBoundingClientRect().width / size) + 'em';
      probe.parentNode.removeChild(probe);
    });
  }
  sizeCols();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeCols);

  function rollNumbers() {
    var tracks = document.querySelectorAll('.odo-track');
    Array.prototype.forEach.call(tracks, function (t) {
      t.style.transform = 'translateY(-' + t.getAttribute('data-digit') + 'em)';
    });
  }

  if (reduced) {
    rollNumbers();
  } else {
    // 히어로 문구가 다 올라온 뒤에 숫자를 돌린다
    window.setTimeout(rollNumbers, 1000);
  }
})();
