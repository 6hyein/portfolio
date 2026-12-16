/**
 * 지원자 역량 평가 조사: 응답 저장(doPost)과 집계(doGet ?action=stats)
 *
 * 구글 시트 > 확장 프로그램 > Apps Script 에 붙여 넣고 웹 앱으로 배포한다.
 * 설치 순서는 같은 폴더의 README.md 참고.
 */

var SHEET_NAME = 'responses';

// 시트 열 순서. KEYS 는 설문 JS 가 보내는 값의 이름, HEADERS 는 시트 첫 줄에 보일 이름
var KEYS = ['mode', 'role', 'Q2', 'Q3', 'Q4', 'Q5', 'html', 'css', 'jquery', 'ajax', 'js',
  'wants', 'wantsOther', 'first', 'final', 'comment', 'seconds', 'flags', 'total'];
var HEADERS = ['받은 시각', '응답 방식', '응답자 구분', 'Q2 웹테스트', 'Q3 정답 검수', 'Q4 운영과 데이터', 'Q5 새로 만들기',
  'HTML5', 'CSS3', 'jQuery', 'Ajax', 'JavaScript', 'Q7 더 듣고 싶은 경험', 'Q7 기타', 'Q8 가장 먼저', 'Q9 면접 의향',
  '한 줄 의견', '응답 시간(초)', '품질 확인', '종합 점수'];

var EXP = ['Q2', 'Q3', 'Q4', 'Q5'];
var TECH = ['html', 'css', 'jquery', 'ajax', 'js'];

// 값마다 받을 수 있는 형태. 정해진 값 밖이면 저장하지 않는다
var ALLOWED = {
  mode: ['step', 'all'],
  role: ['', 'dev', 'exec', 'hr', 'visit'],
  final: ['', 'yes', 'more', 'no']
};

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// 시트에서 =, +, -, @ 로 시작하는 글은 수식으로 실행될 수 있어 앞에 ' 를 붙인다
function safeText_(v, max) {
  var s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function score_(v, max) {
  var n = Number(v);
  return (n >= 1 && n <= max && Math.floor(n) === n) ? n : '';
}

/* ---------- 응답 저장 ---------- */

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }

  // 사람 눈에 안 보이는 칸에 값이 있으면 자동 입력으로 보고 저장하지 않는다 (성공처럼 응답)
  if (data.website) return json_({ ok: true });

  for (var key in ALLOWED) {
    if (ALLOWED[key].indexOf(String(data[key] == null ? '' : data[key])) === -1) return json_({ ok: false, error: 'bad_value' });
  }

  var row = [new Date()];
  KEYS.forEach(function (k) {
    var v = data[k];
    if (EXP.indexOf(k) > -1) row.push(score_(v, 5));
    else if (TECH.indexOf(k) > -1) row.push(score_(v, 3));
    else if (k === 'seconds' || k === 'total') row.push(Math.max(0, Math.min(100000, Number(v) || 0)));
    else if (k === 'comment') row.push(safeText_(v, 200));
    else if (k === 'wantsOther') row.push(safeText_(v, 50));
    else row.push(safeText_(v, 100));
  });

  // 동시에 여러 응답이 들어와도 한 줄씩 차례로 쓰게 잠근다
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    getSheet_().appendRow(row);
  } catch (err) {
    return json_({ ok: false, error: 'busy' });
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/* ---------- 집계 (주관식은 내보내지 않음) ---------- */

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== 'stats') return json_({ ok: false, error: 'unknown_action' });

  var sheet = getSheet_();
  var last = sheet.getLastRow();
  var out = { ok: true, count: 0, roles: {}, exp: {}, tech: {}, wants: {}, final: {} };
  if (last < 2) return json_(out);

  var rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var col = function (k) { return KEYS.indexOf(k) + 1; };   // 0번 열은 받은 시각
  var sum = {}, cnt = {};

  rows.forEach(function (r) {
    out.count++;
    var role = String(r[col('role')]);
    out.roles[role] = (out.roles[role] || 0) + 1;

    EXP.concat(TECH).forEach(function (k) {
      var v = Number(r[col(k)]);
      if (v > 0) { sum[k] = (sum[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; }
    });

    String(r[col('wants')]).split(',').forEach(function (w) {
      if (w) out.wants[w] = (out.wants[w] || 0) + 1;
    });

    var fin = String(r[col('final')]);
    if (fin) out.final[fin] = (out.final[fin] || 0) + 1;
  });

  var avg = function (k) { return cnt[k] ? Math.round(sum[k] / cnt[k] * 10) / 10 : 0; };
  EXP.forEach(function (k) { out.exp[k] = avg(k); });
  TECH.forEach(function (k) { out.tech[k] = avg(k); });
  return json_(out);
}
