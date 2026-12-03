/* interwise / 인터와이즈 지원용 포트폴리오
   - 모바일 메뉴, 스크롤 등장, 숫자 오도미터
   - 첫 화면 (PC): 화면은 멈춰 있고 오른쪽 숫자가 스크롤에 따라 차례로 나온다
   - 마우스 원 (PC): 첫 화면과 Work 카드 밖에서는 Scroll, Work 카드 위에서는 View
   - Process (PC): 화면은 멈춰 있고 단계만 바뀐다
   - Work (PC): 카드 덱. 스크롤하면 카드가 왼쪽으로 넘어가고, 마우스를 올리면 뒷면에 상세 내용, 누르면 사이트 열기
   - AI Visual (PC): 원이 퍼지며 전환, 스크롤하면 배너가 왼쪽으로 흐르고 가운데 배너가 커진다
   - Skills (PC): 실무, 프로젝트, 학습 3줄로 정렬된 공과 줄 제목을 잡아 끌었다 놓으면 튕겨 나간다
   - 3D 😈 심볼 (PC): 섹션마다 자리를 옮기고, 밀려나도 스프링처럼 제자리로 돌아온다
   움직임 줄이기 설정을 켠 사용자에게는 모션 없이 최종 상태만 보여준다. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 900px)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var root = document.documentElement;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function pad2(n) { return ('0' + n).slice(-2); }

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
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    wide.addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ---------- Work 카드 뒤집기 버튼 (터치, 키보드용) ---------- */
  function setFlip(card, on) {
    card.classList.toggle('is-flipped', on);
    var front = card.querySelector('.card-front .card-flip');
    if (front) front.setAttribute('aria-expanded', String(on));
  }
  each(document.querySelectorAll('.work .card'), function (card) {
    card.addEventListener('click', function (e) {
      var btn = e.target.closest('.card-flip');
      if (!btn) return;
      setFlip(card, !btn.classList.contains('card-flip--back'));
      var to = card.querySelector(btn.classList.contains('card-flip--back') ? '.card-front .card-flip' : '.card-back a');
      if (to) window.setTimeout(function () { to.focus({ preventScroll: true }); }, 50);
    });
    // 카드 어디를 눌러도 해당 사이트를 새 창으로 연다 (버튼과 링크는 원래대로 동작)
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      var link = card.querySelector('.work-link a');
      if (link) window.open(link.href, '_blank', 'noopener');
    });
    // 뒷면 링크로 Tab 이동하면 카드를 뒤집어 보여 준다
    card.addEventListener('focusin', function (e) {
      if (e.target.closest('.card-back')) setFlip(card, true);
      else if (e.target.closest('.card-front')) setFlip(card, false);
    });
  });

  /* ---------- 스크롤 등장 ---------- */
  var groups = [
    '.section-lead', '.work-card', '.visual-grid > figure', '.video-card',
    '.flow-line', '.decision', '.site-note', '.skill-row', '.career-row',
    '.contact-title', '.contact-text'
  ];
  var targets = [];
  groups.forEach(function (sel) {
    var list = document.querySelectorAll(sel);
    each(list, function (el, i) {
      el.classList.add('reveal');
      if (list.length > 1) el.style.setProperty('--delay', (i % 4) * 0.06 + 's');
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
  each(document.querySelectorAll('.odo'), function (el) {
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
      track.style.transitionDelay = (i * 0.07) + 's';
      col.appendChild(track);
      cols.appendChild(col);
    });
    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(cols);
  });
  // 칸 너비를 목표 숫자의 실제 너비에 맞춘다 ("1" 옆에 빈틈이 생기지 않게)
  function sizeCols() {
    each(document.querySelectorAll('.odo-col'), function (col) {
      var probe = document.createElement('span');
      probe.textContent = col.firstChild.getAttribute('data-digit');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;';
      col.parentNode.appendChild(probe);
      var size = parseFloat(window.getComputedStyle(col).fontSize) || 16;
      col.style.width = (probe.getBoundingClientRect().width / size) + 'em';
      probe.parentNode.removeChild(probe);
    });
  }
  sizeCols();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeCols);
  function roll(scope, on) {
    each(scope.querySelectorAll('.odo-track'), function (t) {
      t.style.transform = on ? 'translateY(-' + t.getAttribute('data-digit') + 'em)' : '';
    });
  }

  var hero = document.getElementById('top');
  var stats = hero ? hero.querySelectorAll('.hero-stats li') : [];

  /* 아래부터는 모션 전용. 움직임 줄이기 설정이면 숫자만 보여 주고 끝낸다 */
  if (reduced) { roll(document, true); return; }
  root.classList.add('fx-on');

  var vw = window.innerWidth, vh = window.innerHeight;
  var mouse = { x: .5, y: .5, px: vw / 2, py: vh / 2, target: null };
  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX / vw; mouse.y = e.clientY / vh;
    mouse.px = e.clientX; mouse.py = e.clientY; mouse.target = e.target;
  }, { passive: true });

  // 고정 화면 구간에서 지금 어디쯤인지 0~1로 돌려준다
  function progress(pin) {
    var r = pin.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
  }
  // 카드마다 잠깐 멈춰 보이도록 진행값을 계단처럼 바꾼다
  function dwell(p, n) {
    var f = p * (n - 1), i = Math.floor(f);
    if (i >= n - 1) return n - 1;
    return i + ease(clamp((f - i - .2) / .6, 0, 1));
  }

  /* ---------- 01 첫 화면 ---------- */
  var heroPin = hero && hero.querySelector('.hero-pin');
  var heroStage = hero && hero.querySelector('.hero-stage');
  var heroRolled = false;
  function updateHero() {
    if (!hero) return;
    if (!hero.classList.contains('is-pinned')) {
      if (!heroRolled) { heroRolled = true; window.setTimeout(function () { roll(hero, true); }, 700); }
      return;
    }
    var p = progress(heroPin);
    hero.classList.toggle('is-scrolled', p > .02);
    each(stats, function (li, i) {
      var on = p > .08 + i * .24;
      if (li.classList.contains('is-on') === on) return;
      li.classList.toggle('is-on', on);
      roll(li, on);
    });
  }

  // 마우스를 따라다니는 원: 첫 화면과 Work 카드 밖은 Scroll, Work 카드 위는 View
  var cursorEl = document.querySelector('.cursor');
  var cursorText = cursorEl && cursorEl.querySelector('.cursor__text');
  var cur = { x: -200, y: -200, mode: '' };
  function inside(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return mouse.px > r.left && mouse.px < r.right && mouse.py > r.top && mouse.py < r.bottom;
  }
  function updateCursor() {
    if (!cursorEl || !root.classList.contains('cursor-on')) return;
    var mode = '';
    var t = mouse.target;
    if (t && !t.closest('a, button, .site-header')) {
      if (hero.classList.contains('is-pinned') && inside(heroStage) && heroStage.getBoundingClientRect().bottom > vh * .5) mode = 'scroll';
      else if (work && work.classList.contains('is-deck') && inside(workStage)) mode = t.closest('.work-card.is-current .card') ? 'view' : 'scroll';
    }
    if (mode !== cur.mode) {
      cur.mode = mode;
      cursorEl.classList.toggle('is-on', !!mode);
      cursorEl.classList.toggle('is-view', mode === 'view');
      if (mode) cursorText.textContent = mode;
    }
    cur.x = lerp(cur.x, mouse.px, .22);
    cur.y = lerp(cur.y, mouse.py, .22);
    cursorEl.style.transform = 'translate3d(' + cur.x + 'px,' + cur.y + 'px,0)';
  }

  /* ---------- 02 Process: 고정 스크롤 ---------- */
  var process = document.getElementById('process');
  var processPin = process && process.querySelector('.process-pin');
  var steps = process ? process.querySelectorAll('.process-list > li') : [];
  var countEl = process && process.querySelector('.process-count b');
  var barEl = process && process.querySelector('.process-bar i');
  var lastStep = -1;
  function updateProcess() {
    if (!process || !process.classList.contains('is-pinned')) return;
    var p = progress(processPin);
    var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    barEl.style.transform = 'scaleX(' + p + ')';
    if (idx === lastStep) return;
    lastStep = idx;
    each(steps, function (li, i) {
      li.classList.toggle('is-active', i === idx);
      li.classList.toggle('is-past', i < idx);
    });
    countEl.textContent = pad2(idx + 1);
  }

  /* ---------- 03 Work: 카드 덱 ---------- */
  var work = document.getElementById('work');
  var workPin = work && work.querySelector('.work-pin');
  var workStage = work && work.querySelector('.work-stage');
  var cards = work ? work.querySelectorAll('.work-card') : [];
  var workCounter = work && work.querySelector('.work-counter');
  var lastCard = -1;
  function updateWork() {
    if (!work || !work.classList.contains('is-deck')) return;
    var n = cards.length;
    var f = dwell(progress(workPin), n);
    var current = Math.round(f);
    each(cards, function (li, i) {
      var d = i - f, t;
      if (d >= 0) {
        // 뒤에 기다리는 카드: 오른쪽 위로 조금씩 비켜 쌓인다
        t = 'translateX(' + (d * 3) + 'vw) translateY(' + (d * -2.4) + 'vh) translateZ(' + (d * -110) + 'px) rotateY(' + (d * -5) + 'deg)';
        li.style.setProperty('--o', clamp(3 - d, 0, 1));
      } else {
        // 지나간 카드: 왼쪽으로 넘어가며 돌아 나간다
        var e = -d;
        t = 'translateX(' + (e * -72) + 'vw) translateZ(' + (e * -220) + 'px) rotateY(' + (e * 38) + 'deg) rotateZ(' + (e * -5) + 'deg)';
        li.style.setProperty('--o', clamp(1 - e * .9, 0, 1));
      }
      li.style.transform = 'translate(-50%, -50%) ' + t;
      li.style.zIndex = 100 - Math.round(Math.abs(d) * 10);
    });
    if (current === lastCard) return;
    lastCard = current;
    each(cards, function (li, i) {
      li.classList.toggle('is-current', i === current);
      if (i !== current) setFlip(li.querySelector('.card'), false);
    });
    if (workCounter) workCounter.textContent = pad2(current + 1) + ' / ' + pad2(n);
  }

  /* ---------- 04 AI Visual ---------- */
  var visual = document.getElementById('visual');
  var visualPin = visual && visual.querySelector('.visual-pin');
  var figures = visual ? visual.querySelectorAll('.visual-grid figure') : [];
  var visualCounter = visual && visual.querySelector('.visual-counter');
  var lastFig = -1;

  // 배너를 감싸는 틀: 크기 조절용(cf-media) 안에 기울기용(tilt-card)
  each(figures, function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;
    var media = document.createElement('span');
    media.className = 'cf-media';
    var card = document.createElement('span');
    card.className = 'tilt-card';
    var glare = document.createElement('span');
    glare.className = 'tilt-glare';
    img.parentNode.insertBefore(media, img);
    media.appendChild(card);
    card.appendChild(img);
    card.appendChild(glare);
    card.addEventListener('pointermove', function (e) {
      if (visual.classList.contains('is-flow') && !fig.classList.contains('is-center')) return;
      var b = card.getBoundingClientRect();
      var x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      card.classList.add('is-tilting');
      card.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 22) + 'deg) rotateY(' + ((x - .5) * 22) + 'deg) translateZ(40px) scale(1.04)';
      card.style.setProperty('--gx', x * 100 + '%');
      card.style.setProperty('--gy', y * 100 + '%');
    });
    card.addEventListener('pointerleave', function () {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });

  function updateVisual() {
    if (!visual) return;
    var r = visual.getBoundingClientRect();
    visual.style.setProperty('--reveal', (ease(clamp((vh - r.top) / (vh * .85), 0, 1)) * 150) + '%');
    if (!visual.classList.contains('is-flow')) return;

    var n = figures.length;
    var f = dwell(progress(visualPin), n);
    var w = figures[0].offsetWidth, gap = w * .12, big = .42;
    each(figures, function (fig, i) {
      var d = i - f, ad = Math.abs(d), near = Math.min(ad, 1);
      var s = 1 + big * (1 - near);
      var x = d * (w + gap) + Math.sign(d) * near * (w * big / 2);
      fig.style.transform = 'translate(-50%, -100%) translateX(' + x + 'px) rotateY(' + (clamp(d, -2, 2) * -14) + 'deg)';
      fig.style.opacity = clamp(1 - near * .5 - Math.max(0, ad - 2.5) * .6, 0, 1);
      fig.style.zIndex = 50 - Math.round(ad * 10);
      fig.firstElementChild.style.transform = 'scale(' + s + ')';
    });
    var center = Math.round(f);
    if (center === lastFig) return;
    lastFig = center;
    each(figures, function (fig, i) { fig.classList.toggle('is-center', i === center); });
    if (visualCounter) visualCounter.textContent = pad2(center + 1) + ' / ' + pad2(n);
  }

  /* ---------- 07 Skills: 정렬된 공, 잡아서 던지기 ---------- */
  var skills = document.getElementById('skills');
  var field = skills && skills.querySelector('.bubble-field');
  var resetBtn = skills && skills.querySelector('.bubble-reset');
  var bubbles = [];
  var fieldOn = false, fieldVisible = false, fieldW = 0, fieldH = 0;
  var bubbleMode = 'aligned'; // aligned: 정렬, free: 던진 뒤, returning: 다시 정렬 중
  var drag = null;

  // 공과 줄 제목을 만든다. 크기는 글자 길이로 정하고(긴 글자는 두 줄로 접힌다고 보고), 화면 폭에 맞춰 k배로 줄인다
  function buildBubbles() {
    if (!field || bubbles.length) return;
    var base = { work: 46, project: 44, study: 40 };
    each(skills.querySelectorAll('.skill-row'), function (row) {
      var lv = row.getAttribute('data-level');
      var title = document.createElement('span');
      title.className = 'bubble bubble-title t-' + lv;
      title.textContent = row.querySelector('h3').textContent;
      field.appendChild(title);
      addBody(title, lv, Math.max(title.scrollWidth, title.scrollHeight) / 2 + 6, true);
      each(row.querySelectorAll('.tag-list li'), function (li) {
        var el = document.createElement('span');
        el.className = 'bubble lv-' + lv;
        el.textContent = li.textContent;
        el.style.whiteSpace = 'nowrap';
        field.appendChild(el);
        var w = el.scrollWidth - 20, lines = w > 120 ? 2 : 1;
        el.style.whiteSpace = '';
        addBody(el, lv, Math.max(base[lv], Math.min(64, w / lines / 2 + 18)), false);
      });
    });
    layoutHome(true);
  }
  function addBody(el, lv, r0, isTitle) {
    var b = { el: el, r0: r0, r: r0, m: r0 * r0, lv: lv, title: isTitle, x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0 };
    bubbles.push(b);
    el.addEventListener('pointerdown', function (e) { startDrag(b, e); });
  }

  // 정렬 자리: 실무, 프로젝트, 학습을 한 줄씩 3줄로 두고, 줄마다 제목을 맨 앞에 둔다 (줄 시작은 왼쪽 맞춤)
  function layoutHome(place) {
    fieldW = field.clientWidth; fieldH = field.clientHeight;
    var gap = 12, rows = [];
    bubbles.forEach(function (b) {
      if (b.title || !rows.length) rows.push([]);
      rows[rows.length - 1].push(b);
    });
    var need = function (row) { return row.reduce(function (a, b) { return a + b.r0 * 2; }, 0) + gap * (row.length - 1) + 16; };
    var rowH = function (row) { return Math.max.apply(null, row.map(function (b) { return b.r0 * 2; })); };
    var wide0 = Math.max.apply(null, rows.map(need));
    var tall0 = rows.reduce(function (a, row) { return a + rowH(row); }, 0) + gap * 2 * (rows.length - 1);
    var k = Math.min(1, (fieldW - 48) / wide0, (fieldH - 32) / tall0);
    field.style.setProperty('--k', k);
    bubbles.forEach(function (b) {
      b.r = b.r0 * k; b.m = b.r * b.r;
      b.el.style.width = b.el.style.height = b.r * 2 + 'px';
    });
    var y = (fieldH - tall0 * k) / 2;
    rows.forEach(function (row) {
      var h = rowH(row) * k, x = (fieldW - wide0 * k) / 2; // 제목이 세로로 나란히 서도록 왼쪽을 맞춘다
      row.forEach(function (b, i) {
        if (i === 1) x += 16 * k; // 제목과 첫 공 사이를 조금 더 띄운다
        b.hx = x + b.r; b.hy = y + h / 2;
        x += b.r * 2 + gap * k;
      });
      y += h + gap * 2 * k;
    });
    if (place) bubbles.forEach(function (b) { b.x = b.hx; b.y = b.hy; b.vx = b.vy = 0; drawBubble(b); });
  }
  function drawBubble(b) {
    b.el.style.transform = 'translate3d(' + (b.x - b.r) + 'px,' + (b.y - b.r) + 'px,0)';
  }

  function startDrag(b, e) {
    if (!fieldOn) return;
    e.preventDefault();
    var fb = field.getBoundingClientRect();
    drag = { b: b, id: e.pointerId, dx: e.clientX - fb.left - b.x, dy: e.clientY - fb.top - b.y, lx: b.x, ly: b.y };
    b.el.classList.add('is-drag');
    try { b.el.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    bubbleMode = 'free';
  }
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var fb = field.getBoundingClientRect(), b = drag.b;
    b.x = clamp(e.clientX - fb.left - drag.dx, b.r, fieldW - b.r);
    b.y = clamp(e.clientY - fb.top - drag.dy, b.r, fieldH - b.r);
  });
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    drag.b.el.classList.remove('is-drag');
    drag = null;
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  if (resetBtn) resetBtn.addEventListener('click', function () { bubbleMode = 'returning'; });

  function setupBubbles() {
    if (!skills) return;
    fieldOn = wide.matches;
    skills.classList.toggle('bubbles-on', fieldOn);
    if (fieldOn) {
      buildBubbles();
      layoutHome(bubbleMode === 'aligned');
    }
  }
  if (field && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fieldVisible = entries[0].isIntersecting;
    }).observe(field);
  }

  function stepBubbles() {
    if (!fieldOn || !fieldVisible || !bubbles.length || bubbleMode === 'aligned') return;
    var i, j, a, b;
    if (bubbleMode === 'returning') {
      var done = true;
      bubbles.forEach(function (b) {
        b.x = lerp(b.x, b.hx, .12); b.y = lerp(b.y, b.hy, .12); b.vx = b.vy = 0;
        if (Math.abs(b.x - b.hx) + Math.abs(b.y - b.hy) > .5) done = false;
        drawBubble(b);
      });
      if (done) bubbleMode = 'aligned';
      return;
    }
    // 잡고 있는 공은 손을 따라가고, 그 속도를 던질 때 그대로 쓴다
    if (drag) {
      a = drag.b;
      a.vx = lerp(a.vx, a.x - drag.lx, .6); a.vy = lerp(a.vy, a.y - drag.ly, .6);
      drag.lx = a.x; drag.ly = a.y;
    }
    for (i = 0; i < bubbles.length; i++) {
      a = bubbles[i];
      if (drag && drag.b === a) continue;
      a.vx *= .985; a.vy *= .985;
      var sp = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
      if (sp > 45) { a.vx *= 45 / sp; a.vy *= 45 / sp; }
      if (sp < .03) { a.vx = a.vy = 0; }
      a.x += a.vx; a.y += a.vy;
      // 벽에 닿으면 튕긴다
      if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * .8; }
      if (a.x > fieldW - a.r) { a.x = fieldW - a.r; a.vx = -Math.abs(a.vx) * .8; }
      if (a.y < a.r) { a.y = a.r; a.vy = Math.abs(a.vy) * .8; }
      if (a.y > fieldH - a.r) { a.y = fieldH - a.r; a.vy = -Math.abs(a.vy) * .8; }
    }
    // 공끼리 부딪히면 겹친 만큼 밀어내고 속도를 주고받는다 (잡은 공은 무게가 무한대)
    for (var pass = 0; pass < 2; pass++) {
      for (i = 0; i < bubbles.length; i++) {
        for (j = i + 1; j < bubbles.length; j++) {
          a = bubbles[i]; b = bubbles[j];
          var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || .01, min = a.r + b.r;
          if (d >= min) continue;
          var nx = dx / d, ny = dy / d;
          var ia = drag && drag.b === a ? 0 : 1 / a.m, ib = drag && drag.b === b ? 0 : 1 / b.m;
          if (!ia && !ib) continue;
          var over = (min - d) / (ia + ib);
          a.x -= nx * over * ia; a.y -= ny * over * ia;
          b.x += nx * over * ib; b.y += ny * over * ib;
          var rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            var jimp = -1.85 * rel / (ia + ib);
            a.vx -= jimp * ia * nx; a.vy -= jimp * ia * ny;
            b.vx += jimp * ib * nx; b.vy += jimp * ib * ny;
          }
        }
      }
    }
    for (i = 0; i < bubbles.length; i++) {
      a = bubbles[i];
      a.x = clamp(a.x, a.r, fieldW - a.r); a.y = clamp(a.y, a.r, fieldH - a.r);
      drawBubble(a);
    }
  }

  /* ---------- 3D 😈 심볼 ---------- */
  var symbol = document.querySelector('.symbol');
  var devil = symbol && symbol.querySelector('.devil');
  if (devil) {
    // 같은 모양을 뒤로 여러 장 겹쳐 두께를 만든다 (뒤로 갈수록 어둡고 조금 작게)
    var face = devil.querySelector('.devil-face');
    var N = 14;
    for (var k = 0; k < N; k++) {
      var t = k / (N - 1);
      var svgNS = 'http://www.w3.org/2000/svg';
      var layer = document.createElementNS(svgNS, 'svg');
      layer.setAttribute('viewBox', '0 0 120 120');
      layer.setAttribute('class', 'devil-layer');
      var use = document.createElementNS(svgNS, 'use');
      use.setAttribute('href', '#devil-shape');
      layer.appendChild(use);
      layer.style.color = 'rgb(' + Math.round(lerp(30, 84, t)) + ',' + Math.round(lerp(8, 34, t)) + ',' + Math.round(lerp(64, 160, t)) + ')';
      layer.style.transform = 'translateZ(' + (-15 + t * 28) + 'px) scale(' + (.9 + t * .1) + ')';
      devil.insertBefore(layer, face);
    }
  }

  // 섹션마다 심볼이 머무는 자리 (화면 비율). How I work에서는 왼쪽 아래에 머문다
  var anchors = [
    { id: 'top', x: .63, y: .3, s: .9 },
    { id: 'process', x: .09, y: .84, s: .48 },
    { id: 'work', x: .055, y: .88, s: .36 },
    { id: 'visual', x: .92, y: .86, s: .42 },
    { id: 'video', x: .88, y: .2, s: .4 },
    { id: 'this-site', x: .88, y: .2, s: .4 },
    { id: 'skills', x: .88, y: .19, s: .36 },
    { id: 'career', x: .86, y: .76, s: .5 },
    { id: 'contact', x: .76, y: .46, s: 1.1 }
  ].map(function (a) { a.el = document.getElementById(a.id); return a; })
   .filter(function (a) { return a.el; });

  var dv = { x: anchors[0].x * vw, y: anchors[0].y * vh, vx: 0, vy: 0, s: anchors[0].s, spin: 0, spinTo: 0, section: 0 };
  var lastScroll = window.scrollY;
  if (symbol) root.classList.add('symbol-on');

  function currentAnchor() {
    var mid = vh * .5;
    for (var i = 0; i < anchors.length; i++) {
      var r = anchors[i].el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) return i;
    }
    return dv.section;
  }

  function updateDevil(time) {
    if (!symbol || !wide.matches) return;
    var idx = currentAnchor();
    if (idx !== dv.section) { dv.spinTo += idx > dv.section ? 360 : -360; dv.section = idx; }
    var a = anchors[idx];
    // 스프링: 목표 자리로 끌려가다 살짝 지나쳤다가 제자리에 멈춘다
    var tx = a.x * vw + (mouse.x - .5) * 30;
    var ty = a.y * vh + (mouse.y - .5) * 30 + Math.sin(time / 900) * 6;
    var sy = window.scrollY, ds = clamp(sy - lastScroll, -80, 80);
    lastScroll = sy;
    dv.vx += (tx - dv.x) * .05;
    dv.vy += (ty - dv.y) * .05 - ds * .04;
    dv.vx *= .8; dv.vy *= .8;
    dv.x += dv.vx; dv.y += dv.vy;
    dv.s = lerp(dv.s, a.s, .08);
    dv.spin = lerp(dv.spin, dv.spinTo, .06);
    symbol.style.transform = 'translate3d(' + dv.x + 'px,' + dv.y + 'px,0) scale(' + dv.s + ')';
    // 마우스 쪽을 바라보고, 움직이는 방향으로 몸을 기울인다
    var ry = clamp((mouse.px - dv.x) / vw * 90, -38, 38) + Math.sin(time / 1300) * 8 + dv.spin;
    var rx = clamp((dv.y - mouse.py) / vh * 60, -26, 26) + Math.cos(time / 1700) * 4;
    var rz = clamp(dv.vx * .5, -22, 22);
    devil.style.transform = 'rotateZ(' + rz + 'deg) rotateY(' + ry + 'deg) rotateX(' + rx + 'deg)';
  }

  /* ---------- 화면 크기에 따라 고정 화면 켜고 끄기 ---------- */
  function setPinHeight(pin, h) { if (pin) pin.style.height = h; }
  function clearInline(list) {
    each(list, function (el) {
      el.style.transform = ''; el.style.opacity = ''; el.style.zIndex = ''; el.style.removeProperty('--o');
      if (el.firstElementChild && el.firstElementChild.classList.contains('cf-media')) el.firstElementChild.style.transform = '';
    });
  }
  function setupModes() {
    var on = wide.matches;
    if (hero) {
      hero.classList.toggle('is-pinned', on);
      if (on) { each(stats, function (li) { li.classList.remove('is-on'); roll(li, false); }); heroRolled = false; }
      else { heroRolled = false; }
    }
    if (process) { process.classList.toggle('is-pinned', on); lastStep = -1; }
    if (work) {
      work.classList.toggle('is-deck', on);
      setPinHeight(workPin, on ? (100 + (cards.length - 1) * 90) + 'vh' : '');
      if (!on) { clearInline(cards); each(cards, function (li) { li.classList.remove('is-current'); }); }
      lastCard = -1;
    }
    if (visual) {
      visual.classList.toggle('is-flow', on);
      setPinHeight(visualPin, on ? (100 + (figures.length - 1) * 50) + 'vh' : '');
      if (!on) { clearInline(figures); if (visualCounter) visualCounter.textContent = '(' + pad2(figures.length) + ')'; }
      lastFig = -1;
    }
    root.classList.toggle('cursor-on', on && finePointer.matches);
    if (cursorEl) { cur.mode = ''; cursorEl.classList.remove('is-on', 'is-view'); }
    setupBubbles();
  }
  setupModes();
  wide.addEventListener('change', setupModes);
  window.addEventListener('resize', function () {
    vw = window.innerWidth; vh = window.innerHeight;
    if (fieldOn && bubbles.length) layoutHome(bubbleMode === 'aligned');
  });

  /* ---------- 한 프레임마다 ---------- */
  function frame(time) {
    updateHero();
    updateCursor();
    updateProcess();
    updateWork();
    updateVisual();
    updateDevil(time);
    stepBubbles();
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
