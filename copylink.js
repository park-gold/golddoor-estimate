/* 원터치 주소 복사
   data-copy-url 속성이 붙은 요소를 누르면 그 주소를 클립보드에 복사하고,
   1.5초 동안 '✅ 복사됨!'을 보여 준다.
   인앱 브라우저(카톡·네이버·인스타)와 구형 모바일을 위해 textarea + execCommand 폴백을 함께 둔다. */
(function () {
  var SHOW_MS = 1500;

  function absoluteUrl(raw) {
    try { return new URL(raw, window.location.href).href; } catch (e) { return raw; }
  }

  function closestCopyTarget(node) {
    while (node && node !== document.body) {
      if (node.nodeType === 1 && node.hasAttribute('data-copy-url')) return node;
      node = node.parentNode;
    }
    return null;
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (ta.setSelectionRange) ta.setSelectionRange(0, ta.value.length);
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function writeClipboard(text) {
    /* 최신 브라우저: navigator.clipboard (https·localhost 에서만 열린다) */
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return legacyCopy(text); }
      );
    }
    return Promise.resolve(legacyCopy(text));
  }

  function labelOf(el) {
    return el.querySelector('.cp-label') || el;
  }

  function showResult(el, ok) {
    if (!el.hasAttribute('data-cp-orig')) {
      el.setAttribute('data-cp-orig', el.innerHTML);
    }
    var label = labelOf(el);
    label.textContent = ok ? '✅ 복사됨!' : '⚠️ 복사 실패';
    el.classList.add(ok ? 'copied' : 'copyfail');
    if (el._cpTimer) clearTimeout(el._cpTimer);
    el._cpTimer = setTimeout(function () {
      el.innerHTML = el.getAttribute('data-cp-orig');
      el.classList.remove('copied', 'copyfail');
      el._cpTimer = null;
    }, SHOW_MS);
  }

  document.addEventListener('click', function (ev) {
    var el = closestCopyTarget(ev.target);
    if (!el) return;
    ev.preventDefault();
    var url = absoluteUrl(el.getAttribute('data-copy-url'));
    writeClipboard(url).then(function (ok) {
      if (!ok) {
        /* 둘 다 막힌 환경(오래된 인앱 브라우저): 주소를 직접 고를 수 있게 보여 준다 */
        try { window.prompt('주소를 길게 눌러 복사하세요', url); } catch (e) {}
      }
      showResult(el, ok);
    });
  }, false);
})();
