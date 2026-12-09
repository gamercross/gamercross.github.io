// 15분 발표 「AI와 함께 일하는 나의 시스템」 — 지식 증강을 공부하고 준비하고 있습니다
// 포트폴리오에 싣는 공개 사본.
// 공개 규칙으로 뺀 것: 장부에서 옮긴 제 말 인용(근거 칸) · 센 날짜 · 개인 계획(학년 · 학술제) · 수업 과제 이야기.
// 그림 · 걸음 · 공개 링크 · 논문 인용은 그대로 두었다.
window.BOARD = {
  format: 1,
  title: 'AI와 함께 일하는 나의 시스템',
  sub: '지식 증강을 공부하고 준비하고 있습니다',
  start: 'story',

  images: {
    'archi-map': {
      light: 'shots/archi-map.webp',
      dark: 'shots/archi-map.dark.webp'
    }
  },

  frames: [
    {
      id: 'story',
      kicker: '15분 이야기 지도 · 열두 걸음',
      title: 'AI와 함께 일하는 나의 시스템',
      button: '이야기 지도',
      weight: 5,
      w: 1030,
      layout: 'view',
      cols: 3,
      rows: {
        1: '왜',
        2: '어떻게',
        3: '무엇으로',
        4: '그래서'
      },
      sub: '지식 증강을 공부하고 준비하고 있습니다',
      desc: '왼쪽 위 1번부터 오른쪽으로, 위에서 아래로 열두 걸음을 차례대로 읽습니다. 칸을 누르면 오른쪽에 다이어그램 하나와 설명이 크게 열립니다.',
      why: '왜 시작했는지부터 어떻게 돌고 무엇으로 만들었는지, 그래서 무엇을 지키는지를 한 장 위에서 길을 잃지 않고 따라가게 하려고 열두 칸으로 묶었습니다.'
    }
  ],

  elements: [
    // ── 왜 ──
    {
      f: 'story', id: 's1', t: 'goal', row: 1, col: 0, s: 'done', n: '1. 왜 시작했나', sub: '나 · AI · 남 나누기',
      rep: {
        k: '왜 · 유스케이스 다이어그램', dia: 'd1_why',
        p: ['저는 제가 할 일, AI가 할 일, 남을 기다리는 일을 나누려고 시작했습니다. 말하고 고르고 설명하는 것은 저이고, AI는 적고 나누고 초안을 냅니다.',
          '지식 증강은 제 기록을 AI에게 근거로 주고, 저도 그 기록으로 더 잘 생각하는 것입니다. 저는 이것을 공부하고 준비하고 있습니다.'],
        src: {t: '온톨로지와 KMS', at: '공개 글 · ontology-kms', href: 'https://gamercross.github.io/how-i-work/ontology-kms/'}
      }
    },
    {
      f: 'story', id: 's2', t: 'goal', row: 1, col: 1, s: 'done', n: '2. AI를 써 온 길', sub: '2026년 7월 ~ 12월',
      rep: {
        k: '왜 · 2026년 시간 차례', dia: 'd2_road',
        p: ['2026년 7월 전에는 OpenAI의 AI만 써 봤습니다. 7월 과제부터 12월 스킬 공개까지, 하나를 만들면서 다음 것이 필요해졌습니다.'],
        std: '발표를 준비하며 센 값입니다. 팀 프로젝트는 제 것만 셌습니다.',
        rows: [['병합한 PR', '9월부터 500개 넘게'], ['AI에게 맡긴 일', '120개 넘게'], ['장부에 적은 말', '160줄 넘게']]
      }
    },
    {
      f: 'story', id: 's3', t: 'goal', row: 1, col: 2, s: 'done', n: '3. 내 시스템 한눈에', sub: '말하는 곳 하나, 기록도 한곳',
      rep: {
        k: '왜 · 컴포넌트 다이어그램', dia: 'd3_sys',
        p: ['저는 비서 AI 한 곳에만 말합니다. 비서가 일을 나눠 맡기고, 결과는 제 기록이 모이는 곳 하나에 적힙니다. 제 앱은 그 기록을 읽기만 합니다.'],
        src: {t: '어느 도구에 무엇을 맡기나', at: '공개 글 · how-i-work', href: 'https://gamercross.github.io/how-i-work/#tools'}
      }
    },

    // ── 어떻게 ──
    {
      f: 'story', id: 's4', t: 'bprocess', row: 2, col: 0, s: 'done', n: '4. 말 한 줄이 일이 되는 길', sub: '받기 · 적기 · 나누기 · 보내기 · 정리',
      rep: {
        k: '어떻게 · 액티비티 다이어그램', dia: 'd4_flow',
        p: ['떠오른 말 한 줄이 다섯 단계를 거칩니다. 넷째 단계에서 길이 셋으로 갈리고, 결정하는 일과 배우는 일은 저에게 옵니다.'],
        src: [{t: '일이 오는 길', at: '공개 글 · ontology-kms', href: 'https://gamercross.github.io/how-i-work/ontology-kms/'},
          {t: '내가 쓰는 차례 — 일이 오는 길', at: 'knowledge-engine · README', href: 'https://github.com/gamercross/knowledge-engine'}]
      }
    },
    {
      f: 'story', id: 's5', t: 'bprocess', row: 2, col: 1, s: 'part', n: '5. 온톨로지', sub: '일을 부르는 낱말 약속',
      rep: {
        k: '어떻게 · 클래스 다이어그램', dia: 'd5_onto',
        p: ['온톨로지는 저와 AI가 같은 낱말로 일을 적자는 약속입니다. 일을 가운데에 두었습니다. 지금은 낱말 약속과, 앱에서 일을 나눠 보는 데까지입니다.',
          '엥겔바트가 1962년에 든 네 가지 가운데 "말"에 해당합니다. 세상을 개념으로 나누고 이름을 붙이는 방식입니다.'],
        src: [{t: 'Artifacts · Language · Methodology · Training', at: 'Engelbart, Augmenting Human Intellect, 1962', href: 'https://web.stanford.edu/class/history34q/readings/Engelbart/Engelbart_AugmentIntellect.html'}]
      }
    },
    {
      f: 'story', id: 's6', t: 'bprocess', row: 2, col: 2, s: 'done', n: '6. 실제로 돈 한 바퀴', sub: '말 한 줄에서 공개 보드까지',
      rep: {
        k: '어떻게 · 시퀀스 다이어그램', dia: 'd6_loop',
        p: ['"아키보드 정리해 줘"라는 말 한 줄이 공개 보드가 되기까지입니다. 이 한 바퀴에서 제가 한 일은 말하기, 고르기, 되묻기 셋입니다.'],
        src: [{t: '실제 한 바퀴', at: '공개 글 · ontology-kms', href: 'https://gamercross.github.io/how-i-work/ontology-kms/'},
          {t: 'PR #26 · PR #27', at: 'archi-board · 병합한 PR', href: 'https://github.com/gamercross/archi-board/pull/26'}]
      }
    },

    // ── 무엇으로 ──
    {
      f: 'story', id: 's7', t: 'acomp', row: 3, col: 0, s: 'todo', n: '7. KMS', sub: '문서에서 지식까지, 설계만',
      rep: {
        k: '무엇으로 · 자료 흐름도', dia: 'd7_kms',
        p: ['KMS는 지식 관리 시스템이고, 무엇을 알고 근거가 어디 있는지 답합니다. 설계 문서까지 썼고 코드는 아직입니다.',
          '기록은 쌓는다고 지식이 되지 않습니다. 그것만 보고 할 수 있고, 제가 맞다고 확인해야 지식입니다.',
          'AI가 답하기 전에 제 문서에서 근거를 먼저 찾아 읽게 하는 것을 RAG라고 합니다. KAG는 지식 그래프까지 쓰는 방법입니다.'],
        src: [{t: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks', at: 'RAG 논문, 2020', href: 'https://arxiv.org/abs/2005.11401'},
          {t: 'KAG: Boosting LLMs in Professional Domains via Knowledge Augmented Generation', at: 'KAG 논문, 2024', href: 'https://arxiv.org/abs/2409.13731'},
          {t: 'KMS 설계 문서 일곱', at: '내 기록 · KMS 설계'}]
      }
    },
    {
      f: 'story', id: 's8', t: 'acomp', row: 3, col: 1, s: 'part', n: '8. 둘의 차이', sub: '할 일과 아는 것',
      rep: {
        k: '무엇으로 · 컴포넌트 다이어그램', dia: 'd8_diff',
        p: ['온톨로지는 무엇을 할지, KMS는 무엇을 알고 근거가 어디 있는지 답합니다. 그래서 따로 만들고 줄로 잇습니다. 잇는 줄은 아직 예정입니다.'],
        cols: ['', '온톨로지', 'KMS'], std: '묻는 것이 다릅니다.',
        rows: [['단위', '일 · 사람 · 마감 · 결정 · 줄기', '문서'], ['묻는 것', '무엇을 하나 · 누가 · 왜', '무엇을 아나 · 근거는 어디'], ['방향', '목표 → 일', '원문 → 지식']],
        src: {t: '둘의 경계와 잇는 줄', at: '공개 글 · ontology-kms', href: 'https://gamercross.github.io/how-i-work/ontology-kms/#edge'}
      }
    },
    {
      f: 'story', id: 's9', t: 'acomp', row: 3, col: 2, s: 'done', n: '9. 직접 만든 스킬 여덟', sub: 'knowledge-engine · 공개',
      rep: {
        k: '무엇으로 · 복합 구조 다이어그램', dia: 'd9_skills',
        p: ['스킬은 AI에게 일하는 방법을 적어 준 설명서입니다. 스킬 여덟은 빈칸과 안만 내고, 정하는 것은 제가 확정 장 한 곳에서 합니다. 제 자료는 저장소에 없습니다.'],
        src: {t: 'gamercross/knowledge-engine', at: '공개 저장소 · README "스킬 여덟"', href: 'https://github.com/gamercross/knowledge-engine'}
      }
    },

    // ── 그래서 ──
    {
      f: 'story', id: 's10', t: 'plateau', row: 4, col: 0, s: 'done', n: '10. 아키보드', sub: '시스템을 한 장으로 설계하기',
      rep: {
        k: '그래서 · 공개 보드의 설계 지도', img: 'archi-map', cap: '아키보드로 아키보드 자신을 설계한 지도 (공개 보드 화면)',
        p: ['아키보드는 코드와 문서를 읽어 시스템을 한 장으로 그려 주는 공개 스킬입니다. 무엇을 그릴지는 제가 정했고, 그림은 아키보드가 그렸고, 코드는 Claude Code와 함께 만들었습니다.'],
        src: [{t: 'gamercross.github.io/archi-board', at: '공개 보드', href: 'https://gamercross.github.io/archi-board/'}]
      }
    },
    {
      f: 'story', id: 's11', t: 'plateau', row: 4, col: 1, s: 'done', n: '11. 내가 꼭 쥐고 있는 것', sub: '고르기 · 병합 · 제출은 내가 한다',
      rep: {
        k: '그래서 · 상태 다이어그램', dia: 'd11_state',
        p: ['초안은 AI가 쓰고, 맞는지는 제가 정합니다. 제가 설명할 수 없으면 아직 제 지식이 아닙니다. 병합과 제출도 제가 "예"라고 해야 움직입니다.'],
        src: [{t: 'men will set the goals, formulate the hypotheses, determine the criteria, and perform the evaluations', at: 'Licklider, Man-Computer Symbiosis, 1960', href: 'https://groups.csail.mit.edu/medg/people/psz/Licklider.html'}]
      }
    },
    {
      f: 'story', id: 's12', t: 'plateau', row: 4, col: 2, s: 'part', n: '12. 하고 싶은 이유와 다음', sub: '설계 · 문서 · 지식을 잇는 사람',
      rep: {
        k: '그래서 · 요구 다이어그램', dia: 'd12_req',
        p: ['저는 AI 시대에 설계와 문서와 지식을 잇는 사람이 되려고 합니다. 설계는 아키보드, 문서는 설계까지 한 KMS, 지식은 온톨로지와 스킬로 이어 갑니다.',
          '지식 증강은 제 기록을 AI에게 근거로 주고, 저도 그 기록으로 더 잘 생각하는 것입니다. 두 갈래가 있습니다. AI에게 믿을 수 있는 지식을 찾아 주는 쪽과, 기술로 사람의 생각을 돕는 쪽입니다. 저는 둘 다 공부하고 준비하고 있습니다.'],
        src: [{t: 'increasing the capability of a man to approach a complex problem situation, to gain comprehension to suit his particular needs, and to derive solutions to problems', at: 'Engelbart, Augmenting Human Intellect, 1962', href: 'https://www.dougengelbart.org/content/view/138/'}]
      }
    }
  ],

  relations: [
    ['s1', 's2', 'triggering'],
    ['s2', 's3', 'triggering'],
    ['s4', 's5', 'triggering'],
    ['s5', 's6', 'triggering'],
    ['s7', 's8', 'triggering'],
    ['s8', 's9', 'triggering'],
    ['s10', 's11', 'triggering'],
    ['s11', 's12', 'triggering']
  ],

  // 발표 차례: 빈 지도 → 열두 걸음 → 다 채워진 지도. 한 걸음에 칸 하나, 그림 하나
  pres: [
    { f: 'story', t: 'AI와 함께 일하는 나의 시스템', line: '지식 증강을 공부하고 준비하고 있습니다',
      say: '안녕하세요. 오늘은 제가 AI와 함께 일하는 시스템을 보여 드리겠습니다. 저는 지식 증강을 공부하고 준비하고 있습니다. 빈 칸 열두 개를 하나씩 채우면서, 칸마다 그림 하나로 말씀드리겠습니다.' },
    { show: 's1', open: 's1',
      say: '저는 생각을 대신해 주는 AI가 아니라, 제 생각을 설명할 수 있게 해 주는 시스템을 만들고 있습니다. 이것을 지식 증강이라고 부르고, 저는 이걸 공부하고 준비하고 있습니다. 지식 증강은 제 기록을 AI에게 근거로 주고, 저도 그 기록으로 더 잘 생각하는 것입니다. 시작은 제 문제였습니다. 기록은 많이 쌓였는데, 제가 지식으로 확인한 것은 거의 없었습니다. 그래서 제가 할 일, AI가 할 일, 남을 기다리는 일을 나눴습니다. 말하고 고르고 설명하는 것은 저입니다. AI는 적고 나누고 초안을 냅니다.' },
    { show: 's2', open: 's2',
      say: '제가 AI를 써 온 길입니다. 올해 7월 전에는 OpenAI의 AI만 써 봤습니다. 7월에 코디세이 첫 과제를 했고, 9월에는 팀 프로젝트를 시작했습니다. 10월에는 시스템을 한 장으로 그려 주는 아키보드를 만들기 시작했습니다. 11월에는 제 기록을 한곳에 모으고, AI에게 일을 맡기기 시작했습니다. 12월에는 제가 만든 스킬 여덟 개를 공개했습니다. 숫자로 보면 9월부터 병합한 PR이 500개가 넘습니다. PR은 고친 것을 합쳐 달라고 올리는 요청이고, 병합은 그것을 실제로 합치는 일입니다. 팀 프로젝트는 제 것만 셌습니다. AI에게 맡긴 일은 120개가 넘고, 장부에 적은 말은 160줄이 넘습니다.' },
    { show: 's3', open: 's3',
      say: '지금 제 시스템을 한눈에 보면 이렇습니다. 저는 비서 AI 한 곳에만 말합니다. 비서는 코드와 문서 일을 Claude Code 일꾼에게 맡기고, 로그인이 필요한 웹은 Aside라는 브라우저에 읽어 달라고 넘깁니다. 일꾼이 한 일은 제 기록이 모이는 곳에 적힙니다. 제가 만든 앱은 그 기록을 읽어서 오늘 할 일과 보고를 보여 줍니다. 앱은 읽기만 하고 자료를 따로 쌓지 않습니다. 도구를 여러 개 쓰다 보니 같은 게 너무 많아져서 정리가 필요했습니다. 그래서 말하는 곳도 하나, 기록이 모이는 곳도 하나로 정했습니다.' },
    { show: 's4', open: 's4',
      say: '말 한 줄이 일이 되는 길입니다. 다섯 단계를 거칩니다. 첫째는 받기입니다. 제가 떠오른 말을 합니다. 둘째는 적기입니다. AI가 들은 그대로 장부에 한 줄 적습니다. 셋째는 나누기입니다. 누가 맡는지, 언제까지인지, 어느 프로젝트인지 붙이고, 급한 일인지 중요한 일인지 네 칸으로 거릅니다. 넷째는 보내기입니다. 여기서 길이 셋으로 갈립니다. 코드와 문서는 일꾼에게, 로그인한 웹을 읽는 일은 Aside에, 결정하고 배우는 일은 저에게 옵니다. 다섯째는 정리입니다. 끝난 일과 배운 것을 남깁니다. 배우는 일은 AI에게 맡기지 않습니다. AI가 만든 것을 설명하지 못하면 아직 이해하지 못한 상태라고, 멘토링에서 배웠습니다.' },
    { show: 's5', open: 's5',
      say: '이렇게 나누려면 같은 낱말이 필요합니다. 그래서 온톨로지를 정했습니다. 온톨로지는 저와 AI가 같은 낱말로 일을 적자는 약속입니다. 제 온톨로지의 가운데에는 일이 있습니다. 사람이 일을 맡고, 일에는 마감이 있고, 일은 줄기에 속합니다. 줄기는 프로젝트입니다. 결정은 막힌 일을 풀어 주고, 일마다 어디서 나왔는지 출처를 적습니다. 규칙도 있습니다. 일 하나에 맡은이는 하나이고, 결정을 고르는 사람은 늘 저입니다. 1962년에 엥겔바트는 사람의 생각을 돕는 것으로 도구, 말, 방법, 훈련을 들었습니다. 온톨로지는 그중에서 말입니다. 세상을 개념으로 나누고 이름을 붙이는 일입니다. 지금은 낱말을 약속하고, 앱에서 일을 나눠 보는 데까지 했습니다. 저절로 일을 시키는 엔진은 아닙니다.' },
    { show: 's6', open: 's6',
      say: '실제로 돈 한 바퀴입니다. 저는 아키보드를 정리해 달라고 한마디 했습니다. 비서가 그 말을 장부에 그대로 적고, 네 칸으로 나눈 뒤 일꾼에게 맡겼습니다. 일꾼은 GitHub에 PR을 올렸습니다. 비서가 저에게 버튼으로 물었고, 저는 병합을 골랐습니다. 그러자 공개 보드가 다시 지어졌습니다. 잘못된 짐작도 있었습니다. 비서의 짐작이 틀린 곳을 제가 되묻고 바로잡았습니다. 일꾼이 쓰는 한도에 걸려 멈춘 적도 있습니다. 그 뒤에 저절로 이어서 돌았습니다. 이 한 바퀴에서 제가 한 일은 셋입니다. 말하기, 고르기, 되묻기입니다.' },
    { show: 's7', open: 's7',
      say: '여기까지가 할 일이고, 이번에는 아는 것입니다. KMS는 지식 관리 시스템이고, 무엇을 알고 근거가 어디 있는지 답합니다. 기록은 쌓는다고 지식이 되지 않습니다. 그것만 보고 할 수 있고, 제가 맞다고 확인해야 지식입니다. 먼저 문서를 받고, 무슨 문서인지 알려 주는 머리 글을 붙입니다. 여러 문서를 모아 정보 한 장을 만듭니다. 거기서 지식 후보를 올립니다. AI는 후보까지만 만들고, 제가 승인해야 지식이 됩니다. 걸음마다 기록이 한 줄씩 남아서, 지식에서 원래 문서까지 거슬러 갈 수 있습니다. AI가 답하기 전에 제 문서에서 근거를 먼저 찾아 읽게 하는 것, 이것을 RAG라고 합니다. 저는 여기까지 설계했고 코드는 아직입니다. 그래서 그림도 점선으로 그렸습니다.' },
    { show: 's8', open: 's8',
      say: '온톨로지와 KMS를 나란히 놓았습니다. 온톨로지는 무엇을 할지 답합니다. 목표에서 시작해 일로 내려옵니다. KMS는 무엇을 알고 근거가 어디 있는지 답합니다. 원문에서 시작해 지식으로 올라갑니다. 그래서 따로 만들고 줄로 잇습니다. 잇는 줄은 하나입니다. 일에 근거 문서를 적는 것입니다. 이 줄은 아직 쓰지 않아서 예정이라고 적었습니다. 지식 증강에도 두 갈래가 있습니다. 하나는 AI에게 믿을 수 있는 지식을 찾아 주는 쪽이고, 하나는 기술로 사람의 생각을 돕는 쪽입니다. 저는 둘 다 하려고 합니다.' },
    { show: 's9', open: 's9',
      say: '직접 만든 스킬 여덟 개입니다. 스킬은 AI에게 일하는 방법을 적어 준 설명서입니다. 세 묶음으로 나눴습니다. 첫째 묶음은 받아서 가릅니다. 섞인 말을 나누고 순서를 매깁니다. 둘째 묶음은 모아서 정리합니다. 문서를 모으고, 배운 것을 카드로 남깁니다. 셋째 묶음은 정합니다. 하루와 한 주의 박자로 다른 스킬을 부르고, 나온 안을 확정 장 한 장에 모읍니다. 스킬은 빈칸과 안만 냅니다. 정하는 것은 제가 그 한 장에서 합니다. 저장소 이름은 knowledge-engine이고 공개되어 있습니다. 제 자료는 저장소에 없고, 설정 파일 하나로 자기 폴더를 읽게 했습니다.' },
    { show: 's10', open: 's10',
      say: '아키보드는 시스템을 한 장으로 설계하는 도구입니다. 지금 보고 계신 이 화면도 아키보드입니다. 오른쪽은 아키보드로 아키보드 자신을 설계한 지도입니다. 맨 위가 요구이고, 아래로 기능, 다이어그램, 데이터, 화면, 확인까지 이어집니다. 무엇을 그릴지는 제가 정했고, 그림은 아키보드가 그렸고, 코드는 Claude Code와 함께 만들었습니다. 이것도 공개되어 있어서 주소를 열면 바로 볼 수 있습니다.' },
    { show: 's11', open: 's11',
      say: '이렇게 맡기면서도 제가 꼭 쥐고 있는 것이 있습니다. 일의 상태는 넷입니다. 해야 함, 하는 중, 기다림, 끝입니다. 막히면 기다림으로 가고, 무엇을 기다리는지 적습니다. 남의 답을 기다릴 때도 있고, 제가 고르기를 기다릴 때도 있습니다. 제가 고르기를 기다리는 일은, 제가 예라고 해야 다시 움직입니다. 병합도 제출도 그렇습니다. 목표를 세우고, 기준을 정하고, 평가하는 것은 사람의 몫입니다. 초안은 AI가 쓰고, 맞는지는 제가 정합니다. 제가 설명할 수 없으면 아직 제 지식이 아닙니다.' },
    { show: 's12', open: 's12',
      say: '마지막은 하고 싶은 이유입니다. 제 기록을 AI에게 근거로 주고, 저도 그 기록으로 더 잘 생각하고 싶습니다. 엥겔바트의 네 가지에 제 것을 맞춰 봤습니다. 도구는 아키보드와 제 앱이고, 말은 온톨로지입니다. 방법은 말 한 줄이 일이 되는 길과 스킬이고, 훈련은 배우는 일을 제 손으로 하는 것입니다. KMS는 설계까지입니다. 만들어 오며 시스템 분석과 설계를 공부했고, 제작할 요구사항들을 직접 정의해 봤습니다. 저는 AI 시대에 설계와 문서와 지식을 잇는 사람이 되려고 합니다. 그래서 지식 증강을 공부하고 준비하고 있습니다.' },
    { f: 'story', t: '끝', line: 'AI 시대에 설계 · 문서 · 지식을 잇는 사람이 된다',
      say: '여기까지입니다. 궁금한 칸을 말씀해 주시면 그 칸을 열어서 답하겠습니다.' }
  ],

  diagrams: {
    // 1. 왜 시작했나 — 유스케이스 다이어그램
    d1_why: {
      type: 'usecase', t: '왜 시작했나 — 나 · AI · 남이 맡는 일', system: '나의 시스템',
      nodes: [
        { id: 'me', k: 'actor', n: '나', row: 1, col: 0 },
        { id: 'u_say', n: '말한다', row: 0, col: 1 },
        { id: 'u_pick', n: '결정을 고른다', row: 1, col: 1 },
        { id: 'u_exp', n: '내 말로 설명한다', row: 2, col: 1 },
        { id: 'u_note', n: '적고 나눈다', row: 0, col: 2 },
        { id: 'u_draft', n: '초안을 낸다', row: 1, col: 2 },
        { id: 'u_wait', n: '공고 · 답장을 준다', row: 2, col: 2 },
        { id: 'ai', k: 'actor', n: 'AI', row: 0, col: 3 },
        { id: 'other', k: 'actor', n: '남', sub: '팀원 · 기관', row: 2, col: 3 }
      ],
      edges: [['me', 'u_say'], ['me', 'u_pick'], ['me', 'u_exp'], ['ai', 'u_note'], ['ai', 'u_draft'], ['other', 'u_wait']]
    },

    // 2. AI를 써 온 길 — 레인이 있는 액티비티(발표 칸에서 가로 시간 차례로 눕혀짐)
    d2_road: {
      type: 'activity',
      t: 'AI를 써 온 길 — 2026년 시간 차례',
      lanes: [
        { id: 'ask', n: '써 보기', l: 'bus' },
        { id: 'build', n: '만들기', l: 'app' },
        { id: 'sys', n: '맡기고 공개하기', l: 'tec' }
      ],
      nodes: [
        { id: 's', k: 'start', lane: 'ask', row: 0 },
        { id: 'p0', n: '7월 전: OpenAI만 써 봄', lane: 'ask', row: 1 },
        { id: 'p1', n: '7월: 코디세이 첫 과제', lane: 'ask', row: 2 },
        { id: 'p2', n: '9월: 팀 프로젝트', lane: 'build', row: 3 },
        { id: 'p3', n: '10월: 아키보드', lane: 'build', row: 4 },
        { id: 'p4', n: '11월: 기록을 한곳에, 일 맡기기', lane: 'sys', row: 5 },
        { id: 'p5', n: '12월: 스킬 공개', lane: 'sys', row: 6 },
        { id: 'e', k: 'end', lane: 'sys', row: 7 }
      ],
      edges: [
        ['s', 'p0'],
        ['p0', 'p1'],
        ['p1', 'p2'],
        ['p2', 'p3'],
        ['p3', 'p4'],
        ['p4', 'p5'],
        ['p5', 'e']
      ]
    },

    // 3. 내 시스템 한눈에 — 컴포넌트 다이어그램
    d3_sys: {
      type: 'component',
      t: '내 시스템 한눈에 — 여섯 마디와 오가는 길',
      nodes: [
        { id: 'me', n: '나', sub: '말하고 결정한다', l: 'bus', row: 0, col: 0 },
        { id: 'hub', n: '비서 AI', sub: 'Orca 창구 한 곳', l: 'bus', row: 0, col: 1 },
        { id: 'aside', n: 'Aside', sub: '로그인 웹 읽기만', l: 'app', row: 0, col: 2 },
        { id: 'app', n: '기록을 보는 내 앱', sub: '오늘 · 보고 보기', l: 'app', row: 1, col: 0 },
        { id: 'worker', n: 'Claude Code 일꾼', sub: '코드 · 문서 작업', l: 'app', row: 1, col: 1 },
        { id: 'store', n: '내 기록이 모이는 곳', sub: '원천 마크다운 폴더', l: 'tec', row: 1, col: 2 }
      ],
      edges: [
        ['me', 'hub', 'dep', '말한다'],
        ['hub', 'aside', 'dep', '웹 읽기 넘김'],
        ['hub', 'worker', 'dep', '맡긴다'],
        ['worker', 'store', 'dep', '적는다'],
        ['app', 'store', 'dep', '읽기만'],
        ['me', 'app', 'dep', '오늘 · 보고 봄']
      ]
    },

    // 4. 말 한 줄이 일이 되는 길 — 액티비티 다이어그램
    d4_flow: {
      type: 'activity',
      t: '말 한 줄이 일이 되는 길 — 다섯 단계와 세 갈림길',
      nodes: [
        { id: 's', k: 'start', row: 0, col: 1 },
        { id: 'a1', n: '1 받기: 나', l: 'bus', row: 1, col: 1 },
        { id: 'a2', n: '2 적기: AI', l: 'app', row: 2, col: 1 },
        { id: 'a3', n: '3 나누기: AI', l: 'app', row: 3, col: 1 },
        { id: 'd', k: 'decision', row: 4, col: 1 },
        { id: 'b1', n: '4 나', l: 'bus', row: 5, col: 0 },
        { id: 'b2', n: '4 Claude Code 일꾼', l: 'app', row: 5, col: 1 },
        { id: 'b3', n: '4 Aside, 읽기만', l: 'tec', row: 5, col: 2 },
        { id: 'm', k: 'merge', row: 6, col: 1 },
        { id: 'a5', n: '5 정리', l: 'bus', row: 7, col: 1 },
        { id: 'e', k: 'end', row: 8, col: 1 }
      ],
      edges: [
        ['s', 'a1'],
        ['a1', 'a2'],
        ['a2', 'a3'],
        ['a3', 'd'],
        ['d', 'b1', 'flow', '[결정 · 배우는 일]'],
        ['d', 'b2', 'flow', '[코드 · 문서]'],
        ['d', 'b3', 'flow', '[로그인한 웹]'],
        ['b1', 'm'],
        ['b2', 'm'],
        ['b3', 'm'],
        ['m', 'a5'],
        ['a5', 'e']
      ]
    },

    // 5. 온톨로지 — 클래스 다이어그램
    d5_onto: {
      type: 'class',
      t: '온톨로지 — 여섯 유형과 다섯 관계 (낱말 약속 · 앱 보기까지)',
      nodes: [
        { id: 'person', n: '사람', l: 'bus', attrs: ['갈래: 나 · AI · 남'], row: 0, col: 0 },
        { id: 'task', n: '일', l: 'bus', attrs: ['상태: 넷', '맡은이: 하나', '끝 까닭: 했음 · 취소'], row: 0, col: 1 },
        { id: 'due', n: '마감', l: 'imp', attrs: ['언제까지 · 기준'], row: 0, col: 2 },
        { id: 'dec', n: '결정', l: 'mot', attrs: ['고른 이: 늘 나'], row: 1, col: 0 },
        { id: 'stem', n: '줄기', l: 'str', attrs: ['프로젝트 · 목표'], row: 1, col: 1 },
        { id: 'src', n: '원천 파일', l: 'tec', attrs: ['파일 · 원천 줄'], row: 1, col: 2 }
      ],
      edges: [
        ['person', 'task', 'dir', '맡는다', { a: '1', b: '0..*' }],
        ['task', 'due', 'dir', '언제까지', { a: '0..*', b: '0..1' }],
        ['dec', 'task', 'dir', '풀어 준다', { a: '0..*', b: '0..*' }],
        ['task', 'stem', 'dir', '속한다', { a: '0..*', b: '0..1' }],
        ['task', 'src', 'dir', '출처', { a: '1..*', b: '1' }]
      ]
    },

    // 6. 실제로 돈 한 바퀴 — 시퀀스 다이어그램
    d6_loop: {
      type: 'sequence',
      t: '실제로 돈 한 바퀴 — 말 한 줄에서 공개 보드까지',
      num: false,
      lifelines: [
        { id: 'me', n: '나', l: 'bus' },
        { id: 'hub', n: '비서 AI', l: 'bus' },
        { id: 'ledger', n: '장부', l: 'tec' },
        { id: 'worker', n: '일꾼', l: 'app' },
        { id: 'gh', n: 'GitHub PR', l: 'app' },
        { id: 'board', n: '공개 보드', l: 'tec' }
      ],
      msgs: [
        ['me', 'hub', '아키보드 정리해 줘'],
        ['hub', 'ledger', '그대로 한 줄 적기'],
        ['hub', 'worker', '네 칸으로 나눠 맡기기'],
        ['worker', 'gh', 'PR 올림'],
        ['hub', 'me', '버튼으로 묻기'],
        ['me', 'hub', '짐작을 되묻기'],
        ['me', 'hub', '병합해'],
        ['gh', 'board', '다시 지어짐']
      ]
    },

    // 7. KMS — 자료 흐름도(DFD, 아직 짓기 전이라 점선 todo)
    d7_kms: {
      type: 'dfd',
      todo: true,
      t: 'KMS 자료 흐름도 — 설계 단계 · 코드 없음',
      nodes: [
        { id: 'me', k: 'ext', n: '나', row: 0, col: 0 },
        { id: 'p_in', k: 'process', n: '받기 · 메타', row: 0, col: 1 },
        { id: 's_d', k: 'store', n: 'D 받은 문서', row: 0, col: 2 },
        { id: 'p_sum', k: 'process', n: '모으기', row: 0, col: 3 },
        { id: 's_i', k: 'store', n: 'I 모은 정보', row: 0, col: 4 },
        { id: 's_lin', k: 'store', n: '계보 · 걸음마다 한 줄', row: 1, col: 0 },
        { id: 'worker', k: 'ext', n: 'AI 일꾼', row: 1, col: 1 },
        { id: 's_k', k: 'store', n: 'K 승인된 지식', row: 1, col: 2 },
        { id: 'p_ok', k: 'process', n: '사람 승인', row: 1, col: 3 },
        { id: 'p_up', k: 'process', n: '올리기', row: 1, col: 4 }
      ],
      edges: [
        ['me', 'p_in', 'dflow', '문서'],
        ['p_in', 's_d', 'dflow', '머리 붙임'],
        ['s_d', 'p_sum', 'dflow', '원문'],
        ['p_sum', 's_i', 'dflow', '한 장'],
        ['s_i', 'p_up', 'dflow', '요약'],
        ['p_up', 'p_ok', 'dflow', 'K 후보'],
        ['p_ok', 's_k', 'dflow', '승인 자산'],
        ['s_k', 'worker', 'dflow', '먼저 읽음'],
        ['p_in', 's_lin', 'dflow', '기록']
      ]
    },

    // 8. 둘의 차이 — 두 묶음 컴포넌트 다이어그램
    d8_diff: {
      type: 'component',
      t: '둘의 차이 — 온톨로지와 KMS, 가운데 점선 연결',
      nodes: [
        { id: 'o_top', n: '줄기 · 결정', sub: '목표에서 시작', l: 'bus', row: 0, col: 0 },
        { id: 'o_bot', n: '일 · 사람 · 마감', sub: '무엇을 하나 · 누가', l: 'bus', row: 1, col: 0 },
        { id: 'k_top', n: 'D 원문 · 메타', sub: '문서에서 시작', l: 'tec', row: 0, col: 1 },
        { id: 'k_bot', n: 'I 정보 · K 지식', sub: '무엇을 아나 · 근거', l: 'app', row: 1, col: 1 }
      ],
      groups: [
        { id: 'g_onto', n: '온톨로지 (쓰는 중 · 일부)', ids: ['o_top', 'o_bot'] },
        { id: 'g_kms', n: 'KMS (설계까지 · 코드 없음)', ids: ['k_top', 'k_bot'] }
      ],
      edges: [
        ['o_top', 'o_bot', 'dep', '목표 → 일'],
        ['k_top', 'k_bot', 'dep', '원문 → 지식'],
        ['o_bot', 'k_bot', 'dep', '근거 문서 · 예정']
      ]
    },

    // 9. 직접 만든 스킬 여덟 — 복합 구조 다이어그램(composite)
    d9_skills: {
      type: 'composite',
      t: 'knowledge-engine — 스킬 여덟과 확정 장',
      nodes: [
        { id: 'wants', n: 'wants 말 가르기', l: 'bus', row: 0, col: 0 },
        { id: 'first', n: 'first-things 무엇을 먼저', l: 'bus', row: 1, col: 0 },
        { id: 'digest', n: 'digest 정리 한 장', l: 'app', row: 0, col: 1 },
        { id: 'card', n: 'card 지식 카드', l: 'app', row: 0, col: 2 },
        { id: 'checkin', n: 'check-in 프로젝트 점검', l: 'app', row: 1, col: 1 },
        { id: 'map', n: 'map 주제 한 장', l: 'app', row: 1, col: 2 },
        { id: 'routine', n: 'routine 하루의 박자', l: 'tec', row: 0, col: 3 },
        { id: 'confirm', n: 'confirm 확정 장', l: 'mot', row: 1, col: 3 }
      ],
      groups: [
        { id: 'g_in', n: '받아 가르기', ids: ['wants', 'first'] },
        { id: 'g_org', n: '모아 정리', ids: ['digest', 'card', 'checkin', 'map'] },
        { id: 'g_dec', n: '정하기 · 박자', ids: ['routine', 'confirm'] },
        { id: 'g_ke', n: 'knowledge-engine', ids: ['g_in', 'g_org', 'g_dec'] }
      ],
      edges: [
        ['wants', 'first', 'flow', '요구사항'],
        ['routine', 'g_org', 'flow', '박자마다 부름'],
        ['g_org', 'confirm', 'flow', '나온 안'],
        ['g_in', 'confirm', 'flow', '나온 안']
      ]
    },

    // 11. 내가 꼭 쥐고 있는 것 — 상태 다이어그램
    d11_state: {
      type: 'state',
      t: '일의 네 상태 — 기다림을 푸는 내 고름은 사람이 쥔다',
      nodes: [
        { id: 's0', k: 'start', row: 0, col: 0 },
        { id: 'st_todo', n: '해야 함', l: 'bus', row: 0, col: 1 },
        { id: 'st_doing', n: '하는 중', l: 'app', row: 0, col: 2 },
        { id: 'st_wait', n: '기다림', acts: ['내 고름 · 남의 답'], l: 'mot', row: 1, col: 2 },
        { id: 'c_end', k: 'choice', row: 0, col: 3 },
        { id: 'st_done', n: '끝 · 했음', l: 'tec', row: 0, col: 4 },
        { id: 'st_cancel', n: '끝 · 취소', l: 'imp', row: 1, col: 4 }
      ],
      edges: [
        ['s0', 'st_todo', 'tr', '적힘'],
        ['st_todo', 'st_doing', 'tr', '시작'],
        ['st_doing', 'st_wait', 'tr', '막힘'],
        ['st_wait', 'st_doing', 'tr', '내 고름 · 사람이 쥔다'],
        ['st_doing', 'c_end', 'tr', '마무리'],
        ['c_end', 'st_done', 'tr', '[완료]'],
        ['c_end', 'st_cancel', 'tr', '[취소]']
      ]
    },

    // 12. 하고 싶은 이유와 다음 — 요구 다이어그램(지식 증강 + 네 가지 + 채우는 것)
    d12_req: {
      type: 'requirement', dir: 'TB', t: '비전 · 지식 증강 · 네 가지 · 내가 가진 것',
      nodes: [
        { id: 'vision', k: 'tb', st: '비전', n: 'AI 시대에 설계 · 문서 · 지식을 잇는 사람이 된다', l: 'mot', row: 0, col: 1 },
        { id: 'aug', k: 'tb', st: '요구', n: '지식 증강: 내 기록을 근거로 주고, 나도 그 기록으로 더 잘 생각한다', l: 'mot', row: 1, col: 1 },
        { id: 'm_kms', k: 'tb', st: '아직', n: 'KMS, 설계까지', l: 'imp', row: 0, col: 3 },
        { id: 'r_tool', k: 'tb', st: '요구', n: '도구', l: 'mot', row: 2, col: 0 },
        { id: 'r_lang', k: 'tb', st: '요구', n: '말', l: 'mot', row: 2, col: 1 },
        { id: 'r_meth', k: 'tb', st: '요구', n: '방법', l: 'mot', row: 2, col: 2 },
        { id: 'r_trn', k: 'tb', st: '요구', n: '훈련', l: 'mot', row: 2, col: 3 },
        { id: 'm_tool', k: 'box', n: '아키보드, 내 앱', l: 'app', row: 3, col: 0 },
        { id: 'm_onto', k: 'box', n: '온톨로지', l: 'bus', row: 3, col: 1 },
        { id: 'm_skill', k: 'box', n: '일이 되는 길, 스킬 여덟', l: 'app', row: 3, col: 2 },
        { id: 'm_hand', k: 'box', n: '배우는 일은 내 손으로', l: 'tec', row: 3, col: 3 }
      ],
      edges: [
        ['aug', 'vision', 'derive'], ['m_kms', 'aug', 'satisfy'],
        ['r_tool', 'aug', 'derive'], ['r_lang', 'aug', 'derive'], ['r_trn', 'aug', 'derive'], ['r_meth', 'aug', 'derive'],
        ['m_tool', 'r_tool', 'satisfy'], ['m_onto', 'r_lang', 'satisfy'], ['m_skill', 'r_meth', 'satisfy'], ['m_hand', 'r_trn', 'satisfy']
      ]
    }
  }
};
