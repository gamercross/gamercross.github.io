// 보안 쪽: 보안 일지(security-journal 저장소)에서 셋을 읽어 온다. 이 사이트를 날마다 다시 올리지 않으려는 것이다.
//   ① 지금 조심할 취약점  data/watch.json
//   ② 이번 주 하나        weekly/<해>-W<주>.md  (사람이 쓴 것이 있을 때만 보인다. 여기서 대신 쓰지 않는다)
//   ③ 받은 의견의 수      받은_의견.md           (글은 옮기지 않고 몇 건인지만 센다)
// 읽어 온 글은 믿지 않는다: 꼴을 확인하고, 화면에는 글자로만 넣고(innerHTML을 쓰지 않는다), 주소는 https만 받는다.
// 못 읽으면 「지금은 못 읽었어요」와 저장소 주소만 보인다. 스크립트가 꺼져 있으면 HTML에 적힌 한 줄이 그대로 남는다.
(() => {
  const box = document.querySelector('[data-watch]');
  if (!box) return;
  const EN = document.documentElement.lang === 'en';
  const src = box.dataset.src, repo = box.dataset.repo;
  const T = EN ? {
    wait: 'Reading from the security log…',
    fail: 'Could not read it just now', failMore: 'The table lives in the security log. You can open it there.', open: 'Open the security log',
    none: 'Nothing new entered the list in the last seven days.',
    cap: 'Vulnerabilities to watch now, read from the security log',
    cols: ['What', 'Chance of attack within 30 days', 'How to block it', 'My service (Oreum-gil)'], short: ['', 'Chance', 'Block', 'Oreum-gil'],
    under: 'under 1%', advisory: host => `Vendor advisory (${host})`, nvd: 'Official record (NVD)',
    applies: { '해당 없음': 'Does not apply' }, basis: { '바깥 패키지 0개': 'no outside packages' }, checking: 'Checking',
    measured: (when, old) => `Measured ${when} (KST)${old > 2 ? `, ${old} days ago` : ''}. The security log measures it again every day.`,
    week: "This week's one, in my own words", weekNone: 'Not written yet. Each week I pick one issue and explain it myself.', weekFail: "Could not read this week's note just now.",
    weekLang: 'Written in Korean.', more: 'Read it in the security log',
    heard: n => `${n} so far. What I heard and what I changed is written down.`, heardGo: 'Open the record',
  } : {
    wait: '보안 일지에서 읽는 중…',
    fail: '지금은 못 읽었어요', failMore: '표는 보안 일지에 있습니다. 거기서 바로 볼 수 있습니다.', open: '보안 일지 열기',
    none: '최근 7일에 새로 오른 것이 없습니다.',
    cap: '지금 조심할 취약점, 보안 일지에서 읽어 옴',
    cols: ['무엇', '30일 안 공격 가능성', '막는 법', '오름길에는'], short: ['', '가능성', '막는 법', '오름길'],
    under: '1% 아래', advisory: host => `공급사 안내 (${host})`, nvd: '공식 기록 (NVD)',
    applies: {}, basis: {}, checking: '확인 중',
    measured: (when, old) => `잰 때 ${when}${old > 2 ? ` (${old}일 전)` : ''}. 보안 일지가 날마다 다시 잽니다.`,
    week: '이번 주 하나, 내 말로', weekNone: '아직 쓰지 않았습니다. 한 주에 하나를 골라 제가 직접 설명하는 자리입니다.', weekFail: '이번 주 글은 지금 못 읽었어요.',
    weekLang: '', more: '보안 일지에서 이어 읽기',
    heard: n => `지금까지 ${n}건. 무엇을 듣고 무엇을 고쳤는지 적어 두었습니다.`, heardGo: '기록 열기',
  };

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const link = (href, text, cls) => { const a = el('a', cls, text); a.href = href; a.rel = 'noopener'; return a; };
  // 바꿔 읽는 표는 제 낱말만 본다(constructor 같은 물려받은 이름은 없는 것으로 친다)
  const own = (map, k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : '');
  const str = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  // 바깥 주소는 https만, 계정 · 비밀번호가 붙은 주소는 받지 않는다
  const https = v => { try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password ? u : null; } catch { return null; } };
  const get = async path => {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 8000);
    try {
      const res = await fetch(src + path, { signal: stop.signal, credentials: 'omit', cache: 'no-cache' });
      return { status: res.status, text: res.ok ? await res.text() : '' };
    } catch { return { status: 0, text: '' }; } finally { clearTimeout(timer); }
  };
  // 한국 날짜(오늘)와 그 주의 번호(ISO 8601: 목요일이 든 해의 주)
  const today = new Date(Date.now() + 9 * 36e5);
  const isoWeek = d => { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7)); return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0')}`; };

  // ① 지금 조심할 취약점 ──────────────────────────
  const items = data => {
    if (!data || data.status !== 'ok' || !Array.isArray(data.items)) return null;
    return data.items.slice(0, 3).map(it => {
      const cve = str(it && it.cve, 24), name = str(it && it.name, 80), epss = it && it.epss;
      if (!/^CVE-\d{4}-\d{4,}$/.test(cve) || !name || typeof epss !== 'number' || !(epss >= 0 && epss <= 1)) return null;
      return { cve, name, epss, fix: str(it.fix, 140), advisory: https(it.advisory), on: str(it.oreumgil, 24), basis: str(it.oreumgilBasis, 40) };
    }).filter(Boolean);
  };
  const say = (strong, more) => {
    const d = el('div', 'sc-msg'); d.append(el('b', null, strong));
    if (more) d.append(el('p', null, more));
    const p = el('p', 'sc-acts'); p.append(link(repo, T.open, 'go')); d.append(p);
    return d;
  };
  const table = (rows, data) => {
    const t = el('table', 'tools sc-watch'), head = el('tr'), body = el('tbody');
    t.append(el('caption', 'vh', T.cap));
    T.cols.forEach(c => { const th = el('th', null, c); th.scope = 'col'; head.append(th); });
    const thead = el('thead'); thead.append(head); t.append(thead, body);
    rows.forEach(r => {
      const tr = el('tr');
      const th = el('th'); th.scope = 'row'; th.append(r.name);
      const id = el('small'); id.append(link(`https://nvd.nist.gov/vuln/detail/${r.cve}`, r.cve)); th.append(id);
      // 칸마다 속을 한 덩이로 묶는다(폰에서는 이름표 | 값 두 칸으로 쌓는다)
      const cell = cls => { const td = el('td', cls), v = el('div'); td.append(v); return [td, v]; };
      const [nTd, n] = cell('n'), [fixTd, fix] = cell(), [onTd, on] = cell();
      n.textContent = r.epss < 0.01 ? T.under : `${Math.floor(r.epss * 100)}%`;
      if (!EN && r.fix) fix.append(r.fix);
      const where = r.advisory ? link(r.advisory.href, T.advisory(r.advisory.hostname.replace(/^www\./, ''))) : (EN || !r.fix ? link(`https://nvd.nist.gov/vuln/detail/${r.cve}`, T.nvd) : null);
      if (where) { const s = el('small'); s.append(where); fix.append(s); }
      if (!r.on) on.textContent = T.checking;
      else if (own(T.applies, r.on)) on.textContent = own(T.applies, r.on);
      else { on.textContent = r.on; if (EN) on.lang = 'ko'; }
      if (r.on && r.basis) { const s = el('small', null, own(T.basis, r.basis) || r.basis); if (EN && !own(T.basis, r.basis)) s.lang = 'ko'; on.append(s); }
      [nTd, fixTd, onTd].forEach((td, i) => td.dataset.h = T.short[i + 1]);
      tr.append(th, nTd, fixTd, onTd); body.append(tr);
    });
    const when = str(data.measuredAt, 16), day = /^\d{4}-\d{2}-\d{2}/.test(when) ? Date.parse(when.slice(0, 10)) : NaN;
    const old = Number.isNaN(day) ? 0 : Math.max(0, Math.floor((Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - day) / 864e5));
    const cap = el('p', 'cap');
    if (!Number.isNaN(day)) cap.append(T.measured(when, old), ' ');
    cap.append(link(repo, T.open));
    return [t, cap];
  };

  // ② 이번 주 하나 ────────────────────────────────
  const week = document.querySelector('[data-week]');
  const part = (md, head) => { const s = md.split(/^## /m).find(x => x.startsWith(head)); return s ? s.slice(head.length).trim() : ''; };
  const drawWeek = (res, file) => {
    if (!week) return;
    const h = el('h3', null, T.week);
    const pick = part(res.text, '고른 것'), words = part(res.text, '내 말');
    const written = res.status === 200 && pick && words && pick !== '아직' && words !== '아직';
    week.classList.toggle('none', !written);
    if (!written) { week.replaceChildren(h, el('p', null, res.status === 200 || res.status === 404 ? T.weekNone : T.weekFail)); week.hidden = false; return; } // 0은 묻지 않았거나 못 받은 것: 「안 썼다」고 하지 않는다
    const out = [h, el('p', 'sc-pick', str(pick, 160))];
    let room = 900;
    for (const para of words.split(/\n\s*\n/)) { if (room <= 0) break; const s = str(para, room); if (s) { out.push(el('p', null, s.length < para.trim().length ? s + '…' : s)); room -= s.length; } }
    if (EN) out.slice(1).forEach(p => p.lang = 'ko');
    const cap = el('p', 'cap'); if (T.weekLang) cap.append(T.weekLang, ' ');
    cap.append(link(`${repo}/blob/main/${file}`, T.more)); out.push(cap);
    week.replaceChildren(...out); week.hidden = false;
  };

  // ③ 받은 의견: 표의 줄 수만 센다. 한 건도 없으면 점선 칸 그대로 둔다
  const heard = document.querySelector('[data-heard]');
  const drawHeard = res => {
    if (!heard || res.status !== 200) return;
    const n = res.text.split('\n').filter(l => l.startsWith('|')).slice(2).filter(l => l.replace(/[|\s-]/g, '')).length;
    if (!n) return;
    const p = el('p', null, T.heard(n)), go = el('p', 'sc-acts');
    go.append(link(`${repo}/blob/main/${encodeURI('받은_의견.md')}`, T.heardGo, 'go'));
    heard.classList.remove('sc-yet');
    heard.replaceChildren(heard.querySelector('h3'), p, go);
  };

  (async () => {
    const status = el('p', 'vh'); status.setAttribute('role', 'status'); box.after(status);
    status.textContent = T.wait;
    const [w, hd] = await Promise.all([get('data/watch.json'), get(encodeURI('받은_의견.md'))]);
    let data = null; try { data = JSON.parse(w.text); } catch { /* 꼴이 아니면 못 읽은 것으로 친다 */ }
    const rows = w.status === 200 ? items(data) : null;
    if (!rows || (data.items.length && !rows.length)) { box.replaceChildren(say(T.fail, T.failMore)); status.textContent = T.fail; return; }
    box.replaceChildren(...(rows.length ? table(rows, data) : [say(T.none)]));
    status.textContent = T.cap;
    drawHeard(hd);
    // 이번 주 글은 일지가 그 주의 장을 만든 뒤에만 묻는다(일지는 날마다 돌 때 그 주의 빈 장을 만든다). 없는 주소를 부르지 않으려는 것이다
    // 일지가 이번 주에 돌지 않았으면 썼는지 알 수 없으니 「못 읽었어요」로 말한다
    const day = /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? new Date(data.date + 'T00:00:00Z') : null;
    const file = `weekly/${isoWeek(today)}.md`;
    drawWeek(day && isoWeek(day) === isoWeek(today) ? await get(file) : { status: 0, text: '' }, file);
  })();
})();
