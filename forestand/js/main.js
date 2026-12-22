(function () {
    'use strict';

    var works = window.WORKS || [];
    var archive = window.ARCHIVE || [];
    var featuredBox = document.getElementById('featured');
    var archiveGrid = document.getElementById('archiveGrid');
    var archivePager = document.getElementById('archivePager');
    var summary = document.getElementById('archiveSummary');
    var filterBtns = document.querySelectorAll('.filter button');
    var page = document.getElementById('list');
    var tiles = document.querySelector('.tiles');
    var detail = document.getElementById('detail');
    var controls = document.getElementById('detailControls');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var PER_PAGE = 6;
    var current = -1;
    var lastTrigger = null;
    var visible = works.slice();
    var archiveFilter = 'all';
    var archivePage = 1;

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function findWork(id) {
        return works.filter(function (w) { return w.id === id; })[0];
    }

    function siteLink(url, label) {
        return '<a class="link-site" href="' + esc(url) + '" target="_blank" rel="noopener">' + (label || '사이트 보기') +
            ' <span aria-hidden="true">↗</span><span class="blind"> (새 창)</span></a>';
    }

    // 화면 대신 보여 줄 데이터 흐름 (PHP, API 작업)
    function flowVisual(steps) {
        return '<span class="flowv">' + steps.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</span>';
    }

    /* ---------- 주요 프로젝트 ---------- */
    function renderFeatured() {
        featuredBox.innerHTML = works.filter(function (w) { return w.featured; }).map(function (w, i) {
            return '<article class="feat reveal" aria-labelledby="feat-' + w.id + '">' +
                '<button type="button" class="feat__shot" data-open="' + w.id + '" tabindex="-1" aria-hidden="true">' +
                    (w.steps ? flowVisual(w.steps) : '<img src="' + w.thumb + '" alt="" loading="lazy">') +
                    '<span class="feat__view">자세히 보기</span>' +
                '</button>' +
                '<div class="feat__text">' +
                    '<p class="feat__no">0' + (i + 1) + '</p>' +
                    '<p class="feat__meta">' + esc(w.company) + '<span>' + esc(w.period || w.year) + '</span></p>' +
                    '<h3 class="feat__title" id="feat-' + w.id + '">' + esc(w.title) + '</h3>' +
                    '<p class="feat__role">' + esc(w.cardRole) + '</p>' +
                    '<p class="feat__result">' + esc(w.cardResult) + '</p>' +
                    '<p class="feat__tags">' + (w.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>' +
                    '<div class="feat__actions">' +
                        '<button type="button" class="btn-detail" data-open="' + w.id + '">자세히 보기 <span aria-hidden="true">→</span></button>' +
                        (w.url ? siteLink(w.url) : '') +
                    '</div>' +
                '</div>' +
            '</article>';
        }).join('');
    }

    /* ---------- 전체 프로젝트 아카이브 ---------- */
    function renderArchive(animate) {
        var list = archive.filter(function (a) { return archiveFilter === 'all' || a.filter === archiveFilter; });
        var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
        if (archivePage > pages) archivePage = pages;
        var start = (archivePage - 1) * PER_PAGE;

        archiveGrid.innerHTML = list.slice(start, start + PER_PAGE).map(function (a, i) {
            var sub = '';
            if (a.sub) {
                sub = '<ul class="arc__sub">' + a.sub.map(function (s) {
                    return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener"><span>' + esc(s.title) +
                        '<span class="blind"> (새 창)</span></span><time>' + esc(s.date) + '</time></a></li>';
                }).join('') + '</ul>';
            }
            var actions = '';
            if (a.detail) actions += '<button type="button" class="btn-detail" data-open="' + a.detail + '">자세히 보기 <span aria-hidden="true">→</span></button>';
            if (a.url) actions += siteLink(a.url);
            return '<li class="arc" style="--d:' + (i * 0.06) + 's">' +
                '<p class="arc__top"><span class="arc__company arc__company--' + a.filter + '">' + esc(a.company) + '</span>' +
                    '<span class="arc__kind">' + esc(a.kind) + '</span></p>' +
                '<h3 class="arc__title">' + esc(a.title) + '</h3>' +
                '<p class="arc__desc">' + esc(a.desc) + '</p>' +
                (a.period ? '<p class="arc__period">' + esc(a.period) + '</p>' : '') +
                sub +
                (actions ? '<div class="arc__actions">' + actions + '</div>' : '') +
            '</li>';
        }).join('');

        if (animate && !reduce) {
            archiveGrid.classList.remove('is-anim');
            void archiveGrid.offsetWidth;
            archiveGrid.classList.add('is-anim');
        }

        summary.textContent = '총 ' + list.length + '개 항목' + (pages > 1 ? ', ' + archivePage + ' / ' + pages + '쪽' : '');

        archivePager.innerHTML = pages > 1 ? Array.apply(null, Array(pages)).map(function (_, i) {
            var n = i + 1;
            return '<button type="button" data-page="' + n + '"' + (n === archivePage ? ' class="is-active" aria-current="page"' : '') +
                ' aria-label="' + n + '페이지">' + n + '</button>';
        }).join('') : '';
    }

    function setFilter(key) {
        filterBtns.forEach(function (b) {
            var on = b.getAttribute('data-filter') === key;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        archiveFilter = key;
        archivePage = 1;
        renderArchive(true);
    }

    /* ---------- 랜딩 32종 슬라이더 (Slick) ---------- */
    function landingSlides() {
        var out = [];
        archive.forEach(function (a) {
            if (!a.prefix) return;
            a.sub.forEach(function (s, i) {
                out.push({
                    img: '../musign/images/works/' + a.prefix + '-' + (i < 9 ? '0' : '') + (i + 1) + '.jpg',
                    series: a.series, title: s.title, date: s.date, url: s.url
                });
            });
        });
        return out;
    }

    function landingSliderHtml() {
        var slides = landingSlides();
        return '<div class="lslider">' +
            '<div class="lslider__head">' +
                '<h3 tabindex="-1">랜딩페이지 ' + slides.length + '종 <small>눌러서 실제 페이지로 이동</small></h3>' +
                '<div class="lslider__ctrl">' +
                    '<span class="lslider__count" aria-live="polite"><b>1</b> / ' + slides.length + '</span>' +
                    '<button type="button" class="lslider__btn lslider__prev" aria-label="이전 랜딩페이지">←</button>' +
                    '<button type="button" class="lslider__btn lslider__next" aria-label="다음 랜딩페이지">→</button>' +
                '</div>' +
            '</div>' +
            '<div class="lslider__track">' + slides.map(function (l) {
                return '<div class="lslide"><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
                    '<span class="lslide__img"><img src="' + l.img + '" loading="lazy" alt="' + esc(l.series + ' 랜딩 ' + l.title + ' 첫 화면') + '"></span>' +
                    '<span class="lslide__series">' + esc(l.series) + '</span>' +
                    '<strong class="lslide__title">' + esc(l.title) + ' <span aria-hidden="true">↗</span><span class="blind"> (새 창)</span></strong>' +
                    '<time>' + esc(l.date) + '</time>' +
                '</a></div>';
            }).join('') + '</div>' +
        '</div>';
    }

    function initSlider() {
        if (!window.jQuery || !jQuery.fn.slick) return;
        var $track = jQuery('#detailCaptures .lslider__track');
        var total = $track.children().length;
        $track.on('afterChange', function (e, slick, idx) {
            jQuery('#detailCaptures .lslider__count b').text(idx + 1);
        });
        $track.slick({
            slidesToShow: 4,
            slidesToScroll: 1,
            infinite: true,
            autoplay: !reduce,
            autoplaySpeed: 2600,
            speed: reduce ? 0 : 550,
            pauseOnHover: true,
            pauseOnFocus: true,
            arrows: true,
            prevArrow: jQuery('#detailCaptures .lslider__prev'),
            nextArrow: jQuery('#detailCaptures .lslider__next'),
            responsive: [
                { breakpoint: 1280, settings: { slidesToShow: 3 } },
                { breakpoint: 860, settings: { slidesToShow: 2 } },
                { breakpoint: 540, settings: { slidesToShow: 2 } }
            ]
        });
        if (total) jQuery('#detailCaptures .lslider__count').attr('data-total', total);
    }

    function destroySlider() {
        if (!window.jQuery || !jQuery.fn.slick) return;
        var $t = jQuery('#detailCaptures .lslider__track.slick-initialized');
        if ($t.length) $t.slick('unslick');
    }

    /* ---------- 상세 채우기 ---------- */
    function list(items) {
        return '<ul class="dash">' + items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    }

    function fill(w) {
        detail.style.setProperty('--theme', w.theme || '#243f85');
        tiles.style.setProperty('--theme', w.theme || '#1f6148');
        detail.classList.toggle('is-mobile', w.type === 'mobile');
        detail.classList.toggle('is-cards', w.type === 'cards');
        detail.classList.toggle('is-flow', w.type === 'flow');
        document.getElementById('detailFan').innerHTML = w.steps ? flowVisual(w.steps) : (w.heroCards || []).map(function (src) {
            return '<img src="' + src + '" alt="">';
        }).join('');

        var site = document.getElementById('detailSite');
        var siteText = 'VIEW SITE <span aria-hidden="true">↗</span><span class="blind"> (새 창)</span>';
        if (w.siteScroll) {
            // 랜딩 묶음은 아래 32종 슬라이더로 이동
            site.hidden = false;
            site.href = '#detailCaptures';
            site.removeAttribute('target');
            site.innerHTML = 'VIEW SITES <span aria-hidden="true">↓</span><span class="blind"> (아래 랜딩페이지 목록으로 이동)</span>';
        } else if (w.url) {
            site.hidden = false;
            site.href = w.url;
            site.setAttribute('target', '_blank');
            site.innerHTML = siteText;
        } else {
            site.hidden = true;
            site.removeAttribute('href');
        }

        var laptop = document.getElementById('detailLaptop');
        var phone = document.getElementById('detailPhone');
        laptop.src = w.screen || 'data:,'; laptop.alt = w.type === 'web' ? w.title + ' 화면' : '';
        phone.src = w.screen || 'data:,'; phone.alt = w.type === 'mobile' ? w.title + ' 모바일 화면' : '';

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
        destroySlider();
        if (w.landingSlider) {
            caps.hidden = false;
            caps.innerHTML = landingSliderHtml();
            initSlider();
        } else if (w.captures && w.captures.length) {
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
    // 격자 칸 만들기: 칸마다 가로(h), 세로(v)를 번갈아 주고, 체크무늬 순서로 시간차
    function buildTiles() {
        var mobile = window.matchMedia('(max-width: 600px)').matches;
        var cols = mobile ? 3 : 6;
        var rows = mobile ? 5 : 4;
        if (tiles.getAttribute('data-cols') === String(cols)) return;
        var html = '';
        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                var odd = (r + c) % 2;
                var delay = odd * 0.12 + c * 0.03;
                html += '<span class="' + (odd ? 'v' : 'h') + (odd ? ' is-dark' : '') + '" style="--d:' + delay.toFixed(2) + 's"></span>';
            }
        }
        tiles.innerHTML = html;
        tiles.setAttribute('data-cols', cols);
    }

    function runSweep() {
        if (reduce) return;
        buildTiles();
        tiles.classList.remove('run');
        void tiles.offsetWidth;
        tiles.classList.add('run');
    }

    function open(id, trigger) {
        var w = findWork(id);
        if (!w) return;
        lastTrigger = trigger || null;
        current = visible.indexOf(w);
        // 슬라이더 폭 계산을 위해 상세 화면을 먼저 보이게 한 뒤 채움
        detail.hidden = false;
        controls.hidden = false;
        document.body.classList.add('is-locked');
        fill(w);
        runSweep();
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
        if (window.jQuery && jQuery.fn.slick) jQuery('#detailCaptures .slick-initialized').slick('slickPause');
        setTimeout(function () {
            detail.hidden = true;
            controls.hidden = true;
        }, reduce ? 0 : 800);
        history.replaceState(null, '', location.pathname + location.search + '#works');
        var target = lastTrigger && document.body.contains(lastTrigger) ? lastTrigger : document.querySelector('[data-open="' + visible[current].id + '"]:not([tabindex])');
        if (target) target.focus({ preventScroll: true });
    }

    function move(step) {
        if (!visible.length) return;
        current = (current + step + visible.length) % visible.length;
        var w = visible[current];
        detail.classList.add('is-switch');
        runSweep();
        setTimeout(function () {
            fill(w);
            lastTrigger = document.querySelector('.btn-detail[data-open="' + w.id + '"]');
            history.replaceState(null, '', '#' + w.id);
            detail.classList.remove('is-switch');
            document.getElementById('detailTitle').focus({ preventScroll: true });
        }, reduce ? 0 : 320);
    }

    /* ---------- 이벤트 ---------- */
    renderFeatured();
    renderArchive(false);

    document.addEventListener('click', function (e) {
        var opener = e.target.closest('[data-open]');
        if (opener) {
            var btn = opener.classList.contains('btn-detail') ? opener
                : opener.closest('.feat').querySelector('.btn-detail');
            open(opener.getAttribute('data-open'), btn);
            return;
        }
        var pg = e.target.closest('#archivePager button');
        if (pg) {
            archivePage = Number(pg.getAttribute('data-page'));
            renderArchive(true);
            document.getElementById('archive').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }
    });
    filterBtns.forEach(function (b) {
        b.addEventListener('click', function () { setFilter(b.getAttribute('data-filter')); });
    });
    document.getElementById('detailClose').addEventListener('click', close);
    document.getElementById('detailX').addEventListener('click', close);
    document.getElementById('detailSite').addEventListener('click', function (e) {
        if (this.getAttribute('href') !== '#detailCaptures') return;
        e.preventDefault();
        var caps = document.getElementById('detailCaptures');
        detail.scrollTo({ top: caps.offsetTop - 20, behavior: reduce ? 'auto' : 'smooth' });
        var head = caps.querySelector('.lslider h3');
        if (head) head.focus({ preventScroll: true });
    });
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
    var targets = document.querySelectorAll('.reveal');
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

    /* ---------- 첫 화면 숫자 올라가기 ---------- */
    if (!reduce) {
        document.querySelectorAll('[data-count]').forEach(function (el) {
            var to = Number(el.getAttribute('data-count'));
            var startAt = null;
            el.textContent = '0';
            function step(t) {
                if (!startAt) startAt = t;
                var p = Math.min(1, (t - startAt) / 1400);
                el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
                if (p < 1) requestAnimationFrame(step);
            }
            setTimeout(function () { requestAnimationFrame(step); }, 700);
        });
    }

    /* ---------- 주소로 바로 열기 (#landing 등) ---------- */
    var hash = location.hash.replace('#', '');
    if (hash && works.some(function (w) { return w.id === hash; })) {
        open(hash, document.querySelector('.btn-detail[data-open="' + hash + '"]'));
    }
})();
