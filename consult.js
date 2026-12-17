/* 현관중문금문 — 무료 실측·상담 신청 폼 (정적 페이지용)
   ─ 서버 없이 동작합니다. 신청 내용을 문자 앱에 채워 주고, 카톡·전화로 바로 이어집니다.
   ─ 사용법: 페이지에 <div id="consult" data-apt="단지명" data-open="1"></div> 를 두고 이 파일을 불러옵니다.
     data-open="1" 이면 펼친 상태로 시작합니다. */
(function () {
  var TEL = '010-3477-8204';
  var TEL_RAW = '01034778204';
  var KAKAO = 'https://pf.kakao.com/_GmyxaM';
  var DOORS = ['슬림3연동도어', '원슬라이딩도어', '스윙도어', '비대칭양개도어(유압)', '3연동자동문', '원슬라이딩자동문', '폴딩도어', '아직 정하지 못했습니다'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function track(n, p) { if (window.gdTrack) window.gdTrack(n, p); }

  function formHtml(apt) {
    var opts = DOORS.map(function (d, i) {
      return '<option value="' + esc(d) + '"' + (i === 0 && !apt ? ' selected' : '') + '>' + esc(d) + '</option>';
    }).join('');
    return '' +
      '<form class="cf" id="cfForm" novalidate>' +
        '<div class="cf-grid">' +
          '<label class="cf-field"><span>성함</span>' +
            '<input type="text" name="name" autocomplete="name" placeholder="예: 홍길동" maxlength="20" required>' +
          '</label>' +
          '<label class="cf-field"><span>연락처</span>' +
            '<input type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="010-1234-5678" maxlength="20" required>' +
          '</label>' +
        '</div>' +
        '<label class="cf-field"><span>아파트 / 지역</span>' +
          '<input type="text" name="apt" placeholder="예: 양주 옥정 ○○아파트 101동" maxlength="60" required value="' + esc(apt) + '">' +
        '</label>' +
        '<div class="cf-grid">' +
          '<label class="cf-field"><span>희망 중문 종류</span>' +
            '<select name="door">' + opts + '</select>' +
          '</label>' +
          '<label class="cf-field"><span>희망 시공 시기 (선택)</span>' +
            '<input type="text" name="when" placeholder="예: 이번 달 말 / 입주 전" maxlength="30">' +
          '</label>' +
        '</div>' +
        '<label class="cf-field"><span>남기실 말 (선택)</span>' +
          '<input type="text" name="memo" placeholder="예: 현관 폭이 넓어요 / 사진으로 먼저 보고 싶어요" maxlength="80">' +
        '</label>' +
        '<label class="cf-agree"><input type="checkbox" name="agree" required>' +
          '<span>성함·연락처·단지를 <b>상담과 실측 안내 목적</b>으로만 사용하고, 상담이 끝나면 파기하는 데 동의합니다.</span>' +
        '</label>' +
        '<p class="cf-err" id="cfErr" role="alert"></p>' +
        '<button type="submit" class="cf-submit">무료 실측·상담 신청하기</button>' +
        '<p class="cf-note">신청하면 <b>문자 앱에 신청 내용이 채워집니다.</b> 전송을 누르면 접수가 완료됩니다. 문자 전송이 어려우면 ' + TEL + '로 전화 주세요.</p>' +
      '</form>';
  }

  function buildText(v) {
    var lines = ['[현관중문금문 무료 실측·상담 신청]',
      '- 성함: ' + v.name,
      '- 연락처: ' + v.phone,
      '- 단지/지역: ' + v.apt,
      '- 희망 중문: ' + v.door];
    if (v.when) lines.push('- 희망 시기: ' + v.when);
    if (v.memo) lines.push('- 남기실 말: ' + v.memo);
    lines.push('', '무료 방문 실측과 상담을 신청합니다.');
    return lines.join('\n');
  }

  function doneHtml(text) {
    return '' +
      '<div class="cf-done" tabindex="-1">' +
        '<div class="cf-done-head"><b>신청 내용이 준비되었습니다</b><span>문자 앱에서 <b>전송</b>을 눌러 주세요</span></div>' +
        '<pre class="cf-preview" id="cfPreview">' + esc(text) + '</pre>' +
        '<div class="cf-done-btns">' +
          '<a class="cf-b sms" id="cfSms" href="sms:' + TEL_RAW + '?&amp;body=' + encodeURIComponent(text) + '">✉️ 문자로 신청 보내기</a>' +
          '<a class="cf-b kakao" href="' + KAKAO + '" target="_blank" rel="noopener">💛 카카오톡 채널로 상담</a>' +
          '<a class="cf-b tel" href="tel:' + TEL_RAW + '">📞 ' + TEL + ' 전화 상담</a>' +
          '<button type="button" class="cf-b copy" id="cfCopy">📋 신청 내용 복사</button>' +
        '</div>' +
        '<p class="cf-note">문자·카톡이 열리지 않는 환경(PC·일부 앱)이라면 위 전화번호로 연락 주시거나 신청 내용을 복사해 보내 주세요.</p>' +
        '<button type="button" class="cf-again" id="cfAgain">입력 내용 수정하기</button>' +
      '</div>';
  }

  function mount() {
    var box = document.getElementById('consult');
    if (!box || box.getAttribute('data-ready') === '1') return;
    box.setAttribute('data-ready', '1');
    var apt = box.getAttribute('data-apt') || '';
    var startOpen = box.getAttribute('data-open') === '1' || location.hash === '#consult';

    box.innerHTML = '' +
      '<div class="cf-card' + (startOpen ? ' open' : '') + '" id="cfCard">' +
        '<button type="button" class="cf-head" id="cfHead" aria-expanded="' + (startOpen ? 'true' : 'false') + '">' +
          '<span class="cf-head-t"><b>무료 실측·상담 신청</b><span>성함과 연락처만 있으면 됩니다 · 방문 실측 무료</span></span>' +
          '<span class="cf-head-arrow" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="cf-body">' + formHtml(apt) + '</div>' +
      '</div>';

    var card = box.querySelector('#cfCard');
    var head = box.querySelector('#cfHead');
    head.addEventListener('click', function () {
      var willOpen = !card.classList.contains('open');
      card.classList.toggle('open', willOpen);
      head.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) track('consult_open', {});
    });

    bindSubmit(box.querySelector('#cfForm'));

    function bindSubmit(form) {
      if (!form) return;
      form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var v = {
        name: (f.name.value || '').trim(),
        phone: (f.phone.value || '').trim(),
        apt: (f.apt.value || '').trim(),
        door: f.door.value,
        when: (f.when.value || '').trim(),
        memo: (f.memo.value || '').trim()
      };
      var err = box.querySelector('#cfErr');
      var digits = v.phone.replace(/[^0-9]/g, '');
      var msg = '';
      if (!v.name) msg = '성함을 입력해 주세요.';
      else if (digits.length < 9 || digits.length > 11) msg = '연락처를 정확히 입력해 주세요 (예: 010-1234-5678).';
      else if (v.apt.length < 2) msg = '아파트 이름이나 지역을 입력해 주세요.';
      else if (!f.agree.checked) msg = '상담을 위해 개인정보 사용 동의에 체크해 주세요.';
      if (msg) {
        err.textContent = msg;
        err.style.display = 'block';
        return;
      }
      err.style.display = 'none';

      var text = buildText(v);
      try { localStorage.setItem('gd_consult_last', JSON.stringify(v)); } catch (_) {}
      track('consult_submit', { apt: v.apt, door: v.door });

      var body = box.querySelector('.cf-body');
      body.innerHTML = doneHtml(text);
      var done = body.querySelector('.cf-done');
      if (done) done.focus();
      var copy = box.querySelector('#cfCopy');
      var preview = box.querySelector('#cfPreview');
      if (copy) copy.addEventListener('click', function () {
        var raw = preview.textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(raw).then(function () { copy.textContent = '✅ 복사되었습니다'; });
        else { copy.textContent = '길게 눌러 복사해 주세요'; }
      });
      var again = box.querySelector('#cfAgain');
      if (again) again.addEventListener('click', function () {
        body.innerHTML = formHtml(v.apt);
        var f2 = body.querySelector('#cfForm');
        if (f2) { f2.elements.name.value = v.name; f2.elements.phone.value = v.phone; f2.elements.when.value = v.when; f2.elements.memo.value = v.memo; }
        bindSubmit(f2);
      });

      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        setTimeout(function () { location.href = box.querySelector('#cfSms').getAttribute('href'); }, 350);
      }
      if (done && done.scrollIntoView) done.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    if (startOpen) track('consult_open', {});
  }

  /* 외부에서 열기/값 채우기 */
  window.GD_consult = {
    open: function (prefill) {
      var box = document.getElementById('consult');
      if (!box) return;
      var card = box.querySelector('#cfCard');
      if (card && !card.classList.contains('open')) {
        card.classList.add('open');
        var h = box.querySelector('#cfHead');
        if (h) h.setAttribute('aria-expanded', 'true');
        track('consult_open', { from: 'button' });
      }
      if (prefill) {
        var f = box.querySelector('#cfForm');
        if (f) {
          if (prefill.name && !f.elements.name.value) f.elements.name.value = prefill.name;
          if (prefill.phone && !f.elements.phone.value) f.elements.phone.value = prefill.phone;
          if (prefill.apt && !f.elements.apt.value) f.elements.apt.value = prefill.apt;
          if (prefill.door) {
            for (var i = 0; i < f.elements.door.options.length; i++) {
              if (f.elements.door.options[i].value === prefill.door) { f.elements.door.selectedIndex = i; break; }
            }
          }
        }
      }
      if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  function openFromHash() { if (location.hash === '#consult' && window.GD_consult) window.GD_consult.open(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(); openFromHash(); });
  else { mount(); openFromHash(); }
  window.addEventListener('hashchange', openFromHash);
})();
