/*! archi-board diagram v1.0.0 — MIT License */
/* 다이어그램 그리개 — 내용(spec)만 적으면 표준 표기(UML 2.5.1 · DFD · ER)의 SVG를 돌려준다. 바깥 의존성이 없고 DOM 없이도 돈다(node 시험).
 *   window.ArchiDiagram = {version, types, check(spec, board, {lang}), svg(spec, opt), layout(spec, opt), resolve(spec, board, {lang}), text: {ko, en}}
 *   spec: {id, type, t, nodes: [{id, n, row, col, …}], edges: [[보내는, 받는, 종류, 말, {a: '1', b: '0..*'}]], groups, note}
 *         보드에 이미 있는 내용에서 저절로 — {type: 'sequence', of: '<유즈케이스 id>'} · {type: 'class', of: ['<객체 id>', …]}
 *   opt:  {hl: [마디 id] — 그 마디만 밝게(나머지는 흐리게, 테두리도 굵게), big: 발표용 큰 글자, theme: 'light' | 'dark'(없으면 엔진의 CSS 변수를 따른다), bg: false면 바탕 없음, board: 보드 데이터,
 *         lang: 'ko' | 'en' — 그리개가 붙이는 글의 말(없으면 ko). 보드의 글은 부르는 쪽이 옮겨서 넘긴다}
 * 자리는 row · col로 정한다(같은 입력이면 늘 같은 그림). 선은 꺾은선으로 돌아가고 마디와 글자를 지나지 않는다.
 * 쓰는 법 · 표기 표: skills/archi-board/references/diagrams.md
 */
(function (root) {
'use strict';
const VERSION = '1.0.0';

/* ───────── 종류 — max: [마디 한도, 선(메시지) 한도]. 이름(ko · en) · 갈래(g)는 아래 글 표에서 채운다. later는 목록에만 있고 아직 그리지 않는다 ───────── */
const TYPES = {
  usecase: {max: [12, 16]},
  activity: {max: [16, 20]},
  dfd: {max: [10, 14]},
  class: {max: [12, 18]},
  object: {max: [8, 10]},
  package: {max: [10, 12]},
  component: {max: [10, 12]},
  deployment: {max: [10, 12]},
  sequence: {max: [7, 12]},
  communication: {max: [7, 12]},
  state: {max: [10, 14]},
  er: {max: [8, 10]},
  requirement: {max: [8, 10]},
  timing: {later: true},
  overview: {later: true},
  composite: {max: [14, 18]},
  context: {max: [9, 10]}
};

/* ───────── 글 — 그리개가 스스로 붙이는 글은 모두 여기. 말 하나가 표 하나이고 열쇠는 같다(시험이 본다). 안 넘기면 ko ───────── */
const TEXT = {
  ko: {
    // 되풀이를 빠져나가는 갈래 — "…가 될 때까지"를 "…면"으로
    until: g => { const m = g.match(/^(.*?)(이|가)?\s*될\s*때까지$/); return m && m[1].trim() ? `${m[1].trim()}면` : ''; },
    types: {
      usecase: ['유스케이스 다이어그램', '기능'], activity: ['액티비티 다이어그램', '기능'], dfd: ['자료 흐름도(DFD)', '기능'], class: ['클래스 다이어그램', '정적'], object: ['객체 다이어그램', '정적'], package: ['패키지 다이어그램', '정적'], component: ['컴포넌트 다이어그램', '정적'],
      deployment: ['배치 다이어그램', '정적'], sequence: ['시퀀스 다이어그램', '동적'], communication: ['커뮤니케이션 다이어그램', '동적'], state: ['상태 다이어그램', '동적'], er: ['ER 다이어그램', '데이터'], requirement: ['요구 다이어그램', '요구'], timing: ['타이밍 다이어그램', '동적'],
      overview: ['인터랙션 개요 다이어그램', '동적'], composite: ['복합 구조 다이어그램(객체 안쪽)', '정적'], context: ['이어진 것', '보드']
    },
    // 보드의 관계 이름 — 엔진(board.js)의 RELS와 같은 말
    rels: {realization: '실현한다', serving: '지원한다', assignment: '맡는다', access: '읽고 쓴다', flow: '넘겨준다', triggering: '다음으로 이어진다', influence: '영향을 준다', composition: '품는다', aggregation: '묶는다', association: '관련된다'},
    rkind: {func: '기능적 요구', nonfunc: '비기능적 요구'}, rver: {test: '시험', inspection: '검사', analysis: '분석', demonstration: '시연'},
    board: '보드', dia: '다이어그램', diaWord: '다이어그램', node: '마디', lifeline: '라이프라인', none: '(없음)', cond: '조건', again: '되풀이', other: '아니면', reqText: '글', reqKind: '종류', reqAccept: '인수 기준', reqVerify: '확인 방법',
    cellMoved: (id, r, c) => `마디 ${id}: 자리(row ${r} · col ${c})가 다른 마디와 겹친다 — 옆 빈 칸으로 옮겨 그렸다`,
    groupStray: (g, n) => `묶음 ${g}: 안에 들지 않는 마디 ${n}가 묶음 자리 안에 놓였다 — row · col을 묶음 밖으로 옮긴다`,
    noRoute: (a, b) => `선 ${a} → ${b}: 돌아갈 길을 찾지 못했다 — 마디 자리를 벌린다`,
    clsFar: (a, b, c) => `선 ${a} → ${b}: 연관 클래스 ${c}를 선에 곧게 매달 수 없다 — 그 클래스를 선의 바로 위 · 아래 · 옆 칸에 둔다`,
    clsCross: (a, b, c) => `선 ${a} → ${b}: 연관 클래스 ${c}로 가는 점선이 다른 마디를 지난다`,
    endTight: (a, b, s) => `선 ${a} → ${b}: 끝 글 "${s}"가 놓일 자리가 좁다`,
    labelTight: (a, b, s) => `선 ${a} → ${b}: 말 "${s}"가 놓일 자리가 좁다 — 칸을 벌리거나 말을 줄인다`,
    tooWide: (w, max) => `그림 폭이 ${w}이다 — ${max}을 넘으면 폭 840 칸에서 글자가 작아진다. 마디를 줄이거나 그림을 둘로 나눈다`,
    noFlow: id => `of의 ${id}를 보드의 순서도(usecases)나 시퀀스 다이어그램에서 찾을 수 없다`,
    noObject: id => `of의 객체 ${id}를 보드의 objectMap에서 찾을 수 없다`,
    noPart: (p, id) => `of의 부품 ${p}를 객체 ${id} 안에서 찾을 수 없다`,
    noParts: ref => `${ref}: 안에 든 부품(parts)이 없다`,
    noBox: id => `of의 상자 ${id}를 보드에서 찾을 수 없다`,
    noReq: id => `of의 요구 ${id}를 보드에서 찾을 수 없다`,
    noPackages: '보드의 objectMap에 묶음(packages)이 없다',
    noFrom: id => `from의 다이어그램 ${id}를 찾을 수 없다`,
    noPick: (id, from) => `pick의 ${id}가 ${from}의 마디에 없다`,
    noUsecase: id => `of의 유즈케이스 ${id}를 보드에서 찾을 수 없다`,
    tInside: n => `${n} — 안쪽 구조`,
    tContext: n => `${n} — 이어진 것`,
    tPackages: n => `${n} — 패키지 구조`,
    more: n => `그 밖에 ${n}개`,
    commNote: g => `번호는 차례, *는 되풀이: ${g}`,
    laterPic: t => `${t} — 아직 그리지 못한다`,
    unknownPic: t => `모르는 종류: ${t}`,
    empty: w => `${w}: 내용이 없다`,
    unknownType: (w, t, all) => `${w}: 모르는 종류 ${t} (${all})`,
    later: (w, n, t) => `${w}: ${n}(${t})은 아직 그리지 못한다`,
    dupId: (w, what, id) => `${w}: ${what} id가 겹친다: ${id}`,
    noLifelines: w => `${w}: lifelines(라이프라인)가 비었다`,
    msgLife: (w, i, k) => `${w} 메시지 ${i}: 없는 라이프라인 ${k}`,
    msgEmpty: (w, i) => `${w} 메시지 ${i}: 말이 비었다`,
    frameKind: (w, i, k) => `${w} 틀 ${i}: 모르는 틀 ${k} (loop · alt · opt)`,
    frameRange: (w, i, n) => `${w} 틀 ${i}: from ~ to가 메시지 차례(0 ~ ${n}) 밖이다`,
    frameElse: (w, i) => `${w} 틀 ${i}: else의 at은 틀 안의 메시지 차례여야 한다`,
    manyLife: (w, n, max) => `${w}: 라이프라인이 ${n}개 — ${max}개를 넘으면 글자가 작아진다. 그림을 둘로 나눈다`,
    manyMsgs: (w, n, max) => `${w}: 메시지가 ${n}개 — ${max}개를 넘으면 한눈에 안 들어온다. pick으로 줄이거나 그림을 둘로 나눈다`,
    detail: w => `${w}: detail은 name(이름만) · concept(이름과 대표 칸만) · spec(타입까지)`,
    lanesOnly: w => `${w}: lanes(스윔레인)는 액티비티에서만 그려진다`,
    noNodes: w => `${w}: nodes(마디)가 비었다`,
    noId: w => `${w}: id가 없는 마디가 있다`,
    noName: (w, id) => `${w} 마디 ${id}: 이름(n)이 없다`,
    badKind: (w, id, k, all) => `${w} 마디 ${id}: 모르는 모양 ${k} (${all})`,
    badLane: (w, id, l) => `${w} 마디 ${id}: lane ${l}가 lanes에 없다`,
    badColor: (w, id, l, all) => `${w} 마디 ${id}: 모르는 색 ${l} (${all})`,
    badCell: (w, id, k) => `${w} 마디 ${id}: ${k}는 0 이상의 숫자`,
    sameCell: (w, a, b, r, c) => `${w}: 마디 ${a}와 ${b}의 자리(row ${r} · col ${c})가 겹친다`,
    groupId: (w, g, id) => `${w} 묶음 ${g}: ids의 ${id}가 마디에 없다`,
    edgeId: (w, a, b, k) => `${w} 선 ${a} → ${b}: ${k}가 마디에 없다`,
    edgeCls: (w, a, b, c) => `${w} 선 ${a} → ${b}: 연관 클래스 ${c}가 마디에 없다`,
    edgeKind: (w, a, b, k, all) => `${w} 선 ${a} → ${b}: 이 종류에서 쓸 수 없는 선 ${k} (${all})`,
    badMult: (w, a, b, v) => `${w} 선 ${a} → ${b}: 다중도 "${v}"의 꼴이 틀렸다 (1 · 0..1 · 0..* · 1..* · 2..4)`,
    badSide: (w, a, b, k) => `${w} 선 ${a} → ${b}: ${k}는 l · r · t · b 가운데 하나`,
    manyNodes: (w, n, max) => `${w}: 마디가 ${n}개 — ${max}개를 넘으면 글자가 작아진다. 그림을 둘로 나눈다`,
    manyEdges: (w, n, max) => `${w}: 선이 ${n}개 — ${max}개를 넘으면 선이 엉킨다. 그림을 둘로 나눈다`,
    crashed: (w, e) => `${w}: 그리다 멈췄다 — ${e}`
  },
  en: {
    whole: true,   // 낱말을 글자에서 끊지 않는다 — 가장 긴 낱말이 들어갈 만큼 칸을 넓힌다
    // until there are 0 errors → no errors · until it passes → it passes
    until: g => { const m = g.match(/^until\s+(.+)$/i); return m ? m[1].trim().replace(/^there (?:are|is) (?:0|no)\s+/i, 'no ') : ''; },
    types: {
      usecase: ['Use case diagram', 'function'], activity: ['Activity diagram', 'function'], dfd: ['Data flow diagram (DFD)', 'function'], class: ['Class diagram', 'static'], object: ['Object diagram', 'static'],
      package: ['Package diagram', 'static'], component: ['Component diagram', 'static'], deployment: ['Deployment diagram', 'static'], sequence: ['Sequence diagram', 'dynamic'], communication: ['Communication diagram', 'dynamic'],
      state: ['State machine diagram', 'dynamic'], er: ['ER diagram', 'data'], requirement: ['Requirement diagram', 'requirements'], timing: ['Timing diagram', 'dynamic'], overview: ['Interaction overview diagram', 'dynamic'],
      composite: ['Composite structure diagram', 'static'], context: ['Connections', 'board']
    },
    // 보드의 관계 이름
    rels: {realization: 'realizes', serving: 'serves', assignment: 'is assigned to', access: 'reads · writes', flow: 'passes to', triggering: 'leads to', influence: 'influences', composition: 'contains', aggregation: 'groups', association: 'relates to'},
    rkind: {func: 'functional requirement', nonfunc: 'non-functional requirement'}, rver: {test: 'test', inspection: 'inspection', analysis: 'analysis', demonstration: 'demonstration'},
    board: 'Board', dia: 'Diagram', diaWord: 'diagram', node: 'node', lifeline: 'lifeline', none: '(none)', cond: 'condition', again: 'repeat', other: 'else', reqText: 'text', reqKind: 'kind', reqAccept: 'acceptance criteria',
    reqVerify: 'verification method',
    cellMoved: (id, r, c) => `node ${id}: its place (row ${r} · col ${c}) is taken by another node — drawn in the next free cell`,
    groupStray: (g, n) => `group ${g}: node ${n} is not a member but sits inside it — move its row · col outside the group`,
    noRoute: (a, b) => `line ${a} → ${b}: no way around the nodes — spread the nodes out`,
    clsFar: (a, b, c) => `line ${a} → ${b}: association class ${c} cannot hang straight off the line — put it in the cell right above, below or beside the line`,
    clsCross: (a, b, c) => `line ${a} → ${b}: the dashed line to association class ${c} crosses another node`,
    endTight: (a, b, s) => `line ${a} → ${b}: not enough room for the end label "${s}"`,
    labelTight: (a, b, s) => `line ${a} → ${b}: not enough room for the label "${s}" — spread the cells or shorten it`,
    tooWide: (w, max) => `the diagram is ${w} wide — past ${max} the text gets small in an 840-wide cell. Use fewer nodes or split the diagram in two`,
    noFlow: id => `of: ${id} is not in the board's flowcharts (usecases) or sequence diagrams`,
    noObject: id => `of: object ${id} is not in the board's objectMap`,
    noPart: (p, id) => `of: part ${p} is not inside object ${id}`,
    noParts: ref => `${ref}: it has no parts`,
    noBox: id => `of: box ${id} is not on the board`,
    noReq: id => `of: requirement ${id} is not on the board`,
    noPackages: `the board's objectMap has no packages`,
    noFrom: id => `from: diagram ${id} not found`,
    noPick: (id, from) => `pick: ${id} is not a node of ${from}`,
    noUsecase: id => `of: use case ${id} is not on the board`,
    tInside: n => `${n} — inner structure`,
    tContext: n => `${n} — connections`,
    tPackages: n => `${n} — package structure`,
    more: n => `and ${n} more`,
    commNote: g => `Numbers give the order, * repeats: ${g}`,
    laterPic: t => `${t} — cannot be drawn yet`,
    unknownPic: t => `unknown type: ${t}`,
    empty: w => `${w}: it is empty`,
    unknownType: (w, t, all) => `${w}: unknown type ${t} (${all})`,
    later: (w, n, t) => `${w}: ${n} (${t}) cannot be drawn yet`,
    dupId: (w, what, id) => `${w}: duplicate ${what} id: ${id}`,
    noLifelines: w => `${w}: lifelines is empty`,
    msgLife: (w, i, k) => `${w} message ${i}: no such lifeline ${k}`,
    msgEmpty: (w, i) => `${w} message ${i}: it has no text`,
    frameKind: (w, i, k) => `${w} fragment ${i}: unknown fragment ${k} (loop · alt · opt)`,
    frameRange: (w, i, n) => `${w} fragment ${i}: from ~ to is outside the messages (0 ~ ${n})`,
    frameElse: (w, i) => `${w} fragment ${i}: at in else must be a message inside the fragment`,
    manyLife: (w, n, max) => `${w}: ${n} lifelines — past ${max} the text gets small. Split the diagram in two`,
    manyMsgs: (w, n, max) => `${w}: ${n} messages — past ${max} it is hard to take in. Trim it with pick or split the diagram in two`,
    detail: w => `${w}: detail is name (names only) · concept (names and main fields) · spec (with types)`,
    lanesOnly: w => `${w}: lanes (swimlanes) are drawn only in activity diagrams`,
    noNodes: w => `${w}: nodes is empty`,
    noId: w => `${w}: a node has no id`,
    noName: (w, id) => `${w} node ${id}: it has no name (n)`,
    badKind: (w, id, k, all) => `${w} node ${id}: unknown shape ${k} (${all})`,
    badLane: (w, id, l) => `${w} node ${id}: lane ${l} is not in lanes`,
    badColor: (w, id, l, all) => `${w} node ${id}: unknown color ${l} (${all})`,
    badCell: (w, id, k) => `${w} node ${id}: ${k} must be a number, 0 or more`,
    sameCell: (w, a, b, r, c) => `${w}: nodes ${a} and ${b} share one place (row ${r} · col ${c})`,
    groupId: (w, g, id) => `${w} group ${g}: ${id} in ids is not a node`,
    edgeId: (w, a, b, k) => `${w} line ${a} → ${b}: ${k} is not a node`,
    edgeCls: (w, a, b, c) => `${w} line ${a} → ${b}: association class ${c} is not a node`,
    edgeKind: (w, a, b, k, all) => `${w} line ${a} → ${b}: line ${k} cannot be used in this type (${all})`,
    badMult: (w, a, b, v) => `${w} line ${a} → ${b}: multiplicity "${v}" is malformed (1 · 0..1 · 0..* · 1..* · 2..4)`,
    badSide: (w, a, b, k) => `${w} line ${a} → ${b}: ${k} is one of l · r · t · b`,
    manyNodes: (w, n, max) => `${w}: ${n} nodes — past ${max} the text gets small. Split the diagram in two`,
    manyEdges: (w, n, max) => `${w}: ${n} lines — past ${max} they tangle. Split the diagram in two`,
    crashed: (w, e) => `${w}: drawing stopped — ${e}`
  }
};
Object.keys(TYPES).forEach(k => { [TYPES[k].ko, TYPES[k].g] = TEXT.ko.types[k]; TYPES[k].en = TEXT.en.types[k][0]; });
let TX = TEXT.ko;   // 지금 그리는 말 — 부르는 동안만 바꾸고 되돌린다
const inLang = (lang, f) => { const was = TX, k = String(lang || 'ko').slice(0, 2); TX = Object.prototype.hasOwnProperty.call(TEXT, k) ? TEXT[k] : TEXT.ko; try { return f(); } finally { TX = was; } };

/* ───────── 작은 도구 ───────── */
const arr = v => (Array.isArray(v) ? v : v == null ? [] : [v]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const R = v => String(Math.round(v * 10) / 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* 글자 폭 — DOM 없이 어림한다(한글 · 한자는 한 칸, 라틴 글자는 글자마다). 넉넉하게 잡아 글이 마디 밖으로 나가지 않게 한다 */
function chw(ch) {
  const k = ch.codePointAt(0);
  if ((k >= 0x1100 && k <= 0x11FF) || (k >= 0x2E80 && k <= 0xD7FF) || (k >= 0xF900 && k <= 0xFFEF) || k > 0xFFFF) return 1;
  if (k === 32 || k === 0xA0) return .3;
  if (k >= 48 && k <= 57) return .62;
  if (k >= 65 && k <= 90) return k === 77 || k === 87 ? .92 : k === 73 ? .36 : .7;
  if (k >= 97 && k <= 122) return k === 109 || k === 119 ? .9 : 'ijl'.includes(ch) ? .3 : 'ftr'.includes(ch) ? .42 : .6;
  if (".,:;'|!".includes(ch)) return .32;
  if ('()[]{}/\\-"*'.includes(ch)) return .44;
  if (k === 0xB7) return .36;                       // ·
  if (k === 0xAB || k === 0xBB) return .58;         // « »
  if (k === 0x2026 || k === 0x2014 || (k >= 0x2190 && k <= 0x21FF)) return 1;
  return .68;
}
const tw = (s, fs, bold) => { let w = 0; for (const ch of String(s)) w += chw(ch); return w * fs * (bold ? 1.06 : 1.02); };
const wordW = (s, fs, bold) => Math.max(0, ...String(s == null ? '' : s).split(/\s+/).map(w => tw(w, fs, bold)));   // 가장 긴 낱말의 폭
/* 줄바꿈 — 낱말 단위. 낱말 하나가 칸보다 길 때만 글자에서 끊는다(whole인 말은 끊지 않고 칸을 넓힌다) */
function wrap(s, max, fs, bold) {
  if (TX.whole) max = Math.max(max, wordW(s, fs, bold));
  const out = []; let cur = '';
  const hard = () => { while (tw(cur, fs, bold) > max && [...cur].length > 1) { const cs = [...cur]; let k = cs.length - 1; while (k > 1 && tw(cs.slice(0, k).join(''), fs, bold) > max) k--; out.push(cs.slice(0, k).join('')); cur = cs.slice(k).join(''); } };
  String(s == null ? '' : s).split(/\s+/).filter(Boolean).forEach(word => {
    const t = cur ? cur + ' ' + word : word;
    if (!cur || tw(t, fs, bold) <= max) cur = t; else { out.push(cur); cur = word; }
    hard();
  });
  if (cur) out.push(cur);
  return out.length ? out : [''];
}
/* 줄 수는 그대로 두고 줄 길이를 고르게 */
function wrapBal(s, max, fs, bold) {
  const base = wrap(s, max, fs, bold);
  if (base.length < 2) return base;
  let lo = tw(s, fs, bold) / base.length, best = base;
  for (let m = lo; m < max; m += fs * .5) { const t = wrap(s, m, fs, bold); if (t.length <= base.length) { best = t; break; } }
  return best;
}
const linesW = (ls, fs, bold) => Math.max(0, ...ls.map(l => tw(l, fs, bold)));

/* ───────── 크기 · 색 ───────── */
function sizes(big) {
  const f = big ? 1.32 : 1, p = big ? 1.14 : 1;
  return {big: !!big, f, p, name: 17 * f, body: 15 * f, lab: 14 * f, small: 13 * f, lh: 1.36,
    M: 18 * p, gx: 66 * p, gy: 54 * p, pad: 14 * p, slot: Math.max(24 * p, 14 * f * 1.2 + 10 * p), labMax: 168 * f, sw: big ? 2.6 : 2.1, margin: 26 * p};
}
const LIGHT = {bg: ['soft', '#EEF2F8'], sheet: ['sheet', '#F8FAFD'], pane: ['line', '#D2D9E4'], ink: ['ink', '#16181D'], ln: ['ink2', '#353943'], mute: ['mute', '#59606E'],
  mot: ['l-mot', '#DEDCFF'], str: ['l-str', '#FFD8B0'], bus: ['l-bus', '#FFF3A6'], app: ['l-app', '#CDF3F6'], tec: ['l-tec', '#CBEBB8'], imp: ['l-imp', '#FFD3E6'], pla: ['l-pla', '#E9D9F7']};
const DARK = {bg: '#1C2129', sheet: '#161A21', pane: '#2B313C', ink: '#EEF0F4', ln: '#CFD4DC', mute: '#98A1B0',
  mot: '#484381', str: '#763F25', bus: '#635819', app: '#0B5B62', tec: '#3A643B', imp: '#763350', pla: '#5F3B74'};
const LAYER = ['mot', 'str', 'bus', 'app', 'tec', 'imp', 'pla'];
function css(theme, S) {
  const keys = Object.keys(LIGHT), vars = f => keys.map(k => `--g-${k}:${f(k)}`).join(';');
  const head = theme === 'light' ? `.adg-light{${vars(k => LIGHT[k][1])}}` : theme === 'dark' ? `.adg-dark{${vars(k => DARK[k])}}`
    : `.adg{${vars(k => `var(--${LIGHT[k][0]},${LIGHT[k][1]})`)}}@media (prefers-color-scheme:dark){.adg{${vars(k => `var(--${LIGHT[k][0]},${DARK[k]})`)}}}`;
  return head + `.adg text{font-family:var(--f-ui,"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif);fill:var(--g-ink)}` +
    `.adg .g-bg{fill:var(--g-bg)}.adg .g-sheet{fill:var(--g-sheet)}.adg .g-pane{fill:var(--g-pane);fill-opacity:.62}.adg text.g-mu{fill:var(--g-ln)}.adg text.g-inv{fill:var(--g-bg)}` +
    `.adg .g-ln{fill:none;stroke:var(--g-ln);stroke-width:${S.sw};stroke-linejoin:round;stroke-linecap:round}.adg .g-da{stroke-dasharray:${R(S.sw * 3.4)} ${R(S.sw * 2.6)}}` +
    `.adg .g-mk{fill:var(--g-ln);stroke:var(--g-ln);stroke-width:${S.sw};stroke-linejoin:round}.adg .g-mh{fill:var(--g-bg);stroke:var(--g-ln);stroke-width:${S.sw};stroke-linejoin:round}` +
    `.adg .g-dot{fill:var(--g-ln)}.adg .g-cut{stroke:var(--g-bg);stroke-width:${S.sw};fill:none}` +
    `.adg .g-todo .g-ln,.adg .g-todo .g-mh{stroke-dasharray:${R(S.sw * 3)} ${R(S.sw * 2.4)}}.adg .g-todo [data-n]>rect,.adg .g-todo [data-n]>ellipse{fill-opacity:.3;stroke:var(--g-ln);stroke-width:${R(S.sw * .8)};stroke-dasharray:${R(S.sw * 3)} ${R(S.sw * 2.4)}}.adg .g-dim{opacity:.28}.adg .g-ring{fill:none;stroke:var(--g-ink);stroke-width:${R(S.sw * 1.7)}}.adg .g-hot .g-ln{stroke-width:${R(S.sw * 1.6)}}` + LAYER.map(k => `.adg .g-${k}{fill:var(--g-${k})}`).join('') + `.adg .g-o1{fill-opacity:.38}.adg .g-o2{fill-opacity:.66}`;
}

/* ───────── 펜 — SVG 조각을 쌓고, 글자 자리를 적어 둔다(시험 · 겹침 확인용) ───────── */
function pen(S) {
  const o = [], texts = [];
  const P = {o, texts, add: s => { o.push(s); return P; },
    // y는 글자 밑줄(baseline). a: 정렬(start · middle · end), b: 굵기, c: 색 갈래, own: 이 글이 든 마디 id
    text(x, y, s, a) {
      a = a || {}; const fs = a.fs || S.body, bold = (a.b || 400) >= 600, w = tw(s, fs, bold), an = a.a || 'start';
      const x0 = an === 'middle' ? x - w / 2 : an === 'end' ? x - w : x;
      texts.push({x: x0, y: y - fs * .88, w, h: fs * 1.18, s: String(s), own: a.own || null, role: a.role || ''});
      o.push(`<text x="${R(x)}" y="${R(y)}" font-size="${R(fs)}"${a.b ? ` font-weight="${a.b}"` : ''}${an !== 'start' ? ` text-anchor="${an}"` : ''}${a.c ? ` class="${a.c}"` : ''}${a.i ? ' font-style="italic"' : ''}${a.u ? ' text-decoration="underline"' : ''}>${esc(s)}</text>`);
      return P;
    },
    // 여러 줄 — top은 글 묶음의 위쪽
    lines(ls, x, top, a) { const fs = (a && a.fs) || S.body, lh = fs * S.lh; ls.forEach((l, i) => P.text(x, top + i * lh + lh / 2 + fs * .35, l, a)); return P; },
    rect(x, y, w, h, c, rx) { o.push(`<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}"${rx ? ` rx="${R(rx)}"` : ''} class="${c}"/>`); return P; },
    path(d, c) { o.push(`<path d="${d}" class="${c}"/>`); return P; },
    line(x1, y1, x2, y2, c) { o.push(`<path d="M${R(x1)},${R(y1)} L${R(x2)},${R(y2)}" class="${c}"/>`); return P; },
    circle(cx, cy, r, c) { o.push(`<circle cx="${R(cx)}" cy="${R(cy)}" r="${R(r)}" class="${c}"/>`); return P; },
    ellipse(cx, cy, rx, ry, c) { o.push(`<ellipse cx="${R(cx)}" cy="${R(cy)}" rx="${R(rx)}" ry="${R(ry)}" class="${c}"/>`); return P; }
  };
  return P;
}
const fill = (l, o) => `g-${LAYER.includes(l) ? l : 'bus'}${o ? ' g-o' + o : ''}`;
const blockH = (n, fs, S) => n * fs * S.lh;

/* 사람 모양(액터) — 머리 · 몸 · 팔 · 다리 */
function stick(P, cx, top, h, S) {
  const r = h * .17, w = h * .46, neck = top + 2 * r, hip = top + h * .66, arm = top + h * .46;
  P.circle(cx, top + r, r, 'g-ln').path(`M${R(cx)},${R(neck)} L${R(cx)},${R(hip)} M${R(cx - w / 2)},${R(arm)} L${R(cx + w / 2)},${R(arm)} M${R(cx - w * .42)},${R(top + h)} L${R(cx)},${R(hip)} L${R(cx + w * .42)},${R(top + h)}`, 'g-ln');
  return {w, arm};
}

/* ───────── 마디 모양 — size(n, S) → {w, h, shape, …}, draw(P, n, b, S). b는 놓인 자리 {x, y, w, h} ───────── */
/* 속성 — 이름: 타입 = 초기값 (파생 속성은 앞에 /), 오퍼레이션 — 이름(매개변수: 타입): 반환. 글로 적어도 되고 칸으로 적어도 된다.
 * concept(개념 수준)이면 타입을 떼고 이름만 남긴다 */
const attrText = (a, concept) => {
  if (a && typeof a === 'object') return (a.derived ? '/ ' : '') + (a.vis ? a.vis + ' ' : '') + a.n + (!concept && a.t ? ': ' + a.t : '') + (!concept && a.d != null ? ' = ' + a.d : '');
  return concept ? String(a).replace(/\s*[:=].*$/, '') : String(a);
};
const opText = (o, concept) => {
  if (o && typeof o === 'object') return (o.vis ? o.vis + ' ' : '') + o.n + '(' + (concept ? '' : arr(o.params).join(', ')) + ')' + (!concept && o.ret ? ': ' + o.ret : '');
  return concept ? String(o).replace(/\(.*$/, '()') : String(o);
};
const KIND = {
  // 클래스 — 이름 · 속성 · 오퍼레이션 세 칸
  class: {
    l: 'bus',
    size(n, S, ctx) {
      const concept = ctx && (ctx.detail === 'concept' || ctx.detail === 'name'), cut = ctx && ctx.detail === 'name' ? 0 : concept ? (ctx.max || 2) : Infinity;
      const st = n.st ? `«${n.st}»` : '', at = arr(n.attrs).slice(0, cut).map(a => attrText(a, concept)), op = arr(n.ops).slice(0, cut).map(o => opText(o, concept)), max = 420 * S.f, pad = S.pad;
      const wl = ls => ls.map(l => wrap(l, max - pad * 2, S.body));
      const A = wl(at), O = wl(op), flat = x => x.reduce((a, b) => a.concat(b.map((l, i) => (i ? '  ' : '') + l)), []);
      const al = flat(A), ol = flat(O);
      const nl = TX.whole ? wrapBal(n.n, 160 * S.f, S.name, true) : [n.n];   // 이름 — 한국어는 한 줄, 영어는 길면 낱말에서 줄을 바꾼다
      const w = Math.max(132 * S.f, linesW(nl, S.name, true) + pad * 2, st ? tw(st, S.small) + pad * 2 : 0, linesW(al, S.body) + pad * 2, linesW(ol, S.body) + pad * 2);
      const nameOnly = ctx && ctx.detail === 'name', hn = Math.max((st ? S.small * S.lh : 0) + S.name * 1.5 * nl.length + pad * .9, nameOnly ? 62 * S.f : 0) /* 이름만 남길 때도 변에 선 셋은 나란히 댈 수 있게 */, cmp = ls => (ls.length ? blockH(ls.length, S.body, S) + pad * 1.1 : 0);
      const both = al.length || ol.length, ha = both ? Math.max(cmp(al), pad * 1.3) : 0, ho = both ? Math.max(cmp(ol), pad * 1.3) : 0;
      return {w, h: hn + ha + ho, shape: 'rect', hn, ha, ho, al, ol, st, nl};
    },
    draw(P, n, b, S) {
      const m = n.m, l = n.l || this.l, cx = b.x + b.w / 2, pad = S.pad;
      P.rect(b.x, b.y, b.w, m.hn, fill(l));
      if (m.ha) P.rect(b.x, b.y + m.hn, b.w, m.ha, fill(l, 1));
      if (m.ho) P.rect(b.x, b.y + m.hn + m.ha, b.w, m.ho, fill(l, 2));
      let y = b.y + (m.hn - (m.st ? S.small * S.lh : 0) - S.name * 1.5 * m.nl.length) / 2;
      if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; }
      m.nl.forEach((t, i) => P.text(cx, y + i * S.name * 1.5 + S.name * 1.5 / 2 + S.name * .35, t, {fs: S.name, b: 700, a: 'middle', own: n.id, i: n.abstract || n.st === 'abstract' || n.st === 'interface'}));
      if (m.al.length) P.lines(m.al, b.x + pad, b.y + m.hn + pad * .55, {own: n.id});
      if (m.ol.length) P.lines(m.ol, b.x + pad, b.y + m.hn + m.ha + pad * .55, {own: n.id});
    }
  },
  // 유스케이스 — 타원
  uc: {
    l: 'bus',
    size(n, S) {
      const ls = wrapBal(n.n, 150 * S.f, S.name, true), tw0 = linesW(ls, S.name, true), th = blockH(ls.length, S.name, S);
      return {w: Math.max(150 * S.f, tw0 * 1.42 + S.pad), h: Math.max(62 * S.f, th * 1.5 + S.pad * 1.9), shape: 'oval', ls, th};
    },
    draw(P, n, b, S) {
      P.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, fill(n.l || this.l));
      P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.name, b: 700, a: 'middle', own: n.id});
    }
  },
  // 액터 — 사람 모양 아래에 이름
  actor: {
    size(n, S) {
      const ls = wrap(n.n, 130 * S.f, S.name, true), fh = 78 * S.f, sub = n.sub ? wrap(n.sub, 130 * S.f, S.small) : [];
      const th = blockH(ls.length, S.name, S) + blockH(sub.length, S.small, S), aw = fh * .46;
      return {w: Math.max(aw + 8, linesW(ls, S.name, true), linesW(sub, S.small)), h: fh + 8 * S.p + th, shape: 'actor', ls, sub, fh, aw, ay: fh * .46};
    },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2;
      stick(P, cx, b.y, m.fh, S);
      const top = b.y + m.fh + 8 * S.p;
      P.lines(m.ls, cx, top, {fs: S.name, b: 700, a: 'middle', own: n.id});
      if (m.sub.length) P.lines(m.sub, cx, top + blockH(m.ls.length, S.name, S), {fs: S.small, b: 500, a: 'middle', c: 'g-mu', own: n.id});
    }
  },
  // 상태 — 둥근 네모. acts(entry / do / exit)가 있으면 이름 아래 칸
  state: {
    l: 'app',
    size(n, S) {
      const ls = wrapBal(n.n, 170 * S.f, S.name, true), acts = arr(n.acts).reduce((a, t) => a.concat(wrap(t, 230 * S.f, S.body).map((l, i) => (i ? '   ' : '') + l)), []), pad = S.pad;
      const hn = blockH(ls.length, S.name, S) + pad * 1.5, ha = acts.length ? blockH(acts.length, S.body, S) + pad * 1.2 : 0;
      return {w: Math.max(128 * S.f, linesW(ls, S.name, true) + pad * 2.6, linesW(acts, S.body) + pad * 2.2), h: Math.max(acts.length ? 0 : 52 * S.f, hn + ha), shape: 'rect', ls, acts, hn, ha, r: 13 * S.p};
    },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2;
      P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l), m.r);
      const hn = m.ha ? m.hn : b.h;
      P.lines(m.ls, cx, b.y + hn / 2 - blockH(m.ls.length, S.name, S) / 2, {fs: S.name, b: 700, a: 'middle', own: n.id});
      if (m.ha) { P.line(b.x, b.y + m.hn, b.x + b.w, b.y + m.hn, 'g-cut'); P.lines(m.acts, b.x + S.pad * 1.1, b.y + m.hn + S.pad * .6, {own: n.id}); }
    }
  },
  // 요구(SysML requirement) — «requirement»와 번호가 머리, 아래에 칸 이름과 글
  req: {
    l: 'mot',
    size(n, S) {
      const rows = arr(n.rows).filter(r => r && r[1] != null && r[1] !== '').map(([k, v]) => ({k: String(k), ls: wrap(String(v), 330 * S.f, S.body)}));
      const kw = Math.max(0, ...rows.map(r => tw(r.k, S.body, true))) + S.pad * 1.4, bw = Math.max(0, ...rows.map(r => linesW(r.ls, S.body))), st = `«${n.st || 'requirement'}»`;
      const hd = S.small * S.lh + S.name * 1.5 + S.pad * .9, body = rows.reduce((a, r) => a + blockH(r.ls.length, S.body, S) + S.pad * .75, S.pad * .7);
      return {w: Math.max(kw + bw + S.pad * 2.2, tw(n.n, S.name, true) + S.pad * 2, tw(st, S.small) + S.pad * 2, 200 * S.f), h: hd + (rows.length ? body : 0), shape: 'rect', rows, kw, hd, st};
    },
    draw(P, n, b, S) {
      const m = n.m, l = n.l || this.l, cx = b.x + b.w / 2;
      P.rect(b.x, b.y, b.w, m.hd, fill(l)); if (m.rows.length) P.rect(b.x, b.y + m.hd, b.w, b.h - m.hd, fill(l, 1));
      P.lines([m.st], cx, b.y + S.pad * .4, {fs: S.small, a: 'middle', own: n.id});
      P.text(cx, b.y + S.pad * .4 + S.small * S.lh + S.name * 1.5 / 2 + S.name * .35, n.n, {fs: S.name, b: 700, a: 'middle', own: n.id});
      let y = b.y + m.hd + S.pad * .7;
      m.rows.forEach(r => { P.lines([r.k], b.x + S.pad, y, {b: 700, own: n.id}); P.lines(r.ls, b.x + S.pad + m.kw, y, {own: n.id}); y += blockH(r.ls.length, S.body, S) + S.pad * .75; });
    }
  },
  // 꼬리표 달린 네모 — «testCase» · «block» 같은 스테레오타입과 이름
  tb: {
    l: 'tec',
    size(n, S) { const ls = wrapBal(n.n, 210 * S.f, S.body, true), st = n.st ? `«${n.st}»` : '', th = blockH(ls.length, S.body, S) + (st ? S.small * S.lh : 0); return {w: Math.max(110 * S.f, linesW(ls, S.body, true) + S.pad * 2, st ? tw(st, S.small) + S.pad * 2 : 0), h: th + S.pad * 1.3, shape: 'rect', ls, st, th}; },
    draw(P, n, b, S) { const m = n.m, cx = b.x + b.w / 2; let y = b.y + (b.h - m.th) / 2; P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l)); if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; } P.lines(m.ls, cx, y, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 컴포넌트 — 오른쪽 위에 컴포넌트 표시(네모에 꼭지 둘), 이름 아래에 작은 글(파일 · 함수 이름)
  comp: {
    l: 'app',
    size(n, S) { const ls = wrapBal(n.n, 160 * S.f, S.name, true), sub = arr(n.sub).reduce((a, t) => a.concat(wrap(String(t), 190 * S.f, S.small)), []), th = blockH(ls.length, S.name, S) + blockH(sub.length, S.small, S), ic = 20 * S.p; return {w: Math.max(128 * S.f, linesW(ls, S.name, true) + S.pad * 2 + ic * 1.4, linesW(sub, S.small) + S.pad * 2), h: th + S.pad * 2 + ic * .35, shape: 'rect', ls, sub, th, ic}; },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2, ic = m.ic, ix = b.x + b.w - ic - 7 * S.p, iy = b.y + 7 * S.p, ih = ic * .68;
      P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l));
      P.add(`<path d="M${R(ix + ic * .22)},${R(iy)} h${R(ic * .78)} v${R(ih)} h${R(-ic * .78)} Z M${R(ix)},${R(iy + ih * .2)} h${R(ic * .44)} v${R(ih * .22)} h${R(-ic * .44)} Z M${R(ix)},${R(iy + ih * .58)} h${R(ic * .44)} v${R(ih * .22)} h${R(-ic * .44)} Z" class="g-ln" style="stroke-width:${R(S.sw * .7)}"/>`);
      const top = b.y + (b.h - m.th) / 2 + ic * .14;
      P.lines(m.ls, cx, top, {fs: S.name, b: 700, a: 'middle', own: n.id});
      if (m.sub.length) P.lines(m.sub, cx, top + blockH(m.ls.length, S.name, S), {fs: S.small, b: 500, a: 'middle', c: 'g-mu', own: n.id});
    }
  },
  // 패키지 — 왼쪽 위에 폴더 귀가 달린 상자
  pkg: {
    l: 'app',
    size(n, S) {
      const st = n.st ? `«${n.st}»` : '', ls = wrapBal(n.n, 170 * S.f, S.name, true), sub = arr(n.sub || n.items).reduce((a, t) => a.concat(wrap(String(t), 210 * S.f, S.small)), []);
      const tabH = 12 * S.p, th = (st ? S.small * S.lh : 0) + blockH(ls.length, S.name, S) + (sub.length ? 3 * S.p + blockH(sub.length, S.small, S) : 0), bh = Math.max(48 * S.f, th + S.pad * 1.7);
      const w = Math.max(132 * S.f, linesW(ls, S.name, true) + S.pad * 2.2, st ? tw(st, S.small) + S.pad * 2 : 0, linesW(sub, S.small) + S.pad * 2.2), tabW = clamp(w * .38, 44 * S.p, 92 * S.p);
      return {w, h: tabH + bh, shape: 'rect', ls, sub, st, th, tabW, tabH, bh};
    },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2, ty = b.y + m.tabH;
      P.path(`M${R(b.x)},${R(b.y)} h${R(m.tabW)} l${R(4 * S.p)},${R(m.tabH)} H${R(b.x + b.w)} V${R(b.y + b.h)} H${R(b.x)} Z`, fill(n.l || this.l));
      P.line(b.x, ty, b.x + m.tabW + 4 * S.p, ty, 'g-cut');
      let y = ty + (m.bh - m.th) / 2;
      if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; }
      P.lines(m.ls, cx, y, {fs: S.name, b: 700, a: 'middle', own: n.id}); y += blockH(m.ls.length, S.name, S);
      if (m.sub.length) P.lines(m.sub, cx, y + 3 * S.p, {fs: S.small, b: 500, a: 'middle', c: 'g-mu', own: n.id});
    }
  },
  // 산출물(배치) — 오른쪽 위에 접힌 문서 표시
  art: {
    l: 'tec',
    size(n, S) {
      const st = n.st ? `«${n.st}»` : '', ls = wrapBal(n.n, 165 * S.f, S.name, true), sub = arr(n.sub).reduce((a, t) => a.concat(wrap(String(t), 195 * S.f, S.small)), []);
      const ic = 15 * S.p, th = (st ? S.small * S.lh : 0) + blockH(ls.length, S.name, S) + (sub.length ? 2 * S.p + blockH(sub.length, S.small, S) : 0);
      return {w: Math.max(128 * S.f, linesW(ls, S.name, true) + S.pad * 2 + ic * 1.6, st ? tw(st, S.small) + S.pad * 2 + ic * 1.4 : 0, linesW(sub, S.small) + S.pad * 2), h: th + S.pad * 1.9 + ic * .25, shape: 'rect', ls, sub, st, th, ic};
    },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2, ic = m.ic, ix = b.x + b.w - ic - 8 * S.p, iy = b.y + 7 * S.p, ih = ic * 1.18, fd = ic * .36;
      P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l));
      if (!n.todo) P.add(`<path d="M${R(ix)},${R(iy)} h${R(ic - fd)} l${R(fd)},${R(fd)} v${R(ih - fd)} h${R(-ic)} Z M${R(ix + ic - fd)},${R(iy)} v${R(fd)} h${R(fd)}" class="g-ln" style="fill:none;stroke-width:${R(S.sw * .7)}"/>`);
      let y = b.y + (b.h - m.th) / 2 + ic * .1;
      if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; }
      P.lines(m.ls, cx, y, {fs: S.name, b: 700, a: 'middle', own: n.id}); y += blockH(m.ls.length, S.name, S);
      if (m.sub.length) P.lines(m.sub, cx, y + 2 * S.p, {fs: S.small, b: 500, a: 'middle', c: 'g-mu', own: n.id});
    }
  },
  // 노드(배치) — 입체 상자
  node: {
    l: 'tec',
    size(n, S) {
      const st = n.st ? `«${n.st}»` : '', ls = wrapBal(n.n, 175 * S.f, S.name, true), sub = arr(n.sub || n.items).reduce((a, t) => a.concat(wrap(String(t), 205 * S.f, S.small)), []);
      const dp = 10 * S.p, th = (st ? S.small * S.lh : 0) + blockH(ls.length, S.name, S) + (sub.length ? 3 * S.p + blockH(sub.length, S.small, S) : 0);
      const fw = Math.max(132 * S.f, linesW(ls, S.name, true) + S.pad * 2.2, st ? tw(st, S.small) + S.pad * 2 : 0, linesW(sub, S.small) + S.pad * 2.2), fh = Math.max(50 * S.f, th + S.pad * 1.7);
      return {w: fw + dp, h: fh + dp, shape: 'rect', ls, sub, st, th, dp, fw, fh};
    },
    draw(P, n, b, S) {
      const m = n.m, d = m.dp, x1 = b.x + b.w - d, y0 = b.y + d, cx = b.x + (b.w - d) / 2, l = n.l || this.l;
      P.rect(b.x, y0, b.w - d, b.h - d, fill(l));
      P.path(`M${R(b.x)},${R(y0)} l${R(d)},${R(-d)} H${R(b.x + b.w)} l${R(-d)},${R(d)} Z`, fill(l, 2));
      P.path(`M${R(x1)},${R(y0)} l${R(d)},${R(-d)} V${R(b.y + b.h - d)} l${R(-d)},${R(d)} Z`, fill(l, 1));
      P.add(`<path d="M${R(b.x)},${R(y0)} l${R(d)},${R(-d)} H${R(b.x + b.w)} V${R(b.y + b.h - d)} l${R(-d)},${R(d)} H${R(b.x)} Z M${R(b.x)},${R(y0)} H${R(x1)} V${R(b.y + b.h)} M${R(x1)},${R(y0)} l${R(d)},${R(-d)}" class="g-ln" style="stroke-width:${R(S.sw * .7)}"/>`);
      let y = y0 + (b.h - d - m.th) / 2;
      if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; }
      P.lines(m.ls, cx, y, {fs: S.name, b: 700, a: 'middle', own: n.id}); y += blockH(m.ls.length, S.name, S);
      if (m.sub.length) P.lines(m.sub, cx, y + 3 * S.p, {fs: S.small, b: 500, a: 'middle', c: 'g-mu', own: n.id});
    }
  },
  // 참여자(커뮤니케이션) — ": 이름" 네모
  life: {
    l: 'app',
    size(n, S) {
      const nm = String(n.n || '').includes(':') ? n.n : ': ' + n.n, st = n.st ? `«${n.st}»` : '', ls = wrapBal(nm, 175 * S.f, S.name, true);
      const th = (st ? S.small * S.lh : 0) + blockH(ls.length, S.name, S);
      return {w: Math.max(124 * S.f, linesW(ls, S.name, true) + S.pad * 2, st ? tw(st, S.small) + S.pad * 2 : 0), h: Math.max(50 * S.f, th + S.pad * 1.4), shape: 'rect', ls, st, th};
    },
    draw(P, n, b, S) {
      const m = n.m, cx = b.x + b.w / 2; let y = b.y + (b.h - m.th) / 2;
      P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l));
      if (m.st) { P.lines([m.st], cx, y, {fs: S.small, a: 'middle', own: n.id}); y += S.small * S.lh; }
      P.lines(m.ls, cx, y, {fs: S.name, b: 700, a: 'middle', own: n.id});
    }
  },
  // 인터페이스 — 공(내놓는 쪽에서 선으로 잇는다). 쓰는 쪽은 소켓(반원)으로 감싼다. 이름은 공 아래
  iface: {
    size(n, S) { const ls = wrapBal(n.n || '', 120 * S.f, S.lab, true), th = blockH(ls.length, S.lab, S), d = 15 * S.p, lw = linesW(ls, S.lab, true); return {w: Math.max(d, lw), h: d + 9 * S.p + th, shape: 'circle', below: true, d, ls, th, lw}; },
    draw(P, n, b, S) { P.circle(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 'g-mh'); if (n.nameBox) P.lines(n.m.ls, n.nameBox.x + n.nameBox.w / 2, n.nameBox.y, {fs: S.lab, b: 600, a: 'middle', role: 'port'}); }
  },
  // 엔티티(ER) — 이름과 속성. 'PK 이름'은 기본 키(밑줄), 'FK 이름'은 외부 키
  entity: {
    l: 'app',
    size(n, S) {
      const at = arr(n.attrs).map(a => { const o = typeof a === 'string' ? (m => (m ? {n: m[2], [m[1].toLowerCase()]: true} : {n: a}))(a.match(/^(PK|FK)\s+(.*)$/)) : a; return {n: o.n, tag: o.pk ? 'PK' : o.fk ? 'FK' : '', pk: !!o.pk}; });
      const tg = at.some(a => a.tag) ? tw('PK', S.small, true) + 10 * S.p : 0, hn = S.name * 1.5 + S.pad * .9, ha = at.length ? blockH(at.length, S.body, S) + S.pad * 1.1 : 0;
      return {w: Math.max(132 * S.f, tw(n.n, S.name, true) + S.pad * 2, tg + Math.max(0, ...at.map(a => tw(a.n, S.body))) + S.pad * 2), h: hn + ha, shape: 'rect', at, tg, hn, ha};
    },
    draw(P, n, b, S) {
      const m = n.m, l = n.l || this.l, lh = S.body * S.lh;
      P.rect(b.x, b.y, b.w, m.hn, fill(l)); if (m.ha) P.rect(b.x, b.y + m.hn, b.w, m.ha, fill(l, 1));
      P.text(b.x + b.w / 2, b.y + m.hn / 2 + S.name * .35, n.n, {fs: S.name, b: 700, a: 'middle', own: n.id});
      m.at.forEach((a, i) => { const y = b.y + m.hn + S.pad * .55 + i * lh + lh / 2 + S.body * .35; if (a.tag) P.text(b.x + S.pad, y, a.tag, {fs: S.small, b: 700, c: 'g-mu', own: n.id}); P.text(b.x + S.pad + m.tg, y, a.n, {own: n.id, u: a.pk}); });
    }
  },
  // 관계(ER) — 마름모 안에 이름
  rel: {
    size(n, S) { const ls = wrapBal(n.n || '', 96 * S.f, S.body, true), lw = linesW(ls, S.body, true), th = blockH(ls.length, S.body, S); return {w: lw * 1.75 + S.pad * 2.2, h: th * 2 + S.pad * 2, shape: 'diamond', ls, th}; },
    draw(P, n, b, S) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; P.path(`M${R(cx)},${R(b.y)} L${R(b.x + b.w)},${R(cy)} L${R(cx)},${R(b.y + b.h)} L${R(b.x)},${R(cy)} Z`, 'g-pane'); P.lines(n.m.ls, cx, cy - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 객체 — "이름 : 클래스"에 밑줄, 아래에 값(이름 = 값)
  obj: {
    l: 'bus',
    size(n, S) { const ls = wrapBal(n.n, 230 * S.f, S.name, true), sl = arr(n.slots).reduce((a, t) => a.concat(wrap(String(t), 300 * S.f, S.body).map((x, i) => (i ? '  ' : '') + x)), []), hn = blockH(ls.length, S.name, S) + S.pad * 1.1, ha = sl.length ? blockH(sl.length, S.body, S) + S.pad * 1.1 : 0; return {w: Math.max(132 * S.f, linesW(ls, S.name, true) + S.pad * 2, linesW(sl, S.body) + S.pad * 2), h: hn + ha, shape: 'rect', ls, sl, hn, ha}; },
    draw(P, n, b, S) { const m = n.m, l = n.l || this.l; P.rect(b.x, b.y, b.w, m.hn, fill(l)); if (m.ha) P.rect(b.x, b.y + m.hn, b.w, m.ha, fill(l, 1)); P.lines(m.ls, b.x + b.w / 2, b.y + S.pad * .55, {fs: S.name, b: 700, a: 'middle', own: n.id, u: true}); if (m.sl.length) P.lines(m.sl, b.x + S.pad, b.y + m.hn + S.pad * .55, {own: n.id}); }
  },
  // 자료 흐름도 — 처리(동그라미) · 저장소(위아래 줄만 있는 네모) · 바깥(네모)
  process: {
    l: 'app',
    size(n, S) { const ls = wrapBal(n.n, 120 * S.f, S.body, true), lw = linesW(ls, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max(110 * S.f, lw * 1.42 + S.pad), h: Math.max(64 * S.f, th * 1.5 + S.pad * 1.9), shape: 'oval', ls, th}; },
    draw(P, n, b, S) { P.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, fill(n.l || this.l)); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  store: {
    l: 'tec',
    size(n, S) { const ls = wrapBal(n.n, 170 * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max(120 * S.f, linesW(ls, S.body, true) + S.pad * 2.4), h: Math.max(44 * S.f, th + S.pad * 1.4), shape: 'rect', ls, th}; },
    draw(P, n, b, S) { P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l, 1)); P.path(`M${R(b.x)},${R(b.y)} h${R(b.w)} M${R(b.x)},${R(b.y + b.h)} h${R(b.w)}`, 'g-ln'); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  ext: {
    l: 'bus',
    size(n, S) { const ls = wrapBal(n.n, 150 * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max(110 * S.f, linesW(ls, S.body, true) + S.pad * 2.2), h: Math.max(48 * S.f, th + S.pad * 1.5), shape: 'rect', ls, th}; },
    draw(P, n, b, S) { P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l)); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 부품 — 객체 안에 든 것(복합 구조 다이어그램의 part)
  part: {
    l: 'app',
    size(n, S) { const ls = wrapBal(n.n, 92 * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max(84 * S.f, linesW(ls, S.body, true) + S.pad * 1.6), h: Math.max(40 * S.f, th + S.pad * 1.2), shape: 'rect', ls, th}; },
    draw(P, n, b, S) { P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l)); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 포트 — 테두리 위의 작은 네모. 이름은 바깥에(위쪽 포트는 위, 아래쪽 포트는 아래)
  port: {
    size(n, S) { const ls = wrapBal(n.n || '', 88 * S.f, S.lab, true), th = blockH(ls.length, S.lab, S), sq = 14 * S.p; return {w: Math.max(sq, linesW(ls, S.lab, true)), h: sq + 5 * S.p + th, shape: 'rect', ls, th, sq, port: true}; },
    draw(P, n, b, S) { P.add(`<rect x="${R(b.x)}" y="${R(b.y)}" width="${R(b.w)}" height="${R(b.h)}" class="g-sheet" style="stroke:var(--g-ln);stroke-width:${R(S.sw)}"/>`); if (n.nameBox) P.lines(n.m.ls, n.nameBox.x + n.nameBox.w / 2, n.nameBox.y, {fs: S.lab, b: 600, a: 'middle', role: 'port'}); }
  },
  // 보드의 상자 — 이어진 것 그림
  box: {
    l: 'app',
    size(n, S) { const ls = wrapBal(n.n, 116 * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max(96 * S.f, linesW(ls, S.body, true) + S.pad * 1.8), h: Math.max(42 * S.f, th + S.pad * 1.3, (n.minH || 0) * S.p), shape: 'rect', ls, th}; },
    draw(P, n, b, S) { P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l)); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: n.center ? 700 : 600, a: 'middle', own: n.id}); }
  },
  // 액션 — 둥근 네모
  action: {
    l: 'app',
    size(n, S, ctx) { const ls = wrapBal(n.n, (ctx && ctx.wide ? 92 : 168) * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max((ctx && ctx.wide ? 66 : 96) * S.f, linesW(ls, S.body, true) + S.pad * 2.2), h: Math.max(40 * S.f, th + S.pad * 1.3), shape: 'rect', ls, th, r: 14 * S.p}; },
    draw(P, n, b, S) { P.rect(b.x, b.y, b.w, b.h, fill(n.l || this.l), n.m.r); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 객체 노드 — 각진 네모(흐름을 타고 넘어가는 것)
  object: {
    size(n, S, ctx) { const ls = wrapBal(n.n, (ctx && ctx.wide ? 96 : 160) * S.f, S.body, true), th = blockH(ls.length, S.body, S); return {w: Math.max((ctx && ctx.wide ? 66 : 90) * S.f, linesW(ls, S.body, true) + S.pad * 2), h: Math.max(36 * S.f, th + S.pad * 1.1), shape: 'rect', ls, th}; },
    draw(P, n, b, S) { P.add(`<rect x="${R(b.x)}" y="${R(b.y)}" width="${R(b.w)}" height="${R(b.h)}" class="g-sheet" style="stroke:var(--g-ln);stroke-width:${R(S.sw * .8)}"/>`); P.lines(n.m.ls, b.x + b.w / 2, b.y + b.h / 2 - n.m.th / 2, {fs: S.body, b: 600, a: 'middle', own: n.id}); }
  },
  // 포크 · 조인 — 굵은 막대
  fork: {size: (n, S, ctx) => (ctx && ctx.wide ? {w: 7 * S.p, h: (n.w || 110) * S.p * .7, shape: 'rect', bar: true} : {w: (n.w || 110) * S.p, h: 7 * S.p, shape: 'rect', bar: true}), draw(P, n, b) { P.rect(b.x, b.y, b.w, b.h, 'g-dot', 2); }},
  // 흐름 종료 — 동그라미 안 가위표
  flowend: {size: (n, S) => ({w: 24 * S.p, h: 24 * S.p, shape: 'circle'}), draw(P, n, b) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2, r = b.w / 2 - 1, k = r * .7; P.circle(cx, cy, r, 'g-mh').path(`M${R(cx - k)},${R(cy - k)} L${R(cx + k)},${R(cy + k)} M${R(cx + k)},${R(cy - k)} L${R(cx - k)},${R(cy + k)}`, 'g-ln'); }},
  // 시작 — 검은 점 · 끝 — 과녁 · 히스토리 — 동그라미 안 H · 갈림 — 마름모
  start: {size: (n, S) => ({w: 22 * S.p, h: 22 * S.p, shape: 'circle'}), draw(P, n, b) { P.circle(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, 'g-dot'); }},
  end: {size: (n, S) => ({w: 26 * S.p, h: 26 * S.p, shape: 'circle'}), draw(P, n, b) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; P.circle(cx, cy, b.w / 2 - 1, 'g-mh').circle(cx, cy, b.w / 2 - 6.5, 'g-dot'); }},
  history: {size: (n, S) => ({w: 34 * S.p, h: 34 * S.p, shape: 'circle'}), draw(P, n, b, S) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; P.circle(cx, cy, b.w / 2 - 1, 'g-mh').text(cx, cy + S.lab * .36, n.deep ? 'H*' : 'H', {fs: S.lab, b: 700, a: 'middle', own: n.id}); }},
  choice: {size: (n, S) => ({w: 36 * S.p, h: 30 * S.p, shape: 'diamond'}), draw(P, n, b) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; P.path(`M${R(cx)},${R(b.y)} L${R(b.x + b.w)},${R(cy)} L${R(cx)},${R(b.y + b.h)} L${R(b.x)},${R(cy)} Z`, 'g-mh'); }}
};
KIND.join = KIND.fork; KIND.decision = KIND.merge = KIND.choice;

/* ───────── 선 종류 — dash: 점선, end · start: 끝 모양(open 열린 화살 · tri 빈 삼각 · fill 찬 화살 · dia 빈 마름모 · diaf 찬 마름모), lab: 기본 말 ───────── */
const EDGE = {
  assoc: {}, link: {}, dir: {end: 'open'}, gen: {end: 'tri'}, real: {dash: 1, end: 'tri'}, dep: {dash: 1, end: 'open'},
  agg: {start: 'dia'}, comp: {start: 'diaf'}, include: {dash: 1, end: 'open', lab: '«include»'}, extend: {dash: 1, end: 'open', lab: '«extend»'},
  tr: {end: 'open'}, flow: {end: 'open'}, oflow: {end: 'open'},
  // 요구 다이어그램(SysML) — 모두 점선 화살표에 스테레오타입
  refine: {dash: 1, end: 'open', lab: '«refine»'}, satisfy: {dash: 1, end: 'open', lab: '«satisfy»'}, verify: {dash: 1, end: 'open', lab: '«verify»'}, derive: {dash: 1, end: 'open', lab: '«deriveReqt»'}, trace: {dash: 1, end: 'open', lab: '«trace»'},
  // 컴포넌트 — provide: 내놓는 인터페이스(공)로 가는 선, require: 쓰는 인터페이스를 소켓으로 감싼다. ER — rel: 엔티티와 관계를 잇는 선. DFD — dflow: 자료 흐름
  provide: {}, require: {end: 'socket'}, rel: {}, dflow: {end: 'fill'},
  // 패키지 · 배치 — 점선 화살표에 스테레오타입, 노드 사이 통신 길(comm)
  import: {dash: 1, end: 'open', lab: '«import»'}, access: {dash: 1, end: 'open', lab: '«access»'}, merge: {dash: 1, end: 'open', lab: '«merge»'},
  comm: {}, deploy: {dash: 1, end: 'open', lab: '«deploy»'}, manifest: {dash: 1, end: 'open', lab: '«manifest»'}
};
const MLEN = {open: 0, fill: 0, tri: 15, dia: 19, diaf: 19, socket: 5.5}, MPAD = {open: 12, fill: 12, tri: 15, dia: 19, diaf: 19, socket: 8};   // 선을 줄이는 길이 · 끝 글이 비켜 설 길이
/* 종류마다 — dir: 알아서 놓을 때의 방향, kinds: 쓸 수 있는 마디, edges: 쓸 수 있는 선(첫째가 기본), group: 묶음 모양, up: 받는 쪽을 위에 두는 선 */
const DEF = {
  usecase: {dir: 'LR', kinds: ['uc', 'actor'], edges: ['assoc', 'include', 'extend', 'gen', 'dir'], group: 'system'},
  class: {dir: 'TB', kinds: ['class'], edges: ['assoc', 'dir', 'gen', 'real', 'agg', 'comp', 'dep'], up: ['gen', 'real'], group: 'frame'},
  state: {dir: 'LR', kinds: ['state', 'start', 'end', 'history', 'choice'], edges: ['tr'], group: 'composite'},
  // 액티비티 — 위에서 아래로 흐른다. lanes를 적으면 세로 스윔레인(마디의 lane이 칸이 된다)
  activity: {dir: 'TB', kinds: ['action', 'start', 'end', 'flowend', 'decision', 'merge', 'fork', 'join', 'object'], edges: ['flow', 'oflow'], group: 'frame', flowDown: true, M: 12, gy: 30, gx: 44}
};
DEF.requirement = {dir: 'LR', kinds: ['req', 'uc', 'tb', 'box'], edges: ['refine', 'satisfy', 'verify', 'derive', 'trace'], group: 'frame'};
DEF.component = {dir: 'LR', kinds: ['comp', 'iface'], edges: ['dep', 'provide', 'require', 'assoc'], group: 'frame'};
DEF.package = {dir: 'TB', kinds: ['pkg'], edges: ['dep', 'import', 'access', 'merge'], group: 'package'};
DEF.deployment = {dir: 'LR', kinds: ['art', 'node', 'comp'], edges: ['dep', 'comm', 'deploy', 'manifest', 'flow'], group: 'node'};
DEF.communication = {dir: 'LR', kinds: ['life'], edges: ['link'], group: 'frame', beside: true};   // beside: 세로 선의 말은 칸 사이 빈 자리에 놓는다
DEF.er = {dir: 'LR', kinds: ['entity', 'rel'], edges: ['rel'], group: 'frame'};
DEF.object = {dir: 'LR', kinds: ['obj'], edges: ['link'], group: 'frame'};
DEF.dfd = {dir: 'LR', kinds: ['process', 'store', 'ext'], edges: ['dflow'], group: 'frame'};
// 객체 안쪽(복합 구조) — 위에서 아래로. 포트는 객체 테두리 위에 놓는다. 이어진 것 — 들어오는 것은 왼쪽, 나가는 것은 오른쪽
DEF.composite = {dir: 'TB', kinds: ['part', 'port'], edges: ['flow', 'link'], group: 'object', flowDown: true, noFlip: true, ports: true, M: 12, gx: 28, gy: 58, labMax: 96, margin: 10};
DEF.context = {dir: 'LR', kinds: ['box'], edges: ['flow'], group: 'frame', hub: true, M: 12, gx: 44, gy: 14, margin: 10};
const MULT = /^(\*|\d+|[nNmM])(\.\.(\*|\d+|[nNmM]))?$/;

/* 선 한 줄을 같은 꼴로 — [보내는, 받는, 종류, 말, {a, b, from, to, …}] 또는 {a, b, k, t, …} */
function edgeOf(e, def) {
  const x = Array.isArray(e) ? Object.assign({}, e[4] || {}, {ma: (e[4] || {}).a, mb: (e[4] || {}).b, a: e[0], b: e[1], k: e[2], t: e[3]}) : Object.assign({}, e, {ma: e.ma, mb: e.mb});
  x.k = x.k || def.edges[0];
  if (x.t && typeof x.t === 'object') x.t = [x.t.ev, x.t.guard ? `[${x.t.guard}]` : '', x.t.act ? `/ ${x.t.act}` : ''].filter(Boolean).join(' ');
  if (!x.t && (x.ev || x.guard || x.act)) x.t = [x.ev, x.guard ? `[${x.guard}]` : '', x.act ? `/ ${x.act}` : ''].filter(Boolean).join(' ');
  if (!x.t && EDGE[x.k] && EDGE[x.k].lab) x.t = EDGE[x.k].lab;
  return x;
}

/* ───────── 자리 — row · col을 안 적은 마디는 선의 방향을 따라 차례로 놓는다(빈 칸에만) ───────── */
function place(N, E, def, warns) {
  const idx = {}; N.forEach((n, i) => { idx[n.id] = i; });
  const rank = N.map(() => 0);
  for (let pass = 0; pass < N.length; pass++) E.forEach(e => {
    let a = idx[e.a], b = idx[e.b]; if (a == null || b == null || a === b) return;
    if ((def.up || []).includes(e.k)) [a, b] = [b, a];
    if (a < b && rank[b] < rank[a] + 1) rank[b] = rank[a] + 1;     // 앞에 적은 마디에서 뒤에 적은 마디로 가는 선만 센다(돌아오는 선은 빼서 끝이 난다)
  });
  const used = new Set(), key = (r, c) => r + ',' + c;
  N.forEach(n => { if (Number.isFinite(n.row) && Number.isFinite(n.col)) { if (used.has(key(n.row, n.col))) { warns.push(TX.cellMoved(n.id, n.row, n.col)); n.col = undefined; n.clash = true; } else used.add(key(n.row, n.col)); } });
  N.forEach((n, i) => {
    if (Number.isFinite(n.row) && Number.isFinite(n.col)) return;
    const lr = def.dir === 'LR';
    let r = Number.isFinite(n.row) ? n.row : lr ? null : rank[i], c = Number.isFinite(n.col) ? n.col : lr ? rank[i] : null;
    if (r == null) { r = 0; while (used.has(key(r, c))) r++; } else if (c == null) { c = 0; while (used.has(key(r, c))) c++; } else while (used.has(key(r, c))) { if (lr) c++; else r++; }
    n.row = r; n.col = c; used.add(key(r, c));
  });
  // 빈 줄 · 빈 칸은 당긴다
  const rs = [...new Set(N.map(n => n.row))].sort((a, b) => a - b), cs = [...new Set(N.map(n => n.col))].sort((a, b) => a - b);
  N.forEach(n => { n.ri = rs.indexOf(n.row); n.ci = cs.indexOf(n.col); });
  return {nr: rs.length, nc: cs.length};
}

/* ───────── 변 위의 점 — off는 변 가운데에서 벗어난 거리. sx · sy는 마디에서 M만큼 떨어진 곳(선이 여기서부터 꺾인다) ───────── */
const OUT = {r: [1, 0], l: [-1, 0], t: [0, -1], b: [0, 1]}, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], DIR_OF = {r: 0, b: 1, l: 2, t: 3};
const H5 = v => Math.round(v * 2) / 2;   // 길 찾기 격자(0.5 단위)에 맞춘다 — 선 끝이 비스듬해지지 않게
function sidePt(b, side, off, M) {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2; let x, y;
  if (side === 'l' || side === 'r') {
    const s = side === 'r' ? 1 : -1; y = H5(cy + off);
    if (b.shape === 'oval' || b.shape === 'circle') { const t = clamp(off / (b.h / 2), -.95, .95); x = cx + s * (b.w / 2) * Math.sqrt(1 - t * t); }
    else if (b.shape === 'actor') { y = H5(b.y + b.ay); x = cx + s * (b.aw / 2 + 7); }
    else x = cx + s * b.w / 2;
    return {x, y, sx: H5(cx + s * (b.w / 2 + M)), sy: y, side};
  }
  const s = side === 'b' ? 1 : -1; x = H5(cx + off);
  if (b.shape === 'oval' || b.shape === 'circle') { const t = clamp(off / (b.w / 2), -.95, .95); y = cy + s * (b.h / 2) * Math.sqrt(1 - t * t); }
  else if (side === 't' && b.tabH && x > b.x + b.tabW) y = b.y + b.tabH;
  else y = cy + s * b.h / 2;
  return {x, y, sx: x, sy: H5(cy + s * (b.h / 2 + M)), side};
}
// 한 변에 선을 몇 개까지 나란히 댈 수 있나(길이). 0이면 한 점에 모인다
const slotLen = (b, side) => b.shape === 'rect' ? (side === 'l' || side === 'r' ? b.h - 2 * Math.min(b.r || 0, b.h * .22) - 12 : b.w - 2 * (b.r || 0) - 18) : b.shape === 'oval' ? (side === 'l' || side === 'r' ? b.h : b.w) * .5 : 0;

/* ───────── 길 찾기 — 줄(마디 둘레 · 칸 사이 길)이 만드는 격자 위에서 꺾임이 적고 남의 선과 겹치지 않는 길을 고른다 ───────── */
// 값(hf)과 자리(hs)를 나란히 둔 힙 — 짝을 배열로 만들지 않아 가볍다. 올리고 내리는 차례는 그림이 달라지지 않게 그대로 지킨다
let hf = new Float64Array(4096), hs = new Int32Array(4096), hn = 0;
function heapPush(f, st) {
  if (hn === hf.length) { const a = new Float64Array(hn * 2), b = new Int32Array(hn * 2); a.set(hf); b.set(hs); hf = a; hs = b; }
  let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hf[i] = hf[p]; hs[i] = hs[p]; i = p; } hf[i] = f; hs[i] = st;
}
function heapPop() { // 맨 앞을 빼고 자리(st)를 돌려준다. 그 값은 부르기 전에 hf[0]에서 읽는다
  const top = hs[0], n = --hn, f = hf[n], st = hs[n]; let i = 0;
  for (;;) { const l = 2 * i + 1, r = l + 1; if (l >= n) break; let m = -1, v = f; if (hf[l] < v) { m = l; v = hf[l]; } if (r < n && hf[r] < v) m = r; if (m < 0) break; hf[i] = hf[m]; hs[i] = hs[m]; i = m; }
  hf[i] = f; hs[i] = st; return top;
}
const uniq = a => { const s = [...new Set(a.map(v => Math.round(v * 2) / 2))].sort((x, y) => x - y); return s; };
function makeGrid(xs, ys, obst, still) { // still: 길을 놓는 동안 바뀌지 않는 벌점(묶음 · 레인의 테두리) — 토막마다 한 번만 센다
  xs = uniq(xs); ys = uniq(ys);
  const nx = xs.length, ny = ys.length, N4 = nx * ny * 4, shut = new Int8Array(N4), pay = new Float64Array(N4).fill(-1); // shut: 0 아직 모름 · 1 지난다 · 2 막혔다
  const hit = (x1, y1, x2, y2) => { for (let k = 0; k < obst.length; k++) { const o = obst[k]; if ((x1 > x2 ? x1 : x2) > o.x && (x1 < x2 ? x1 : x2) < o.x + o.w && (y1 > y2 ? y1 : y2) > o.y && (y1 < y2 ? y1 : y2) < o.y + o.h) return true; } return false; };
  const blocked = (k, x1, y1, x2, y2) => (shut[k] || (shut[k] = hit(x1, y1, x2, y2) ? 2 : 1)) === 2;
  const base = (k, x1, y1, x2, y2) => pay[k] < 0 ? (pay[k] = still(x1, y1, x2, y2)) : pay[k];
  const at = (x, y) => { const i = xs.indexOf(Math.round(x * 2) / 2), j = ys.indexOf(Math.round(y * 2) / 2); return i < 0 || j < 0 ? null : [i, j]; };
  return {xs, ys, nx, ny, blocked, base, at, dist: new Float64Array(N4), prev: new Int32Array(N4), far: new Float64Array(nx * ny)};
}
/* starts: [{x, y, d, c}] · goals: [{x, y, d, c}] (d: 그 점을 지나는 방향) · pen(x1, y1, x2, y2): 그 토막의 벌점 가운데 길마다 달라지는 몫(없으면 null) */
function findPath(G, starts, goals, pen, BEND) {
  const {xs, ys, nx, ny, blocked, base} = G, dist = G.dist.fill(Infinity), prev = G.prev.fill(-1), far = G.far.fill(-1), goalAt = new Map(); hn = 0;
  goals.forEach((g, gi) => { const p = G.at(g.x, g.y); if (p) { const k = p[0] * ny + p[1]; if (!goalAt.has(k)) goalAt.set(k, []); goalAt.get(k).push(Object.assign({gi}, g)); } });
  // 남은 거리의 어림(가장 가까운 도착점까지 가로 + 세로) — 볼 곳을 줄인다
  const gn = goals.length, hx = (i, j) => { const n = i * ny + j; let m = far[n]; if (m >= 0) return m; m = Infinity; for (let k = 0; k < gn; k++) { const d = Math.abs(xs[i] - goals[k].x) + Math.abs(ys[j] - goals[k].y); if (d < m) m = d; } return far[n] = m; };
  starts.forEach((s, si) => { const p = G.at(s.x, s.y); if (!p) return; const st = (p[0] * ny + p[1]) * 4 + s.d; if (s.c < dist[st]) { dist[st] = s.c; prev[st] = -2 - si; heapPush(s.c + hx(p[0], p[1]), st); } });
  let best = Infinity, bestSt = -1, bestGoal = null;
  while (hn) {
    const f = hf[0], st = heapPop();
    if (f >= best) break;
    const d = st & 3, node = st >> 2, i = (node / ny) | 0, j = node - i * ny, c = dist[st], x = xs[i], y = ys[j];
    if (f > c + hx(i, j) + 1e-9) continue;
    const gs = goalAt.get(node);
    if (gs) gs.forEach(g => { const t = c + (d === g.d ? 0 : BEND) + g.c; if (t < best) { best = t; bestSt = st; bestGoal = g; } });
    for (let nd = 0; nd < 4; nd++) {
      if (((nd + 2) & 3) === d) continue;
      const ni = i + DIRS[nd][0], nj = j + DIRS[nd][1]; if (ni < 0 || nj < 0 || ni >= nx || nj >= ny) continue;
      const k = node * 4 + nd, nix = xs[ni], njy = ys[nj], ns = (ni * ny + nj) * 4 + nd, c0 = c + (Math.abs(nix - x) + Math.abs(njy - y)) + (nd === d ? 0 : BEND);
      if (c0 >= dist[ns] || blocked(k, x, y, nix, njy)) continue; // 벌점은 0보다 작지 않다 — 벌써 더 짧은 길이 있으면 막혔는지도 셀 것이 없다
      const nc = c0 + (base(k, x, y, nix, njy) + (pen ? pen(x, y, nix, njy) : 0));
      if (nc < dist[ns]) { dist[ns] = nc; prev[ns] = st; heapPush(nc + hx(ni, nj), ns); }
    }
  }
  if (bestSt < 0) return null;
  const pts = []; let st = bestSt;
  while (st >= 0) { const node = st >> 2; pts.push([xs[(node / ny) | 0], ys[node % ny]]); st = prev[st]; }
  return {pts: pts.reverse(), start: -2 - st, goal: bestGoal.gi, cost: best};
}
// 한 줄에 놓인 점을 줄인다
function tidy(pts) {
  const o = [];
  pts.forEach(p => { const n = o.length; if (n && Math.abs(o[n - 1][0] - p[0]) < .01 && Math.abs(o[n - 1][1] - p[1]) < .01) return; if (n > 1 && ((Math.abs(o[n - 2][0] - o[n - 1][0]) < .01 && Math.abs(o[n - 1][0] - p[0]) < .01) || (Math.abs(o[n - 2][1] - o[n - 1][1]) < .01 && Math.abs(o[n - 1][1] - p[1]) < .01))) o[n - 1] = p; else o.push(p); });
  return o;
}
const segsOf = pts => pts.slice(1).map((p, i) => ({x1: Math.min(pts[i][0], p[0]), y1: Math.min(pts[i][1], p[1]), x2: Math.max(pts[i][0], p[0]), y2: Math.max(pts[i][1], p[1]), h: Math.abs(pts[i][1] - p[1]) < .01}));
const overlap = (a, b, pad) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
const segBox = (s, pad) => ({x: s.x1 - pad, y: s.y1 - pad, w: s.x2 - s.x1 + 2 * pad, h: s.y2 - s.y1 + 2 * pad});

/* ───────── 그래프 꼴 다이어그램(클래스 · 상태 · 유스케이스 …) — 격자에 놓고, 길을 찾고, 말을 놓는다 ───────── */
function graph(spec, def, S0, P, wide, hl) {
  const flip = !!wide && !!def.flowDown && !def.noFlip;      // 눕히기 — 위에서 아래로 흐르던 그림을 왼쪽에서 오른쪽으로, 레인은 가로 줄로
  const S = Object.assign({}, S0, def.M ? {M: def.M * S0.p} : {}, def.gx ? {gx: (flip ? Math.min(def.gy, 27) : def.gx) * S0.p} : {}, def.gy ? {gy: (flip ? def.gy : def.gy) * S0.p} : {}, def.labMax ? {labMax: def.labMax * S0.f} : {});
  const warns = [], M = S.M, ctx = {detail: spec.detail, max: spec.max, wide: flip};
  const LN = def.flowDown ? arr(spec.lanes).filter(l => l && l.id != null) : [], lanes = LN.length > 0;   // 스윔레인 — 레인 하나가 세로 칸 하나
  const N = arr(spec.nodes).filter(n => n && n.id != null).map((n, i) => {
    const k = def.kinds.includes(n.k) ? n.k : def.kinds[0], kd = KIND[k], m = kd.size(n, S, ctx);
    const o = Object.assign({}, n, {k, kd, m, i, w: m.w, h: m.h, shape: m.shape, aw: m.aw, ay: m.ay, rr: m.r || 0, bar: !!m.bar, ax: m.shape === 'actor' ? m.ay : m.below ? m.d / 2 : m.tabH ? m.tabH + m.bh / 2 : m.h / 2});
    if (lanes) { const li = LN.findIndex(l => l.id === n.lane); o.col = li < 0 ? 0 : li; }
    return o;
  });
  const byId = {}; N.forEach(n => { if (!byId[n.id]) byId[n.id] = n; });
  // 묶음(시스템 경계 · 겹친 상태 …) — ids에 든 마디를 감싼다. 묶음 안에 묶음을 넣을 수 있다
  const gs0 = arr(spec.groups).slice();
  if (spec.system && def.group === 'system') gs0.push({id: '_system', n: spec.system, ids: N.filter(n => n.k === 'uc').map(n => n.id)});   // 유스케이스: system만 적으면 타원 모두를 감싼다
  const GR = gs0.filter(g => g && g.id != null && arr(g.ids).length).map(g => Object.assign({}, g, {group: true, shape: 'rect', k: g.k || def.group}));
  GR.forEach(g => { if (!byId[g.id]) byId[g.id] = g; });
  const leaves = (g, seen) => arr(g.ids).reduce((a, id) => { const x = byId[id]; if (!x || (seen || []).includes(id)) return a; return a.concat(x.group ? leaves(x, (seen || []).concat(g.id)) : [x]); }, []);
  const level = g => 1 + Math.max(0, ...arr(g.ids).map(id => (byId[id] && byId[id].group && byId[id] !== g ? level(byId[id]) : 0)));
  GR.forEach(g => { g.leaves = leaves(g); g.lv = level(g); g.rad = g.k === 'composite' ? 16 * S.p : 0; g.dp = g.k === 'node' ? 11 * S.p : 0; g.label = (g.st ? `«${g.st}» ` : '') + (g.n || ''); g.tw = g.label ? tw(g.label, S.name, true) : 0; });
  const groups = GR.filter(g => g.leaves.length);
  const E = arr(spec.edges).map(e => edgeOf(e, def)).filter(e => byId[e.a] && byId[e.b]).map((e, i) => Object.assign(e, {i, st: EDGE[e.k] || EDGE.assoc, A: byId[e.a], B: byId[e.b], loop: e.a === e.b}));
  if (def.group === 'system' && N.some(n => !Number.isFinite(n.col))) {
    const rk = {}, isA = n => n.k === 'actor'; N.forEach(n => { rk[n.id] = 0; });
    for (let pass = 0; pass < N.length; pass++) E.forEach(e => { if (isA(e.A) || isA(e.B) || e.loop) return; const [a, b] = e.k === 'extend' || e.k === 'gen' ? [e.B, e.A] : [e.A, e.B]; if (a.i < b.i && rk[b.id] < rk[a.id] + 1) rk[b.id] = rk[a.id] + 1; });
    const last = Math.max(0, ...N.filter(n => !isA(n)).map(n => rk[n.id])) + 2;
    N.forEach(n => { if (Number.isFinite(n.col)) return; n.col = !isA(n) ? rk[n.id] + 1 : E.some(e => (e.A === n && !isA(e.B)) || (e.A === n && isA(e.B)) || (e.B === n && isA(e.A))) ? 0 : last; });
  }
  let {nr, nc} = place(N, E.filter(e => !e.A.group && !e.B.group), def, warns);
  if (lanes && !flip) { N.forEach(n => { n.ci = n.col; }); nc = LN.length; }
  if (flip && lanes) {
    // 레인이 줄이 된다. 차례는 칸으로 — 바로 앞 마디에서 다른 레인으로 곧게 내려갈 수 있으면 같은 칸에 둬서 가로 길이를 아낀다
    const seq = [...new Set(N.map(n => n.ri))].sort((a, b) => a - b), used = new Set(), key = (l, c) => l + ',' + c; let col = 0, prev = [];
    const free = (a, b, c) => { for (let l = Math.min(a, b) + 1; l < Math.max(a, b); l++) if (used.has(key(l, c))) return false; return true; };
    seq.forEach((r, k) => {
      const cur = N.filter(n => n.ri === r);
      const ok = cur.every(x => !used.has(key(x.col, col)) && prev.some(p => p.col !== x.col && E.some(e => e.A === p && e.B === x) && free(p.col, x.col, col)));
      if (k > 0 && !ok) col++;
      cur.forEach(x => { x.nc = col; used.add(key(x.col, col)); }); prev = cur;
    });
    N.forEach(n => { n.ri = n.col; n.ci = n.nc; }); nr = LN.length; nc = col + 1;
  } else if (flip) { N.forEach(n => { const t = n.ri; n.ri = n.ci; n.ci = t; }); [nr, nc] = [nc, nr]; }
  groups.forEach(g => { g.r0 = Math.min(...g.leaves.map(n => n.ri)); g.r1 = Math.max(...g.leaves.map(n => n.ri)); g.c0 = Math.min(...g.leaves.map(n => n.ci)); g.c1 = Math.max(...g.leaves.map(n => n.ci)); });
  if (def.ports && groups[0]) N.forEach(n => { if (n.k === 'port') { groups[0].c0 = Math.min(groups[0].c0, n.ci); groups[0].c1 = Math.max(groups[0].c1, n.ci); } });   // 포트가 놓인 칸까지 객체 상자에 든다
  N.forEach(n => { n.r0 = n.r1 = n.ri; n.c0 = n.c1 = n.ci; });
  groups.forEach(g => N.forEach(n => { if (!g.leaves.includes(n) && n.ri >= g.r0 && n.ri <= g.r1 && n.ci >= g.c0 && n.ci <= g.c1) warns.push(TX.groupStray(g.id, n.id)); }));
  // 말(선 가운데 글) · 끝 글(다중도 · 역할)의 크기. 다중도는 선의 한쪽, 역할 이름은 반대쪽에 놓아 겹치지 않게 한다
  const has = v => v != null && v !== '', LOOP = 30 * S.p;
  E.forEach(e => {
    if (Array.isArray(e.cmsgs) && e.cmsgs.length) {
      const lead = e.loop ? '' : '→ ', cms = e.cmsgs.map(cm => ({fwd: cm.fwd, ls: wrapBal(String(cm.s), 215 * S.f, S.lab, true).map((l, i) => (i ? (e.loop ? '\u00A0\u00A0' : '\u00A0\u00A0\u00A0\u00A0') : lead) + l)}));
      const all = cms.reduce((a, x) => a.concat(x.ls), []);
      e.lab = {ls: all, w: linesW(all, S.lab, true), h: blockH(all.length, S.lab, S), cms};
    } else if (e.t) { const ls = wrapBal(String(e.t), S.labMax, S.lab, true); e.lab = {ls, w: linesW(ls, S.lab, true), h: blockH(ls.length, S.lab, S)}; }
    e.ends = [];
    [['a', e.ma, e.ra], ['b', e.mb, e.rb]].forEach(([end, mult, role]) => {
      if (e.loop) { const s = [has(role) ? role : '', has(mult) ? mult : ''].filter(Boolean).join(' '); if (s) e.ends.push({end, s, pref: end === 'a' ? 0 : 1}); }   // 회귀 연관: 역할과 다중도를 한 줄로
      else { if (has(mult)) e.ends.push({end, s: String(mult), pref: 0}); if (has(role)) e.ends.push({end, s: String(role), pref: 1, role: true}); }
    });
    e.ends.forEach(t => { t.w = tw(t.s, S.lab, !t.role); t.h = S.lab * 1.2; });
    e.endW = end => Math.max(0, ...e.ends.filter(t => t.end === end).map(t => t.w));
    if (e.loop) e.loopLen = Math.max(LOOP, e.endW('a') + 14 * S.p, e.endW('b') + 14 * S.p);
    e.near = !!(e.lab && (e.A.k === 'decision' || e.A.k === 'choice'));      // 조건 [대괄호]는 갈림 마디 가까이에
  });

  const colW = Array(nc).fill(0), rowTop = Array(nr).fill(0), rowBot = Array(nr).fill(0);
  N.forEach(n => { colW[n.ci] = Math.max(colW[n.ci], n.w); rowTop[n.ri] = Math.max(rowTop[n.ri], n.ax); rowBot[n.ri] = Math.max(rowBot[n.ri], n.h - n.ax); });   // 한 줄의 마디는 가운데 높이(액터는 팔 높이)를 맞춘다
  if (lanes && flip) LN.forEach((l, r) => { l.ls = wrapBal(l.n || l.id, 84 * S.f, S.name, true); l.tw = linesW(l.ls, S.name, true); l.th = blockH(l.ls.length, S.name, S); rowTop[r] = Math.max(rowTop[r], l.th / 2 + 5 * S.p, 24 * S.p); rowBot[r] = Math.max(rowBot[r], l.th / 2 + 5 * S.p, 24 * S.p); });
  const rowH = rowTop.map((t, r) => t + rowBot[r]);
  // 같은 칸에서 위아래로 잇는 선의 말은 선 옆에 놓인다 — 칸을 그만큼 넓혀 묶음 테두리나 옆 칸으로 넘치지 않게
  E.forEach(e => { if (def.beside || e.loop || e.A.group || e.B.group || e.A.ci !== e.B.ci) return; const w = Math.max(e.lab ? e.lab.w : 0, e.endW('a'), e.endW('b')); if (w) colW[e.A.ci] = Math.max(colW[e.A.ci], def.ports ? Math.max(w + 20 * S.p, 2 * w - 20 * S.p + S.slot) : flip && lanes ? w + 24 * S.p + S.slot : 2 * (w + 12 * S.p) + S.slot); });   // 객체 안쪽 그림은 줄 사이가 비어 있어 말이 옆 칸 쪽으로 조금 넘어가도 된다
  const GP0 = def.ports ? 28 * S.p : 16 * S.p, GT = S.name * 1.5 + (def.ports ? 26 : 12) * S.p; let GP = GP0;                       // 묶음 안쪽 여백 · 묶음 이름 높이
  const LH = lanes && !flip ? S.name * 1.5 + 12 * S.p : 0, edgeX = Math.max(S.gx * .8, M + 18 * S.p);   // 레인 머리 높이 · 바깥 레인의 옆 여백
  const LW = lanes && flip ? Math.max(...LN.map(l => l.tw)) + 20 * S.p : 0, edgeY = Math.max(S.gy * .5, M + 12 * S.p);   // 눕혔을 때: 레인 이름 칸의 폭 · 바깥 레인의 위아래 여백
  if (lanes && !flip) LN.forEach((l, c) => { l.tw = tw(l.n || l.id, S.name, true); colW[c] = Math.max(colW[c], l.tw + 14 * S.p - (c === 0 || c === nc - 1 ? edgeX : 0), 60 * S.p); });
  groups.forEach(g => { let span = 0; for (let c = g.c0; c <= g.c1; c++) span += colW[c]; const need = g.tw + GP * 2 - span - (g.c1 - g.c0) * S.gx; if (need > 0) colW[g.c1] += need; });

  let out = null;
  // 말이 놓일 자리가 모자라면 칸 사이를 벌려 다시 놓는다. 객체 안쪽 그림은 좁게 시작해서 필요한 만큼만 넓힌다
  for (let attempt = 0, grow = 1; attempt < (def.ports ? 9 : 3); attempt++, grow *= (def.ports ? 1.16 : 1.2)) {
    const now = arrange(grow);
    if (!out || now.bad < out.bad) out = now;
    if (!now.bad) break;
  }
  if (out.grow !== undefined) arrange(out.grow);   // 가장 나았던 간격으로 되돌려 그린다
  out.warns.forEach(w => warns.push(w));

  function arrange(grow) {
    const lw = [];
    GP = def.ports ? GP0 * grow : GP0;   // 객체 안쪽 그림은 자리가 모자라면 상자 안쪽 여백도 함께 넓힌다
    // 칸 사이 간격 — 묶음 테두리 · 선에 붙는 말이 들어갈 만큼
    const gx = Array(nc + 1).fill(S.gx * grow), gy = Array(nr + 1).fill(S.gy * grow); gx[0] = gx[nc] = gy[0] = gy[nr] = 0;
    const need = (a, i, v) => { if (i > 0 && i < a.length - 1) a[i] = Math.max(a[i], v); };
    E.forEach(e => {
      const A = e.A, B = e.B, lab = e.lab || {w: 0, h: 0}, ew = e.endW('a') + e.endW('b') + (e.ends.length ? 16 * S.p : 0), mk = (MLEN[e.st.end || ''] || 0) + (MLEN[e.st.start || ''] || 0);
      if (e.loop) { if (e.side === 't' || e.side === 'b') need(gy, e.side === 't' ? A.r0 : A.r1 + 1, (lab.h + e.loopLen + M) * grow); else need(gx, e.side === 'l' ? A.c0 : A.c1 + 1, (lab.w + e.loopLen + M * 2 + (e.cls ? 20 * S.p : 0)) * grow); return; }
      const hsep = A.c1 < B.c0 || B.c1 < A.c0, vsep = A.r1 < B.r0 || B.r1 < A.r0;
      const L = A.c1 < B.c0 ? A : B, T = A.r1 < B.r0 ? A : B;
      if (hsep && !vsep) need(gx, L.c1 + 1, (Math.max(lab.w, ew) + mk + M * 1.6 + 14) * grow);
      else if (vsep && !hsep && def.beside) { need(gx, A.ci + 1, (lab.w + 12 * S.p + M - colW[A.ci] / 2) * grow); need(gy, T.r1 + 1, (lab.h + M * 1.2) * grow); }
      else if (vsep && !hsep) need(gy, T.r1 + 1, (Math.max(lab.h, ((e.endW('a') ? 1 : 0) + (e.endW('b') ? 1 : 0)) * S.lab * 1.5) + mk + M * 1.6 + 16) * grow);
      else if (hsep && vsep && def.hub) need(gx, L.c1 + 1, (lab.w + mk + M * 1.6 + 14) * grow);
      else if (hsep && vsep) { if (!def.ports) need(gx, L.c1 + 1, (Math.min(lab.w, 110 * S.f) + mk + M * 1.4 + 10) * grow); need(gy, T.r1 + 1, (lab.h + mk + M * 1.4 + 10) * grow); }
    });
    const padL = Array(nc + 1).fill(0), padR = Array(nc + 1).fill(0), padT = Array(nr + 1).fill(0), padB = Array(nr + 1).fill(0);
    groups.forEach(g => { padL[g.c0] = Math.max(padL[g.c0], g.lv * GP); padR[g.c1 + 1] = Math.max(padR[g.c1 + 1], g.lv * GP + g.dp); padT[g.r0] = Math.max(padT[g.r0], g.lv * (GP + (g.label ? GT : 0)) + g.dp); padB[g.r1 + 1] = Math.max(padB[g.r1 + 1], g.lv * GP + (g.xb || 0) * S.p); });
    if (def.ports) { const pr = N.filter(n => n.k === 'port'); if (pr.some(n => n.side !== 'b')) gy[1] = 2 * S.p; if (pr.some(n => n.side === 'b')) gy[nr - 1] = 2 * S.p; }   // 포트 줄은 객체 테두리에 붙인다
    const colX = [], rowY = []; let x = 0, y = 0;
    for (let c = 0; c < nc; c++) { x += gx[c] + padL[c] + padR[c]; colX[c] = x; x += colW[c]; }
    for (let r = 0; r < nr; r++) { y += gy[r] + padT[r] + padB[r]; rowY[r] = y; y += rowH[r]; }
    N.forEach(n => { n.x = colX[n.ci] + (colW[n.ci] - n.w) / 2; n.y = rowY[n.ri] + rowTop[n.ri] - n.ax; });
    N.forEach(n => { n.box = {x: n.x, y: n.y, w: n.w, h: n.h, shape: n.shape, aw: n.aw, ay: n.ay, r: n.rr, tabW: n.m.tabW, tabH: n.m.tabH, dp: n.m.dp}; });
    groups.slice().sort((a, b) => a.lv - b.lv).forEach(g => {
      const x0 = colX[g.c0] - g.lv * GP, x1 = colX[g.c1] + colW[g.c1] + g.lv * GP + g.dp, y0 = rowY[g.r0] - g.lv * GP - (g.label ? GT : 0) * g.lv - g.dp, y1 = rowY[g.r1] + rowH[g.r1] + g.lv * GP + (g.xb || 0) * S.p;
      g.box = {x: x0, y: y0, w: x1 - x0, h: y1 - y0, shape: 'rect', r: g.rad};
      g.title = g.label ? {x: x0 + GP, y: y0 + g.dp + (g.k === 'package' ? 5 : 9) * S.p, w: g.tw, h: S.name * 1.3} : null;
    });
    N.forEach(n => { if (!n.m.below) return; const d = n.m.d, cx = colX[n.ci] + colW[n.ci] / 2, cy = rowY[n.ri] + rowTop[n.ri]; n.x = H5(cx - d / 2); n.y = H5(cy - d / 2); n.w = n.h = d; n.box = {x: n.x, y: n.y, w: d, h: d, shape: 'circle', r: 0}; n.nameBox = n.n ? {x: cx - n.m.lw / 2, y: n.y + d + 8 * S.p, w: n.m.lw, h: n.m.th} : null; });
    // 이어진 것 — 가운데 상자를 옆의 상자들 높이만큼 늘린다. 선은 모두 곧은 가로줄이 된다
    const hubC = def.hub ? N.find(n => n.center) : null;
    if (hubC && N.length > 1) { const y0 = Math.min(...N.map(n => n.y)), y1 = Math.max(...N.map(n => n.y + (n === hubC ? n.m.h : n.h))); hubC.y = y0; hubC.h = y1 - y0; hubC.box = Object.assign({}, hubC.box, {y: y0, h: y1 - y0}); }
    // 포트 — 객체 테두리 위에 네모를 올리고 이름은 바깥에 둔다. 위쪽 포트가 객체 이름 위에 오면 이름을 오른쪽으로 옮긴다
    if (def.ports && groups[0]) {
      const g = groups[0], gb = g.box;
      N.filter(n => n.k === 'port').forEach(n => {
        const sq = n.m.sq, cx = colX[n.ci] + colW[n.ci] / 2, by = n.side === 'b' ? gb.y + gb.h : gb.y, lw = linesW(n.m.ls, S.lab, true);
        n.x = H5(cx - sq / 2); n.y = H5(by - sq / 2); n.w = n.h = sq; n.box = {x: n.x, y: n.y, w: sq, h: sq, shape: 'rect', r: 0};
        n.nameBox = n.n ? {x: cx - lw / 2, y: n.side === 'b' ? n.y + sq + 5 * S.p : n.y - 5 * S.p - n.m.th, w: lw, h: n.m.th} : null;
      });
      const over = t => N.some(n => n.k === 'port' && n.side !== 'b' && n.x + n.w > t.x - 12 * S.p && n.x < t.x + t.w + 12 * S.p);
      if (g.title && over(g.title)) {   // 왼쪽이 막히면 오른쪽, 그것도 막히면 상자 위 바깥(포트 이름 위)
        const alt = Object.assign({}, g.title, {x: gb.x + gb.w - GP - g.tw}), up = Math.max(0, ...N.filter(n => n.k === 'port' && n.side !== 'b' && n.nameBox).map(n => gb.y - n.nameBox.y));
        g.title = !over(alt) ? alt : Object.assign({}, g.title, {x: gb.x, y: gb.y - Math.max(up, 10 * S.p) - 6 * S.p - g.title.h});
      }
    }
    // 스윔레인 — 칸마다 세로 띠, 머리에 이름
    const laneTop = rowY[0] - M - 4 * S.p - LH, laneBot = rowY[nr - 1] + rowH[nr - 1] + M + 14 * S.p;
    if (lanes && flip) { const lx0 = colX[0] - M - 8 * S.p - LW, lx1 = colX[nc - 1] + colW[nc - 1] + M + 16 * S.p; LN.forEach((l, r) => {
      const y0 = r === 0 ? rowY[0] - edgeY : (rowY[r - 1] + rowH[r - 1] + rowY[r]) / 2 + 2 * S.p, y1 = r === nr - 1 ? rowY[r] + rowH[r] + edgeY : (rowY[r] + rowH[r] + rowY[r + 1]) / 2 - 2 * S.p;
      l.box = {x: lx0, y: y0, w: lx1 - lx0, h: y1 - y0}; l.title = {x: lx0 + 10 * S.p, y: (y0 + y1) / 2 - l.th / 2, w: l.tw, h: l.th};
    }); }
    if (lanes && !flip) LN.forEach((l, c) => {
      const x0 = c === 0 ? colX[0] - edgeX : (colX[c - 1] + colW[c - 1] + colX[c]) / 2 + 2 * S.p, x1 = c === nc - 1 ? colX[c] + colW[c] + edgeX : (colX[c] + colW[c] + colX[c + 1]) / 2 - 2 * S.p;
      l.box = {x: x0, y: laneTop, w: x1 - x0, h: laneBot - laneTop}; l.title = {x: (x0 + x1) / 2 - l.tw / 2, y: laneTop + 7 * S.p, w: l.tw, h: S.name * 1.3};
    });

    /* 1) 어느 변에서 나가 어느 변으로 들어갈지 — 변 가운데끼리 이어 보고 가장 짧고 덜 꺾이는 쪽 */
    const titles = groups.filter(g => g.title).map(g => g.title).concat(lanes ? LN.map(l => l.title) : [], N.filter(n => n.nameBox).map(n => n.nameBox));
    const obst = N.map(n => ({x: n.x - M + 1, y: n.y - M + 1, w: n.w + 2 * M - 2, h: n.h + 2 * M - 2, id: n.id})).concat(titles.map(t => ({x: t.x - 4, y: t.y - 3, w: t.w + 8, h: t.h + 6})));
    const ends = N.concat(groups);
    const lanesX = [], lanesY = [];
    const tracks = (a, b, into) => { const k = b - a > 110 * S.p ? 5 : b - a > 44 * S.p ? 3 : 2; for (let i = 1; i <= k; i++) into.push(a + (b - a) * i / (k + 1)); };
    for (let c = 1; c < nc; c++) tracks(colX[c - 1] + colW[c - 1] + padR[c], colX[c] - padL[c], lanesX);
    for (let r = 1; r < nr; r++) tracks(rowY[r - 1] + rowH[r - 1] + padB[r], rowY[r] - padT[r], lanesY);
    const allB = ends.map(v => v.box), X0 = Math.min(...allB.map(b => b.x)), X1 = Math.max(...allB.map(b => b.x + b.w)), Y0 = Math.min(...allB.map(b => b.y)), Y1 = Math.max(...allB.map(b => b.y + b.h));
    const ring = M + 12 * S.p;
    const baseX = (lanes && flip ? [colX[nc - 1] + colW[nc - 1] + M + 8 * S.p] : lanes ? [colX[0] - edgeX + 9 * S.p, colX[nc - 1] + colW[nc - 1] + edgeX - 9 * S.p] : [X0 - ring, X1 + ring, X0 - ring * 1.8, X1 + ring * 1.8]).concat(lanesX);
    const baseY = (lanes && flip ? [rowY[0] - edgeY + 8 * S.p, rowY[nr - 1] + rowH[nr - 1] + edgeY - 8 * S.p] : lanes ? [laneBot - 8 * S.p] : [Y0 - ring, Y1 + ring, Y0 - ring * 1.8, Y1 + ring * 1.8]).concat(lanesY);
    ends.forEach(v => { const b = v.box; baseX.push(b.x - M, b.x + b.w + M); baseY.push(b.y - M, b.y + b.h + M); });
    if (def.ports && groups[0]) { const b = groups[0].box; [9, 19].forEach(d => { baseX.push(b.x + d * S.p, b.x + b.w - d * S.p); baseY.push(b.y + b.h - d * S.p); }); }   // 객체 상자 안쪽 가장자리에도 길을 둔다
    const border = b => [{x1: b.x, y1: b.y, x2: b.x + b.w, y2: b.y, h: true}, {x1: b.x, y1: b.y + b.h, x2: b.x + b.w, y2: b.y + b.h, h: true}, {x1: b.x, y1: b.y, x2: b.x, y2: b.y + b.h, h: false}, {x1: b.x + b.w, y1: b.y, x2: b.x + b.w, y2: b.y + b.h, h: false}];
    const gBorders = groups.reduce((a, g) => a.concat(border(g.box)), []).concat(lanes ? LN.reduce((a, l) => a.concat(flip ? border(l.box).slice(0, 2) : border(l.box).slice(2)), []) : []);
    const NEAR = Math.min(8 * S.p, M * .6), BEND = 34 * S.p, zones = [];
    const CROSS = def.ports ? 260 : 22;
    const cost = (list, side, over, x1, y1, x2, y2) => { // 토막이 list의 선과 나란히 겹치면 side, 가로지르면 over만큼 벌점
      const h = Math.abs(y1 - y2) < .01, a1 = Math.min(h ? x1 : y1, h ? x2 : y2), a2 = Math.max(h ? x1 : y1, h ? x2 : y2), c = h ? y1 : x1; let p = 0;
      for (let k = 0; k < list.length; k++) { const s = list[k];
        if (s.h === h) { const sc = h ? s.y1 : s.x1; if (Math.abs(sc - c) < NEAR) { const s1 = h ? s.x1 : s.y1, s2 = h ? s.x2 : s.y2; if (Math.min(a2, s2) - Math.max(a1, s1) > .5) p += side; } }
        else { const sc = h ? s.x1 : s.y1; if (sc > a1 + .01 && sc <= a2 + .01) { const s1 = h ? s.y1 : s.x1, s2 = h ? s.y2 : s.x2; if (c > s1 - .01 && c < s2 + .01) p += over; } }
      }
      return p;
    };
    const still = (x1, y1, x2, y2) => cost(gBorders, 320, CROSS, x1, y1, x2, y2);
    const penOf = (done, me) => { // 이미 놓은 선(같은 점에 모이는 선과는 겹쳐도 된다)과 남의 끝 글(다중도 · 역할) 자리는 비켜 간다
      const bus = [], rest = [], zs = zones.filter(z => z.e !== me.i); done.forEach(d => (d.bus && d.bus.some(k => me.bus && me.bus.includes(k)) ? bus : rest).push(...d.segs));
      return (x1, y1, x2, y2) => {
        let p = cost(rest, 460, 30, x1, y1, x2, y2) + cost(bus, 0, 30, x1, y1, x2, y2);
        for (let k = 0; k < zs.length; k++) { const z = zs[k]; if (Math.max(x1, x2) > z.x && Math.min(x1, x2) < z.x + z.w && Math.max(y1, y2) > z.y && Math.min(y1, y2) < z.y + z.h) p += 240; }
        return p;
      };
    };
    const SIDES = ['r', 'b', 'l', 't'];
    const G1 = makeGrid(baseX.concat(ends.map(v => v.box.x + v.box.w / 2)), baseY.concat(ends.map(v => v.box.y + v.box.h / 2), N.filter(n => n.shape === 'actor').map(n => n.y + n.ay)), obst, still);
    const sideOk = (v, s, want) => (want ? want === s : !(v.bar && (flip ? s === 't' || s === 'b' : s === 'l' || s === 'r')));
    // 위에서 아래로 흐르는 그림(액티비티)은 아래로 나가 위로 들어오는 쪽을 먼저 고른다. 갈림 마디는 옆으로 나가도 같다
    const FW = flip ? 'r' : 'b', BK = flip ? 'l' : 't';   // 흐르는 쪽 · 거슬러 가는 쪽
    const SB = def.ports ? 8 * S.p : 42 * S.p;   // 옆으로 드나드는 값 — 객체 안쪽 그림은 다른 칸으로 가는 선이 옆으로 나가도 된다(마디 아래에 선이 몰리지 않게)
    const bias = (v, s, out) => (!def.flowDown ? 0 : out ? (s === FW ? 0 : s === BK ? 80 * S.p : v.shape === 'diamond' ? 0 : SB) : (s === BK ? 0 : s === FW ? 80 * S.p : v.shape === 'diamond' ? 6 * S.p : SB));
    const outSide = {};   // 갈림 마디(마름모)에서 나가는 갈래는 꼭짓점을 하나씩 따로 쓴다 — 두 갈래가 한 길로 겹쳐 보이지 않게
    E.forEach(e => {
      if (e.loop) { e.sa = e.sb = e.side || 'r'; return; }
      const A = e.A, B = e.B, taken = A.shape === 'diamond' ? (outSide[A.id] = outSide[A.id] || new Set()) : null;
      const starts = SIDES.filter(s => sideOk(A, s, e.from)).map(s => { const p = sidePt(A.box, s, 0, M); return {x: p.sx, y: p.sy, d: DIR_OF[s], c: bias(A, s, true) + (taken && taken.has(s) ? 600 * S.p : 0), s}; });
      const goals = SIDES.filter(s => sideOk(B, s, e.to)).map(s => { const p = sidePt(B.box, s, 0, M); return {x: p.sx, y: p.sy, d: (DIR_OF[s] + 2) & 3, c: bias(B, s, false), s}; });
      const pth = findPath(G1, starts, goals, null, BEND);
      if (pth) { e.sa = starts[pth.start].s; e.sb = goals[pth.goal].s; }
      else { e.sa = e.from || (def.flowDown ? 'b' : 'r'); e.sb = e.to || (def.flowDown ? 't' : 'l'); }
      if (taken) taken.add(e.sa);
    });
    /* 2) 한 변에 선이 여럿이면 나란히 벌린다 — 맞은편 차례대로 놓아 엇갈리지 않게 */
    const bySide = {};
    E.forEach(e => { const put = (v, s, end, o) => { const k = v.id + '|' + s; (bySide[k] = bySide[k] || []).push({e, end, v, s, o}); }; if (e.loop) { put(e.A, e.sa, 'a', e.A); put(e.A, e.sa, 'b', e.A); } else { put(e.A, e.sa, 'a', e.B); put(e.B, e.sb, 'b', e.A); } });
    Object.keys(bySide).sort().forEach(k => {
      const list = bySide[k], s = list[0].s, v = list[0].v, horiz = s === 'l' || s === 'r';
      const ctr = o => (horiz ? o.box.y + o.box.h / 2 : o.box.x + o.box.w / 2);
      list.sort((p, q) => (ctr(p.o) - ctr(q.o)) || (p.e.i - q.e.i) || (p.end < q.end ? -1 : 1));
      const len = slotLen(v.box, s), n = list.length, sp = n > 1 ? Math.min(S.slot, Math.max(0, len) / (n - 1)) : 0;
      list.forEach((p, i) => { p.e['o' + p.end] = (i - (n - 1) / 2) * sp; p.e['n' + p.end] = n; p.e['z' + p.end] = len <= 0; });
    });
    // 마주 보는 변끼리는 한 줄로 맞춘다(혼자 붙은 쪽을 상대 높이로 옮긴다)
    const OPP = {r: 'l', l: 'r', t: 'b', b: 't'};
    E.forEach(e => {
      if (e.loop || OPP[e.sa] !== e.sb) return;
      const horiz = e.sa === 'l' || e.sa === 'r', qa = sidePt(e.A.box, e.sa, e.oa, M), qb = sidePt(e.B.box, e.sb, e.ob, M), pa = horiz ? qa.y : qa.x, pb = horiz ? qb.y : qb.x;
      if (Math.abs(pa - pb) < .01) return;
      const la = slotLen(e.A.box, e.sa) / 2, lb = slotLen(e.B.box, e.sb) / 2;
      if (e.nb === 1 && Math.abs(e.ob + pa - pb) <= lb) e.ob += pa - pb; else if (e.na === 1 && Math.abs(e.oa + pb - pa) <= la) e.oa += pb - pa;
    });
    const reach = (e, end, side) => { const ts = e.ends.filter(t => t.end === end); if (!ts.length || e.loop) return M; const mk = (MPAD[(end === 'a' ? e.st.start : e.st.end) || ''] || 0) * S.p; return Math.max(M, mk + 8 * S.p + (side === 'l' || side === 'r' ? Math.max(...ts.map(t => t.w)) : ts[0].h) + 4 * S.p); };
    if (hubC) E.forEach(e => { const o = e.A === hubC ? e.B : e.A, off = o.box.y + o.box.h / 2 - (hubC.box.y + hubC.box.h / 2); if (e.A === hubC) { e.oa = off; e.ob = 0; } else if (e.B === hubC) { e.ob = off; e.oa = 0; } });
    E.forEach(e => { e.pa = sidePt(e.A.box, e.sa, e.oa, reach(e, 'a', e.sa)); e.pb = sidePt(e.B.box, e.sb, e.ob, reach(e, 'b', e.sb)); e.bus = [e.za ? e.a + '|' + e.sa : null, e.zb ? e.b + '|' + e.sb : null].filter(Boolean);
      [['a', e.pa], ['b', e.pb]].forEach(([end, p]) => { const ts = e.ends.filter(t => t.end === end); if (!ts.length || e.loop) return; const k = ts[0].h + 7 * S.p, x0 = Math.min(p.x, p.sx), y0 = Math.min(p.y, p.sy); zones.push(p.side === 'l' || p.side === 'r' ? {e: e.i, x: x0, y: p.y - k, w: Math.abs(p.sx - p.x), h: 2 * k} : {e: e.i, x: p.x - Math.max(k, ...ts.map(t => t.w + 8 * S.p)), y: y0, w: 2 * Math.max(k, ...ts.map(t => t.w + 8 * S.p)), h: Math.abs(p.sy - p.y)}); }); });
    /* 3) 실제 길 — 짧은 선부터, 이미 놓은 선과 겹치지 않게 */
    const G2 = makeGrid(baseX.concat(E.reduce((a, e) => a.concat([e.pa.sx, e.pb.sx]), [])), baseY.concat(E.reduce((a, e) => a.concat([e.pa.sy, e.pb.sy]), [])), obst, still);
    const done = [];
    E.slice().sort((p, q) => (p.loop ? -1 : 0) - (q.loop ? -1 : 0) || (Math.abs(p.pa.sx - p.pb.sx) + Math.abs(p.pa.sy - p.pb.sy)) - (Math.abs(q.pa.sx - q.pb.sx) + Math.abs(q.pa.sy - q.pb.sy)) || p.i - q.i).forEach(e => {
      let pts;
      if (e.loop) { const o = OUT[e.sa], a = e.pa, b = e.pb, far = e.loopLen; pts = [[a.x, a.y], [a.x + o[0] * (Math.abs(a.sx - a.x) + far - M), a.y + o[1] * (Math.abs(a.sy - a.y) + far - M)], [b.x + o[0] * (Math.abs(b.sx - b.x) + far - M), b.y + o[1] * (Math.abs(b.sy - b.y) + far - M)], [b.x, b.y]]; }
      else {
        const pth = findPath(G2, [{x: e.pa.sx, y: e.pa.sy, d: DIR_OF[e.sa], c: 0}], [{x: e.pb.sx, y: e.pb.sy, d: (DIR_OF[e.sb] + 2) & 3, c: 0}], penOf(done, e), BEND);
        if (pth) pts = [[e.pa.x, e.pa.y]].concat(pth.pts, [[e.pb.x, e.pb.y]]);
        else { pts = [[e.pa.x, e.pa.y], [e.pa.sx, e.pa.sy], [e.pb.sx, e.pa.sy], [e.pb.sx, e.pb.sy], [e.pb.x, e.pb.y]]; lw.push(TX.noRoute(e.a, e.b)); }
      }
      e.pts = tidy(pts); e.segs = segsOf(e.pts);
      done.push(e);
    });
    // 연관 클래스 — 연관 선의 토막에서 그 클래스까지 점선을 곧게 내린다
    E.forEach(e => {
      e.link = null; e.linkSegs = [];
      const cn = e.cls != null ? byId[e.cls] : null; if (!cn || cn.group) return;
      const C = cn.box, cx = C.x + C.w / 2, cy = C.y + C.h / 2; let best = null;
      e.segs.forEach(s => {
        if (s.h) { if (s.x2 - s.x1 < 12 || (s.y1 > C.y && s.y1 < C.y + C.h)) return; const px = clamp(cx, s.x1 + 6, s.x2 - 6); if (Math.abs(px - cx) > C.w / 2 - 10) return; const y0 = s.y1 < C.y ? C.y : C.y + C.h, d = Math.abs(y0 - s.y1); if (!best || d < best.d) best = {d, pts: [[px, y0], [px, s.y1]]}; }
        else { if (s.y2 - s.y1 < 12 || (s.x1 > C.x && s.x1 < C.x + C.w)) return; const py = clamp(cy, s.y1 + 6, s.y2 - 6); if (Math.abs(py - cy) > C.h / 2 - 10) return; const x0 = s.x1 < C.x ? C.x : C.x + C.w, d = Math.abs(x0 - s.x1); if (!best || d < best.d) best = {d, pts: [[x0, py], [s.x1, py]]}; }
      });
      if (!best) { lw.push(TX.clsFar(e.a, e.b, e.cls)); return; }
      e.link = best.pts; e.linkSegs = segsOf(best.pts);
      if (N.some(n => n !== cn && overlap(segBox(e.linkSegs[0], 0), n.box, -1))) lw.push(TX.clsCross(e.a, e.b, e.cls));
    });
    /* 4) 말 놓기 — 선의 긴 토막 옆, 마디 · 다른 말 · 다른 선과 겹치지 않는 곳 */
    const placed = [], nodeBoxes = N.map(n => ({x: n.x, y: n.y, w: n.w, h: n.h})).concat(titles);
    const allSegs = E.reduce((a, e) => a.concat(e.segs, e.linkSegs), []).concat(gBorders);
    const clash = (b, pad) => nodeBoxes.filter(o => overlap(b, o, pad == null ? 3 : pad)).length * 4 + placed.filter(o => overlap(b, o, pad == null ? 4 : pad + 1)).length * 4 + allSegs.filter(s => overlap(b, segBox(s, 0), pad == null ? 3 : pad)).length;
    let bad = 0;
    const gap = 5 * S.p;
    E.forEach(e => {
      // 끝 글(다중도 · 역할) — 마디 바로 옆. 다중도는 선 위쪽(가로) · 오른쪽(세로), 역할은 그 반대쪽
      e.ends.forEach(t => {
        const p = t.end === 'a' ? e.pa : e.pb, o = OUT[p.side], mk = (MPAD[(t.end === 'a' ? e.st.start : e.st.end) || ''] || 0) * S.p, d0 = mk + 6 * S.p, gap = 4 * S.p; let cands;
        const two = d => { if (p.side === 'l' || p.side === 'r') { const bx = o[0] > 0 ? p.x + d : p.x - d - t.w; return [{x: bx, y: p.y - gap - t.h}, {x: bx, y: p.y + gap}]; } const by = o[1] > 0 ? p.y + d : p.y - d - t.h; return [{x: p.x + gap + 2, y: by}, {x: p.x - gap - 2 - t.w, y: by}]; };
        const order = c => (t.pref ? c.reverse() : c);
        cands = order(two(d0)).concat(order(two(d0 + (p.side === 'l' || p.side === 'r' ? 10 * S.p : t.h * .5))));   // 마디 바로 옆이 막히면 선을 따라 조금 더 나가서
        let pick = null, sc = Infinity;
        cands.some(c => { const b = {x: c.x, y: c.y, w: t.w, h: t.h}, v = clash(b, 2); if (v < sc) { sc = v; pick = b; } return v === 0; });
        if (sc > 0) { bad++; lw.push(TX.endTight(e.a, e.b, t.s)); }
        t.box = pick; placed.push(pick);
      });
      if (!e.lab) return;
      const cands = [], L = e.lab, own = e.segs.map((s, k) => ({s, k, len: s.h ? s.x2 - s.x1 : s.y2 - s.y1})).concat(e.linkSegs.map(s => ({s, k: -1, len: (s.h ? s.x2 - s.x1 : s.y2 - s.y1) + 1000})));
      // 다른 선과 한 줄로 겹쳐 가는 토막(한 점에서 갈라지는 선들의 줄기)에는 말을 뒤로 미룬다 — 제 선만 가는 토막에 놓아야 어느 선의 말인지 보인다
      const lone = t => !E.some(o => o !== e && o.segs.some(u => u.h === t.h && Math.abs((t.h ? u.y1 - t.y1 : u.x1 - t.x1)) < 1 && Math.min(t.h ? t.x2 : t.y2, t.h ? u.x2 : u.y2) - Math.max(t.h ? t.x1 : t.y1, t.h ? u.x1 : u.y1) > 4));
      own.forEach(x => { x.sh = x.k >= 0 && !lone(x.s) ? 1 : 0; });
      own.sort((p, q) => (e.near ? p.k - q.k : (p.sh - q.sh) || (q.len - p.len) || (p.k - q.k))).forEach(({s, k}) => {
        const first = k === 0, last = k === e.segs.length - 1, size = s.h ? L.w : L.h;
        const cut0 = first ? (MLEN[e.st.start || ''] || 0) + e.endW('a') + (e.ends.length ? 8 * S.p : 0) : 0, cut1 = last ? (MLEN[e.st.end || ''] || 0) + e.endW('b') + (e.ends.length ? 8 * S.p : 0) + 12 * S.p : 0;
        const p0 = k < 0 ? null : e.pts[k], p1 = k < 0 ? null : e.pts[k + 1], fwd = k < 0 ? true : (s.h ? p1[0] >= p0[0] : p1[1] >= p0[1]), lo = (s.h ? s.x1 : s.y1) + (fwd ? cut0 : cut1), hi = (s.h ? s.x2 : s.y2) - (fwd ? cut1 : cut0);
        (e.near ? [.12, .3, .5, .7] : [.5, .32, .68, .16, .84, .06, .94]).forEach(f0 => {
          const f = fwd ? f0 : 1 - f0, c = hi - lo >= size ? clamp(lo + (hi - lo) * f, lo + size / 2, hi - size / 2) : (lo + hi) / 2;
          if (s.h) cands.push({x: c - L.w / 2, y: s.y1 - gap - L.h, a: 'middle', k}, {x: c - L.w / 2, y: s.y1 + gap, a: 'middle', k});
          else cands.push({x: s.x1 + gap + 3, y: c - L.h / 2, a: 'start', k}, {x: s.x1 - gap - 3 - L.w, y: c - L.h / 2, a: 'end', k});
        });
      });
      let pick = null, sc = Infinity;
      cands.some(c => { const b = {x: c.x, y: c.y, w: L.w, h: L.h, a: c.a, k: c.k}, v = clash(b); if (v < sc) { sc = v; pick = b; } return v === 0; });
      if (sc > 0) { bad++; lw.push(TX.labelTight(e.a, e.b, e.t)); }
      L.box = pick; placed.push(pick);
    });
    return {bad, warns: lw, grow};
  }

  /* ───────── 그리기 — 레인 · 묶음 → 선 → 마디 → 말. 마디마다 <g data-n="id">로 감싼다(누르기는 보드가 붙인다) ───────── */
  if (lanes && flip) LN.forEach(l => { const b = l.box; P.rect(b.x, b.y, b.w, b.h, 'g-pane'); P.lines(l.ls, l.title.x, l.title.y, {fs: S.name, b: 700, role: 'group', own: 'lane:' + l.id}); });
  if (lanes && !flip) LN.forEach(l => { const b = l.box; P.rect(b.x, b.y, b.w, b.h, 'g-pane'); P.text(l.title.x + l.tw / 2, l.title.y + S.name * .98, l.n || l.id, {fs: S.name, b: 700, a: 'middle', role: 'group', own: 'lane:' + l.id}); });
  groups.slice().sort((a, b) => b.lv - a.lv).forEach(g => {
    const b = g.box;
    P.add(`<g data-n="${esc(g.id)}">`);
    if (g.k === 'node') {
      const d = g.dp, x1 = b.x + b.w - d, y0 = b.y + d;
      P.path(`M${R(b.x)},${R(y0)} l${R(d)},${R(-d)} H${R(b.x + b.w)} V${R(b.y + b.h - d)} l${R(-d)},${R(d)} H${R(b.x)} Z`, 'g-pane');
      P.add(`<path d="M${R(b.x)},${R(y0)} l${R(d)},${R(-d)} H${R(b.x + b.w)} V${R(b.y + b.h - d)} l${R(-d)},${R(d)} H${R(b.x)} Z M${R(b.x)},${R(y0)} H${R(x1)} V${R(b.y + b.h)} M${R(x1)},${R(y0)} l${R(d)},${R(-d)}" class="g-ln" style="stroke-width:${R(S.sw * .75)}"/>`);
    } else if (g.k === 'package') {
      const th = g.label ? GT * .86 : 14 * S.p, tw0 = clamp(g.tw + GP * 1.8, 72 * S.p, b.w - 16 * S.p), dp = `M${R(b.x)},${R(b.y)} h${R(tw0)} l${R(5 * S.p)},${R(th)} H${R(b.x + b.w)} V${R(b.y + b.h)} H${R(b.x)} Z`;
      P.path(dp, 'g-pane').add(`<path d="${dp} M${R(b.x)},${R(b.y + th)} H${R(b.x + tw0 + 5 * S.p)}" class="g-ln" style="stroke-width:${R(S.sw * .7)}"/>`);
    } else P.rect(b.x, b.y, b.w, b.h, 'g-pane', g.rad);
    if (g.title) P.text(g.title.x, g.title.y + S.name * .98, g.label, {fs: S.name, b: 700, role: 'group', own: g.title.y >= b.y ? g.id : null});   // 이름이 상자 위 바깥에 놓일 때도 있다(위쪽 포트가 많을 때)
    P.add('</g>');
  });
  // 도드라지게(hl) — 적은 마디만 밝게 두고 나머지는 흐리게. 유스케이스는 그 타원에 이어진 액터도 함께 밝힌다. 색만이 아니라 테두리 굵기로도 가른다
  const H = new Set(arr(hl).filter(id => byId[id] && !byId[id].group));
  if (H.size && def.group === 'system') { const H0 = [...H]; E.forEach(e => { if (e.k !== 'assoc' && e.k !== 'dir') return; if (H0.includes(e.b) && e.A.k === 'actor') H.add(e.a); if (H0.includes(e.a) && e.B.k === 'actor') H.add(e.b); }); }
  const eOn = e => !H.size || (H.has(e.a) && H.has(e.b)), dim = (on, f) => { if (!on) P.add('<g class="g-dim">'); f(); if (!on) P.add('</g>'); };
  const ring = n => { const b = n.box, c = 'g-ring'; if (n.shape === 'oval') P.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, c); else if (n.shape === 'circle') P.circle(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, c); else if (b.tabH) P.path(`M${R(b.x)},${R(b.y)} h${R(b.tabW)} l${R(4 * S.p)},${R(b.tabH)} H${R(b.x + b.w)} V${R(b.y + b.h)} H${R(b.x)} Z`, c); else if (b.dp) P.path(`M${R(b.x)},${R(b.y + b.dp)} l${R(b.dp)},${R(-b.dp)} H${R(b.x + b.w)} V${R(b.y + b.h - b.dp)} l${R(-b.dp)},${R(b.dp)} H${R(b.x)} Z`, c); else if (n.shape === 'rect') P.rect(b.x, b.y, b.w, b.h, c, n.rr); };
  E.forEach(e => dim(eOn(e), () => { drawEdge(P, e, S); if (e.link) P.line(e.link[0][0], e.link[0][1], e.link[1][0], e.link[1][1], 'g-ln g-da'); }));
  N.forEach(n => { if (n.todo) P.add('<g class="g-todo">'); P.add(`<g data-n="${esc(n.dn || n.id)}"${H.size ? ` class="${H.has(n.id) ? 'g-hot' : 'g-dim'}"` : ''}>`); n.kd.draw(P, n, n.box, S); if (H.has(n.id) || n.center) ring(n); P.add(n.todo ? '</g></g>' : '</g>'); });   // todo: 아직 없는 마디 — 점선 테두리
  E.forEach(e => dim(eOn(e), () => {
    if (e.lab && e.lab.box) {
      const b = e.lab.box;
      if (e.lab.cms) {
        const k = clamp(b.k | 0, 0, e.pts.length - 2), p0 = e.pts[k], p1 = e.pts[k + 1], hz = Math.abs(p1[1] - p0[1]) < .01, pos = hz ? p1[0] >= p0[0] : p1[1] >= p0[1];
        const ls = e.lab.cms.reduce((a, cm) => { const go = cm.fwd ? pos : !pos, ch = e.loop ? '' : hz ? (go ? '→ ' : '← ') : (go ? '↓ ' : '↑ '); return a.concat(cm.ls.map((l, i) => (i || e.loop ? l : ch + l.slice(2)))); }, []);
        P.lines(ls, b.x, b.y, {fs: S.lab, b: 600, a: 'start', role: 'edge'});
      } else { const ax = b.a === 'start' ? b.x : b.a === 'end' ? b.x + b.w : b.x + b.w / 2; P.lines(e.lab.ls, ax, b.y, {fs: S.lab, b: 600, a: b.a, role: 'edge'}); }
    }
    e.ends.forEach(t => { if (t.box) P.text(t.box.x, t.box.y + S.lab * .98, t.s, {fs: S.lab, b: t.role ? 500 : 700, role: 'end'}); });
  }));
  const outEdges = E.map(e => ({a: e.a, b: e.b, k: e.k, pts: e.pts}));
  E.forEach(e => { if (e.link) outEdges.push({a: e.cls, b: e.a + '~' + e.b, k: 'assoc-class', pts: e.link}); });
  return {nodes: N.map(n => ({id: n.id, dn: n.dn || n.id, k: n.k, x: n.x, y: n.y, w: n.w, h: n.h, shape: n.shape, row: n.ri, col: n.ci})), groups: groups.map(g => Object.assign({id: g.id}, g.box)).concat(lanes ? LN.map(l => Object.assign({id: 'lane:' + l.id, lane: true}, l.box)) : []), edges: outEdges, hot: [...H], warns};
}

/* 선 하나 — 꺾은선에 표준 끝 모양(빈 삼각 = 일반화, 마름모 = 집합 · 합성, 열린 화살 = 방향 · 의존 · 전이) */
function arrow(P, kind, tip, from, S) {
  const dx = tip[0] - from[0], dy = tip[1] - from[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = -uy, py = ux, f = S.p;
  const pt = (along, side) => `${R(tip[0] - ux * along + px * side)},${R(tip[1] - uy * along + py * side)}`;
  if (kind === 'open') P.path(`M${pt(11 * f, 6 * f)} L${pt(0, 0)} L${pt(11 * f, -6 * f)}`, 'g-ln');
  else if (kind === 'fill') P.path(`M${pt(0, 0)} L${pt(12 * f, 5.5 * f)} L${pt(12 * f, -5.5 * f)} Z`, 'g-mk');
  else if (kind === 'tri') P.path(`M${pt(0, 0)} L${pt(15 * f, 8.5 * f)} L${pt(15 * f, -8.5 * f)} Z`, 'g-mh');
  else if (kind === 'socket') { const r = 12.5 * f, cx = tip[0] + ux * 7.5 * f, cy = tip[1] + uy * 7.5 * f; P.path(`M${R(cx + px * r)},${R(cy + py * r)} A${R(r)},${R(r)} 0 0 1 ${R(cx - px * r)},${R(cy - py * r)}`, 'g-ln'); }   // 소켓 — 공(반지름 7.5)을 감싸는 반원
  else if (kind === 'dia' || kind === 'diaf') P.path(`M${pt(0, 0)} L${pt(9.5 * f, 6 * f)} L${pt(19 * f, 0)} L${pt(9.5 * f, -6 * f)} Z`, kind === 'dia' ? 'g-mh' : 'g-mk');
}
function drawEdge(P, e, S) {
  const pts = e.pts.map(p => p.slice()), n = pts.length, st = e.st;
  const cut = (i, j, len) => { const dx = pts[j][0] - pts[i][0], dy = pts[j][1] - pts[i][1], d = Math.hypot(dx, dy) || 1, k = Math.min(len * S.p, d - 1); pts[i] = [pts[i][0] + dx / d * k, pts[i][1] + dy / d * k]; };
  const tipA = pts[0].slice(), tipB = pts[n - 1].slice(), fromA = pts[1].slice(), fromB = pts[n - 2].slice();
  if (MLEN[st.start || '']) cut(0, 1, MLEN[st.start] - 1);
  if (MLEN[st.end || '']) cut(n - 1, n - 2, MLEN[st.end] - 1);
  P.path('M' + pts.map(p => `${R(p[0])},${R(p[1])}`).join(' L'), 'g-ln' + (st.dash ? ' g-da' : ''));
  if (st.start) arrow(P, st.start, tipA, fromA, S);
  if (st.end) arrow(P, st.end, tipB, fromB, S);
}

/* ───────── 시퀀스 다이어그램 — 라이프라인 · 활성 구간 · 요청(실선) · 응답(점선) · 스스로 · loop · alt · opt ───────── */
function sequence(spec, S, P, wide) {
  const C = wide ? {a: 3, b: 7, s0: 3, sh: 20, sb: 6, fh: 23, top: 10, fe: 4} : {a: 7, b: 15, s0: 6, sh: 26, sb: 16, fh: 30, top: 22, fe: 10};   // 세로 간격 — 발표 칸(가로로 긴 자리)에서는 촘촘하게
  const warns = [], LL = arr(spec.lifelines).filter(l => l && l.id != null), ix = {}; LL.forEach((l, i) => { ix[l.id] = i; });
  const MS = arr(spec.msgs).map((m, i) => { const o = Array.isArray(m) ? Object.assign({}, m[3] || {}, {a: m[0], b: m[1], t: m[2]}) : Object.assign({}, m); o.i = i; o.no = o.no != null ? o.no : i + 1; return o; }).filter(m => ix[m.a] != null && ix[m.b] != null);
  MS.forEach((m, i) => { m.i = i; });
  const n = LL.length, fsM = S.lab, lhM = fsM * S.lh, num = spec.num !== false, NR = 10.5 * S.f, AW = 11 * S.p;
  if (!n) return {nodes: [], edges: [], groups: [], warns};
  // 머리(라이프라인 이름) — 네모, 액터는 사람 모양
  const heads = LL.map(l => { const ls = wrapBal(l.n || l.id, 150 * S.f, S.name, true), actor = l.k === 'actor' && !wide, fh = actor ? 46 * S.f : 0; return {ls, actor, fh, w: Math.max(96 * S.f, linesW(ls, S.name, true) + S.pad * 2), h: actor ? fh + 6 + blockH(ls.length, S.name, S) : blockH(ls.length, S.name, S) + S.pad * 1.4}; });
  const headH = Math.max(...heads.map(h => h.h));
  // 라이프라인 사이 간격 — 그 사이에 놓이는 말이 두 줄 안에 들어가게, 전체 폭은 넘치지 않게
  const pitch = Array(n).fill(0); // pitch[i]: i와 i+1 사이(마지막은 오른쪽 여백)
  for (let i = 0; i < n - 1; i++) pitch[i] = Math.max(136 * S.f, (heads[i].w + heads[i + 1].w) / 2 + 20 * S.p);
  const lead = num ? NR * 2 + 8 * S.p : 0, textPad = 16 * S.p + AW;
  MS.forEach(m => { const a = ix[m.a], b = ix[m.b], lo = Math.min(a, b), w = tw(m.t || '', fsM, true); const want = clamp(w / (w > 150 * S.f ? 2 : 1) + lead + textPad + 12, 0, 230 * S.f); if (a === b) pitch[lo] = Math.max(pitch[lo], Math.min(want + 34 * S.p, 260 * S.f)); else pitch[lo] = Math.max(pitch[lo], want); });
  const maxW = (S.big ? 1500 : 1060) - heads[0].w / 2 - heads[n - 1].w / 2;
  let tot = pitch.slice(0, n - 1).reduce((a, b) => a + b, 0);
  if (tot > maxW) { const k = maxW / tot; for (let i = 0; i < n - 1; i++) pitch[i] = Math.max(128 * S.f, pitch[i] * k); }
  const X = []; let x = heads[0].w / 2; LL.forEach((l, i) => { X[i] = x; x += pitch[i]; });
  // 틀(loop · alt · opt) — from ~ to는 메시지 차례(0부터). else: [{at, guard}]
  const FR = arr(spec.frames).map((f, i) => Object.assign({}, f, {i, from: Math.max(0, f.from | 0), to: Math.min(MS.length - 1, f.to == null ? f.from | 0 : f.to | 0)})).filter(f => f.to >= f.from && MS.length);
  FR.forEach(f => { f.depth = FR.filter(g => g !== f && g.from <= f.from && g.to >= f.to && (g.from < f.from || g.to > f.to || g.i < f.i)).length; });
  // 활성 구간 — 요청을 받으면 켜지고 응답을 보내면 꺼진다. acts를 적으면 그대로 쓴다
  let acts = [];
  if (spec.acts) acts = arr(spec.acts).map(a => ({l: ix[a[0]], s: a[1], e: a[2] == null ? a[1] : a[2]})).filter(a => a.l != null);
  else if (MS.length) {
    const open = LL.map(() => []), last = LL.map(() => -1), closed = LL.map(() => null);
    MS.forEach((m, i) => {
      const a = ix[m.a], b = ix[m.b];
      if (a === b) { if (!open[a].length) open[a].push({s: i}); last[a] = i; return; }
      if (m.r) {
        if (open[a].length) { const t = open[a].pop(), act = {l: a, s: t.s, e: i}; acts.push(act); closed[a] = act; } else if (closed[a]) closed[a].e = i; else { const act = {l: a, s: i, e: i}; acts.push(act); closed[a] = act; }
        if (!open[b].length) open[b].push({s: i});
      } else { if (!open[a].length) open[a].push({s: i}); if (!open[b].length) open[b].push({s: i}); }
      last[a] = last[b] = i;
    });
    open.forEach((st, l) => st.forEach(t => acts.push({l, s: t.s, e: Math.max(t.s, last[l])})));
  }
  // 세로 자리 — 메시지마다 말 높이 + 화살표
  const top0 = headH + C.top * S.p; let y = top0;
  const rows = [], frameHead = C.fh * S.p;
  MS.forEach((m, i) => {
    FR.filter(f => f.from === i).sort((p, q) => p.depth - q.depth).forEach(f => { f.y0 = y; y += frameHead; });
    FR.forEach(f => arr(f.else).forEach(el => { if (el.at === i && i > f.from && i <= f.to) { y += 6 * S.p; el.y = y; y += frameHead - 4 * S.p; } }));
    const a = ix[m.a], b = ix[m.b], lo = Math.min(a, b), self = a === b;
    const room = (self ? (lo < n - 1 ? pitch[lo] : 240 * S.f) - 34 * S.p : pitch[lo]) - lead - textPad;
    const ls = wrap(m.t || '', Math.max(60, room), fsM, true), th = ls.length * lhM;
    if (self) { const hLoop = Math.max(C.sh * S.p, th + 4); rows.push({m, ls, th, self, y0: y + C.s0 * S.p, y1: y + C.s0 * S.p + hLoop, top: y}); y += C.s0 * S.p + hLoop + C.sb * S.p; }
    else { const ya = y + th + C.a * S.p; rows.push({m, ls, th, ya, top: y}); y = ya + C.b * S.p; }
    FR.filter(f => f.to === i).sort((p, q) => q.depth - p.depth).forEach(f => { y += 2 * S.p; f.y1 = y; y += C.fe * S.p; });
  });
  const bottom = y + 8 * S.p;
  const yOf = i => (rows[i].self ? rows[i].y0 : rows[i].ya), yEnd = i => (rows[i].self ? rows[i].y1 : rows[i].ya);
  const actAt = (l, i) => acts.some(a => a.l === l && a.s <= i && a.e >= i);
  // 메시지의 가로 범위(말 포함)
  rows.forEach((r, i) => {
    const m = r.m, a = ix[m.a], b = ix[m.b], lo = Math.min(a, b), hi = Math.max(a, b), tW = linesW(r.ls, fsM, true);
    if (r.self) { const x0 = X[a] + (actAt(a, i) ? AW / 2 : 0), xr = x0 + 30 * S.p; r.x0 = x0; r.xr = xr; r.tx = xr + 8 * S.p + lead; r.xmin = X[a] - AW; r.xmax = r.tx + tW; }
    else { r.xa = X[a] + (b > a ? 1 : -1) * (actAt(a, i) ? AW / 2 : 0); r.xb = X[b] + (a > b ? 1 : -1) * (actAt(b, i) ? AW / 2 : 0); r.tx = X[lo] + AW / 2 + 9 * S.p + lead; r.xmin = X[lo] - AW; r.xmax = Math.max(X[hi] + AW, r.tx + tW); }
  });
  FR.slice().sort((p, q) => q.depth - p.depth).forEach(f => {
    const rs = rows.slice(f.from, f.to + 1), inner = FR.filter(g => g !== f && g.depth > f.depth && g.from >= f.from && g.to <= f.to);
    const kw = tw(f.k || 'opt', S.lab, true) + 22 * S.p, gw = f.guard ? tw(`[${f.guard}]`, S.lab) + 16 * S.p : 0;
    const loX = Math.min(...rs.map(r => Math.min(X[ix[r.m.a]], X[ix[r.m.b]])));
    f.x0 = Math.min(loX - AW / 2 - 7 * S.p - kw, ...inner.map(g => g.x0 - 10 * S.p)); f.gx = Math.max(f.x0 + kw + 8 * S.p, loX + AW / 2 + 9 * S.p); f.x1 = Math.max(...rs.map(r => r.xmax), ...inner.map(g => g.x1), f.gx + gw) + 14 * S.p; f.kw = kw;
    arr(f.else).forEach(el => { if (el.y != null && el.guard) f.x1 = Math.max(f.x1, f.gx + tw(`[${el.guard}]`, S.lab) + 14 * S.p); });
  });
  // 그리기 — 틀
  FR.slice().sort((p, q) => p.depth - q.depth).forEach(f => {
    P.rect(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0, 'g-imp g-o1');
    const th = frameHead - 6 * S.p, c = 9 * S.p;
    P.path(`M${R(f.x0)},${R(f.y0)} h${R(f.kw)} v${R(th - c)} l${R(-c)},${R(c)} h${R(-(f.kw - c))} Z`, 'g-imp');
    P.text(f.x0 + 9 * S.p, f.y0 + th / 2 + S.lab * .36, f.k || 'opt', {fs: S.lab, b: 700, role: 'frame'});
    if (f.guard) P.text(f.gx, f.y0 + th / 2 + S.lab * .36, `[${f.guard}]`, {fs: S.lab, role: 'frame'});
    arr(f.else).forEach(el => { if (el.y == null) return; P.line(f.x0, el.y, f.x1, el.y, 'g-ln g-da'); if (el.guard) P.text(f.gx, el.y + (frameHead - 4 * S.p) / 2 + S.lab * .36, `[${el.guard}]`, {fs: S.lab, role: 'frame'}); });
  });
  // 라이프라인(점선) — 틀 머리의 글자 자리에서는 끊는다
  const frameTexts = P.texts.filter(t => t.role === 'frame');
  LL.forEach((l, i) => {
    const cuts = frameTexts.filter(t => X[i] > t.x - 5 && X[i] < t.x + t.w + 5).map(t => [t.y - 2, t.y + t.h + 2]).sort((p, q) => p[0] - q[0]);
    let y0 = headH; cuts.forEach(c => { if (c[0] > y0) P.line(X[i], y0, X[i], c[0], 'g-ln g-da'); y0 = Math.max(y0, c[1]); });
    if (bottom > y0) P.line(X[i], y0, X[i], bottom, 'g-ln g-da');
  });
  // 머리
  LL.forEach((l, i) => {
    const h = heads[i], cx = X[i];
    P.add(`<g data-n="${esc(l.id)}">`);
    if (h.actor) { stick(P, cx, headH - h.h, h.fh, S); P.lines(h.ls, cx, headH - h.h + h.fh + 6, {fs: S.name, b: 700, a: 'middle', own: l.id}); }
    else { P.rect(cx - h.w / 2, headH - h.h, h.w, h.h, fill(l.l || 'app')); P.lines(h.ls, cx, headH - h.h + (h.h - blockH(h.ls.length, S.name, S)) / 2, {fs: S.name, b: 700, a: 'middle', own: l.id}); }
    P.add('</g>');
  });
  // 활성 구간
  acts.forEach(a => { if (!rows[a.s] || !rows[a.e]) return; const y0 = yOf(a.s) - (a.s === 0 || !MS.some(m => ix[m.b] === a.l && m.i === a.s) ? 5 * S.p : 0), y1 = Math.max(yEnd(a.e) + 5 * S.p, y0 + 16 * S.p); P.add(`<rect x="${R(X[a.l] - AW / 2)}" y="${R(y0)}" width="${R(AW)}" height="${R(y1 - y0)}" class="g-sheet" style="stroke:var(--g-ln);stroke-width:${R(S.sw * .8)}"/>`); a.y0 = y0; a.y1 = y1; });
  // 메시지
  const edges = [];
  rows.forEach((r, i) => {
    const m = r.m, dash = m.r ? ' g-da' : '';
    let pts;
    if (r.self) { pts = [[r.x0, r.y0], [r.xr, r.y0], [r.xr, r.y1], [r.x0, r.y1]]; P.path('M' + pts.map(p => `${R(p[0])},${R(p[1])}`).join(' L'), 'g-ln' + dash); arrow(P, m.async ? 'open' : 'fill', pts[3], pts[2], S); }
    else { pts = [[r.xa, r.ya], [r.xb, r.ya]]; P.line(r.xa, r.ya, r.xb, r.ya, 'g-ln' + dash); arrow(P, m.r || m.async ? 'open' : 'fill', pts[1], pts[0], S); }
    edges.push({a: m.a, b: m.b, k: m.r ? 'reply' : 'msg', pts});
    const ty = r.self ? r.y0 + (r.y1 - r.y0 - r.th) / 2 : r.ya - C.a * S.p - r.th;
    if (num) { const cy = ty + lhM / 2; P.circle(r.tx - lead + NR, cy, NR, 'g-dot'); P.text(r.tx - lead + NR, cy + S.small * .86 * .36, String(m.no), {fs: S.small * .86, b: 700, a: 'middle', c: 'g-inv', role: 'num'}); }
    P.lines(r.ls, r.tx, ty, {fs: fsM, b: 600, role: 'edge'});
  });
  return {nodes: LL.map((l, i) => ({id: l.id, k: 'lifeline', x: X[i] - heads[i].w / 2, y: headH - heads[i].h, w: heads[i].w, h: heads[i].h, shape: 'rect', cx: X[i]})), groups: FR.map(f => ({id: 'frame' + f.i, x: f.x0, y: f.y0, w: f.x1 - f.x0, h: f.y1 - f.y0})), edges, acts: acts.map(a => ({l: LL[a.l].id, y0: a.y0, y1: a.y1})), warns, lifeEnd: bottom};
}

/* ───────── 보드에 이미 있는 내용에서 — of: 순서도 · 객체 id, from: 다른 다이어그램에서 골라 쓰기 ───────── */
const LAYER_OF = t => (/^b|^product$/.test(t) ? 'bus' : /^a|^dobject$/.test(t) ? 'app' : /^(node|syssw|tservice|artifact)$/.test(t) ? 'tec' : /^(plateau|wp)$/.test(t) ? 'imp' : /^(capability|resource|course)$/.test(t) ? 'str' : 'mot');
const head = s => String(s).split(/\s+—\s+|\s+-\s+/)[0].trim();
const diaOf = (B, id) => { const D = (B && B.diagrams) || {}; return (Array.isArray(D) ? D.find(d => d.id === id) : D[id]) || null; };
const msgOf = m => (Array.isArray(m) ? Object.assign({}, m[3] || {}, {a: m[0], b: m[1], t: m[2]}) : Object.assign({}, m));
// 칸에 적힌 loop · alt가 이어진 구간을 틀로 — loop는 loop 틀, alt는 opt 틀
function framesOf(steps) {
  const out = [];
  [['loop', 'loop'], ['alt', 'opt']].forEach(([key, k]) => { let from = -1, g = null; steps.concat([{}]).forEach((st, i) => { const v = st[key] || null; if (v !== g) { if (g) out.push({k, from, to: i - 1, guard: g}); g = v; from = i; } }); });
  return out;
}
/* 차례의 원천 — 순서도(usecases) 또는 시퀀스 다이어그램. 시퀀스와 액티비티가 같은 곳에서 나와 어긋나지 않는다 → {lanes, steps, frames, t} */
function flowOf(spec, B, errs, seen) {
  const id = arr(spec.of)[0], dg = diaOf(B, id);
  if (dg && dg.type === 'sequence' && !seen.includes(id)) {
    const r = resolve(dg, B, seen.concat(id)); r.errs.forEach(e => errs.push(e));
    return {lanes: arr(r.spec.lifelines), steps: arr(r.spec.msgs).map(msgOf), frames: arr(r.spec.frames), t: r.spec.t};
  }
  const u = arr(B.usecases).find(u => u.id === id);
  if (!u) { errs.push(TX.noFlow(id)); return null; }
  const els = {}; arr(B.elements).forEach(x => { const o = Array.isArray(x) ? {id: x[1], t: x[2], n: x[3]} : x; els[o.id] = o; });
  const LN = B.lanes || {}, pick = spec.pick ? arr(spec.pick) : arr(u.steps).map((x, i) => i), say = spec.say || {}, names = spec.names || {};
  const steps = pick.map(i => ({i, st: arr(u.steps)[i]})).filter(x => x.st).map(({i, st}) => Object.assign({a: st[0], b: st[1], t: say[i] != null ? say[i] : st[2], no: i + 1}, st[4] && st[4].r ? {r: true} : {}, st[4] && st[4].alt ? {alt: st[4].alt} : {}, st[4] && st[4].loop ? {loop: st[4].loop} : {}));
  const lanes = arr(u.lanes).filter(k => steps.some(s => s.a === k || s.b === k)).map(k => { const el = els[(LN[k] || [])[1]] || {}, actor = /^(bactor|brole|stakeholder)$/.test(el.t || ''); return Object.assign({id: k, n: names[k] || (LN[k] || [k])[0], l: LAYER_OF(el.t || 'acomp')}, actor ? {k: 'actor'} : {}); });
  return {lanes, steps, frames: framesOf(steps), t: u.t || u.s};
}
/* 차례 → 액티비티: 칸마다 액션(보내는 쪽 레인), opt 틀은 선택 · 병합 마디, loop 틀은 되돌아가는 흐름.
 * loop 안에 opt가 있으면 그 opt가 되풀이의 조건이다 — opt 갈래의 끝에서 loop의 처음으로 돌아간다 */
// loop를 빠져나가는 갈래의 말 — 틀에 exit를 적었으면 그것, "…가 될 때까지"면 "…면"으로 바꿔 쓴다(말마다 다르다 — TEXT의 until). 없을 때만 [아니면]
const exitOf = f => { const t = f.exit || TX.until(String(f.guard || '')); return t ? `[${t}]` : ''; };
function activityOf(F, frames) {
  const nodes = [], edges = [], st = F.steps, n = st.length, laneL = {}; F.lanes.forEach(l => { laneL[l.id] = l.l; });
  let row = 0, cur = null, lab = '', k = 0;
  const add = (o, lane) => { const x = Object.assign({row: row++, lane}, o); if (!x.k && laneL[lane]) x.l = laneL[lane]; nodes.push(x); return x.id; };
  const link = to => { if (cur != null) edges.push(lab ? [cur, to, 'flow', lab] : [cur, to, 'flow']); cur = to; lab = ''; };
  const FR = arr(frames).map((f, i) => Object.assign({}, f, {i, from: f.from | 0, to: f.to == null ? f.from | 0 : f.to | 0})).filter(f => f.from >= 0 && f.to < n && f.to >= f.from);
  const size = f => f.to - f.from;
  if (n) link(add({id: 'start', k: 'start'}, st[0].a));
  st.forEach((s, i) => {
    FR.filter(f => f.from === i).sort((p, q) => size(q) - size(p) || p.i - q.i).forEach(f => {
      if (f.k === 'loop') { f.m = add({id: 'm' + (++k), k: 'merge'}, s.a); link(f.m); }
      else { f.d = add({id: 'd' + (++k), k: 'decision'}, s.a); link(f.d); lab = `[${f.guard || TX.cond}]`; f.tails = []; }
    });
    FR.forEach(f => arr(f.else).forEach(el => { if (f.d && el.at === i && i > f.from && i <= f.to) { f.tails.push(cur); cur = f.d; lab = `[${el.guard || TX.other}]`; f.hasElse = true; } }));
    link(add({id: 's' + (s.no != null ? s.no : i + 1), n: s.t}, s.a));
    FR.filter(f => f.to === i).sort((p, q) => size(p) - size(q) || q.i - p.i).forEach(f => {
      if (f.k === 'loop') { if (f.driven) return; const d = add({id: 'd' + (++k), k: 'decision'}, s.a), out = exitOf(f); link(d); edges.push([d, f.m, 'flow', out ? `[${TX.other}]` : `[${f.guard || TX.again}]`]); cur = d; lab = out || `[${TX.other}]`; return; }
      const lp = FR.filter(g => g.k === 'loop' && !g.driven && g.m && g.from <= f.from && g.to >= f.to).sort((p, q) => size(p) - size(q))[0];
      if (lp && !f.hasElse) { edges.push([cur, lp.m, 'flow']); lp.driven = true; cur = f.d; lab = exitOf(lp) || `[${TX.other}]`; return; }
      const mm = add({id: 'm' + (++k), k: 'merge'}, s.a); link(mm);
      if (f.hasElse) f.tails.forEach(t => edges.push([t, mm, 'flow'])); else edges.push([f.d, mm, 'flow', `[${TX.other}]`]);
    });
  });
  if (n) link(add({id: 'end', k: 'end'}, st[n - 1].a));
  return {nodes, edges, lanes: F.lanes.filter(l => nodes.some(x => x.lane === l.id)).map(l => ({id: l.id, n: l.n, l: l.l}))};
}
/* 객체 안쪽 — objectMap.objects.<id>의 parts · links · ports에서. of: '<객체 id>' 또는 '<객체 id>/<부품 id>'(부품 속).
 * 부품은 선을 따라 위에서 아래로 놓고(돌아오는 선은 빼고 센다), 밖에서 들어오는 포트는 위 테두리, 밖으로 나가는 포트는 아래 테두리에 둔다 */
function compositeOf(spec, B, errs) {
  const [id, ...path] = String(arr(spec.of)[0]).split('/'), OB = (B.objectMap && B.objectMap.objects) || {}, o = OB[id];
  if (!o) { errs.push(TX.noObject(id)); return null; }
  let node = o; for (const k of path) { node = arr(node && node.parts).find(p => p && p.id === k); if (!node) { errs.push(TX.noPart(path.join('/'), id)); return null; } }
  const parts = arr(node.parts).filter(p => p && p.id), links = arr(node.links).filter(l => Array.isArray(l)), ports = arr(node.ports).filter(p => p && p.id), ref = [id, ...path].join('/');
  if (!parts.length) { errs.push(TX.noParts(ref)); return null; }
  const layer = (arr(B.objectMap.packages).find(p => arr(p.ids).includes(id)) || {}).l || 'app', n = parts.length, ix = new Map(parts.map((p, i) => [p.id, i]));
  // 층 — 선을 따라 내려간다. 돌아오는 선(깊이 우선으로 찾은 뒤쪽 선)은 빼고 가장 긴 길로 센다
  const adj = parts.map(() => []), st = parts.map(() => 0), back = new Set(), rank = parts.map(() => 0);
  links.forEach(([a, b]) => { if (ix.has(a) && ix.has(b) && a !== b) adj[ix.get(a)].push(ix.get(b)); });
  const dfs = u => { st[u] = 1; adj[u].forEach(v => { if (st[v] === 1) back.add(u + '>' + v); else if (!st[v]) dfs(v); }); st[u] = 2; };
  parts.forEach((p, i) => { if (!st[i]) dfs(i); });
  for (let k = 0; k < n; k++) adj.forEach((vs, u) => vs.forEach(v => { if (!back.has(u + '>' + v) && rank[v] < rank[u] + 1) rank[v] = rank[u] + 1; }));
  // 줄 안의 차례 — 윗줄에서 이어진 것 아래로(무게중심), 좁은 줄은 넓은 줄 폭에 고르게 편다
  const rows = []; parts.forEach((p, i) => { (rows[rank[i]] = rows[rank[i]] || []).push(i); });
  const wide = Math.max(...rows.map(r => r.length)), col = parts.map(() => 0);
  rows.forEach((r, k) => {
    const bary = i => { const ps = []; adj.forEach((vs, u) => { if (vs.includes(i) && rank[u] < k) ps.push(col[u]); }); return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : -1; };
    const b = r.map(bary), ord = r.map((i, j) => [i, b[j] < 0 ? j * wide / r.length : b[j], j]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(x => x[0]);
    ord.forEach((i, j) => { col[i] = Math.round((j + .5) * wide / ord.length - .5); });
  });
  // 포트 — 처음 쓰일 때 내보내는 쪽이면 위(들어오는 자리), 받는 쪽이면 아래(나가는 자리). 이어진 부품의 칸 위 · 아래에 놓는다
  const used = ports.filter(p => links.some(l => l[0] === '@' + p.id || l[1] === '@' + p.id)), side = {}, pcol = {}, taken = {t: new Set(), b: new Set()};
  used.forEach(p => { const k = '@' + p.id, l = links.find(l => l[0] === k || l[1] === k), s = l[0] === k ? 't' : 'b', peer = l[0] === k ? l[1] : l[0]; let c = ix.has(peer) ? col[ix.get(peer)] : 0;
    for (let d = 0; taken[s].has(c); d++) { const t = c + (d % 2 ? -1 : 1) * Math.ceil((d + 1) / 2); if (t >= 0 && !taken[s].has(t)) { c = t; break; } if (d > 2 * (wide + used.length)) { c = wide + taken[s].size; break; } }
    taken[s].add(c); side[k] = s; pcol[k] = c; });
  const top = used.some(p => side['@' + p.id] === 't') ? 1 : 0, last = Math.max(...rank) + top + 1;
  const nodes = parts.map((p, i) => ({id: p.id, n: p.n || p.id, l: layer, row: rank[i] + top, col: col[i]}))
    .concat(used.map(p => ({id: '@' + p.id, k: 'port', n: p.n || p.id, side: side['@' + p.id], row: side['@' + p.id] === 't' ? 0 : last, col: pcol['@' + p.id]})));
  const has = new Set(nodes.map(x => x.id)), pname = Object.fromEntries(used.map(p => ['@' + p.id, p.n]));
  const edges = links.filter(l => has.has(l[0]) && has.has(l[1])).map(([a, b, t]) => [a, b, 'flow', t && t !== pname[a] && t !== pname[b] ? t : '', Object.assign({}, side[a] ? {from: side[a] === 't' ? 'b' : 't'} : {}, side[b] ? {to: side[b] === 't' ? 'b' : 't'} : {})]);
  return {type: 'composite', t: TX.tInside(path.length ? node.n : o.name || id), nodes, edges, groups: [{id: ref, n: path.length ? node.n || ref : o.name || id, ids: parts.map(p => p.id), xb: used.some(p => side['@' + p.id] === 'b') ? 46 : 0}]};
}
/* 이어진 것 — 보드의 선(relations)에서. 그 상자가 가운데, 들어오는 것은 왼쪽, 나가는 것은 오른쪽. 여덟을 넘으면 선이 많은 것부터 여덟만 그리고 "그 밖에 n개" */
function contextOf(spec, B, errs) {
  const id = String(arr(spec.of)[0]), els = {}, max = spec.max || 8;
  arr(B.elements).forEach(x => { const o = Array.isArray(x) ? Object.assign({id: x[1], t: x[2], n: x[3]}, x[7] || {}) : x; els[o.id] = o; });
  const c = els[id]; if (!c) { errs.push(TX.noBox(id)); return null; }
  const vin = (Object.values(els).find(x => arr(x.kids).includes(id)) || {}).id, R0 = arr(B.relations).map(r => (Array.isArray(r) ? r : [r.from, r.to, r.type])), deg = {};
  R0.forEach(([a, b]) => { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; });
  const list = [];   // {id, dir: 'in' | 'out', says: [관계 말]}
  R0.forEach(([a, b, t]) => { const o = a === id ? b : b === id ? a : null, dir = a === id ? 'out' : 'in'; if (!o || o === id || !els[o] || o === vin) return; let x = list.find(y => y.id === o && y.dir === dir); if (!x) list.push(x = {id: o, dir, says: [], i: list.length}); const w = TX.rels[t] || ''; if (w && !x.says.includes(w)) x.says.push(w); });
  const keep = list.slice().sort((p, q) => (deg[q.id] || 0) - (deg[p.id] || 0) || p.i - q.i).slice(0, max).sort((p, q) => p.i - q.i), rest = list.length - keep.length;
  const inn = keep.filter(x => x.dir === 'in'), out = keep.filter(x => x.dir === 'out'), tall = Math.max(inn.length, out.length, 1), lay = t => LAYER_OF(t || 'acomp');
  const nodes = [{id, n: c.n, l: lay(c.t), k: 'box', center: true, row: Math.floor((tall - 1) / 2), col: 1, }];
  const edges = [];
  inn.forEach((x, i) => { nodes.push({id: x.id, n: els[x.id].n, l: lay(els[x.id].t), row: i + Math.floor((tall - inn.length) / 2), col: 0}); edges.push([x.id, id, 'flow', x.says.join(' · '), {from: 'r', to: 'l'}]); });
  out.forEach((x, i) => { const nid = inn.some(y => y.id === x.id) ? x.id + '#out' : x.id; nodes.push({id: nid, dn: x.id, n: els[x.id].n, l: lay(els[x.id].t), row: i + Math.floor((tall - out.length) / 2), col: 2}); edges.push([id, nid, 'flow', x.says.join(' · '), {from: 'r', to: 'l'}]); });
  return {type: 'context', t: TX.tContext(c.n), nodes, edges, note: rest > 0 ? TX.more(rest) : ''};
}
/* 요구 다이어그램 — 보드의 요구 상자(번호 · 글 · 종류 · 인수 기준 · 확인 방법)와 그 요구에서 나온 것(realization 선)에서.
 * 기능(유스케이스)은 «refine», 그 밖의 채우는 상자는 «satisfy», 시험 파일은 «verify»로 잇는다 */
function requirementOf(spec, B, errs) {
  const id = String(arr(spec.of)[0]), els = {};
  arr(B.elements).forEach(x => { const o = Array.isArray(x) ? Object.assign({id: x[1], t: x[2], n: x[3]}, x[7] || {}) : x; els[o.id] = o; });
  const c = els[id]; if (!c || (c.t !== 'requirement' && c.t !== 'constraint')) { errs.push(TX.noReq(id)); return null; }
  const by = arr(B.relations).map(r => (Array.isArray(r) ? r : [r.from, r.to, r.type])).filter(([a, b, t]) => b === id && t === 'realization' && els[a]).map(r => r[0]), tests = arr(c.tests);
  const isFn = t => ['bservice', 'bfunction', 'bprocess', 'aservice'].includes(t), side = by.length + tests.length;
  const nodes = [{id, k: 'req', n: c.no || c.n, row: Math.max(0, Math.floor((side - 1) / 2)), col: 0, rows: [[TX.reqText, c.no ? c.n : ''], [TX.reqKind, TX.rkind[c.kind] || ''], [TX.reqAccept, c.accept || ''], [TX.reqVerify, TX.rver[c.verify] || '']]}], edges = [];
  by.forEach((a, i) => { nodes.push(isFn(els[a].t) ? {id: a, k: 'uc', n: els[a].n, row: i, col: 1} : {id: a, k: 'box', n: els[a].n, l: LAYER_OF(els[a].t), row: i, col: 1}); edges.push([a, id, isFn(els[a].t) ? 'refine' : 'satisfy', '', {from: 'l', to: 'r'}]); });
  tests.forEach((t, i) => { nodes.push({id: 'test' + i, k: 'tb', st: 'testCase', n: String(t), row: by.length + i, col: 1}); edges.push(['test' + i, id, 'verify', '', {from: 'l', to: 'r'}]); });
  return {nodes, edges, t: `${c.no ? c.no + ' ' : ''}${c.n}`};
}
/* 패키지 다이어그램 — 보드의 객체 지도 묶음(objectMap.packages)과 순서도 · extra 선에서 저절로 */
function packageOf(spec, B, errs) {
  const OM = B.objectMap || {}, pk = arr(OM.packages), OB = OM.objects || {}, LN = B.lanes || {};
  if (!pk.length) { errs.push(TX.noPackages); return null; }
  const ofObj = {}; pk.forEach(p => arr(p.ids).forEach(id => { ofObj[id] = p.id; }));
  const L2O = k => (OM.laneMap || {})[k] || (LN[k] ? LN[k][1] : k);
  const nodes = pk.map((p, i) => ({id: p.id, k: 'pkg', n: p.n || p.id, l: p.l || 'app', sub: arr(p.ids).map(id => (OB[id] && OB[id].name) || id).join(' · '), row: p.row != null ? p.row : i}));
  const seen = new Set(), edges = [];
  const add = (a, b) => { const pa = ofObj[a], pb = ofObj[b]; if (pa && pb && pa !== pb && !seen.has(pa + '>' + pb)) { seen.add(pa + '>' + pb); edges.push([pa, pb, 'dep']); } };
  arr(B.usecases).filter(u => !u.prop).forEach(u => arr(u.steps).forEach(s => { const o = Array.isArray(s) ? s[4] : s; if (!(o && o.r)) add(L2O(Array.isArray(s) ? s[0] : s.a), L2O(Array.isArray(s) ? s[1] : s.b)); }));
  arr(OM.extra).forEach(([a, b]) => add(a, b));
  return {nodes, edges, t: TX.tPackages(B.title || TX.board)};
}
/* 커뮤니케이션 다이어그램 — 라이프라인과 메시지를 공간 위 참여자(life)와 링크(번호 · 방향 화살표)로 바꾼다 */
function commSpecOf(spec, wide) {
  const LL = arr(spec.lifelines).filter(l => l && l.id != null), n = LL.length, ix = {};
  LL.forEach((l, i) => { ix[l.id] = i; });
  const MS = arr(spec.msgs).map((m, i) => { const o = Array.isArray(m) ? Object.assign({}, m[3] || {}, {a: m[0], b: m[1], t: m[2]}) : Object.assign({}, m); o.i = i; o.no = o.no != null ? o.no : i + 1; return o; }).filter(m => ix[m.a] != null && ix[m.b] != null);
  const FR = arr(spec.frames);
  const pairs = [], selfs = new Map();
  MS.forEach((m, i) => {
    const loop = m.loop || FR.some(f => f.k === 'loop' && i >= (f.from | 0) && i <= (f.to == null ? f.from | 0 : f.to | 0));
    const guard = m.alt || m.guard || (FR.filter(f => f.k !== 'loop' && i >= (f.from | 0) && i <= (f.to == null ? f.from | 0 : f.to | 0)).map(f => { const el = arr(f.else).slice().reverse().find(x => i >= x.at); return el ? el.guard : f.guard; })[0] || '');
    const s = `${m.no}${loop ? '*' : ''}${guard ? ` [${guard}]` : ''}: ${m.t || ''}`;
    if (m.a === m.b) { if (!selfs.has(m.a)) selfs.set(m.a, []); selfs.get(m.a).push({fwd: true, s}); return; }
    let p = pairs.find(x => (x.u === m.a && x.v === m.b) || (x.u === m.b && x.v === m.a));
    if (!p) pairs.push(p = {u: m.a, v: m.b, cmsgs: []});
    p.cmsgs.push({fwd: m.a === p.u, s});
  });
  const nodes = LL.map(l => Object.assign({id: l.id, k: 'life', n: l.n || l.id, l: l.l || (l.k === 'actor' ? 'bus' : 'app')}, spec.at && spec.at[l.id] ? {row: spec.at[l.id][0], col: spec.at[l.id][1]} : Number.isFinite(l.row) && Number.isFinite(l.col) ? {row: l.row, col: l.col} : {}));
  if (n && nodes.some(x => !Number.isFinite(x.row) || !Number.isFinite(x.col))) {
    const half = Math.max(2, Math.ceil(n / 2)), [rows, cols] = n <= 2 ? [1, 2] : wide ? [2, half] : [half, 2], C = [];   // 세운 그림은 두 칸, 눕힌 그림은 두 줄
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) C.push([r, c]);
    const first = MS.length ? ix[MS[0].a] : 0, rest = LL.map((_, i) => i).filter(i => i !== first);
    const score = pos => {
      const occ = new Set(pos.map(p => p[0] + ',' + p[1])); let c = 0;
      pairs.forEach(p => {
        const [r1, c1] = pos[ix[p.u]], [r2, c2] = pos[ix[p.v]], dr = Math.abs(r1 - r2), dc = Math.abs(c1 - c2), w = 1 + p.cmsgs.length * .3;
        if (dr + dc === 1) c += (dr === 0 ? 9.5 : 10.5) * w;
        else if (dr === 0) { let blk = 0; for (let k = Math.min(c1, c2) + 1; k < Math.max(c1, c2); k++) if (occ.has(r1 + ',' + k)) blk++; c += blk ? 190 * dc : 24 * dc * w; }
        else if (dc === 0) { let blk = 0; for (let k = Math.min(r1, r2) + 1; k < Math.max(r1, r2); k++) if (occ.has(k + ',' + c1)) blk++; c += blk ? 190 * dr : 24 * dr * w; }
        else c += (32 + 14 * (dr + dc - 2)) * w;
      });
      for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) {
        const a = pairs[i], b = pairs[j]; if (a.u === b.u || a.u === b.v || a.v === b.u || a.v === b.v) continue;
        const [ar1, ac1] = pos[ix[a.u]], [ar2, ac2] = pos[ix[a.v]], [br1, bc1] = pos[ix[b.u]], [br2, bc2] = pos[ix[b.v]];
        if (Math.max(ar1, ar2) >= Math.min(br1, br2) && Math.min(ar1, ar2) <= Math.max(br1, br2) && Math.max(ac1, ac2) > Math.min(bc1, bc2) && Math.min(ac1, ac2) < Math.max(bc1, bc2)) c += 150;
      }
      selfs.forEach((_, id) => { const [r] = pos[ix[id]]; c += r === 0 ? 0 : 8; });
      pos.forEach((p, i) => { c += i * .01 * (p[0] * 5 + p[1]); });
      return c;
    };
    let best = null, bestC = Infinity;
    if (n <= 7) {
      const used = Array(C.length).fill(false), cur = Array(n); cur[first] = C[0]; used[0] = true;
      const go = k => {
        if (k === rest.length) { const v = score(cur); if (v < bestC) { bestC = v; best = cur.slice(); } return; }
        for (let ci = 1; ci < C.length; ci++) if (!used[ci]) { used[ci] = true; cur[rest[k]] = C[ci]; go(k + 1); used[ci] = false; }
      };
      go(0);
    } else best = LL.map((_, i) => C[i % C.length]);
    nodes.forEach((nd, i) => { if (!Number.isFinite(nd.row) || !Number.isFinite(nd.col)) { nd.row = best[i][0]; nd.col = best[i][1]; } });
  }
  const maxR = Math.max(0, ...nodes.map(x => x.row || 0)), byId = Object.fromEntries(nodes.map(x => [x.id, x]));
  const edges = pairs.map(p => ({a: p.u, b: p.v, k: 'link', cmsgs: p.cmsgs}));
  selfs.forEach((cmsgs, id) => { const nd = byId[id]; edges.push({a: id, b: id, k: 'link', side: nd && nd.row === 0 ? 't' : nd && nd.row === maxR ? 'b' : nd && nd.col === 0 ? 'l' : 'r', cmsgs}); });
  return Object.assign({}, spec, {nodes, edges});
}
function resolve(spec, board, seen) {
  seen = seen || [];
  // 이름을 안 적은 라이프라인은 보드의 세로 줄(lanes) 이름을 쓴다 — 순서도에서 나온 그림과 이름이 어긋나지 않게
  if (spec && (spec.type === 'sequence' || spec.type === 'communication') && spec.of == null && spec.from == null && board && board.lanes && arr(spec.lifelines).some(l => l && !l.n && board.lanes[l.id])) return {spec: Object.assign({}, spec, {lifelines: arr(spec.lifelines).map(l => (l && !l.n && board.lanes[l.id] ? Object.assign({}, l, {n: board.lanes[l.id][0]}) : l))}), errs: []};
  if (!spec || (spec.of == null && spec.from == null)) return {spec: spec || {}, errs: []};
  const B = board || {}, errs = [], s = Object.assign({}, spec);
  // from — 다른 다이어그램의 마디 · 선을 골라 쓴다(같은 클래스를 두 번 적지 않게). pick: 쓸 마디, drop: 뺄 마디 · 선('a>b'), at: 자리
  if (spec.from != null) {
    const base0 = diaOf(B, spec.from);
    if (!base0 || seen.includes(spec.from)) { errs.push(TX.noFrom(spec.from)); return {spec: s, errs}; }
    const rb = resolve(base0, B, seen.concat(spec.from)), base = rb.spec, pick = spec.pick ? arr(spec.pick) : null, drop = arr(spec.drop);
    rb.errs.forEach(e => errs.push(e));
    arr(spec.pick).forEach(id => { if (!arr(base.nodes).some(n => n.id === id)) errs.push(TX.noPick(id, spec.from)); });
    const nodes = arr(base.nodes).filter(n => (!pick || pick.includes(n.id)) && !drop.includes(n.id)).map(n => { const o = Object.assign({}, n); if (pick || spec.at) { delete o.row; delete o.col; } return o; });
    if (pick) nodes.sort((a, b) => pick.indexOf(a.id) - pick.indexOf(b.id));
    const keep = new Set(nodes.map(n => n.id).concat(arr(spec.nodes).map(n => n.id)));
    const edges = arr(base.edges).map(e => { const a = Array.isArray(e) ? e[0] : e.a, b = Array.isArray(e) ? e[1] : e.b, o = (Array.isArray(e) ? e[4] : e) || {}; if (!keep.has(a) || !keep.has(b) || drop.includes(a + '>' + b)) return null; if (o.cls != null && !keep.has(o.cls)) { const c = Object.assign({}, o); delete c.cls; return Array.isArray(e) ? [e[0], e[1], e[2], e[3], c] : c; } return e; }).filter(Boolean);
    s.nodes = merge(nodes, spec.nodes, null, spec.at); s.edges = edges.concat(arr(spec.edges));
    ['type', 'detail', 'max', 'system', 'lanes'].forEach(k => { if (s[k] === undefined && base[k] !== undefined) s[k] = base[k]; });
    if (!spec.groups && base.groups) s.groups = arr(base.groups).map(g => Object.assign({}, g, {ids: arr(g.ids).filter(id => keep.has(id))})).filter(g => g.ids.length);
    return {spec: s, errs};
  }
  if (spec.type === 'composite' || spec.type === 'context' || spec.type === 'requirement' || spec.type === 'package') {
    const g = (spec.type === 'composite' ? compositeOf : spec.type === 'context' ? contextOf : spec.type === 'package' ? packageOf : requirementOf)(spec, B, errs);
    if (!g) return {spec: s, errs};
    s.nodes = merge(g.nodes, spec.nodes, spec.drop, spec.at); s.edges = g.edges.concat(arr(spec.edges));
    if (!spec.groups && g.groups) s.groups = g.groups;
    if (s.note == null && g.note) s.note = g.note;
    if (!s.t) s.t = g.t;
  } else if (spec.type === 'sequence' || spec.type === 'communication' || spec.type === 'activity') {
    const F = flowOf(spec, B, errs, seen);
    if (!F) return {spec: s, errs};
    if (spec.type === 'activity') {
      const A = activityOf(F, spec.frames ? arr(spec.frames) : F.frames);
      s.lanes = spec.lanes || A.lanes; s.nodes = merge(A.nodes, spec.nodes, spec.drop); s.edges = A.edges.concat(arr(spec.edges));
    } else {
      s.lifelines = F.lanes.concat(arr(spec.lifelines));
      s.msgs = F.steps.map(st => [st.a, st.b, st.t, Object.assign({no: st.no}, st.r ? {r: true} : {}, st.async ? {async: true} : {}, st.alt ? {alt: st.alt} : {}, st.loop ? {loop: st.loop} : {})]).concat(arr(spec.msgs));
      if (!spec.frames) s.frames = F.frames;
      // 커뮤니케이션 — 번호 뒤의 *는 되풀이. 언제까지인지는 그림 아래 한 줄로 적는다(발표 칸에서는 wide: {note: ''}로 뺀다)
      if (spec.type === 'communication' && s.note == null) { const g = [...new Set(F.frames.filter(f => f.k === 'loop' && f.guard).map(f => f.guard))]; if (g.length) s.note = TX.commNote(g.join(' · ')); }
    }
    if (!s.t) s.t = F.t;
  } else if (spec.type === 'usecase') {
    const nodes = [], edges = [], LN = B.lanes || {}, seenA = {}, els = {}; arr(B.elements).forEach(x => { const o = Array.isArray(x) ? {id: x[1], t: x[2], n: x[3]} : x; els[o.id] = o; });
    arr(spec.of).forEach(id => {
      const u = arr(B.usecases).find(u => u.id === id);
      if (!u) { errs.push(TX.noUsecase(id)); return; }
      const lane = (arr(u.steps)[0] || [])[0], el = els[(LN[lane] || [])[1]] || {}, aid = 'actor_' + ((LN[lane] || [])[1] || lane);
      if (!seenA[aid]) { seenA[aid] = 1; nodes.push({id: aid, k: 'actor', n: (LN[lane] || [el.n || lane])[0]}); }
      nodes.push({id: u.id, n: u.s || u.t}); edges.push([aid, u.id, 'assoc']);
    });
    s.nodes = merge(nodes, spec.nodes, spec.drop, spec.at); s.edges = edges.concat(arr(spec.edges));
  } else if (spec.type === 'class' || spec.type === 'object') {
    const OB = (B.objectMap && B.objectMap.objects) || {}, pk = arr(B.objectMap && B.objectMap.packages), ids = arr(spec.of), max = spec.max || 4, nodes = [], edges = [];
    const cutN = list => (list.length > max ? list.slice(0, max).concat('…') : list);
    ids.forEach(id => {
      const o = OB[id]; if (!o) { errs.push(TX.noObject(id)); return; }
      nodes.push({id, n: o.name || id, l: (pk.find(p => arr(p.ids).includes(id)) || {}).l || 'app', attrs: cutN(arr(o.holds).map(head)), ops: cutN(arr(o.api).map(head))});
      arr(o.calls).forEach(c => { const nm = head(c), to = ids.find(t => t !== id && OB[t] && (OB[t].name === nm || String(OB[t].name).split(/\s*·\s*/).includes(nm) || String(OB[t].name).includes(nm))); if (to && !edges.some(e => e[0] === id && e[1] === to)) edges.push([id, to, 'dep']); });
    });
    s.nodes = merge(nodes, spec.nodes, spec.drop, spec.at); s.edges = edges.concat(arr(spec.edges)); s.max = undefined;
  }
  return {spec: s, errs};
}
// 저절로 나온 마디에 손으로 적은 것을 덧댄다 — 같은 id면 칸을 덮고, 새 id면 더한다. drop은 빼고, at은 자리
function merge(auto, own, drop, at) {
  const out = auto.filter(n => !arr(drop).includes(n.id)).map(n => Object.assign({}, n));
  arr(own).forEach(n => { const o = out.find(x => x.id === n.id); if (o) Object.assign(o, n); else out.push(Object.assign({}, n)); });
  Object.keys(at || {}).forEach(id => { const o = out.find(x => x.id === id); if (o) { o.row = at[id][0]; o.col = at[id][1]; } });
  return out;
}

/* ───────── 그리기 · 자리 ───────── */
function build(spec0, opt) {
  opt = opt || {};
  const board = opt.board || root.BOARD || null;
  if (typeof spec0 === 'string') spec0 = diaOf(board, spec0) || {type: '', t: spec0};
  // wide — 가로로 눕힌 그림(발표 칸은 가로가 세로의 두 배쯤). 안 적으면 big을 따른다. 그림마다 wide 칸에 눕힐 때만 바꿀 것(at · detail …)을 적어 둘 수 있다
  const wide = opt.wide != null ? !!opt.wide : !!opt.big;
  if (wide && spec0.wide && typeof spec0.wide === 'object') spec0 = Object.assign({}, spec0, spec0.wide, {wide: null});
  const rs = resolve(spec0, board, typeof spec0.id === 'string' ? [spec0.id] : []), spec = rs.spec, S = sizes(opt.big), P = pen(S), T = TYPES[spec.type];
  if (spec.at && Array.isArray(spec.nodes)) spec.nodes = spec.nodes.map(n => (spec.at[n.id] ? Object.assign({}, n, {row: spec.at[n.id][0], col: spec.at[n.id][1]}) : n));   // at — 마디 자리를 한곳에서 바꾼다(눕힐 때 쓴다)
  let L;
  if (!T || T.later) { L = {nodes: [], edges: [], groups: [], warns: []}; P.text(0, S.name, T ? TX.laterPic(TX.types[spec.type][0]) : TX.unknownPic(spec.type || TX.none), {fs: S.name, b: 700}); }
  else if (spec.type === 'sequence') L = sequence(spec, S, P, wide);
  else if (spec.type === 'communication' && !arr(spec.nodes).length) L = graph(commSpecOf(spec, wide), DEF.communication, S, P, wide, arr(opt.hl != null ? opt.hl : spec.hl));
  else L = graph(spec, DEF[spec.type], S, P, wide, arr(opt.hl != null ? opt.hl : spec.hl));
  L.warns = rs.errs.concat(L.warns);
  // 그림 테두리 — 그린 것 모두를 감싼다
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const inc = (x, y, w, h) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); };
  L.nodes.forEach(b => inc(b.x, b.y, b.w, b.h)); L.groups.forEach(b => inc(b.x, b.y, b.w, b.h)); P.texts.forEach(b => inc(b.x, b.y, b.w, b.h));
  L.edges.forEach(e => e.pts.forEach(p => inc(p[0] - 7, p[1] - 7, 14, 14)));
  if (L.lifeEnd) inc(x0, L.lifeEnd, 1, 0);
  if (!Number.isFinite(x0)) { x0 = y0 = 0; x1 = 200; y1 = 60; }
  if (spec.note) { const ls = wrap(spec.note, Math.max(x1 - x0, 320), S.body, true); P.lines(ls, x0, y1 + 16 * S.p, {fs: S.body, b: 600, role: 'note'}); y1 += 16 * S.p + blockH(ls.length, S.body, S); x1 = Math.max(x1, x0 + linesW(ls, S.body, true)); }
  const m = wide ? 10 * S.p : DEF[spec.type] && DEF[spec.type].margin ? DEF[spec.type].margin * S.p : S.margin, vx = x0 - m, vy = y0 - m, w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m;
  const limit = opt.big ? 1640 : 1200;
  if (w > limit) L.warns.push(TX.tooWide(Math.round(w), limit));
  return {spec, S, P, L, box: {x: vx, y: vy, w, h}, type: T};
}
function svg(spec, opt) {
  opt = opt || {};
  const {spec: s, S, P, box, type} = build(spec, opt), theme = opt.theme === 'light' || opt.theme === 'dark' ? opt.theme : '';
  const title = s.t || (type && TX.types[s.type][0]) || TX.dia;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="adg${theme ? ' adg-' + theme : ''}" data-type="${esc(s.type || '')}" viewBox="${R(box.x)} ${R(box.y)} ${R(box.w)} ${R(box.h)}" width="${R(box.w)}" height="${R(box.h)}" style="${DEF[s.type] && DEF[s.type].margin && !opt.big ? `max-width:min(100%,${R(box.w * 1.3)}px);margin-inline:auto` : 'max-width:100%'};height:auto" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title><style>${css(theme, S)}</style>` + (opt.bg === false ? '' : `<rect x="${R(box.x)}" y="${R(box.y)}" width="${R(box.w)}" height="${R(box.h)}" class="g-bg"/>`) + (s.todo ? '<g class="g-todo">' : '') + P.o.join('') + (s.todo ? '</g>' : '') + '</svg>';
}
/* 자리만 — 시험 · 점검용. nodes · groups · edges(pts) · texts(글자마다 자리와 든 마디) · warns */
function layout(spec, opt) {
  const {L, P, box, spec: s} = build(spec, opt);
  return {type: s.type, w: box.w, h: box.h, box, nodes: L.nodes, groups: L.groups, edges: L.edges, hot: L.hot || [], acts: L.acts || [], texts: P.texts, warns: L.warns};
}

/* ───────── 점검 — 없는 id · 모르는 종류 · 다중도 꼴 · 겹친 자리 · 한도. {errs, warns} ───────── */
function check(spec0, board) {
  const errs = [], warns = [], w = spec0 && spec0.id ? `${TX.diaWord} ${spec0.id}` : TX.diaWord;
  if (!spec0 || typeof spec0 !== 'object') return {errs: [TX.empty(w)], warns};
  const T = TYPES[spec0.type];
  if (!T) return {errs: [TX.unknownType(w, spec0.type, Object.keys(TYPES).filter(k => !TYPES[k].later).join(' · '))], warns};
  if (T.later) return {errs: [TX.later(w, TX.types[spec0.type][0], spec0.type)], warns};
  const B0 = board || root.BOARD || null, rs = resolve(spec0, B0, typeof spec0.id === 'string' ? [spec0.id] : []), spec = rs.spec;
  rs.errs.forEach(e => errs.push(`${w}: ${e}`));
  const dup = (list, what) => { const s = new Set(); list.forEach(id => { if (s.has(id)) errs.push(TX.dupId(w, what, id)); s.add(id); }); return s; };
  if (spec.type === 'sequence' || (spec.type === 'communication' && !arr(spec.nodes).length)) {
    const ids = dup(arr(spec.lifelines).map(l => l.id), TX.lifeline), n = arr(spec.msgs).length;
    if (!ids.size) errs.push(TX.noLifelines(w));
    arr(spec.msgs).forEach((m, i) => { const [a, b, t] = Array.isArray(m) ? m : [m.a, m.b, m.t]; [a, b].forEach(k => { if (!ids.has(k)) errs.push(TX.msgLife(w, i + 1, k)); }); if (!t) warns.push(TX.msgEmpty(w, i + 1)); });
    arr(spec.frames).forEach((f, i) => { if (!['loop', 'alt', 'opt', 'par', 'break', 'ref'].includes(f.k || 'opt')) errs.push(TX.frameKind(w, i + 1, f.k)); if (!(f.from >= 0 && (f.to == null ? f.from : f.to) < n && (f.to == null || f.to >= f.from))) errs.push(TX.frameRange(w, i + 1, n - 1)); arr(f.else).forEach(el => { if (!(el.at > f.from && el.at <= (f.to == null ? f.from : f.to))) errs.push(TX.frameElse(w, i + 1)); }); });
    if (ids.size > T.max[0]) warns.push(TX.manyLife(w, ids.size, T.max[0]));
    if (n > T.max[1]) warns.push(TX.manyMsgs(w, n, T.max[1]));
  } else {
    const def = DEF[spec.type], nodes = arr(spec.nodes), ids = dup(nodes.map(n => n.id).concat(arr(spec.groups).map(g => g.id)), TX.node), lane = new Set(arr(spec.lanes).map(l => l.id));
    if (spec.detail != null && !['name', 'concept', 'spec'].includes(spec.detail)) errs.push(TX.detail(w));
    if (spec.lanes && !def.flowDown) warns.push(TX.lanesOnly(w));
    if (!nodes.length) errs.push(TX.noNodes(w));
    const cell = {};
    nodes.forEach(n => {
      if (n.id == null) errs.push(TX.noId(w));
      if (!n.n && !['start', 'end', 'history', 'choice', 'flowend', 'decision', 'merge', 'fork', 'join'].includes(n.k)) errs.push(TX.noName(w, n.id));
      if (n.k != null && !def.kinds.includes(n.k)) errs.push(TX.badKind(w, n.id, n.k, def.kinds.join(' · ')));
      if (lane.size && !lane.has(n.lane)) errs.push(TX.badLane(w, n.id, n.lane));
      if (n.l != null && !LAYER.includes(n.l)) errs.push(TX.badColor(w, n.id, n.l, LAYER.join(' · ')));
      ['row', 'col'].forEach(k => { if (n[k] != null && !(Number.isFinite(n[k]) && n[k] >= 0)) errs.push(TX.badCell(w, n.id, k)); });
      if (Number.isFinite(n.row) && Number.isFinite(n.col)) { const k = n.row + ',' + n.col; if (cell[k]) errs.push(TX.sameCell(w, cell[k], n.id, n.row, n.col)); else cell[k] = n.id; }
    });
    arr(spec.groups).forEach(g => arr(g.ids).forEach(id => { if (!ids.has(id)) errs.push(TX.groupId(w, g.id, id)); }));
    arr(spec.edges).forEach((e, i) => {
      const x = edgeOf(e, def);
      [x.a, x.b].forEach(k => { if (!ids.has(k)) errs.push(TX.edgeId(w, x.a, x.b, k)); });
      if (x.cls != null && !ids.has(x.cls)) errs.push(TX.edgeCls(w, x.a, x.b, x.cls));
      if (!def.edges.includes(x.k)) errs.push(TX.edgeKind(w, x.a, x.b, x.k, def.edges.join(' · ')));
      ['ma', 'mb'].forEach(k => { if (x[k] != null && x[k] !== '' && !MULT.test(String(x[k]))) errs.push(TX.badMult(w, x.a, x.b, x[k])); });
      ['from', 'to', 'side'].forEach(k => { if (x[k] != null && !OUT[x[k]]) errs.push(TX.badSide(w, x.a, x.b, k)); });
    });
    if (!spec0.model && nodes.length > T.max[0]) warns.push(TX.manyNodes(w, nodes.length, T.max[0]));
    if (!spec0.model && arr(spec.edges).length > T.max[1]) warns.push(TX.manyEdges(w, arr(spec.edges).length, T.max[1]));
  }
  if (!errs.length && !spec0.model) { try { build(spec0, {board: B0}).L.warns.forEach(t => { if (!warns.includes(`${w}: ${t}`)) warns.push(`${w}: ${t}`); }); } catch (e) { errs.push(TX.crashed(w, e.message)); } }
  return {errs, warns};
}

const API = {version: VERSION, rels: TEXT.ko.rels, rkind: TEXT.ko.rkind, rver: TEXT.ko.rver, types: TYPES, text: TEXT, measure: tw,
  svg: (s, o) => inLang(o && o.lang, () => svg(s, o)), layout: (s, o) => inLang(o && o.lang, () => layout(s, o)),
  check: (s, b, o) => inLang(o && o.lang, () => check(s, b)), resolve: (s, b, o) => inLang(o && o.lang, () => resolve(s, b || root.BOARD || null).spec)};
root.ArchiDiagram = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
