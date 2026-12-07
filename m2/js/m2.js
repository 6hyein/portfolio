(function () {
    'use strict';

    var works = window.WORKS || [];
    var grid = document.getElementById('worksGrid');
    var summary = document.getElementById('worksSummary');
    var filterBtns = document.querySelectorAll('.filter button');
    var page = document.getElementById('list');
    var sweep = document.querySelector('.sweep');
    var detail = document.getElementById('detail');
    var controls = document.getElementById('detailControls');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = -1;
    var lastTrigger = null;
    var visible = works.slice();

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* ---------- 카드 목록 ---------- */
    function renderCards() {
        grid.innerHTML = works.map(function (w) {
            return '<li data-filter="' + w.filter + '">' +
                '<button type="button" class="work" data-id="' + w.id + '" aria-label="' + esc(w.company + ' ' + w.title + ' 자세히 보기') + '">' +
                    '<span class="work__thumb"><img src="' + w.thumb + '" alt="" loading="lazy"></span>' +
                    (w.featured ? '<span class="work__badge">MAIN</span>' : '') +
                    '<span class="work__hover" aria-hidden="true"><b>RESULT</b><span>' + esc(w.cardResult) + '</span></span>' +
                    '<span class="work__open" aria-hidden="true">OPEN</span>' +
                    '<span class="work__bottom">' +
                        '<small>' + esc(w.company) + '<em>' + esc(w.year) + '</em></small>' +
                        '<strong>' + esc(w.title) + '</strong>' +
                        '<span class="work__role">' + esc(w.cardRole) + '</span>' +
                    '</span>' +
                '</button></li>';
        }).join('');
        updateSummary();
    }

    function updateSummary() {
        summary.textContent = '총 ' + visible.length + '개 프로젝트';
    }

    function setFilter(key) {
        filterBtns.forEach(function (b) {
            var on = b.getAttribute('data-filter') === key;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        visible = works.filter(function (w) { return key === 'all' || w.filter === key; });
        grid.querySelectorAll('li').forEach(function (li) {
            var show = key === 'all' || li.getAttribute('data-filter') === key;
            li.hidden = !show;
            var card = li.querySelector('.work');
            if (show) {
                card.classList.remove('is-in');
                void card.offsetWidth;
                card.classList.add('is-in');
            }
        });
        updateSummary();
    }

    /* ---------- 상세 채우기 ---------- */
    function list(items) {
        return '<ul class="dash">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    }

    function fill(w) {
        detail.style.setProperty('--theme', w.theme || '#243f85');
        sweep.style.setProperty('--theme', w.theme || '#b8322f');
        detail.classList.toggle('is-mobile', w.type === 'mobile');

        var site = document.getElementById('detailSite');
        if (w.url) {
            site.hidden = false;
            site.href = w.url;
        } else {
            site.hidden = true;
            site.removeAttribute('href');
        }

        var laptop = document.getElementById('detailLaptop');
        var phone = document.getElementById('detailPhone');
        laptop.src = w.screen; laptop.alt = w.type === 'web' ? w.title + ' 화면' : '';
        phone.src = w.screen; phone.alt = w.type === 'mobile' ? w.title + ' 모바일 화면' : '';

        document.getElementById('detailCompany').textContent = w.company + '  ' + w.year;
        document.getElementById('detailTitle').textContent = w.title;

        var meta = [['기간', w.period], ['내 역할', w.role, 'is-role'], ['함께한 사람', w.team]];
        if (w.url) meta.push(['사이트', w.urlLabel || w.url.replace(/^https?:\/\//, '').replace(/\/$/, '')]);
        document.getElementById('detailMeta').innerHTML = meta.filter(function (m) { return m[1]; }).map(function (m) {
            return '<div class="' + (m[2] || '') + '"><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>';
        }).join('');

        document.getElementById('detailTags').innerHTML = (w.tags || []).map(function (t) {
            return '<span>' + esc(t) + '</span>';
        }).join('');

        var html = '';
        if (w.situation) html += '<section class="detail__block"><h3><small>SITUATION</small>상황</h3><p>' + esc(w.situation) + '</p></section>';
        if (w.actions && w.actions.length) html += '<section class="detail__block"><h3><small>ACTION</small>내가 한 일</h3>' + list(w.actions) + '</section>';
        if (w.results && w.results.length) html += '<section class="detail__block"><h3><small>RESULT</small>결과</h3>' + list(w.results) + '</section>';
        if (w.flow) {
            html += '<div class="flow"><p class="flow__title">' + esc(w.flow.title) + '</p>' +
                w.flow.rows.map(function (row) {
                    return '<ol class="flow__row">' + row.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
                }).join('') + '</div>';
        }
        if (w.code) html += '<pre class="code"><code>' + esc(w.code) + '</code></pre>';
        document.getElementById('detailBody').innerHTML = html;

        var caps = document.getElementById('detailCaptures');
        if (w.captures && w.captures.length) {
            caps.hidden = false;
            caps.innerHTML = '<h3>' + esc(w.compareTitle || '화면') + '</h3><div class="capture-grid">' +
                w.captures.map(function (c) {
                    var cls = c.half ? ' half' : c.wide ? ' wide' : c.narrow ? ' narrow' : c.third ? ' third' : '';
                    return '<figure class="capture' + cls + '"><img src="' + c.src + '" alt="' + esc(c.alt) + '" loading="lazy">' +
                        '<figcaption>' + esc(c.label) + '</figcaption></figure>';
                }).join('') + '</div>';
        } else {
            caps.hidden = true;
            caps.innerHTML = '';
        }

        var next = visible[(visible.indexOf(w) + 1) % visible.length];
        document.getElementById('detailNextBig').innerHTML = '다음 프로젝트: ' + esc(next.title) + ' <span aria-hidden="true">→</span>';
        detail.scrollTop = 0;
    }

    /* ---------- 열기, 닫기, 이동 ---------- */
    function runSweep() {
        if (reduce) return;
        sweep.classList.remove('run');
        void sweep.offsetWidth;
        sweep.classList.add('run');
    }

    function open(id, trigger) {
        var w = works.filter(function (x) { return x.id === id; })[0];
        if (!w) return;
        if (visible.indexOf(w) < 0) visible = works.slice();
        lastTrigger = trigger || null;
        current = visible.indexOf(w);
        fill(w);
        runSweep();
        detail.hidden = false;
        controls.hidden = false;
        document.body.classList.add('is-locked');
        page.classList.add('is-away');
        page.setAttribute('aria-hidden', 'true');
        page.inert = true;
        void detail.offsetWidth;
        detail.classList.add('is-open');
        controls.classList.add('is-open');
        document.getElementById('detailTitle').focus({ preventScroll: true });
        history.replaceState(null, '', '#' + id);
    }

    function close() {
        if (detail.hidden) return;
        runSweep();
        detail.classList.remove('is-open');
        controls.classList.remove('is-open');
        page.classList.remove('is-away');
        page.removeAttribute('aria-hidden');
        page.inert = false;
        document.body.classList.remove('is-locked');
        setTimeout(function () {
            detail.hidden = true;
            controls.hidden = true;
        }, reduce ? 0 : 650);
        history.replaceState(null, '', location.pathname + location.search + '#works');
        var target = lastTrigger || grid.querySelector('[data-id="' + visible[current].id + '"]');
        if (target) target.focus({ preventScroll: false });
    }

    function move(step) {
        if (!visible.length) return;
        current = (current + step + visible.length) % visible.length;
        var w = visible[current];
        detail.classList.add('is-switch');
        runSweep();
        setTimeout(function () {
            fill(w);
            lastTrigger = grid.querySelector('[data-id="' + w.id + '"]');
            history.replaceState(null, '', '#' + w.id);
            detail.classList.remove('is-switch');
            document.getElementById('detailTitle').focus({ preventScroll: true });
        }, reduce ? 0 : 320);
    }

    /* ---------- 이벤트 ---------- */
    renderCards();

    grid.addEventListener('click', function (e) {
        var card = e.target.closest('.work');
        if (card) open(card.getAttribute('data-id'), card);
    });
    filterBtns.forEach(function (b) {
        b.addEventListener('click', function () { setFilter(b.getAttribute('data-filter')); });
    });
    document.getElementById('detailClose').addEventListener('click', close);
    document.getElementById('detailNextBig').addEventListener('click', function () { move(1); });
    controls.querySelectorAll('[data-move]').forEach(function (b) {
        b.addEventListener('click', function () { move(Number(b.getAttribute('data-move'))); });
    });

    document.addEventListener('keydown', function (e) {
        if (detail.hidden) return;
        if (e.key === 'Escape') { close(); return; }
        // 상세 화면 안에서만 Tab 이동
        if (e.key === 'Tab') {
            var nodes = Array.prototype.slice.call(
                document.querySelectorAll('#detail a[href]:not([hidden]), #detail button, #detailControls button, #detailTitle')
            ).filter(function (n) { return n.offsetParent !== null || n.id === 'detailTitle'; });
            var first = nodes[0], last = nodes[nodes.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    /* ---------- 스크롤 등장 ---------- */
    var targets = document.querySelectorAll('.reveal, .work');
    if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('is-in');
                    io.unobserve(en.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        targets.forEach(function (t, i) {
            if (t.classList.contains('work')) t.style.transitionDelay = (i % 3) * 0.08 + 's';
            io.observe(t);
        });
    } else {
        targets.forEach(function (t) { t.classList.add('is-in'); });
    }

    /* ---------- 상단 메뉴 현재 위치 ---------- */
    var navLinks = document.querySelectorAll('.nav__menu a[href^="#"]');
    if ('IntersectionObserver' in window) {
        var navIo = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                navLinks.forEach(function (a) {
                    a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        navLinks.forEach(function (a) {
            var sec = document.querySelector(a.getAttribute('href'));
            if (sec) navIo.observe(sec);
        });
    }

    /* ---------- 주소로 바로 열기 (#webtest 등) ---------- */
    var hash = location.hash.replace('#', '');
    if (hash && works.some(function (w) { return w.id === hash; })) {
        open(hash, grid.querySelector('[data-id="' + hash + '"]'));
    }
})();
