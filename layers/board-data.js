// 다섯 층 보드 — 첫 화면의 다섯 층(설계 · 서버 · 데이터 · 답하기 · 보여 주기)마다 창 하나.
// 층마다 대표 작품 하나를 의미 → 맡은 일 → 배운 것 → 결과 차례로 펴고, 같은 층의 다른 작품을 아래 띠에 둔다.
// 글은 이 사이트에 이미 공개된 것(작품 쪽 · 쇼케이스 · 수상)만 옮긴다. 「배운 것」은 본인 말이 공개돼 있는 작품에만 두고, 없으면 칸을 만들지 않는다.
// 영어 글은 board-text.en.js. 여기 글귀를 고치면 그 표의 열쇠도 같이 고친다.
(function () {
  const SITE = 'https://gamercross.github.io', GH = 'https://github.com/gamercross/';
  const link = (t, href) => ({t, at: href.replace('https://', ''), href});

  // 층: [id, 이름, 물음, 풀이]
  const LAYERS = [
    ['design', '설계', '무엇을 왜 만드나', '무엇을 왜 만드는지 정하고, 구조를 그림과 문서로 남기는 층입니다.'],
    ['server', '서버', '돌아가게 한다', '정한 것을 실제로 돌아가게 하는 층입니다. 다섯 층 가운데 가장 비어 있고, 지금 준비하고 있습니다.'],
    ['data', '데이터', '모으고 증명한다', '기록을 모으고 숫자와 글로 증명하는 층입니다.'],
    ['answer', '답하기', '근거 붙여 답한다', '모은 기록에서 근거를 붙여 답하는 층입니다.'],
    ['show', '보여 주기', '남에게 설명한다', '만든 것을 처음 보는 사람이 알아보게 설명하는 층입니다.'],
  ];

  // 대표 작품: 층마다 하나. learned는 [글, 어디서 왔나, 주소]. 없으면 null — 칸을 그리지 않는다
  const REP = {
    design: {
      n: 'archi-board', sub: '아키텍처 보드를 그리는 스킬',
      p: ['코드와 문서를 읽어 아키텍처 보드 한 장을 그리는 Claude Code 스킬입니다.', '내 시스템의 기획을 그림 한 장으로 정리할 수 있게 됐습니다. 지금 보시는 이 보드도 이 스킬의 엔진으로 그렸습니다.'],
      rows: [['맡은 일', '혼자. 엔진 · 스킬 · 예시 보드 · Rust 도구'], ['기준', '네 층이 한 장에서 이어진다 · 처음 보는 사람과 만드는 사람 둘 다 읽는다 · 엔진과 데이터를 나눈다'], ['상', '교내상 · 우수상 — 2026학년도 학습법 경진대회'], ['상태', '공개함']],
      role: ['혼자 만듦', '엔진 · 스킬 · 예시 보드 · Rust 도구를 혼자 만들어 공개했습니다.'],
      learned: ['멘토링을 받으며 소프트웨어 공학에 대해서 공부하고 시스템을 기획할려고 할때 어떤 기법으로 공부를 했고 작업을 위해서 시각화된 자료를 만드는 방법을 클로드 스킬로 만들어본 과정이다', '작품 소개 · 본인 말 그대로', SITE + '/work/archi-board/'],
      out: ['공개 스킬 · 예시 보드', '공개 스킬 (MIT) · 예시 보드(한국어 · English) · 엔진 1.8 · ab v0.3.0', [link('작품 소개', SITE + '/work/archi-board/'), link('예시 보드', SITE + '/archi-board/'), link('저장소', GH + 'archi-board')]],
    },
    server: null,
    data: {
      n: '서울 기온 분석', sub: '두 해 날짜별 기온을 분석',
      p: ['서울의 2023 ~ 2024년 날짜별 기온을 모아 정제 · 분석하고 그림과 대시보드로 보여 줍니다.', '코디세이 AI 네이티브 1기에서 혼자 만들어 공개했습니다.'],
      rows: [['맡은 일', '혼자'], ['상태', '공개함']],
      role: ['혼자 만듦', '자료 모으기부터 분석 · 그림 · 대시보드까지 혼자 했습니다.'],
      learned: null,
      out: ['저장소 · 대시보드', '분석 리포트와 대시보드를 저장소에 공개했습니다.', [link('저장소', GH + 'seoul-temperature-analysis')]],
    },
    answer: {
      n: 'knowledge-engine', sub: '기록을 지식으로 올리는 스킬 여덟',
      p: ['기록(생각 · 작업 · 일정)을 정보에서 지식으로 올리는 Claude 스킬 여덟 벌입니다.', "생각 · 작업 · 일정이 한곳에 모이고, 제가 '예'를 한 것만 지식으로 남습니다."],
      rows: [['맡은 일', '혼자. 스킬 · 문서 · 예시 · 시험'], ['기준', '스킬은 제안만 하고 정하는 것은 사람 · 짐작은 적지 않는다 · 점수를 매기지 않는다 · 자료는 저장소 밖에 둔다'], ['상태', '공개함']],
      role: ['혼자 만듦', '스킬 여덟 벌 · 낱말 약속(온톨로지) · 지어낸 예시 · 시험 사례를 혼자 만들어 공개했습니다.'],
      learned: ['일곱 칸을 쌓기만 해서는 목적을 지키지 못했습니다. 지난 답과 견줘 기대와 달랐던 것을 묻는 check-in을 만들었습니다', '작품 소개 · 왜 만들었나 (버전 0.3)', SITE + '/work/knowledge-engine/'],
      out: ['공개 스킬 묶음', '공개 스킬 묶음 (MIT) · 스킬 여덟 · 시험 사례 17 · 버전 0.9.0', [link('작품 소개', SITE + '/work/knowledge-engine/'), link('스킬마다의 기준', SITE + '/how-i-work/skills/'), link('저장소', GH + 'knowledge-engine')]],
    },
    show: {
      n: '포트폴리오 · 로드맵', sub: '만든 것과 진로 계획을 싣는 곳',
      p: ['만든 것 · 디자인 · 일하는 법을 싣는 제 사이트와, 진로 계획을 적은 커리어 로드맵입니다.', '첫 화면은 다섯 층 그림 한 장이고, 긴 글은 이 보드와 작품 쪽 안에 있습니다.'],
      rows: [['맡은 일', '혼자 (짓는 일은 AI와)'], ['상태', '공개함']],
      role: ['혼자 (짓는 일은 AI와)', '무엇을 실을지와 기준은 제가 정하고, 짓는 일은 AI와 했습니다.'],
      learned: null,
      out: ['사이트 둘', '포트폴리오(한국어 · English)와 커리어 로드맵을 공개했습니다.', [link('포트폴리오', SITE + '/'), link('커리어 로드맵', SITE + '/career-roadmap/'), link('이 사이트를 지은 기준', SITE + '/design/#basis'), link('저장소', GH + 'gamercross.github.io')]],
    },
  };

  // 같은 층의 다른 작품: [id, 이름, 한 줄, 글, 표 줄, 원본 링크, 상태]
  const MORE = {
    design: [
      ['floe', 'Floe', '끝까지 만들게 돕는 앱', ['AI에게 코드를 맡기는 사람이 끝까지 만들게 돕는 데스크톱 앱입니다.', 'AI 코딩을 하다 중간에 멈추는 사람이 끝까지 가게 돕습니다.'],
        [['맡은 일', '팀장 · 총괄 · AI 연동 (5인 팀)'], ['상', '대외수상 · 본선 우수상(한남대 HUSS 사업단장상) — 2026 대전 창업 One 클럽 AI 바이브코딩 아이디어 경진대회']],
        [link('작품 소개', SITE + '/work/floe/')]],
      ['flow', '대시보드 · 워크플로', '먼저 해 본 둘', ['먼저 해 본 둘입니다. 개인 대시보드와 7단계 개발 워크플로.', '대시보드는 흩어진 일을 한 화면의 지식으로 모으려고, 워크플로는 새 문제를 그때그때 풀다 보니 배운 것이 다음 프로젝트에 다시 쓰이지 않아서 만들었습니다.'],
        [['맡은 일', '혼자 만듦']],
        [link('대시보드 이야기', GH + 'my-setup-proj-story'), link('개발 워크플로', GH + 'coding-marathon')]],
      ['pelova', 'PELOVA', '팀 프로젝트 · 내 몫 QA', ['바이브코딩 데스크톱 앱 팀 프로젝트입니다.', '공개 주소는 없습니다.'],
        [['맡은 일', 'QA'], ['상', '교내상 · 2위 — 2026년도 제2회 AI·SW 창업아이디어 경진대회']],
        null],
    ],
    server: [
      ['codyssey', '코디세이 미션', '기초 실습 기록', ['코디세이 AI 네이티브와 AI 올인원에서 만든 것을 차례대로 이은 기록입니다.', '기초 실습이라 서버 결과로 내세우지 않습니다.'],
        [['입학연수 미션', '파이썬 퀴즈 게임 · 작은 NPU 시뮬레이터 (혼자)'], ['맡은 일', '혼자 (파이널은 팀)']],
        [link('코디세이 기록', GH + 'codyssey'), link('퀴즈 게임', GH + 'codyssey-1-2'), link('NPU 시뮬레이터', GH + 'codyssey-1-3')]],
      ['backend', '백엔드 네 단계', '스스로 짠 공부 길', ['백엔드 네 단계를 스스로 짜서 수업과 제 작업으로 채워 갑니다.', '데이터베이스 단계는 수업의 팀 과제로 마쳤습니다.'],
        [['데이터베이스', '끝'], ['클라우드', '수업에서'], ['원리 이론', '다음'], ['Java', '2027']],
        [link('GitHub 프로필', 'https://github.com/gamercross')], 'part'],
    ],
    data: [
      ['notes', '공부 기록 · 원리 책', '내 말로 줄이고 원리를 판다', ['전공 과목을 내 말로 줄인 요약과, 내가 만든 것의 밑에서 일어난 일을 파는 원리 책입니다.', '원리 책은 18장 가운데 2장을 썼습니다.'],
        [['맡은 일', '혼자 씀 (초안은 AI와)']],
        [link('전공 노트', GH + 'major-notes'), link('스터디 기록', GH + 'study')], 'part'],
    ],
    answer: [
      ['onto', '온톨로지 보드', '같은 낱말을 같은 뜻으로', ['온톨로지는 저와 AI가 같은 낱말을 같은 뜻으로 쓰자는 약속입니다.', '낱말 여섯과 관계 이름, 일의 네 상태, 실제 한 바퀴를 보드 한 장으로 봅니다.'],
        [['맡은 일', '혼자 만듦']],
        [link('보드 열기', SITE + '/how-i-work/ontology-board/'), link('온톨로지와 KMS', SITE + '/how-i-work/ontology-kms/')]],
      ['aidata', '데이터 AI 비서', '내 데이터를 아는 AI 비서', ['내 데이터를 아는 AI 비서입니다.', '코디세이 AI 네이티브 1기에서 혼자 만들어 공개했습니다.'],
        [['맡은 일', '혼자']],
        [link('열어 보기', 'https://data-ai-assistant-flame.vercel.app'), link('저장소', GH + 'data-ai-assistant')]],
    ],
    show: [
      ['dotci', 'DOTCI', '도착하면 선배의 쪽지가 열린다', ['캠퍼스 장소에 도착하면 선배의 쪽지가 열리는 신입생용 웹입니다.', '신입생이 낯선 캠퍼스를 장소마다 선배의 쪽지로 알게 됩니다.'],
        [['맡은 일', '시스템 QA · 시각 디자인 · 발표 (3인 팀)'], ['상', '교내상 · 1위 — 2026 비교과 연계 창의융합 협력학습 경진대회'], ['상 둘째', '교내상 · 2위 — 2026년도 하반기 SW중심대학 오픈소스 AI·SW활용 경진대회']],
        [link('작품 소개', SITE + '/work/dotci/')]],
      ['mini', 'MiniMall', '수업용 쇼핑몰 실습', ['바이브코딩으로 만들면 어떤 문제가 생기는지 실습하는 수업용 쇼핑몰입니다.'],
        [['맡은 일', '발표 덱 · 대본, 사용자 쪽 점검'], ['결과', '팀 시험 110개 통과']],
        [link('작품 소개', SITE + '/work/minimall/')]],
      ['koreaming', '코리밍 편집', '게임 채널 편집 6개월', ['친구의 게임 영상을 받아 편집하고 유튜브 · 인스타그램 두 채널을 운영했습니다.', '내 편집과 기획이 실제 시청자에게 통하는지 6개월 동안 재 봤습니다.'],
        [['맡은 일', '편집 · 채널 운영'], ['기준', '숏츠 전략을 세우고 조회수로 결과를 잰다 · 업로드 요일과 시간을 정해 지킨다']],
        [link('작품 소개', SITE + '/work/koreaming/')]],
      ['dv', '디자인 · 영상', '경상롤드컵 제1회의 화면과 영상', ['경상롤드컵 제1회(2022)의 포스터와 방송 화면, 2020 ~ 2022년의 편집 영상입니다.', '대회 규칙과 진행 방식을 짜고, 사람들이 실제로 그대로 움직이게 만들었습니다.'],
        [['맡은 일', '제1회 대회 총괄 PD · 진행 · 디자인 · 방송']],
        [link('디자인 쪽', SITE + '/design/')]],
      ['ad', 'AI 브랜드 광고', '생성형 AI로 만든 광고', ['기획에서 프롬프트 · 이미지 · 영상 · 소리 · 편집까지 생성형 AI로 만든 브랜드 광고입니다.', '좋은 결과물보다, 기획 의도를 AI가 알아듣는 프롬프트로 바꾸고 원하는 결과가 나올 때까지 고쳐 가는 과정에 무게를 두었습니다.'],
        [['맡은 일', '혼자 만듦']],
        [link('저장소', GH + 'AI-Brand-Advertisement-Project')]],
      ['ces', 'CES 2027 준비 지도', '만드는 중 · 주소는 아직', ['CES 2027 연수 참가자가 폰에서 오프라인으로 쓰는 준비 지도입니다(비공식 안내).', '만드는 중이라 주소는 아직 싣지 않았습니다.'],
        [['맡은 일', '혼자 만듦']],
        null, 'part'],
    ],
  };

  const frames = [{id: 'sys', kicker: '한 장', title: '내 기록에 답하는 서비스 — 다섯 층', button: '다섯 층 한 장', layout: 'view', w: 1700, cols: 5, main: true,
    rows: {0: '향하는 곳', 1: '다섯 층', 2: '대표 작품'},
    sub: '만든 것은 어느 층에 놓이고, 어디로 이어지나', desc: '열 하나가 층 하나입니다. 층을 누르면 풀이가, 대표 작품을 누르면 그 층의 창으로 가는 길이 나옵니다.'}];
  const elements = [{f: 'sys', id: 'goal', t: 'goal', n: '내 기록에 답하는 서비스', sub: '아직 만드는 중', row: 0, col: 0, span: 5,
    d: '지금 향하는 곳입니다. 서비스는 아직 없습니다.',
    rep: {k: '향하는 곳', p: ['지금 향하는 곳입니다. 만든 것을 다섯 층에 놓고 하나씩 채워 가고 있습니다. 서비스는 아직 없습니다.', 'AI 시대에 설계 · 문서 · 지식을 잇는 사람이 된다. 지식 증강을 공부하고 준비하고 있습니다.'],
      table: 'why', rows: LAYERS.map(l => [l[1], l[2]]), src: link('소개', SITE + '/about/')}}];
  const relations = [];

  LAYERS.forEach(([id, n, q, long], i) => {
    const rep = REP[id], more = MORE[id];
    // 한 장: 층 칸과 대표 작품
    elements.push({f: 'sys', id: 'sys_' + id, t: 'capability', n, sub: q, row: 1, col: i, see: id, d: long, rep: {k: '다섯 층', p: long, table: 'why', rows: [['이 층의 물음', q]]}});
    if (i) relations.push(['sys_' + LAYERS[i - 1][0], 'sys_' + id, 'flow']);
    if (rep) elements.push({f: 'sys', id: 'sys_w_' + id, t: 'product', n: rep.n, sub: rep.sub, row: 2, col: i, see: id, d: rep.p[0]});
    else elements.push({f: 'sys', id: 'sys_w_' + id, t: 'product', n: 'Java · Spring 서버', sub: '2027 1학기 · 준비 중', s: 'todo', row: 2, col: i, see: id, d: '2027년 1학기에 Java · Spring으로 옮기려고 준비하고 있습니다.'});

    // 층 창
    const chain = [];
    frames.push({id, kicker: '다섯 층 · ' + n, title: n + ' — ' + q, button: n, layout: 'view', w: 1400, cols: 4,
      rows: Object.assign({0: '이 층이 하는 일', 1: rep ? '대표 작품' : '준비 중', 2: '같은 층의 작품'}, more.length > 4 ? {3: '같은 층의 작품 · 이어서'} : {}), sub: long,
      desc: rep ? '가운데 띠가 대표 작품입니다. 왼쪽부터 의미 → 맡은 일 → 배운 것 → 결과. 칸을 누르면 글과 링크가 나옵니다.' : '이 층은 아직 준비 중입니다. 점선 칸이 앞으로 만들 것이고, 아래 띠가 지금까지 한 것입니다.'});
    elements.push({f: id, id: id + '_layer', t: 'capability', n, sub: q, row: 0, col: 0, span: 4, d: long, rep: {k: '다섯 층', p: long, table: 'why', rows: [['이 층의 물음', q]]}});
    if (rep) {
      chain.push({f: id, id: id + '_mean', t: 'product', n: rep.n, sub: rep.sub, d: rep.p[0], rep: {k: '대표 작품 · 의미', p: rep.p, table: 'why', rows: rep.rows, src: rep.out[2][0]}});
      chain.push({f: id, id: id + '_role', t: 'brole', n: '맡은 일', sub: rep.role[0], d: rep.role[1], rep: {k: '맡은 일', p: rep.role[1]}});
      if (rep.learned) chain.push({f: id, id: id + '_learn', t: 'bobject', n: '배운 것', sub: '본인 말 그대로', d: '본인이 한 말을 그대로 옮겼습니다.', rep: {k: '배운 것', p: rep.learned[0], src: link(rep.learned[1], rep.learned[2])}});
      chain.push({f: id, id: id + '_out', t: 'artifact', n: '결과', sub: rep.out[0], d: rep.out[1], rep: {k: '결과', p: rep.out[1], src: rep.out[2]}});
    } else {
      chain.push({f: id, id: id + '_next', t: 'product', n: 'Java · Spring 서버', sub: '2027 1학기 · 준비 중', s: 'todo', d: '2027년 1학기에 Java · Spring으로 옮기려고 준비하고 있습니다.',
        rep: {k: '준비 중', p: ['2027년 1학기에 Java · Spring으로 옮기려고 준비하고 있습니다.', '아직 시작 전이라 보여 드릴 서버는 없습니다.'], table: 'why', rows: [['지금', '준비 중'], ['보여 드릴 결과', '아직 없음']]}});
    }
    chain.forEach((x, k) => { x.row = 1; x.col = k; elements.push(x); if (k) relations.push([chain[k - 1].id, x.id, 'flow']); });
    relations.push([id + '_layer', chain[0].id, 'realization']);
    more.forEach(([wid, wn, wsub, p, rows, src, s], k) => {
      elements.push(Object.assign({f: id, id: id + '_' + wid, t: 'product', n: wn, sub: wsub, row: 2 + Math.floor(k / 4), col: k % 4, d: p[0],
        rep: Object.assign({k: n + ' 층의 작품', p, table: 'why', rows}, src ? {src} : {})}, s ? {s} : {}));
    });
  });

  window.BOARD = {format: 1, title: '다섯 층 보드', sub: '내 기록에 답하는 서비스 — 설계 · 서버 · 데이터 · 답하기 · 보여 주기',
    start: (typeof document !== 'undefined' && document.documentElement.dataset.start) || 'sys',
    texts: {en: '/layers/board-text.en.js'},
    legend: ['**점선 칸**은 아직 만들지 않은 것, **일부** 표시는 만드는 중인 것입니다.', '글은 이 사이트에 공개된 것만 옮겼습니다. 「배운 것」은 본인 말이 공개돼 있는 작품에만 있습니다.'],
    arrange: [[['sys'], ['design', 'server'], ['data', 'answer'], ['show']]],
    frames, elements, relations};
})();
