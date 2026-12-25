// 영어로 열 때 글 표(board-text.en.js)가 닿지 않는 글만 바꾼다: 눌러 보면 나오는 선의 말(선.js)과 위 띠의 「손볼 고리」 단추(판.js).
// 판.js 보다 먼저 읽는다 — 선.js 가 선의 말을 읽기 전에 넣어 두어야 한다. 모양은 건드리지 않는다.
(function () {
  var WORDS = { flow: 'passes on', triggering: 'leads to', serving: 'helps', access: 'writes', realization: 'fulfils', association: 'overlaps' };
  document.addEventListener('DOMContentLoaded', function () {
    var B = window.BOARD;
    if (document.documentElement.lang !== 'en' || !B) return;
    var named = {};
    (B.lines || []).forEach(function (l) { named[l[0] + ' ' + l[1]] = 1; });
    B.words = (B.relations || []).filter(function (r) { return !named[r[0] + ' ' + r[1]] && WORDS[r[2]]; }).map(function (r) { return [r[0], r[1], WORDS[r[2]]]; });
    setTimeout(function () { // 단추는 판.js 가 같은 때에 만든다 — 그 뒤에 글만 바꾼다
      var bt = document.getElementById('fixb'), X = window.BOARD_FIX, T = (window.BOARD_TEXT || {}).en || {};
      if (!bt || !X) return;
      var head = X.모두 ? 'All loops healthy' : X.수 + ' to fix';
      var names = (X.이름 || []).map(function (n) { return T[n] || n; }).join(' · ');
      var tail = [!X.모두 && X.재지않음 ? X.재지않음 + ' not measured' : '', (X.본날 || '').replace('본 날', 'as of')].filter(Boolean).join(' · ');
      var set = function (sel, text) { var d = bt.querySelector(sel); if (d) d.textContent = text; };
      set('b', head); set('.fx-n', names); set('.fx-d', tail);
      bt.setAttribute('aria-label', [head, names, tail].filter(Boolean).join(' · ') + ' — open the Maintenance window');
    }, 0);
  });
})();
