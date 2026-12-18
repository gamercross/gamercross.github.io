// 쇼케이스 자료 — 다섯 갈래와 그 안의 작품. 쇼케이스 쪽(/showcase/ · /en/showcase/)이 이 한 파일만 읽는다.
// 갈래 이름 · 한 줄 · 내 몫은 GitHub 프로필의 다섯 갈래 표와 같은 말을 쓴다. 고칠 때는 두 곳을 같이 고친다.
// 글은 [한국어, 영어] 짝. 주소가 말마다 다르면 주소도 짝으로 적는다.
// 모르는 칸은 지어내지 않고 비운다. 빈 칸은 화면에 내보내지 않는다(설계 보드는 있는 작품에만).
//   pic     카드 그림. whole이면 자르지 않고 다 보인다(글자가 가장자리까지 차는 그림)
//   why     목적. 공개된 글(작품 쪽 · 저장소 README)에 있는 것만. quote는 주인 말 그대로
//   board   설계 보드. pics(그림) · links
//   shown   실제 화면 · 결과. pics · facts(결과 한 줄) · links. 상은 works.js의 AWARDS에서 award로 잇는다
//   process 깃허브 과정. links · bundle(딸린 저장소 묶음)
//   note    주소가 없는 까닭 한 줄
// 싣지 않는 것: 남의 이름 · 사생활 · 학교 화면 · 날짜별 일정 · 만드는 중인 것의 주소.
window.SHOWCASE = {
  cats: [
    { id: 'ai', name: ['AI · 지식 시스템', 'AI · Knowledge Systems'], line: ['AI와 일할 때 설계 · 문서 · 지식이 남게 잇는 도구.', 'Tools that keep design, documents, and knowledge connected when you work with AI.'] },
    { id: 'web', name: ['웹 · 앱 서비스', 'Web · App Services'], line: ['쓰려고 만들어 주소로 바로 열리는 웹과 앱.', 'Web and apps built to be used, open at a link.'], note: ['DOTCI도 웹 서비스입니다. 셋째 갈래에 있습니다.', 'DOTCI is a web service too. It is listed under the third path.'] },
    { id: 'team', name: ['팀 · 수상작', 'Team Work · Awards'], line: ['팀으로 만들어 대회에서 상을 받은 것.', 'Built as a team and awarded at competitions.'] },
    { id: 'media', name: ['AI 미디어 · 스킬', 'AI Media · Skills'], line: ['디자인 · 영상 감각을 AI와 잇는 길.', 'Where a sense for design and video meets AI.'] },
    { id: 'study', name: ['공부 · 원리 아카이브', 'Study · Principles Archive'], line: ['만들며 배우고 내 말로 적은 공부 기록.', 'Study records: learned by building, written in my own words.'] },
  ],
  items: [
    // ── 첫째 갈래: AI · 지식 시스템 ──
    {
      id: 'archi-board', cat: 'ai', title: ['Archi Board', 'Archi Board'], award: 'archi',
      line: ['코드와 문서를 읽어 아키텍처 보드 한 장을 그리는 Claude Code 스킬', 'A Claude Code skill that reads code and documents and draws one architecture board'],
      role: ['혼자 만듦', 'Built alone'],
      pic: { src: '/assets/img/archi-back-960.webp', srcset: '/assets/img/archi-back-960.webp 960w, /assets/img/archi-back-1600.webp 1600w', w: 1600, h: 1000, dark: true, alt: ['archi-board 예시 보드의 뒷면. 가운데 객체 지도에 쓰는 사람 · 보는 화면 · 만드는 도구 부품 카드가 놓이고, 둘레에 데이터 흐름 · 시퀀스 · 요구 분석 창이 이어져 있다', 'Back of the archi-board sample board: an object map in the middle with part cards for users, screens, and tools, surrounded by data-flow, sequence, and requirements frames'] },
      why: {
        quote: ['멘토링을 받으며 소프트웨어 공학에 대해서 공부하고 시스템을 기획할려고 할때 어떤 기법으로 공부를 했고 작업을 위해서 시각화된 자료를 만드는 방법을 클로드 스킬로 만들어본 과정이다', 'I studied software engineering with a mentor. When I set out to plan a system, I turned the methods I learned, and my way of drawing the work, into a Claude skill. This is that process.'],
        text: ['내 시스템의 기획을 그림으로 정리할 수 있게 됐습니다. 사용자가 쓰는 시스템을 기획하는 도구입니다.', 'Now I can lay out a system plan as a picture. It’s a tool for planning systems people actually use.'],
      },
      board: {
        pics: [{ src: '/assets/img/archi-cover-1400.webp', srcset: '/assets/img/archi-cover-960.webp 960w, /assets/img/archi-cover-1400.webp 1400w, /assets/img/archi-cover-2752.webp 2752w', w: 1400, h: 874, dark: true, href: ['https://gamercross.github.io/archi-board/', 'https://gamercross.github.io/archi-board/en/'], cap: ['앞면', 'Front'], sub: ['처음 보는 사람이 보는 쪽, 네 층이 한 장에.', 'The side for first-time readers: four layers on one page.'], alt: ["archi-board 예시 보드의 앞면 '아키보드 한눈에 보기'. 지키는 것 아래로 누가 쓰나, 무엇을 보나, 어떤 차례로 만드나, 무엇이 받쳐 주나 다섯 띠에 상자 넷씩 놓이고 화살표로 이어진다", 'Front of the archi-board sample board: under what it protects, five bands (who uses it, what they see, the order it is built in, what supports it) hold four boxes each, linked by arrows'] }],
        links: [{ name: ['예시 보드 열기', 'Open the example board'], label: ['gamercross.github.io/archi-board', 'gamercross.github.io/archi-board/en'], url: ['https://gamercross.github.io/archi-board/', 'https://gamercross.github.io/archi-board/en/'] }],
      },
      shown: {
        pics: [
          { src: '/assets/img/archi-memo-960.webp', srcset: '/assets/img/archi-memo-960.webp 960w, /assets/img/archi-memo-1600.webp 1600w', w: 1600, h: 1000, dark: true, cap: ['예시 보드', 'Sample board'], sub: ['작은 메모 앱을 읽어 그린 보드.', 'Drawn from a small memo app.'], alt: ['작은 메모 앱을 읽어 그린 예시 보드. 누가 쓰나, 받는 도움, 하는 일, 프로그램, 남는 것, 돌아가는 곳이 층으로 놓여 있다.', 'A sample board drawn from a small memo app, in layers: who uses it, the help they get, what they do, the program, what’s left behind, and where it runs.'] },
          { src: '/assets/img/archi-back-960.webp', srcset: '/assets/img/archi-back-960.webp 960w, /assets/img/archi-back-1600.webp 1600w', w: 1600, h: 1000, dark: true, cap: ['뒷면', 'Back'], sub: ['만드는 사람이 보는 쪽.', 'The side for the people who build it.'], alt: ['archi-board 예시 보드의 뒷면. 가운데 객체 지도에 쓰는 사람 · 보는 화면 · 만드는 도구 부품 카드가 놓이고, 둘레에 데이터 흐름 · 시퀀스 · 요구 분석 창이 이어져 있다.', 'Back of the archi-board sample board: an object map in the middle with part cards for users, screens, and tools, surrounded by data-flow, sequence, and requirements frames.'] },
        ],
        facts: [['공개 스킬 (MIT) · 예시 보드(한국어 · English) · 엔진 1.8 · ab v0.3.0', 'Open-source skill (MIT), sample board (Korean · English), engine v1.8, ab v0.3.0']],
        links: [{ name: ['작품 소개', 'About'], label: ['한눈에 · 더한 것 · 가까이 본 보드', 'At a glance, what was added, the board up close'], url: ['/work/archi-board/', '/en/work/archi-board/'] }],
      },
      process: {
        links: [
          { name: ['저장소', 'Repository'], label: ['github.com/gamercross/archi-board · MIT', 'github.com/gamercross/archi-board · MIT'], url: 'https://github.com/gamercross/archi-board' },
          { name: ['PR #47 표준 그림 열네 장', 'PR #47: fourteen standard diagrams (Korean)'], label: ['엔진이 열네 종류를 표준 표기로 그립니다', 'The engine draws fourteen diagram types in standard notation'], url: 'https://github.com/gamercross/archi-board/pull/47' },
          { name: ['PR #48 한국어 / English · 네 귀퉁이', 'PR #48: Korean / English, four corners (Korean)'], label: ['엔진 1.8. 단추를 네 귀퉁이에 두고 영어 판을 더했습니다', 'Engine v1.8: buttons moved to the four corners, English added'], url: 'https://github.com/gamercross/archi-board/pull/48' },
          { name: ['PR #49 3초 안 공개 페이지', 'PR #49: a public page that opens within 3 seconds (Korean)'], label: ['첫 쪽에는 엔진과 첫 보드만 두고 나머지는 쓸 때 받습니다', 'The first page carries only the engine and the first board; the rest loads on demand'], url: 'https://github.com/gamercross/archi-board/pull/49' },
          { name: ['릴리스 ab-v0.3.0', 'Release ab-v0.3.0 (Korean)'], label: ['Rust 명령 도구 다섯 벌과 SHA256SUMS', 'Five Rust binaries and SHA256SUMS'], url: 'https://github.com/gamercross/archi-board/releases/tag/ab-v0.3.0' },
        ],
      },
    },
    {
      id: 'knowledge-engine', cat: 'ai', title: ['Knowledge Engine', 'Knowledge Engine'],
      line: ['생각 · 작업 · 일정 기록을 정보에서 지식으로 올리는 스킬 여덟', 'Eight skills that raise records of thought, work, and schedule from information to knowledge'],
      role: ['혼자 만듦', 'Built alone'],
      pic: { src: '/assets/img/ke-ui-960.webp', srcset: '/assets/img/ke-ui-960.webp 960w, /assets/img/ke-ui-1600.webp 1600w', w: 1600, h: 1000, dark: true, alt: ['knowledge-engine 구조 보드의 앞면. 누가 쓰나, 하는 일, 프로그램이 하는 일, 프로그램, 남는 것 다섯 층에 상자가 놓이고 선으로 이어진다', 'Front of the knowledge-engine structure board, in Korean: boxes in five layers (who uses it, what gets done, what the program does, programs, what remains) linked by lines'] },
      why: {
        quote: ['내 생각 작업(깃허브) 일정 (구글 캘린더) 가 모여서 하나의 목적에 일정들이나 기대정렬 7단계가 정확하게 다 채워지고 내가 예를 누르면 지식으로 되는 엔진이 여기야', 'My thoughts, my work (GitHub) and my schedule (Google Calendar) come together. For one purpose, the schedule and the seven alignment questions get filled in exactly, and when I press yes it becomes knowledge. That engine is this one.'],
        text: ["생각 · 작업 · 일정이 한곳에 모이고, 제가 '예'를 한 것만 지식으로 남습니다.", 'My thoughts, work and schedule come together in one place, and only what I say yes to stays as knowledge.'],
      },
      board: {
        pics: [{ src: '/assets/img/ke-board-1600.webp', srcset: '/assets/img/ke-board-960.webp 960w, /assets/img/ke-board-1600.webp 1600w', w: 1600, h: 712, dark: true, href: '/assets/img/ke-board-1600.webp', cap: ['엔진 한 장', 'The engine on one page'], sub: ['기록이 큰 지식이 되기까지, 여덟 스킬이 맡는 자리.', 'From records to lasting knowledge, and where each of the eight skills sits.'], alt: ['knowledge-engine 구조 보드의 앞면. 누가 쓰나, 하는 일, 프로그램이 하는 일, 프로그램, 남는 것 다섯 층. 하는 일 층에는 기록이 쌓인다에서 확정 장 한 장까지 여섯 칸이 놓이고, 그 아래에 first-things · wants · routine · digest · check-in · card · map · confirm이 선으로 이어진다', 'Front of the knowledge-engine structure board, in Korean. Five layers: who uses it, what gets done, what the program does, programs, and what remains. The work layer runs in six boxes from “records pile up” to “one confirmation sheet,” and below it first-things, wants, routine, digest, check-in, card, map and confirm are linked by lines.'] }],
        links: [{ name: ['구조 보드 파일', 'Structure board files'], label: ['위 그림을 그린 보드 데이터', 'The board data behind the picture above'], url: 'https://github.com/gamercross/knowledge-engine/tree/main/docs/board' }],
      },
      shown: {
        pics: [
          { src: '/assets/img/ke-rhythm-960.webp', srcset: '/assets/img/ke-rhythm-960.webp 960w, /assets/img/ke-rhythm-1600.webp 1600w', w: 1600, h: 740, dark: true, href: '/assets/img/ke-rhythm-1600.webp', cap: ['박자 창', 'Rhythm panel'], sub: ['아침 · 저녁 · 주 · 달마다 도는 스킬.', 'The skills that run each morning, evening, week and month.'], alt: ['구조 보드의 박자 창. 쓰는 사람 아래로 아침(꼭 할 1 ~ 3 · 블록), 저녁(끝난 것 · 못 한 것), 주(정리 · 되살려 보기 · 카드), 달(판정 · 주제 한 장 · 규칙) 네 칸. 그 아래에 first-things · routine · card · check-in 스킬이 놓이고, 맨 아래에 오늘 한 장 · 지식메모 · 지식 카드 · 판정이 남는다', 'The rhythm panel of the structure board, in Korean. Under the user sit four boxes: morning (one to three must-dos and time blocks), evening (done and not done), week (review, recall, cards) and month (verdicts, topic page, rules). Below them are the first-things, routine, card and check-in skills, and at the bottom what remains: today’s page, knowledge notes, knowledge cards and verdicts.'] },
          { src: '/assets/img/ke-wants-960.webp', srcset: '/assets/img/ke-wants-960.webp 960w, /assets/img/ke-wants-1600.webp 1600w', w: 1600, h: 470, dark: true, href: '/assets/img/ke-wants-1600.webp', cap: ['날마다 창', 'Daily panel'], sub: ['요구 한 줄이 들어가기까지.', 'Until one request goes in.'], alt: ["구조 보드의 날마다 창 '요구 한 줄이 들어가기까지'. 하고 싶은 것을 말하면 카드로 바꾼다, 네 칸 · 사다리, 지식으로 다듬는다, 넣을 안을 본다, 예 하면 넣는다 다섯 칸을 차례로 지난다", 'The daily panel of the structure board, in Korean: “until one request goes in.” Saying what I want leads through five boxes in order: turn it into a card, four boxes and ladder, refine with knowledge, review the proposal, and write it in on a yes.'] },
        ],
        stack: true,
        facts: [['공개 스킬 묶음 (MIT) · 스킬 여덟 · 시험 사례 17 · 버전 0.9.0', 'Open-source skill set (MIT), eight skills, 17 test cases, version 0.9.0']],
        links: [
          { name: ['작품 소개', 'About'], label: ['왜 만들었나 · 어떻게 도나', 'Why I built it and how it runs'], url: ['/work/knowledge-engine/', '/en/work/knowledge-engine/'] },
          { name: ['스킬마다의 기준', 'The standard for each skill'], label: ['무엇을 하고, 언제 쓰고, 무엇을 지키는지', 'What it does, when to use it, what it keeps to'], url: ['/how-i-work/skills/', '/en/how-i-work/skills/'] },
        ],
      },
      process: {
        links: [
          { name: ['저장소', 'Repository'], label: ['github.com/gamercross/knowledge-engine · MIT', 'github.com/gamercross/knowledge-engine · MIT'], url: 'https://github.com/gamercross/knowledge-engine' },
          { name: ['바뀐 것 기록', 'Changelog (Korean)'], label: ['버전마다 고친 것과 까닭', 'What changed in each version, and why'], url: 'https://github.com/gamercross/knowledge-engine/blob/main/CHANGELOG.md' },
          { name: ['스킬 여덟의 문서', 'Docs for the eight skills (Korean)'], label: ['스킬마다 무엇 · 언제 · 예', 'What, when, and an example for each skill'], url: 'https://github.com/gamercross/knowledge-engine/blob/main/docs/skills.md' },
          { name: ['엔진이 도는 법', 'How the engine runs (Korean)'], label: ['박자 · 스킬이 넘기는 것 · 수준 라우터', 'The rhythm, what each skill hands over, the level router'], url: 'https://github.com/gamercross/knowledge-engine/blob/main/docs/engine.md' },
        ],
      },
    },
    {
      id: 'ontology-board', cat: 'ai', title: ['온톨로지 보드', 'Ontology board'],
      line: ['저와 AI가 같은 낱말을 같은 뜻으로 쓰도록, 낱말과 잇는 줄을 그린 보드', 'A board of words and the lines between them, so that AI and I use the same word with the same meaning'],
      role: ['혼자 만듦', 'Built alone'],
      why: { text: ['온톨로지는 저와 AI가 같은 낱말을 같은 뜻으로 쓰자는 약속입니다. 낱말 여섯과 관계 이름, 일의 네 상태, 실제 한 바퀴를 보드 한 장으로 봅니다.', 'An ontology is an agreement that AI and I use the same word with the same meaning. One board shows the six words and the names of their relations, the four states of a task, and one real loop.'] },
      board: { links: [{ name: ['보드 열기', 'Open the board (in Korean)'], label: ['gamercross.github.io/how-i-work/ontology-board', 'gamercross.github.io/how-i-work/ontology-board'], url: '/how-i-work/ontology-board/' }] },
      shown: { links: [{ name: ['온톨로지와 KMS', 'Ontology and KMS'], label: ['보드의 낱말을 글로 푼 쪽', 'The words on the board, explained in text'], url: ['/how-i-work/ontology-kms/', '/en/how-i-work/ontology-kms/'] }] },
      process: { links: [{ name: ['코드', 'Code'], label: ['gamercross.github.io · how-i-work/ontology-board', 'gamercross.github.io · how-i-work/ontology-board'], url: 'https://github.com/gamercross/gamercross.github.io/tree/main/how-i-work/ontology-board' }] },
    },
    {
      id: 'dashboard-workflow', cat: 'ai', title: ['대시보드 OS · 개발 워크플로', 'Dashboard OS · dev workflow'],
      line: ['먼저 해 본 둘: 흩어진 일을 한 화면의 지식으로 모으려던 개인 대시보드, 회고가 다음 프로젝트의 자료로 쌓이는 7단계 개발 워크플로', 'Two earlier tries: a personal dashboard meant to gather scattered work into knowledge on one screen, and a seven-step dev workflow where each retrospective feeds the next project'],
      role: ['혼자 만듦', 'Built alone'],
      why: { text: ['대시보드 OS는 흩어진 프로젝트와 경험을 그림으로 보여 지식의 가치를 올리려고 만들었습니다. 개발 워크플로는 새 문제를 그때그때 풀다 보니 배운 것이 다음 프로젝트에 다시 쓰이지 않아서 만들었습니다.', 'The dashboard OS was built to raise the value of knowledge by showing scattered projects and experience as pictures. The dev workflow was built because, solving each new problem on the spot, what I learned was not reused in the next project.'] },
      shown: { links: [{ name: ['대시보드 이야기', 'Dashboard story (in Korean)'], label: ['회고 문서와 발표용 페이지를 모은 저장소', 'A repository of retrospective documents and a talk page'], url: 'https://github.com/gamercross/my-setup-proj-story' }] },
      process: {
        links: [
          { name: ['my-setup-proj', 'my-setup-proj'], label: ['개인 대시보드 OS의 코드', 'Code of the personal dashboard OS'], url: 'https://github.com/gamercross/my-setup-proj' },
          { name: ['coding-marathon', 'coding-marathon'], label: ['7단계 개발 워크플로', 'The seven-step dev workflow'], url: 'https://github.com/gamercross/coding-marathon' },
        ],
      },
    },

    // ── 둘째 갈래: 웹 · 앱 서비스 ──
    {
      id: 'ces-2027', cat: 'web', title: ['CES 2027 준비 지도', 'CES 2027 prep map'],
      line: ['CES 2027 연수 참가자가 폰에서 오프라인으로 쓰는 준비 지도. 회사 부스 찾기와 온라인 명함 (비공식 안내)', 'A prep map that trainees bound for CES 2027 use offline on their phones: finding company booths and showing an online business card (unofficial guide)'],
      role: ['혼자 만듦', 'Built alone'],
      note: ['이 쇼케이스에는 주소를 아직 싣지 않았습니다.', 'No link is listed in this showcase yet.'],
    },
    {
      id: 'portfolio-roadmap', cat: 'web', title: ['포트폴리오 · 커리어 로드맵', 'Portfolio · career roadmap'],
      line: ['만든 것 · 디자인 · 일하는 법을 싣는 제 사이트와, 진로 계획을 적은 로드맵', 'My site for what I made, my design work, and how I work, plus a roadmap of my career plan'],
      role: ['혼자 (짓는 일은 AI와)', 'Alone (built with AI)'],
      pic: { src: '/assets/img/og-home.jpg', w: 1200, h: 630, whole: true, alt: ['gamercross 포트폴리오 첫 화면. 회색 종이 바탕에 먹색 굵은 이름 이재엽과 방향 한 줄, 아래에 다섯 층 차례', 'First screen of the gamercross portfolio, in Korean: the name in bold ink on grey paper with a one-line aim, and the five layers below'] },
      shown: {
        pics: [{ src: '/assets/img/og-home.jpg', w: 1200, h: 630, cap: ['포트폴리오 첫 화면', 'Portfolio, first screen'], alt: ['gamercross 포트폴리오 첫 화면. 회색 종이 바탕에 먹색 굵은 이름 이재엽과 방향 한 줄, 아래에 다섯 층 차례', 'First screen of the gamercross portfolio, in Korean: the name in bold ink on grey paper with a one-line aim, and the five layers below'] }],
        links: [
          { name: ['포트폴리오', 'Portfolio'], label: ['gamercross.github.io', 'gamercross.github.io/en'], url: ['/', '/en/'] },
          { name: ['로드맵', 'Roadmap'], label: ['gamercross.github.io/career-roadmap', 'gamercross.github.io/career-roadmap/en'], url: ['/career-roadmap/', '/career-roadmap/en/'] },
          { name: ['이 사이트를 지은 기준', 'The standards this site was built on'], label: ['색 · 글꼴 · 공개 전에 거치는 검사', 'Colors, type, and the checks before publishing'], url: ['/design/#basis', '/en/design/#basis'] },
        ],
      },
      process: {
        links: [
          { name: ['gamercross.github.io', 'gamercross.github.io'], label: ['포트폴리오 저장소', 'The portfolio repository'], url: 'https://github.com/gamercross/gamercross.github.io' },
          { name: ['합친 PR 목록', 'Merged pull requests (Korean)'], label: ['쪽마다 무엇을 왜 바꿨는지', 'What changed on each page, and why'], url: 'https://github.com/gamercross/gamercross.github.io/pulls?q=is%3Apr+is%3Amerged' },
          { name: ['career-roadmap', 'career-roadmap'], label: ['로드맵 저장소', 'The roadmap repository'], url: 'https://github.com/gamercross/career-roadmap' },
        ],
      },
    },

    // ── 셋째 갈래: 팀 · 수상작 ──
    {
      id: 'floe', cat: 'team', title: ['Floe', 'Floe'], award: 'floe',
      line: ['AI에게 코드를 맡기는 사람이 끝까지 만들게 돕는 데스크톱 앱. 대외수상 본선 우수상 (2026)', 'A desktop app that helps people who hand coding to AI finish what they build. Outside award: Excellence Award, finals (2026)'],
      role: ['5인 팀 팀장 · 총괄 · AI 연동', 'Lead of a team of five · direction · AI integration'],
      pic: { src: '/assets/img/floe-workspace-800.webp', srcset: '/assets/img/floe-workspace-800.webp 800w, /assets/img/floe-workspace-1600.webp 1600w', w: 1600, h: 955, alt: ['Floe 작업실 화면. 3단계 할 일 칸들과 플로로가 단계를 알려 주는 남색 판', 'Floe workspace: task columns for step 3, and a navy panel where Floro explains the current step'] },
      why: { text: ['AI 코딩을 해 본 7명 중 5명이 중간에 멈췄습니다(팀 설문 8명). 그 사람이 끝까지 가게 돕습니다.', 'Of 7 people who had tried AI coding, 5 gave up halfway (team survey of 8). Floe helps them finish.'] },
      shown: {
        pics: [
          { src: '/assets/img/floe-workspace-800.webp', srcset: '/assets/img/floe-workspace-800.webp 800w, /assets/img/floe-workspace-1600.webp 1600w', w: 1600, h: 955, cap: ['작업실', 'Workspace'], sub: ['단계의 할 일과 지금 단계 한 줄.', 'The tasks of a step, and the current step in one line.'], alt: ['Floe 작업실 화면. 3단계 할 일 칸들과, 플로로가 지금 단계를 한 줄로 알려 주는 남색 판', 'Floe workspace: task columns for step 3, and a navy panel where Floro sums up the current step in one line'] },
          { src: '/assets/img/floe-quest-960.webp', srcset: '/assets/img/floe-quest-960.webp 960w, /assets/img/floe-quest-1280.webp 1280w', w: 1280, h: 800, cap: ['퀘스트', 'Quest'], sub: ['단계와 관문이 줄지어 있습니다.', 'Steps and gates in a row.'], alt: ['Floe 퀘스트 화면. 단계와 관문이 줄지어 있다.', 'Floe quest screen: steps and gates in a row'] },
        ],
        facts: [['Mac · Windows · 우분투 앱, 릴리스 15번', 'Apps for Mac, Windows and Ubuntu, 15 releases']],
        links: [
          { name: ['작품 소개', 'About'], label: ['한눈에 · 만든 것 · 가까이 본 화면', 'At a glance, what we built, screens up close'], url: ['/work/floe/', '/en/work/floe/'] },
          { name: ['내려받기', 'Releases'], label: ['Mac · Windows · 우분투 시험판', 'Mac, Windows and Ubuntu test builds'], url: 'https://github.com/2026-Codyssey-Final-Proj/Final-Proj/releases' },
          { name: ['발표 덱', 'Slide deck (Korean)'], label: ['10분 · 19장', '10 minutes · 19 slides'], url: 'https://2026-codyssey-final-proj.github.io/Floe-open-index/' },
        ],
      },
      process: { links: [{ name: ['Final-Proj', 'Final-Proj'], label: ['github.com/2026-Codyssey-Final-Proj/Final-Proj', 'github.com/2026-Codyssey-Final-Proj/Final-Proj'], url: 'https://github.com/2026-Codyssey-Final-Proj/Final-Proj' }] },
    },
    {
      id: 'dotci', cat: 'team', title: ['DOTCI', 'DOTCI'], award: 'dotci',
      line: ['캠퍼스 장소에 도착하면 선배의 쪽지가 열리는 신입생용 웹. 교내상 1위 · 2위 (2026)', 'A web app for freshmen: reach a campus spot and a senior’s note opens. Campus awards: 1st and 2nd (2026)'],
      role: ['3인 팀 · QA · 시각 디자인 · 발표', 'Team of three · QA · visual design · presenting'],
      pic: { pair: [{ src: '/assets/img/dotci-map.webp', alt: ['DOTCI 지도 화면. 캠퍼스 건물마다 쪽지 수가 붙은 점', 'DOTCI map: a dot on each campus building with its note count'] }, { src: '/assets/img/dotci-opened.webp', alt: ['DOTCI에서 우송도서관 쪽지를 연 화면', 'DOTCI with a note opened at Woosong Library'] }], w: 540, h: 1169 },
      why: { text: ['신입생이 낯선 캠퍼스를 장소마다 선배의 쪽지로 알게 됩니다.', 'New students get to know a strange campus through notes left at each spot.'] },
      shown: {
        pics: [{ pair: [{ src: '/assets/img/dotci-map.webp', alt: ['DOTCI 지도 화면. 캠퍼스 건물마다 쪽지 수가 붙은 점이 있다', 'DOTCI map: a dot on each campus building with its note count'] }, { src: '/assets/img/dotci-opened.webp', alt: ['DOTCI에서 우송도서관 쪽지를 연 화면', 'DOTCI with a note opened at Woosong Library'] }], w: 540, h: 1169, cap: ['지도와 쪽지', 'Map and note'], sub: ['도착한 장소의 쪽지만 열립니다.', 'Notes open only where you are.'] }],
        facts: [['공개 웹 서비스. 캠퍼스 21곳, GPS · QR로 도착 확인', 'A live web app. 21 campus spots, arrival checked by GPS or QR.']],
        links: [
          { name: ['작품 소개', 'About'], label: ['한눈에 · 만든 것 · 직접 열어 보기', 'At a glance, what we built, open it yourself'], url: ['/work/dotci/', '/en/work/dotci/'] },
          { name: ['서비스', 'Live service (Korean)'], label: ['dotci.vercel.app', 'dotci.vercel.app'], url: 'https://dotci.vercel.app/' },
        ],
      },
      process: { links: [{ name: ['코드', 'Code'], label: ['작품 소개에 있음', 'Linked from About'], url: ['/work/dotci/#proof', '/en/work/dotci/#proof'] }] },
    },
    {
      id: 'pelova', cat: 'team', title: ['PELOVA', 'PELOVA'], award: 'pelova',
      line: ['바이브코딩 데스크톱 앱 팀 프로젝트. 교내상 2위 (2026)', 'A vibe-coding desktop app, built as a team. Campus award: 2nd (2026)'],
      role: ['QA', 'QA'],
      note: ['공개 주소 없음', 'No public link'],
    },

    // ── 넷째 갈래: AI 미디어 · 스킬 ──
    {
      id: 'design-video', cat: 'media', title: ['디자인 · 영상 작업 모음', 'Design · video works'],
      line: ['경상롤드컵 제1회(2022)의 포스터와 방송 화면, 2020 ~ 2022년의 편집 영상, 2026년 게임 채널 편집', 'Posters and broadcast screens for the first Gyeongsang LoL Cup (2022), edited videos from 2020 ~ 2022, and game-channel editing in 2026'],
      role: ['제1회 대회 총괄 PD · 진행 · 디자인 · 방송', 'Head PD of the first cup · running · design · broadcast'],
      pic: { src: '/assets/img/d-offline-640.webp', srcset: '/assets/img/d-offline-640.webp 640w, /assets/img/d-offline-1280.webp 1280w', w: 1280, h: 720, whole: true, alt: ['결승 날 방송 화면. 검은 종이 위에 흰 OFF와 테두리만 남은 LINE, 오른쪽에 노란 붓글씨 VICTORY · MVP · WIN', 'Broadcast screen from the final: white “OFF” and outlined “LINE” on black paper, yellow brush lettering “VICTORY · MVP · WIN” on the right'] },
      why: { text: ['대회 규칙과 진행 방식을 짜고, 사람들이 실제로 그대로 움직이게 만들었습니다.', 'I wrote the rules and the run of show, and got people to actually follow them.'] },
      shown: {
        pics: [
          { src: '/assets/img/d-offline-640.webp', srcset: '/assets/img/d-offline-640.webp 640w, /assets/img/d-offline-1280.webp 1280w', w: 1280, h: 720, cap: ['결승 화면 OFFLINE', 'Final-day screen OFFLINE'], sub: ['경상롤드컵 제1회 · 2022.12.07', 'Gyeongsang LoL Cup #1 · Dec 7, 2022'], alt: ['결승 날 방송 화면. 검은 종이 위에 흰 OFF와 테두리만 남은 LINE, 오른쪽에 노란 붓글씨 VICTORY · MVP · WIN', 'Broadcast screen from the final: white “OFF” and outlined “LINE” on black paper, yellow brush lettering “VICTORY · MVP · WIN” on the right'] },
          { src: '/assets/img/d-vs-640.webp', srcset: '/assets/img/d-vs-640.webp 640w, /assets/img/d-vs-1280.webp 1280w', w: 1280, h: 720, cap: ['방송 화면 1 VS 1', 'Broadcast screen 1 VS 1'], sub: ['경상롤드컵 제1회 · 2022.10.22 – 23', 'Gyeongsang LoL Cup #1 · Oct 22 – 23, 2022'], alt: ['대회 방송 화면. 푸른 성과 구름 위에 2022 경상롤드컵, 날짜, 가운데 1 VS 1 점수 띠', 'Stream screen: “2022 경상롤드컵” and the dates over a blue castle and clouds, a 1 VS 1 score bar in the middle'] },
        ],
        links: [
          { name: ['작품 보기', 'See the works'], label: ['포스터 · 방송 화면 · 편집 영상', 'Posters, broadcast screens, edited videos'], url: ['/design/', '/en/design/'] },
          { name: ['게임 채널 코리밍 편집', 'Editing for the gaming channel Koreaming'], label: ['2026.02 – 08 · 편집 · 채널 운영', 'Feb – Aug 2026 · editing · channel management'], url: ['/work/koreaming/', '/en/work/koreaming/'] },
        ],
      },
      process: { links: [{ name: ['design-story (보관)', 'design-story (archived)'], label: ['옛 디자인 포트폴리오 저장소', 'The old design portfolio repository'], url: 'https://github.com/gamercross/design-story' }] },
    },
    {
      id: 'ai-brand-ad', cat: 'media', title: ['AI 브랜드 광고', 'AI brand advertisement'],
      line: ['기획에서 프롬프트 · 이미지 · 영상 · 소리 · 편집까지 생성형 AI로 만든 브랜드 광고 (코디세이 AI 네이티브에서)', 'A brand ad made with generative AI from planning through prompts, images, video, audio, and editing (from Codyssey AI Native)'],
      role: ['혼자 만듦', 'Built alone'],
      why: { text: ['좋은 결과물보다, 기획 의도를 AI가 알아듣는 프롬프트로 바꾸고 원하는 결과가 나올 때까지 고쳐 가는 과정에 무게를 두었습니다.', 'The weight was less on a polished result and more on the process: turning the plan into prompts an AI understands, and revising until the result matched.'] },
      process: { links: [{ name: ['AI-Brand-Advertisement-Project', 'AI-Brand-Advertisement-Project (Korean)'], label: ['기획 · 프롬프트 · 고친 과정을 장마다 적은 저장소', 'Planning, prompts, and revisions, written chapter by chapter'], url: 'https://github.com/gamercross/AI-Brand-Advertisement-Project' }] },
    },

    // ── 다섯째 갈래: 공부 · 원리 아카이브 ──
    {
      id: 'major-notes', cat: 'study', title: ['전공 노트 · 원리 책', 'Major notes · principles book'],
      line: ['전공 과목을 내 말로 줄인 요약과, 내가 만든 것의 밑에서 일어난 일을 파는 원리 책 (18장 가운데 2장 씀)', 'Summaries of my major courses in my own words, and a principles book that digs into what happens beneath the things I built (2 of 18 chapters written)'],
      role: ['혼자 씀 (초안은 AI와)', 'Written alone (drafted with AI)'],
      shown: { links: [{ name: ['원리 책', 'Principles book (in Korean)'], label: ['내가 만든 것에서 출발해 그 밑의 원리를 팝니다', 'Starts from what I built and digs into the principle underneath'], url: 'https://github.com/gamercross/major-notes/blob/main/%EA%B3%B5%EB%B6%80%EA%B3%BC%EC%A0%95/%EC%9B%90%EB%A6%AC%EC%B1%85/README.md' }] },
      process: { links: [{ name: ['major-notes', 'major-notes'], label: ['전공 과목 요약과 공부 과정', 'Course summaries and study tracks'], url: 'https://github.com/gamercross/major-notes' }] },
    },
    {
      id: 'codyssey', cat: 'study', title: ['코디세이 기록', 'Codyssey Chronicle'],
      line: ['코디세이 AI 네이티브와 AI 올인원에서 만든 것을 차례대로 이은 기록', 'A chronicle linking what I built in Codyssey AI Native and AI All-in-One, in order'],
      role: ['혼자 (파이널은 팀)', 'Alone (the final was a team)'],
      shown: { links: [{ name: ['기록 열기', 'Open the chronicle'], label: ['github.com/gamercross/codyssey', 'github.com/gamercross/codyssey'], url: 'https://github.com/gamercross/codyssey' }] },
      process: {
        bundle: {
          title: ['과제 저장소 묶음 열기 · 코디세이에서 만든 것 14', 'Open the assignment bundle · 14 built in Codyssey'],
          groups: [
            { name: ['AI 도구', 'AI tools'], links: [
              { name: ['회의록 요약 프롬프트', 'Meeting-notes summary prompt'], url: 'https://github.com/gamercross/LLM-Prompt-Engineering' },
              { name: ['AI 브랜드 광고', 'AI brand advertisement'], url: 'https://github.com/gamercross/AI-Brand-Advertisement-Project' },
              { name: ['노코드 업무 자동화', 'No-code work automation'], url: 'https://github.com/gamercross/No-Code-Workflow-Automation-Project' },
            ] },
            { name: ['프로그램', 'Programs'], links: [
              { name: ['프롬프트 관리 앱', 'Prompt manager app'], url: 'https://github.com/gamercross/My-Prompt-Manager' },
              { name: ['여행 도우미', 'Travel assistant'], url: 'https://github.com/gamercross/K-Travel-Assistant' },
              { name: ['서울 기온 분석', 'Analysis of Seoul temperatures'], url: 'https://github.com/gamercross/seoul-temperature-analysis' },
              { name: ['데이터를 아는 AI 비서', 'AI assistant that knows the data'], url: 'https://github.com/gamercross/data-ai-assistant' },
            ] },
            { name: ['시험과 비교', 'Trials and comparisons'], links: [
              { name: ['Floe로 다시 풀기 1', 'Redone with Floe 1'], url: 'https://github.com/gamercross/test-1' },
              { name: ['Floe로 다시 풀기 2', 'Redone with Floe 2'], url: 'https://github.com/gamercross/test-2' },
              { name: ['출발점 비교 실험', 'Starting-point comparison'], url: 'https://github.com/gamercross/Final-Proj-Result' },
            ] },
            { name: ['파이널', 'Final'], links: [
              { name: ['팀 프로젝트 Floe', 'Team project Floe'], url: 'https://github.com/2026-Codyssey-Final-Proj/Final-Proj' },
            ] },
            { name: ['입학연수', 'Entrance training'], links: [
              { name: ['Docker 작업실', 'Docker workshop'], url: 'https://github.com/gamercross/codyssey-1-1' },
              { name: ['파이썬 퀴즈 게임', 'Python quiz game'], url: 'https://github.com/gamercross/codyssey-1-2' },
              { name: ['작은 NPU 시뮬레이터', 'Small NPU simulator'], url: 'https://github.com/gamercross/codyssey-1-3' },
            ] },
          ],
        },
      },
    },
    {
      id: 'study', cat: 'study', title: ['스터디 기록', 'Study Chronicle'],
      line: ['학교 전공 과목과 혼자 잇는 공부를 차례대로 이은 기록', 'A chronicle linking my university courses and self-study tracks, in order'],
      role: ['혼자 씀', 'Written alone'],
      shown: { links: [{ name: ['기록 열기', 'Open the chronicle'], label: ['github.com/gamercross/study', 'github.com/gamercross/study'], url: 'https://github.com/gamercross/study' }] },
      process: {
        links: [{ name: ['study', 'study'], label: ['github.com/gamercross/study', 'github.com/gamercross/study'], url: 'https://github.com/gamercross/study' }],
        bundle: {
          title: ['과제 저장소 묶음 열기 · 수업 팀 과제 1', 'Open the assignment bundle · 1 class team assignment'],
          groups: [
            { name: ['수업 팀 과제', 'Class team assignment'], links: [
              { name: ['캠핑카 대여 웹 (데이터베이스 수업 · 보관)', 'Camper rental web app (database class · archived)'], url: 'https://github.com/gamercross/databasework' },
            ] },
          ],
        },
      },
    },
  ],
};
