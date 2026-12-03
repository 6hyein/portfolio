/* 포트폴리오용 사본 보호 스크립트
   전 회사 랜딩페이지를 포트폴리오로 보여주기 위한 사본이라, 신청 폼이 어디로도 전송되지 않게 막는다.
   - 입력값 검증은 원래 코드대로 동작하고, 검증을 통과해 전송되려는 순간에만 막는다.
   - form.submit() 직접 호출, submit 이벤트, requestSubmit() 모두 막는다. */
(function () {
  var MSG = '포트폴리오용 사본이라 신청 내용은 전송되지 않습니다.';

  function block() {
    window.alert(MSG);
  }

  // 스크립트에서 form.submit()을 직접 부르는 경우
  HTMLFormElement.prototype.submit = block;
  if (HTMLFormElement.prototype.requestSubmit) {
    HTMLFormElement.prototype.requestSubmit = block;
  }

  // 전송 버튼으로 제출되는 경우: 원래 검증이 먼저 돌고(버블 단계), 통과했을 때만 막는다
  window.addEventListener('submit', function (e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    block();
  });
})();
