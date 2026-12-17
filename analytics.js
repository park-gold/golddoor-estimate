/* 현관중문금문 공통 분석 스크립트
   ─ GA4를 쓰려면 아래 GD_GA4_ID 에 측정 ID(G-XXXXXXXXXX)만 넣으면 바로 동작합니다.
   ─ ID가 비어 있어도 dataLayer에는 이벤트가 쌓이므로, 나중에 ID를 넣으면 그때부터 전송됩니다.
   ─ 기록하는 이벤트: quote_change(견적 계산), consult_submit(실측 신청), sms_click, talk_click,
     kakao_click, call_click, apt_view(단지 페이지 조회) */
window.GD_GA4_ID = '';
(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  var id = window.GD_GA4_ID;
  if (id) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', id, { anonymize_ip: true });
  }
  window.gdTrack = function (name, params) {
    var p = params || {};
    try {
      p.page_path = location.pathname;
      window.gtag('event', name, p);
    } catch (e) { /* 분석 실패가 화면 동작을 막지 않게 한다 */ }
  };
  /* tel: · 문자 · 카톡 · 톡톡 링크 클릭 자동 기록 */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) window.gdTrack('call_click', {});
    else if (h.indexOf('sms:') === 0) window.gdTrack('sms_click', {});
    else if (h.indexOf('pf.kakao.com') > -1) window.gdTrack('kakao_click', {});
    else if (h.indexOf('talk.naver.com') > -1) window.gdTrack('talk_click', {});
  }, true);
})();
