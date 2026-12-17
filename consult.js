/* 현관중문금문 — 무료 실측 신청 (문자 바로 보내기)
   ─ 버튼 한 번으로 단지·중문·사이즈·옵션·예상견적·메모를 문자 본문으로 만들어 문자 앱을 엽니다.
   ─ Android: sms:01034778204?body=...   /   iOS: sms:01034778204&body=...
   ─ PC 등 문자 앱이 없는 환경: 본문을 클립보드에 복사하고 안내창을 띄웁니다.
   ─ 사용법: 페이지에 <div id="consult" data-apt="단지명" data-open="1"></div> 를 두고 이 파일을 불러옵니다. */
(function () {
  var TEL = '010-3477-8204';
  var TEL_RAW = '01034778204';
  var KAKAO = 'https://pf.kakao.com/_GmyxaM';
  var DOORS = ['슬림3연동도어', '원슬라이딩도어', '스윙도어', '비대칭양개도어(유압)', '3연동자동문', '원슬라이딩자동문', '폴딩도어', '아직 정하지 못했습니다'];
  var PHOTO_HINT = '현관 사진을 함께 첨부해 주시면 더 정확히 상담드립니다.';
  var lastBody = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function track(n, p) { if (window.gdTrack) window.gdTrack(n, p); }
  function isIOS() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1);
  }
  function isMobile() { return isIOS() || /Android/i.test(navigator.userAgent || ''); }
  function smsHref(body) {
    return 'sms:' + TEL_RAW + (isIOS() ? '&body=' : '?body=') + encodeURIComponent(body);
  }

  /* 문자 본문 조립 */
  function build(o) {
    o = o || {};
    var lines = ['[현관중문금문 실측 신청]'];
    if (o.apt) lines.push('· 단지: ' + o.apt);
    if (o.door) lines.push('· 중문: ' + o.door);
    if (o.size) lines.push('· 사이즈: ' + o.size);
    if (o.options) lines.push('· 옵션: ' + o.options);
    if (o.price) lines.push('· 예상 견적: ' + o.price + ' (부가세 별도)');
    if (o.memo) lines.push('· 메모: ' + o.memo);
    lines.push('', PHOTO_HINT);
    return lines.join('\n');
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (e) { reject(e); }
    });
  }

  /* ---------- 안내 시트 ---------- */
  function sheet() {
    var el = document.getElementById('gdSmsSheet');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'gdSmsSheet';
    el.className = 'gd-sms-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      '<div class="gd-sms-box">' +
        '<button type="button" class="gd-sms-x" data-gd-close aria-label="닫기">✕</button>' +
        '<b class="gd-sms-t" id="gdSmsTitle"></b>' +
        '<p class="gd-sms-p" id="gdSmsMsg"></p>' +
        '<pre class="gd-sms-pre" id="gdSmsPre"></pre>' +
        '<div class="gd-sms-btns">' +
          '<button type="button" class="gd-sms-copy" id="gdSmsCopy">📋 문자 내용 복사</button>' +
          '<a class="gd-sms-tel" href="tel:' + TEL_RAW + '">📞 ' + TEL + ' 전화 상담</a>' +
        '</div>' +
        '<a class="gd-sms-kakao" href="' + KAKAO + '" target="_blank" rel="noopener">💛 카카오톡 채널로 상담</a>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target === el || (e.target.getAttribute && e.target.getAttribute('data-gd-close') !== null)) hideSheet();
    });
    el.querySelector('#gdSmsCopy').addEventListener('click', function () {
      var btn = el.querySelector('#gdSmsCopy');
      copy(el.querySelector('#gdSmsPre').textContent).then(function () {
        btn.textContent = '✅ 복사되었습니다';
        setTimeout(function () { btn.textContent = '📋 문자 내용 복사'; }, 2200);
      }).catch(function () {
        btn.textContent = '길게 눌러 복사해 주세요';
      });
    });
    return el;
  }

  function showSheet(body, title, msg) {
    var el = sheet();
    el.querySelector('#gdSmsTitle').textContent = title;
    el.querySelector('#gdSmsMsg').textContent = msg;
    el.querySelector('#gdSmsPre').textContent = body;
    el.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    var x = el.querySelector('.gd-sms-x');
    if (x && x.focus) x.focus();
  }
  function hideSheet() {
    var el = document.getElementById('gdSmsSheet');
    if (el) el.classList.remove('on');
    document.documentElement.style.overflow = '';
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideSheet(); });

  /* 문자 앱 열기 */
  function send(o) {
    o = o || {};
    var body = build(o);
    lastBody = body;
    track('consult_sms', { apt: o.apt || '', door: o.door || '', mobile: isMobile() ? 'y' : 'n' });
    if (isMobile()) {
      showSheet(body, '문자 앱에서 전송을 눌러 주세요',
        '아래 내용이 문자로 채워집니다. 전송만 누르시면 접수됩니다. 현관 사진을 함께 첨부해 주세요.');
      try { location.href = smsHref(body); } catch (e) {}
    } else {
      copy(body).catch(function () {});
      showSheet(body, TEL + '로 아래 내용을 문자로 보내 주세요',
        '내용이 복사되었습니다. 휴대폰 문자 앱에 붙여넣어 보내 주시면 됩니다. 현관 사진도 함께 보내 주세요.');
    }
  }

  /* ---------- 신청 카드 ---------- */
  function formHtml(apt, pre) {
    pre = pre || {};
    var opts = DOORS.map(function (d, i) {
      var sel = pre.door ? (pre.door.indexOf(d) === 0) : (i === 0 && !apt);
      return '<option value="' + esc(d) + '"' + (sel ? ' selected' : '') + '>' + esc(d) + '</option>';
    }).join('');
    return '' +
      '<form class="cf" id="cfForm" novalidate>' +
        '<div class="cf-grid">' +
          '<label class="cf-field"><span>아파트 / 지역 <b class="cf-req">필수</b></span>' +
            '<input type="text" name="apt" placeholder="예: 양주 옥정 ○○아파트 101동" maxlength="60" required value="' + esc(apt) + '">' +
          '</label>' +
          '<label class="cf-field"><span>희망 중문 종류</span>' +
            '<select name="door">' + opts + '</select>' +
          '</label>' +
        '</div>' +
        '<label class="cf-field"><span>남기실 말 (선택)</span>' +
          '<input type="text" name="memo" placeholder="예: 현관 폭이 넓어요 / 입주 전에 하고 싶어요" maxlength="80" value="' + esc(pre.memo) + '">' +
        '</label>' +
        '<div class="cf-quote" id="cfQuote"></div>' +
        '<p class="cf-err" id="cfErr" role="alert"></p>' +
        '<button type="submit" class="cf-submit" id="cfSubmit">📱 문자로 바로 실측 신청하기</button>' +
        '<p class="cf-note">버튼을 누르면 <b>' + TEL + '</b>로 보낼 <b>문자 내용이 자동으로 채워집니다.</b> 전송만 누르시면 접수됩니다.<br>' +
          '<b>현관 사진을 함께 첨부</b>해 주시면 더 정확한 상담이 가능합니다.</p>' +
      '</form>';
  }

  function quoteHtml(q) {
    if (!q || (!q.door && !q.size && !q.price)) return '';
    var rows = [];
    if (q.door) rows.push(['중문', q.door]);
    if (q.size) rows.push(['사이즈', q.size]);
    if (q.options) rows.push(['옵션', q.options]);
    if (q.price) rows.push(['예상 견적', q.price]);
    return '<div class="cf-quote-t">문자에 함께 들어갈 내용</div>' + rows.map(function (r) {
      return '<div class="cf-quote-r"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
    }).join('');
  }

  function mount() {
    var box = document.getElementById('consult');
    if (!box || box.getAttribute('data-ready') === '1') return;
    box.setAttribute('data-ready', '1');
    var apt = box.getAttribute('data-apt') || '';
    var startOpen = box.getAttribute('data-open') === '1' || location.hash === '#consult';
    var pre = window.GD_CONSULT_PREFILL || {};
    var quote = window.GD_CONSULT_QUOTE || {};

    box.innerHTML =
      '<div class="cf-card' + (startOpen ? ' open' : '') + '" id="cfCard">' +
        '<button type="button" class="cf-head" id="cfHead" aria-expanded="' + (startOpen ? 'true' : 'false') + '">' +
          '<span class="cf-head-t"><b>무료 실측 신청</b><span>문자 한 통이면 끝 · 방문 실측 무료</span></span>' +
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

    bindForm(box, quote);

    if (startOpen) track('consult_open', {});
  }

  function bindForm(box, quote) {
    var form = box.querySelector('#cfForm');
    if (!form) return;
    var qBox = box.querySelector('#cfQuote');
    if (qBox) qBox.innerHTML = quote ? quoteHtml(quote) : '';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var apt = (f.apt.value || '').trim();
      var memo = (f.memo.value || '').trim();
      var err = box.querySelector('#cfErr');
      if (apt.length < 2) {
        err.textContent = '아파트 이름이나 지역을 입력해 주세요.';
        err.style.display = 'block';
        f.apt.focus();
        return;
      }
      err.style.display = 'none';
      send({
        apt: apt,
        door: f.door.value,
        size: quote.size || '',
        options: quote.options || '',
        price: quote.price || '',
        memo: memo
      });
    });
  }

  /* ---------- 공개 API ---------- */
  window.GD_sms = { build: build, send: send, copy: copy, href: smsHref, isIOS: isIOS };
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
      if (prefill && prefill.quote) {
        var qBox = box.querySelector('#cfQuote');
        if (qBox) qBox.innerHTML = quoteHtml(prefill.quote);
        var old = box.querySelector('#cfForm');
        if (old) {
          var clone = old.cloneNode(true);
          old.parentNode.replaceChild(clone, old);
          bindForm(box, prefill.quote);
        }
      }
      if (prefill) {
        var f = box.querySelector('#cfForm');
        if (f) {
          if (prefill.apt && !f.elements.apt.value) f.elements.apt.value = prefill.apt;
          if (prefill.memo && !f.elements.memo.value) f.elements.memo.value = prefill.memo;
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
