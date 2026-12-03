/* interwise / 인터와이즈 지원용 포트폴리오
   - 모바일 메뉴
   - 스크롤 등장 (.reveal → .is-in)
   - 첫 화면 숫자 오도미터
   - 3D 심볼: 스크롤에 따라 섹션마다 자리를 옮기고, 좌우로 오가거나 원을 그리며 난다
   - Process: 화면은 멈춰 있고 단계만 바뀌는 고정 스크롤 (PC)
   - Work: 제목은 고정, 번호만 바뀜
   - AI Visual: 원이 퍼지며 어두운 화면으로 전환, 배너는 마우스를 따라 입체로 기울어짐
   - Skills: 떠다니는 물방울, 마우스를 가까이 대면 밀려남 (PC)
   움직임 줄이기 설정을 켠 사용자에게는 모션 없이 최종 상태만 보여준다. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 900px)');
  var root = document.documentElement;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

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

  /* ---------- 스크롤 등장 ---------- */
  var groups = [
    '.section-lead', '.work-item', '.visual-grid > figure', '.video-card',
    '.flow-line', '.decision', '.site-note', '.skill-row', '.career-row',
    '.contact-title', '.contact-text'
  ];
  var targets = [];
  groups.forEach(function (sel) {
    var list = document.querySelectorAll(sel);
    Array.prototype.forEach.call(list, function (el, i) {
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
  Array.prototype.forEach.call(document.querySelectorAll('.odo'), function (el) {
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
    Array.prototype.forEach.call(document.querySelectorAll('.odo-col'), function (col) {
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
  function rollNumbers() {
    Array.prototype.forEach.call(document.querySelectorAll('.odo-track'), function (t) {
      t.style.transform = 'translateY(-' + t.getAttribute('data-digit') + 'em)';
    });
  }
  if (reduced) rollNumbers(); else window.setTimeout(rollNumbers, 700);

  /* 아래부터는 모션 전용. 움직임 줄이기 설정이면 여기서 끝낸다 */
  if (reduced) return;
  root.classList.add('fx-on');

  var vw = window.innerWidth, vh = window.innerHeight;
  var mouse = { x: .5, y: .5, px: -9999, py: -9999 };
  window.addEventListener('resize', function () {
    vw = window.innerWidth; vh = window.innerHeight;
    setupPin();
  });
  window.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX / vw; mouse.y = e.clientY / vh;
    mouse.px = e.clientX; mouse.py = e.clientY;
  }, { passive: true });

  /* ---------- 02 Process: 고정 스크롤 ---------- */
  var process = document.getElementById('process');
  var pin = process && process.querySelector('.process-pin');
  var steps = process ? process.querySelectorAll('.process-list > li') : [];
  var countEl = process && process.querySelector('.process-count b');
  var barEl = process && process.querySelector('.process-bar i');
  var lastStep = -1;

  function setupPin() {
    if (!process) return;
    process.classList.toggle('is-pinned', wide.matches);
    lastStep = -1;
  }
  setupPin();

  function updatePin() {
    if (!process || !process.classList.contains('is-pinned')) return;
    var r = pin.getBoundingClientRect();
    var p = clamp(-r.top / (r.height - vh), 0, 1);
    var idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    barEl.style.transform = 'scaleX(' + p + ')';
    if (idx === lastStep) return;
    lastStep = idx;
    Array.prototype.forEach.call(steps, function (li, i) {
      li.classList.toggle('is-active', i === idx);
      li.classList.toggle('is-past', i < idx);
    });
    countEl.textContent = ('0' + (idx + 1)).slice(-2);
  }

  /* ---------- 03 Work: 고정 제목 옆 번호 ---------- */
  var workCounter = document.querySelector('.work-counter');
  var workItems = document.querySelectorAll('.work-item');
  if (workCounter && 'IntersectionObserver' in window) {
    var wio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var i = Array.prototype.indexOf.call(workItems, entry.target);
        workCounter.textContent = ('0' + (i + 1)).slice(-2) + ' / ' + ('0' + workItems.length).slice(-2);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Array.prototype.forEach.call(workItems, function (el) { wio.observe(el); });
  }

  /* ---------- 04 AI Visual: 원형 전환 ---------- */
  var visual = document.getElementById('visual');
  function updateReveal() {
    if (!visual) return;
    var r = visual.getBoundingClientRect();
    var p = clamp((vh - r.top) / (vh * .85), 0, 1);
    visual.style.setProperty('--reveal', (ease(p) * 150) + '%');
  }

  /* ---------- 04 AI Visual: 배너 입체 기울기 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.visual-grid figure'), function (fig) {
    var img = fig.querySelector('img');
    if (!img) return;
    var card = document.createElement('span');
    card.className = 'tilt-card';
    var glare = document.createElement('span');
    glare.className = 'tilt-glare';
    img.parentNode.insertBefore(card, img);
    card.appendChild(img);
    card.appendChild(glare);
    card.addEventListener('pointermove', function (e) {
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

  /* ---------- 3D 심볼 ---------- */
  // 섹션마다 심볼이 머무는 자리: x, y(화면 비율), 크기, 움직임(sway: 좌우 왕복, orbit: 원 그리기)
  var anchors = [
    { id: 'top', x: .74, y: .42, s: 1 },
    { id: 'process', x: .3, y: .86, s: .5, mode: 'sway' },
    { id: 'work', x: .9, y: .24, s: .34 },
    { id: 'visual', x: .5, y: .5, s: .62, mode: 'orbit', r: .3 },
    { id: 'video', x: .5, y: .55, s: .5, mode: 'orbit', r: .2 },
    { id: 'this-site', x: .86, y: .68, s: .42, mode: 'sway' },
    { id: 'skills', x: .88, y: .24, s: .36 },
    { id: 'career', x: .12, y: .78, s: .34 },
    { id: 'contact', x: .74, y: .46, s: .95 }
  ].map(function (a) { a.el = document.getElementById(a.id); return a; })
   .filter(function (a) { return a.el; });

  var symbol = document.querySelector('.symbol');
  var spin = document.querySelector('.symbol-spin');
  var cur = { x: anchors[0].x, y: anchors[0].y, s: anchors[0].s };

  function anchorPos(a, p) {
    var x = a.x, y = a.y;
    if (a.mode === 'sway') {
      x += Math.sin(p * Math.PI * 4) * .2;
      y += Math.cos(p * Math.PI * 2) * .04;
    } else if (a.mode === 'orbit') {
      var ang = p * Math.PI * 2 - Math.PI / 2;
      x += Math.cos(ang) * a.r;
      y += Math.sin(ang) * a.r * .8;
    }
    return { x: x, y: y, s: a.s };
  }

  function symbolTarget() {
    var mid = vh * .5;
    for (var i = 0; i < anchors.length; i++) {
      var r = anchors[i].el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        var p = clamp((mid - r.top) / r.height, 0, 1);
        var here = anchorPos(anchors[i], p);
        var next = anchors[i + 1] ? anchorPos(anchors[i + 1], 0) : here;
        // 섹션 끝 25% 구간에서 다음 자리로 넘어간다
        var t = ease(clamp((p - .75) / .25, 0, 1));
        return { x: lerp(here.x, next.x, t), y: lerp(here.y, next.y, t), s: lerp(here.s, next.s, t), p: p };
      }
    }
    return { x: cur.x, y: cur.y, s: cur.s, p: 0 };
  }

  if (symbol) root.classList.add('symbol-on');
  var mobileScale = wide.matches ? 1 : .7;
  wide.addEventListener('change', function (mq) { mobileScale = mq.matches ? 1 : .7; });

  /* ---------- 07 Skills: 물방울 ---------- */
  var skills = document.getElementById('skills');
  var field = skills && skills.querySelector('.bubble-field');
  var bubbles = [];
  var fieldOn = false, fieldVisible = false, fieldW = 0, fieldH = 0;

  function buildBubbles() {
    if (!field || bubbles.length) return;
    var base = { work: 58, project: 48, study: 42 };
    Array.prototype.forEach.call(skills.querySelectorAll('.skill-row'), function (row) {
      var lv = row.getAttribute('data-level');
      Array.prototype.forEach.call(row.querySelectorAll('.tag-list li'), function (li) {
        var el = document.createElement('span');
        el.className = 'bubble lv-' + lv;
        el.textContent = li.textContent;
        field.appendChild(el);
        // 글자 길이에 맞춰 크기를 정한다
        var w = el.scrollWidth;
        var r = Math.max(base[lv], Math.min(84, w / 2 + 18));
        el.style.width = el.style.height = r * 2 + 'px';
        bubbles.push({ el: el, r: r, x: 0, y: 0, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6, ph: Math.random() * 6.28 });
      });
    });
    placeBubbles();
  }
  function placeBubbles() {
    fieldW = field.clientWidth; fieldH = field.clientHeight;
    bubbles.forEach(function (b, i) {
      b.x = b.r + Math.random() * Math.max(1, fieldW - b.r * 2);
      b.y = b.r + Math.random() * Math.max(1, fieldH - b.r * 2);
    });
  }
  function setupBubbles() {
    if (!skills) return;
    fieldOn = wide.matches;
    skills.classList.toggle('bubbles-on', fieldOn);
    if (fieldOn) { buildBubbles(); fieldW = field.clientWidth; fieldH = field.clientHeight; }
  }
  setupBubbles();
  wide.addEventListener('change', setupBubbles);
  if (field && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fieldVisible = entries[0].isIntersecting;
    }).observe(field);
  }

  function stepBubbles(time) {
    if (!fieldOn || !fieldVisible || !bubbles.length) return;
    var fb = field.getBoundingClientRect();
    fieldW = fb.width; fieldH = fb.height;
    var mx = mouse.px - fb.left, my = mouse.py - fb.top;
    var i, j, a, b;
    for (i = 0; i < bubbles.length; i++) {
      a = bubbles[i];
      // 천천히 떠다니는 힘
      a.vx += Math.cos(time / 1600 + a.ph) * .012;
      a.vy += Math.sin(time / 1900 + a.ph) * .012;
      // 마우스에서 밀려나는 힘
      var dx = a.x - mx, dy = a.y - my, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var reach = a.r + 110;
      if (d < reach) {
        var f = (reach - d) / reach * 1.4;
        a.vx += dx / d * f; a.vy += dy / d * f;
      }
      // 서로 겹치면 살짝 밀어낸다
      for (j = i + 1; j < bubbles.length; j++) {
        b = bubbles[j];
        var ex = b.x - a.x, ey = b.y - a.y, ed = Math.sqrt(ex * ex + ey * ey) || 1, min = a.r + b.r + 6;
        if (ed < min) {
          var push = (min - ed) / min * .6;
          a.vx -= ex / ed * push; a.vy -= ey / ed * push;
          b.vx += ex / ed * push; b.vy += ey / ed * push;
        }
      }
    }
    for (i = 0; i < bubbles.length; i++) {
      a = bubbles[i];
      a.vx *= .94; a.vy *= .94;
      var sp = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
      if (sp > 6) { a.vx *= 6 / sp; a.vy *= 6 / sp; }
      a.x += a.vx; a.y += a.vy;
      // 벽에 닿으면 튕긴다
      if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx); }
      if (a.x > fieldW - a.r) { a.x = fieldW - a.r; a.vx = -Math.abs(a.vx); }
      if (a.y < a.r) { a.y = a.r; a.vy = Math.abs(a.vy); }
      if (a.y > fieldH - a.r) { a.y = fieldH - a.r; a.vy = -Math.abs(a.vy); }
      a.el.style.transform = 'translate3d(' + (a.x - a.r) + 'px,' + (a.y - a.r) + 'px,0)';
    }
  }

  /* ---------- 한 프레임마다 ---------- */
  function frame(time) {
    updatePin();
    updateReveal();

    if (symbol && anchors.length) {
      var t = symbolTarget();
      cur.x = lerp(cur.x, t.x, .08);
      cur.y = lerp(cur.y, t.y, .08);
      cur.s = lerp(cur.s, t.s, .08);
      // 마우스 쪽으로 살짝 끌려온다
      var ox = (mouse.x - .5) * 40, oy = (mouse.y - .5) * 40;
      symbol.style.transform = 'translate3d(' + (cur.x * vw + ox) + 'px,' + (cur.y * vh + oy) + 'px,0) scale(' + (cur.s * mobileScale) + ')';
      spin.style.transform = 'rotateX(' + ((mouse.y - .5) * -30 + window.scrollY * .02) + 'deg) rotateY(' + ((mouse.x - .5) * 40 + window.scrollY * .06) + 'deg)';
    }

    stepBubbles(time);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
