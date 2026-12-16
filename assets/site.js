// gamercross 사이트: 폰 메뉴 · 작품 거르기 · 크게 보기 · 조용히 드러나기 · 첫 문장 낱말 바꾸기 · 움직이는 그림
// 위 메뉴(폰 메뉴 펼침)와 지금 쪽 표시는 로드맵도 같이 쓴다: <body data-page="roadmap">
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 영어판(<html lang="en">)이 쓰는 글. 한국어 쪽은 그대로, 영어 쪽만 이 낱말을 쓴다.
const EN = document.documentElement.lang === 'en';
const L = EN
  ? { menu: 'Menu', close: 'Close', all: 'All', n: (name, n) => `${name}, ${n}`, allN: n => `All ${n} works`, kindN: (k, n) => `${k}: ${n}`, yt: t => `${t}, watch on YouTube`, zoom: t => `${t}, view larger`, open: name => `Open ${name}`, work: t => `${t} project page`, play: 'Play video', pause: 'Pause video', swap: ['a dream', 'a star'], metaCut: /^Gyeongsang LoL Cup #1 · /, value: 'Why it matters', basis: 'Standard' }
  : { menu: '메뉴', close: '닫기', all: '전체', n: (name, n) => `${name} ${n}개`, allN: n => `작품 ${n}개 모두`, kindN: (k, n) => `${k} ${n}개`, yt: t => `${t}, 유튜브에서 보기`, zoom: t => `${t}, 크게 보기`, open: name => `${name} 열기`, work: t => `${t} 작품 쪽`, play: '영상 재생', pause: '영상 멈추기', swap: ['하나의 꿈이', '하나의 별이'], metaCut: /^경상롤드컵 제1회 · /, value: '가치', basis: '기준' };

// 한국어 ↔ English: 지금 쪽의 다른 말 판으로 간다. /x/ ↔ /en/x/, 로드맵은 /career-roadmap/x/ ↔ /career-roadmap/en/x/
// (header의 <a data-lang-link>. 로드맵도 같은 header를 쓰면 이 규칙을 그대로 따른다)
(() => {
  const a = document.querySelector('a[data-lang-link]');
  if (!a) return;
  const p = location.pathname, base = p.startsWith('/career-roadmap/') ? '/career-roadmap/' : '/', rest = p.slice(base.length);
  a.href = (rest === 'en' || rest.startsWith('en/') ? base + rest.replace(/^en\/?/, '') : base + 'en/' + rest) + location.hash;
})();

// 수상: works.js의 AWARDS 한 곳에서 말을 만든다. 첫 장 작품 칸 · 수상 구역 · 작품 쪽이 같은 말을 쓴다
const award = {
  all: id => (window.AWARDS || []).filter(a => a.work === id),
  of: (id, n = 0) => award.all(id)[n],
  day: d => d.replace(/-/g, '.'),
  head: a => `${AWARD_SCOPES[a.scope]} · ${a.rank}`,
  where: a => `${a.name}${EN ? ' ' : ''}(${a.host}, ${award.day(a.date)})`,
  line: a => `${award.head(a)} — ${award.where(a)}`,
};

// 위 메뉴: 지금 쪽 표시 + 폰에서 메뉴 단추로 펼치기 (Esc로 닫고 단추로 초점이 돌아온다)
(() => {
  const page = document.body.dataset.page;
  document.querySelectorAll('.menu a[data-nav]').forEach(a => { if (a.dataset.nav === page) a.setAttribute('aria-current', a.pathname === location.pathname && !a.hash ? 'page' : 'true'); });
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('site-menu');
  if (!btn || !menu) return;
  const set = open => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('is-open', open); btn.querySelector('.t').textContent = open ? L.close : L.menu; };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
  matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches) set(false); });
})();

// 작품 그리기 (works.js의 한 줄 = 작품 하나)
(() => {
  const list = document.querySelector('[data-works]');
  if (!list || !window.WORKS) return;
  const scope = list.dataset.works;            // home | design
  const kinds = list.dataset.kinds.split(',');
  const hasPic = w => !!(w.img || w.pair);
  const items = WORKS.filter(w => kinds.includes(w.kind) && (scope !== 'home' || w.home) && (scope !== 'design' || w.design !== false))
    .sort((x, y) => kinds.indexOf(x.kind) - kinds.indexOf(y.kind) || hasPic(y) - hasPic(x));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const pic = w => {
    const box = el('div', 'pic');
    if (w.pair) {
      box.classList.add('pair');
      w.pair.forEach(([src, alt]) => { const im = new Image(w.w, w.h); im.src = src; im.alt = alt; im.loading = 'lazy'; im.decoding = 'async'; box.append(im); });
    } else if (w.img) {
      const im = new Image(w.w, w.h); im.src = w.img; if (w.srcset) { im.srcset = w.srcset; im.sizes = '(max-width: 760px) 92vw, 46vw'; }
      im.alt = w.alt || ''; im.loading = 'lazy'; im.decoding = 'async'; box.append(im);
      if (w.dark) box.classList.add('dark');   // 어두운 결로 찍은 보드 그림: site.css가 밝기를 뒤집어 보인다
    }
    return box;
  };
  items.forEach(w => {
    const li = el('li', `work k-${w.kind}${hasPic(w) ? '' : ' noimg'}${w.kind === 'video' && w.href ? ' own' : ''}`); li.dataset.kind = w.kind;
    if (w.anchor) li.id = w.anchor;   // 옛 주소의 #floe · #dotci · #minimall
    const h = el('h3'); const a = el('a', null, w.title);
    if (w.kind === 'video' && !w.href) { a.href = `https://www.youtube.com/watch?v=${w.yt}`; a.rel = 'noopener'; }
    else if (w.kind === 'graphic') { a.href = w.big; a.dataset.zoom = w.id; }
    else a.href = w.href;
    // 그림도 같은 곳으로 가는 길(키보드 · 화면 읽기 도구는 제목 링크 하나만 만난다)
    const pa = el('a', 'pic-a'); pa.href = a.href; pa.tabIndex = -1; pa.setAttribute('aria-hidden', 'true');
    if (a.dataset.zoom) pa.dataset.zoom = w.id; if (a.rel) pa.rel = a.rel;
    // 그림 없는 영상(얼굴이 또렷한 썸네일)은 빈 재생 칸 대신 글 한 줄로 둔다
    if (hasPic(w)) { pa.append(pic(w)); li.append(pa); }
    h.append(a); li.append(h);
    if (w.line) li.append(el('p', 'line', w.line));
    // 디자인 쪽: 기준이 적힌 작품은 가치 · 기준을 진행표 두 줄로(작품 쪽 "한눈에"와 같은 꼴). 기준이 없으면 가치 한 줄 그대로
    if (scope === 'design' && w.basis) {
      const dl = el('dl', 'kv cue crit');
      [[L.value, w.value], [L.basis, w.basis]].forEach(([k, t]) => { if (!t) return; const d = el('div'); d.append(el('dt', null, k), el('dd', null, t)); dl.append(d); });
      li.append(dl);
    } else if (w.value) li.append(el('p', 'value', w.value));
    // 메타는 한 줄: 해 · 맡은 일만. 어디로 가는지는 링크 이름(화면 읽기 도구)에 둔다
    if (w.kind === 'video' && !w.href) a.setAttribute('aria-label', L.yt(w.title));
    if (w.kind === 'graphic') a.setAttribute('aria-label', L.zoom(w.title));
    award.all(w.id).forEach(aw => li.append(el('p', 'award', award.head(aw))));
    const metaText = w.kind === 'video' && !w.href ? '' : (w.meta || '').replace(L.metaCut, '');
    if (metaText) li.append(el('p', 'meta', metaText));
    list.append(li);
  });
  // 디자인 쪽: 갈래마다 마지막 줄이 비지 않게 남은 칸을 나눠 넓힌다 (영상 네 칸씩).
  // 그래픽은 두 칸씩, 하나가 남으면 마지막 셋을 세 칸 줄로(하나만 화면 너비로 늘리지 않는다)
  if (list.classList.contains("wide")) {
    const per = { graphic: 2, video: 4 };
    kinds.forEach(k => {
      const row = per[k]; if (!row) return;
      const lis = [...list.querySelectorAll(`.work.k-${k}:not(.noimg)`)]; const r = lis.length % row;
      // 하나만 남으면 마지막 셋을 세 칸 줄로, 그 앞에 남는 것도 나눠 채운다(작은 썸네일 하나가 화면 너비로 늘지 않게)
      if (r === 1 && lis.length >= 3) {
        lis.slice(-3).forEach(li => li.classList.add('fill-3'));
        const rest = lis.slice(0, -3), r2 = rest.length % row;
        if (r2) rest.slice(-r2).forEach(li => li.classList.add(`fill-${r2}`));
        return;
      }
      if (r) lis.slice(-r).forEach(li => li.classList.add(`fill-${r}`));
    });
  }
  // 첫 장: 작품 쪽이 있는 영상(그림 없음) 앞의 칸이 반 줄만 차 있으면 그 옆 반 줄에 놓는다(빈 반 줄이 남지 않게).
  // 넓은 화면은 개발 6칸 · 나머지 3칸, 1080px 아래는 모두 6칸이라 따로 센다
  if (scope === 'home') {
    const own = list.querySelector('.work.k-video.own');
    const before = items.slice(0, items.findIndex(w => w.kind === 'video' && w.href));
    if (own && before.reduce((n, w) => n + (w.kind === 'dev' ? 6 : 3), 0) % 12 === 6) own.classList.add('half');
    if (own && before.length % 2 === 1) own.classList.add('half-m');
  }
  // 그려진 뒤 옛 주소의 # 자리로 옮겨 간다
  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t && list.contains(t)) requestAnimationFrame(() => t.scrollIntoView()); }

  // 거르기 단추 묶음: aria-pressed, 화면 읽기 도구에는 몇 개가 보이는지 알린다
  const bar = document.querySelector('[data-filter]');
  const count = document.querySelector('[data-count]');
  if (!bar) return;
  const groups = [['all', L.all, items.length], ...kinds.map(k => [k, KINDS[k], items.filter(w => w.kind === k).length])].filter(g => g[2] > 0);
  const btns = groups.map(([k, name, n]) => {
    const b = el('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', k === 'all');
    b.append(name); const s = el('span', 'n', String(n)); s.setAttribute('aria-hidden', 'true'); b.append(s);
    b.setAttribute('aria-label', L.n(name, n));
    bar.append(b); return b;
  });
  const apply = k => {
    // 쓰기를 모두 한 뒤 한 번만 읽고(reflow 한 번), 다시 떠오르기를 붙인다
    const lis = [...list.querySelectorAll('.work')];
    const on = lis.filter(li => k === 'all' || li.dataset.kind === k);
    lis.forEach(li => { li.hidden = !on.includes(li); li.classList.remove('enter'); li.style.animationDelay = ''; });
    if (!reduce) { void list.offsetWidth; on.forEach(li => li.classList.add('enter')); }
    const shown = on.length;
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    if (count) count.textContent = k === 'all' ? L.allN(shown) : L.kindN(KINDS[k], shown);
  };
  btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.k)));
  // 처음 보일 때 작품마다 한 번 떠오르기 (차례로 70ms씩)
  if (!reduce && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const li = e.target; li.style.animationDelay = (([...list.children].indexOf(li) % 4) * 70) + 'ms'; li.classList.add('enter'); seen.unobserve(li); } }), { rootMargin: '0px 0px -8% 0px' });
    list.querySelectorAll('.work').forEach(li => seen.observe(li));
  }
  if (count) count.textContent = L.allN(items.length);
})();

// 작품 쪽 "직접 열어 보기": works.js의 links 한 곳에서 그린다. 주소가 빈 것은 내보내지 않고, 하나도 없으면 구역을 숨긴다.
// 남의 채널이라 rel="me"는 붙이지 않는다.
(() => {
  const ul = document.querySelector('[data-links]');
  if (!ul || !window.WORKS) return;
  const w = WORKS.find(x => x.id === ul.dataset.links);
  const links = ((w && w.links) || []).filter(l => l.url);
  // 머리의 첫 단추는 첫 주소로 간다. 주소가 없으면 단추를 지운다
  const first = document.querySelector(`[data-link-first="${ul.dataset.links}"]`);
  if (first) { if (links.length) { first.href = links[0].url; first.rel = 'noopener'; first.textContent = L.open(links[0].name); } else first.remove(); }
  if (!links.length) { const sec = ul.closest('section'); if (sec) sec.hidden = true; return; }
  links.forEach(l => {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
    a.href = l.url; a.rel = 'noopener'; b.textContent = l.name; s.textContent = l.label;
    a.append(b, s); li.append(a); ul.append(li);
  });
})();

// 첫 장 "수상": 교내상 · 대외수상 두 목록 (<ul data-awards="in|out">), 이른 날짜부터. 줄마다 날짜 · 등위 · 대회 · 주최 · 쓴 작품
(() => {
  document.querySelectorAll('[data-awards]').forEach(ul => {
    const items = (window.AWARDS || []).filter(a => a.scope === ul.dataset.awards).sort((x, y) => x.date.localeCompare(y.date));
    if (!items.length) { const g = ul.closest('.aw-group'); if (g) g.hidden = true; return; }
    ul.replaceChildren(...items.map(a => {
      const w = (window.WORKS || []).find(x => x.id === a.work);
      const li = document.createElement('li');
      const t = document.createElement('time'); t.dateTime = a.date; t.textContent = award.day(a.date);
      const d = document.createElement('div'); d.className = 'w';
      const b = document.createElement('b'); b.textContent = a.rank;
      const s = document.createElement('span'); s.textContent = a.name;
      d.append(b, s);
      const m = document.createElement('p'); m.className = 'm'; m.append(`${a.host} · `);
      if (w && w.href) { const l = document.createElement('a'); l.href = w.href; l.textContent = w.title; l.setAttribute('aria-label', L.work(w.title)); m.append(l); }
      else m.append(w ? w.title : (a.title || ''));
      li.append(t, d, m);
      return li;
    }));
  });
})();

// 작품 쪽: [data-award="dotci"]의 칸을 같은 말로 채운다. data-part = head | where | line, data-pre는 앞에 붙일 말, data-nth는 그 작품의 몇째 상인지(0부터, 없으면 첫 상)
(() => {
  document.querySelectorAll('[data-award]').forEach(n => {
    const a = award.of(n.dataset.award, +(n.dataset.nth || 0));
    if (a) n.textContent = (n.dataset.pre || '') + award[n.dataset.part || 'line'](a);
  });
})();

// 크게 보기: <dialog> + showModal, 바깥 누르기 · Esc로 닫힘, 이전 · 다음
(() => {
  const dlg = document.querySelector('dialog.lb');
  if (!dlg) return;
  const img = new Image(); img.decoding = 'async';   // 처음 열 때 붙인다(빈 그림을 미리 두지 않음)
  const t = dlg.querySelector('figcaption b'), s = dlg.querySelector('figcaption span');
  let ids = [], at = 0, from = null;
  const visible = () => [...document.querySelectorAll('h3 [data-zoom]')].filter(a => !a.closest('.work').hidden).map(a => a.dataset.zoom);
  const show = i => {
    ids = visible();
    at = (i + ids.length) % ids.length;
    const w = WORKS.find(x => x.id === ids[at]);
    img.src = w.big; img.alt = w.alt; img.width = w.bw || w.w; img.height = w.bh || w.h;
    t.textContent = w.title; s.textContent = w.meta;
    if (!img.isConnected) dlg.querySelector('figure').prepend(img);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-zoom]');
    if (!a) return;
    e.preventDefault(); from = a.closest('.work').querySelector('h3 a');
    show(visible().indexOf(a.dataset.zoom));
    dlg.showModal();
  });
  dlg.querySelector('[data-prev]').addEventListener('click', () => show(at - 1));
  dlg.querySelector('[data-next]').addEventListener('click', () => show(at + 1));
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  dlg.addEventListener('close', () => { if (from) from.focus(); });
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dlg.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return;
      dlg.close();
    });
  }
})();

// 조용히 드러나기 (구역 안의 부분들이 차례로, 한 번만)
(() => {
  const secs = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) { secs.forEach(s => s.classList.add('in')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  secs.forEach(s => io.observe(s));
})();

// 첫 문장의 낱말 바꾸기: "하나의 별이" → "하나의 꿈이" → "하나의 별이"에서 멈춘다 (5초 안에 끝)
(() => {
  const sw = document.querySelector('.swap');
  if (!sw || reduce) return;
  L.swap.forEach((w, i) => setTimeout(() => {
    sw.classList.add('out');
    setTimeout(() => { sw.textContent = w; sw.classList.remove('out'); }, 600);
  }, 1400 + i * 2000));
})();

// 움직이는 그림: 보일 때만 소리 없이 되풀이, 멈춤 단추, 움직임 줄이기면 처음부터 멈춤
(() => {
  document.querySelectorAll('[data-clip]').forEach(box => {
    const v = box.querySelector('video'), b = box.querySelector('.pp');
    let userPaused = reduce;
    const set = () => { box.classList.toggle('paused', v.paused); b.setAttribute('aria-label', v.paused ? L.play : L.pause); };
    const play = () => { const p = v.play(); if (p) p.catch(() => {}); };
    v.addEventListener('play', set); v.addEventListener('pause', set); set();
    b.addEventListener('click', () => { if (v.paused) { userPaused = false; play(); } else { userPaused = true; v.pause(); } });
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !userPaused) play(); else if (!e.isIntersecting) v.pause();
    }), { threshold: 0.4 }).observe(box);
  });
})();

// 첫 장의 옛 # 주소: 안쪽으로 옮긴 절(작품 목록 · 수상 · 일하는 법 · 소개)로 넘긴다. 첫 장에 남은 #work · #contact는 그대로 둔다
(() => {
  if (document.body.dataset.page !== 'home' || !location.hash) return;
  const to = { archi: 'work/#archi', more: 'work/#more', floe: 'work/#floe', dotci: 'work/#dotci', minimall: 'work/#minimall', awards: 'about/#awards', how: 'about/#how', about: 'about/#about', design: 'about/#design', dev: 'about/#dev', career: 'about/#career' }[location.hash.slice(1)];
  if (to) location.replace((EN ? '/en/' : '/') + to);
})();
