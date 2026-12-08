// 온톨로지 보드 — 온톨로지 한 장 + 시스템 분석 여덟 단계. 그림의 이름은 모두 features.js(기능원천)에서 온다. 여기서 기능 이름을 다시 적지 않는다
(function () {
  const S = globalThis.기능원천, F = S.기능, N = S.번호이름, 이 = S.이름;
  // ── 기능마다 액티비티 한 장 (4단계). 이름: act_f1 … act_f7
  const act = {
    act_f1: {lanes: [{id: 'me', n: '나'}, {id: 'ai', n: 'AI'}],
      nodes: [{id: 's', k: 'start', lane: 'me'}, {id: 'a1', n: '떠올리기', lane: 'me'}, {id: 'a2', n: '한 곳에 말하기', lane: 'me'},
        {id: 'd', k: 'decision', lane: 'ai'}, {id: 'a3', n: '한 줄씩 가르기', lane: 'ai'}, {id: 'm', k: 'merge', lane: 'ai'}, {id: 'a4', n: '말 한 줄 넘김', lane: 'ai'}, {id: 'e', k: 'end', lane: 'ai'}],
      edges: [['s', 'a1'], ['a1', 'a2'], ['a2', 'd'], ['d', 'a3', 'flow', '[섞였으면]'], ['d', 'm', 'flow', '[하나면]'], ['a3', 'm'], ['m', 'a4'], ['a4', 'e']]},
    act_f2: {lanes: [{id: 'other', n: '남'}, {id: 'ai', n: 'AI'}],
      nodes: [{id: 's', k: 'start', lane: 'ai'}, {id: 'd', k: 'decision', lane: 'ai'}, {id: 'b1', n: '내 말 받기', lane: 'ai'}, {id: 'b2', n: '공고 · 답장 보냄', lane: 'other'},
        {id: 'm', k: 'merge', lane: 'ai'}, {id: 'a1', n: '그대로 옮김', lane: 'ai'}, {id: 'a2', n: '번호 붙여 적기', lane: 'ai'}, {id: 'e', k: 'end', lane: 'ai'}],
      edges: [['s', 'd'], ['d', 'b1', 'flow', '[내 말]'], ['d', 'b2', 'flow', '[남의 것]'], ['b1', 'm'], ['b2', 'm'], ['m', 'a1'], ['a1', 'a2'], ['a2', 'e']]},
    act_f3: {
      nodes: [{id: 's', k: 'start'}, {id: 'a1', n: '장부 줄 읽기'}, {id: 'a2', n: '맡은이 · 마감'}, {id: 'a3', n: '네 칸 거르기'},
        {id: 'd', k: 'decision'}, {id: 'b1', n: '내 할 일'}, {id: 'b2', n: 'AI 몫'}, {id: 'b3', n: '남 기다림'},
        {id: 'm', k: 'merge'}, {id: 'e', k: 'end'}],
      edges: [['s', 'a1'], ['a1', 'a2'], ['a2', 'a3'], ['a3', 'd'], ['d', 'b1', 'flow', '[나]'], ['d', 'b2', 'flow', '[AI]'], ['d', 'b3', 'flow', '[남]'], ['b1', 'm'], ['b2', 'm'], ['b3', 'm'], ['m', 'e']]},
    act_f4: {
      nodes: [{id: 's', k: 'start'}, {id: 'a1', n: '일꾼 줄에'}, {id: 'm', k: 'merge'}, {id: 'd', k: 'decision'}, {id: 'w', n: '기다림'},
        {id: 'a2', n: '일꾼 띄우기'}, {id: 'a3', n: '코드 · 문서'}, {id: 'a4', n: '결과 냄'}, {id: 'e', k: 'end'}],
      edges: [['s', 'a1'], ['a1', 'm'], ['m', 'd'], ['d', 'w', 'flow', '[토큰 · 자리 없음]'], ['w', 'm'], ['d', 'a2', 'flow', '[있으면]'], ['a2', 'a3'], ['a3', 'a4'], ['a4', 'e']]},
    act_f5: {
      nodes: [{id: 's', k: 'start'}, {id: 'a1', n: '결과 열기'}, {id: 'd1', k: 'decision'}, {id: 'g', n: '관문 검사'}, {id: 'm', k: 'merge'},
        {id: 'a2', n: '끝 기준 보기'}, {id: 'd2', k: 'decision'}, {id: 'ok', n: '보고 한 장'}, {id: 'no', n: '다시 맡김'}, {id: 'e', k: 'end'}, {id: 'x', k: 'flowend'}],
      edges: [['s', 'a1'], ['a1', 'd1'], ['d1', 'g', 'flow', '[바깥 코드]'], ['d1', 'm', 'flow', '[없으면]'], ['g', 'm'], ['m', 'a2'], ['a2', 'd2'],
        ['d2', 'ok', 'flow', '[맞으면]'], ['d2', 'no', 'flow', '[아니면]'], ['ok', 'e'], ['no', 'x']]},
    act_f6: {lanes: [{id: 'ai', n: 'AI'}, {id: 'me', n: '나'}],
      nodes: [{id: 's', k: 'start', lane: 'ai'}, {id: 'a1', n: '버튼 질문', lane: 'ai'}, {id: 'a2', n: '보고 보기', lane: 'me'}, {id: 'd', k: 'decision', lane: 'me'},
        {id: 'y', n: '병합 · 제출 · 발송', lane: 'ai'}, {id: 'h', n: '멈춤', lane: 'ai'}, {id: 'm', k: 'merge', lane: 'ai'}, {id: 'e', k: 'end', lane: 'ai'}],
      edges: [['s', 'a1'], ['a1', 'a2'], ['a2', 'd'], ['d', 'y', 'flow', '["예"]'], ['d', 'h', 'flow', '[보류]'], ['y', 'm'], ['h', 'm'], ['m', 'e']]},
    act_f7: {lanes: [{id: 'ai', n: 'AI'}, {id: 'me', n: '나'}],
      nodes: [{id: 's', k: 'start', lane: 'ai'}, {id: 'a1', n: '카드 초안', lane: 'ai'}, {id: 'a2', n: '내 말로 설명', lane: 'me'}, {id: 'd', k: 'decision', lane: 'me'},
        {id: 'y', n: '지식 올리기', lane: 'me'}, {id: 'l', n: '근거 잇기', lane: 'ai', todo: true}, {id: 'n', n: '정보로 남김', lane: 'ai'}, {id: 'e', k: 'end', lane: 'ai'}, {id: 'x', k: 'flowend', lane: 'ai'}],
      edges: [['s', 'a1'], ['a1', 'a2'], ['a2', 'd'], ['d', 'y', 'flow', '[설명되면]'], ['d', 'n', 'flow', '[아니면]'], ['y', 'l'], ['l', 'e'], ['n', 'x']]}
  };
  Object.keys(act).forEach((k, i) => Object.assign(act[k], {type: 'activity', t: `${N(i + 1)} — 액티비티`}));

  // 클래스 두 장에 같이 나오는 칸 — 한 곳에서 적는다
  const 사람 = (row, col) => ({id: 'person', n: '사람', l: 'bus', attrs: ['갈래: 나 · AI · 남'], ops: [`${이(1)}()`, `${이(6)}()`], row, col}),
    줄 = (row, col) => ({id: 'line', n: '장부 줄', l: 'tec', attrs: ['번호', '원문 그대로'], ops: [`${이(2)}()`], row, col}),
    일 = (row, col) => ({id: 'task', n: '일', l: 'bus', attrs: ['상태: 넷', '맡은이: 하나', '칸: 급함 · 중요함'], ops: [`${이(3)}()`, `${이(4)}()`], row, col}),
    결과 = (row, col) => ({id: 'result', n: '결과', l: 'app', attrs: ['PR · 문서', '보고 한 장'], ops: [`${이(5)}()`], row, col});
  const D = Object.assign({}, act, {
    // 3단계 — 유스케이스: 표의 기능 일곱 = 유스케이스 일곱
    uc_all: {type: 'usecase', t: '유스케이스 — 기능 일곱', system: '나의 시스템',
      nodes: [
        {id: 'me', k: 'actor', n: '나', row: 1, col: 0},
        {id: 'f1', n: N(1), row: 0, col: 1}, {id: 'f6', n: N(6), row: 1, col: 1}, {id: 'f7', n: N(7), row: 2, col: 1},
        {id: 'f2', n: N(2), row: 0, col: 2}, {id: 'f3', n: N(3), row: 1, col: 2}, {id: 'f4', n: N(4), row: 0, col: 3}, {id: 'f5', n: N(5), row: 1, col: 3},
        {id: 'ai', k: 'actor', n: 'AI', row: 0, col: 4},
        {id: 'other', k: 'actor', n: '남', row: 2, col: 4}],
      edges: [['me', 'f1'], ['me', 'f6'], ['me', 'f7'], ['ai', 'f2'], ['ai', 'f3'], ['ai', 'f4'], ['ai', 'f5'], ['ai', 'f7'], ['other', 'f2']]},

    // 4단계 — 일곱을 합친 액티비티
    act_all: {type: 'activity', t: '일곱을 합친 액티비티',
      lanes: [{id: 'me', n: '나'}, {id: 'ai', n: 'AI'}, {id: 'other', n: '남'}],
      nodes: [
        {id: 's', k: 'start', lane: 'me'}, {id: 'f1', n: N(1), lane: 'me'},
        {id: 's2', k: 'start', lane: 'other'}, {id: 'o', n: '공고 · 답장', lane: 'other'},
        {id: 'f2', n: N(2), lane: 'ai'}, {id: 'f3', n: N(3), lane: 'ai'}, {id: 'd', k: 'decision', lane: 'ai'},
        {id: 'f4', n: N(4), lane: 'ai'}, {id: 'f5', n: N(5), lane: 'ai'},
        {id: 'm', k: 'merge', lane: 'me'}, {id: 'f6', n: N(6), lane: 'me'}, {id: 'f7', n: N(7), lane: 'me'}, {id: 'e', k: 'end', lane: 'me'}],
      edges: [['s', 'f1'], ['f1', 'f2'], ['s2', 'o'], ['o', 'f2'], ['f2', 'f3'], ['f3', 'd'],
        ['d', 'f4', 'flow', '[AI가 맡으면]'], ['d', 'm', 'flow', '[내가 맡으면]'], ['f4', 'f5'], ['f5', 'm'], ['m', 'f6'], ['f6', 'f7'], ['f7', 'e']]},

    // 5단계 — 클래스: 오퍼레이션이 곧 기능 일곱. 글자를 키우려고 두 장(받기 · 일하기 / 정하기)으로 나눴다. 사람 · 일 · 결과는 두 장에 다 나온다
    cls_a: {type: 'class', t: '클래스 1 / 2 — 받기 · 일하기',
      nodes: [사람(0, 0), 줄(0, 1), 일(0, 2), {id: 'due', n: '마감', l: 'imp', attrs: ['날짜'], row: 1, col: 2},
        결과(1, 1), {id: 'stem', n: '줄기', l: 'str', attrs: ['프로젝트 · 목표'], row: 1, col: 0}],
      edges: [
        ['person', 'line', 'dir', '말한다', {a: '1', b: '0..*'}],
        ['line', 'task', 'dir', '나뉜다', {a: '1', b: '0..*'}],
        ['task', 'result', 'dir', '낸다', {a: '1', b: '0..*'}],
        ['task', 'stem', 'dir', '속한다', {a: '0..*', b: '0..1'}],
        ['task', 'due', 'dir', '언제까지', {a: '0..*', b: '0..1'}]]},
    cls_b: {type: 'class', t: '클래스 2 / 2 — 정하기',
      nodes: [사람(0, 0), {id: 'dec', n: '결정', l: 'mot', attrs: ['고른 이: 늘 나', '판정: 예 · 보류'], row: 0, col: 1}, 일(0, 2),
        {id: 'src', n: '원천 파일', l: 'tec', attrs: ['파일 · 원천 줄'], row: 1, col: 0},
        {id: 'card', n: '지식 카드', l: 'app', attrs: ['내 말 설명', '근거'], ops: [`${이(7)}()`], row: 1, col: 1}, 결과(1, 2)],
      edges: [
        ['person', 'dec', 'dir', '고른다', {a: '1', b: '0..*'}],
        ['dec', 'task', 'dir', '풀어 준다', {a: '0..*', b: '0..*'}],
        ['task', 'result', 'dir', '낸다', {a: '1', b: '0..*'}],
        ['result', 'card', 'dir', '올린다', {a: '1', b: '0..1'}],
        ['card', 'src', 'dir', '근거', {a: '0..*', b: '1..*'}]]},

    // 6단계 — 시퀀스: 실제로 돈 한 바퀴(아키보드 다음 판 설계, archi-board PR #55). 말 앞의 번호가 기능 번호
    seq_loop: {type: 'sequence', t: '시퀀스 — 실제로 돈 한 바퀴', num: false,
      lifelines: [{id: 'me', n: '나'}, {id: 'hub', n: '비서 AI'}, {id: 'ledger', n: '장부'}, {id: 'worker', n: '일꾼'}, {id: 'gh', n: 'GitHub'}],
      msgs: [
        ['me', 'hub', `${N(1)}: "아키보드 다음 판 설계"`],
        ['hub', 'ledger', `${N(2)}: 257번 줄`],
        ['hub', 'hub', `${N(3)}: AI 몫`],
        ['hub', 'worker', `${N(4)}: 설계 한 장`],
        ['worker', 'gh', 'PR #55 올림'],
        ['worker', 'hub', '다 했음', {r: true}],
        ['hub', 'hub', `${N(5)}: 틀린 말 하나`],
        ['hub', 'worker', '그 말을 고쳐'],
        ['worker', 'hub', '고쳐 올림', {r: true}],
        ['hub', 'me', `${N(6)}: 합칠까?`],
        ['me', 'hub', '"추천대로, 합쳐"'],
        ['hub', 'gh', '병합']]},

    // 6단계 — 상태: 일의 네 상태, 바뀌는 까닭이 기능. 확인하기에서 아니면 하는 중으로 돌아간다(4단계 액티비티 5와 같다)
    st_task: {type: 'state', t: '상태 — 일의 네 상태',
      nodes: [
        {id: 's0', k: 'start', row: 0, col: 0}, {id: 'todo', n: '해야 함', l: 'bus', row: 0, col: 1}, {id: 'doing', n: '하는 중', l: 'app', row: 0, col: 2},
        {id: 'wait', n: '기다림', acts: ['내 고름 · 남의 답'], l: 'mot', row: 1, col: 2}, {id: 'c', k: 'choice', row: 0, col: 3},
        {id: 'done', n: '끝', l: 'tec', row: 1, col: 3}],
      edges: [
        ['s0', 'todo', 'tr', `${N(2)} · ${N(3)}`], ['todo', 'doing', 'tr', N(4)], ['doing', 'wait', 'tr', '막힘'],
        ['wait', 'doing', 'tr', N(6)], ['doing', 'c', 'tr', N(5)], ['c', 'done', 'tr', '[맞으면]'], ['c', 'doing', 'tr', '[아니면] 다시']]},

    // 7단계 — DFD: 처리 일곱 = 기능 일곱. 글자를 키우려고 두 장(받기 / 일하기 · 정하기)으로 나눴다. D2 일 목록이 두 장을 잇는다
    dfd_a: {type: 'dfd', t: 'DFD 1 / 2 — 받기',
      nodes: [
        {id: 'me', k: 'ext', n: '나', row: 0, col: 0}, {id: 'other', k: 'ext', n: '남', row: 1, col: 0},
        {id: 'f1', k: 'process', n: N(1), row: 0, col: 1}, {id: 'f2', k: 'process', n: N(2), row: 1, col: 1},
        {id: 'd1', k: 'store', n: 'D1 장부', row: 1, col: 2}, {id: 'f3', k: 'process', n: N(3), row: 0, col: 2}, {id: 'd2', k: 'store', n: 'D2 일 목록', row: 0, col: 3}],
      edges: [
        ['me', 'f1', 'dflow', '떠오른 것'], ['f1', 'f2', 'dflow', '말 한 줄'], ['other', 'f2', 'dflow', '공고 · 답장'], ['f2', 'd1', 'dflow', '장부 한 줄'],
        ['d1', 'f3', 'dflow', '장부 한 줄'], ['f3', 'd2', 'dflow', '일']]},
    dfd_b: {type: 'dfd', t: 'DFD 2 / 2 — 일하기 · 정하기',
      nodes: [
        {id: 'd2', k: 'store', n: 'D2 일 목록', row: 0, col: 0}, {id: 'f4', k: 'process', n: N(4), row: 0, col: 1}, {id: 'f5', k: 'process', n: N(5), row: 0, col: 2},
        {id: 'me', k: 'ext', n: '나', row: 1, col: 3}, {id: 'f6', k: 'process', n: N(6), row: 1, col: 2}, {id: 'f7', k: 'process', n: N(7), row: 1, col: 1}, {id: 'd3', k: 'store', n: 'D3 지식 카드', row: 1, col: 0}],
      edges: [
        ['d2', 'f4', 'dflow', 'AI 몫 일'], ['f4', 'f5', 'dflow', '결과'], ['f5', 'f6', 'dflow', '보고 한 장'],
        ['f6', 'me', 'dflow', '정할 것'], ['me', 'f6', 'dflow', '결정: 예 · 보류'], ['f6', 'd2', 'dflow', '결정'], ['f6', 'f7', 'dflow', '끝난 일'], ['f7', 'd3', 'dflow', '지식 카드']]},

    // v0.3에 새로 더한 낱말 둘 — 유형 「일정」 · 관계 「맞춘다」. 위 클래스 두 장은 덱과 같게 그대로 두고 여기에만 그린다
    cls_v03: {type: 'class', t: '새로 더한 낱말 (v0.3) — 일정 · 맞춘다',
      nodes: [{id: 'task', n: '일', l: 'bus', attrs: ['상태: 넷'], row: 0, col: 0},
        {id: 'sched', n: '일정', l: 'imp', attrs: ['시작', '끝'], row: 0, col: 1},
        {id: 'due', n: '마감', l: 'imp', attrs: ['날짜'], row: 1, col: 0}],
      edges: [
        ['task', 'sched', 'dir', '맞춘다', {a: '0..*', b: '0..1'}],
        ['due', 'sched', 'dir', '맞춘다', {a: '0..*', b: '0..1'}]]}
  });

  // ── 온톨로지 한 장(첫 화면): 그림은 위의 것을 그대로 쓴다 — 낱말 여섯은 5단계 클래스 1 / 2, 상태 넷은 6단계 상태, 한 바퀴는 6단계 시퀀스
  const 약속 = '온톨로지 = 저와 AI가 같은 낱말을 같은 뜻으로 쓰자는 약속';
  const cards = [
    {f: 'onto', id: 'o1', no: '1', k: '낱말 여섯 · 관계 이름', n: '무엇이 있고 어떻게 잇나', dia: 'cls_a', to: ['o2'],
      lead: '상자 하나가 낱말 하나, 선 위의 말이 관계 이름입니다.',
      sections: [
        {h: '낱말 여섯', list: ['사람 — 나 · AI · 남', '장부 줄 — 말을 고치지 않고 번호를 붙여 적은 한 줄', '일 — 누가 끝낼 수 있는 할 일 하나', '줄기 — 일이 속한 프로젝트 · 목표', '결과 — PR · 문서 · 보고 한 장', '마감 — 언제까지']},
        {h: '관계 이름', list: ['사람이 장부 줄을 말한다', '장부 줄이 일로 나뉜다', '일이 결과를 낸다', '일이 줄기에 속한다', '일은 마감까지(언제까지)']},
        {h: '읽는 법', p: '1 · 0..*는 몇 개씩 이어지나입니다. 사람 하나가 장부 줄을 여럿(0..*) 말합니다. 아래 칸의 이름()은 그 낱말이 하는 기능입니다.'}]},
    {f: 'onto', id: 'o2', no: '2', k: '일의 네 상태', n: '일은 늘 넷 중 하나', dia: 'st_task', to: ['o3'],
      lead: '해야 함 → 하는 중 → 끝. 막히면 기다림, 확인에서 아니면 다시 하는 중으로.',
      sections: [
        {h: '네 상태', list: ['해야 함 — 맡은이가 아직 손 안 댔고 막힌 것이 없다', '하는 중 — 맡은이가 하고 있다', '기다림 — 내 고름이나 남의 답이 있어야 움직인다', '끝 — 했거나 그만두었다']},
        {h: '왜 넷뿐인가', p: '상태 이름이 많으면 저와 AI가 같은 일을 다르게 부릅니다. 넷으로 묶어 두면 AI가 붙인 상태를 제가 바로 읽습니다.'}]},
    {f: 'onto', id: 'o3', no: '3', k: '실제 한 바퀴', n: '말 한 줄이 결과가 되기까지', dia: 'seq_loop',
      lead: '「아키보드 다음 판 설계」 한 줄 → 장부 257번 줄 → 일(맡은이 AI) → 결과 PR #55 → 제가 고름',
      sections: [
        {h: '낱말로 읽으면', list: ['사람(나)이 말한다 — 말 한 줄', '장부 줄 — 257번 줄로 적힌다', '일 — 나뉘어 맡은이 AI가 된다', '결과 — 일꾼이 PR #55를 올린다', '확인에서 틀린 말 하나 → 다시 하는 중 → 고쳐 올림', '사람(나)이 고른다 — "예"가 있어야 병합']},
        {h: '지키는 선', p: '병합 · 제출 · 발송은 제가 고른 뒤에만 합니다. AI는 고를 것을 버튼으로 묻고 멈춥니다.'}]},
    {f: 'onto', id: 'o4', no: '+', k: '새로 더한 낱말 (v0.3)', n: '일정 · 맞춘다', dia: 'cls_v03',
      lead: '일정 = 때가 정해진 것(시작과 끝이 있다). 맞춘다 = 그 날짜에 맞춰 둔 것. 일정이 바뀌면 같이 다시 본다.',
      sections: [
        {h: '쉬운 말로', list: ['일정 — 때가 정해진 것. 시작과 끝이 있다', '맞춘다 — 일 · 마감을 그 일정의 날짜에 맞춰 둔 것. 일정이 바뀌면 같이 다시 본다']},
        {h: '헷갈리기 쉬운 짝', list: ['마감은 끝내야 하는 때, 일정은 그동안 어디서 무엇을 하는지', '풀어 준다는 차례, 맞춘다는 날짜']},
        {h: '예', p: '발표 날이 바뀌면, 그 날짜에 맞춘 연습도 다시 봅니다.'}]}
  ];

  // ── 여덟 단계: 단계마다 칸 하나, 칸을 누르면 그 단계의 그림. 2단계(기능 표) · 8단계(계층)는 기능원천에서 바로 만든 표
  const 칸 = [
    ['e2', 2, '기능 일곱', null], ['e3', 3, '유스케이스', 'uc_all'], ['e4', 4, '액티비티', ['act_all'].concat(F.map(f => 'act_' + f.id))],
    ['e5', 5, '클래스', ['cls_a', 'cls_b']], ['e6', 6, '시퀀스 · 상태', ['seq_loop', 'st_task']], ['e7', 7, 'DFD', ['dfd_a', 'dfd_b']],
    ['e8', 8, '계층', null]];
  const 표 = {
    e2: {p: '나의 시스템이 하는 일을 기능 일곱으로 적고, 받기 · 일하기 · 정하기 셋으로 묶었습니다. 다음 단계의 그림은 모두 이 일곱 이름을 그대로 씁니다.',
      table: 'work', cols: ['기능', '누가', '묶음', '하는 일', '들어옴 → 나감'], rows: F.map(f => [N(f.번호), f.누가, f.묶음, f.하는일, `${f.들어옴} → ${f.나감}`])},
    e8: {p: '상위는 나의 시스템 하나, 중위는 묶음 셋, 하위는 기능 일곱입니다. 2단계의 묶음이 곧 중위입니다.',
      table: 'layer', cols: ['층', '이름', '뜻', '아래'],
      rows: [['상위', '나의 시스템', 'AI와 함께 일하는 나의 시스템', S.묶음.map(m => m.이름).join(' · ')]]
        .concat(S.묶음.map(m => ['중위', m.이름, m.뜻, m.기능.map(N).join(' · ')]))}
  };
  window.BOARD = {
    format: 1, title: '온톨로지 보드', sub: 약속, start: 'onto',
    frames: [
      {id: 'onto', kicker: '온톨로지 한 장', title: 약속, button: '온톨로지', weight: 5, w: 2800, layout: 'cards', aud: 'view', cols: 4, fit: true, ch: 1040, why: '발표에서 맨 먼저 여는 한 장이라 가장 크게 두었습니다.',
        desc: '낱말 여섯 · 관계 이름 · 일의 네 상태 · 실제 한 바퀴. 같은 낱말로 아래 여덟 단계 그림을 모두 그렸습니다.'},
      {id: 'steps', kicker: '여덟 단계', title: '시스템 분석 여덟 단계', button: '여덟 단계', weight: 5, w: 1030, layout: 'view', cols: 3, rows: {1: '2 ~ 4단계', 2: '5 ~ 7단계', 3: '8단계'}, why: '온톨로지 한 장의 낱말로 그린 그림이라 바로 아래에 두었습니다.',
        desc: '기능 일곱에서 모든 그림이 나옵니다. 칸을 누르면 그 단계의 그림이 열립니다.'}],
    elements: 칸.map(([id, n, t, dia], i) => ({f: 'steps', id, t: 'goal', row: 1 + Math.floor(i / 3), col: i % 3, s: 'done', n: `${n}단계 · ${t}`,
      rep: Object.assign({k: `${n}단계 / 8 · ${t}`}, dia ? {dia} : 표[id])})),
    relations: [], flows: [['onto', 'steps', '같은 낱말로 그린 여덟 단계']], cards, diagrams: D
  };
})();
