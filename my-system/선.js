// 선 긋기 — 보드 셋(내 시스템 · 로드맵 · 전체 지도)이 같이 쓴다. 엔진(원본 v1)은 고치지 않고, 엔진이 그린 선의 길만 이 쪽에서 다시 놓는다.
// 자: 나란한 선은 100% 크기에서 24px 넘게 떨어지고, 카드 · 글자 위로 지나가지 않고, 한 카드에 들어오는 자리를 나눈다. 선마다 한 낱말.
// 놓을 자리가 없는 선은 긋지 않는다 (붙여 그으면 무엇이 무엇인지 모른다). 그 이음은 옆 칸의 글에 그대로 있다.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.판선 = make(); })(typeof self !== 'undefined' ? self : this, function () {
  var 틈 = 25, 카드틈 = 9; // 나란한 선 사이 · 남의 카드와의 사이

  // 길찾기. 판 = { x, y, w, h, 글자: [네모] }, 카드 = { id: {x, y, w, h} }, 이음 = [[a, b, 말, 글자폭]]
  // → [{ i, 점: [[x, y] …], 말: {x, y, w, h} | null }] (못 놓은 것은 null)
  function 길찾기(판, 카드, 이음, 글높이) {
    var 모두 = Object.keys(카드).map(function (k) { return 카드[k]; }), 줄들 = [];
    모두.slice().sort(function (p, q) { return p.y - q.y; }).forEach(function (c) { // 같은 높이의 카드는 한 줄
      var r = 줄들[줄들.length - 1];
      if (r && c.y < r.b - 4) { r.t = Math.min(r.t, c.y); r.b = Math.max(r.b, c.y + c.h); } else 줄들.push({ t: c.y, b: c.y + c.h });
    });
    var 복도 = []; // 줄과 줄 사이의 빈 띠: 그 안에 24px 넘게 떨어진 가로길
    줄들.forEach(function (r, i) {
      var 아래 = i < 줄들.length - 1 ? 줄들[i + 1].t : 판.y + 판.h - 4, h = 아래 - r.b, n = Math.max(0, Math.floor((h - 26) / 틈) + 1), s = (h - (n - 1) * 틈) / 2, ys = [];
      for (var k = 0; k < n; k++) ys.push(r.b + s + k * 틈);
      ys.sort(function (p, q) { return Math.abs(p - r.b - h / 2) - Math.abs(q - r.b - h / 2); });
      복도.push({ t: r.b, b: 아래, ys: ys });
    });
    var 줄번호 = function (c) { for (var i = 0; i < 줄들.length; i++) if (c.y >= 줄들[i].t - 1 && c.y + c.h <= 줄들[i].b + 1) return i; return 0; };
    // 세로길: 카드 사이의 틈과 빈 칸, 왼쪽 · 오른쪽 가장자리
    var xs = {}, 왼 = Math.min.apply(null, 모두.map(function (c) { return c.x; })), 오 = Math.max.apply(null, 모두.map(function (c) { return c.x + c.w; }));
    [왼 - 13, 오 + 12].concat(모두.reduce(function (a, c) { return a.concat(c.x - 18, c.x + c.w + 18, c.x + c.w / 2); }, [])).forEach(function (x) { x = Math.round(x); if (x > 판.x + 6 && x < 판.x + 판.w - 6) xs[x] = 1; });
    xs = Object.keys(xs).map(Number);
    var 막힘기억 = {}, 세로막힘 = function (x, y0, y1, 뺄) {
      var t = Math.min(y0, y1), b = Math.max(y0, y1), 열쇠 = x + ',' + t + ',' + b + 뺄;
      if (열쇠 in 막힘기억) return 막힘기억[열쇠];
      return (막힘기억[열쇠] = 모두.concat(판.글자 || []).some(function (c) { return x > c.x - 카드틈 && x < c.x + c.w + 카드틈 && b > c.y - 2 && t < c.y + c.h + 2; }));
    };
    var 겹침 = function (a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; };
    var 마디 = function (p) { var s = []; for (var i = 1; i < p.length; i++) s.push([p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]]); return s; };
    var 마디네모 = function (s, m) { return { x: Math.min(s[0], s[2]) - m, y: Math.min(s[1], s[3]) - m, w: Math.abs(s[2] - s[0]) + 2 * m, h: Math.abs(s[3] - s[1]) + 2 * m }; };
    function 부딪침(p, 놓인) { // -1 = 못 씀, 아니면 건너는 수
      var n = 0, ss = 마디(p);
      for (var i = 0; i < ss.length; i++) {
        var s = ss[i], v = s[0] === s[2], a0 = Math.min(v ? s[1] : s[0], v ? s[3] : s[2]), a1 = Math.max(v ? s[1] : s[0], v ? s[3] : s[2]), c = v ? s[0] : s[1];
        for (var j = 0; j < 놓인.선.length; j++) {
          var q = 놓인.선[j], w = q[0] === q[2];
          if (v === w) {
            var b0 = Math.min(w ? q[1] : q[0], w ? q[3] : q[2]), b1 = Math.max(w ? q[1] : q[0], w ? q[3] : q[2]);
            if (Math.abs((w ? q[0] : q[1]) - c) < 틈 - .5 && Math.min(a1, b1) - Math.max(a0, b0) > -8) return -1;
          } else if (c > Math.min(v ? q[0] : q[1], v ? q[2] : q[3]) && c < Math.max(v ? q[0] : q[1], v ? q[2] : q[3]) && (v ? q[1] : q[0]) > a0 && (v ? q[1] : q[0]) < a1) n++;
        }
        var r = 마디네모(s, 3);
        for (var k = 0; k < 놓인.말.length; k++) if (겹침(r, 놓인.말[k])) return -1;
      }
      return n;
    }
    function 말자리(p, 폭, 놓인) { // 자기 선 위, 남의 선 · 카드 · 글자가 없는 곳
      var 후보 = [];
      마디(p).forEach(function (s) {
        var v = s[0] === s[2];
        if (!v) {
          var l = Math.min(s[0], s[2]), r = Math.max(s[0], s[2]), len = r - l;
          if (len > 폭 + 16) [.5, .35, .65, .2, .8].forEach(function (t) { var cx = Math.min(r - 폭 / 2 - 8, Math.max(l + 폭 / 2 + 8, l + len * t)); 후보.push({ x: cx - 폭 / 2, y: s[1] - 글높이 / 2, w: 폭, h: 글높이, 위: 1, 값: -len }); });
        } else 복도.forEach(function (g) {
          var t = Math.max(g.t, Math.min(s[1], s[3])), b = Math.min(g.b, Math.max(s[1], s[3]));
          if (b - t < 글높이) return;
          var y = (t + b) / 2 - 글높이 / 2;
          [[s[0] + 8, 0], [s[0] - 폭 - 8, 0]].forEach(function (q) { 후보.push({ x: q[0], y: y, w: 폭, h: 글높이, 위: q[1], 값: 0 }); });
        });
      });
      후보.sort(function (a, b) { return a.값 - b.값; });
      for (var i = 0; i < 후보.length; i++) {
        var h = 후보[i];
        if (h.x < 판.x + 6 || h.x + h.w > 판.x + 판.w - 6) continue;
        if (모두.concat(판.글자 || [], 놓인.말).some(function (c) { return 겹침(h, c); })) continue;
        if (놓인.선.some(function (s) { return 겹침(h, 마디네모(s, 3)); })) continue;
        if (마디(p).some(function (s) { return 겹침(h, 마디네모(s, 2)) && !(h.위 && s[1] === s[3] && Math.abs(s[1] - h.y - h.h / 2) < 1); })) continue;
        return h;
      }
      return null;
    }
    function 하나(e, 놓인) {
      var A = 카드[e[0]], B = 카드[e[1]], ra = 줄번호(A), rb = 줄번호(B), 좋음 = [], 폭 = e[3];
      var 문 = function (c) { var m = c.x + c.w / 2, o = [m]; for (var d = 26; m + d < c.x + c.w - 16; d += 26) o.push(m - d, m + d); return o; };
      var 넣 = function (p, 덤) {
        var q = [p[0]]; // 곧은 마디는 하나로
        for (var i = 1; i < p.length; i++) { var z = q[q.length - 1], n = p[i + 1]; if (p[i][0] === z[0] && p[i][1] === z[1]) continue; if (n && ((z[0] === p[i][0] && n[0] === z[0]) || (z[1] === p[i][1] && n[1] === z[1]))) continue; q.push(p[i]); }
        var l = 0; for (var k = 1; k < q.length; k++) l += Math.abs(q[k][0] - q[k - 1][0]) + Math.abs(q[k][1] - q[k - 1][1]);
        좋음.push({ p: q, c: l + (q.length - 2) * 70 + (덤 || 0) });
      };
      var 문a = 문(A), 문b = 문(B);
      // 나가는 쪽(아래 = ra번 복도, 위 = ra-1번 복도)과 들어오는 쪽
      [[ra, A.y + A.h], [ra - 1, A.y]].forEach(function (oa) {
        if (!복도[oa[0]]) return;
        [[rb, B.y + B.h], [rb - 1, B.y]].forEach(function (ob) {
          if (!복도[ob[0]]) return;
          if (oa[0] === ob[0]) {
            문a.forEach(function (xa) { if (xa > B.x + 16 && xa < B.x + B.w - 16 && ra !== rb) 넣([[xa, oa[1]], [xa, ob[1]]], -30); });
            복도[oa[0]].ys.forEach(function (y) { 문a.forEach(function (xa) { 문b.forEach(function (xb) { if (Math.abs(xa - xb) > 26) 넣([[xa, oa[1]], [xa, y], [xb, y], [xb, ob[1]]]); }); }); });
          } else {
            var 길 = xs.concat(문a, 문b);
            복도[oa[0]].ys.forEach(function (y1) { 복도[ob[0]].ys.forEach(function (y2) {
              길.forEach(function (x) {
                if (세로막힘(x, y1, y2, '')) return;
                문a.forEach(function (xa) { if (xa !== x && Math.abs(xa - x) < 26) return; 문b.forEach(function (xb) { if (xb !== x && Math.abs(xb - x) < 26) return; 넣([[xa, oa[1]], [xa, y1], [x, y1], [x, y2], [xb, y2], [xb, ob[1]]]); }); });
              });
            }); });
          }
        });
      });
      // 같은 줄 이웃: 옆으로 곧게 (말이 들어갈 만큼 넓을 때)
      if (ra === rb) {
        var 앞 = A.x < B.x, x0 = 앞 ? A.x + A.w : A.x, x1 = 앞 ? B.x : B.x + B.w, l = Math.min(x0, x1), r = Math.max(x0, x1);
        if (r - l > 폭 + 40 && !모두.some(function (c) { return c !== A && c !== B && c.y < A.y + A.h && c.y + c.h > A.y && c.x < r && c.x + c.w > l; })) [.5, .25, .75].forEach(function (t) { 넣([[x0, A.y + A.h * t], [x1, A.y + A.h * t]], -60); });
      }
      좋음.sort(function (p, q) { return p.c - q.c; });
      var 최고 = null;
      for (var i = 0; i < 좋음.length && i < 9000; i++) {
        var z = 좋음[i];
        if (최고 && z.c >= 최고.c) break;
        var n = 부딪침(z.p, 놓인);
        if (n < 0) continue;
        var c = z.c + n * 90;
        if (최고 && c >= 최고.c) continue;
        var m = e[2] ? 말자리(z.p, 폭, 놓인) : null;
        if (e[2] && !m) continue;
        최고 = { c: c, 점: z.p, 말: m };
      }
      return 최고;
    }
    // 짧은 것부터 놓고, 못 놓은 것을 앞으로 당겨 몇 번 다시 해 본다
    var 차례 = 이음.map(function (e, i) { return i; }).filter(function (i) { return 카드[이음[i][0]] && 카드[이음[i][1]]; }), 거리 = function (i) { var a = 카드[이음[i][0]], b = 카드[이음[i][1]]; return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }, 답 = null;
    차례.sort(function (p, q) { return 거리(p) - 거리(q); });
    for (var 번 = 0; 번 < 8; 번++) {
      var 놓인 = { 선: [], 말: [] }, 결과 = {}, 못 = [], 값 = 0;
      차례.forEach(function (i) {
        var r = 하나(이음[i], 놓인);
        if (!r) { 못.push(i); return; }
        결과[i] = r; 값 += r.c; 놓인.선 = 놓인.선.concat(마디(r.점)); if (r.말) 놓인.말.push(r.말);
      });
      if (!답 || 못.length < 답.못.length || (못.length === 답.못.length && 값 < 답.값)) 답 = { 결과: 결과, 못: 못, 값: 값 };
      if (!못.length) break;
      차례 = 못.concat(차례.filter(function (i) { return 못.indexOf(i) < 0; }));
    }
    return 이음.map(function (e, i) { var r = 답 && 답.결과[i]; return r ? { i: i, 점: r.점, 말: r.말 } : null; });
  }

  // 점 → path 의 d. 말이 선 위에 앉으면 그 자리만 선을 끊는다 (글자 밑으로 선이 지나가지 않게)
  function 길글(r) {
    var d = 'M' + r.점[0].join(' '), h = r.말 && r.말.위 ? r.말 : null;
    for (var i = 1; i < r.점.length; i++) {
      var a = r.점[i - 1], b = r.점[i];
      if (h && a[1] === b[1] && Math.abs(a[1] - h.y - h.h / 2) < 1 && Math.min(a[0], b[0]) <= h.x && Math.max(a[0], b[0]) >= h.x + h.w) { var 앞 = a[0] < b[0]; d += 'H' + (앞 ? h.x : h.x + h.w) + 'M' + (앞 ? h.x + h.w : h.x) + ' ' + a[1]; }
      d += a[0] === b[0] ? 'V' + b[1] : 'H' + b[0];
    }
    return d;
  }

  // ---- 브라우저: 엔진이 그린 path 에 길을 다시 준다. 쉬는 때 = B.lines 만, 카드를 누른 때 = 그 카드의 선만
  var 관계말 = { flow: '넘긴다', triggering: '이어진다', serving: '돕는다', access: '적는다', realization: '이룬다', association: '겹친다' };
  function 붙이기(B) {
    var edges = document.getElementById('edges'), world = document.getElementById('world'), board = world.parentElement, NS = 'http://www.w3.org/2000/svg';
    var num = function (d, k) { return parseFloat(d.style[k]) || 0; }, 네모 = function (d) { return { x: num(d, 'left'), y: num(d, 'top'), w: num(d, 'width'), h: num(d, 'height') }; };
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'layer'); svg.setAttribute('id', 'lineWords'); svg.setAttribute('aria-hidden', 'true'); world.appendChild(svg);
    var 판 = {}, 좁음 = document.documentElement.getAttribute('data-fit') === 'narrow';
    (B.frames || []).forEach(function (f) {
      var fr = document.querySelector('.fr[data-fid="' + f.id + '"]'); if (!fr) return;
      var r = 네모(fr), 카드 = {}, 요소 = document.querySelectorAll('.el.vw[data-fid="' + f.id + '"]');
      B.elements.filter(function (e) { return e.f === f.id; }).forEach(function (e, i) { 카드[e.id] = null; });
      [].forEach.call(요소, function (d) { var m = B.elements.filter(function (e) { return e.f === f.id && e.n === (d.querySelector('.vn') || {}).textContent.replace(/\u00A0/g, ' '); })[0]; if (m) { d.setAttribute('data-id', m.id); 카드[m.id] = 네모(d); } });
      Object.keys(카드).forEach(function (k) { if (!카드[k]) delete 카드[k]; });
      var 왼 = Math.min.apply(null, Object.keys(카드).map(function (k) { return 카드[k].x; }));
      r.글자 = [].map.call(fr.querySelectorAll('.vband'), function (b) { var s = b.querySelector('span'); return { x: r.x + num(b, 'left') + 12, y: r.y + num(b, 'top') + (num(b, 'height') - s.offsetHeight) / 2, w: Math.min(s.offsetWidth + 6, 왼 - r.x - num(b, 'left') - 34), h: s.offsetHeight }; }).filter(function (x) { return x.h > 4; });
      판[f.id] = { 판: r, 카드: 카드 };
    });
    var 글자 = 좁음 ? 19 : 18, 재는 = document.createElement('canvas').getContext('2d');
    function 긋기(목록) { // 목록 = [{ p: path, a, b, 말 }] — 창마다 한꺼번에 놓는다
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var 창 = {}, 못 = 0;
      목록.forEach(function (e) { var f = e.p.getAttribute('data-fid'); (창[f] = 창[f] || []).push(e); });
      Object.keys(창).forEach(function (f) {
        if (!판[f]) return;
        var 크기 = parseFloat(getComputedStyle(svg).getPropertyValue('--lw-' + f)) || parseFloat(getComputedStyle(svg).getPropertyValue('--lw')) || 글자;
        재는.font = '600 ' + 크기 + 'px ' + getComputedStyle(document.body).fontFamily;
        var 답 = 길찾기(판[f].판, 판[f].카드, 창[f].map(function (e) { return [e.a, e.b, e.말, Math.ceil(재는.measureText(e.말).width) + 12]; }), Math.ceil(크기 * 1.25));
        답.forEach(function (r, i) {
          var p = 창[f][i].p;
          p.classList.toggle('nolane', !r); if (!r) { 못++; return; }
          p.setAttribute('d', 길글(r));
          if (!r.말) return;
          var t = document.createElementNS(NS, 'text'); t.textContent = 창[f][i].말; t.setAttribute('x', r.말.x + r.말.w / 2); t.setAttribute('y', r.말.y + r.말.h / 2); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central'); t.style.fontSize = 크기 + 'px';
          svg.appendChild(t);
        });
      });
      svg.setAttribute('data-못', 못);
    }
    var 말표 = {}; (B.lines || []).concat(B.words || []).forEach(function (l) { 말표[l[0] + ' ' + l[1]] = l[2]; });
    var 선들 = [].map.call(edges.querySelectorAll('path.e.vw'), function (p) { var ab = p.getAttribute('data-ab').split(' '), R = B.relations[+p.getAttribute('data-i')] || []; return { p: p, a: ab[0], b: ab[1], 말: 말표[ab.join(' ')] || 관계말[R[2]] || '' }; });
    var 큰 = {}; (B.lines || []).forEach(function (l) { 큰[l[0] + ' ' + l[1]] = 1; });
    선들.forEach(function (e) { if (큰[e.a + ' ' + e.b]) e.p.classList.add('main'); });
    var 쉼 = 선들.filter(function (e) { return 큰[e.a + ' ' + e.b]; }), 앞 = null;
    function 다시() {
      var on = board.classList.contains('focus') ? 선들.filter(function (e) { return e.p.classList.contains('on'); }) : null, 열쇠 = on ? 'f' + on.map(function (e) { return e.p.getAttribute('data-i'); }).join() : '쉼';
      if (열쇠 === 앞) return; 앞 = 열쇠; 긋기(on || 쉼);
    }
    new MutationObserver(다시).observe(board, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(다시).observe(edges, { attributes: true, attributeFilter: ['class'], subtree: true });
    다시();
  }
  return { 길찾기: 길찾기, 길글: 길글, 붙이기: 붙이기, 틈: 틈 };
});
