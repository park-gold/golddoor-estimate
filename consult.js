/* 현관중문금문 — 무료 실측 신청 폼 (정적 페이지용)
   ─ 신청 내용을 구글시트에 기록하고 사장님께 메일로 바로 알립니다 (Google Apps Script 웹앱).
   ─ 현관 사진 1장은 브라우저에서 최대 1000px JPEG로 줄여 함께 보냅니다.
   ─ 사용법: 페이지에 <div id="consult" data-apt="단지명" data-open="1"></div> 를 두고 이 파일을 불러옵니다.
     data-open="1" 이면 펼친 상태로 시작합니다. */
(function () {
  var APPS_URL = 'https://script.google.com/macros/s/AKfycbze0FOvMS7ROe3DlN3G9AOy1YCrZnn4pFLzGc0WetEpbopSus27JfwI4nYOSmoOHJam/exec';
  var TEL = '010-3477-8204';
  var TEL_RAW = '01034778204';
  var KAKAO = 'https://pf.kakao.com/_GmyxaM';
  var DOORS = ['슬림3연동도어', '원슬라이딩도어', '스윙도어', '비대칭양개도어(유압)', '3연동자동문', '원슬라이딩자동문', '폴딩도어', '아직 정하지 못했습니다'];
  var PHOTO_MAX = 1000;      // 긴 변 기준 px
  var PHOTO_QUALITY = 0.75;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function track(n, p) { if (window.gdTrack) window.gdTrack(n, p); }

  function formHtml(apt, pre) {
    pre = pre || {};
    var opts = DOORS.map(function (d, i) {
      var sel = pre.door ? (pre.door === d) : (i === 0 && !apt);
      return '<option value="' + esc(d) + '"' + (sel ? ' selected' : '') + '>' + esc(d) + '</option>';
    }).join('');
    return '' +
      '<form class="cf" id="cfForm" novalidate>' +
        '<div class="cf-grid">' +
          '<label class="cf-field"><span>연락처 <b class="cf-req">필수</b></span>' +
            '<input type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="010-1234-5678" maxlength="20" required value="' + esc(pre.phone) + '">' +
          '</label>' +
          '<label class="cf-field"><span>성함 (선택)</span>' +
            '<input type="text" name="name" autocomplete="name" placeholder="예: 홍길동" maxlength="20" value="' + esc(pre.name) + '">' +
          '</label>' +
        '</div>' +
        '<label class="cf-field"><span>아파트 / 지역 <b class="cf-req">필수</b></span>' +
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
        '<div class="cf-field cf-photo-field">' +
          '<span>현관 사진 (선택 · 1장)</span>' +
          '<input type="file" name="photo" accept="image/*" id="cfPhoto" class="cf-file">' +
          '<label class="cf-photo-btn" for="cfPhoto"><b>📷 사진 올리기</b><i>현관 전체가 보이는 사진이면 충분해요</i></label>' +
          '<div class="cf-photo-prev" id="cfPhotoPrev"></div>' +
        '</div>' +
        '<label class="cf-agree"><input type="checkbox" name="agree" required>' +
          '<span>연락처·단지·사진을 <b>실측 상담 목적</b>으로만 사용하고, 상담이 끝나면 파기하는 데 동의합니다.</span>' +
        '</label>' +
        '<input type="text" name="hp" class="cf-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<p class="cf-err" id="cfErr" role="alert"></p>' +
        '<button type="submit" class="cf-submit" id="cfSubmit">📩 무료 실측 신청하기</button>' +
        '<p class="cf-note">신청 즉시 담당자에게 알림이 갑니다. 사진이 어려우면 사진 없이도 신청하실 수 있어요.<br>급하시면 <b>' + TEL + '</b>로 전화 주세요.</p>' +
      '</form>';
  }

  /* 사진 축소 (최대 1000px JPEG 0.75) */
  function compress(file, cb) {
    if (!file) return cb('', 'none');
    if (!/^image\//.test(file.type)) return cb('', 'type');
    if (file.size > 15 * 1024 * 1024) return cb('', 'big');
    var url;
    try { url = URL.createObjectURL(file); } catch (e) { return cb('', 'read'); }
    var img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var scale = Math.min(1, PHOTO_MAX / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        var cv = document.createElement('canvas');
        cv.width = cw; cv.height = ch;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        var data = cv.toDataURL('image/jpeg', PHOTO_QUALITY);
        URL.revokeObjectURL(url);
        cb(data.length > 900000 ? '' : data, data.length > 900000 ? 'big' : '');
      } catch (e) {
        try { URL.revokeObjectURL(url); } catch (e2) {}
        cb('', 'read');
      }
    };
    img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} cb('', 'read'); };
    img.src = url;
  }

  function doneHtml() {
    return '' +
      '<div class="cf-done" tabindex="-1">' +
        '<div class="cf-done-head"><b>✅ 접수 완료!</b>' +
          '<span>담당자가 확인 후 곧 연락드리겠습니다.</span></div>' +
        '<p class="cf-done-note">남겨 주신 번호로 연락드립니다. 사진을 보내 주셨다면 함께 확인하고 있습니다.</p>' +
        '<div class="cf-done-btns">' +
          '<a class="cf-b tel" href="tel:' + TEL_RAW + '">📞 ' + TEL + ' 바로 전화</a>' +
          '<a class="cf-b kakao" href="' + KAKAO + '" target="_blank" rel="noopener">💛 카카오톡 채널로 상담</a>' +
        '</div>' +
        '<button type="button" class="cf-again" id="cfAgain">신청 내용 수정해서 다시 보내기</button>' +
      '</div>';
  }

  function failHtml(msg) {
    return '' +
      '<div class="cf-done" tabindex="-1">' +
        '<div class="cf-done-head cf-done-warn"><b>전송이 잘 되지 않았습니다</b>' +
          '<span>' + esc(msg) + '</span></div>' +
        '<p class="cf-done-note">잠시 후 다시 눌러 주시거나, 아래 전화·카카오톡으로 연락 주시면 바로 도와드립니다.</p>' +
        '<div class="cf-done-btns">' +
          '<a class="cf-b sms" id="cfSms" href="#">✉️ 문자로 신청 내용 보내기</a>' +
          '<a class="cf-b tel" href="tel:' + TEL_RAW + '">📞 ' + TEL + ' 전화 상담</a>' +
          '<a class="cf-b kakao" href="' + KAKAO + '" target="_blank" rel="noopener">💛 카카오톡 채널로 상담</a>' +
        '</div>' +
        '<button type="button" class="cf-again" id="cfAgain">입력 내용 수정하기</button>' +
      '</div>';
  }

  function smsText(v) {
    var lines = ['[현관중문금문 무료 실측 신청]',
      '- 연락처: ' + v.phone,
      '- 단지/지역: ' + v.apt];
    if (v.name) lines.push('- 성함: ' + v.name);
    if (v.door) lines.push('- 희망 중문: ' + v.door);
    if (v.size) lines.push('- 사이즈: ' + v.size);
    if (v.price) lines.push('- 예상금액: ' + v.price);
    if (v.when) lines.push('- 희망 시기: ' + v.when);
    if (v.memo) lines.push('- 남기실 말: ' + v.memo);
    lines.push('', '무료 방문 실측과 상담을 신청합니다.');
    return lines.join('\n');
  }

  function mount() {
    var box = document.getElementById('consult');
    if (!box || box.getAttribute('data-ready') === '1') return;
    box.setAttribute('data-ready', '1');
    var apt = box.getAttribute('data-apt') || '';
    var startOpen = box.getAttribute('data-open') === '1' || location.hash === '#consult';
    var pre = window.GD_CONSULT_PREFILL || {};

    box.innerHTML = '' +
      '<div class="cf-card' + (startOpen ? ' open' : '') + '" id="cfCard">' +
        '<button type="button" class="cf-head" id="cfHead" aria-expanded="' + (startOpen ? 'true' : 'false') + '">' +
          '<span class="cf-head-t"><b>무료 실측·상담 신청</b><span>연락처만 있으면 됩니다 · 방문 실측 무료</span></span>' +
          '<span class="cf-head-arrow" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="cf-body">' + formHtml(apt || pre.apt || '', pre) + '</div>' +
      '</div>';

    var card = box.querySelector('#cfCard');
    var head = box.querySelector('#cfHead');
    head.addEventListener('click', function () {
      var willOpen = !card.classList.contains('open');
      card.classList.toggle('open', willOpen);
      head.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) track('consult_open', {});
    });

    bindForm(box.querySelector('#cfForm'), box);

    function bindForm(form, box) {
      if (!form) return;
      var photoData = '', photoName = '', photoState = 'none';
      var photoInput = form.querySelector('#cfPhoto');
      var prev = form.querySelector('#cfPhotoPrev');
      var field = form.querySelector('.cf-photo-field');

      function showPhoto(state, name) {
        field.classList.remove('is-loading', 'is-error', 'is-ok');
        if (state === 'loading') { field.classList.add('is-loading'); prev.innerHTML = '<em>사진 준비 중…</em>'; }
        else if (state === 'ok') { field.classList.add('is-ok'); prev.innerHTML = '<span>✅ 사진 첨부됨 <i>' + esc(name) + '</i></span><button type="button" class="cf-photo-del" id="cfPhotoDel">삭제</button>'; }
        else if (state === 'error') { field.classList.add('is-error'); prev.innerHTML = '<em>사진을 읽지 못했어요. 사진 없이 신청하셔도 됩니다.</em>'; }
        else { prev.innerHTML = ''; }
        var del = form.querySelector('#cfPhotoDel');
        if (del) del.addEventListener('click', function () {
          photoData = ''; photoName = ''; photoState = 'none';
          if (photoInput) photoInput.value = '';
          showPhoto('none', '');
        });
      }

      if (photoInput) photoInput.addEventListener('change', function () {
        var f = photoInput.files && photoInput.files[0];
        if (!f) { showPhoto('none', ''); return; }
        photoName = f.name || 'photo.jpg';
        photoState = 'loading';
        showPhoto('loading', '');
        compress(f, function (data, err) {
          if (data) { photoData = data; photoState = 'ok'; showPhoto('ok', photoName); }
          else { photoData = ''; photoState = 'error'; showPhoto('error', ''); }
        });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = form.elements;
        var v = {
          phone: (f.phone.value || '').trim(),
          name: (f.name.value || '').trim(),
          apt: (f.apt.value || '').trim(),
          door: f.door.value,
          when: (f.when.value || '').trim(),
          memo: (f.memo.value || '').trim(),
          size: form.getAttribute('data-size') || '',
          price: form.getAttribute('data-price') || ''
        };
        var err = box.querySelector('#cfErr');
        var digits = v.phone.replace(/[^0-9]/g, '');
        var msg = '';
        if (digits.length < 9 || digits.length > 11) msg = '연락처를 정확히 입력해 주세요 (예: 010-1234-5678).';
        else if (v.apt.length < 2) msg = '아파트 이름이나 지역을 입력해 주세요.';
        else if (!f.agree.checked) msg = '상담을 위해 개인정보 사용 동의에 체크해 주세요.';
        if (msg) {
          err.textContent = msg;
          err.style.display = 'block';
          return;
        }
        err.style.display = 'none';

        // 스팸 방지용 숨은 필드
        if ((f.hp.value || '') !== '') { showDone(); return; }

        var btn = form.querySelector('#cfSubmit');
        btn.disabled = true;
        btn.textContent = photoState === 'loading' ? '사진 준비 중…' : '신청 보내는 중…';

        function waitPhoto(cb) {
          if (photoState !== 'loading') return cb();
          var n = 0;
          var t = setInterval(function () {
            if (photoState !== 'loading' || ++n > 60) { clearInterval(t); cb(); }
          }, 100);
        }

        waitPhoto(function () {
          var payload = {
            name: v.name, phone: v.phone, apt: v.apt, door: v.door, when: v.when,
            memo: v.memo, size: v.size, price: v.price,
            photoBase64: photoData, photoName: photoData ? photoName : '',
            pageUrl: location.href
          };
          track('consult_submit', { apt: v.apt, door: v.door, photo: photoData ? 'y' : 'n' });

          fetch(APPS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
          }).then(function (r) {
            return r.json();
          }).then(function (j) {
            if (j && j.ok) showDone();
            else showFail('접수 저장에 문제가 있었습니다.', v);
          }).catch(function () {
            showFail('네트워크 응답을 받지 못했습니다.', v);
          });
        });

        function showDone() {
          var body = box.querySelector('.cf-body');
          body.innerHTML = doneHtml();
          var done = body.querySelector('.cf-done');
          if (done && done.focus) done.focus();
          if (done && done.scrollIntoView) done.scrollIntoView({ behavior: 'smooth', block: 'center' });
          try { localStorage.removeItem('gd_consult_last'); } catch (_) {}
          bindAgain(body, v);
        }

        function showFail(text, v) {
          var body = box.querySelector('.cf-body');
          body.innerHTML = failHtml(text);
          var sms = body.querySelector('#cfSms');
          if (sms) sms.setAttribute('href', 'sms:' + TEL_RAW + '?&body=' + encodeURIComponent(smsText(v)));
          var done = body.querySelector('.cf-done');
          if (done && done.focus) done.focus();
          bindAgain(body, v);
        }
      });

      function bindAgain(body, v) {
        var again = body.querySelector('#cfAgain');
        if (!again) return;
        again.addEventListener('click', function () {
          body.innerHTML = formHtml(v.apt, v);
          var f2 = body.querySelector('#cfForm');
          if (f2) {
            f2.elements.when.value = v.when || '';
            f2.elements.memo.value = v.memo || '';
            if (v.size) f2.setAttribute('data-size', v.size);
            if (v.price) f2.setAttribute('data-price', v.price);
          }
          bindForm(f2, box);
        });
      }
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
          if (prefill.size) f.setAttribute('data-size', prefill.size);
          if (prefill.price) f.setAttribute('data-price', prefill.price);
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
