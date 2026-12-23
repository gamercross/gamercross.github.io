// 쇼케이스 쪽: 갈래 탭(전체 + 다섯) → 카드 → 한 작품 펼침(목적 → 설계 보드 → 실제 화면 · 결과 → 깃허브 과정) → 목록으로 돌아오기
// 자료는 /assets/showcase-data.js 한 곳. site.js 다음에 불러온다(EN · L · award를 같이 쓴다).
// 주소: #갈래 = 그 갈래 목록, #갈래/작품 = 그 갈래에서 연 작품. 돌아오면 그 갈래의 보던 자리로 간다.
(() => {
  const root = document.querySelector('[data-showcase]');
  const S = window.SHOWCASE;
  if (!root || !S) return;
  const i = EN ? 1 : 0;
  const t = v => (Array.isArray(v) ? v[i] : v || '');
  const T = EN
    ? { all: 'All', role: 'My part', cat: 'Path', back: 'Back to the list', why: 'Purpose', board: 'Design board', shown: 'Screens · Results', process: 'Process on GitHub', by: 'Jae Yeup Lee', zoom: ', view larger', title: n => `${n} · Showcase · Jae Yeup Lee (gamercross)` }
    : { all: '전체', role: '내 몫', cat: '갈래', back: '목록으로 돌아오기', why: '목적', board: '설계 보드', shown: '실제 화면 · 결과', process: '깃허브 과정', by: '이재엽', zoom: ', 크게 보기', title: n => `${n} · 쇼케이스 · 이재엽 (gamercross)` };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  const hero = document.querySelector('[data-sc-hero]');
  const listBox = root.querySelector('[data-sc-list]');
  const bar = root.querySelector('[data-sc-tabs]');
  const count = root.querySelector('[data-sc-count]');
  const groupsBox = root.querySelector('[data-sc-groups]');
  const detail = root.querySelector('[data-sc-detail]');
  const langLink = document.querySelector('a[data-lang-link]');
  const langBase = langLink ? langLink.href.split('#')[0] : '';
  const baseTitle = document.title;
  const byId = Object.fromEntries(S.items.map(x => [x.id, x]));
  const catName = id => (id === 'all' ? T.all : t(S.cats.find(c => c.id === id).name));
  const state = { tab: 'all', item: null };
  let listY = null;   // 카드를 누를 때의 목록 자리

  // ── 그림 ──
  const image = (p, sizes) => {
    const im = new Image(p.w, p.h); im.src = p.src;
    if (p.srcset) { im.srcset = p.srcset; im.sizes = sizes; }
    im.alt = t(p.alt); im.loading = 'lazy'; im.decoding = 'async';
    return im;
  };
  const pairImages = p => p.pair.map(x => image({ ...x, w: p.w, h: p.h }));

  // ── 카드 (첫 장 "만든 것"과 같은 꼴: 그림 칸 · 이름 · 한 줄 · 내 몫) ──
  const card = it => {
    const li = el('li', `work k-dev${it.pic ? '' : ' noimg'}`);
    const h = el('h3'); const a = el('a', null, t(it.title)); a.dataset.open = it.id;
    if (it.pic) {
      // 그림도 같은 곳으로 가는 길(키보드 · 화면 읽기 도구는 이름 링크 하나만 만난다)
      const pa = el('a', 'pic-a'); pa.dataset.open = it.id; pa.tabIndex = -1; pa.setAttribute('aria-hidden', 'true');
      const box = el('div', (it.pic.pair ? 'pic pair' : it.pic.whole ? 'pic whole' : 'pic') + (it.pic.dark ? ' dark' : ''));
      box.append(...(it.pic.pair ? pairImages(it.pic) : [image(it.pic, '(max-width: 760px) 92vw, 46vw')]));
      pa.append(box); li.append(pa);
    }
    h.append(a); li.append(h, el('p', 'line', t(it.line)), el('p', 'meta', `${T.role}: ${t(it.role)}`));
    return li;
  };

  // ── 갈래 묶음 ──
  const groups = S.cats.map(c => {
    const sec = el('section', 'sc-group'); sec.dataset.cat = c.id; sec.setAttribute('aria-labelledby', `sc-h-${c.id}`);
    const head = el('div', 'sec-head'); const h = el('h2', null, t(c.name)); h.id = `sc-h-${c.id}`;
    head.append(h, el('p', null, t(c.line)));
    const ul = el('ul', 'works');
    // 그림 있는 작품을 앞에 둔다(같은 줄에 그림 칸끼리 나란히)
    S.items.filter(x => x.cat === c.id).sort((x, y) => !!y.pic - !!x.pic).forEach(it => ul.append(card(it)));
    sec.append(head, ul);
    if (c.note) sec.append(el('p', 'sc-note', t(c.note)));
    groupsBox.append(sec);
    return sec;
  });

  // ── 갈래 탭: 글자 탭 + 옅은 숫자, 고른 것은 aria-pressed ──
  const tabs = [['all', T.all, S.items.length], ...S.cats.map(c => [c.id, t(c.name), S.items.filter(x => x.cat === c.id).length])];
  const btns = tabs.map(([k, name, n]) => {
    const b = el('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', k === 'all');
    // 읽히는 이름은 보이는 글 그대로(이름 + 숫자). 몇 개가 남았는지는 아래 count가 알린다
    b.append(name, ' ', el('span', 'n', String(n)));
    bar.append(b); return b;
  });
  const applyTab = (k, say) => {
    groups.forEach(g => { g.hidden = !(k === 'all' || g.dataset.cat === k); });
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    groupsBox.querySelectorAll('a[data-open]').forEach(a => { a.href = `#${k}/${a.dataset.open}`; });
    if (say) { const g = tabs.find(x => x[0] === k); count.textContent = k === 'all' ? L.allN(g[2]) : L.kindN(g[1], g[2]); }
  };

  // ── 한 작품 펼침 ──
  const figure = p => {
    const f = el('figure');
    const href = t(p.href);
    const box = el(href ? 'a' : 'div', `plate${p.dark ? ' dark' : ''}${p.pair ? ' phones' : ''}`);
    box.append(...(p.pair ? pairImages(p) : [image(p, '(max-width: 1080px) 94vw, 62vw')]));
    if (href) { box.href = href; if (/^https?:/.test(href)) box.rel = 'noopener'; box.append(el('span', 'vh', T.zoom)); }
    f.append(box);
    if (p.cap) { const c = el('figcaption', 'cap'); c.append(el('b', null, t(p.cap)), t(p.sub)); f.append(c); }
    return f;
  };
  const pics = (list, stack) => { const d = el('div', `sc-pics${list.length > 1 && !stack ? ' two' : ''}`); d.append(...list.map(figure)); return d; };
  const anchor = l => { const a = el('a'); a.href = t(l.url); if (/^https?:/.test(a.getAttribute('href'))) a.rel = 'noopener'; return a; };
  const links = list => {
    const ul = el('ul', 'sc-links');
    list.forEach(l => { const li = el('li'), a = anchor(l); a.append(el('b', null, t(l.name))); if (l.label) a.append(el('span', null, t(l.label))); li.append(a); ul.append(li); });
    return ul;
  };
  const bundle = b => {
    const d = el('details', 'sc-bundle'); d.append(el('summary', null, t(b.title)));
    const dl = el('dl');
    b.groups.forEach(g => {
      const row = el('div'), dd = el('dd');
      g.links.forEach(l => { const a = l.url ? anchor(l) : el('span'); a.textContent = t(l.name); dd.append(a); });
      row.append(el('dt', null, t(g.name)), dd); dl.append(row);
    });
    d.append(dl); return d;
  };
  // 한 부분: 내용이 하나도 없으면 그리지 않는다(빈 칸을 화면에 내지 않는다)
  const part = (key, name, nodes) => {
    const kept = nodes.filter(Boolean);
    if (!kept.length) return null;
    const sec = el('section', 'sc-part'); sec.setAttribute('aria-labelledby', `sc-p-${key}`);
    const h = el('h2', null, name); h.id = `sc-p-${key}`;
    const body = el('div', 'body'); body.append(...kept);
    sec.append(h, body); return sec;
  };
  const backRow = (end, from) => {
    const d = el('div', `sc-back${end ? ' end' : ''}`); const b = el('button', 'btn', T.back); b.type = 'button'; b.dataset.back = '';
    d.append(b); if (from) d.append(el('span', 'from', from)); return d;
  };
  const build = it => {
    const cat = S.cats.find(c => c.id === it.cat);
    const head = el('header', 'sc-top'), words = el('div', 'words'), dl = el('dl', 'kv');
    const h = el('h1', null, t(it.title)); h.id = 'sc-d-title'; h.tabIndex = -1;
    words.append(h, el('p', 'what', t(it.line)));
    [[T.cat, t(cat.name)], [T.role, t(it.role)]].forEach(([k, v]) => { const r = el('div'); r.append(el('dt', null, k), el('dd', null, v)); dl.append(r); });
    head.append(words, dl);

    const why = it.why || {}, board = it.board || {}, shown = it.shown || {}, proc = it.process || {};
    let quote = null;
    if (why.quote) {
      quote = el('blockquote', 'say-q'); quote.append(el('p', null, t(why.quote)));
      if (EN) { const o = el('p', 'orig', why.quote[0]); o.lang = 'ko'; quote.append(o); }   // 영어판: 원문을 작게 같이 둔다
      quote.append(el('footer', null, T.by));
    }
    const facts = [...(shown.facts || []).map(f => el('p', 'sc-fact', t(f))), ...(it.award ? award.all(it.award).map(a => el('p', 'sc-fact', award.line(a))) : [])];
    let factBox = null;
    if (facts.length) { factBox = el('div', 'sc-facts'); factBox.append(...facts); }

    detail.replaceChildren(...[
      backRow(false, catName(state.tab)),
      head,
      part('why', T.why, [why.text && el('p', 'say', t(why.text)), quote]),
      part('board', T.board, [board.pics && pics(board.pics), board.links && links(board.links)]),
      part('shown', T.shown, [shown.pics && pics(shown.pics, shown.stack), factBox, shown.links && links(shown.links)]),
      part('process', T.process, [proc.links && links(proc.links), proc.bundle && bundle(proc.bundle)]),
      it.note && el('p', 'sc-note', t(it.note)),
      backRow(true),
    ].filter(Boolean));
  };

  // ── 목록 ↔ 한 작품 ──
  const parse = () => {
    const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
    const item = byId[b] || byId[a] || null;
    let tab = tabs.some(x => x[0] === a) ? a : 'all';
    if (item && tab !== 'all' && item.cat !== tab) tab = item.cat;
    return { tab, item: item ? item.id : null };
  };
  const url = () => location.pathname + location.search + (state.item ? `#${state.tab}/${state.item}` : state.tab === 'all' ? '' : `#${state.tab}`);
  const show = say => {
    const it = state.item && byId[state.item];
    document.documentElement.classList.toggle('sc-open', !!it);   // 머리의 작은 스크립트가 먼저 붙여 둔다(작품 주소로 바로 열 때 목록 머리가 번쩍이지 않게)
    if (hero) hero.hidden = !!it;
    listBox.hidden = !!it; detail.hidden = !it;
    applyTab(state.tab, say);
    if (it) { build(it); detail.classList.remove('enter'); void detail.offsetWidth; detail.classList.add('enter'); }
    else detail.replaceChildren();
    document.title = it ? T.title(t(it.title)) : baseTitle;
    if (langLink) langLink.href = langBase + location.hash;
  };
  const toTop = () => { scrollTo(0, 0); const h = detail.querySelector('h1'); if (h) h.focus({ preventScroll: true }); };
  const toCard = id => {
    const a = id && groupsBox.querySelector(`h3 a[data-open="${id}"]`);
    if (listY != null) scrollTo(0, listY); else if (a) a.closest('.work').scrollIntoView({ block: 'center' });
    listY = null;
    if (a) a.focus({ preventScroll: true });
  };
  const goBack = () => {
    if (history.state && history.state.sc) { history.back(); return; }   // popstate가 목록을 다시 그린다
    const id = state.item; state.item = null; history.replaceState(null, '', url()); show(); toCard(id);
  };

  history.scrollRestoration = 'manual';
  btns.forEach(b => b.addEventListener('click', () => { state.tab = b.dataset.k; history.replaceState(null, '', url()); show(true); }));
  root.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { goBack(); return; }
    const a = e.target.closest('a[data-open]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    listY = scrollY; state.item = a.dataset.open;
    history.pushState({ sc: true }, '', url());
    show(); toTop();
  });
  addEventListener('popstate', () => {
    const was = state.item; Object.assign(state, parse()); show();
    if (state.item) toTop(); else toCard(was);
  });
  // Esc: 펼친 작품에서 목록으로(폰 메뉴가 열려 있으면 메뉴가 먼저 닫힌다)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !state.item || document.querySelector('.menu-btn[aria-expanded="true"]')) return;
    goBack();
  }, true);

  Object.assign(state, parse());
  show();
})();
