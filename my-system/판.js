// 내 시스템 한 장 — 엔진(원본 v1)이 뜨기 앞뒤로 이 판에만 필요한 것을 한다. 글은 board-data.js(뽑는 도구가 씀)에만 있다.
(function (B, F) {
  if (!B || !F) return;
  var root = document.documentElement, low = innerHeight <= 500;
  var k = innerWidth <= 720 || low ? '좁음' : innerWidth < 1200 ? '가운데' : '넓음';
  root.setAttribute('data-fit', k === '좁음' ? 'narrow' : k === '가운데' ? 'mid' : 'wide');
  root.setAttribute('data-theme', 'light'); // 밝게 연다
  // 엔진은 글꼴을 바깥에서 부른다. 같은 이름표(abFont)가 이미 있으면 부르지 않으므로, 빈 이름표를 먼저 달아 바깥으로 아무것도 나가지 않게 한다
  var tag = document.createElement('meta'); tag.id = 'abFont'; document.head.appendChild(tag);
  // 엔진은 새로고침 때 보던 자리를 되살린다. 화면 크기가 달라졌으면 그 자리를 지워 새 화면에 맞춰 열리게 한다
  try {
    var now = innerWidth + 'x' + innerHeight;
    if (sessionStorage.getItem('my-system-size') !== now) history.replaceState(null, '', location.pathname + location.search + location.hash);
    sessionStorage.setItem('my-system-size', now);
  } catch (e) {}
  var f = F[k], PX = {};
  B.frames.forEach(function (x) { if (f) Object.assign(x, f.frames[x.id]); PX[x.id] = x.px || 25; });
  if (f) B.elements.forEach(function (e) { var at = f.at[e.id]; if (at) { e.row = at[0]; e.col = at[1]; if (at[2]) e.span = at[2]; else delete e.span; } });
  if (f && f.lines) B.lines = f.lines;
  // 좁은 화면: 첫 창을 다 넣으면 글자가 작아진다. 폭에 맞춰 맨 위부터 연다 (첫 창은 판의 0, 0 에 놓인다)
  if ((k === '좁음' || (f && f.위부터)) && !location.hash) {
    var first = B.frames.filter(function (x) { return x.id === B.start; })[0];
    if (first) { var k0 = Math.min(1.1, (innerWidth - 16) / first.w); B.at = { k: k0, x: (innerWidth - first.w * k0) / 2, y: 66 }; }
  }

  function after() {
    var world = document.getElementById('world'), edges = document.getElementById('edges'), board = world && world.parentElement;
    if (!world || !edges || !window.ArchiBoard) return;
    // 이름이 두 줄인 상자는 설명을 한 줄로 줄인다
    [].forEach.call(document.querySelectorAll('.el.vw'), function (d) {
      var n = d.querySelector('.vn');
      if (n && n.offsetHeight > parseFloat(getComputedStyle(n).lineHeight) * 1.5) d.classList.add('n2');
    });
    // 때 이름 (window.BOARD_HEADS = { 창, 지금, 칸: [[이름, 범위], …] }): 칸마다 맨 위에 적고, 「지금」 칸만 옅은 바탕을 깐다. 한 열 화면에서는 줄 이름에 때가 들어 있어 놓지 않는다
    var H = window.BOARD_HEADS, hf = H && B.frames.filter(function (x) { return x.id === H.창; })[0], hd = H && document.querySelector('.fr[data-fid="' + H.창 + '"]');
    if (hf && hd && hf.cols === H.칸.length) H.칸.forEach(function (c, i) {
      var cw = (hf.w - 174 - 24 - (hf.cols - 1) * 36) / hf.cols, x = 174 + i * (cw + 36), d = document.createElement('div'), s = document.createElement('small');
      if (i === H.지금) { var b = document.createElement('div'); b.className = 'thnow'; b.style.cssText = 'left:' + (x - 14) + 'px;width:' + (cw + 28) + 'px;top:58px;bottom:10px'; hd.appendChild(b); }
      d.className = 'tmh' + (i === H.지금 ? ' now' : ''); d.style.cssText = 'left:' + x + 'px;width:' + cw + 'px;top:58px'; d.textContent = c[0]; s.textContent = c[1]; d.appendChild(s); hd.appendChild(d);
    });

    // 선은 선.js 가 다시 놓는다: 나란한 선 24px 넘게, 카드 · 글자 위로 안 지나가게, 선마다 한 낱말. 처음에는 큰 흐름 선(B.lines)만, 나머지는 카드를 눌렀을 때 그 카드의 선만
    if (window.판선) 판선.붙이기(B);

    // 위 띠의 「손볼 고리 N」 단추 — 첫 화면에서 손볼 것의 수와 이름이 보이고, 누르면 유지보수 창이 열린다 (사람이 눌렀을 때만 판을 옮긴다)
    var X = window.BOARD_FIX, bar = document.querySelector('header.top'), gap = bar && bar.querySelector('.tb-sp');
    if (X && bar && B.frames.some(function (x) { return x.id === X.창; })) {
      var bt = document.createElement('button'), put = function (tag, cls, text) { var d = document.createElement(tag); if (cls) d.className = cls; d.textContent = text; bt.appendChild(d); };
      var head = X.모두 ? '고리 모두 멀쩡' : '손볼 고리 ' + X.수, names = (X.이름 || []).join(' · '), tail = [!X.모두 && X.재지않음 ? '재지 않음 ' + X.재지않음 : '', X.본날 || ''].filter(Boolean).join(' · ');
      bt.type = 'button'; bt.id = 'fixb'; bt.className = 'tb-b fixb' + (X.수 ? ' todo' : '');
      put('b', '', head); if (names) put('span', 'fx-n', names); if (tail) put('small', 'fx-d', tail);
      bt.setAttribute('aria-label', [head, names, tail].filter(Boolean).join(' · ') + ' — 유지보수 창 열기');
      bt.addEventListener('click', function () { ArchiBoard.openFrame(X.창); });
      bar.insertBefore(bt, gap || null);
    }

    // 창을 골라 열 때(창 고르기 · 앞뒤 창): 엔진이 창을 통째로 넣으면 글자가 작아지는 긴 창은, 이름이 18px로 읽히는 크기로 위에서부터 연다.
    // 상자를 눌렀을 때는 아무것도 옮기지 않는다 (엔진의 still).
    var lastDown = null;
    addEventListener('pointerdown', function (ev) { lastDown = ev.target; }, true);
    addEventListener('keydown', function () { lastDown = null; }, true);
    var wheel = function (dx, dy) { board.dispatchEvent(new WheelEvent('wheel', { deltaX: dx, deltaY: dy, bubbles: true, cancelable: true })); };
    var scaleNow = function () { var m = /scale\(([\d.]+)\)/.exec(world.style.transform); return m ? +m[1] : 1; };
    function readable(fr) {
      if (lastDown && lastDown.closest && lastDown.closest('.el,.panel,#els')) return;
      var fw = fr.offsetWidth, fh = fr.offsetHeight, W = board.clientWidth, H = board.clientHeight;
      var top = 66, bottom = innerWidth > 720 ? 84 : 64, need = 18.2 / (PX[fr.getAttribute('data-fid')] || 25);
      var fit = Math.min((W - 56) / fw, (H - top - bottom - 16) / fh);
      if (fit >= need) return; // 통째로 넣어도 읽힌다 — 엔진이 여는 대로 둔다
      var kk = Math.min((W - 16) / fw, Math.max(need, 0.75));
      wheel(0, 0); // 엔진이 날아가던 것을 멈춘다
      ArchiBoard.zoom(kk / scaleNow());
      var r = fr.getBoundingClientRect(), b0 = board.getBoundingClientRect();
      wheel(r.left - b0.left - (W - r.width) / 2, r.top - b0.top - top);
    }
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        var d = m.target;
        if (d.classList && d.classList.contains('fr') && d.classList.contains('op') && !/\bop\b/.test(m.oldValue || '')) readable(d);
      });
    }).observe(document.getElementById('frames'), { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', after); else setTimeout(after, 0);
})(window.BOARD, window.BOARD_FIT);
