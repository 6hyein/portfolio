/*
 * 지원자 역량 평가 온라인 설문
 *
 * 흐름
 * 1. 문항은 data/questions.json 에 두고 Ajax로 불러온다. 문항이 바뀌어도 이 파일은 고치지 않는다.
 * 2. 보기 방식은 두 가지다. 하나씩(step): 한 화면에 한 문항 / 전체 보기(all): 모든 문항을 한 페이지에.
 * 3. 응답은 state.answers 에 모으고 localStorage 에 중간 저장한다.
 * 4. 제출하면 구글 Apps Script 주소(endpoint)로 보내 구글 시트에 한 줄씩 쌓는다.
 * 5. 전체 응답 결과는 같은 주소에서 집계값만 받아 그래프로 그린다. 주관식은 공개하지 않는다.
 */
(function ($) {
  'use strict';

  var STORAGE_KEY = 'gr_survey_v2';
  var survey = null;
  var $stage = $('#stage');
  var charts = [];

  var state = newState();

  function newState() {
    return { mode: 'step', index: -1, answers: {}, history: [], startedAt: null, submittedAt: null, saved: null };
  }

  /* ---------- 저장 ---------- */

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 저장이 막힌 브라우저는 그냥 진행 */ }
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(STORAGE_KEY)); return s && s.answers ? s : null; } catch (e) { return null; }
  }
  function reset() {
    state = newState();
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  /* ---------- 분기 ---------- */

  function findQuestion(id) {
    for (var i = 0; i < survey.questions.length; i++) if (survey.questions[i].id === id) return survey.questions[i];
    return null;
  }

  // showIf 조건을 지금까지의 응답과 비교한다
  function isVisible(q) {
    var c = q.showIf;
    if (!c) return true;
    var a = state.answers[c.q];
    if (c.minSelected) return !!(a && a.values && a.values.length >= c.minSelected);
    if (c.in) return !!(a && c.in.indexOf(a.value) > -1);
    return true;
  }

  function visibleQuestions() { return survey.questions.filter(isVisible); }

  // from 다음으로 보여줄 수 있는 첫 문항 번호, 없으면 -1
  function nextIndex(from) {
    for (var i = from + 1; i < survey.questions.length; i++) if (isVisible(survey.questions[i])) return i;
    return -1;
  }

  // 앞 문항에서 고른 보기만 이어받는다. 기타를 골랐으면 적은 내용이 보기 이름이 된다.
  function pipedOptions(q) {
    var src = findQuestion(q.pipeFrom);
    var a = state.answers[q.pipeFrom];
    if (!src || !a || !a.values) return [];
    return src.options.filter(function (o) { return a.values.indexOf(o.value) > -1; }).map(function (o) {
      return { value: o.value, label: o.other ? '기타: ' + (a.other || '직접 입력') : o.label };
    });
  }

  function optionsOf(q) { return q.pipeFrom ? pipedOptions(q) : q.options; }

  /* ---------- 공통 그리기 ---------- */

  function esc(s) { return $('<div>').text(s == null ? '' : String(s)).html(); }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function numberOf(q) { return visibleQuestions().indexOf(q) + 1; }

  // 문항 하나를 카드로 그린다. 하나씩, 전체 보기 모두 이 함수를 쓴다.
  function cardHtml(q) {
    var a = state.answers[q.id] || {};
    return '<article class="qcard qcard-' + q.type + '" data-id="' + q.id + '">' +
      '<p class="q-num">Q.' + pad(numberOf(q)) + '<span class="q-head">' + esc(q.head || '') + '</span></p>' +
      (q.type === 'exp' ? expIntro(q) : '') +
      '<h2 class="q-title" id="t_' + q.id + '">' + esc(q.title) + (q.required ? ' <span class="req" title="필수">*</span>' : '') + '</h2>' +
      (q.desc ? '<p class="q-desc">' + esc(q.desc) + '</p>' : '') +
      '<div class="q-body" role="group" aria-labelledby="t_' + q.id + '">' + bodyHtml(q, a) + '</div>' +
      '<p class="q-error" role="alert"></p>' +
      '</article>';
  }

  // 경험 문항 위의 프로젝트 카드. 이미지나 '자세히 보기'를 누르면 왼쪽으로 뒤집혀 상세가 나온다.
  function expIntro(q) {
    var f = q.front;
    var visual = f.image
      ? '<button type="button" class="flip-visual" data-flip aria-label="' + esc(q.name) + ' 상세 보기"><img src="' + esc(f.image) + '" alt="' + esc(f.alt || '') + '" loading="lazy"></button>'
      : '<button type="button" class="flip-visual flip-stat" data-flip aria-label="' + esc(q.name) + ' 상세 보기"><strong>' + esc(f.stat) + '</strong><span>' + esc(f.statLabel) + '</span></button>';
    var link = q.link ? '<a class="exp-link" href="' + esc(q.link.url) + '" target="_blank" rel="noopener">' + esc(q.link.label) + ' ↗</a>' : '';
    return '<div class="flip">' +
      '<div class="flip-inner">' +
        '<section class="flip-face flip-front" aria-hidden="false">' + visual +
          '<p class="exp-meta">' + esc(q.company) + '<span>' + esc(q.period) + '</span></p>' +
          '<h3 class="exp-name">' + esc(q.name) + '</h3>' +
          '<p class="exp-lead">' + esc(q.lead) + '</p>' +
          '<div class="exp-actions"><button type="button" class="exp-more" data-flip aria-expanded="false">자세히 보기 ↻</button>' + link + '</div>' +
        '</section>' +
        '<section class="flip-face flip-back" aria-hidden="true">' +
          '<p class="exp-meta">' + esc(q.company) + '<span>' + esc(q.period) + '</span></p>' +
          '<h3 class="exp-name">' + esc(q.name) + '</h3>' +
          '<ul class="exp-detail">' + q.detail.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
          '<div class="exp-actions"><button type="button" class="exp-more" data-flip>앞면으로 ↺</button>' + link + '</div>' +
        '</section>' +
      '</div></div>';
  }

  function bodyHtml(q, a) {
    var name = 'n_' + q.id;
    switch (q.type) {
      case 'chips':
        return '<div class="chips">' + q.options.map(function (o, i) {
          return radioBox('radio', name, name + '_' + i, o.value, a.value === o.value, '<span class="chip-icon" aria-hidden="true">' + o.icon + '</span>' + esc(o.label), 'chip');
        }).join('') + '</div>';

      case 'exp':
        return scaleHtml(q, a, name);

      case 'matrix': {
        var rows = a.rows || {};
        return '<div class="mx">' + q.rows.map(function (r) {
          return '<div class="mx-row"><p class="mx-label"><strong>' + esc(r.label) + '</strong><span>' + esc(r.note) + '</span></p>' +
            '<div class="mx-cols">' + q.cols.map(function (c, ci) {
              var v = ci + 1;
              return radioBox('radio', name + '_' + r.value, name + '_' + r.value + '_' + v, v, rows[r.value] === v, esc(c), 'mx-col');
            }).join('') + '</div></div>';
        }).join('') + '</div>';
      }

      case 'multi': {
        var values = a.values || [];
        return '<div class="choices">' + q.options.map(function (o, i) {
          var on = values.indexOf(o.value) > -1;
          return radioBox('checkbox', name, name + '_' + i, o.value, on, esc(o.label), 'choice') + (o.other ? otherInput(a, on) : '');
        }).join('') + '</div>';
      }

      case 'single': {
        var opts = optionsOf(q);
        return '<div class="choices">' + opts.map(function (o, i) {
          var label = (o.icon ? '<span class="choice-icon" aria-hidden="true">' + o.icon + '</span>' : '') + esc(o.label);
          return radioBox('radio', name, name + '_' + i, o.value, a.value === o.value, label, 'choice');
        }).join('') + '</div>' +
        (q.comment ? '<label class="comment-label" for="' + name + '_c">' + esc(q.comment.label) + '</label>' +
          '<textarea id="' + name + '_c" class="comment" rows="3" maxlength="' + q.comment.maxLength + '">' + esc(a.comment || '') + '</textarea>' +
          '<p class="count"><span class="count-now">' + (a.comment || '').length + '</span> / ' + q.comment.maxLength + '자</p>' : '');
      }
    }
    return '';
  }

  // input + label 한 쌍. 모양은 label 에 CSS로 입히고 input 은 키보드 접근용으로 남긴다.
  function radioBox(type, name, id, value, checked, inner, cls) {
    return '<div class="' + cls + '"><input type="' + type + '" id="' + id + '" name="' + name + '" value="' + esc(value) + '"' + (checked ? ' checked' : '') + '>' +
      '<label for="' + id + '">' + inner + '</label></div>';
  }

  function otherInput(a, enabled) {
    return '<input type="text" class="other" maxlength="50" placeholder="더 듣고 싶은 경험을 적어 주세요" aria-label="기타 직접 입력" value="' + esc(a.other || '') + '"' + (enabled ? '' : ' disabled') + '>';
  }

  /*
   * 5점 척도. 값(1~5)은 같고 모양만 style 로 고른다.
   * segments: 칸이 이어진 막대 / circles: 크기가 다른 원 / slider: 막대형 / numbers: 번호 버튼
   */
  function scaleHtml(q, a, name) {
    var L = q.labels;
    var box = function (v, inner, cls) { return radioBox('radio', name, name + '_' + v, v, a.value === v, inner, cls); };
    switch (q.style) {
      case 'segments':
        return '<div class="seg"><div class="seg-row">' + L.map(function (l, i) {
          return box(i + 1, '<span class="seg-n">' + (i + 1) + '</span><span class="sr-only">' + esc(l) + '</span>', 'seg-item');
        }).join('') + '</div><div class="seg-labels"><span>' + esc(L[0]) + '</span><span>' + esc(L[2]) + '</span><span>' + esc(L[4]) + '</span></div></div>';
      case 'circles':
        return '<div class="circ"><span class="circ-end circ-neg">' + esc(L[0]) + '</span><div class="circ-row">' + L.map(function (l, i) {
          return box(i + 1, '<span class="sr-only">' + (i + 1) + '점 ' + esc(l) + '</span>', 'circ-item circ-' + (i + 1));
        }).join('') + '</div><span class="circ-end circ-pos">' + esc(L[4]) + '</span></div>';
      case 'slider': {
        var v = a.value || 3;
        return '<div class="sld' + (a.value ? ' is-touched' : '') + '">' +
          '<p class="sld-bubble" aria-hidden="true">' + (a.value ? v + '점, ' + esc(L[v - 1]) : '손잡이를 움직여 주세요') + '</p>' +
          '<input type="range" class="sld-input" min="1" max="5" step="1" value="' + v + '"' + (a.value ? ' data-touched="1"' : '') +
          ' aria-labelledby="t_' + q.id + '" aria-valuetext="' + v + '점 ' + esc(L[v - 1]) + '" style="--pct:' + ((v - 1) * 25) + '%">' +
          '<div class="sld-ticks">' + L.map(function (l, i) { return '<span>' + (i + 1) + '<br>' + esc(l) + '</span>'; }).join('') + '</div></div>';
      }
      default:
        return '<div class="nums"><div class="nums-row">' + L.map(function (l, i) {
          return box(i + 1, '<span>' + (i + 1) + '</span><span class="sr-only">' + esc(l) + '</span>', 'nums-item');
        }).join('') + '</div><div class="nums-ends"><span>' + esc(L[0]) + '</span><span>' + esc(L[4]) + '</span></div></div>';
    }
  }

  /* ---------- 응답 읽기, 검증 ---------- */

  function readAnswer(q, $card) {
    var name = 'n_' + q.id;
    var $checked = $card.find('input[name="' + name + '"]:checked');
    switch (q.type) {
      case 'chips':
        return $checked.length ? { value: $checked.val() } : null;
      case 'exp': {
        if (q.style === 'slider') {
          var $r = $card.find('.sld-input');
          return $r.attr('data-touched') ? { value: Number($r.val()) } : null;   // 손잡이를 움직여야 응답
        }
        return $checked.length ? { value: Number($checked.val()) } : null;
      }
      case 'matrix': {
        var rows = {};
        q.rows.forEach(function (r) {
          var v = $card.find('input[name="' + name + '_' + r.value + '"]:checked').val();
          if (v) rows[r.value] = Number(v);
        });
        return Object.keys(rows).length ? { rows: rows } : null;
      }
      case 'multi': {
        var values = $checked.map(function () { return this.value; }).get();
        if (!values.length) return null;
        var m = { values: values };
        var $o = $card.find('.other:not(:disabled)');
        if ($o.length) m.other = $.trim($o.val());
        return m;
      }
      case 'single': {
        var comment = q.comment ? $.trim($card.find('.comment').val()) : '';
        if (!$checked.length) return comment ? { comment: comment } : null;
        var s = { value: $checked.val() };
        if (comment) s.comment = comment;
        return s;
      }
    }
    return null;
  }

  // 문제가 있으면 { msg, focus } 를 돌려준다
  function validate(q, a, $card) {
    if (q.required && (!a || a.value == null)) {
      return { msg: q.style === 'slider' ? '원을 움직여 점수를 골라 주세요.' : '응답을 골라 주세요.', focus: $card.find('input').first() };
    }
    if (q.type === 'multi' && a && a.values.indexOf('etc') > -1 && !a.other) {
      return { msg: '기타 내용을 적어 주세요.', focus: $card.find('.other') };
    }
    return null;
  }

  function showError($card, err) {
    $card.addClass('has-error').find('.q-error').text(err.msg);
    err.focus.first().focus();
  }

  /* ---------- 하나씩 보기 ---------- */

  function renderStep() {
    var q = survey.questions[state.index];
    var last = nextIndex(state.index) === -1;
    var empty = !state.answers[q.id];
    $stage.html(cardHtml(q) +
      '<div class="nav">' +
        (q.required ? '' : '<button type="button" class="btn btn-ghost" data-act="skip">건너뛰기</button>') +
        '<button type="button" class="btn btn-main" data-act="next">' + (last ? '응답 제출하기' : '다음') + '</button>' +
      '</div>');
    $stage.find('.qcard').addClass('enter');
    updateBar();
    if (empty) $stage.focus();
  }

  function goNext(skip) {
    var q = survey.questions[state.index];
    var $card = $stage.find('.qcard');
    var a = skip ? null : readAnswer(q, $card);
    if (!skip) {
      var err = validate(q, a, $card);
      if (err) { showError($card, err); return; }
    }
    setAnswer(q, a);
    state.history.push(state.index);
    var next = nextIndex(state.index);
    if (next === -1) { submit(); return; }
    state.index = next;
    save();
    renderStep();
  }

  function goPrev() {
    if (!state.history.length) { renderIntro(); return; }
    var q = survey.questions[state.index];
    var a = readAnswer(q, $stage.find('.qcard'));
    if (a) state.answers[q.id] = a;
    state.index = state.history.pop();
    save();
    renderStep();
  }

  function setAnswer(q, a) {
    if (a) state.answers[q.id] = a; else delete state.answers[q.id];
    // 앞 응답이 바뀌어 안 보이게 된 문항의 응답은 지운다
    survey.questions.forEach(function (x) { if (!isVisible(x)) delete state.answers[x.id]; });
  }

  function updateBar() {
    var $bar = $('.bar');
    if (state.mode !== 'step' || state.index < 0 || state.submittedAt) { $bar.prop('hidden', true); return; }
    var list = visibleQuestions();
    var pos = list.indexOf(survey.questions[state.index]) + 1;
    $bar.prop('hidden', false);
    $('.bar-fill').css('width', Math.round(pos / list.length * 100) + '%');
    $('.bar-text').text(pos + ' / ' + list.length);
  }

  /* ---------- 전체 보기 ---------- */

  function renderAll() {
    state.mode = 'all';
    if (!state.startedAt) state.startedAt = Date.now();
    save();
    $('.bar').prop('hidden', true);
    $stage.html('<div class="all-head"><p>모든 문항을 한 번에 보여 드려요. 응답하지 않고 읽기만 하셔도 됩니다.</p>' +
      '<button type="button" class="btn btn-ghost" data-act="home">처음으로</button></div>' +
      '<div class="all-list">' + survey.questions.map(function (q) {
        return '<div class="slot" data-slot="' + q.id + '">' + (isVisible(q) ? cardHtml(q) : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="nav nav-all"><button type="button" class="btn btn-main" data-act="submit-all">응답 제출하기</button></div>');
  }

  // 전체 보기에서 응답이 바뀌면 화면 값을 state 에 옮기고, 분기와 보기 이어받기가 걸린 문항을 다시 그린다
  function syncAll(changedId) {
    survey.questions.forEach(function (q) {
      var $card = $stage.find('.qcard[data-id="' + q.id + '"]');
      if ($card.length) { var a = readAnswer(q, $card); if (a) state.answers[q.id] = a; else delete state.answers[q.id]; }
    });
    survey.questions.forEach(function (q) {
      var depends = (q.showIf && q.showIf.q === changedId) || q.pipeFrom === changedId;
      if (!depends) return;
      if (!isVisible(q)) delete state.answers[q.id];
      $stage.find('[data-slot="' + q.id + '"]').html(isVisible(q) ? cardHtml(q) : '');
    });
    // 번호는 보이는 문항 기준이라 다시 매긴다
    $stage.find('.qcard').each(function () {
      var q = findQuestion($(this).data('id'));
      $(this).find('.q-num').contents().first().replaceWith('Q.' + pad(numberOf(q)));
    });
    save();
  }

  function submitAll() {
    syncAll(null);
    var firstErr = null;
    visibleQuestions().forEach(function (q) {
      var $card = $stage.find('.qcard[data-id="' + q.id + '"]');
      var err = validate(q, state.answers[q.id], $card);
      $card.toggleClass('has-error', !!err).find('.q-error').text(err ? err.msg : '');
      if (err && !firstErr) firstErr = { $card: $card, err: err };
    });
    if (firstErr) {
      $('html, body').animate({ scrollTop: firstErr.$card.offset().top - 16 }, 250);
      firstErr.err.focus.first().focus({ preventScroll: true });
      return;
    }
    submit();
  }

  /* ---------- 제출 ---------- */

  function areaScores() {
    var list = [];
    survey.questions.forEach(function (q) {
      var a = state.answers[q.id];
      if (!a) return;
      if (q.type === 'exp') list.push({ area: q.area, score: a.value });
      if (q.type === 'matrix') {
        var vals = Object.keys(a.rows).map(function (k) { return a.rows[k]; });
        var avg = vals.reduce(function (s, v) { return s + v; }, 0) / vals.length;
        list.push({ area: q.area, score: Math.round((1 + (avg - 1) / (q.cols.length - 1) * 4) * 10) / 10 });   // 3단계를 5점으로
      }
    });
    return list;
  }

  function totalScore(scores) {
    if (!scores.length) return 0;
    var avg = scores.reduce(function (s, x) { return s + x.score; }, 0) / scores.length;
    return Math.round((avg - 1) / 4 * 100);
  }

  // 점수가 들어가는 구간의 레벨과 코멘트. 구간은 높은 점수부터 적어 두고 처음 맞는 구간을 고른다.
  function findLevel(score) {
    for (var i = 0; i < survey.levels.length; i++) if (score >= survey.levels[i].min) return survey.levels[i];
    return survey.levels[survey.levels.length - 1];
  }

  // 불성실 응답 조건: 너무 빨리 끝냈거나, 경험 점수를 모두 같은 값으로 찍은 경우
  function qualityFlags() {
    var flags = [];
    var sec = Math.round((state.submittedAt - state.startedAt) / 1000);
    if (sec < 30) flags.push('응답 시간 ' + sec + '초');
    var exp = survey.questions.filter(function (q) { return q.type === 'exp' && state.answers[q.id]; }).map(function (q) { return state.answers[q.id].value; });
    if (exp.length > 2 && exp.every(function (v) { return v === exp[0]; })) flags.push('경험 점수 모두 ' + exp[0] + '점');
    return flags;
  }

  // 시트 한 줄에 들어갈 값. 열 이름은 apps-script/Code.gs 의 HEADERS 와 맞춘다.
  function payload() {
    var A = state.answers;
    var p = {
      website: $('#hp').val() || '',          // 사람 눈에 안 보이는 칸. 값이 있으면 자동 입력으로 보고 버린다
      mode: state.mode,
      role: A.Q1 ? A.Q1.value : '',
      seconds: Math.round((state.submittedAt - state.startedAt) / 1000),
      flags: qualityFlags().join(' / '),
      total: totalScore(areaScores())
    };
    survey.questions.forEach(function (q) {
      var a = A[q.id];
      if (q.type === 'exp') p[q.id] = a ? a.value : '';
      if (q.type === 'matrix') q.rows.forEach(function (r) { p[r.value] = a && a.rows[r.value] ? a.rows[r.value] : ''; });
    });
    p.wants = A.Q7 ? A.Q7.values.join(',') : '';
    p.wantsOther = A.Q7 && A.Q7.other ? A.Q7.other : '';
    p.first = A.Q8 ? A.Q8.value : (A.Q7 && A.Q7.values.length === 1 ? A.Q7.values[0] : '');
    p.final = A.Q9 && A.Q9.value ? A.Q9.value : '';
    p.comment = A.Q9 && A.Q9.comment ? A.Q9.comment : '';
    return p;
  }

  function submit() {
    state.submittedAt = Date.now();
    state.saved = survey.endpoint ? 'sending' : 'local';
    save();
    renderMine();
    if (!survey.endpoint) return;
    // 본문을 문자열로 보내면 Content-Type 이 text/plain 이라 Apps Script 가 CORS 사전 요청 없이 받는다
    fetch(survey.endpoint, { method: 'POST', body: JSON.stringify(payload()) })
      .then(function (res) { return res.json(); })
      .then(function (json) { state.saved = json.ok ? 'ok' : 'fail'; })
      .catch(function () { state.saved = 'fail'; })
      .then(function () { save(); updateSaveNote(); });
  }

  /* ---------- 내 결과 ---------- */

  function saveNoteHtml() {
    var t = {
      sending: '응답을 저장하는 중입니다.',
      ok: '응답이 저장됐습니다. 감사합니다.',
      fail: '응답 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      local: '아직 저장 주소가 연결되지 않아 이 브라우저에만 남았습니다.'
    }[state.saved] || '';
    return '<p class="save-note save-' + state.saved + '">' + esc(t) +
      (state.saved === 'fail' ? ' <button type="button" class="link-btn" data-act="retry">다시 보내기</button>' : '') + '</p>';
  }
  function updateSaveNote() { $stage.find('.save-note').replaceWith(saveNoteHtml()); }

  function renderMine() {
    $('.bar').prop('hidden', true);
    var scores = areaScores();
    var total = totalScore(scores);
    var level = findLevel(total);
    $stage.html('<article class="qcard result">' +
      saveNoteHtml() +
      '<p class="q-num">RESULT<span class="q-head">내 평가 결과</span></p>' +
      '<h2 class="res-title">종합 <strong>' + total + '</strong>점<span class="res-level">' + esc(level.name) + '</span></h2>' +
      '<p class="res-comment">' + esc(level.comment) + '</p>' +
      '<div class="chart-box"><canvas id="c-mine" role="img" aria-label="영역별 평가 점수"></canvas></div>' +
      '<p class="res-how">5점 척도와 기술 평가 평균을 100점으로 바꾸고, 점수가 드는 구간에 정해 둔 코멘트를 보여 줍니다. 마이패스 웹테스트 진단검사 결과표에서 직접 개발한 방식입니다.</p>' +
      '<div class="nav">' +
        '<button type="button" class="btn btn-ghost" data-act="restart">다시 응답하기</button>' +
        '<button type="button" class="btn btn-main" data-act="stats">전체 응답 결과 보기</button>' +
      '</div>' +
      '<p class="contact">더 궁금하신 점은 <a href="mailto:' + esc(survey.contact.email) + '">' + esc(survey.contact.email) + '</a>' +
        (survey.contact.portfolio ? ' | <a href="' + esc(survey.contact.portfolio) + '" target="_blank" rel="noopener">포트폴리오 상세</a>' : '') + '</p>' +
      '</article>').focus();
    window.scrollTo(0, 0);
    drawChart('c-mine', 'radar', scores.map(function (s) { return s.area; }), scores.map(function (s) { return s.score; }), { max: 5 });
  }

  /* ---------- 전체 응답 결과 ---------- */

  /*
   * 전체 응답 결과 = 구글 시트의 실제 응답 + 포트폴리오 시연용 예시 응답 30명(data/sample.json)
   * 예시 응답은 시트에 넣지 않고 화면에서만 합친다. 화면에 몇 명이 예시인지 늘 표시하고,
   * '실제 응답만 보기'로 예시를 뺀 결과도 볼 수 있다.
   */
  var statsView = 'all';     // all: 실제 + 예시 / real: 실제만
  var statsCache = null;     // { real, sample }

  function emptyAgg() { return { count: 0, roles: {}, wants: {}, final: {}, sum: {}, cnt: {} }; }

  // 예시 응답 한 줄씩을 실제 집계와 같은 모양으로 모은다
  function aggregateRows(rows) {
    var agg = emptyAgg();
    var add = function (obj, k, n) { obj[k] = (obj[k] || 0) + n; };
    rows.forEach(function (r) {
      agg.count++;
      add(agg.roles, r.role, 1);
      ['Q2', 'Q3', 'Q4', 'Q5', 'html', 'css', 'jquery', 'ajax', 'js'].forEach(function (k) {
        if (r[k]) { add(agg.sum, k, r[k]); add(agg.cnt, k, 1); }
      });
      r.wants.forEach(function (w) { add(agg.wants, w, 1); });
      if (r.final) add(agg.final, r.final, 1);
    });
    return agg;
  }

  // 시트 집계에 sum, cnt 가 없으면(이전 버전 배포) 평균 x 인원으로 되살린다
  function normalizeReal(d) {
    var agg = $.extend(emptyAgg(), { count: d.count, roles: d.roles || {}, wants: d.wants || {}, final: d.final || {} });
    if (d.sum && d.cnt) { agg.sum = d.sum; agg.cnt = d.cnt; return agg; }
    $.each($.extend({}, d.exp, d.tech), function (k, avg) { if (avg) { agg.sum[k] = avg * d.count; agg.cnt[k] = d.count; } });
    return agg;
  }

  function mergeAgg(a, b) {
    var out = emptyAgg();
    out.count = a.count + b.count;
    ['roles', 'wants', 'final', 'sum', 'cnt'].forEach(function (key) {
      [a[key], b[key]].forEach(function (obj) { $.each(obj, function (k, n) { out[key][k] = (out[key][k] || 0) + n; }); });
    });
    return out;
  }

  function avgOf(agg, k) { return agg.cnt[k] ? Math.round(agg.sum[k] / agg.cnt[k] * 10) / 10 : 0; }

  function statsHead() {
    return '<div class="all-head"><p>지금까지 쌓인 응답을 집계한 결과입니다. 주관식 의견은 공개하지 않습니다.</p>' +
      '<button type="button" class="btn btn-ghost" data-act="home">처음으로</button></div>';
  }

 function renderStats() {
    $('.bar').prop('hidden', true);
    window.scrollTo(0, 0);
    $stage.html(
      statsHead() +
      '<article class="qcard">' +
        '<div class="loading" role="status">' +
          '<span class="spinner" aria-hidden="true"></span>' +
          '<p class="empty">응답을 불러오는 중입니다<span class="dots" aria-hidden="true"></span></p>' +
        '</div>' +
      '</article>'
    );
    var sample = $.ajax({ url: 'data/sample.json', dataType: 'json', cache: false, timeout: 10000 });
    var real = survey.endpoint
      ? fetch(survey.endpoint + '?action=stats', { signal: AbortSignal.timeout(10000) }).then(function (res) { return res.json(); }).then(function (d) { return d && d.ok ? normalizeReal(d) : null; }, function () { return null; })
      : Promise.resolve(null);
    Promise.all([sample, real]).then(function (res) {
      statsCache = { sample: aggregateRows(res[0].rows), real: res[1] };
      drawStats();
    }, function () {
      $stage.html(statsHead() + '<article class="qcard"><p class="empty">응답을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.</p></article>');
    });
  }

  function drawStats() {
    clearCharts();
    var real = statsCache.real, sample = statsCache.sample;
    var realCount = real ? real.count : 0;
    var d = statsView === 'real' ? (real || emptyAgg()) : (real ? mergeAgg(real, sample) : sample);

    var summary = statsView === 'real'
      ? '<p class="stat-count"><strong>' + realCount + '</strong>명 응답</p><p class="sample-note">예시 데이터를 뺀 실제 응답만 보고 있습니다.</p>'
      : '<p class="stat-count"><strong>' + d.count + '</strong>명 응답</p>' +
        '<p class="sample-note"><strong>실제 응답 ' + realCount + '명 + 예시 데이터 ' + sample.count + '명</strong>을 합친 결과입니다. ' +
        '예시 데이터는 포트폴리오 시연용으로 넣은 가상 응답이며, 구글 시트에는 실제 응답만 저장됩니다.</p>';
    if (!real) summary += '<p class="q-desc">' + (statsView === 'real' ? '실제 응답을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.' : '실제 응답을 불러오지 못해 지금은 예시 데이터만 보여 드립니다.') + '</p>';
    var toggle = '<div class="view-toggle" role="group" aria-label="보기 선택">' +
      '<button type="button" data-act="view-all" aria-pressed="' + (statsView === 'all') + '">예시 포함</button>' +
      '<button type="button" data-act="view-real" aria-pressed="' + (statsView === 'real') + '">실제 응답만</button></div>';
    var totalCard = '<article class="qcard stat-total"><div class="stat-top"><p class="q-num">RESPONSES</p>' + toggle + '</div>' + summary + '</article>';

    if (!d.count) {
      $stage.html(statsHead() + '<div class="stats">' + totalCard + '<article class="qcard stat-wide"><p class="empty">아직 실제 응답이 없습니다. 첫 응답을 남겨 주세요.</p></article></div>');
      return;
    }
    d.exp = {}; d.tech = {};
    ['Q2', 'Q3', 'Q4', 'Q5'].forEach(function (k) { d.exp[k] = avgOf(d, k); });
    ['html', 'css', 'jquery', 'ajax', 'js'].forEach(function (k) { d.tech[k] = avgOf(d, k); });

    var label = function (qid, v) {
      var q = findQuestion(qid);
      var o = q && q.options ? q.options.filter(function (x) { return x.value === v; })[0] : null;
      return o ? o.label : (v === '' ? '응답 안 함' : v);
    };
    var exps = survey.questions.filter(function (q) { return q.type === 'exp'; });
    var mx = findQuestion('Q6');
    $stage.html(statsHead() +
      '<div class="stats">' + totalCard +
        statCard('경험별 평균 점수 (5점 만점)', 'c-exp') +
        statCard('기술별 평균 (3점 만점)', 'c-tech') +
        statCard('응답자 구분', 'c-role') +
        statCard('면접에서 더 이야기 나눠 보고 싶은지', 'c-final') +
        statCard('면접에서 더 듣고 싶은 경험 (응답 수)', 'c-want', 'stat-wide') +
      '</div>');
    drawChart('c-exp', 'bar', exps.map(function (q) { return q.area; }), exps.map(function (q) { return d.exp[q.id] || 0; }), { max: 5, horizontal: true });
    drawChart('c-tech', 'bar', mx.rows.map(function (r) { return r.label.replace(/ \(.+\)/, ''); }), mx.rows.map(function (r) { return d.tech[r.value] || 0; }), { max: 3, horizontal: true });
    var roles = Object.keys(d.roles);
    drawChart('c-role', 'doughnut', roles.map(function (v) { return label('Q1', v); }), roles.map(function (v) { return d.roles[v]; }));
    var wants = Object.keys(d.wants).sort(function (x, y) { return d.wants[y] - d.wants[x]; });
    drawChart('c-want', 'bar', wants.map(function (v) { return wrapLabel(label('Q7', v)); }), wants.map(function (v) { return d.wants[v]; }), { horizontal: true, integer: true });
    var finals = Object.keys(d.final);
    drawChart('c-final', 'doughnut', finals.map(function (v) { return label('Q9', v); }), finals.map(function (v) { return d.final[v]; }));
  }

  function statCard(title, id, cls) {
    return '<article class="qcard stat ' + (cls || '') + '"><h2 class="stat-title">' + esc(title) + '</h2><div class="chart-box"><canvas id="' + id + '" role="img" aria-label="' + esc(title) + '"></canvas></div></article>';
  }

  // 긴 보기 이름은 차트 축에서 잘리지 않게 두 줄로 나눈다
  function wrapLabel(text) {
    if (text.length <= 12) return text;
    var cut = text.lastIndexOf(' ', Math.ceil(text.length / 2) + 2);
    return cut > 0 ? [text.slice(0, cut), text.slice(cut + 1)] : text;
  }

  var PALETTE = ['#1b2559', '#ffc83d', '#4c63d2', '#f08a5d', '#8fa3ff', '#b9c2d8'];

  function drawChart(id, type, labels, data, opt) {
    opt = opt || {};
    if (typeof Chart === 'undefined' || !document.getElementById(id)) return;
    var ds = { data: data, borderWidth: type === 'doughnut' ? 0 : 2 };
    if (type === 'radar') $.extend(ds, { backgroundColor: 'rgba(255, 200, 61, .35)', borderColor: '#1b2559', pointBackgroundColor: '#1b2559' });
    if (type === 'bar') $.extend(ds, { backgroundColor: '#1b2559', borderRadius: 6, borderWidth: 0, maxBarThickness: 28 });
    if (type === 'doughnut') ds.backgroundColor = PALETTE;
    var scale = { min: 0, ticks: opt.integer ? { precision: 0 } : { stepSize: 1 } };
    if (opt.max) scale.max = opt.max;
    var options = {
      responsive: true, maintainAspectRatio: false,
      animation: false,   // 애니메이션을 켜면 레이더 차트 점이 그려지지 않는 경우가 있어 끈다
      plugins: { legend: { display: type === 'doughnut', position: 'bottom' } }
    };
    if (type === 'radar') options.scales = { r: $.extend({ ticks: { stepSize: 1, backdropColor: 'transparent' } }, { min: 0, max: opt.max || 5 }) };
    if (type === 'bar') {
      options.indexAxis = opt.horizontal ? 'y' : 'x';
      options.scales = opt.horizontal ? { x: scale, y: { grid: { display: false } } } : { y: scale };
    }
    charts.push(new Chart(document.getElementById(id), { type: type, data: { labels: labels, datasets: [ds] }, options: options }));
  }

  function clearCharts() { charts.forEach(function (c) { c.destroy(); }); charts = []; }

  /* ---------- 시작 화면 ---------- */

  function renderIntro() {
    $('.bar').prop('hidden', true);
    var saved = load();
    var resume = saved && saved.index > -1 && !saved.submittedAt && saved.mode === 'step';
    var done = saved && saved.submittedAt;
    $stage.html('<article class="qcard intro enter">' +
      '<p class="q-num">START<span class="q-head">' + esc(survey.title) + '</span></p>' +
      '<p class="intro-lead">' + esc(survey.intro.lead) + '</p>' +
      '<ul class="intro-list">' + survey.intro.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<div class="intro-btns">' +
        (resume ? '<button type="button" class="big-btn big-main" data-act="resume"><strong>이어서 응답하기</strong><span>멈춘 문항부터 다시 시작</span></button>'
                : '<button type="button" class="big-btn big-main" data-act="start"><strong>하나씩 응답하기</strong><span>한 화면에 한 문항, 약 2분</span></button>') +
        '<button type="button" class="big-btn" data-act="all"><strong>전체 문항 한 번에 보기</strong><span>프로젝트와 문항을 한 페이지에서</span></button>' +
        (done ? '<button type="button" class="big-btn" data-act="mine"><strong>내 결과 다시 보기</strong><span>제출한 응답의 결과</span></button>' : '') +
      '</div>' +
      '<p class="intro-stats"><button type="button" class="link-btn" data-act="stats">응답하지 않고 전체 응답 결과만 보기 →</button></p>' +
      '</article>');
  }

  /* ---------- 이벤트 ---------- */

  $(document).on('click', '[data-act]', function () {
    var act = $(this).data('act');
    clearCharts();
    switch (act) {
      case 'start':
        reset(); state.mode = 'step'; state.startedAt = Date.now(); state.index = nextIndex(-1); save(); renderStep(); break;
      case 'resume':
        state = load(); renderStep(); break;
      case 'all':
        if (state.submittedAt) reset();
        renderAll(); break;
      case 'restart':
        reset(); renderIntro(); break;
      case 'home':
        renderIntro(); break;
      case 'next': goNext(false); break;
      case 'skip': goNext(true); break;
      case 'prev': goPrev(); break;
      case 'submit-all': submitAll(); break;
      case 'mine': state = load(); renderMine(); break;
      case 'stats': statsView = 'all'; renderStats(); break;
      case 'view-all': statsView = 'all'; drawStats(); break;
      case 'view-real': statsView = 'real'; drawStats(); break;
      case 'retry': state.saved = 'sending'; updateSaveNote(); submit(); break;
    }
  });

  // 카드 뒤집기
  $stage.on('click', '[data-flip]', function () {
    var $flip = $(this).closest('.flip').toggleClass('is-flipped');
    var on = $flip.hasClass('is-flipped');
    $flip.find('.flip-front').attr('aria-hidden', on);
    $flip.find('.flip-back').attr('aria-hidden', !on);
    $flip.find('.flip-front .exp-more').attr('aria-expanded', on);
    $flip.find(on ? '.flip-back .exp-more' : '.flip-front .exp-more').focus();
  });

  // 응답이 바뀔 때: 오류 문구 지우기, 기타 입력칸 열고 닫기, 전체 보기면 분기 다시 계산
  $stage.on('change', '.qcard input, .qcard textarea', function () {
    var $card = $(this).closest('.qcard');
    $card.removeClass('has-error').find('.q-error').text('');
    if (this.type === 'checkbox' || this.type === 'radio') {
      $card.find('.choice').each(function () {
        var on = $(this).find('input').prop('checked');
        var $other = $(this).next('.other');
        if ($other.length) {
          $other.prop('disabled', !on);
          if (on && this.contains(document.activeElement)) $other.focus();
        }
      });
    }
    if (state.mode === 'all') syncAll($card.data('id'));
  });

  // 막대형 척도: 움직이면 말풍선과 채운 길이를 바꾼다
  $stage.on('input change', '.sld-input', function () {
    var q = findQuestion($(this).closest('.qcard').data('id'));
    var v = Number(this.value);
    var text = v + '점, ' + q.labels[v - 1];
    $(this).attr({ 'data-touched': '1', 'aria-valuetext': text }).css('--pct', ((v - 1) * 25) + '%');
    $(this).closest('.sld').addClass('is-touched').find('.sld-bubble').text(text);
  });

  // 글자를 입력하는 중에도 오류 문구를 지운다
  $stage.on('input', '.qcard input[type="text"], .qcard textarea', function () {
    $(this).closest('.qcard').removeClass('has-error').find('.q-error').text('');
  });

  $stage.on('input', '.comment', function () { $(this).closest('.qcard').find('.count-now').text(this.value.length); });

  // 하나씩 보기에서는 엔터로 다음 문항
  $stage.on('keydown', '.qcard input:not(.other)', function (e) {
    if (e.key === 'Enter' && state.mode === 'step') { e.preventDefault(); goNext(false); }
  });

  /* ---------- 시작: 문항 JSON 불러오기 ---------- */

  $('body').append('<input type="text" id="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">');

  $.ajax({ url: 'data/questions.json', dataType: 'json', cache: false })
    .done(function (data) {
      survey = data;
      var saved = load();
      if (saved) state = saved;
      if (location.hash === '#stats') { renderStats(); return; }
      renderIntro();
    })
    .fail(function () {
      $stage.html('<article class="qcard"><p class="empty">문항을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p></article>');
    });

})(jQuery);
