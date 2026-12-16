/*
 * 온라인 설문 데모: 웹 프로그래머 지원자 육혜인 역량 평가 조사
 *
 * 구조
 * 1. 문항은 data/questions.json 에 두고 Ajax로 불러온다. 문항을 바꿀 때 코드는 고치지 않는다.
 * 2. 응답은 state.answers 에 모으고, 문항을 넘길 때마다 localStorage 에 저장한다(중간 저장).
 * 3. 다음 문항은 nextIndex() 가 정한다. showIf 조건이 맞지 않는 문항은 건너뛴다(분기).
 * 4. 결과는 영역별 점수 → 종합 점수 → 점수 구간별 레벨과 코멘트 순서로 만든다.
 */
(function ($) {
  'use strict';

  var STORAGE_KEY = 'gr_survey_v1';
  var survey = null;            // questions.json 내용
  var $stage = $('#stage');
  var chart = null;

  // 응답 상태. 이 객체만 저장하면 어디서든 이어서 응답할 수 있다.
  var state = {
    index: -1,        // 지금 보는 문항 번호 (-1 = 시작 화면)
    answers: {},      // { 문항ID: 응답 }
    history: [],      // 지나온 문항 번호 (이전 버튼용, 건너뛴 문항은 들어가지 않음)
    startedAt: null,  // 첫 문항 시작 시각
    finishedAt: null
  };

  /* ---------- 저장 ---------- */

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 사생활 보호 모드 등은 저장 없이 진행 */ }
  }

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved && saved.answers ? saved : null;
    } catch (e) { return null; }
  }

  function reset() {
    state = { index: -1, answers: {}, history: [], startedAt: null, finishedAt: null };
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  /* ---------- 분기 ---------- */

  // 문항의 showIf 조건을 지금까지의 응답과 비교한다.
  function isVisible(q) {
    var cond = q.showIf;
    if (!cond) return true;
    var ans = state.answers[cond.q];
    if (cond.in) return ans && cond.in.indexOf(ans.value) > -1;
    if (cond.minSelected) return ans && ans.values && ans.values.length >= cond.minSelected;
    return true;
  }

  // from 다음 문항부터 보여줄 수 있는 첫 문항을 찾는다. 없으면 -1(끝).
  function nextIndex(from) {
    for (var i = from + 1; i < survey.questions.length; i++) {
      if (isVisible(survey.questions[i])) return i;
    }
    return -1;
  }

  // 앞 문항에서 고른 보기만 이어받는다(pipeFrom).
  function pipedOptions(q) {
    var src = findQuestion(q.pipeFrom);
    var ans = state.answers[q.pipeFrom];
    if (!src || !ans) return [];
    return src.options.filter(function (o) { return ans.values.indexOf(o.value) > -1; })
      .map(function (o) {
        var label = o.other && ans.other ? '기타: ' + ans.other : o.label;
        return { value: o.value, label: label };
      });
  }

  function findQuestion(id) {
    for (var i = 0; i < survey.questions.length; i++) {
      if (survey.questions[i].id === id) return survey.questions[i];
    }
    return null;
  }

  /* ---------- 진행률 ---------- */

  function updateProgress() {
    var total = survey.questions.filter(isVisible).length;
    var done = state.history.length;
    var pct = state.index === -1 ? 0 : Math.round(done / total * 100);
    if (state.finishedAt) pct = 100;
    $('.progress-bar').css('width', pct + '%');
    $('.progress-text').text(state.index > -1 && !state.finishedAt ? (done + 1) + ' / ' + total : '');
  }

  /* ---------- 화면 그리기 ---------- */

  function esc(str) {
    return $('<div>').text(str == null ? '' : String(str)).html();
  }

  function renderIntro() {
    var saved = load();
    var html = '<section class="card intro">' +
      '<p class="lead">' + esc(survey.intro.lead) + '</p>' +
      '<ul class="intro-list">' + survey.intro.items.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<div class="btns">';
    if (saved && saved.index > -1 && !saved.finishedAt) {
      html += '<button type="button" class="btn btn-primary" data-act="resume">이어서 응답하기</button>' +
              '<button type="button" class="btn" data-act="restart">처음부터 다시</button>';
    } else {
      html += '<button type="button" class="btn btn-primary" data-act="start">설문 시작하기</button>';
    }
    html += '</div></section>';
    $stage.html(html);
    updateProgress();
  }

  function renderQuestion() {
    var q = survey.questions[state.index];
    var ans = state.answers[q.id] || {};
    var html = '<section class="card question" data-id="' + q.id + '">' +
      '<p class="q-section">' + esc(q.section) + '</p>' +
      '<h2 class="q-title" id="q-title">' + esc(q.title) + (q.required ? ' <span class="req" aria-label="필수">*</span>' : '') + '</h2>' +
      (q.desc ? '<p class="q-desc">' + esc(q.desc) + '</p>' : '') +
      (q.evidence ? renderEvidence(q.evidence) : '') +
      '<div class="q-body" role="group" aria-labelledby="q-title">' + renderBody(q, ans) + '</div>' +
      '<p class="q-error" role="alert"></p>' +
      '<div class="btns">' +
        (state.history.length ? '<button type="button" class="btn" data-act="prev">이전</button>' : '') +
        '<button type="button" class="btn btn-primary" data-act="next">' + (nextIndex(state.index) === -1 ? '응답 완료' : '다음') + '</button>' +
      '</div>' +
      '</section>';
    $stage.html(html).focus();
    updateProgress();
  }

  // 근거 카드: 요약은 모두에게, 기술 상세는 실무진 응답자에게만 (S1 응답에 따른 분기)
  function renderEvidence(ev) {
    var role = state.answers.S1 ? state.answers.S1.value : '';
    var html = '<div class="evidence">' +
      '<p class="ev-head">' + esc(ev.head) + '</p>' +
      (ev.image ? '<img class="ev-img" src="' + esc(ev.image) + '" alt="' + esc(ev.imageAlt || '') + '" loading="lazy">' : '') +
      '<ul class="ev-list">' + ev.summary.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    if (ev.detail && role === 'dev') {
      html += '<p class="ev-sub">기술 상세</p><ul class="ev-list ev-detail">' +
        ev.detail.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    } else if (ev.detail) {
      html += '<p class="ev-note">실무진으로 응답하시면 기술 상세가 함께 보입니다.</p>';
    }
    if (ev.link) {
      html += '<p class="ev-link"><a href="' + esc(ev.link.url) + '" target="_blank" rel="noopener">' + esc(ev.link.label) + '</a></p>';
    }
    return html + '</div>';
  }

  // 문항 유형별 입력 영역
  function renderBody(q, ans) {
    var name = 'q_' + q.id;
    switch (q.type) {
      case 'single': {
        var opts = q.pipeFrom ? pipedOptions(q) : q.options;
        return '<div class="opts">' + opts.map(function (o, i) {
          var id = name + '_' + i;
          var checked = ans.value === o.value ? ' checked' : '';
          return '<div class="opt"><input type="radio" id="' + id + '" name="' + name + '" value="' + esc(o.value) + '"' + checked + '>' +
            '<label for="' + id + '">' + esc(o.label) + '</label>' +
            (o.other ? otherInput(q, ans, ans.value === o.value) : '') + '</div>';
        }).join('') + '</div>';
      }
      case 'multi': {
        var values = ans.values || [];
        return '<div class="opts">' + q.options.map(function (o, i) {
          var id = name + '_' + i;
          var on = values.indexOf(o.value) > -1;
          return '<div class="opt"><input type="checkbox" id="' + id + '" name="' + name + '" value="' + esc(o.value) + '"' + (on ? ' checked' : '') + '>' +
            '<label for="' + id + '">' + esc(o.label) + '</label>' +
            (o.other ? otherInput(q, ans, on) : '') + '</div>';
        }).join('') + '</div><p class="count-note">' + values.length + ' / ' + q.max + '개 선택</p>';
      }
      case 'scale5':
        return renderScale(q, ans, name);
      case 'matrix': {
        var rowsAns = ans.rows || {};
        var head = '<tr><th scope="col">기술</th>' + q.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr>';
        var body = q.rows.map(function (r) {
          return '<tr><th scope="row"><span class="mx-label">' + esc(r.label) + '</span><span class="mx-note">' + esc(r.note) + '</span></th>' +
            q.cols.map(function (c, ci) {
              var v = ci + 1;
              var id = name + '_' + r.value + '_' + v;
              return '<td><input type="radio" id="' + id + '" name="' + name + '_' + r.value + '" value="' + v + '"' + (rowsAns[r.value] === v ? ' checked' : '') + '>' +
                '<label for="' + id + '"><span class="sr-only">' + esc(r.label) + ' ' + esc(c) + '</span></label></td>';
            }).join('') + '</tr>';
        }).join('');
        return '<div class="matrix-wrap"><table class="matrix"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
      }
      case 'text': {
        var text = ans.text || '';
        return '<textarea id="' + name + '" class="textarea" maxlength="' + q.maxLength + '" rows="4" placeholder="예: 우리 솔루션 언어를 모른다면 어떻게 적응하실 건가요?">' + esc(text) + '</textarea>' +
          '<p class="count-note"><span class="text-count">' + text.length + '</span> / ' + q.maxLength + '자</p>';
      }
    }
    return '';
  }

  /*
   * 5점 척도는 값(1~5)은 같고 보여주는 방식만 다르다. 문항 JSON 의 style 로 고른다.
   * cards: 번호와 문구가 든 카드 / circles: 크기가 다른 원 / slider: 막대형
   * numbers: 번호 버튼 한 줄 / list: 5지선다 목록
   */
  function renderScale(q, ans, name) {
    var labels = q.labels;
    var radio = function (v, inner, cls) {
      var id = name + '_' + v;
      return '<div class="' + cls + '"><input type="radio" id="' + id + '" name="' + name + '" value="' + v + '"' + (ans.value === v ? ' checked' : '') + '>' +
        '<label for="' + id + '">' + inner + '</label></div>';
    };
    switch (q.style) {
      case 'circles':
        return '<div class="scale-circles"><span class="sc-end sc-neg">' + esc(labels[0]) + '</span><div class="sc-row">' +
          labels.map(function (label, i) {
            return radio(i + 1, '<span class="sr-only">' + (i + 1) + '점 ' + esc(label) + '</span>', 'sc-item sc-' + (i + 1));
          }).join('') + '</div><span class="sc-end sc-pos">' + esc(labels[labels.length - 1]) + '</span></div>';
      case 'slider': {
        var val = ans.value || 3;
        return '<div class="scale-slider' + (ans.value ? ' is-touched' : '') + '">' +
          '<p class="sl-bubble" aria-hidden="true">' + (ans.value ? val + '점 ' + esc(labels[val - 1]) : '손잡이를 움직여 주세요') + '</p>' +
          '<input type="range" class="slider-input" min="1" max="5" step="1" value="' + val + '"' + (ans.value ? ' data-touched="1"' : '') +
          ' aria-label="' + esc(q.title) + '" aria-valuetext="' + val + '점 ' + esc(labels[val - 1]) + '" style="--pct:' + ((val - 1) * 25) + '%">' +
          '<div class="sl-ticks">' + labels.map(function (label, i) { return '<span>' + (i + 1) + '<br>' + esc(label) + '</span>'; }).join('') + '</div></div>';
      }
      case 'numbers':
        return '<div class="scale-numbers"><div class="sn-row">' +
          labels.map(function (label, i) {
            return radio(i + 1, '<span class="sn-num">' + (i + 1) + '</span><span class="sr-only">' + esc(label) + '</span>', 'sn-item');
          }).join('') + '</div><div class="sn-ends"><span>' + esc(labels[0]) + '</span><span>' + esc(labels[labels.length - 1]) + '</span></div></div>';
      case 'list':
        return '<div class="opts">' + labels.map(function (label, i) {
          return radio(i + 1, (i + 1) + '. ' + esc(label), 'opt');
        }).join('') + '</div>';
      default:
        return '<div class="scale">' + labels.map(function (label, i) {
          return radio(i + 1, '<span class="scale-num">' + (i + 1) + '</span><span class="scale-label">' + esc(label) + '</span>', 'scale-item');
        }).join('') + '</div>';
    }
  }

  function otherInput(q, ans, enabled) {
    return '<input type="text" class="other-input" maxlength="50" placeholder="직접 입력" value="' + esc(ans.other || '') + '"' + (enabled ? '' : ' disabled') + ' aria-label="기타 직접 입력">';
  }

  /* ---------- 응답 읽기와 검증 ---------- */

  // 지금 화면의 입력값을 응답 객체로 만든다.
  function readAnswer(q) {
    var name = 'q_' + q.id;
    var $card = $stage.find('.question');
    switch (q.type) {
      case 'single': {
        var $c = $card.find('input[name="' + name + '"]:checked');
        if (!$c.length) return null;
        var a = { value: $c.val() };
        var other = $c.closest('.opt').find('.other-input');
        if (other.length) a.other = $.trim(other.val());
        return a;
      }
      case 'multi': {
        var values = $card.find('input[name="' + name + '"]:checked').map(function () { return this.value; }).get();
        var m = { values: values };
        var $o = $card.find('.other-input:not(:disabled)');
        if ($o.length) m.other = $.trim($o.val());
        return values.length ? m : null;
      }
      case 'scale5': {
        // 막대형은 손잡이를 한 번이라도 움직였을 때만 응답으로 본다 (처음 위치는 기본값일 뿐)
        if (q.style === 'slider') {
          var $r = $card.find('.slider-input');
          return $r.attr('data-touched') ? { value: Number($r.val()) } : null;
        }
        var v = $card.find('input[name="' + name + '"]:checked').val();
        return v ? { value: Number(v) } : null;
      }
      case 'matrix': {
        var rows = {};
        q.rows.forEach(function (r) {
          var rv = $card.find('input[name="' + name + '_' + r.value + '"]:checked').val();
          if (rv) rows[r.value] = Number(rv);
        });
        return { rows: rows };
      }
      case 'text': {
        return { text: $.trim($card.find('textarea').val()) };
      }
    }
    return null;
  }

  // 필수 응답, 기타 입력, 표형 척도 빠진 행을 확인한다. 문제가 있으면 안내 문구를 돌려준다.
  function validate(q, a) {
    if (q.type === 'matrix') {
      var missing = q.rows.filter(function (r) { return !a.rows[r.value]; });
      if (q.required && missing.length) return { msg: missing[0].label + ' 행을 선택해 주세요.', focus: 'input[name="q_' + q.id + '_' + missing[0].value + '"]' };
      return null;
    }
    if (q.type === 'text') return null;
    if (q.required && !a) return { msg: '응답을 선택해 주세요.', focus: 'input:first' };
    if (a && a.other === '') return { msg: '기타 내용을 입력해 주세요.', focus: '.other-input:not(:disabled)' };
    return null;
  }

  /* ---------- 이동 ---------- */

  function goNext() {
    var q = survey.questions[state.index];
    var a = readAnswer(q);
    var err = validate(q, a);
    if (err) {
      $stage.find('.q-error').text(err.msg);
      $stage.find(err.focus).first().focus();
      return;
    }
    if (a) state.answers[q.id] = a; else delete state.answers[q.id];

    // 대상자가 아니면 조사를 끝낸다 (스크린 아웃)
    if (q.options) {
      var picked = q.options.filter(function (o) { return a && o.value === a.value; })[0];
      if (picked && picked.screenOut) { renderScreenOut(); return; }
    }

    // 앞 문항 응답이 바뀌어 더 이상 보이지 않게 된 문항의 응답은 지운다
    survey.questions.forEach(function (sq) { if (!isVisible(sq)) delete state.answers[sq.id]; });

    state.history.push(state.index);
    var next = nextIndex(state.index);
    if (next === -1) { finish(); return; }
    state.index = next;
    save();
    renderQuestion();
  }

  function goPrev() {
    if (!state.history.length) return;
    var q = survey.questions[state.index];
    var a = readAnswer(q);
    if (a) state.answers[q.id] = a;   // 고르던 값은 남겨 둔다
    state.index = state.history.pop();
    save();
    renderQuestion();
  }

  function finish() {
    state.finishedAt = Date.now();
    save();
    renderResult();
  }

  function renderScreenOut() {
    reset();
    $stage.html('<section class="card end">' +
      '<h2 class="q-title">들러 주셔서 감사합니다</h2>' +
      '<p class="lead">이 조사는 채용 담당자분들을 대상으로 합니다. 대상이 아닌 응답자는 여기서 조사가 끝나도록 만들었습니다.</p>' +
      '<p class="q-desc">설문 화면만 구경하고 싶으시면 처음으로 돌아가 다른 보기를 골라 보세요.</p>' +
      '<div class="btns"><button type="button" class="btn btn-primary" data-act="home">처음으로</button></div>' +
      '</section>').focus();
    $('.progress-bar').css('width', '0%');
    $('.progress-text').text('');
  }

  /* ---------- 결과 ---------- */

  // 영역별 점수(1~5)를 모은다. 척도 문항은 그 값, 표형 척도는 행 평균을 5점으로 환산한다.
  function areaScores() {
    var list = [];
    survey.questions.forEach(function (q) {
      var a = state.answers[q.id];
      if (!a) return;
      if (q.type === 'scale5') list.push({ area: q.area, score: a.value });
      if (q.type === 'matrix') {
        var vals = q.rows.map(function (r) { return a.rows[r.value]; });
        var avg = vals.reduce(function (s, v) { return s + v; }, 0) / vals.length;
        var on5 = 1 + (avg - 1) / (q.cols.length - 1) * 4;   // 3단계를 5점 기준으로
        list.push({ area: q.area, score: Math.round(on5 * 10) / 10 });
      }
    });
    return list;
  }

  // 1~5점 평균을 100점으로 바꾼다.
  function totalScore(scores) {
    if (!scores.length) return 0;
    var avg = scores.reduce(function (s, x) { return s + x.score; }, 0) / scores.length;
    return Math.round((avg - 1) / 4 * 100);
  }

  // 점수가 어느 구간에 드는지 찾아 그 구간의 레벨과 코멘트를 돌려준다.
  // 구간은 JSON 에 높은 점수부터 적어 두고, 처음으로 min 이상인 구간을 고른다.
  function findLevel(score) {
    for (var i = 0; i < survey.levels.length; i++) {
      if (score >= survey.levels[i].min) return survey.levels[i];
    }
    return survey.levels[survey.levels.length - 1];
  }

  // 불성실 응답 확인: 너무 빨리 끝냈거나, 척도를 모두 같은 값으로 찍은 경우
  function qualityFlags() {
    var flags = [];
    var sec = Math.round((state.finishedAt - state.startedAt) / 1000);
    if (sec < 40) flags.push('응답 시간이 ' + sec + '초로 짧습니다.');
    var scale = survey.questions.filter(function (q) { return q.type === 'scale5' && state.answers[q.id]; })
      .map(function (q) { return state.answers[q.id].value; });
    var mx = state.answers.B1 ? Object.keys(state.answers.B1.rows).map(function (k) { return state.answers.B1.rows[k]; }) : [];
    var same = function (arr) { return arr.length > 1 && arr.every(function (v) { return v === arr[0]; }); };
    if (same(scale) && same(mx)) flags.push('척도 문항을 모두 같은 값으로 응답했습니다.');
    return flags;
  }

  function renderResult() {
    var scores = areaScores();
    var total = totalScore(scores);
    var level = findLevel(total);
    var flags = qualityFlags();
    var html = '<section class="card result">' +
      '<p class="q-section">응답 결과</p>' +
      '<h2 class="q-title">종합 ' + total + '점, <strong class="level">' + esc(level.name) + '</strong></h2>' +
      '<p class="lead">' + esc(level.comment) + '</p>' +
      (flags.length ? '<div class="flag"><p class="flag-head">응답 품질 확인</p><ul>' + flags.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') +
        '</ul><p>실제 조사라면 이 응답은 검토 대상으로 분류하는 조건입니다.</p></div>' : '') +
      '<div class="chart-box"><canvas id="radar" aria-label="영역별 평가 점수 레이더 차트" role="img"></canvas></div>' +
      '<table class="sum-table"><caption>영역별 점수 (5점 만점)</caption><tbody>' +
        scores.map(function (s) { return '<tr><th scope="row">' + esc(s.area) + '</th><td>' + s.score + '</td></tr>'; }).join('') +
      '</tbody></table>' +
      '<div class="how"><p class="ev-sub">이 결과는 이렇게 계산했습니다</p><ul class="ev-list">' +
        '<li>영역별 5점 척도와 우대 기술 표의 평균을 100점으로 환산</li>' +
        '<li>점수가 어느 구간에 드는지 비교해 구간마다 정해 둔 레벨과 코멘트를 표시 (마이패스 웹테스트 진단검사 결과표에서 개발한 방식)</li>' +
        '<li>응답 시간과 같은 값 반복 응답으로 응답 품질 확인</li>' +
      '</ul></div>' +
      '<div class="btns">' +
        '<button type="button" class="btn" data-act="csv">내 응답 CSV로 받기</button>' +
        '<button type="button" class="btn" data-act="restart">다시 응답하기</button>' +
        (survey.contact.portfolio ? '<a class="btn" href="' + esc(survey.contact.portfolio) + '" target="_blank" rel="noopener">포트폴리오 상세 보기</a>' : '') +
        '<a class="btn btn-primary" href="mailto:' + esc(survey.contact.email) + '">이메일 보내기</a>' +
      '</div>' +
      '</section>';
    $stage.html(html).focus();
    updateProgress();
    drawRadar(scores);
  }

  function drawRadar(scores) {
    if (typeof Chart === 'undefined') return;
    if (chart) chart.destroy();
    chart = new Chart(document.getElementById('radar'), {
      type: 'radar',
      data: {
        labels: scores.map(function (s) { return s.area; }),
        datasets: [{ label: '평가 점수', data: scores.map(function (s) { return s.score; }),
          backgroundColor: 'rgba(29, 99, 237, .18)', borderColor: '#1d63ed', pointBackgroundColor: '#1d63ed' }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: false,
        scales: { r: { min: 0, max: 5, ticks: { stepSize: 1, backdropColor: 'transparent' } } },
        plugins: { legend: { display: false } }
      }
    });
  }

  // 응답을 엑셀에서 바로 열 수 있게 CSV로 내려받는다 (BOM 을 붙여 한글이 깨지지 않게)
  function downloadCsv() {
    var rows = [['문항ID', '문항', '응답']];
    survey.questions.forEach(function (q) {
      var a = state.answers[q.id];
      if (!a) return;
      var text = '';
      if (q.type === 'single') {
        var opts = q.pipeFrom ? pipedOptions(q) : q.options;
        var o = opts.filter(function (x) { return x.value === a.value; })[0];
        text = (o ? o.label : a.value) + (a.other ? ' (' + a.other + ')' : '');
      } else if (q.type === 'multi') {
        text = q.options.filter(function (x) { return a.values.indexOf(x.value) > -1; })
          .map(function (x) { return x.other && a.other ? '기타(' + a.other + ')' : x.label; }).join(' / ');
      } else if (q.type === 'scale5') {
        text = a.value + '점';
      } else if (q.type === 'matrix') {
        text = q.rows.map(function (r) { return r.label + '=' + q.cols[a.rows[r.value] - 1]; }).join(' / ');
      } else if (q.type === 'text') {
        text = a.text;
      }
      rows.push([q.id, q.title, text]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var $a = $('<a>', { href: url, download: 'survey_response.csv' }).appendTo('body');
    $a[0].click();
    $a.remove();
    URL.revokeObjectURL(url);
  }

  /* ---------- 이벤트 ---------- */

  $stage.on('click', '[data-act]', function () {
    switch ($(this).data('act')) {
      case 'start':
        state.startedAt = Date.now();
        state.index = nextIndex(-1);
        save();
        renderQuestion();
        break;
      case 'resume':
        state = load();
        renderQuestion();
        break;
      case 'restart':
        reset();
        renderIntro();
        break;
      case 'home':
        renderIntro();
        break;
      case 'next': goNext(); break;
      case 'prev': goPrev(); break;
      case 'csv': downloadCsv(); break;
    }
  });

  // 보기를 고르면 오류 문구를 지우고, '기타'를 고를 때만 입력칸을 연다
  $stage.on('change', '.opt input[type=radio], .opt input[type=checkbox]', function () {
    var changed = this;
    var $card = $stage.find('.question');
    $card.find('.q-error').text('');
    $card.find('.opt').each(function () {
      var $opt = $(this);
      var on = $opt.find('input[type=radio], input[type=checkbox]').prop('checked');
      var $other = $opt.find('.other-input');
      $other.prop('disabled', !on);
      // 방금 '기타'를 골랐다면 바로 입력할 수 있게 커서를 옮긴다
      if (on && $other.length && $.contains(this, changed)) $other.focus();
    });
  });

  // 복수 선택 최대 개수 제한
  $stage.on('change', '.opt input[type=checkbox]', function () {
    var q = survey.questions[state.index];
    var $checked = $stage.find('.opt input[type=checkbox]:checked');
    if (q.max && $checked.length > q.max) {
      this.checked = false;
      $(this).closest('.opt').find('.other-input').prop('disabled', true);
      $stage.find('.q-error').text('최대 ' + q.max + '개까지 고를 수 있습니다.');
    }
    $stage.find('.count-note').text($stage.find('.opt input[type=checkbox]:checked').length + ' / ' + q.max + '개 선택');
  });

  $stage.on('change', '.scale input, .scale-circles input, .scale-numbers input, .matrix input', function () { $stage.find('.q-error').text(''); });

  // 막대형 척도: 움직이면 말풍선 문구와 채워진 막대 길이를 바꾼다
  $stage.on('input change', '.slider-input', function () {
    var q = survey.questions[state.index];
    var v = Number(this.value);
    var text = v + '점 ' + q.labels[v - 1];
    $(this).attr({ 'data-touched': '1', 'aria-valuetext': text }).css('--pct', ((v - 1) * 25) + '%');
    $(this).closest('.scale-slider').addClass('is-touched').find('.sl-bubble').text(text);
    $stage.find('.q-error').text('');
  });

  $stage.on('input', '.textarea', function () {
    $stage.find('.text-count').text(this.value.length);
  });

  // 엔터로 다음 문항 (textarea 는 줄바꿈이라 제외)
  $stage.on('keydown', 'input', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); goNext(); }
  });

  /* ---------- 시작: 문항 JSON 불러오기 ---------- */

  $.ajax({ url: 'data/questions.json', dataType: 'json', cache: false })
    .done(function (data) {
      survey = data;
      document.title = data.title;
      var saved = load();
      if (saved && saved.finishedAt) { state = saved; renderResult(); return; }
      renderIntro();
    })
    .fail(function () {
      $stage.html('<section class="card"><p class="lead">문항을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p></section>');
    });

})(jQuery);
