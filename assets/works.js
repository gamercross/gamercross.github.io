// 작품 목록 — 한 줄이 작품 하나. 첫 장(/)의 "만든 것"과 디자인 쪽(/design/)이 이 목록을 거른다.
// 빼려면 그 줄을 지우고, 첫 장에서만 빼려면 home을 false로.
// design: false면 디자인 쪽 격자에서 뺀다(그 쪽 첫 그림과 같을 때). 상은 아래 AWARDS에서 work로 이어 작품 칸에 한 줄 더 적는다.
// kind: dev(개발) · graphic(그래픽) · video(영상). 그림 길은 사이트 뿌리(/)에서 본 길.
// value: 그 작품의 가치 한 줄(첫 장 · 디자인 쪽 카드에 line 아래로). 영상에 href가 있으면 유튜브 대신 그 작품 쪽으로 간다.
// basis: 그 작품의 기준 한 줄. 디자인 쪽 카드에서만 가치 · 기준 두 줄(진행표 꼴)로 보인다. 원천(주인 말 · 기록)에 기준이 있는 작품에만 적고, 없으면 칸을 두지 않는다.
// 영상 제목은 해만 적고 회차는 적지 않는다(2026-11-26 주인 고름). 그래픽은 모두 경상롤드컵 제1회(2022).
window.WORKS = [
  { id: 'archi', kind: 'dev', home: true, title: 'archi-board', line: '코드와 문서를 읽어 아키텍처 보드 한 장을 그리는 Claude Code 스킬', value: '내 시스템의 기획을 그림 한 장으로 정리할 수 있게 됐습니다', meta: '혼자 · 공개 스킬 (MIT) · 엔진 1.8 · ab v0.3.0', href: '/work/archi-board/', dark: true, img: '/assets/img/archi-back-960.webp', srcset: '/assets/img/archi-back-960.webp 960w, /assets/img/archi-back-1600.webp 1600w', w: 1600, h: 1000, alt: 'archi-board 예시 보드의 뒷면. 가운데 객체 지도에 쓰는 사람 · 보는 화면 · 만드는 도구 부품 카드가 놓이고, 둘레에 데이터 흐름 · 시퀀스 · 요구 분석 창이 이어져 있다' },
  { id: 'ke', kind: 'dev', home: true, title: 'knowledge-engine', line: '기록(생각 · 작업 · 일정)을 정보에서 지식으로 올리는 Claude 스킬 여덟 벌', value: "생각 · 작업 · 일정이 한곳에 모이고, 제가 '예'를 한 것만 지식으로 남습니다", basis: '스킬은 제안만 하고 정하는 것은 사람 · 짐작은 적지 않는다 · 점수를 매기지 않는다', meta: '혼자 · 공개 스킬 (MIT) · 버전 0.9.0', href: '/work/knowledge-engine/', dark: true, img: '/assets/img/ke-ui-960.webp', srcset: '/assets/img/ke-ui-960.webp 960w, /assets/img/ke-ui-1600.webp 1600w', w: 1600, h: 1000, alt: 'knowledge-engine 구조 보드의 앞면. 누가 쓰나, 하는 일, 프로그램이 하는 일, 프로그램, 남는 것 다섯 층에 상자가 놓이고 선으로 이어진다' },
  { id: 'floe', anchor: 'floe', kind: 'dev', home: true, title: 'Floe', line: 'AI에게 코드를 맡기는 사람이 끝까지 만들게 돕는 데스크톱 앱', value: 'AI 코딩을 하다 중간에 멈추는 사람이 끝까지 가게 돕습니다', meta: '팀장 · 총괄 · AI 연동 (5인 팀)', href: '/work/floe/', img: '/assets/img/floe-workspace-800.webp', srcset: '/assets/img/floe-workspace-800.webp 800w, /assets/img/floe-workspace-1600.webp 1600w', w: 1600, h: 955, alt: 'Floe 작업실 화면. 3단계 할 일 칸들과 플로로가 단계를 알려 주는 남색 판' },
  { id: 'dotci', anchor: 'dotci', kind: 'dev', home: true, title: 'DOTCI', line: '캠퍼스 장소에 도착하면 선배의 쪽지가 열리는 신입생용 웹', value: '신입생이 낯선 캠퍼스를 장소마다 선배의 쪽지로 알게 됩니다', meta: '시스템 QA · 시각 디자인 · 발표 (3인 팀)', href: '/work/dotci/', pair: [['/assets/img/dotci-map.webp', 'DOTCI 지도 화면. 캠퍼스 건물마다 쪽지 수가 붙은 점'], ['/assets/img/dotci-opened.webp', 'DOTCI에서 우송도서관 쪽지를 연 화면']], w: 540, h: 1169 },
  { id: 'mini', anchor: 'minimall', kind: 'dev', home: true, title: 'MiniMall', line: '바이브코딩으로 만들면 어떤 문제가 생기는지 실습하는 수업용 쇼핑몰', value: '바이브코딩으로 만든 쇼핑몰에서 어떤 문제가 생기는지 직접 실습합니다', meta: '발표 덱 · 대본, 사용자 쪽 점검 · 팀 시험 110개 통과', href: '/work/minimall/', img: '/assets/img/minimall-products-720.webp', srcset: '/assets/img/minimall-products-720.webp 720w, /assets/img/minimall-products-1440.webp 1440w', w: 1440, h: 900, alt: 'MiniMall 상품 목록. 검색 칸 아래 전체 상품 4' },
  { id: 'g-final', kind: 'graphic', home: true, title: '결승 포스터', line: 'THE GRAND FINAL', meta: '경상롤드컵 제1회 · 2022.12.07', img: '/assets/img/d-final-600.webp', big: '/assets/img/d-final-1200.webp', w: 600, h: 600, bw: 1200, bh: 1200, alt: '결승 포스터. 구겨진 검은 종이 위 위아래로 붉고 푸른 빛, 가운데 경상롤드컵 THE GRAND FINAL, 아래 GAME DAY 2022. 12. 07' },
  { id: 'g-offline', kind: 'graphic', home: true, design: false, title: '결승 화면 OFFLINE', line: 'VICTORY · MVP · WIN', meta: '경상롤드컵 제1회 · 2022.12.07', img: '/assets/img/d-offline-640.webp', big: '/assets/img/d-offline-1280.webp', w: 640, h: 360, bw: 1280, bh: 720, alt: '결승 날 방송 화면. 검은 종이 위에 흰 OFF와 테두리만 남은 LINE, 오른쪽에 노란 붓글씨 VICTORY · MVP · WIN' },
  { id: 'g-vs', kind: 'graphic', home: false, title: '방송 화면 1 VS 1', line: '대회 방송의 1 대 1 점수 화면', meta: '경상롤드컵 제1회 · 2022.10.22 – 23', img: '/assets/img/d-vs-640.webp', big: '/assets/img/d-vs-1280.webp', w: 640, h: 360, bw: 1280, bh: 720, alt: '대회 방송 화면. 푸른 성과 구름 위에 2022 경상롤드컵, 날짜, 가운데 1 VS 1 점수 띠' },
  { id: 'g-players', kind: 'graphic', home: false, title: '선수 소개 화면', line: '팀마다 선수 다섯을 자리와 함께 소개하는 방송 화면', meta: '경상롤드컵 제1회 · 2022', img: '/assets/img/d-players-640.webp', big: '/assets/img/d-players-1280.webp', w: 640, h: 360, bw: 1280, bh: 720, alt: '선수 소개 방송 화면. 밤하늘 위에 팀 이름 4 PLATINUM 1 SILBER, 금테 카드 다섯 아래에 TOP · JUG · MID · ADC · SUP. 선수 얼굴 · 이름 · 번호와 담당 선생님 이름은 모자이크로 가렸다' },
  { id: 'g-recruit', kind: 'graphic', home: false, title: '참가 모집 포스터', line: 'e-스포츠 대회 참가 모집', meta: '경상롤드컵 제1회 · 2022.10.22 – 23', img: '/assets/img/d-recruit-top.webp', big: '/assets/img/d-recruit-top.webp', w: 905, h: 640, alt: '참가 모집 포스터의 윗부분. 제1회 경상고등학교장배 e-스포츠 대회, 2022 경상롤드컵, 2022. 10. 22~23. 오전 9시, 총상금 100만원' },
  { id: 'v-school', kind: 'video', home: true, title: '2022 경상고등학교 홍보영상', yt: 'yNg7zA8J87Q', img: '/assets/img/v-school.webp', w: 960, h: 540 },
  { id: 'v-2022', kind: 'video', home: true, title: '2022 경상롤드컵 오프닝 영상', yt: '_aXdBsvoTng', img: '/assets/img/v-grand.webp', w: 960, h: 540 },
  { id: 'v-2021', kind: 'video', home: false, title: '2021 경상롤드컵 오프닝 영상', yt: 'EtVj5oIbZZI', img: '/assets/img/v-2021.webp', w: 480, h: 270 },
  { id: 'v-switch', kind: 'video', home: false, title: '중학생 대상 경상롤드컵 화면 전환 영상', yt: 'nos82iFOXSo', img: '/assets/img/v-fight.webp', w: 960, h: 540 },
  { id: 'v-2020', kind: 'video', home: false, title: '2020 경상롤드컵 오프닝 영상', yt: '6teR3wVCxOE', img: '/assets/img/v-2020.webp', w: 480, h: 270 },
  // 게임 채널 편집(2026.02 – 08): 작품 쪽이 있는 영상. 그림은 없다(친구 얼굴이 나오는 썸네일은 쓰지 않는다).
  // links: 작품 쪽 "직접 열어 보기"가 이 한 곳에서 그린다. 빈 주소는 화면에 내보내지 않는다(인스타그램 주소는 아직 없음).
  { id: 'v-koreaming', kind: 'video', home: true, title: '게임 채널 코리밍 편집', line: '친구의 게임 영상을 받아 편집하고 유튜브 · 인스타그램 두 채널을 운영', value: '내 편집과 기획이 실제 시청자에게 통하는지 6개월 동안 재 봤습니다', basis: '숏츠 전략을 세우고 조회수로 결과를 잰다 · 업로드 요일과 시간을 정해 지킨다', meta: '편집 · 채널 운영 · 2026.02 – 08', href: '/work/koreaming/', links: [{ name: '유튜브 채널', label: '코리밍 · youtube.com/@koreaming', url: 'https://www.youtube.com/@koreaming' }, { name: '인스타그램', label: '코리밍', url: '' }] },
  // 썸네일에 사람 얼굴이 또렷해 재생 표시 판으로 둔다
  { id: 'v-exam', kind: 'video', home: false, title: '수능응원 영상', yt: 'ze45Ppr12w0' },
  { id: 'v-grad', kind: 'video', home: false, title: '졸업영상', yt: 'Wp5Izk2OVQ8' },
];
window.KINDS = { dev: '개발', graphic: '그래픽', video: '영상' };

// 수상 목록 — 한 줄이 상 하나. 첫 장의 "수상"과 작품 쪽(상태 칸 · 결과 머리)이 이 한 곳에서 그린다.
// scope: in = 교내상(우송대학교가 연 대회) · out = 대외수상(다른 기관 · 지역 · 대학이 연 대회). work는 위 WORKS의 id(작품 쪽이 없는 프로젝트는 title로 이름만 적는다).
// 결과가 나오지 않은 대회는 넣지 않는다. 상장 그림은 싣지 않는다(개인 정보가 있을 수 있음).
window.AWARDS = [
  { scope: 'in', rank: '1위', name: '2026 비교과 연계 창의융합 협력학습 경진대회', host: '우송대학교', date: '2026-11-06', work: 'dotci' },
  { scope: 'in', rank: '2위', name: '2026년도 제2회 AI·SW 창업아이디어 경진대회', host: '우송대학교', date: '2026-11-27', work: 'pelova', title: 'PELOVA' },
  { scope: 'in', rank: '2위', name: '2026년도 하반기 SW중심대학 오픈소스 AI·SW활용 경진대회', host: '우송대학교', date: '2026-12-04', work: 'dotci', id: 'dotci-oss' },
  { scope: 'in', rank: '우수상', name: '2026학년도 학습법 경진대회', host: '우송대학교', date: '2026-12', work: 'archi' },
  { scope: 'out', rank: '본선 우수상(한남대 HUSS 사업단장상)', name: '2026 대전 창업 One 클럽 AI 바이브코딩 아이디어 경진대회', host: '한남대학교 HUSS 사업단', date: '2026-11-12', work: 'floe' },
];
window.AWARD_SCOPES = { in: '교내상', out: '대외수상' };
