/*! archi-board engine v1.8.1 — 무한 보드 위에 ArchiMate 창 · 객체 지도 · 데이터 지도 · 순서도를 그린다.
 * 1.2: 처음 보는 사람용 한 장 그림(layout 'view')과 '처음 보는 사람 / 만드는 사람' 전환.
 * 1.3: 유저 스토리(story)와 첫 화면 플로팅 투어 배너 · 발표(슬라이드) 모드 · 조작 코치마크.
 * 1.4: 보드 위에 판단 차트를 직접 그리는 창(layout 'insight') · 값을 만든 순서(기준 → 값 → 근거 → 그림) 표시.
 * 1.5: 시간 창(layout 'time')을 간트로 — 시기는 위 가로축, 일은 그 칸 아래 막대(span으로 여러 시기), who마다 줄. 상태는 '끝 · 하는 중 · 할 일'.
 * 1.6: 요구(requirement) 상자 — 번호 · 기능/비기능 · 인수 기준 · 확인 방법 · 시험. "바뀌면 다시 볼 곳" 비추기(영향)와 바뀐 상자 표시(ch).
 * 1.7: 상자의 보고서(rep) — 옆 칸에 설명글 → 그림 → 표준 꼴의 표(요구 · 순서도 · 객체 · 데이터에서 저절로) → 원본. 그림은 밝은 판 · 어두운 판. 비추지 않는 것은 색만 빼고, 발표 중에는 지금 창만 · 이름 24px · 설명 18px 아래로 작아지지 않는다. 어두운 화면의 층 색을 한 단 밝게.
 *      객체 안(parts · links · ports) — 객체를 누르면 안쪽 부품 · 가진 것 · 하는 일 · 이어진 것 · 원본, 부품을 누르면 한 단계 더. 상자를 누르면 see가 가리키는 것의 설명을, 설명이 없으면 저절로 만든 표를 보인다.
 * 1.8: 위 띠를 없애고 네 귀퉁이로 — 보드가 화면을 다 쓴다. 왼쪽 위 이름 · 오른쪽 위 더 보기 · 왼쪽 아래 작은 지도(누르면 창 고르기: 보드의 실제 자리 지도 + 번호가 같은 목록) · 오른쪽 아래 전체 보기 · 확대 · 흐름 따라가기.
 *      창 칩 줄 · 가운데 단추 줄 · 아래 안내 배너는 없어졌다(하는 일은 그대로: 발표 모드 · 읽는 법 · 판단 · 순서 · 보는 쪽은 더 보기에, 안내는 한 번만 뜨는 말풍선으로). Shift + ← → · PageUp · PageDown으로 앞 · 다음 창.
 *      사이트가 제 것을 싣는 칸 ArchiBoard.slot('brand' | 'menu-top' | 'menu-end') · closeMenu() · step(±1). 보드 내용 파일은 고칠 것이 없다.
 *      지나온 길 — 상자 · 창 · 객체 · 데이터 · 영향 보기를 누르면 브라우저 기록에 한 칸씩 남아 뒤로 · 앞으로(Alt + ← → · ⌫ · 옆 칸 머리의 ←)로 오간다. 확대 · 자리 · 보는 쪽도 함께 돌아온다.
 *      주소의 #(#go=상자 · #fr=창 · #obj=객체 …)로 새로 고치거나 보낸 주소에서도 그 자리가 열리고, 더 보기의 '처음 자리로'는 처음 열었을 때 보던 곳으로 한 번에 간다.
 *      다른 화면 틀(engine/v2) 안에서 열릴 때 쓰는 문 — ArchiBoard.chrome(false)는 네 귀퉁이를 감추고, ArchiBoard.path(host)는 지나온 길을 틀의 기록에 넘긴다. zoom(배율)은 가운데를 잡고 확대한다.
 * 데이터는 window.BOARD (board-data.js)에서 읽는다. 형식: https://github.com/gamercross/archi-board/blob/main/skills/archi-board/references/data-format.md
 * MIT License */
(() => {
'use strict';
const VERSION = '1.8.1';
/* 가볍게 여는 쪽(1.8.1) — 첫 화면에 안 쓰는 것을 나중에 받는 쪽이 엔진보다 먼저 window.ARCHI_LIGHT를 채운다: {img: {'보드에 적힌 그림 길': [받을 주소, 폭, 높이]}, dia: '그리개 주소', fonts: true}.
   없으면(엔진만 부르는 보드 · 묶은 한 파일) 아래 어느 것도 하지 않고 전과 똑같이 연다. */
const LIGHT = window.ARCHI_LIGHT || null;
const fontAll = () => { // 글꼴은 나중에 와도 된다 — 스크립트로 붙인 <link>는 화면 그리기를 막지 않는다. 오기 전에는 시스템 글꼴로 보인다
  if (document.getElementById('abFont')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'abFont';
  l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap';
  l.onload = l.onerror = () => { l.dataset.done = '1'; }; document.head.append(l);
};
const SEEN = !!(LIGHT && LIGHT.fonts && window.FontFace && document.fonts && window.fetch); // 보이는 글자의 글꼴만 받는다(아래 "글꼴은 보이는 만큼")
if (!SEEN) fontAll();
if (!window.BOARD) { document.body.insertAdjacentHTML('afterbegin', `<p style="padding:24px;font:16px system-ui">board-data.js를 board.js보다 먼저 불러 window.BOARD를 채워 주세요.</p>`); return; }
/* ───────── 말(한국어 · 영어) ─────────
   엔진이 붙이는 글은 코드에는 한국어로 적고 tr로 감싼다. 한국어로 볼 때는 적힌 그대로 나오고, 영어로 볼 때는 아래 표에서 찾는다(열쇠 = 한국어 글귀, 사이에 낀 값은 {}).
   영어 쪽의 {0}은 첫 값, {0|box|boxes}는 첫 값이 1이면 앞 · 아니면 뒤 낱말이다. 글을 고치거나 더하면 표도 같이 고친다 — tools/test-english.mjs가 빠진 줄 · 안 쓰는 줄을 찾는다.
   보드의 글은 여기 없다. 보드마다 글 표(BOARD.texts = {en: 'board-text.en.js'})를 따로 두고, 그 말로 볼 때만 받는다. */
const MODEL_EN = {
  st: {done: 'Done', part: 'Partial', todo: 'Missing', cand: 'Candidate', gone: 'Dropped'},
  wp: {done: 'Done', part: 'In progress', todo: 'To do', cand: 'Candidate', gone: 'Dropped'},
  plateau: {done: 'Past', part: 'Now', todo: 'Later', cand: 'Candidate', gone: 'Dropped'},
  insights: {heatmap: 'Heatmap', bar: 'Bar chart', sankey: 'Sankey'},
  rkind: {func: 'Functional', nonfunc: 'Non-functional'},
  rver: {test: 'Test', inspection: 'Inspection', analysis: 'Analysis', demonstration: 'Demonstration'},
  layers: {mot: 'Motivation', str: 'Strategy', bus: 'Business', app: 'Application', tec: 'Technology', imp: 'Implementation', seq: 'Steps'},
  rels: {realization: 'realizes', serving: 'serves', assignment: 'is assigned to', access: 'reads · writes', flow: 'passes to', triggering: 'leads to', influence: 'influences', composition: 'contains', aggregation: 'groups', association: 'relates to'}
};
const TEXT_EN = {
  '[archi-board] 데이터 형식 {}은 이 엔진(v{})과 다릅니다. engine/v{}/를 쓰세요.': '[archi-board] Data format {0} does not match this engine (v{1}). Use engine/v{2}/.',
  '다이어그램을 못 그렸다': 'Could not draw the diagram',
  '보냄 {}': 'sends {0}',
  '받음 {}': 'receives {0}',
  '안에서 {}': 'internal {0}',
  '쓴다': 'writes',
  '읽는다': 'reads',
  '거친다': 'passes through',
  '누구를 위한 보기': 'Who this view is for',
  '처음 보는 사람': 'Newcomers',
  '만드는 사람': 'Builders',
  '더 보기': 'More',
  '작업 보드. 끌어서 움직이고, Ctrl 또는 ⌘와 휠로 확대합니다.': 'Board. Drag to move, Ctrl or ⌘ + wheel to zoom.',
  '창 고르기': 'Frames',
  '지나온 길': 'Your path',
  '처음 자리': 'Start',
  '처음 자리로': 'Back to start',
  '처음 열었을 때 보던 곳으로': 'Where you were when the board opened',
  '뒤로 · {}': 'Back · {0}',
  '지나온 길 모두 보기 · {}칸 더': 'Show your whole path · {0} more',
  '전체 보기': 'Fit all',
  '축소': 'Zoom out',
  '확대': 'Zoom in',
  '흐름 따라가기': 'Guided tour',
  '따라가기': 'Tour',
  '처음이라면 여기부터. 핵심 흐름을 차례로 짚어 줍니다': 'New here? Start with this. It walks you through the main flow in order',
  '안내 닫기': 'Close this tip',
  '닫기': 'Close',
  '순서도에서 보기': 'Show in flowchart',
  '자동으로 넘기기': 'Auto-advance',
  '이전': 'Back',
  '다음': 'Next',
  '그림을 못 받았다': 'Could not load the picture',
  '읽는 법': 'How to read',
  '상자 색 (층)': 'Box colors (layers)',
  '상자 모양': 'Box shapes',
  '상태': 'Status',
  '선 (관계)': 'Lines (relations)',
  '순서 (창 안의 유즈케이스)': 'Steps (use cases inside a frame)',
  '객체 지도': 'Object map',
  '데이터 지도': 'Data map',
  '보드를 보는 법': 'How to read the board',
  '보드 위의 창 하나가 일 하나다. <b>창이 클수록 중심</b>이고, 파란 테두리 창이 메인 흐름이다. 멀리서는 창 이름과 진행 막대만, 가까이 가면 창 안의 ArchiMate 상자가 보인다. 창 사이의 움직이는 선은 일이 넘어가는 방향이다. 상자를 누르면 이어진 상자가 다른 창에 있어도 함께 켜진다.': 'Each frame on the board is one piece of work. <b>The bigger the frame, the more central it is</b>, and the frame with a blue border is the main flow. From far away you see only frame names and progress bars; come closer and the ArchiMate boxes inside appear. The moving lines between frames show which way work is handed over. Click a box and everything linked to it lights up, even in other frames.',
  '창 아래의 <b>순서</b> 칸은 사람과 앱 사이를 어떤 차례로 오가는지(유즈케이스)다. 세로 줄 하나가 사람이나 앱 하나이고, 위에서 아래로 시간이 흐른다. <b>▶ 따라가기</b>를 누르면 한 칸씩 짚어 준다.': 'The <b>steps</b> area at the bottom of a frame shows the order in which people and apps talk to each other (a use case). Each vertical line is one person or app, and time runs from top to bottom. Press <b>▶ Tour</b> to go through it one step at a time.',
  '<b>객체 지도</b>는 프로그램을 이루는 부품 하나를 카드 하나로 그린 것이다. 카드를 누르면 맡은 일 · 안에서 도는 순서 · 실패할 때 · 고칠 때 볼 파일이 나온다. 카드 안의 작은 순서도를 누르면 카드 사이로 점이 움직이며 따라간다.': 'The <b>object map</b> draws each part of the program as one card. Click a card to see its job, how it runs inside, what happens when it fails, and which files to open when you change it. Click a small flowchart inside a card and a dot moves between the cards to walk you through it.',
  '<b>데이터 지도</b>는 데이터가 놓이는 곳과, 데이터마다 어느 부품이 쓰고(→) 읽는지(←)를 카드로 그린 것이다. 카드를 누르면 모양 · 한도 · 언제 사라지나 · 남기지 않는 것 · 바꿀 때 같이 고칠 곳이 나온다.': 'The <b>data map</b> shows where data lives, and for each piece of data which parts write it (→) and read it (←). Click a card to see its shape, its limits, when it goes away, what is not kept, and what else to change with it.',
  '끌어서 이동 · Ctrl/⌘ + 휠 확대 · 상자를 누르면 상세 설명': 'Drag to move · Ctrl/⌘ + wheel to zoom · click a box for details',
  '발표 모드 제어': 'Presentation controls',
  '발표 끝내기 (Esc)': 'End presentation (Esc)',
  '발표': '',
  '끝내기': 'End',
  '화면 크게 보기': 'Enlarged view',
  '창을 누르면 그 창으로, 빈 곳을 누르면 그 자리로 간다. Shift + ← →는 앞 · 다음 창': 'Click a frame to go there, or an empty spot to move there. Shift + ← → for the previous · next frame',
  '보기': 'View',
  '발표 모드': 'Presentation mode',
  '창을 한 장씩 넘긴다': 'One frame at a time',
  '모든 창을 한 화면에': 'Every frame on one screen',
  '색 · 모양 · 선의 뜻': 'What colors · shapes · lines mean',
  '크기': 'Zoom',
  '작게': 'Smaller',
  '크게': 'Larger',
  '판단 · 차트': 'Judgments · charts',
  '보드에서 센 값': 'Values counted from the board',
  '순서 · 앱': 'Steps · apps',
  '유즈케이스와 앱 화면': 'Use cases and app screens',
  '언어 · Language': 'Language',
  '왜': 'Why',
  '할 수 있게 되는 것': 'What becomes possible',
  '만드는 순서': 'Build order',
  '누가 쓰나': 'Who uses it',
  '받는 도움': 'Help people get',
  '하는 일': 'What it does',
  '프로그램이 하는 일': 'What the application does',
  '프로그램': 'Application',
  '남는 것': 'Outputs',
  '바탕 기술': 'Technology',
  '돌아가는 곳': 'Where it runs',
  '칸': 'cell',
  '항목': 'item',
  '흐름': 'flow',
  '이 값을 만든 순서': 'How these values were made',
  '기준을 먼저 쓴다': 'Write the rubric first',
  '{}줄': '{0} {0|line|lines}',
  '기준이 없다': 'No rubric',
  '해당 없음': 'Not needed',
  '값을 매긴다': 'Assign the values',
  ' — 범위나 칸 수가 맞지 않다': ' — out of range, or the wrong number of cells',
  '값이 없다': 'No values',
  '근거를 단다': 'Attach evidence',
  '근거 {}개': '{0} {0|source|sources}',
  '칸마다 {}곳': 'notes on {0} {0|cell|cells}',
  '근거가 없다': 'No evidence',
  '그린다': 'Draw it',
  '외 {}개 — "패널에서 크게 보기"에서': '{0} more — see "Open larger in panel"',
  '값의 기준': 'Rubric',
  '칸마다 붙은 근거': 'Evidence per cell',
  '근거 · 코드 위치': 'Evidence · place in code',
  '근거가 적혀 있지 않다 — 코드로 확인하기 전에는 믿지 않는다.': 'No evidence is written down. Don\'t trust it until you have checked the code.',
  '패널에서 크게 보기': 'Open larger in panel',
  '그 밖': 'Other',
  '일부': 'Partial',
  '아직': 'Not yet',
  '후보': 'Candidate',
  '뺌': 'Dropped',
  '바뀜': 'Changed',
  '유즈케이스 · {}칸': 'Use case · {0} {0|step|steps}',
  '이야기로 따라가기': 'Follow as a story',
  '{} 크게 보기': 'Enlarge {0}',
  '움직이면 이렇게 보인다': 'What it looks like in motion',
  '프론트 — 이어진 기능': 'Front end — connected features',
  '백엔드 — 뒤에서 도는 길': 'Back end — what runs behind it',
  '메모': 'Notes',
  '한 줄로 적는다': 'Write one line',
  '{}에 {}': '{1} on {0}',
  '더하기': 'Add',
  '불러오는 중…': 'Loading…',
  '{} / {} 끝냄': '{0} / {1} done',
  '지우기': 'Delete',
  '끝냄': 'Done',
  'claude.ai에서 열면 여기에 적을 수 있다.': 'Open this on claude.ai to write here.',
  '아직 적은 것이 없다. 한 줄로 적고 더하기를 누른다.': 'Nothing here yet. Write one line and press Add.',
  '읽기만 할 수 있다.': 'Read only.',
  '적은 것을 불러오지 못했다. 다시 열어 본다.': 'Could not load the notes. Open the page again.',
  '이 보드에 적을 권한이 없다. 읽기만 할 수 있다.': 'You can\'t write on this board. Read only.',
  '저장하지 못했다. 잠시 뒤 다시 누른다.': 'Could not save. Try again in a moment.',
  '지우지 못했다. 잠시 뒤 다시 누른다.': 'Could not delete. Try again in a moment.',
  '바꾸지 못했다. 잠시 뒤 다시 누른다.': 'Could not change it. Try again in a moment.',
  '카드 {}': 'Cards {0}',
  '{}번 · {}': '{0}× · {1}',
  '받는 일 · {}': 'Takes requests · {0}',
  '가진 것': 'What it holds',
  '나오는 순서도 · {}': 'Flowcharts it appears in · {0}',
  '{} · {} — 누르면 이 순서의 이야기가 열린다': '{0} · {1} — click to open this as a story',
  '순서도에는 나오지 않는다. 선은 코드에서 이어지는 길이다.': 'Not in any flowchart. Its lines are links found in the code.',
  '순서도 {} · 받는 일 {}': 'Flowcharts {0} · requests {1}',
  '사람': 'Person',
  '한 줄 흐름': 'One-line flow',
  '칸을 누르면 그 칸이 쓰고 읽는 데이터가 켜진다': 'Click a step to light up the data it writes and reads',
  '{} · {}: 보냄 {} · 받음 {} · 안에서 {}': '{0} · {1}: sends {2} · receives {3} · internal {4}',
  '더 보기 · {}개 항목': 'More · {0} {0|section|sections}',
  '모두 보기 · {}줄': 'Show all · {0} {0|row|rows}',
  '접기': 'Collapse',
  '번호': 'Number',
  '종류': 'Kind',
  '{} 요구': '{0} requirement',
  '인수 기준': 'Acceptance criteria',
  '확인 방법': 'Verification method',
  '요구': 'Requirement',
  '이 요구를 확인하는 시험 · {}': 'Tests that verify this requirement · {0}',
  '이 요구를 채우는 상자 · {}': 'Boxes that fulfill this requirement · {0}',
  '아직 이 요구를 채우는 상자가 없다 — 채우는 상자에서 이 요구로 realization 선을 잇는다.': 'No box fulfills this requirement yet. Link one to it with a realization line.',
  '이 요구가 바뀌면': 'If this requirement changes',
  '이것이 바뀌면': 'If this changes',
  '— 다시 볼 곳 비추기': '— highlight what to recheck',
  '상자 · 객체 · 데이터 · 순서도 · 시험': 'Boxes · objects · data · flowcharts · tests',
  '요구사항 명세': 'Requirement specification',
  'ISO/IEC/IEEE 29148의 요구 항목(번호 · 까닭 · 확인 방법)을 따른다': 'Follows the requirement items of ISO/IEC/IEEE 29148 (number · rationale · verification)',
  '유스케이스 설명': 'Use case description',
  'UML 유스케이스(ISO/IEC 19505)를 글로 푼 표': 'A UML use case (ISO/IEC 19505) written out as a table',
  '액터': 'Actor',
  'UML 액터(ISO/IEC 19505): 시스템 밖에서 시스템을 쓰는 역할': 'UML actor (ISO/IEC 19505): a role outside the system that uses it',
  '순서 표': 'Sequence table',
  'UML 시퀀스 다이어그램(ISO/IEC 19505)의 메시지를 차례대로 적은 표': 'The messages of a UML sequence diagram (ISO/IEC 19505), in order',
  '상태 표': 'State table',
  'UML 상태 다이어그램(ISO/IEC 19505)의 전이를 적은 표': 'The transitions of a UML state machine diagram (ISO/IEC 19505)',
  '클래스 표': 'Class table',
  'UML 클래스 다이어그램(ISO/IEC 19505)의 클래스와 다중도를 적은 표': 'The classes and multiplicities of a UML class diagram (ISO/IEC 19505)',
  'CRC 카드': 'CRC card',
  '클래스 하나의 책임(Responsibility)과 협력(Collaborator)을 적는 카드': 'A card for one class: its responsibilities and collaborators',
  '층과 맡은 일': 'Layers and their jobs',
  'ArchiMate(The Open Group)의 층으로 나눈다': 'Split by the layers of ArchiMate (The Open Group)',
  '테이블 정의': 'Table definition',
  '데이터 사전: 필드 · 뜻 · 쓰는 곳': 'Data dictionary: field · meaning · where it is used',
  '화면 설명': 'Screen description',
  '보이는 것(가시성)과 누르면 되는 것(피드백)': 'What you see (visibility) and what happens on a click (feedback)',
  '확인 기록': 'Verification record',
  '요구마다 정한 확인 방법으로 본 것': 'Checked with the method set for each requirement',
  '받는 것에서 넘기는 것까지 한 칸': 'One step, from what it gets to what it hands over',
  '갈림길': 'Branches',
  '답에 따라 가는 곳': 'Where each answer leads',
  '하지 말 것': 'Don\'ts',
  '까닭과 어겼을 때': 'Why, and what happens if you do',
  '정한 까닭': 'Why we decided this',
  '불편했던 것에서 정한 것까지': 'From the pain point to the decision',
  '놓인 자리': 'Where it lives',
  '무엇이 있고 누가 손대나': 'What is there and who changes it',
  '묻는 것과 답': 'Questions and answers',
  '밖에서 정한 항목과 답하는 칸': 'Items set by others, and the cell that answers each',
  '만든 단계': 'Build stages',
  '그때 들어간 것과 까닭': 'What went in at each stage, and why',
  '알아 둘 것': 'Good to know',
  '차례': 'Step',
  '보내는 쪽 → 받는 쪽': 'From → to',
  '조건': 'Condition',
  '지금 상태': 'Current state',
  '일어난 일': 'Event',
  '다음 상태': 'Next state',
  '클래스': 'Class',
  '이어진 것': 'Connections',
  ' 대 ': ' to ',
  '{}의 한 종류': 'a kind of {0}',
  '잇는다': 'links to',
  '시작': 'Start',
  '보던 쪽(H)': 'Last side (H)',
  '끝': 'End',
  '{}적 요구': '{0} requirement',
  '불편했던 것': 'Pain point',
  '나온 기능': 'Resulting functions',
  '채우는 상자': 'Boxes that fulfill it',
  '이름': 'Name',
  '주 액터': 'Primary actor',
  '포함 관계': 'Includes',
  '기본 흐름': 'Basic flow',
  '갈래': 'Branches',
  '끝나면': 'Afterwards',
  '안 될 때': 'When it fails',
  '역할': 'Role',
  '하고 싶은 일': 'What they want to do',
  '쓰는 기능': 'Functions they use',
  '만나는 화면': 'Screens they meet',
  '나오는 순서': 'Flows it appears in',
  '설명': 'Description',
  '나오는 유스케이스': 'Use cases it appears in',
  '책임': 'Responsibilities',
  '협력': 'Collaborators',
  '속성': 'Attributes',
  '관계': 'Relations',
  '무엇': 'What',
  '필드': 'Fields',
  '쓰는 곳': 'Written by',
  '읽는 곳': 'Read by',
  '한도': 'Limits',
  '사라지는 때': 'When it goes away',
  '표': 'Table',
  '되풀이': 'repeat',
  '되풀이: {}': 'repeat: {0}',
  '스스로': 'self',
  '응답': 'reply',
  '요청': 'request',
  '순서도에서 이 칸 켜기': 'Light up this step in the flowchart',
  '유스케이스': 'Use case',
  '액티비티': 'Activity',
  '시퀀스': 'Sequence',
  '커뮤니케이션': 'Communication',
  '자료 흐름도': 'Data flow',
  '컴포넌트': 'Component',
  '안쪽 구조': 'Inner structure',
  '배치': 'Deployment',
  '패키지': 'Package',
  '객체': 'Objects',
  '그림': 'Picture',
  '왜 · 어떻게': 'Why · how',
  '그림 고르기': 'Choose a picture',
  '원본 열기': 'Open source',
  '원본': 'Source',
  '다시 볼 곳 비추기 · 들어 있는 창 · 연결': 'What to recheck · its frame · connections',
  '아래를 다시 본다. 보드에서 밝게 남은 곳이 그 자리다.': 'recheck the places below. They are the ones still bright on the board.',
  '바로 이어진 상자': 'Directly linked boxes',
  '한 번 더 건너 이어진 상자': 'Boxes one link further',
  '데이터': 'Data',
  '순서도': 'Flowcharts',
  '시험 파일': 'Test files',
  '코드 · 파일': 'Code · files',
  '이어진 상자가 없다 — 선(relations)을 이으면 바뀔 때 흔들리는 곳이 보인다.': 'No linked boxes. Add lines (relations) to see what a change would affect.',
  '바뀌면 다시 볼 곳': 'What to recheck after a change',
  '바뀐 상자': 'Changed boxes',
  '보드 전체': 'Whole board',
  '바뀐 상자에는 \'바뀜\' 표시가 붙는다. 누르면 언제 무엇이 바뀌었는지와 그때 다시 볼 곳이 나온다.': 'Changed boxes carry a \'Changed\' tag. Click one to see when and what changed, and what to recheck.',
  '언제': 'When',
  '누가': 'Who',
  '코드 · 파일 위치': 'Code · file location',
  '이 단계가 들어 있는 일': 'The work this step belongs to',
  '만드는 사람 쪽에서 자세히 보기': 'See details on the builders\' side',
  '객체 지도에서 자세히 보기': 'See details on the object map',
  '들어 있는 창': 'In this frame',
  '이것에서 나가는 연결': 'Outgoing connections',
  '이 상자가 나오는 순서': 'Flows this box appears in',
  '이 상자가 오가는 방향 모두 보기': 'See everything this box sends and receives',
  '이 상자가 보이는 화면': 'Screens that show this box',
  '이 일을 실제로 돌리는 순서': 'Flows that carry out this work',
  '이것으로 들어오는 연결': 'Incoming connections',
  '{} · {} 층': '{0} · {1} layer',
  '{} · {} · {} 층': '{0} · {1} · {2} layer',
  '이 크기인 까닭': 'Why this size',
  '상태가 없는 원칙 · 목표만 있다': 'Only principles and goals here; they carry no status',
  '상태를 적은 상자가 없다': 'No box here has a status',
  '최근 한 일': 'Recent work',
  '바뀐 상자 · {}': 'Changed boxes · {0}',
  '바뀐 곳 모두 비추기': 'Highlight all changes',
  '{}칸': '{0} {0|step|steps}',
  '이 창 안의 순서': 'Flows in this frame',
  '유즈케이스 · 앱 목록 열기': 'Open the use case · app list',
  '이어진 창': 'Linked frames',
  '이 때에 든 일이 없다': 'Nothing planned for this period',
  '{} 층 · {}': '{0} layer · {1}',
  '{} 안에서': 'Inside {0}',
  ' (답)': ' (reply)',
  '처음부터': 'Start over',
  '객체 지도에서 보기': 'Show on object map',
  '이 상자가 유즈케이스마다 누구에게 보내고(→), 누구에게서 받고(←), 안에서 무엇을 하는지(⟳) 순서대로 모았다. 줄을 누르면 그 칸부터 따라간다.': 'For each use case, in order: what this box sends to others (→), receives from others (←) and does internally (⟳). Click a row to follow from that step.',
  '보드에서 이 상자 보기': 'Show this box on the board',
  '⟳ 안에서': '⟳ internal',
  '이 상자가 나오는 순서는 아직 없다.': 'This box is not in any flow yet.',
  '앱으로 보기 · 오가는 방향': 'By app · both directions',
  '창마다 아래쪽 "순서" 칸에 그 창의 일이 사람과 앱 사이를 어떤 차례로 오가는지 그렸다. ▶를 누르면 한 칸씩 따라간다. 앱을 고르면 그 앱이 보내고 받는 방향만 모아 본다.': 'The "steps" area at the bottom of each frame shows the order in which people and apps talk to each other. Press ▶ to follow it step by step. Pick an app to see only what it sends and receives.',
  '{} · {}칸': '{0} · {1} {1|step|steps}',
  '유즈케이스 {}': 'Use cases {0}',
  '유즈케이스 {} · 보냄 {} · 받음 {}': 'Use cases {0} · sends {1} · receives {2}',
  '앱으로 보기': 'By app',
  '앱 화면 {}': 'App screens {0}',
  '앱 × 유즈케이스 표로 가기': 'Go to the app × use case table',
  '앱 화면 창으로 가기': 'Go to the app screens frame',
  '창 안의 순서': 'Flows inside frames',
  '유즈케이스 · 앱': 'Use cases · apps',
  '나머지 {}개 보기': 'Show {0} more',
  '보낸다': 'sends',
  '받는다': 'receives',
  '이 객체가 보내는 곳 · {}': 'Sends to · {0}',
  '이 객체로 들어오는 곳 · {}': 'Receives from · {0}',
  '객체 · {}': 'Object · {0}',
  '왜 따로 있나': 'Why it is separate',
  '안에서 도는 순서': 'How it runs inside',
  '이 화면 안의 부분 · {}': 'Parts of this screen · {0}',
  '가진 것 · 기억하는 것': 'What it holds · remembers',
  '받는 입구 · {}': 'Entry points · {0}',
  '부르는 것': 'What it calls',
  '유즈케이스에서 맡는 일 · {}': 'Its part in use cases · {0}',
  '파란 세로 줄이 이 객체, 파란 화살표가 이 객체가 보내거나 받는 칸이다.': 'The blue vertical line is this object. Blue arrows are the steps it sends or receives.',
  '이야기로': 'As a story',
  '객체 지도에서 따라가기': 'Follow on object map',
  '순서도에서': 'In flowchart',
  '유즈케이스 설명': 'Use case details',
  '실패하거나 막을 때': 'When it fails or blocks',
  '꼭 지키는 약속': 'Rules it always keeps',
  '고칠 때 볼 것': 'What to check when changing it',
  '파일': 'Files',
  '이 객체가 움직이는 화면 · {}': 'Screens where this object runs · {0}',
  '보드의 상자': 'Box on the board',
  '언제 시작하나': 'When it starts',
  '끝나면 남는 것': 'What remains afterwards',
  '순서도에서 따라가기': 'Follow in flowchart',
  '나오는 객체 · {}': 'Objects involved · {0}',
  '칸 · {}': 'Steps · {0}',
  '이 순서가 보이는 화면': 'Screens that show this flow',
  '준다': 'gives',
  '{} 원본 열기': 'Open source of {0}',
  '안에 든 부품 {}개 · 누르면 그 안으로 들어간다': '{0} {0|part|parts} inside · click one to go in',
  '안쪽 구조(복합 구조 다이어그램) · 부품을 누르면 그 안으로 들어간다': 'Inner structure (composite structure diagram) · click a part to go in',
  '이어진 것: 왼쪽에서 들어오고 오른쪽으로 나간다 · 누르면 그 상자로 간다': 'Connections: in from the left, out to the right · click one to go to that box',
  '{} 안으로 들어가기': 'Go inside {0}',
  '나간다 →': 'out →',
  '→ 들어온다': '→ in',
  '들어 있는 곳': 'contained in',
  '안에 든 것': 'contains',
  '「{}」의 차례. 밝은 줄이 이 상자가 나오는 칸이다': 'Steps of “{0}”. The bright rows are the ones with this box',
  '선으로 이어진 상자와 그 뜻': 'Boxes linked by a line, and what the line means',
  '상대': 'With',
  '방향': 'Direction',
  '뜻': 'Meaning',
  '언제 {}': 'When: {0}',
  '누가 {}': 'Who: {0}',
  '{} 창 열기': 'Open frame: {0}',
  '안쪽 · {}': 'Inside · {0}',
  '속성 — 안에 들고 있는 값': 'Attributes: values it holds',
  '오퍼레이션 — 부르면 해 주는 일': 'Operations: what it does when called',
  '받는 것': 'Takes',
  '주는 것': 'Returns',
  '누구와 무엇을 주고받나': 'What it exchanges, and with whom',
  '주고받는 것': 'What is exchanged',
  '코드 위치': 'Location in code',
  '더 알아보기': 'Learn more',
  '왜 따로 있나 · 안에서 도는 순서 · 실패할 때 · 나오는 순서도': 'Why it is separate · how it runs · when it fails · its flowcharts',
  '이 상자가 이어진 곳': 'Where this box is connected',
  '한도 · 사라지는 때 · 바꿀 때': 'Limits · when it goes away · when you change it',
  '데이터 · {}': 'Data · {0}',
  '지금 들어온 길': 'Path so far',
  '사진': 'Picture',
  '{} · 누르면 닫힌다': '{0} · click to close',
  '순서도만 보기': 'Flowchart only',
  '유저 스토리 · {}장면': 'User story · {0} {0|scene|scenes}',
  '무엇을': 'What',
  '장면 · {}': 'Scenes · {0}',
  '▶ 이야기로 따라가기': '▶ Follow as a story',
  '장면 {} / {} · {}': 'Scene {0} / {1} · {2}',
  '사용자가 보는 것': 'What the user sees',
  '안에서 일어나는 일': 'What happens inside',
  '이 장면에서 안 되면': 'If this scene fails',
  '← 이전': '← Back',
  '← 처음': '← Start',
  '다음 · {}': 'Next · {0}',
  '끝 →': 'End →',
  '끝까지 건너뛰기 →': 'Skip to the end →',
  '장면 목록 · {}': 'All scenes · {0}',
  '장면 {} / {} · 끝': 'Scene {0} / {1} · end',
  '이야기가 끝났다': 'End of the story',
  '{}번 장면': 'Scene {0}',
  '이 이야기가 닿은 곳': 'What this story touched',
  '쓰고 읽은 데이터': 'Data written and read',
  '처음부터 다시': 'Start over',
  '다음 이야기 · {}': 'Next story · {0}',
  '모양 · 무엇이 들어 있나': 'Shape · what is in it',
  '거쳐 가는 곳': 'Passes through',
  '객체 지도에서 쓰는 곳 · 읽는 곳 보기': 'See writers · readers on the object map',
  '언제 사라지나': 'When it goes away',
  '남기지 않는 것': 'What is not kept',
  '바꿀 때 같이 고칠 것': 'What to change with it',
  '지켜보는 시험': 'Tests that watch it',
  '같은 곳의 다른 데이터': 'Other data in the same place',
  '이 칸의 부품': 'The part behind this step',
  '이 칸이 쓰고 읽는 데이터': 'Data this step writes and reads',
  '한 줄 흐름 · {} / {}': 'One-line flow · {0} / {1}',
  '이 자리인 까닭': 'Why it is here',
  '판단 · 차트 {}': 'Judgments · charts {0}',
  '그릴 흐름이 없다.': 'No flows to draw.',
  '흐름 목록 · {}': 'Flows · {0}',
  '근거 · {}': 'Evidence · {0}',
  '근거': 'Evidence',
  '근거가 적혀 있지 않다 — 이 값은 코드로 확인하기 전에는 믿지 않는다.': 'No evidence is written down. Don\'t trust this value until you have checked the code.',
  '관련': 'Related',
  '판단 · {}': 'Judgment · {0}',
  '코드를 보고 매긴 값이다. 값마다 근거가 붙고, 근거가 없으면 그렇게 표시한다.': 'These values were assigned by reading the code. Each carries its evidence, and missing evidence is marked.',
  '값 {}개': '{0} {0|value|values}',
  '쓰고 읽는 데이터 · {}': 'Data it writes and reads · {0}',
  '카드 하나가 객체 하나다. 카드 안의 작은 그림은 그 객체가 나오는 순서도이고, 파란 줄이 그 객체다. 카드 사이 선은 순서도에서 한쪽이 다른 쪽에게 보내는 화살표를 모아 센 것이라, 굵을수록 자주 오간다. 점선은 순서도에는 없지만 코드에서 이어지는 길이다.': 'Each card is one object. The small pictures inside are the flowcharts it appears in, and the blue line is that object. Lines between cards add up the arrows one side sends the other in the flowcharts: the thicker the line, the more often. Dashed lines are links found in the code but not in any flowchart.',
  '전체 여정 따라가기 · {}칸': 'Follow the whole journey · {0} {0|step|steps}',
  '따로': 'separate',
  '{}칸 · 객체 {}': '{0} {0|step|steps} · {1} {1|object|objects}',
  '여정 순서 · 유즈케이스 {}': 'Journey order · use cases {0}',
  '전체 여정': 'Whole journey',
  '발표 모드 · {} / {}': 'Presentation · {0} / {1}',
  '이전 창': 'Previous frame',
  '다음 창': 'Next frame',
  '멈추기': 'Pause',
  '상자 색': 'Box colors',
  '까닭 · 요구': 'Reasons · requirements',
  '할 수 있는 것': 'What it can do',
  '사람 · 하는 일': 'People · work',
  '실선 화살표': 'Solid arrow',
  '다음으로 이어지거나, 돕는다': 'Leads to the next step, or supports it',
  '점선 화살표': 'Dashed arrow',
  '이루거나, 넘겨주거나, 읽고 쓴다': 'Realizes, passes on, or reads and writes',
  '귀퉁이의 말': 'Corner tags',
  '일부 · 아직 · 후보 · 뺌. 없으면 다 된 것': 'Partial · Not yet · Candidate · Dropped. No tag means done',
  '없으면 다 된 것': 'No tag means done',
  '상자를 누르면': 'Click a box',
  '이어진 것만 밝게 남고 설명이 나온다': 'Only what it connects to stays bright, and details open',
  '움직이기': 'Move around',
  '끌면 옮기고, Ctrl(⌘) + 휠로 키운다. Shift + ← →는 앞 · 다음 창': 'Drag to move, Ctrl (⌘) + wheel to zoom. Shift + ← → for the previous · next frame',
  '이행의 단계': 'Implementation stage',
  '동기 (목표 · 원칙 · 제약)': 'Motivation (goals · principles · constraints)',
  '능력 · 프로세스 · 작업 묶음': 'Capabilities · processes · work packages',
  '서비스': 'Services',
  '행위자 · 구성요소 · 객체 · 노드': 'Actors · components · objects · nodes',
  '만들어서 돈다': 'Built and running',
  '일부만 있다': 'Partly there',
  '아직 없다 (점선)': 'Not there yet (dashed)',
  '후보, 정하지 않음 (점선)': 'Candidate, not decided (dashed)',
  '뺐다': 'Dropped',
  '창 사이로 일이 넘어감': 'Work passing between frames',
  '세로 줄: 사람이나 앱 하나': 'Vertical line: one person or app',
  '보낸다 (부탁 · 요청)': 'Sends (a request)',
  '돌려준다 (답)': 'Returns (a reply)',
  '그 앱 안에서 한다': 'Done inside that app',
  '아니요': 'No',
  '갈래: 그 경우에만 지나는 칸': 'Branch: a step taken only in that case',
  '움직이는 점: 순서가 흐르는 방향': 'Moving dot: the direction of the flow',
  '카드: 부품(객체) 하나': 'Card: one part (object)',
  '점선 칸: 같은 곳에서 도는 묶음': 'Dashed area: parts that run in the same place',
  '선: 순서도에서 보내는 횟수, 굵을수록 자주': 'Line: how often it sends; thicker means more',
  '점선: 순서도엔 없고 코드에서 이어짐': 'Dashed line: in the code, not in a flowchart',
  '카드 안 작은 순서도: 파란 줄이 이 객체': 'Small flowchart in a card: the blue line is this object',
  '따라가기 점: 보내는 쪽 → 받는 쪽': 'Tour dot: from sender to receiver',
  '점선 칸: 데이터가 놓이는 곳': 'Dashed area: where the data lives',
  '카드: 데이터 하나 (파랑은 화면 · 서버, 초록은 파일)': 'Card: one piece of data (blue: screen · server, green: file)',
  '이 데이터를 만들거나 바꾸는 부품': 'Parts that create or change this data',
  '이 데이터를 꺼내 쓰는 부품': 'Parts that read and use this data',
  '저장 전에 가리는 등, 지나가며 손대는 부품': 'Parts that touch it on the way, such as masking before saving',
  '프로그램이 아니라 사람이 직접 한다': 'Done by a person, not the program',
  '그 밖의 창': 'Other frames',
  '{}개': '{0} {0|frame|frames}'
};
// 어느 말로 볼까: 주소의 ?lang → 전에 고른 것 → 브라우저의 말(ko면 한국어, 아니면 영어) → 보드의 말. 글 표도 lang도 없는 보드는 늘 한국어이고 언어 단추가 없다
const LKEY = 'archi-board:lang', HERE = document.currentScript, SRC = HERE && HERE.src || '';
const BASE = window.BOARD.lang === 'en' ? 'en' : 'ko', FILES = Object(window.BOARD.texts), tableOf = k => Object(window.BOARD_TEXT)[k];
let LANGS = ['ko', 'en'].filter(k => k === BASE || FILES[k] || tableOf(k));
const wantLang = () => {
  const has = v => { const k = String(v || '').slice(0, 2).toLowerCase(); return LANGS.includes(k) ? k : ''; };
  let q = '', m = ''; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {} try { m = localStorage.getItem(LKEY); } catch (e) {}
  const n = navigator.language || '';
  return has(q) || has(m) || (n && has(/^ko\b/i.test(n) ? 'ko' : 'en')) || BASE;
};
// 말을 바꾼 뒤 다시 열렸을 때 이어 볼 자리 — 저장이 막힌 브라우저에서도 되게 방문 기록 칸(history.state)에 둔다
const KEPT = (() => { try { const v = history.state && history.state.abView; if (v) history.replaceState(history.state.abNav ? {abNav: history.state.abNav} : null, ''); return v || null; } catch (e) { return null; } })(); // 지나온 길 칸(abNav)은 남긴다

// 표를 주면 tr을 만든다 — tr`상자 ${n}개` · tr('상자'). 표가 없거나 줄이 없으면 적힌 그대로
const words = T => (s, ...v) => {
  const one = typeof s === 'string', t = T ? T[one ? s : s.join('{}')] : undefined;
  if (t === undefined) return one ? s : s.reduce((o, x, i) => o + v[i - 1] + x);
  return t.replace(/\{(\d)(?:\|([^|}]*)\|([^}]*))?\}/g, (_, i, a, b) => a === undefined ? v[i] : +v[i] === 1 ? a : b);
};

/* ───────── 글꼴은 보이는 만큼 (1.8.1 · 가볍게 여는 쪽에서만) ─────────
   IBM Plex는 굵기 하나에 한글 조각이 백 개라 첫 화면만 떠도 570KB를 받는다. 그래서 ① 첫 화면에 보이는 글자만 굵기마다 골라 받고(42KB) ② 처음 만지면 손을 떼고 보드가 멈춘 뒤에 이 보드에 나올 수 있는 나머지 글자를 받는다(한국어 214KB · 영어 61KB).
   글자 모양은 같다 — 같은 글꼴에서 그 글자만 잘라 준다. 받은 것은 모아서 한 번에, 만지는 중이면 손을 뗀 뒤에 넣는다(넣을 때마다 보이는 글을 다시 셈하므로).
   고정폭 글꼴은 코드가 보일 때 받는다. 첫 화면 글자나 나머지 글자를 못 받으면 전처럼 글꼴 파일을 통째로 부른다. 그 뒤에 더 부른 작은 묶음을 못 받으면 그 글자만 시스템 글꼴로 보인다. */
const FAM = {s: ['IBM Plex Sans KR', 'IBM+Plex+Sans+KR'], m: ['IBM Plex Mono', 'IBM+Plex+Mono']}, GOT = {}, BLANK = /[\p{Cc}\p{Cf}\p{Cs}]/u; // GOT: 글꼴 · 굵기마다 이미 부른 글자. BLANK: 모양이 없는 글자(낱말 잇기 U+2060 따위) — 이것만 부르면 글꼴 서버가 400으로 거절한다
const ASCII = String.fromCharCode(...Array(95).fill(0).map((_, i) => 32 + i)) + '\u00A0';
const faceOf = c => { const w = parseInt(c.fontWeight) || 400, m = /^["']?IBM Plex Mono/.test(c.fontFamily); return m ? 'm' + (w > 450 ? 500 : 400) : /^["']?IBM Plex Sans/.test(c.fontFamily) ? 's' + (w <= 450 ? 400 : w <= 500 ? 500 : w <= 600 ? 600 : 700) : ''; };
function seenText(root) { // 지금 화면에 보이는 글자를 글꼴 · 굵기로 나눠 모은다
  const out = {}, go = el => {
    const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden') return;
    if ((c.position === 'absolute' || c.position === 'fixed') && el.tagName !== 'svg') { // 선과 이름표를 그린 svg는 제 크기 밖까지 그린다 — 글자마다 본다
      const r = el.getBoundingClientRect(); if (r.width && r.height && (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight)) return; if (c.opacity === '0' && el.classList.contains('sum')) return; } // 멀리서만 보이는 창 이름. 귀퉁이 단추는 막 나타나는 중이라 투명할 수 있다 — 센다
    if (el.tagName === 'text') { const r = el.getBoundingClientRect(); if (r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return; }
    const k = faceOf(c);
    for (let n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) { if (k) out[k] = (out[k] || '') + n.data; } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|TEXTAREA)$/.test(n.tagName)) go(n);
  };
  go(root); return out;
}
async function fontGet(want, hold, whole) { // whole: 영문 · 부호는 이미 부른 것까지 한 묶음으로 — 두 묶음으로 갈리면 그 사이의 자간(kerning)이 사라져 폭이 달라진다
  const jobs = [];
  Object.entries(want).forEach(([k, t]) => {
    const have = GOT[k] || (GOT[k] = new Set()), l = [...new Set(k[0] === 'm' ? ASCII + t : t)].filter(c => !BLANK.test(c) && (!have.has(c) || whole && c < '\u2E80')).sort(); l.forEach(c => have.add(c));
    for (let i = 0; i < l.length; i += 400) jobs.push([k, l.slice(i, i + 400)]); // 주소가 너무 길면 조각 백 개로 답한다
  });
  if (!jobs.length) return;
  let bad = null; // 하나를 못 받아도 같이 부른 다른 것은 쓴다
  const faces = (await Promise.all(jobs.map(async ([k, l]) => { try {
    const r = await fetch(`https://fonts.googleapis.com/css2?family=${FAM[k[0]][1]}:wght@${k.slice(1)}&display=swap&text=${encodeURIComponent(l.join(''))}`); if (!r.ok) throw Object.assign(new Error('fonts ' + r.status), {no: r.status === 400});
    return Promise.all([...(await r.text()).matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, b]) => {
      const src = b.match(/url\([^)]*\)[^;]*/), rng = b.match(/unicode-range:\s*([^;]+)/);
      return new FontFace(FAM[k[0]][0], src[0], {weight: k.slice(1), unicodeRange: rng ? rng[1].trim() : l.map(c => 'U+' + c.codePointAt(0).toString(16)).join()}).load();
    }));
  } catch (e) { if (!e.no) l.forEach(c => GOT[k].delete(c)); bad = e; return []; } }))).flat(); // 끊겨서 못 받은 글자는 다음에 다시 부른다. 거절된 글자는 다시 부르지 않는다
  while (hold()) await new Promise(ok => setTimeout(ok, 120));
  faces.forEach(f => document.fonts.add(f));
  if (bad) throw bad;
}
const letters = l => { // 긴 글 여럿에 나오는 글자를 한 번씩만 — 글자 번호를 칸으로 삼은 표에 적는다(Set으로 세는 것의 스무 배쯤 빠르다). 두 칸짜리 글자(그림 글자)는 이 글꼴에 없어 빼도 된다
  const on = new Uint8Array(65536); l.forEach(s => { for (let i = 0; i < s.length; i++) on[s.charCodeAt(i)] = 1; });
  let o = ''; on.forEach((v, i) => { if (v) o += String.fromCharCode(i); }); return o;
};
function lightLater(B, LANG, moving, dia) {
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 1500}) : f => setTimeout(f, 200), lost = e => { console.warn('archi-board:', e); fontAll(); }, skip = () => {};
  let down = false; // 손을 대고 있나 — 옆 칸을 미는 것까지. 보드 안의 끌기와 움직임은 moving이 안다
  const hand = e => { down = e.touches ? e.touches.length > 0 : e.pointerType !== 'touch' ? e.buttons > 0 : e.type === 'pointerup' ? false : down; };
  const hold = () => down || moving(), calm = async () => { do { while (hold()) await new Promise(ok => setTimeout(ok, 40)); await new Promise(idle); } while (hold()); }; // 손을 떼고 보드가 멈춘 뒤의 쉬는 틈
  const see = () => fontGet(seenText(document.body), hold);
  const rest = async () => { // 이 보드 · 엔진 · 사이트에 나올 수 있는 글자 모두
    const t = letters([ASCII, JSON.stringify(B), LANG === 'en' ? JSON.stringify([Object.values(TEXT_EN), MODEL_EN]) : boot.toString().replace(/^\s*\/\/.*$/gm, ''), ...[...document.querySelectorAll('body > :not(script)')].map(x => x.textContent)]);
    return fontGet({s400: t, s600: t, s700: t, s500: t}, hold, true);
  };
  let first = null, all = null, late = 0;
  const EV = ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'];
  const touched = () => { if (all) return; EV.forEach(e => removeEventListener(e, touched, true)); dia(); if (SEEN) all = (first || Promise.resolve()).then(calm).then(() => { rest().catch(lost); }); }; // all: 나머지 글자를 부르기 시작한 때 — 다 오기를 기다리지 않고 빠진 글자도 이어 부른다
  const again = () => { clearTimeout(late); late = setTimeout(() => { if (all) all.then(calm).then(see).catch(skip); }, 350); }; // 옆 칸의 코드 · 새로 적은 글 — 빠진 글자만
  const begin = () => requestAnimationFrame(() => setTimeout(() => {
    if (SEEN) ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchend', 'touchcancel'].forEach(e => addEventListener(e, hand, {passive: true, capture: true}));
    if (SEEN) { first = see().catch(lost); setTimeout(() => { if (!all) first = first.then(see).catch(skip); }, 1200); /* 그사이 바뀐 글 */ ['click', 'keyup', 'input'].forEach(e => addEventListener(e, again, {passive: true, capture: true})); }
    (first || Promise.resolve()).then(() => idle(dia));
    EV.forEach(e => addEventListener(e, touched, {passive: true, capture: true})); LIGHT.touch = touched;
  }));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', begin); else begin();
}

const boot = LANG => { // 이름이 start였을 때 안쪽의 끌기 시작 자리(let start)에 가려, lightLater에 함수 대신 null이 넘어갔다
const EN = LANG === 'en';
const tr = words(EN ? TEXT_EN : null), cap1 = s => EN ? String(s).replace(/^[a-z]/, c => c.toUpperCase()) : s; // 표 머리 · 그림 이름은 영어에서 첫 글자를 크게
const plural = (n, w) => n === 1 ? w : w + 's';
const chw = (t, w) => EN ? [...t].reduce((a, c) => a + (c.charCodeAt(0) > 0x2E80 ? w : w * .56), 0) : [...t].length * w; // 글자 수로 어림한 폭 — 영어 글자는 한글의 반쯤
if (window.BOARD.lang || LANGS.length > 1) document.documentElement.lang = LANG;
const AKEY = 'archi-board:aud:' + (window.BOARD.title || ''); // 보던 쪽 기억 — 제목을 옮기기 전에 잡아 두어 말을 바꿔도 같은 열쇠를 쓴다
if (LANG !== BASE && tableOf(LANG)) { // 보드의 글: 글 표의 열쇠와 똑같은 글자열만 바꾼다. 칸 이름(열쇠)은 건드리지 않고, 표에 없는 글은 그대로 둔다
  const T = tableOf(LANG), seen = new Set(), walk = o => { seen.add(o); Object.keys(o).forEach(k => { const v = o[k]; if (typeof v === 'string') { if (Object.prototype.hasOwnProperty.call(T, v)) o[k] = T[v]; } else if (v && typeof v === 'object' && !seen.has(v)) walk(v); }); };
  walk(window.BOARD);
}
const esc = s => String(s).replace(/ · /g, '\u00A0· ').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); // ' · ' 앞을 붙여 가운뎃점이 줄 첫머리에 오지 않게
const brk = s => esc(s).replace(/\(?[\w/-]+\.[\w./-]+\)?/g, w => w.length < 19 ? `<span class="nw">${w}</span>` : w.replace(/[./_](?=\S)/g, '$&<wbr>')); // 파일 이름은 통째로 두고, 길면 점 · 빗금 · 밑줄 뒤에서만 줄을 바꾼다
/*MODEL-START*/
/* ───────── 모델 ───────── */
const TYPES = {
  stakeholder:['이해관계자','Stakeholder','mot','cut'], driver:['동인','Driver','mot','cut'], assessment:['평가','Assessment','mot','cut'],
  goal:['목표','Goal','mot','cut'], outcome:['결과','Outcome','mot','cut'], principle:['원칙','Principle','mot','cut'], constraint:['제약','Constraint','mot','cut'],
  requirement:['요구','Requirement','mot','cut'],
  capability:['능력','Capability','str','round'], resource:['자원','Resource','str','square'], course:['행동 방침','Course of Action','str','round'],
  bactor:['업무 행위자','Business Actor','bus','square'], brole:['업무 역할','Business Role','bus','square'], bprocess:['업무 프로세스','Business Process','bus','round'],
  bservice:['업무 서비스','Business Service','bus','pill'], bevent:['업무 사건','Business Event','bus','event'], bobject:['업무 객체','Business Object','bus','square'], product:['상품','Product','bus','square'],
  acomp:['프로그램 구성요소','Application Component','app','square'], aiface:['프로그램 접점','Application Interface','app','square'],
  aservice:['프로그램 서비스','Application Service','app','pill'], dobject:['데이터 객체','Data Object','app','square'],
  node:['노드','Node','tec','square'], syssw:['시스템 소프트웨어','System Software','tec','square'], tservice:['기술 서비스','Technology Service','tec','pill'],
  artifact:['산출물','Artifact','tec','square'], plateau:['단계(고원)','Plateau','imp','square'], wp:['작업 묶음','Work Package','imp','round']
};
const LAYERS = [['mot','동기','Motivation'],['str','전략','Strategy'],['bus','업무','Business'],['app','프로그램','Application'],['tec','기술','Technology'],['imp','이행','Implementation & Migration']];
const LK = Object.fromEntries(LAYERS.map(l => [l[0], l[1]])); LK.seq = '순서';
const RELS = {
  realization:['실현한다','Realization'], serving:['지원한다','Serving'], assignment:['맡는다','Assignment'], access:['읽고 쓴다','Access'],
  flow:['넘겨준다','Flow'], triggering:['다음으로 이어진다','Triggering'], influence:['영향을 준다','Influence'],
  composition:['품는다','Composition'], aggregation:['묶는다','Aggregation'], association:['관련된다','Association']
};
const ST = {done:'있음', part:'일부', todo:'없음', cand:'후보', gone:'뺌'};
// 시간(간트) 창에서는 '있음 · 없음' 대신 때의 말로 읽는다 — 일: 끝 · 하는 중 · 할 일, 시기: 지남 · 지금 · 앞으로
const TST = {wp: {done:'끝', part:'하는 중', todo:'할 일', cand:'후보', gone:'뺌'}, plateau: {done:'지남', part:'지금', todo:'앞으로', cand:'후보', gone:'뺌'}};
const INSIGHTS = {heatmap:'열지도', bar:'막대', sankey:'흐름도'};
// 요구(requirement)의 칸 — kind: 기능 · 비기능, verify: 확인 방법(SysML · Mermaid requirementDiagram의 verifymethod와 같은 넷)
const RKIND = {func:'기능', nonfunc:'비기능'};
const RVER = {test:'시험', inspection:'검사', analysis:'분석', demonstration:'시연'};
// 저절로 세는 판단 값(엔진 1.7) — insights에 count를 쓰면 values · items · links를 적지 않고 보드에서 센다. 점검 · 계획서 뽑기도 이 함수를 쓴다
const COUNTS = {heatmap: 'links · steps를 cols 수만큼', bar: "'state'", sankey: "'calls'"};
function countIns(B, x) {
  const A = v => Array.isArray(v) ? v : [], O = (B.objectMap || {}).objects || {}, LM = (B.objectMap || {}).laneMap || {}, LN = B.lanes || {};
  const els = A(B.elements).map(e => Array.isArray(e) ? {id: e[1], s: e[5]} : e), see = Object.fromEntries(els.map(e => [e.id, e.see]));
  const who = k => { const e = LM[k] || (LN[k] ? LN[k][1] : k); return !O[e] && O[see[e]] ? see[e] : e; };   // 앞면 상자의 줄이면 이어진(see) 객체로 본다
  const steps = A(B.usecases).filter(u => !u.prop).flatMap(u => A(u.steps)).map(s => Array.isArray(s) ? {a: s[0], b: s[1], r: !!(s[4] && s[4].r)} : s).map(s => ({a: who(s.a), b: who(s.b), r: s.r}));
  if (x.type === 'heatmap') {
    const links = A(B.relations).map(r => Array.isArray(r) ? r : [r.from, r.to]), by = {links: k => links.filter(([a, b]) => a === k || b === k).length, steps: k => steps.filter(s => s.a === k || s.b === k).length};
    const values = A(x.rows).map(k => A(x.count).map(c => by[c] ? by[c](k) : null));
    return {...x, values, scale: {...x.scale, min: 0, max: Math.max(1, ...values.flat()), labels: [], high: 'count'}};
  }
  if (x.type === 'bar') return {...x, items: ['done', 'part', 'todo', 'cand', 'gone'].map(k => [k, els.filter(e => e.s === k).length]).filter(i => i[1])};
  const at = {}; [...A((B.objectMap || {}).packages)].sort((a, b) => (a.row || 0) - (b.row || 0)).flatMap(p => A(p.ids)).forEach((id, i) => { at[id] = i; });
  const n = {}; steps.forEach(s => { if (!s.r && at[s.a] < at[s.b]) { const k = s.a + '\u0000' + s.b; n[k] = (n[k] || 0) + 1; } });   // 객체 지도의 위 → 아래, 왼쪽 → 오른쪽으로 가는 요청만
  return {...x, links: Object.entries(n).map(([k, v]) => [...k.split('\u0000'), v])};
}
/*MODEL-END*/
if (EN) { // 종류는 표준 영어 이름을 그대로 쓴다
  const M = MODEL_EN, put = (o, t) => Object.keys(t).forEach(k => { o[k] = t[k]; });
  Object.values(TYPES).forEach(t => { t[0] = t[1]; }); LAYERS.forEach(l => { l[1] = M.layers[l[0]]; }); Object.keys(RELS).forEach(k => { RELS[k][0] = M.rels[k]; });
  put(LK, M.layers); put(ST, M.st); put(TST.wp, M.wp); put(TST.plateau, M.plateau); put(INSIGHTS, M.insights); put(RKIND, M.rkind); put(RVER, M.rver);
}

/* ───────── 데이터 읽기 — board-data.js가 window.BOARD에 둔 것을 엔진이 쓰는 모양으로 ───────── */
const B = window.BOARD || {};
// 상태 이름 칸 — BOARD.states = {done, part, todo, cand, gone}: 보드가 제 말로 부른다(적은 것만 바뀐다). 귀퉁이 표시 · 옆 칸 · 범례가 같은 말을 쓴다. 보드의 말로 볼 때만 듣는다
const STN = B.states && typeof B.states === 'object' && LANG === BASE ? B.states : null;
if (STN) Object.keys(ST).forEach(k => { if (typeof STN[k] === 'string' && STN[k].trim()) ST[k] = STN[k].trim(); });
const FORMAT = 1;
if (B.format && Math.floor(B.format) !== FORMAT) console.warn(tr`[archi-board] 데이터 형식 ${B.format}은 이 엔진(v${FORMAT})과 다릅니다. engine/v${Math.floor(B.format)}/를 쓰세요.`);
const arr = v => Array.isArray(v) ? v : [];
const FRAMES = arr(B.frames).map(f => Object.assign({kicker: '', title: f.id, weight: 3, w: 900, layout: 'rows', sub: '', desc: '', why: '', recent: [], ring: [], center: []}, f));
// 창마다 누구를 위한 것인가 — 'view' 처음 보는 사람(사용자 · 평가자 · 새 팀원), 'build' 만드는 사람. 한 장 그림은 기본이 view, 나머지는 build
const AUD = f => (f && (f.aud === 'view' || f.aud === 'build')) ? f.aud : (f && f.layout === 'view' ? 'view' : 'build');
const HASV = FRAMES.some(f => AUD(f) === 'view');
let AUDM = 'build';
if (HASV) { AUDM = 'view'; try { const m = localStorage.getItem(AKEY); if (m === 'view' || m === 'build') AUDM = m; } catch (e) {} if (KEPT && KEPT.a) AUDM = KEPT.a; }
const E = arr(B.elements).map(x => Array.isArray(x)
  ? (([f, id, t, n, d, s, c, extra]) => Object.assign({f, id, t, n, d: d || '', s: s || 'rule', c: c || ''}, extra || {}))(x)
  : Object.assign({d: '', s: 'rule', c: ''}, x));
const R = arr(B.relations).map(r => Array.isArray(r) ? r : [r.from, r.to, r.type]);
const FLOWS = arr(B.flows).map(x => Array.isArray(x) ? x : [x.from, x.to, x.label || '', x.lift || 0]);
const TOUR = arr(B.tour).map(t => Object.assign({f: [], ids: [], p: ''}, t));
const LN = B.lanes || {};
const UC = arr(B.usecases).map(u => Object.assign({d: '', s: u.t || u.id, rel: []}, u, {
  steps: arr(u.steps).map(st => Array.isArray(st)
    ? {a: st[0], b: st[1], t: st[2], c: st[3] || '', r: !!(st[4] && st[4].r), alt: (st[4] && st[4].alt) || '', loop: (st[4] && st[4].loop) || ''}
    : Object.assign({c: '', r: false, alt: '', loop: ''}, st))
}));
const UCI = Object.fromEntries(UC.map(u => [u.id, u]));
const SCR = arr(B.screens).map(x => Object.assign({url: '', mv: '', fe: [], be: [], els: [], uc: '', k: 0}, x));
const IMG = B.images || {};
// 그림 하나 — images 열쇠 · 경로. 값이 {light, dark}면 어두운 화면에서 dark를 쓴다(1.7). 둘 다 넣고 CSS가 고르므로 화면 색이 바뀌면 그림도 바로 바뀐다
const imgOf = k => { const v = IMG[k] || k; return v && typeof v === 'object' ? {light: v.light || v.dark || '', dark: v.dark || v.light || ''} : {light: v || '', dark: ''}; };
const urlOf = p => LIGHT && LIGHT.img && LIGHT.img[p] ? LIGHT.img[p][0] : p, sizeOf = p => { const v = LIGHT && LIGHT.img && LIGHT.img[p]; return v && v[1] ? ` width="${v[1]}" height="${v[2]}"` : ''; }; // 그림 길 → 받을 주소, 오기 전에 잡아 둘 자리
const imgTag = (k, alt) => { const s = imgOf(k), one = (src, c) => `<img${c} src="${esc(urlOf(src))}"${sizeOf(src)} alt="${esc(alt || '')}" loading="lazy" decoding="async">`; return s.dark && s.dark !== s.light ? one(s.light, ' class="im-l"') + one(s.dark, ' class="im-d"') : one(s.light, ''); };
// 다이어그램 그리개(engine/v1/diagram.js): 보드에 diagrams가 있을 때만 같은 자리에서 불러온다. 오기 전이거나 못 그리면 img를 쓴다
const DGM = B.diagrams && typeof B.diagrams === 'object' ? B.diagrams : null, DSRC = LIGHT && LIGHT.dia || SRC.replace(/board\.js/, 'diagram.js');
const hasPic = x => !!(x.img || (DGM && DGM[x.dia]));
// 발표 중에는 큰 글자 · 가로로 눕힌 그림(wide)을 쓴다. 평소의 "크게 보기"는 큰 글자 · 세운 그림(타입까지 다 보인다)
const inPres = () => { const p = document.getElementById('presBar'); return !!p && !p.hidden; };
const hlOf = v => (Array.isArray(v) ? v : String(v || '').split(',')).filter(Boolean); // hl: 그림에서 밝게 둘 마디 id — 나머지는 흐려진다
const diaSvg = (id, big, wide, hl) => { if (!DGM || !DGM[id]) return ''; if (!window.ArchiDiagram) { if (ready) askDia(); return ''; } try { const h = hlOf(hl), v = window.ArchiDiagram.svg(DGM[id], Object.assign({board: B, lang: LANG, big: !!big, wide: wide == null ? !!big : !!wide}, h.length ? {hl: h} : {})); return typeof v === 'string' ? v : v && v.outerHTML || ''; } catch (e) { console.warn(tr('다이어그램을 못 그렸다'), id, e); return ''; } };
// 카드 창의 fit: true — 큰 글자로, 눕힌 그림과 세운 그림 가운데 카드 자리(r = 높이 ÷ 폭)를 더 크게 채우는 쪽을 쓴다
const diaFit = (id, r, hl) => { if (!DGM || !DGM[id] || !window.ArchiDiagram) return ''; let w = true; try { const k = v => { const L = window.ArchiDiagram.layout(DGM[id], {board: B, lang: LANG, big: true, wide: v}); return Math.min(1 / L.w, r / L.h); }; w = k(true) >= k(false); } catch (e) { /* 못 그리면 diaSvg가 알린다 */ } return diaSvg(id, true, w, hl); };
const picTag = (dia, key, alt, hl, fit) => fit && DGM && DGM[dia] ? `<span class="dg" data-dia="${esc(dia)}" data-fit="${fit}"${hlOf(hl).length ? ` data-hl="${esc(hlOf(hl).join(','))}"` : ''}>${diaFit(dia, fit, hl) || (key ? imgTag(key, alt) : '')}</span>` : DGM && DGM[dia] ? `<span class="dg" data-dia="${esc(dia)}"${hlOf(hl).length ? ` data-hl="${esc(hlOf(hl).join(','))}"` : ''}>${diaSvg(dia, inPres(), null, hl) || (key ? imgTag(key, alt) : '')}</span>` : key ? imgTag(key, alt) : '';
let ready = !(LIGHT && LIGHT.dia), asked = false; // 가볍게 여는 쪽에서는 첫 화면이 다 뜬 뒤(또는 그림을 처음 찾을 때) 그리개를 받는다
function askDia() { if (asked || !DGM || window.ArchiDiagram || !DSRC) return; asked = true; const t = document.createElement('script'); t.src = DSRC; t.onload = () => { inDraw(); document.querySelectorAll('[data-dia]').forEach(x => { const v = x.dataset.fit ? diaFit(x.dataset.dia, +x.dataset.fit, x.dataset.hl) : diaSvg(x.dataset.dia, inPres() && !!x.closest('#panel'), null, x.dataset.hl); if (v) x.innerHTML = v; }); dgwSync(); if (!lb.hidden && lbWait) openImg(...lbWait); }; document.head.append(t); }
if (ready) askDia();
const imgNow = k => { const s = imgOf(k); return s.dark && getComputedStyle(document.documentElement).colorScheme.includes('dark') ? s.dark : s.light; };
const MXR = arr(B.matrixRows);
const ROWN = B.rowNames || {};
function involve(u, el) {
  const keys = new Set(u.lanes.filter(k => LN[k] && LN[k][1] === el)), c = {o: 0, i: 0, sf: 0, first: -1, keys};
  u.steps.forEach((x, k) => {
    const A = keys.has(x.a), Bk = keys.has(x.b);
    if (A && Bk) c.sf++; else if (A) c.o++; else if (Bk) c.i++; else return;
    if (c.first < 0) c.first = k;
  });
  return c;
}
// 객체 지도
const OM = B.objectMap || {};
const PKG = arr(OM.packages).map(p => Object.assign({row: 0, l: 'app', d: '', ids: []}, p));
const OBJ = {}, ON = {}, OST = {};
Object.entries(OM.objects || {}).forEach(([id, o]) => {
  OBJ[id] = Object.assign({one: '', what: '', why: '', how: [], holds: [], api: [], calls: [], fails: [], rules: [], change: [], files: []}, o);
  ON[id] = o.name || id; OST[id] = o.kind || '';
});
const L2O = k => (OM.laneMap || {})[k] || (LN[k] ? LN[k][1] : k);
const EXTRA = arr(OM.extra);
const UCX = OM.usecaseNotes || {};
const JOURNEY = arr(OM.journey).filter(id => UCI[id]);
const OIDS = PKG.flatMap(p => p.ids).filter(id => OBJ[id]);
PKG.forEach(p => { p.ids = p.ids.filter(id => OBJ[id]); p.ids.forEach(id => { const o = OBJ[id]; o.id = id; o.pk = p; o.row = p.row; }); });
function involveO(u, oid) {
  const keys = new Set(u.lanes.filter(k => L2O(k) === oid)), c = {o: 0, i: 0, sf: 0, first: -1, keys};
  u.steps.forEach((x, k) => {
    const A = keys.has(x.a), Bk = keys.has(x.b);
    if (A && Bk) c.sf++; else if (A) c.o++; else if (Bk) c.i++; else return;
    if (c.first < 0) c.first = k;
  });
  return c;
}
const OUC = Object.fromEntries(OIDS.map(id => [id, UC.filter(u => !u.prop).map(u => ({u, c: involveO(u, id)})).filter(x => x.c.first >= 0)]));
const OEM = new Map();
UC.forEach(u => !u.prop && u.steps.forEach((x, k) => {
  if (x.r) return;
  const a = L2O(x.a), b = L2O(x.b);
  if (a === b || !OBJ[a] || !OBJ[b]) return;
  const key = a + '>' + b;
  let e = OEM.get(key);
  if (!e) OEM.set(key, e = {a, b, n: 0, list: []});
  e.n++; e.list.push({u, k});
}));
EXTRA.forEach(([a, b, t]) => { if (OBJ[a] && OBJ[b] && !OEM.has(a + '>' + b)) OEM.set(a + '>' + b, {a, b, n: 0, list: [], t}); });
const OE = [...OEM.values()];
function dirText(c) { return [c.o && tr`보냄 ${c.o}`, c.i && tr`받음 ${c.i}`, c.sf && tr`안에서 ${c.sf}`].filter(Boolean).join(' · '); }
// 데이터 지도
const DMAP = B.dataMap || {};
const DS = arr(DMAP.stores).map(s => Object.assign({l: 'app', life: '', d: ''}, s));
const DM = arr(DMAP.data).map(x => Object.assign({k: '', one: '', shape: [], w: [], r: [], lim: '—', life: '', never: '—', change: '—', tests: []}, x));
const DFLOW = arr(DMAP.flow).map(s => Object.assign({d: '', dm: []}, s));
const DMI = {}; DM.forEach(x => { DMI[x.id] = x; x.s = x.s || 'done'; });
const DSI = {}; DS.forEach(s => { DSI[s.id] = s; s.ids = DM.filter(x => x.st === s.id).map(x => x.id); });
const INS = arr(B.insights).filter(x => x && INSIGHTS[x.type]).map(x => x.count ? countIns(B, x) : x).map(x => Object.assign({t: x.id, f: '', d: '', rubric: []}, x, {of: [].concat(x.of || []), basis: [].concat(x.basis || [])}));
const INSI = Object.fromEntries(INS.map(x => [x.id, x]));
INS.forEach(x => { // 이 판단이 가리키는 모든 id — 상자 · 객체 · 데이터 카드에서 거꾸로 찾을 때 쓴다
  const k = [...x.of];
  if (x.type === 'heatmap') k.push(...arr(x.rows), ...arr(x.cols));
  if (x.type === 'bar') k.push(...arr(x.items).map(i => i[0]));
  if (x.type === 'sankey') arr(x.links).forEach(l => k.push(l[0], l[1]));
  x.refs = new Set(k.map(String));
});
const ODM = {};
DM.forEach(x => [['w',tr('쓴다')],['r',tr('읽는다')],['v',tr('거친다')]].forEach(([k, verb]) => (x[k] || []).forEach(([o]) => { if (!o) return; (ODM[o] = ODM[o] || []).push({x, verb}); })));

// 카드 창 — layout 'cards' 창마다 카드를 격자로 놓는다. 사진 · 칸 · 이어지는 카드 · 메모(claude.ai db)
const CARDS = arr(B.cards).filter(x => FRAMES.some(f => f.id === x.f && f.layout === 'cards'))
  .map(x => Object.assign({no: '', k: '', n: x.id, tag: '', s: '', sl: '', img: '', lead: '', sections: [], refs: [], els: [], to: [], links: [], alt: false}, x));
const CI = {}; CARDS.forEach(x => { CI[x.id] = x; x.from = []; });
CARDS.forEach(x => { x.to = x.to.filter(id => CI[id]); x.to.forEach(id => CI[id].from.push(x.id)); });
const cardsOf = f => CARDS.filter(x => x.f === f.id);
const cst = x => x.sl || ST[x.s] || '';
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

// 보는 쪽 고르기 — 창 고르기 판의 머리와 더 보기, 두 곳에 같은 단추가 나온다
const AUDHTML = HASV ? `<div class="aud" role="group" aria-label="${tr`누구를 위한 보기`}"><button class="btn" type="button" data-audm="view">${tr`처음 보는 사람`}</button><button class="btn" type="button" data-audm="build">${tr`만드는 사람`}</button></div>` : '';
/* 화면 틀 — 엔진 1.8부터 위 띠가 없다. 보드가 화면을 다 쓰고 단추는 네 귀퉁이에 뜬다.
   왼쪽 위: 이름(사이트가 제 로고를 싣는 칸 data-slot="brand") · 오른쪽 위: 더 보기 · 왼쪽 아래: 작은 지도 = 창 고르기 · 오른쪽 아래: 전체 보기 · 확대 · 흐름 따라가기.
   늘 보일 까닭이 없는 단추(발표 모드 · 읽는 법 · 판단 · 순서 · 보는 쪽)는 더 보기 안에 산다. 사이트가 제 것을 싣는 칸은 data-slot="menu-top" · "menu-end"(ArchiBoard.slot(이름)).
   언어 고르기(#abLang)는 글 표가 있는 보드에서만 보인다 — 한 말뿐인 보드에는 고를 것이 없다. */
const SHELL = `<div class="app" id="app" data-mode="${AUDM}"${EN ? ' lang="en"' : ''}>
  <header class="top">
    <div class="tb-brand" id="abBrand" data-slot="brand"><h1>${esc(B.title || 'archi-board')}</h1></div>
    <span class="tb-sp"></span>
    <button class="tb-b tb-more" id="bMore" type="button">${tr`더 보기`}<svg class="cv" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>
  </header>
  <main class="board far" id="board" aria-label="${tr`작업 보드. 끌어서 움직이고, Ctrl 또는 ⌘와 휠로 확대합니다.`}">
    <div class="hud hud-bl">
      <button class="hud-pick" id="bPick" type="button" aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"><span class="hud-mp"><svg id="miniSvg" aria-hidden="true"></svg></span><span class="hud-tx"><small><span class="hud-w">${tr`창 고르기`} · </span><span id="pickCnt"></span></small><b id="pickNow"></b></span><svg class="cv" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>
    </div>
    <div class="hud hud-br">
      <button class="tb-b hud-fit" id="bFit" type="button">${tr`전체 보기`}</button>
      <div class="zoom">
        <button type="button" id="zOut" aria-label="${tr`축소`}">−</button>
        <output id="zLv">100%</output>
        <button type="button" id="zIn" aria-label="${tr`확대`}">+</button>
      </div>
      <button class="tb-b tb-cta" id="bTour" type="button" aria-label="${tr`흐름 따라가기`}"><svg class="pl" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2.2v7.6L9.8 6z"/></svg><span class="tb-w">${tr`흐름 따라가기`}</span><span class="tb-n" aria-hidden="true">${tr`따라가기`}</span></button>
    </div>
    <div class="coach" id="tourTip" hidden>
      <p id="tourTipText">${tr`처음이라면 여기부터. 핵심 흐름을 차례로 짚어 줍니다`}</p>
      <button class="x" type="button" id="bTipX" aria-label="${tr`안내 닫기`}"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button>
    </div>
    <!-- 옆 칸 · 따라가기 · 읽는 법은 보드 내용보다 앞에 둔다 — 귀퉁이 단추에서 Tab 몇 번이면 닿게 -->
    <aside class="panel" id="panel" hidden>
      <header><div class="ph"><nav class="ptr" id="pTr" hidden aria-label="${tr`지나온 길`}"></nav><div class="pk" id="pK"></div><h2 id="pT"></h2></div><button class="x" id="pX" type="button" aria-label="${tr`닫기`}">✕</button></header>
      <div class="pb" id="pB"></div>
    </aside>
    <section class="tour" id="tour" hidden aria-live="polite">
      <div class="tn"><span id="tN"></span><span class="dots" id="tD"></span></div>
      <h2 id="tT"></h2>
      <p id="tP"></p>
      <div class="tb">
        <button class="btn" id="tSeq" type="button" hidden>${tr`순서도에서 보기`}</button>
        <button class="btn" id="tPlay" type="button">${tr`자동으로 넘기기`}</button>
        <button class="btn" id="tPrev" type="button">${tr`이전`}</button>
        <button class="btn pri" id="tNext" type="button">${tr`다음`}</button>
        <button class="btn" id="tClose" type="button">${tr`닫기`}</button>
      </div>
    </section>
    <section class="legend" id="legend" hidden aria-label="${tr`읽는 법`}">
      <button class="x" id="lX" type="button" aria-label="${tr`닫기`}">✕</button>
      <h2>${tr`읽는 법`}</h2>
      <dl class="lgv" id="lgV"></dl>
      <div class="lgb" data-aud="build">
      <h3>${tr`상자 색 (층)`}</h3><div class="lg" id="lgL"></div>
      <h3>${tr`상자 모양`}</h3><div class="lg" id="lgS"></div>
      <h3>${tr`상태`}</h3><div class="lg" id="lgT"></div>
      <h3>${tr`선 (관계)`}</h3><div class="lg" id="lgR"></div>
      <h3 data-sec="lgQ">${tr`순서 (창 안의 유즈케이스)`}</h3><div class="lg" id="lgQ" data-sec="lgQ"></div>
      <h3 data-sec="lgO">${tr`객체 지도`}</h3><div class="lg" id="lgO" data-sec="lgO"></div>
      <h3 data-sec="lgD">${tr`데이터 지도`}</h3><div class="lg" id="lgD" data-sec="lgD"></div>
      <h3>${tr`보드를 보는 법`}</h3>
      <p>${tr`보드 위의 창 하나가 일 하나다. <b>창이 클수록 중심</b>이고, 파란 테두리 창이 메인 흐름이다. 멀리서는 창 이름과 진행 막대만, 가까이 가면 창 안의 ArchiMate 상자가 보인다. 창 사이의 움직이는 선은 일이 넘어가는 방향이다. 상자를 누르면 이어진 상자가 다른 창에 있어도 함께 켜진다.`}</p>
      <p data-sec="lgQ">${tr`창 아래의 <b>순서</b> 칸은 사람과 앱 사이를 어떤 차례로 오가는지(유즈케이스)다. 세로 줄 하나가 사람이나 앱 하나이고, 위에서 아래로 시간이 흐른다. <b>▶ 따라가기</b>를 누르면 한 칸씩 짚어 준다.`}</p>
      <p data-sec="lgO">${tr`<b>객체 지도</b>는 프로그램을 이루는 부품 하나를 카드 하나로 그린 것이다. 카드를 누르면 맡은 일 · 안에서 도는 순서 · 실패할 때 · 고칠 때 볼 파일이 나온다. 카드 안의 작은 순서도를 누르면 카드 사이로 점이 움직이며 따라간다.`}</p>
      <p data-sec="lgD">${tr`<b>데이터 지도</b>는 데이터가 놓이는 곳과, 데이터마다 어느 부품이 쓰고(→) 읽는지(←)를 카드로 그린 것이다. 카드를 누르면 모양 · 한도 · 언제 사라지나 · 남기지 않는 것 · 바꿀 때 같이 고칠 곳이 나온다.`}</p>
      </div>
${arr(B.legend).map(t => `      <p>${md(t)}</p>`).join('\n')}
    </section>
    <div class="world" id="world">
      <div class="layer" id="frames"></div>
      <svg class="layer" id="edges" aria-hidden="true"></svg>
      <div class="layer" id="els"></div>
      <div class="layer" id="seqs"></div>
      <div class="layer" id="sums"></div>
      <svg class="layer flows" id="flows" aria-hidden="true"></svg>
    </div>
    <div class="hint" id="hint">${tr`끌어서 이동 · Ctrl/⌘ + 휠 확대 · 상자를 누르면 상세 설명`}</div>
    <div class="pnote" id="presNote" hidden><p id="pSay"></p></div>
    <nav class="pres" id="presBar" hidden aria-label="${tr`발표 모드 제어`}">
      <button class="btn" type="button" id="pPrev"></button>
      <div class="pt"><small id="pNum"></small><b id="pTitle"></b></div>
      <button class="btn pri" type="button" id="pNext"></button>
      <button class="btn" type="button" id="pExit" aria-label="${tr`발표 끝내기 (Esc)`}"><span class="pw"><span class="pxl">${tr`발표`} </span>${tr`끝내기`}<span class="pxl"> (Esc)</span></span><span class="pi" aria-hidden="true">✕</span></button>
    </nav>
    <div class="lightbox" id="lightbox" hidden role="dialog" aria-label="${tr`화면 크게 보기`}"><img id="lbImg" alt=""><div id="lbDia" class="dg" hidden></div><p id="lbCap"></p></div>
  </main>
  <div class="wp" id="wp" role="dialog" aria-label="${tr`창 고르기`}">
    <header class="wp-h"><div class="wp-hd"><b>${esc(B.title || 'archi-board')}</b>${B.sub ? `<p>${esc(B.sub)}</p>` : ''}</div>${AUDHTML}<button class="x" type="button" data-px aria-label="${tr`닫기`}"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg></button></header>
    <div class="wp-b"><div class="wp-mw"><div class="wp-map" id="wpMap"></div><p class="wp-tip">${tr`창을 누르면 그 창으로, 빈 곳을 누르면 그 자리로 간다. Shift + ← →는 앞 · 다음 창`}</p></div><div class="wp-l" id="wpList"></div></div>
  </div>
  <div class="mm" id="mm" role="dialog" aria-label="${tr`더 보기`}">
    <div class="mm-slot" data-slot="menu-top"></div>
    <p class="mm-h">${tr`보기`}</p>
    <button class="mm-i" id="bHome" type="button" hidden>${tr`처음 자리로`}<small>${tr`처음 열었을 때 보던 곳으로`}</small></button>
    <button class="mm-i" id="bPres" type="button">${tr`발표 모드`}<small>${tr`창을 한 장씩 넘긴다`}</small></button>
    <button class="mm-i mm-fit" type="button" data-do="bFit">${tr`전체 보기`}<small>${tr`모든 창을 한 화면에`}</small></button>
    <button class="mm-i" id="bLegend" type="button">${tr`읽는 법`}<small>${tr`색 · 모양 · 선의 뜻`}</small></button>
    <div class="mm-z"><p class="mm-h">${tr`크기`}</p><div class="mm-r"><button class="mm-i" type="button" data-do="zOut" data-keep>${tr`작게`}</button><button class="mm-i" type="button" data-do="zIn" data-keep>${tr`크게`}</button></div></div>
    <div class="mm-g" data-aud="build"><p class="mm-h">${tr`만드는 사람`}</p>
      <button class="mm-i" id="bIns" type="button">${tr`판단 · 차트`}<small>${tr`보드에서 센 값`}</small></button>
      <button class="mm-i" id="bUC" type="button">${tr`순서 · 앱`}<small>${tr`유즈케이스와 앱 화면`}</small></button>
    </div>
${HASV ? `    <p class="mm-h">${tr`누구를 위한 보기`}</p>${AUDHTML}` : ''}
    <div class="mm-lang" id="abLang"${LANGS.length > 1 ? '' : ' hidden'}><p class="mm-h">${tr`언어 · Language`}</p><div class="aud" role="group" aria-label="${tr`언어 · Language`}"><button class="btn" type="button" data-lang="ko" lang="ko" aria-pressed="${!EN}">한국어</button><button class="btn" type="button" data-lang="en" lang="en" aria-pressed="${EN}">English</button></div></div>
    <div class="mm-slot" data-slot="menu-end"></div>
  </div>
</div>

`;
/* ───────── 배치 ───────── */
const EW = 180, EH = 78, G = 14, PAD = 24, HEAD = 84, LAB = 34, GX = 90, GY = 120;
const byId = {}; E.forEach(x => byId[x.id] = x);
const FR = {}; FRAMES.forEach(f => { FR[f.id] = f; f.items = E.filter(x => x.f === f.id); f.bands = []; });
const FL = l => FRAMES.find(f => f.layout === l) || null;
const FO = FL('objects'), FD = FL('datamap'), FM = FL('matrix'), FRING = FL('ring'), FSCR = FL('screens');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const insLab = k => byId[k] ? {n: byId[k].n, a: `data-go="${esc(k)}"`} : OBJ[k] ? {n: ON[k], a: `data-obj="${esc(k)}"`} : DMI[k] ? {n: DMI[k].n, a: `data-dm="${esc(k)}"`} : {n: String(k), a: ''};
const insName = k => insLab(k).n;
const insBtn = k => { const l = insLab(k); return l.a ? `<button class="go" type="button" ${l.a}>${esc(l.n)}</button>` : esc(l.n); };
function place(it, x, y, w, h) { it.lx = x; it.ly = y; it.w = w; it.h = h; }
function rows(f, items, y) {
  const per = Math.max(1, Math.floor((f.w - 2 * PAD - LAB + G) / (EW + G)));
  for (const [lk] of LAYERS) {
    const its = items.filter(i => TYPES[i.t][2] === lk);
    if (!its.length) continue;
    const n = Math.ceil(its.length / per), bh = n * (EH + G) - G;
    f.bands.push({lk, y: y - 10, h: bh + 20});
    its.forEach((it, i) => place(it, PAD + LAB + (i % per) * (EW + G), y + Math.floor(i / per) * (EH + G), EW, EH));
    y += bh + 20 + G;
  }
  return y;
}
const SQ = {head: 64, lane: 52, row: 74, pad: 24, gap: 30, minLane: 160};
const seqH = u => SQ.head + SQ.lane + u.steps.length * SQ.row + SQ.pad;
function seqs(f, y) {
  const list = UC.filter(u => u.f === f.id);
  if (!list.length) return y;
  const avail = f.w - 2 * PAD - LAB, x0 = PAD + LAB, top = y, rowsU = [];
  let cur = [], used = 0;
  list.forEach(u => {
    const nat = u.lanes.length * SQ.minLane;
    if (cur.length && used + SQ.gap + nat > avail) { rowsU.push(cur); cur = []; used = 0; }
    used += (cur.length ? SQ.gap : 0) + nat; cur.push(u);
  });
  rowsU.push(cur);
  rowsU.forEach(row => {
    const w = (avail - (row.length - 1) * SQ.gap) / row.length;
    let hm = 0;
    row.forEach((u, i) => { u.lx = x0 + i * (w + SQ.gap); u.ly = y; u.w = w; u.h = seqH(u); hm = Math.max(hm, u.h); });
    y += hm + SQ.gap;
  });
  y -= SQ.gap;
  f.bands.push({lk: 'seq', y: top - 10, h: y - top + 20});
  return y + 20 + G;
}
// 객체 지도: 줄마다 묶음(패키지)을 가로로 놓고, 묶음 안에 객체 카드를 가로로 놓는다
const OC = {w: 440, gap: 24, pp: 20, ph: 84, pg: 70, rg: 200};
function obH(o) {
  const nu = OUC[o.id].length, api = Math.min(4, o.api.length);
  return 62 + 70 + (api ? 26 + api * 21 : 0) + (o.holds.length ? 26 + 44 : 0) + 26 + Math.max(1, Math.ceil(nu / 3)) * 104 + 40 + 16;
}
function layoutObjects(f) {
  const rowsP = [...new Set(PKG.map(p => p.row))].map(r => PKG.filter(p => p.row === r));
  const pw = p => OC.pp * 2 + p.ids.length * OC.w + (p.ids.length - 1) * OC.gap;
  const rw = row => row.reduce((a, p) => a + pw(p), 0) + (row.length - 1) * OC.pg;
  const maxW = Math.max(...rowsP.map(rw));
  let y = HEAD + 36;
  rowsP.forEach(row => {
    let x = PAD + (maxW - rw(row)) / 2, hmax = 0;
    row.forEach(p => {
      const ch = Math.max(...p.ids.map(id => obH(OBJ[id])));
      p.lx = x; p.ly = y; p.w = pw(p); p.h = OC.ph + ch + OC.pp;
      p.ids.forEach((id, i) => { const o = OBJ[id]; o.lx = x + OC.pp + i * (OC.w + OC.gap); o.ly = y + OC.ph; o.w = OC.w; o.h = ch; });
      x += p.w + OC.pg; hmax = Math.max(hmax, p.h);
    });
    y += hmax + OC.rg;
  });
  f.w0 = Math.max(f.w, maxW + 2 * PAD); // 데이터 지도가 쓰는 폭
  f.w = Math.max(900, maxW + 2 * PAD);  // 적어 둔 w가 카드보다 넓어도 빈 자리를 두지 않는다
  return y - OC.rg + G;
}
function layoutData(f) {
  if (FO) f.w = FO.w0 || FO.w;
  const fx = PAD + 16, fw = f.w - 2 * fx, n = DFLOW.length, bg = 70, bw = (fw - (n - 1) * bg) / n, bh = 150, fy = HEAD + 30;
  const cg = 44, cw = (fw - (DS.length - 1) * cg) / DS.length, pp = 22, hh = 140, ch = 262, gap = 22;
  const sy = fy + 46 + bh + 80, most = Math.max(...DS.map(s => s.ids.length)), sh = hh + most * (ch + gap) - gap + pp;
  f.dl = {fx, fy, fw, bw, bh, bg, sx: fx, sy, cw, cg, pp, hh, ch, gap, sh};
  return sy + sh + G;
}
// 한 장 그림 (layout 'view') — 그림 1처럼 위에서 아래로 층 띠, 띠 안에 상자를 열(col)로 놓는다. kids가 있는 상자는 틀이 되어 안의 단계를 가로 사슬로 잇는다(그림 2)
const VW = {lab: 150, gx: 36, gy: 78, bh: 104, ch: 84, cHead: 52, cPad: 22, cGap: 64};
const VROW = {mot: 0, str: 0.5, imp: 9, bactor: 1, brole: 1, stakeholder: 1, bservice: 2, bprocess: 3, bevent: 3, bfunction: 3, aservice: 4, acomp: 5, aiface: 5, dobject: 6, bobject: 6, tservice: 7, node: 8, syssw: 8, artifact: 7};
const vRowOf = x => x.row != null ? +x.row : (VROW[x.t] ?? VROW[TYPES[x.t][2]] ?? 4);
const VLAB = r => ({0: tr('왜'), 0.5: tr('할 수 있게 되는 것'), 9: tr('만드는 순서'), 1: tr('누가 쓰나'), 2: tr('받는 도움'), 3: tr('하는 일'), 4: tr('프로그램이 하는 일'), 5: tr('프로그램'), 6: tr('남는 것'), 7: tr('바탕 기술'), 8: tr('돌아가는 곳')})[r] || '';
// 설계 지도(map: true, 1.7): 열 하나가 기능 하나의 줄기, 줄은 요구 → 기능 → 분석 · 설계 → 확인. 같은 줄 같은 열의 상자는 나란히 나눈다
const MW = {lab: 150, gx: 28, gi: 12, gy: 17, h: 80, hq: 208};
function layoutMap(f) {
  const n = f.cols || Math.max(1, ...f.items.map(x => (+x.col || 0) + 1)), x0 = PAD + MW.lab, cw = (f.w - x0 - PAD - (n - 1) * MW.gx) / n;
  let y = HEAD + 18; f.vrows = [];
  [...new Set(f.items.map(vRowOf))].sort((a, b) => a - b).forEach((r, ri) => {
    const row = f.items.filter(x => vRowOf(x) === r), at = c => row.filter(x => (+x.col || 0) === c);
    const h = row.some(x => x.t === 'requirement' && at(+x.col || 0).length > 1) ? MW.hq : MW.h;
    for (let c = 0; c < n; c++) { // 한 칸을 나눌 때는 이름이 긴 쪽을 조금 넓게
      const l = at(c), g = x => Math.sqrt(clamp([...(x.n || '')].length, 8, 26)), sum = l.reduce((a, x) => a + g(x), 0), free = cw - (l.length - 1) * MW.gi; let x = x0 + c * (cw + MW.gx);
      l.forEach(it => { const w = +it.span > 1 ? it.span * cw + (it.span - 1) * MW.gx : free * g(it) / sum; place(it, x, y, w, h); x += w + MW.gi; });
    }
    f.vrows.push({r, i: ri, y: y - 8, h: h + 16, label: (f.rows && f.rows[r]) || VLAB(r), ids: row.map(x => x.id)});
    y += h + MW.gy;
  });
  return y - MW.gy + G;
}
const mapWide = x => +x.span > 1; // 여러 기능에 걸친 상자(전체 클래스 다이어그램 같은 것)는 어느 줄기에도 들지 않는다
const mapCol = it => FR[it.f].items.filter(x => x === it || (!mapWide(x) && !mapWide(it) && (+x.col || 0) === (+it.col || 0)));
function layoutView(f) {
  if (f.map) return layoutMap(f);
  const kidOf = {};
  f.items.forEach(p => arr(p.kids).forEach(k => { if (byId[k] && byId[k].f === f.id) kidOf[k] = p.id; }));
  const top = f.items.filter(x => !kidOf[x.id]);
  // 틀(kids)은 span이 없으면 그 띠의 남은 폭을 채운다 — 단계 수가 열 수를 정하지 않게
  const fixed = x => x.span ? +x.span : arr(x.kids).length ? 0 : 1;
  const cols = f.cols || Math.max(4, ...top.map(x => (x.col != null ? +x.col : 0) + Math.max(1, fixed(x))));
  const spanIn = (x, row) => x.span ? +x.span : !arr(x.kids).length ? 1 : x.col != null ? Math.max(1, cols - +x.col) : Math.max(1, cols - row.filter(y => y !== x).reduce((a, y) => a + Math.max(1, fixed(y)), 0));
  const x0 = PAD + VW.lab, cw = (f.w - x0 - PAD - (cols - 1) * VW.gx) / cols;
  const rowsN = [...new Set(top.map(vRowOf))].sort((a, b) => a - b);
  let y = HEAD + 44; f.vrows = [];
  rowsN.forEach((r, ri) => {
    const inRow = top.filter(x => vRowOf(x) === r);
    const span = x => spanIn(x, inRow);
    let c0 = (cols - inRow.filter(x => x.col == null).reduce((a, x) => a + span(x), 0)) / 2;
    inRow.forEach(x => { if (x.col != null) x.vcol = +x.col; else { x.vcol = c0; c0 += span(x); } });
    const rh = inRow.some(x => arr(x.kids).length) ? VW.cHead + VW.ch + VW.cPad : VW.bh;
    inRow.forEach(x => {
      const ks = arr(x.kids).map(k => byId[k]).filter(k => k && kidOf[k.id] === x.id), sp = span(x);
      const w = sp * cw + (sp - 1) * VW.gx, lx = x0 + x.vcol * (cw + VW.gx), h = ks.length ? rh : VW.bh;
      place(x, lx, y + (rh - h) / 2, w, h);
      if (!ks.length) return;
      x.vbox = true;
      const kw = (w - 2 * VW.cPad - (ks.length - 1) * VW.cGap) / ks.length;
      ks.forEach((k, i) => { place(k, lx + VW.cPad + i * (kw + VW.cGap), y + VW.cHead, kw, VW.ch); k.vin = x.id; });
      if (x.chain !== false) ks.slice(1).forEach((k, i) => { if (!R.some(([a, b]) => a === ks[i].id && b === k.id)) R.push([ks[i].id, k.id, 'triggering']); });
    });
    f.vrows.push({r, i: ri, y: y - 20, h: rh + 40, label: (f.rows && f.rows[r]) || VLAB(r), ids: inRow.flatMap(x => [x.id, ...arr(x.kids).filter(k => kidOf[k] === x.id)])});
    y += rh + VW.gy;
  });
  return y - VW.gy + 34;
}
// 보드 위에 판단 차트를 직접 그리는 창 (layout 'insight') — 차트 · 값의 기준 · 칸마다 근거 · 근거 위치 · 값을 만든 순서
function insMake(x) { // 값을 만든 순서 — 데이터에서 읽어 맞는지 보여 준다(점검 결과를 대신하지는 않는다)
  const num = v => v !== null && v !== undefined && Number.isFinite(+v);
  let n = 0, ok = true, unit = '';
  if (x.type === 'heatmap') {
    const sc = Object.assign({min: 1, max: 3}, x.scale), cols = arr(x.cols).length, vals = arr(x.values);
    ok = vals.length === arr(x.rows).length && vals.every(r => Array.isArray(r) && r.length === cols && r.every(v => v === null || (num(v) && +v >= sc.min && +v <= sc.max)));
    n = vals.reduce((t, r) => t + (Array.isArray(r) ? r.filter(num).length : 0), 0); unit = tr('칸');
  } else if (x.type === 'bar') { n = arr(x.items).length; ok = arr(x.items).every(i => Array.isArray(i) && num(i[1]) && +i[1] >= 0); unit = tr('항목'); }
  else { n = arr(x.links).length; ok = arr(x.links).every(l => Array.isArray(l) && num(l[2]) && +l[2] > 0 && l[0] !== l[1]); unit = tr('흐름'); }
  const rub = arr(x.rubric).length, bas = x.basis.length, nts = arr(x.notes).length, hm = x.type === 'heatmap';
  const st = (t, d, k) => `<li class="${k}"><i>${k === 'ok' ? '✓' : k === 'na' ? '–' : '!'}</i><span><b>${t}</b><small>${esc(d)}</small></span></li>`;
  return `<ol class="ifm" aria-label="${tr`이 값을 만든 순서`}">` +
    st(tr('기준을 먼저 쓴다'), rub ? tr`${rub}줄` : hm ? tr('기준이 없다') : tr('해당 없음'), rub ? 'ok' : hm ? 'warn' : 'na') +
    st(tr('값을 매긴다'), n ? `${n}${EN ? ' ' + plural(n, unit) : unit}${ok ? '' : tr(' — 범위나 칸 수가 맞지 않다')}` : tr('값이 없다'), ok && n ? 'ok' : 'warn') +
    st(tr('근거를 단다'), bas || nts ? [bas && tr`근거 ${bas}개`, nts && tr`칸마다 ${nts}곳`].filter(Boolean).join(' · ') : tr('근거가 없다'), bas ? 'ok' : 'warn') +
    st(tr('그린다'), INSIGHTS[x.type], ok ? 'ok' : 'warn') + '</ol>';
}
function insBlock(x) {
  const li = t => `<li><span class="cl" title="${esc(t)}">${esc(t)}</span></li>`, notes = arr(x.notes);
  const cap = (items, n = 3) => (items.length > n ? items.slice(0, n).concat(`<li class="more">${tr`외 ${items.length - n}개 — "패널에서 크게 보기"에서`}</li>`) : items).join(''); // 보드 위에는 3개까지, 나머지는 패널에서
  let k = 0;
  const col = (h, body) => `<section><i>${++k}</i><h4>${h}</h4>${body}</section>`;
  const side = (arr(x.rubric).length ? col(tr('값의 기준'), `<ul>${cap(x.rubric.map(li))}</ul>`) : '') +
    (notes.length ? col(tr('칸마다 붙은 근거'), `<ul>${cap(notes.map(([r, c, t]) => `<li><span class="cl" title="${esc(t)}"><b>${esc(insName(r))} · ${esc(insName(c))}</b> ${esc(t)}</span></li>`))}</ul>`) : '') +
    col(tr('근거 · 코드 위치'), x.basis.length ? `<ul>${cap(x.basis.map(li))}</ul>` : `<p class="warn">${tr`근거가 적혀 있지 않다 — 코드로 확인하기 전에는 믿지 않는다.`}</p>`);
  const chart = x.type === 'heatmap' ? insHeat(x, true) : x.type === 'bar' ? insBar(x) : insSankey(x);
  return `<article class="ifb"><header><b>${esc(x.t)}</b><span class="verb">${INSIGHTS[x.type]}</span><button class="go" type="button" data-ins="${esc(x.id)}">${tr`패널에서 크게 보기`}</button>${x.d ? `<p>${esc(x.d)}</p>` : ''}</header>` +
    `<div class="ifg"><div class="ifc">${chart}</div><div class="ifn">${side}</div></div>${insMake(x)}</article>`;
}
function insFrame(f) { return (arr(f.insights).length ? arr(f.insights).map(id => INSI[id]) : INS).filter(Boolean).map(insBlock).join(''); }
const ixAttr = f => { const c = Math.max(1, Math.min(3, +f.cols || 1)); return `class="ifx${c > 1 ? ' ifw' : ''}" style="grid-template-columns:repeat(${c},minmax(0,1fr))"`; };
function layoutInsight(f) { // 같은 글꼴 · 너비로 안 보이는 곳에서 한 번 그려 높이를 잰다(글꼴이 바뀌어도 넘치지 않게 조금 넉넉히)
  const w = f.w - 2 * PAD, m = document.createElement('div');
  m.innerHTML = `<div ${ixAttr(f)}>${f.insHTML = insFrame(f)}</div>`;
  m.style.cssText = `position:absolute;left:-99999px;top:0;visibility:hidden;width:${w}px`;
  document.body.appendChild(m); const h = m.firstChild.offsetHeight; m.remove();
  f.ix = {x: PAD, y: HEAD + 20, w, h: Math.ceil(h * 1.05) + 16};
  return f.ix.y + f.ix.h + G;
}
// 시간 창 = 간트: 시기(plateau)는 위쪽 가로축에 왼쪽 → 오른쪽, 일(wp)은 그 시기 칸 아래 막대.
// 일의 col은 시기의 col과 같은 값, span(선택)은 몇 시기에 걸치나. who가 있으면 who마다 한 줄 띠로 묶는다.
// 한 띠 안에서는 겹치지 않는 막대끼리 같은 줄을 쓴다.
function layoutTime(f) {
  const ps = f.items.filter(x => x.t === 'plateau').sort((a, b) => a.col - b.col);
  const ws = f.items.filter(x => x.t === 'wp');
  const n = Math.max(1, ps.length);
  const at = c => { let best = 0, d = Infinity; ps.forEach((p, i) => { const k = Math.abs(p.col - c); if (k < d) { d = k; best = i; } }); return best; };
  const whos = [...new Set(ws.map(w => w.who || ''))];
  const lanes = whos.some(Boolean);
  const LW = lanes ? 150 : 0, GC = 12, PH = 76, BH = 76, BG = 8;   // BH: 이름 두 줄 + 때 한 줄이 들어가는 높이
  const x0 = PAD + LW, cw = (f.w - PAD - x0 - (n - 1) * GC) / n, colX = i => x0 + i * (cw + GC);
  const top = HEAD + 22;
  ps.forEach((p, i) => place(p, colX(i), top, cw, PH));
  f.tcols = ps.map((p, i) => ({x: colX(i), w: cw, cur: p.s === 'part'}));
  f.vrows = [];
  let y = top + PH + 20;
  (lanes ? whos : ['']).forEach((who, li) => {
    const mine = ws.filter(w => (w.who || '') === who).sort((a, b) => at(a.col) - at(b.col));
    const used = [];
    mine.forEach(w => {
      const a = at(w.col), sp = Math.max(1, Math.min(n - a, Math.round(Number(w.span) || 1)));
      let r = used.findIndex(o => !o.slice(a, a + sp).some(Boolean));
      if (r < 0) { used.push(Array(n).fill(false)); r = used.length - 1; }
      for (let k = a; k < a + sp; k++) used[r][k] = true;
      place(w, colX(a), y + 12 + r * (BH + BG), sp * cw + (sp - 1) * GC, BH);
    });
    const h = Math.max(1, used.length) * (BH + BG) - BG + 24;
    f.vrows.push({i: li, y, h, label: who || (lanes ? tr('그 밖') : ''), ids: mine.map(w => w.id), tl: true});
    y += h + 10;
  });
  f.tbot = y - 10;
  return y - 10 + G;
}
function layout(f) {
  let bottom;
  if (f.layout === 'view') bottom = layoutView(f);
  else if (f.layout === 'ring') {
    const RW = EW + 24, ry = 230, cx = f.w / 2, rx = f.w / 2 - PAD - RW / 2 - 8, cy = HEAD + 40 + ry + EH / 2;
    f.ring.forEach((id, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / f.ring.length; place(byId[id], cx + rx * Math.cos(a) - RW / 2, cy + ry * Math.sin(a) - EH / 2, RW, EH); });
    f.center.forEach((id, i) => place(byId[id], cx - RW / 2, cy - EH - 7 + i * (EH + 14), RW, EH));
    f.ringG = {cx, cy, rx, ry};
    const rest = f.items.filter(x => !f.ring.includes(x.id) && !f.center.includes(x.id));
    bottom = rows(f, rest, cy + ry + EH / 2 + 48);
  } else if (f.layout === 'time') {
    bottom = layoutTime(f);
  } else if (f.layout === 'screens') {
    const cols = 4, gap = 30, cw = (f.w - 2 * PAD - (cols - 1) * gap) / cols, ih = Math.round(cw * 820 / 1280), ch = ih + 430;
    SCR.forEach((x, i) => { x.lx = PAD + (i % cols) * (cw + gap); x.ly = HEAD + 26 + Math.floor(i / cols) * (ch + gap); x.w = cw; x.h = ch; x.ih = ih; });
    bottom = HEAD + 26 + Math.ceil(SCR.length / cols) * (ch + gap) - gap + G;
  } else if (f.layout === 'cards') {
    const cs = cardsOf(f), cols = f.cols || 4, gap = 30, cw = (f.w - 2 * PAD - (cols - 1) * gap) / cols;
    const ih = cs.some(hasPic) ? Math.round(cw * (f.imgRatio || 0.625)) : 0, ch = f.ch || (ih ? ih + 360 : 660);
    cs.forEach((x, i) => { x.lx = PAD + (i % cols) * (cw + gap); x.ly = HEAD + 26 + Math.floor(i / cols) * (ch + gap); x.w = cw; x.h = ch; x.ih = hasPic(x) ? ih : 0; });
    bottom = HEAD + 26 + Math.ceil(cs.length / cols) * (ch + gap) - gap + G;
  } else if (f.layout === 'matrix') {
    f.mx = {x: PAD, y: HEAD + 20, w: f.w - 2 * PAD, h: 70 + MXR.length * 39};
    bottom = f.mx.y + f.mx.h + G;
  } else if (f.layout === 'objects') bottom = layoutObjects(f);
  else if (f.layout === 'datamap') bottom = layoutData(f);
  else if (f.layout === 'insight') bottom = layoutInsight(f);
  else bottom = rows(f, f.items, HEAD + 26);
  bottom = seqs(f, bottom);
  f.h = Math.round(bottom + PAD - G);
}
[...FRAMES].sort((a, b) => (a.layout === 'datamap') - (b.layout === 'datamap')).forEach(layout);

// 배치: BOARD.arrange = [열, 열, …], 열 = [줄, 줄, …], 줄 = [창 id, …]. 없거나 빠진 창은 첫 열 아래에 셋씩 놓는다.
(function arrange() {
  const seen = new Set();
  const cols = (arr(B.arrange).length ? B.arrange : [[]]).map(c => arr(c).map(r => (Array.isArray(r) ? r : [r]).filter(id => FR[id] && !seen.has(id) && seen.add(id))).filter(r => r.length));
  const restV = FRAMES.filter(f => !seen.has(f.id) && AUD(f) === 'view').map(f => f.id);
  restV.forEach(id => seen.add(id));
  const rest = FRAMES.filter(f => !seen.has(f.id)).map(f => f.id);
  for (let i = 0; i < rest.length; i += 3) cols[0].push(rest.slice(i, i + 3));
  if (restV.length) cols.unshift(restV.map(id => [id]));
  let x0 = 0;
  cols.forEach(col => {
    let y = 0, wmax = 0;
    col.forEach(row => {
      let x = x0, hmax = 0;
      row.forEach(id => { const f = FR[id]; f.x = x; f.y = y; x += f.w + 60; hmax = Math.max(hmax, f.h); });
      wmax = Math.max(wmax, x - 60 - x0); y += hmax + GY;
    });
    x0 += wmax + GX * 2;
  });
})();
E.forEach(it => { const f = FR[it.f]; it.x = f.x + it.lx; it.y = f.y + it.ly; });
UC.forEach(u => { const f = FR[u.f]; u.x = f.x + u.lx; u.y = f.y + u.ly; });
if (FSCR) SCR.forEach(x => { const f = FSCR; x.x = f.x + x.lx; x.y = f.y + x.ly; });
CARDS.forEach(x => { const f = FR[x.f]; x.x = f.x + x.lx; x.y = f.y + x.ly; });
const WORLD = FRAMES.reduce((a, f) => ({w: Math.max(a.w, f.x + f.w), h: Math.max(a.h, f.y + f.h)}), {w: 0, h: 0});

/* ───────── 그리기 ───────── */
const $ = s => document.querySelector(s);
document.title = B.title || 'archi-board';
document.body.insertAdjacentHTML('afterbegin', SHELL);
const board = $('#board'), world = $('#world');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function counts(items) {
  const c = {done: 0, part: 0, todo: 0, cand: 0, gone: 0};
  items.forEach(x => { if (c[x.s] !== undefined) c[x.s]++; });
  return c;
}
function meter(c, tl) {
  const tot = c.done + c.part + c.todo + c.cand + c.gone;
  if (!tot) return '';
  return `<span class="mbar${tl ? ' tl' : ''}">` + ['done','part','todo','cand','gone'].map(k => c[k] ? `<i class="${k}" style="width:${c[k] / tot * 100}%"></i>` : '').join('') + '</span>';
}
function countText(c, L = ST) { return ['done','part','todo','cand','gone'].filter(k => c[k]).map(k => `${L[k]} ${c[k]}`).join(' · '); }

FRAMES.forEach(f => {
  f.c = counts(f.layout === 'datamap' ? DM : f.layout === 'cards' ? cardsOf(f) : f.layout === 'time' ? f.items.filter(x => x.t === 'wp') : f.items);
  f.stl = f.layout === 'time' ? TST.wp : ST;
  const d = document.createElement('section');
  d.className = `fr w${f.weight}` + (f.main ? ' main' : '') + (f.layout === 'view' ? ' vf' : '') + (f.map ? ' mapf' : '');
  d.dataset.aud = AUD(f); d.dataset.fid = f.id;
  d.style.cssText = `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px`;
  const vm = f.layout !== 'view';
  d.innerHTML = `<button class="fh" type="button"><span class="fk">${esc(f.kicker)}</span><span class="ft">${esc(f.title)}</span>${vm ? `<span class="fm">${countText(f.c, f.stl)} ${meter(f.c, f.layout === 'time')}</span>` : f.sub ? `<span class="fm">${esc(f.sub)}</span>` : ''}</button>` +
    f.bands.map(b => `<div class="band" data-l="${b.lk}" style="top:${b.y}px;height:${b.h}px"><span>${LK[b.lk]}</span></div>`).join('') +
    arr(f.vrows).map(b => `<div class="vband${b.i % 2 ? ' odd' : ''}${b.tl ? ' tl' : ''}" style="top:${b.y}px;height:${b.h}px"><span>${esc(b.label)}</span></div>`).join('') +
    arr(f.tcols).map(c => `<div class="tcol${c.cur ? ' cur' : ''}" style="left:${c.x - 6}px;width:${c.w + 12}px;top:${HEAD + 14}px;height:${f.tbot - HEAD - 14}px"></div>`).join('');
  d.querySelector('.fh').addEventListener('click', () => { if (!moved && !seqOn) openFrame(f.id); });
  if (f.layout === 'insight') {
    d.insertAdjacentHTML('beforeend', `<div ${ixAttr(f).replace('style="', `style="left:${f.ix.x}px;top:${f.ix.y}px;width:${f.ix.w}px;`)}>${f.insHTML}</div>`);
    d.querySelector('.ifx').addEventListener('click', ev => {
      const t = ev.target.closest('[data-go],[data-obj],[data-dm],[data-ins]');
      if (!t || moved) return;
      if (t.dataset.ins) openInsight(t.dataset.ins); else if (t.dataset.go) select(t.dataset.go, true); else if (t.dataset.obj) openObj(t.dataset.obj); else openData(t.dataset.dm);
    });
  }
  $('#frames').append(d); f.dom = d;

  const s = document.createElement('button');
  s.type = 'button'; s.className = `sum w${f.weight}` + (f.main ? ' main' : '') + (f.layout === 'objects' || f.layout === 'datamap' || f.layout === 'view' ? ' objs' : '');
  s.dataset.aud = AUD(f);
  s.style.cssText = `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;--z:${Math.min(1.4, Math.max(1, Math.min(f.w / 1000, f.h / 1100))).toFixed(2)}`;
  s.innerHTML = `<span class="sk">${esc(f.kicker)}</span><span class="st">${esc(f.title)}</span>` + (f.h > 420 ? `<span class="ss">${esc(f.sub)}</span>` : '') + (vm ? meter(f.c, f.layout === 'time') + `<span class="sc">${countText(f.c, f.stl)}</span>` : '');
  s.addEventListener('click', () => { if (!moved) openFrame(f.id); });
  $('#sums').append(s); f.sum = s;
});

// ArchiMate 표기 그림 — 상자 오른쪽 위의 작은 그림(행위자 · 서비스 · 프로세스 · 사건 · 구성요소 · 객체 · 노드 …)
const ICON = {
  bactor: '<circle cx="11" cy="3.2" r="2.2"/><path d="M11 5.4v5.4M7 7.6h8M11 10.8l-3.4 4M11 10.8l3.4 4"/>', stakeholder: '<rect x="2" y="3" width="18" height="10" rx="5"/><path d="M6 3v10"/>',
  brole: '<rect x="4" y="4" width="14" height="9" rx="4.5"/><ellipse cx="18" cy="8.5" rx="2.4" ry="4.5"/>',
  bservice: '<rect x="2" y="4" width="18" height="9" rx="4.5"/>', aservice: '<rect x="2" y="4" width="18" height="9" rx="4.5"/>', tservice: '<rect x="2" y="4" width="18" height="9" rx="4.5"/>',
  bprocess: '<path d="M2 6h11V2.5l7 6-7 6V11H2z"/>', bevent: '<path d="M2 3h13l4 5.5-4 5.5H2l4-5.5z"/>',
  acomp: '<rect x="6" y="2" width="14" height="13" rx="1"/><rect x="3" y="4.5" width="6" height="2.6"/><rect x="3" y="9.5" width="6" height="2.6"/>',
  aiface: '<circle cx="15" cy="8.5" r="4"/><path d="M2 8.5h9"/>',
  dobject: '<rect x="3" y="2.5" width="16" height="12" rx="1"/><path d="M3 6.5h16"/>', bobject: '<rect x="3" y="2.5" width="16" height="12" rx="1"/><path d="M3 6.5h16"/>',
  node: '<path d="M3 6.5h13v8.5H3zM3 6.5l3-3.5h13l-3 3.5M19 3v8.5l-3 3.5"/>', syssw: '<circle cx="10" cy="9" r="5.5"/><path d="M12.5 4.3A5.5 5.5 0 0 1 18 9.5"/>',
  artifact: '<path d="M5 2h8l4 4v9H5zM13 2v4h4"/>', goal: '<circle cx="11" cy="8.5" r="6"/><circle cx="11" cy="8.5" r="3"/><circle cx="11" cy="8.5" r=".6"/>',
  outcome: '<circle cx="10" cy="9" r="5.5"/><circle cx="10" cy="9" r="2.4"/><path d="M10 9l8-6M15 3h3v3"/>', principle: '<rect x="5" y="2" width="12" height="13" rx="1"/><path d="M11 5v5M11 12.5v.4"/>',
  driver: '<circle cx="11" cy="8.5" r="5"/><path d="M11 1.5v14M4 8.5h14M6 3.5l10 10M16 3.5l-10 10"/>', constraint: '<path d="M6 3h14l-4 11H2z"/><path d="M8 3l-4 11"/>', requirement: '<path d="M6 3h14l-4 11H2z"/>',
  assessment: '<circle cx="9" cy="7.5" r="4.5"/><path d="M12.4 10.9l5 4.6"/>', capability: '<path d="M3 15h5v-4h5V7h5v8H3"/>', wp: '<rect x="2" y="4" width="18" height="9" rx="4.5"/><path d="M13 2l3 2-3 2"/>'
};
const isView = it => FR[it.f] && FR[it.f].layout === 'view';
const isTime = it => FR[it.f] && FR[it.f].layout === 'time' && TST[it.t];
const stName = it => (isTime(it) ? TST[it.t] : ST)[it.s];
const VST = {part: tr('일부'), todo: tr('아직'), cand: tr('후보'), gone: tr('뺌')};
if (STN) Object.keys(VST).forEach(k => { if (typeof STN[k] === 'string' && STN[k].trim()) VST[k] = ST[k]; }); // 보드가 이름을 적은 상태는 귀퉁이에서도 그 이름
[...E].sort((a, b) => (b.vbox ? 1 : 0) - (a.vbox ? 1 : 0)).forEach(it => {
  const [ko, , lk, sh] = TYPES[it.t];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `el sh-${sh} st-${it.s}` + (isView(it) ? ' vw' + (it.vbox ? ' vbox' : '') + (FR[it.f].map ? ' mp' + (mapWide(it) ? ' wide' : '') : '') : '') + (isTime(it) ? ` tm tm-${it.t}` : '');
  b.dataset.l = it.t === 'plateau' ? 'pla' : lk;
  b.dataset.aud = AUD(FR[it.f]); b.dataset.fid = it.f;
  b.style.cssText = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px`;
  const chg = it.ch ? `<b class="chip chg" title="${esc(it.ch)}">${tr`바뀜`}</b>` : ''; // 1.6: 바뀐 상자(ch) 표시
  if (isView(it)) b.innerHTML = (ICON[it.t] ? `<svg class="vic" viewBox="0 0 22 17" aria-hidden="true">${ICON[it.t]}</svg>` : '') + (VST[it.s] ? `<b class="chip ${it.s}">${VST[it.s]}</b>` : '') + chg +
    `<span class="vn">${esc(it.n)}</span>` + (it.sub ? `<span class="vs">${esc(it.sub)}</span>` : '');
  else if (isTime(it)) {
    const lane = (FR[it.f].vrows || []).some(r => r.label && r.ids.includes(it.id));
    const ew = it.t === 'wp' ? [it.when, lane ? '' : it.who].filter(Boolean).join(' · ') : (it.sub || '');
    b.innerHTML = `<span class="en">${stName(it) ? `<b class="chip ${it.s}">${stName(it)}</b>` : ''}${chg}${esc(it.n)}</span>` + (ew ? `<span class="ew">${esc(ew)}</span>` : '');
  } else b.innerHTML = `<span class="et"><i>${EN ? ko.replace(/^Application /, 'App ') : ko}${it.no ? ' ' + esc(it.no) : ''}</i>${ST[it.s] ? `<b class="chip ${it.s}">${ST[it.s]}</b>` : ''}${chg}</span><span class="en">${esc(it.n)}</span>` +
    (it.t === 'wp' ? `<span class="ew">${esc(it.when)} · ${esc(it.who)}</span>` : '');
  b.addEventListener('click', () => { if (!moved) select(it.id, false); });
  $('#els').append(b); it.dom = b;
});

// 창 안의 순서
const rowName = el => ROWN[el] || byId[el].n;
const layerOf = el => TYPES[byId[el].t][2];
UC.forEach(u => {
  const n = u.lanes.length, lw = u.w / n, cx = i => lw * (i + .5), li = {};
  u.lanes.forEach((k, i) => { li[k] = i; });
  const yAt = k => SQ.head + SQ.lane + k * SQ.row + SQ.row - 12;
  let h = `<div class="sqh"><div class="sqt"><small>${tr`유즈케이스 · ${u.steps.length}칸`}</small><b>${esc(u.t)}</b><span>${esc(u.d)}</span></div><button class="btn pri" type="button" data-play>▶ ${tr`이야기로 따라가기`}</button></div>`;
  let sv = '', all = '';
  const top = SQ.head + SQ.lane;
  u.lanes.forEach((k, i) => {
    const el = LN[k][1];
    h += `<button class="lh" type="button" data-el="${el}" data-o="${L2O(k)}" data-l="${layerOf(el)}" style="left:${cx(i) - lw / 2 + 6}px;width:${lw - 12}px">${esc(LN[k][0])}</button>`;
    sv += `<line class="ll" x1="${cx(i)}" y1="${top - 4}" x2="${cx(i)}" y2="${u.h - 10}"/>`;
  });
  let labels = '';
  u.steps.forEach((x, k) => {
    const a = li[x.a], b = li[x.b], y = yAt(k);
    let p, L, W, self = a === b;
    if (self) {
      const c = cx(a); p = `M${c + 3} ${y - 18}H${c + 34}V${y}H${c + 9}`;
      L = c + 42; W = Math.max(Math.min(lw * 1.9, u.w - L - 8), 150);
      if (L + W > u.w - 4) L = u.w - 4 - W;
    } else {
      const x1 = cx(a) + (b > a ? 4 : -4), x2 = cx(b) + (b > a ? -7 : 7);
      p = `M${x1} ${y}H${x2}`;
      const lo = Math.min(x1, x2), span = Math.abs(x2 - x1);
      W = Math.max(span - 16, 230); L = clamp(lo + span / 2 - W / 2, 4, u.w - W - 4);
    }
    all += p;
    sv += `<path class="sa${x.r ? ' ret' : ''}" data-m="${x.r ? 'open' : 'triF'}" d="${p}" marker-end="url(#m-${x.r ? 'open' : 'triF'})"/>`;
    labels += `<div class="sl${self ? ' self' : ''}" style="left:${L}px;width:${W}px;top:${y - SQ.row + 12}px;height:${SQ.row - 18}px"><p><b class="n">${k + 1}</b>${x.alt ? `<span class="alt">${esc(x.alt)}</span>` : ''}${esc(x.t)}${x.c ? `<code>${esc(x.c)}</code>` : ''}</p></div>`;
  });
  const dot = reduce ? '' : `<circle class="sdot" r="5.5"><animateMotion dur="${(u.steps.length * 1.3).toFixed(1)}s" repeatCount="indefinite" path="${all}"/></circle>`;
  const d = document.createElement('div');
  d.className = 'seq'; d.dataset.aud = AUD(FR[u.f]); d.dataset.fid = u.f;
  d.style.cssText = `left:${u.x}px;top:${u.y}px;width:${u.w}px;height:${u.h}px`;
  d.innerHTML = `<svg width="${u.w}" height="${u.h}" aria-hidden="true">${sv}${dot}</svg>` + h + labels;
  d.querySelector('[data-play]').addEventListener('click', () => { if (!moved) openUStory(u.id); });
  d.querySelectorAll('.lh').forEach(b => b.addEventListener('click', () => { if (moved) return; const o = b.dataset.o; if (OBJ[o]) openObj(o); else openApp(b.dataset.el); }));
  $('#seqs').append(d);
  u.dom = d; u.arrows = [...d.querySelectorAll('.sa')]; u.labels = [...d.querySelectorAll('.sl')]; u.heads = [...d.querySelectorAll('.lh')];
});

// 앱 화면 카드
if (FSCR) SCR.forEach((x, i) => {
  const d = document.createElement('article');
  d.className = 'scr'; d.dataset.aud = AUD(FSCR); d.dataset.fid = FSCR.id;
  d.style.cssText = `left:${x.x}px;top:${x.y}px;width:${x.w}px;height:${x.h}px`;
  d.innerHTML = `<button class="shot" type="button" style="height:${x.ih}px" aria-label="${tr`${esc(x.t)} 크게 보기`}"><img src="${urlOf(IMG[x.img] || x.img)}" alt="${esc(x.t)}" loading="lazy" decoding="async"></button>` +
    `<div class="sb"><div class="st1"><em>${i + 1}</em><b>${esc(x.t)}</b></div><span class="url">${esc(x.url)}</span>` +
    `<h4>${tr`움직이면 이렇게 보인다`}</h4><p class="mv" style="margin:0">${esc(x.mv)}</p>` +
    `<h4>${tr`프론트 — 이어진 기능`}</h4><ul>${x.fe.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` +
    `<h4>${tr`백엔드 — 뒤에서 도는 길`}</h4><ul class="bk">${x.be.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` +
    `<div class="sacts">${UCI[x.uc] ? `<button class="btn pri" type="button" data-p>▶ ${esc(UCI[x.uc].t)}</button>` : ''}${x.els.map(id => `<button class="btn" type="button" data-e="${id}">${esc(byId[id].n)}</button>`).join('')}</div></div>`;
  d.querySelector('.shot').addEventListener('click', () => { if (!moved) openShot(i); });
  const dp = d.querySelector('[data-p]'); if (dp) dp.addEventListener('click', () => { if (!moved) playUC(x.uc, x.k); });
  d.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { if (!moved) select(b.dataset.e, true); }));
  $('#seqs').append(d); x.dom = d;
});
// 카드 창의 카드
// 칸: p 글 · say 말풍선 · list 목록(항목은 글 또는 [글, 출처]) · code [무엇, 파일]. full: 두 줄 다, box: 점선 상자(제안 · 후보), badge: 제목 옆 표
const cardSec = c => {
  const cls = [c.full || c.box ? 'full' : '', c.box ? 'box' : ''].filter(Boolean).join(' '), at = cls ? ` class="${cls}"` : '';
  const h = c.h || c.badge ? `<h5>${esc(c.h || '')}${c.badge ? ` <span class="rq">${esc(c.badge)}</span>` : ''}</h5>` : '';
  if (c.say != null) return `<div${at}>${h}<p class="say">${esc(c.say)}</p></div>`;
  if (c.list) return `<div${at}>${h}<ul>${c.list.map(t => Array.isArray(t) ? `<li>${esc(t[0])}${t[1] ? `<small class="src">${esc(t[1])}</small>` : ''}</li>` : `<li>${esc(t)}</li>`).join('')}</ul></div>`;
  if (c.code) return `<div${at}>${h}<ul class="how">${c.code.map(([t, k]) => `<li>${esc(t)}${k ? `<code>${esc(k)}</code>` : ''}</li>`).join('')}</ul></div>`;
  return `<div${at}>${h}<p>${esc(c.p || '')}</p></div>`;
};
const cardName = id => { const y = CI[id]; return `${y.no ? y.no + ' ' : ''}${y.n}`; };
CARDS.forEach(x => {
  const f = FR[x.f], d = document.createElement('article');
  d.className = 'cd' + (hasPic(x) ? ' pic' : '') + (f.notes ? ' nt' : ''); d.dataset.aud = AUD(f); d.dataset.fid = f.id;
  d.style.cssText = `left:${x.x}px;top:${x.y}px;width:${x.w}px;height:${x.h}px`;
  const tags = x.refs.map(r => `<span class="rq">${esc(r)}</span>`).join('') +
    x.els.filter(id => byId[id]).map(id => `<button class="go" type="button" data-e="${id}">${esc(byId[id].n)}</button>`).join('') +
    x.from.map(id => `<button class="go sg" type="button" data-cd="${esc(id)}" title="${esc(cardName(id))}">← ${esc(CI[id].no || CI[id].n)}</button>`).join('');
  const acts = x.to.map(id => `<button class="btn" type="button" data-cd="${esc(id)}">→ ${esc(cardName(id))}</button>`).join('') +
    x.links.map(l => `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('');
  d.innerHTML = (hasPic(x) ? `<button class="shot" type="button" style="height:${x.ih}px" aria-label="${tr`${esc(cardName(x.id))} 크게 보기`}">${picTag(x.dia, x.img, cardName(x.id), x.hl, f.fit && Math.round(x.ih / x.w * 1000) / 1000)}</button>` : '') +
    `<header>${x.no ? `<em class="${x.alt ? 'br' : ''}">${esc(x.no)}</em>` : ''}<div class="sh">${x.k ? `<small>${esc(x.k)}</small>` : ''}<b>${esc(x.n)}</b></div>${x.tag ? `<span class="stp">${esc(x.tag)}</span>` : ''}${cst(x) ? `<b class="chip ${x.s || 'part'}">${esc(cst(x))}</b>` : ''}</header>` +
    `<div class="sbd">${x.lead ? `<p class="lead full">${esc(x.lead)}</p>` : ''}${x.sections.map(cardSec).join('')}` +
    (tags ? `<div class="tags full">${tags}</div>` : '') + (acts ? `<div class="sacts full">${acts}</div>` : '') + `</div>` +
    (f.notes ? `<div class="notes"><h5>${esc(f.notes.title || tr('메모'))}<span data-cnt></span></h5><ul class="nl" data-list></ul>` +
      `<form class="nf" data-form><input id="note-${esc(x.id)}" aria-label="${tr`${esc(cardName(x.id))}에 ${esc(f.notes.title || tr('메모'))}`}" maxlength="300" autocomplete="off" placeholder="${esc(f.notes.placeholder || tr('한 줄로 적는다'))}" disabled><button class="btn pri" type="submit" disabled>${tr`더하기`}</button></form>` +
      `<p class="nmsg" data-msg>${tr`불러오는 중…`}</p></div>` : '');
  const sh = d.querySelector('.shot'); if (sh) sh.addEventListener('click', () => { if (!moved) openCardShot(x.id); });
  d.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { if (!moved) select(b.dataset.e, true); }));
  d.querySelectorAll('[data-cd]').forEach(b => b.addEventListener('click', () => { if (!moved) showCard(b.dataset.cd); }));
  $('#seqs').append(d); x.dom = d;
});
function showCard(id) {
  stopTour(); clearFocus();
  const x = CI[id];
  board.classList.add('focus'); x.dom.classList.add('on');
  x.to.concat(x.from).forEach(y => CI[y].dom.classList.add('on'));
  x.els.forEach(e => byId[e] && byId[e].dom.classList.add('on'));
  fly(camFor({x: x.x, y: x.y, w: x.w, h: x.h}, 30));
}
// 카드 메모 — 창의 notes: {collection, key}. claude.ai에서 db가 열리고 쓸 권한이 있을 때만 적는다. 다른 곳에서는 안내만.
const NOTES = Object.fromEntries(CARDS.map(x => [x.id, []]));
const NCOL = {};
function noteMsg(x, t, err) { const m = x.dom.querySelector('[data-msg]'); if (!m) return; m.textContent = t; m.classList.toggle('err', !!err); m.hidden = !t; }
function renderNotes(x) {
  const ul = x.dom.querySelector('[data-list]'); if (!ul) return;
  const list = NOTES[x.id], col = NCOL[x.f];
  x.dom.querySelector('[data-cnt]').textContent = list.length ? tr`${list.filter(n => n.done).length} / ${list.length} 끝냄` : '';
  ul.innerHTML = list.map(n => `<li class="${n.done ? 'done' : ''}"><input type="checkbox" id="nd-${esc(n.id)}" data-done="${esc(n.id)}"${n.done ? ' checked' : ''}${col ? '' : ' disabled'} aria-label="${tr`끝냄`}"><span>${esc(n.text)}</span>${col ? `<button type="button" data-del="${esc(n.id)}" aria-label="${tr`지우기`}">${tr`지우기`}</button>` : ''}</li>`).join('');
}
FRAMES.filter(f => f.layout === 'cards' && f.notes && f.notes.collection).forEach(f => (async () => {
  const cs = cardsOf(f), key = f.notes.key || 'card';
  let db = null, user = null, can = null;
  try { db = await (window.claude && window.claude.use ? window.claude.use('db') : null); } catch (_) { db = null; }
  if (!db) { cs.forEach(x => noteMsg(x, f.notes.off || tr('claude.ai에서 열면 여기에 적을 수 있다.'))); return; }
  try { user = await window.claude.use('user'); } catch (_) { user = null; }
  try { can = user ? await user.can('data.write') : null; } catch (_) { can = null; }
  const col = db.collection(f.notes.collection);
  col.onSnapshot(snap => {
    cs.forEach(x => { NOTES[x.id] = []; });
    snap.docs.forEach(doc => { const v = doc.data() || {}; if (NOTES[v[key]] && cs.includes(CI[v[key]]) && typeof v.text === 'string') NOTES[v[key]].push({id: doc.id, text: v.text, done: !!v.done, at: +v.at || 0}); });
    cs.forEach(x => { NOTES[x.id].sort((a, b) => a.at - b.at); renderNotes(x); noteMsg(x, NOTES[x.id].length ? '' : NCOL[f.id] ? tr('아직 적은 것이 없다. 한 줄로 적고 더하기를 누른다.') : tr('읽기만 할 수 있다.')); });
  }, () => { cs.forEach(x => noteMsg(x, tr('적은 것을 불러오지 못했다. 다시 열어 본다.'), true)); });
  if (can === false) return;
  NCOL[f.id] = col;
  cs.forEach(x => {
    const fm = x.dom.querySelector('[data-form]'), inp = fm.querySelector('input'), btn = fm.querySelector('button');
    inp.disabled = false; btn.disabled = false;
    fm.addEventListener('submit', async ev => {
      ev.preventDefault();
      const text = inp.value.trim(); if (!text) return;
      btn.disabled = true;
      try { await col.add({[key]: x.id, text: text.slice(0, 300), done: false, at: Date.now()}); inp.value = ''; }
      catch (e) { noteMsg(x, e && e.code === 'invalid_argument' ? tr('이 보드에 적을 권한이 없다. 읽기만 할 수 있다.') : tr('저장하지 못했다. 잠시 뒤 다시 누른다.'), true); }
      btn.disabled = false;
    });
    const ul = x.dom.querySelector('[data-list]');
    ul.addEventListener('click', async ev => { const del = ev.target.closest('[data-del]'); if (del) { try { await col.doc(del.dataset.del).delete(); } catch (_) { noteMsg(x, tr('지우지 못했다. 잠시 뒤 다시 누른다.'), true); } } });
    ul.addEventListener('change', async ev => { const t = ev.target.closest('[data-done]'); if (t) { try { await col.doc(t.dataset.done).update({done: t.checked}); } catch (_) { t.checked = !t.checked; noteMsg(x, tr('바꾸지 못했다. 잠시 뒤 다시 누른다.'), true); } } });
    renderNotes(x);
  });
})());
function cardPanel(f) {
  const cs = cardsOf(f), tot = cs.reduce((a, x) => a + NOTES[x.id].length, 0);
  const lk = f.links || [];
  // 창 옆 칸에 더하는 목록: more: [{h, list, ol}] — 항목은 **굵게**가 된다
  return (f.more || []).map(m => `<div><h3>${esc(m.h || '')}</h3><${m.ol ? 'ol' : 'ul class="dot"'}>${(m.list || []).map(t => `<li>${md(t)}</li>`).join('')}</${m.ol ? 'ol' : 'ul'}></div>`).join('') + (lk.length ? `<div class="row">${lk.map(l => `<a class="btn pri" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join('')}</div>` : '') +
    `<div><h3>${tr`카드 ${cs.length}`}${f.notes ? ` · ${esc(f.notes.title || tr('메모'))} ${tot}` : ''}</h3><ul class="sclist">${cs.map(x => `<li><button class="go" type="button" data-cd="${esc(x.id)}">${esc(cardName(x.id))}<small>${[x.tag, cst(x)].filter(Boolean).map(esc).join(' · ')}</small></button><span class="sn">${NOTES[x.id].length ? NOTES[x.id].map(n => (n.done ? '✓ ' : '· ') + esc(n.text)).join('<br>') : x.to.length ? '→ ' + x.to.map(id => esc(CI[id].no || CI[id].n)).join(' · ') : ''}</span></li>`).join('')}</ul></div>`;
}
const lb = $('#lightbox');
// 못 받은 그림 — 빈칸 대신 "그림을 못 받았다"를 둔다. 설명(캡션)은 그대로 있고, 크게 보기를 누르면 다시 받아 본다
$('#app').addEventListener('error', ev => {
  const i = ev.target; if (!i || i.tagName !== 'IMG' || !i.getAttribute('src')) return;
  i.classList.add('lost'); if (i.parentElement.querySelector('.lostp')) return;
  const b = i.closest('button[aria-label]'); if (b && !b.dataset.was) { b.dataset.was = b.getAttribute('aria-label'); b.setAttribute('aria-label', `${b.dataset.was} · ${tr('그림을 못 받았다')}`); } // 단추 이름이 안쪽 글을 덮어 읽으므로 이름에도 적는다
  i.insertAdjacentHTML('afterend', `<span class="lostp">${tr`그림을 못 받았다`}${i.alt && i.id !== 'lbImg' && !(i.closest('figure') || lb).querySelector('figcaption') ? `<small>${esc(i.alt)}</small>` : ''}</span>`);
}, true);
$('#app').addEventListener('load', ev => { const i = ev.target; if (i && i.tagName === 'IMG' && i.classList.contains('lost')) { i.classList.remove('lost'); const p = i.parentElement.querySelector('.lostp'); if (p) p.remove(); const b = i.closest('button[data-was]'); if (b) { b.setAttribute('aria-label', b.dataset.was); delete b.dataset.was; } } }, true);
function openCardShot(id) { const x = CI[id]; openImg(x.img ? imgNow(x.img) : '', cardName(id), x.dia, x.hl); }
function openShot(i) { const x = SCR[i]; openImg(IMG[x.img] || x.img, `${i + 1}. ${x.t}`); }
lb.addEventListener('click', () => { lb.hidden = true; });
function showScreen(i) {
  stopTour(); clearFocus();
  const x = SCR[i];
  board.classList.add('focus'); x.dom.classList.add('on');
  x.els.forEach(id => byId[id].dom.classList.add('on'));
  fly(camFor({x: x.x, y: x.y, w: x.w, h: x.h}, 30));
}


// 객체 지도 그리기
const NS = 'http://www.w3.org/2000/svg';
const rectOf = o => ({x: o.x, y: o.y, w: o.w, h: o.h});
// 작은 순서도: 세로 줄은 사람이나 앱, 가로 줄은 한 칸. 이 객체의 줄과 이 객체가 닿는 칸만 파랗게.
function miniSeq(u, oid, W, H, cls) {
  const n = u.lanes.length, m = u.steps.length, X = i => 6 + (W - 12) * (i + .5) / n, Y = k => 7 + (H - 12) * (k + .5) / m, li = {};
  u.lanes.forEach((k, i) => { li[k] = i; });
  let s = '';
  u.lanes.forEach((k, i) => { s += `<line class="ml${L2O(k) === oid ? ' me' : ''}" x1="${X(i)}" y1="2" x2="${X(i)}" y2="${H - 2}"/>`; });
  u.steps.forEach((x, k) => {
    const a = X(li[x.a]), b = X(li[x.b]), y = Y(k), me = L2O(x.a) === oid || L2O(x.b) === oid, c = `ms${me ? ' me' : ''}${x.r ? ' r' : ''}`;
    if (a === b) s += `<path class="${c}" d="M${a} ${y - 2.5}h7v5h-6"/>`;
    else { const dir = b > a ? 1 : -1; s += `<path class="${c}" d="M${a} ${y}H${b - dir * 2}"/><path class="${c} hd" d="M${b} ${y}l${-dir * 5} -2.6v5.2z"/>`; }
  });
  return `<svg class="${cls || 'mseq'}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`;
}
let OSVG = null;
const head = t => String(t).split(' — ')[0];
(function objects() {
  if (!FO) return;
  const f = FO, layer = $('#seqs');
  PKG.forEach(p => {
    p.x = f.x + p.lx; p.y = f.y + p.ly;
    const d = document.createElement('div');
    d.className = 'pkg'; d.dataset.l = p.l; d.dataset.aud = AUD(FO); d.dataset.fid = FO.id;
    d.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px`;
    d.innerHTML = `<h4>${esc(p.n)}</h4><p>${esc(p.d)}</p>`;
    layer.append(d); p.dom = d;
  });
  OIDS.forEach(id => { const o = OBJ[id]; o.x = f.x + o.lx; o.y = f.y + o.ly; });
  // 선의 양 끝: 같은 줄이면 둘 다 위쪽, 다른 줄이면 위 객체의 아래쪽과 아래 객체의 위쪽. 한 변에 닿는 끝은 상대 위치 순서로 고르게 편다.
  const ends = new Map(), side = (id, s) => { const k = id + s; if (!ends.has(k)) ends.set(k, []); return ends.get(k); };
  OE.forEach(e => {
    const A = OBJ[e.a], B = OBJ[e.b];
    if (A.row === B.row) { e.sa = 't'; e.sb = 't'; } else if (A.row < B.row) { e.sa = 'b'; e.sb = 't'; } else { e.sa = 't'; e.sb = 'b'; }
    side(e.a, e.sa).push({e, end: 'a', ox: B.x + B.w / 2});
    side(e.b, e.sb).push({e, end: 'b', ox: A.x + A.w / 2});
  });
  ends.forEach((list, k) => {
    const o = OBJ[k.slice(0, -1)], s = k.slice(-1);
    list.sort((p, q) => p.ox - q.ox);
    list.forEach((p, i) => { p.e['p' + p.end] = [o.x + 24 + (o.w - 48) * (i + 1) / (list.length + 1), s === 't' ? o.y : o.y + o.h]; });
  });
  let sv = '', lab = '';
  OE.forEach((e, i) => {
    const [x1, y1] = e.pa, [x2, y2] = e.pb;
    let p1, p2;
    if (e.sa === e.sb) { const h = 46 + Math.min(120, Math.abs(x2 - x1) * .09); p1 = [x1, y1 - h]; p2 = [x2, y2 - h]; }
    else { const my = (y1 + y2) / 2; p1 = [x1, my]; p2 = [x2, my]; }
    const ye = y2 + (e.sb === 't' ? -3 : 3);
    e.d = `M${x1} ${y1}C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${x2} ${ye}`;
    const w = 1.4 + Math.min(e.n, 6) * .45;
    sv += `<path class="oe${e.n ? '' : ' x'}" data-i="${i}" d="${e.d}" stroke-width="${w.toFixed(2)}" marker-end="url(#m-triF)"/>`;
    const mx = (x1 + 3 * p1[0] + 3 * p2[0] + x2) / 8, my = (y1 + 3 * p1[1] + 3 * p2[1] + ye) / 8;
    const first = e.list[0], txt = e.n ? tr`${e.n}번 · ${e.list.map(x => x.u.s).filter((v, j, a) => a.indexOf(v) === j).join(' · ')}` : e.t;
    const tw = chw(txt, 12.5) + 22;
    lab += `<g class="oel" data-i="${i}"><rect x="${mx - tw / 2}" y="${my - 15}" width="${tw}" height="30" rx="15"/><text x="${mx}" y="${my + 5}" text-anchor="middle">${esc(txt)}</text></g>`;
  });
  const g = document.createElementNS(NS, 'svg');
  g.setAttribute('class', 'oedges'); g.setAttribute('aria-hidden', 'true'); g.dataset.aud = AUD(FO); g.dataset.fid = FO.id;
  g.setAttribute('width', f.x + f.w); g.setAttribute('height', f.y + f.h);
  g.innerHTML = sv + lab;
  layer.append(g);
  OSVG = g;
  const paths = [...g.querySelectorAll('path.oe')], labs = [...g.querySelectorAll('.oel')];
  OE.forEach((e, i) => { e.dom = paths[i]; e.lab = labs[i]; });
  OIDS.forEach(id => {
    const o = OBJ[id], st = byId[id] ? byId[id].s : 'done', ucs = OUC[id];
    const d = document.createElement('article');
    d.className = 'ob'; d.dataset.l = o.pk.l; d.dataset.o = id; d.dataset.aud = AUD(FO); d.dataset.fid = FO.id;
    d.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px`;
    d.innerHTML = `<button class="oh" type="button" data-open><i>«${esc(OST[id])}»</i><b>${esc(ON[id])}</b>${ST[st] ? `<b class="chip ${st}">${ST[st]}</b>` : ''}</button>` +
      `<div class="obb"><p class="one">${esc(o.one)}</p>` +
      (o.api.length ? `<h5>${tr`받는 일 · ${o.api.length}`}</h5><ul class="oapi">${o.api.slice(0, 4).map(t => `<li>${esc(head(t))}</li>`).join('')}</ul>` : '') +
      (o.holds.length ? `<h5>${tr`가진 것`}</h5><p class="ohold">${esc(o.holds[0])}</p>` : '') +
      `<h5>${tr`나오는 순서도 · ${ucs.length}`}</h5>` +
      (ucs.length ? `<div class="thumbs">${ucs.map(({u, c}) => `<button class="th" type="button" data-objuc="${u.id}:${c.first}" title="${tr`${esc(u.t)} · ${dirText(c)} — 누르면 이 순서의 이야기가 열린다`}">${miniSeq(u, id, 124, 70)}<span>${esc(u.s)}</span></button>`).join('')}</div>` : `<p class="ohold">${tr`순서도에는 나오지 않는다. 선은 코드에서 이어지는 길이다.`}</p>`) +
      `</div><div class="obig"><i>«${esc(OST[id])}»</i><b>${esc(ON[id])}</b><p>${esc(o.one)}</p><small>${tr`순서도 ${ucs.length} · 받는 일 ${o.api.length}`}</small></div><div class="ofile">${esc((o.files || []).slice(0, 3).join(' · '))}</div>`;
    d.addEventListener('click', ev => {
      if (moved) return;
      const t = ev.target.closest('[data-objuc]');
      if (t) { openUStory(t.dataset.objuc.split(':')[0]); return; }
      openObj(id);
    });
    layer.append(d); o.dom = d;
  });
})();

// 앱 × 유즈케이스 표

// 데이터 지도 그리기 — 창 하나를 덮는 판 위에 한 줄 흐름과 놓이는 곳 넷
const objChip = o => !o ? `<span class="dob p">${tr`사람`}</span>` : OBJ[o] ? `<button class="dob" type="button" data-obj="${esc(o)}">${esc(ON[o])}</button>` : `<span class="dob p">${esc(o)}</span>`;
const uniq = a => a.filter((v, i) => a.indexOf(v) === i);
(function dataMap() {
  if (!FD) return;
  const f = FD, L = f.dl, box = document.createElement('div');
  box.className = 'dmap'; box.dataset.aud = AUD(FD); box.dataset.fid = FD.id;
  box.style.cssText = `left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px`;
  let h = `<div class="dfh" style="left:${L.fx}px;top:${L.fy}px;width:${L.fw}px"><b>${tr`한 줄 흐름`}</b><span>${DMAP.flowNote ? esc(DMAP.flowNote) + ' — ' : ''}${tr`칸을 누르면 그 칸이 쓰고 읽는 데이터가 켜진다`}</span></div>`;
  DFLOW.forEach((s, i) => {
    h += `<button class="dfl" type="button" data-dflow="${i}" style="left:${L.fx + i * (L.bw + L.bg)}px;top:${L.fy + 46}px;width:${L.bw}px;height:${L.bh}px">` +
      `<em>${i + 1}</em><b>${esc(s.t)}</b><span>${esc(s.d)}</span><small>${esc(ON[s.o])}</small><i class="dbg">${i + 1}. ${esc(s.t)}</i></button>`;
  });
  DS.forEach((s, j) => {
    const x0 = L.sx + j * (L.cw + L.cg);
    h += `<section class="dst" data-l="${s.l}" style="left:${x0}px;top:${L.sy}px;width:${L.cw}px;height:${L.sh}px">` +
      `<div class="dsh"><h4>${brk(s.n)}</h4><p class="dlife">${esc(s.life)}</p><p class="dsd">${esc(s.d)}</p></div><i class="dbg"><span>${brk(s.n)}</span></i></section>`;
    s.ids.forEach((id, k) => {
      const x = DMI[id], ws = uniq(x.w.map(([o]) => o)), rs = uniq(x.r.map(([o]) => o));
      x.lx = x0 + L.pp; x.ly = L.sy + L.hh + k * (L.ch + L.gap); x.w2 = L.cw - 2 * L.pp; x.h2 = L.ch;
      h += `<article class="dmc" data-d="${id}" data-l="${s.l}" style="left:${x.lx}px;top:${x.ly}px;width:${x.w2}px;height:${x.h2}px">` +
        `<header><b>${esc(x.n)}</b><code>${esc(x.k)}</code></header><p class="one">${esc(x.one)}</p>` +
        `<div class="dio"><span class="dv">${tr`쓴다`} →</span>${ws.map(objChip).join('')}</div>` +
        (x.v ? `<div class="dio"><span class="dv v">${tr`거친다`}</span>${uniq(x.v.map(([o]) => o)).map(objChip).join('')}</div>` : '') +
        `<div class="dio"><span class="dv r">← ${tr`읽는다`}</span>${rs.map(objChip).join('')}</div>` +
        `<p class="dlim">${esc(x.lim !== '—' ? x.lim + ' ' : '')}${esc(x.life)}</p>` +
        `<div class="dbig"><b>${brk(x.n)}</b><p>${esc(x.one)}</p></div></article>`;
      x.x = f.x + x.lx; x.y = f.y + x.ly;
    });
  });
  box.innerHTML = h;
  box.addEventListener('click', ev => {
    if (moved) return;
    const o = ev.target.closest('[data-obj]'); if (o) { openObj(o.dataset.obj); return; }
    const fl = ev.target.closest('[data-dflow]'); if (fl) { openFlow(+fl.dataset.dflow); return; }
    const c = ev.target.closest('[data-d]'); if (c) openData(c.dataset.d);
  });
  $('#seqs').append(box);
  DM.forEach(x => { x.dom = box.querySelector(`[data-d="${x.id}"]`); });
  DFLOW.forEach((s, i) => { s.dom = box.querySelector(`[data-dflow="${i}"]`); s.x = f.x + L.fx + i * (L.bw + L.bg); s.y = f.y + L.fy + 46; s.w = L.bw; s.h = L.bh; });
})();

(function matrix() {
  if (!FM) return;
  const f = FM, M = f.mx, d = document.createElement('div');
  d.className = 'mx'; d.dataset.aud = AUD(FM); d.dataset.fid = FM.id;
  d.style.cssText = `left:${f.x + M.x}px;top:${f.y + M.y}px;width:${M.w}px;height:${M.h}px;grid-template-columns:190px repeat(${UC.length},1fr);grid-template-rows:64px repeat(${MXR.length},36px)`;
  let h = '<div></div>' + UC.map(u => `<button class="mh" type="button" data-uc="${u.id}" data-k="0" title="${esc(u.t)} · ${esc(FR[u.f].title)}">${esc(u.s)}</button>`).join('');
  MXR.forEach(el => {
    h += `<button class="mr" type="button" data-app="${el}"><i style="background:var(--l-${layerOf(el)})"></i>${esc(rowName(el))}</button>`;
    UC.forEach(u => {
      const c = involve(u, el), tot = c.o + c.i + c.sf;
      h += tot ? `<button class="mc" type="button" data-uc="${u.id}" data-k="${c.first}" title="${tr`${esc(rowName(el))} · ${esc(u.t)}: 보냄 ${c.o} · 받음 ${c.i} · 안에서 ${c.sf}`}" style="background:color-mix(in srgb,var(--acc) ${Math.min(5 + tot * 3, 30)}%,var(--sheet))">` +
        (c.o ? `<span class="o">→${c.o}</span>` : '') + (c.i ? `<span class="i">←${c.i}</span>` : '') + (c.sf ? `<span class="s">⟳${c.sf}</span>` : '') + '</button>' : '<div class="mc"></div>';
    });
  });
  d.innerHTML = h;
  d.addEventListener('click', ev => {
    if (moved) return;
    const b = ev.target.closest('[data-uc],[data-app]');
    if (!b) return;
    if (b.dataset.app) (OBJ[b.dataset.app] ? openObj : openApp)(b.dataset.app); else playUC(b.dataset.uc, +b.dataset.k);
  });
  $('#seqs').append(d);
})();

// 선 모양: 점선, 시작 표시, 끝 표시
const ES = {
  realization:{d:'6 4', e:'triH'}, serving:{e:'open'}, assignment:{s:'dot', e:'triF'}, access:{d:'2 4', e:'openS'},
  flow:{d:'8 4', e:'triF'}, triggering:{e:'triF'}, influence:{d:'5 4', e:'open'}, composition:{s:'diaF'}, aggregation:{s:'diaH'}, association:{}
};
function markers(suf, cls) {
  const m = (id, vb, rx, ry, w, h, body) => `<marker id="m-${id}${suf}" viewBox="${vb}" refX="${rx}" refY="${ry}" markerWidth="${w}" markerHeight="${h}" markerUnits="userSpaceOnUse" orient="auto">${body}</marker>`;
  return m('triF','0 0 10 10',10,5,11,11,`<path class="mk ${cls}" d="M0 0L10 5L0 10z"/>`) +
    m('triH','0 0 10 10',10,5,12,12,`<path class="mk hol ${cls}" stroke-width="1.3" d="M1 1L10 5L1 9z"/>`) +
    m('open','0 0 10 10',10,5,11,11,`<path class="mk ${cls}" fill="none" style="fill:none" stroke-width="1.5" d="M0 0L10 5L0 10"/>`) +
    m('openS','0 0 10 10',10,5,8,8,`<path class="mk ${cls}" fill="none" style="fill:none" stroke-width="1.5" d="M0 0L10 5L0 10"/>`) +
    m('dot','0 0 10 10',5,5,7,7,`<circle class="mk ${cls}" cx="5" cy="5" r="4"/>`) +
    m('diaF','0 0 14 10',0,5,14,10,`<path class="mk ${cls}" d="M0 5L7 0L14 5L7 10z"/>`) +
    m('diaH','0 0 14 10',0,5,14,10,`<path class="mk hol ${cls}" stroke-width="1.2" d="M1 5L7 1L13 5L7 9z"/>`);
}
function anchor(a, b) {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, dx = b.x + b.w / 2 - ax, dy = b.y + b.h / 2 - ay;
  if (!dx && !dy) return [ax, ay];
  const s = Math.min((a.w / 2 + 2) / Math.abs(dx || 1e-9), (a.h / 2 + 2) / Math.abs(dy || 1e-9));
  return [ax + dx * s, ay + dy * s];
}
const pairs = new Set(R.map(([a, b]) => a + '>' + b));
let svg = `<defs>${markers('', '')}${markers('-h', 'h')}</defs>`;
if (FRING) {
const lp = FRING.ringG;
svg += `<path id="ringpath" class="ringp" data-aud="${AUD(FRING)}" data-fid="${esc(FRING.id)}" d="M${FRING.x + lp.cx} ${FRING.y + lp.cy - lp.ry}A${lp.rx} ${lp.ry} 0 1 1 ${FRING.x + lp.cx} ${FRING.y + lp.cy + lp.ry}A${lp.rx} ${lp.ry} 0 1 1 ${FRING.x + lp.cx} ${FRING.y + lp.cy - lp.ry}"/>`;
}
// 한 장 그림의 꺾은선: 같은 띠면 옆으로, 다른 띠면 아래위로. 겹치는 폭이 있으면 곧은 세로선
function vPath(A, Bx) {
  const ov = Math.min(A.x + A.w, Bx.x + Bx.w) - Math.max(A.x, Bx.x), ovy = Math.min(A.y + A.h, Bx.y + Bx.h) - Math.max(A.y, Bx.y);
  if (ovy > 12) {
    const left = A.x < Bx.x, y = Math.max(A.y, Bx.y) + ovy / 2;
    return `M${left ? A.x + A.w : A.x} ${y}H${left ? Bx.x : Bx.x + Bx.w}`;
  }
  const down = A.y < Bx.y, y1 = down ? A.y + A.h : A.y, y2 = down ? Bx.y : Bx.y + Bx.h;
  if (ov > 30) { const x = Math.max(A.x, Bx.x) + ov / 2; return `M${x} ${y1}V${y2}`; }
  // 겹치지 않으면 서로를 향한 쪽 끝에서 나가고 들어온다 — 이웃한 꺾은선이 한 줄로 겹치지 않게
  const x1 = clamp(Bx.x + Bx.w / 2, A.x + 18, A.x + A.w - 18), x2 = clamp(A.x + A.w / 2, Bx.x + 18, Bx.x + Bx.w - 18), my = (y1 + y2) / 2;
  return `M${x1} ${y1}V${my}H${x2}V${y2}`;
}
// 설계 지도의 줄기: 같은 열이면 바로 다음 상자까지만 긋는다 — 한 열의 선이 이어져 줄기 하나로 보이고, 남의 상자를 지나가지 않는다
function trunk(A, Bx) {
  const up = Bx.y < A.y, over = x => Math.min(A.x + A.w, x.x + x.w) - Math.max(A.x, x.x) > 20;
  const N = FR[A.f].items.filter(x => x !== A && over(x) && (up ? x.y < A.y && x.y >= Bx.y : x.y > A.y && x.y <= Bx.y)).sort((p, q) => (up ? q.y - p.y : p.y - q.y) || (q === Bx) - (p === Bx))[0] || Bx;
  const x = (Math.max(A.x, N.x) + Math.min(A.x + A.w, N.x + N.w)) / 2;
  return {n: N.id, d: `M${x} ${up ? A.y : A.y + A.h}V${up ? N.y + N.h : N.y}`};
}
// 곧은 길이 남의 상자를 지나면 상자 사이 빈 줄로 돌아간다(상자 자리는 그대로). 아무것도 안 지나면 위의 길을 그대로 쓴다
const vpts = d => { let x = 0, y = 0; return d.match(/[MHV][^MHV]+/g).map(t => { const n = t.slice(1).trim().split(/\s+/).map(Number); if (t[0] === 'M') [x, y] = n; else if (t[0] === 'H') x = n[0]; else y = n[0]; return [x, y]; }); };
const vhit = (p, obs) => p.some(([x1, y1], i) => { if (!i) return false; const [x0, y0] = p[i - 1], l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1); return obs.some(o => r > o.x + 3 && l < o.x + o.w - 3 && b > o.y + 3 && t < o.y + o.h - 3); });
function vAround(A, Bx, obs, used) {
  const f = FR[A.f], hostA = A.vin && A.vin !== Bx.vin ? byId[A.vin] : A, hostB = Bx.vin && A.vin !== Bx.vin ? byId[Bx.vin] : Bx;
  const side = (o, host) => [[o.y, host.y, -1], [o.y + o.h, host.y + host.h, 1]].flatMap(([y0, h0, s]) => [0, -10, 10].map(k => ({y0, y: h0 + s * (VW.gy / 2 + k)})));
  const xs = o => [...new Set([.5, .25, .75].map(k => o.x + o.w * k).concat(o.x + 18, o.x + o.w - 18))];
  const lanes = [...new Set(obs.concat(A, Bx).flatMap(o => [o.x - VW.gx / 2, o.x + o.w + VW.gx / 2]).flatMap(x => [x, x - 9, x + 9]).map(Math.round))].filter(x => x > f.x + PAD + VW.lab - 22 && x < f.x + f.w - 8);
  let best = null, bs = Infinity;
  const tryP = raw => {
    const p = raw.filter((q, i) => !i || Math.abs(q[0] - raw[i - 1][0]) + Math.abs(q[1] - raw[i - 1][1]) > .5).filter((q, i, a) => !i || i === a.length - 1 || !((a[i - 1][0] === q[0] && q[0] === a[i + 1][0]) || (a[i - 1][1] === q[1] && q[1] === a[i + 1][1])));
    let c = p.length * 45;
    for (let i = 1; i < p.length; i++) c += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]);
    if (c >= bs) return;
    if (vhit(p, obs)) return;
    for (let i = 1; i < p.length && c < bs; i++) { // 이미 그은 선과 한 줄로 겹치면 어느 선인지 모른다
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], v = x0 === x1;
      used.forEach(([a0, b0, a1, b1]) => {
        if (v !== (a0 === a1)) return;
        const off = v ? Math.abs(a0 - x0) : Math.abs(b0 - y0), ov = v ? Math.min(Math.max(y0, y1), Math.max(b0, b1)) - Math.max(Math.min(y0, y1), Math.min(b0, b1)) : Math.min(Math.max(x0, x1), Math.max(a0, a1)) - Math.max(Math.min(x0, x1), Math.min(a0, a1));
        if (off < 7 && ov > 6) c += 160 + ov;
      });
    }
    if (c < bs) { bs = c; best = p; }
  };
  side(A, hostA).forEach(a => side(Bx, hostB).forEach(b => xs(A).forEach(xa => xs(Bx).forEach(xb => {
    if (Math.abs(a.y - b.y) < 24) tryP([[xa, a.y0], [xa, a.y], [xb, a.y], [xb, b.y0]]);
    else lanes.concat(xa, xb).forEach(x => Math.abs(xa - x) + Math.abs(x - xb) + Math.abs(a.y0 - a.y) + Math.abs(a.y - b.y) + Math.abs(b.y - b.y0) + 90 < bs && tryP([[xa, a.y0], [xa, a.y], [x, a.y], [x, b.y], [xb, b.y], [xb, b.y0]]));
  }))));
  return best && best.map(([x, y], i, p) => !i ? `M${+x.toFixed(1)} ${+y.toFixed(1)}` : x === p[i - 1][0] ? `V${+y.toFixed(1)}` : `H${+x.toFixed(1)}`).join('');
}
const VP = {};
FRAMES.filter(f => f.layout === 'view' && !f.map).forEach(f => { // 설계 지도는 줄기(trunk)로 긋는다
  const mine = R.map(([a, b], i) => ({i, A: byId[a], Bx: byId[b]})).filter(e => e.A !== e.Bx && e.A.f === f.id && e.Bx.f === f.id && e.A.vin !== e.Bx.id && e.Bx.vin !== e.A.id), used = [], segs = p => p.slice(1).forEach((q, k) => used.push([...p[k], ...q]));
  const obsOf = e => f.items.filter(o => o !== e.A && o !== e.Bx && o.id !== e.A.vin && o.id !== e.Bx.vin && o.vin !== e.A.id && o.vin !== e.Bx.id);
  const turn = mine.filter(e => { const d = VP[e.i] = vPath(e.A, e.Bx), p = vpts(d); if (vhit(p, obsOf(e))) return true; segs(p); return false; });
  turn.forEach(e => { const d = vAround(e.A, e.Bx, obsOf(e), used); if (d) VP[e.i] = d; segs(vpts(VP[e.i])); });
});
const audE = (A, Bx) => AUD(FR[A.f]) === 'build' || AUD(FR[Bx.f]) === 'build' ? 'build' : 'view';
R.forEach(([a, b, t], i) => {
  const A = byId[a], B = byId[b], cross = A.f !== B.f, st = ES[t];
  if (!cross && isView(A) && (A.vin === b || B.vin === a || (FR[A.f].map && (mapWide(A) || mapWide(B))))) { svg += `<path class="e x" data-i="${i}" data-aud="${audE(A, B)}" data-fid="${A.f === B.f ? esc(A.f) : ''}" d="M0 0"/>`; return; }
  if (!cross && isView(A)) {
    const tk = FR[A.f].map && mapCol(A).includes(B) ? trunk(A, B) : null;
    svg += `<path class="e vw" data-ab="${esc(a)} ${esc(tk ? tk.n : b)}" data-i="${i}" data-aud="${audE(A, B)}" data-fid="${A.f === B.f ? esc(A.f) : ''}" data-s="${st.s || ''}" data-e="${st.e || ''}" d="${tk ? tk.d : VP[i] || vPath(A, B)}"` +
      (st.d ? ` stroke-dasharray="${st.d}"` : '') + (st.s ? ` marker-start="url(#m-${st.s})"` : '') + (st.e ? ` marker-end="url(#m-${st.e})"` : '') + '/>';
    return;
  }
  let [x1, y1] = anchor(A, B), [x2, y2] = anchor(B, A);
  if (pairs.has(b + '>' + a)) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, ox = -(y2 - y1) / L * 8, oy = (x2 - x1) / L * 8; x1 += ox; y1 += oy; x2 += ox; y2 += oy; }
  let d;
  if (cross) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    d = Math.abs(y2 - y1) > Math.abs(x2 - x1) ? `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}` : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  } else d = `M${x1} ${y1}L${x2} ${y2}`;
  svg += `<path class="e ${cross ? 'x' : 'in'}" data-i="${i}" data-aud="${audE(A, B)}" data-fid="${A.f === B.f ? esc(A.f) : ''}" data-s="${st.s || ''}" data-e="${st.e || ''}" d="${d}"` +
    (st.d ? ` stroke-dasharray="${st.d}"` : '') + (st.s ? ` marker-start="url(#m-${st.s})"` : '') + (st.e ? ` marker-end="url(#m-${st.e})"` : '') + '/>';
});
if (FRING && !reduce) svg += `<circle class="runner" data-aud="${AUD(FRING)}" r="11"><animateMotion dur="10s" repeatCount="indefinite" rotate="auto"><mpath href="#ringpath"/></animateMotion></circle>`;
const edgesSvg = $('#edges');
edgesSvg.setAttribute('width', WORLD.w); edgesSvg.setAttribute('height', WORLD.h);
edgesSvg.innerHTML = svg;
const EDGE = [...edgesSvg.querySelectorAll('path.e')];

// 창 사이 흐름
let fs = `<defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="22" markerHeight="22" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--acc)"/></marker></defs>`;
const fbox = f => ({x: f.x, y: f.y, w: f.w, h: f.h});
FLOWS.forEach(([fa, fb, label, lift]) => {
  const A = fbox(FR[fa]), B = fbox(FR[fb]), fa2 = AUD(FR[fa]) === 'view' && AUD(FR[fb]) === 'view' ? 'view' : 'build';
  let p0, p1, p2, p3;
  if (lift) {
    const x1 = A.x + A.w / 2, x2 = B.x + B.w / 2, top = Math.min(A.y, B.y) - lift;
    p0 = [x1, A.y - 4]; p1 = [x1, top]; p2 = [x2, top]; p3 = [x2, B.y - 10];
  } else {
    p0 = anchor(A, B); p3 = anchor(B, A);
    const v = Math.abs(p3[1] - p0[1]) > Math.abs(p3[0] - p0[0]), mx = (p0[0] + p3[0]) / 2, my = (p0[1] + p3[1]) / 2;
    p1 = v ? [p0[0], my] : [mx, p0[1]]; p2 = v ? [p3[0], my] : [mx, p3[1]];
    const L = Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) || 1; p3 = [p3[0] - (p3[0] - p2[0]) / L * 8, p3[1] - (p3[1] - p2[1]) / L * 8];
  }
  const d = `M${p0[0]} ${p0[1]}C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`;
  fs += `<g data-aud="${fa2}"><path class="flow-t" d="${d}"/><path class="flow" d="${d}" marker-end="url(#fa)"/>`;
  if (label) {
    const mx = (p0[0] + 3 * p1[0] + 3 * p2[0] + p3[0]) / 8, my = (p0[1] + 3 * p1[1] + 3 * p2[1] + p3[1]) / 8, w = chw(label, 32) + 56;
    fs += `<g class="fl"><rect x="${mx - w / 2}" y="${my - 30}" width="${w}" height="60" rx="30"/><text x="${mx}" y="${my + 12}" text-anchor="middle">${esc(label)}</text></g>`;
  }
  fs += '</g>';
});
const flowsSvg = $('#flows');
flowsSvg.setAttribute('width', WORLD.w); flowsSvg.setAttribute('height', WORLD.h);
flowsSvg.innerHTML = fs;

// 작은 지도
const mini = $('#miniSvg');
mini.setAttribute('viewBox', `-60 -260 ${WORLD.w + 120} ${WORLD.h + 320}`);
mini.innerHTML = FRAMES.map(f => `<rect class="mf${f.main ? ' main' : ''}" data-aud="${AUD(f)}" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="40"/>`).join('') + '<rect class="mv" id="mv" rx="30"/>';
const shown = () => FRAMES.filter(f => !HASV || AUDM === 'build' || AUD(f) === 'view');
function miniFit() { const u = union(shown().map(fbox)); mini.setAttribute('viewBox', `${u.x - 60} ${u.y - 260} ${u.w + 120} ${u.h + 320}`); }

/* ───────── 카메라 ───────── */
// 멀리 보기 기준은 둘뿐이다: FAR(창 이름 · 객체 큰 이름으로 바뀜), VFAR(객체 지도도 창 이름으로 바뀜).
// 경계에서 깜빡이지 않게, 켜진 뒤에는 기준보다 10% 더 가까이 가야 꺼진다.
const KMIN = 0.06, KMAX = 2.4, FAR = 0.45, VFAR = 0.12, HYS = 1.1;
let cam = {x: 0, y: 0, k: 1}, anim = 0;
const lvl = {far: null, vfar: null};
let uiRaf = 0, idle = 0, rk = 0;
const below = (on, k, at) => k < (on ? at * HYS : at);
function moving() {
  board.classList.add('moving');
  clearTimeout(idle); idle = setTimeout(() => { board.classList.remove('moving'); rk = 0; chipNow(); navKeep(); }, 180);
}
// 지금 보는 창 — 화면 가운데에 있고 화면의 반쯤을 차지할 때만. 전체를 볼 때는 없다. 왼쪽 아래 단추의 이름과 창 고르기 판의 줄 · 지도가 따라 바뀐다
let nowF = null, pickSync = () => {};
function markNow(f) { if (f === nowF) return; nowF = f; pickSync(); }
function chipNow() {
  if (topAt && cam.k === topAt.k && cam.x === topAt.x && cam.y === topAt.y) return markNow(topAt.f);
  const v = viewBox(), cx = (v.w / 2 - cam.x) / cam.k, cy = (v.h / 2 + v.t - cam.y) / cam.k, big = f => f.w * cam.k > v.w * .45 || f.h * cam.k > v.h * .6;
  const at = f => cx >= f.x && cx <= f.x + f.w && cy >= f.y && cy <= f.y + f.h;
  markNow((openF && at(openF) ? openF : shown().find(f => at(f) && big(f))) || null);
}
function apply() {
  world.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`;
  // 움직이는 중에도 크기가 반이나 두 배로 바뀌면 층을 한 번 풀어 지금 크기로 다시 그린다
  if (!rk) rk = cam.k;
  else if (cam.k / rk > 2 || rk / cam.k > 2) { rk = cam.k; world.style.willChange = 'auto'; requestAnimationFrame(() => { world.style.willChange = ''; }); }
  const far = below(lvl.far, cam.k, FAR), vfar = below(lvl.vfar, cam.k, VFAR);
  if (far !== lvl.far) { lvl.far = far; board.classList.toggle('far', far); board.classList.toggle('oz', far); }
  if (vfar !== lvl.vfar) { lvl.vfar = vfar; board.classList.toggle('vfar', vfar); }
  moving();
  if (uiRaf) return;
  uiRaf = requestAnimationFrame(() => {
    uiRaf = 0;
    $('#zLv').textContent = Math.round(cam.k * 100) + '%';
    const mv = $('#mv');
    mv.setAttribute('x', -cam.x / cam.k); mv.setAttribute('y', -cam.y / cam.k);
    mv.setAttribute('width', board.clientWidth / cam.k); mv.setAttribute('height', board.clientHeight / cam.k);
  });
}
let topPad = 58; // 위 귀퉁이 단추의 아랫변 + 틈 — 크기가 바뀔 때만 다시 잰다(아래 edge)
let bare = false; // 다른 화면 틀이 단추를 맡았다(ArchiBoard.chrome(false)) — 네 귀퉁이가 없다. 위쪽 자리는 그 틀의 도구가 쓰므로 그대로 비워 둔다
function viewBox() {
  const wide = innerWidth > 720;
  const pw = !$('#panel').hidden && wide ? $('#panel').offsetWidth + 24 : 0;
  const ph = !$('#panel').hidden && !wide ? $('#panel').offsetHeight + 16 : 0;
  const pres = !$('#presBar').hidden;
  const th = !$('#tour').hidden ? $('#tour').offsetHeight + 24 : pres ? $('#presBar').offsetHeight + 24 + ($('#presNote').hidden ? 0 : $('#presNote').offsetHeight + 10) : 0;
  const mh = pres ? 0 : bare ? 16 : wide ? 84 : 64; // 아래 두 귀퉁이의 단추(작은 지도 · 확대 · 따라가기)가 내용을 가리지 않게
  const tp = pres ? 0 : topPad; // 위 두 귀퉁이의 단추가 보드 위에 떠 있어 그만큼 내려서 맞춘다
  return {w: board.clientWidth - pw, h: board.clientHeight - Math.max(ph, th, mh) - tp, t: tp};
}
function camFor(r, pad, max) {
  const v = viewBox(); pad = pad == null ? 36 : pad;
  const k = clamp(Math.min((v.w - pad * 2) / r.w, (v.h - pad * 2) / r.h), KMIN, max || KMAX);
  return {k, x: (v.w - r.w * k) / 2 - r.x * k, y: (v.h - r.h * k) / 2 - r.y * k + v.t};
}
// 세워 든 폰에서 창이 너비에 맞춰 열리면 위아래가 남는다. 가운데에 놓으면 위 절반이 비므로 위 귀퉁이 단추 바로 아래에 붙인다(1.8.1) — 처음 열 때와 창 고르기에서 고를 때만
const toTop = (t, f) => { const v = viewBox(), y = v.t + 8 - f.y * t.k; if (!(innerWidth <= 720 && innerHeight > innerWidth && $('#presBar').hidden && t.y > y)) return t; topAt = {f, k: t.k, x: t.x, y}; return {k: t.k, x: t.x, y}; };
let picked = false, topAt = null; // topAt: 위에 붙여 연 창과 그 자리 — 보드를 움직이기 전까지는 화면 가운데에 다른 창이 있어도 이 창이 지금 창이다
// 눌러서 연 창은 멀리서 보는 제목 표지를 덮지 않는다. 화면에 다 넣으면 글이 너무 작아지는 긴 창은 폭에 맞춰 맨 위부터 보인다
let openF = null, openK = 0;
function setOpen(f, k) {
  if (openF !== f) [[openF, false], [f, true]].forEach(([x, on]) => { if (!x) return; [x.dom, x.sum].forEach(d => d.classList.toggle('op', on)); EDGE.forEach(p => { if (p.dataset.fid === x.id) p.classList.toggle('op', on); }); });
  openF = f; openK = k || 0;
}
function flyOpen(f, pad) {
  let t = camFor(fbox(f), pad);
  const v = viewBox(), k = Math.min(.75, (v.w - pad * 2) / f.w);
  if (t.k < .5 && k > t.k * 1.05) t = {k, x: (v.w - f.w * k) / 2 - f.x * k, y: pad + v.t - f.y * k};
  if (t.k < .15) t = {k: .22, x: pad - f.x * .22, y: pad + v.t - f.y * .22}; // 아주 넓은 지도는 왼쪽 위부터 — 다 넣으면 이름도 못 읽는다
  if (picked) t = toTop(t, f);
  setOpen(f, held() ? cam.k : t.k); fly(t);
}
let camTo = null; // 마지막으로 가려고 한 자리
/* 누를 때 판 안 옮김 — BOARD.still = true: 상자 · 창 · 카드를 눌러 설명을 열어도 판의 자리와 배율이 그대로다.
   판을 옮기는 것은 사람이 그렇게 시킨 때뿐이다: 전체 보기 · 창 고르기 · 앞뒤 창 · 차례 넘기기(흐름 따라가기 · 발표 · 순서도) · 보는 쪽 바꾸기 · 주소로 처음 열기 · ArchiBoard.openFrame. 그런 함수는 byHand로 감싼다 */
const STILL = !!B.still;
let moveOk = 0;
const byHand = fn => function (...a) { moveOk++; try { return fn.apply(this, a); } finally { moveOk--; } };
const held = () => STILL && !moveOk;
function fly(t) {
  if (held()) return;
  camTo = t;
  if (LIGHT && LIGHT.touch) LIGHT.touch(); // 손대지 않고 움직이는 때(ArchiBoard.present · 저절로 넘기기)도 나머지 글꼴을 부른다
  cancelAnimationFrame(anim);
  if (reduce) { cam = t; apply(); return; }
  const s = {...cam}, t0 = performance.now(), D = 700;
  const step = n => {
    const p = Math.min(1, (n - t0) / D), q = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    cam = {k: Math.exp(Math.log(s.k) + (Math.log(t.k) - Math.log(s.k)) * q), x: s.x + (t.x - s.x) * q, y: s.y + (t.y - s.y) * q};
    apply(); if (p < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
function union(rs) {
  const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y));
  return {x, y, w: Math.max(...rs.map(r => r.x + r.w)) - x, h: Math.max(...rs.map(r => r.y + r.h)) - y};
}
function zoomAt(px, py, f) {
  const k = clamp(cam.k * f, KMIN, KMAX), wx = (px - cam.x) / cam.k, wy = (py - cam.y) / cam.k;
  if (openF && k < openK * .8) setOpen(null); // 멀리 물러나면 다시 제목 표지로
  cam = {k, x: px - wx * k, y: py - wy * k}; apply();
}
const fitAll = () => byHand(() => { setOpen(null); const u = union(shown().map(fbox)); fly(camFor({x: u.x - 40, y: u.y - 200, w: u.w + 80, h: u.h + 240}, 16)); })();

/* ───────── 끌기 · 확대 ───────── */
const pts = new Map();
let moved = false, start = null, pinch = null;
const pinchOf = () => { const [a, b] = [...pts.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2}; };
board.addEventListener('pointerdown', ev => {
  if (ev.target.closest('.panel,.tour,.legend,.pres,.hud,.coach')) return;
  if (ev.pointerType === 'mouse' && ev.button !== 0) return;
  pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
  cancelAnimationFrame(anim);
  if (pts.size === 1) { start = {x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y}; moved = false; }
  else if (pts.size === 2) pinch = pinchOf();
});
addEventListener('pointermove', ev => {
  if (!pts.has(ev.pointerId)) return;
  pts.set(ev.pointerId, {x: ev.clientX, y: ev.clientY});
  if (pts.size === 1 && start) {
    const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) > 5) { moved = true; board.classList.add('dragging'); }
    if (moved) { cam.x = start.cx + dx; cam.y = start.cy + dy; apply(); }
  } else if (pts.size === 2 && pinch) {
    const p = pinchOf(), rc = board.getBoundingClientRect();
    zoomAt(p.mx - rc.left, p.my - rc.top, p.d / pinch.d);
    cam.x += p.mx - pinch.mx; cam.y += p.my - pinch.my; apply();
    pinch = p; moved = true;
  }
});
const up = ev => {
  if (!pts.has(ev.pointerId)) return;
  pts.delete(ev.pointerId);
  if (pts.size < 2) pinch = null;
  if (pts.size === 1) { const [p] = [...pts.values()]; start = {x: p.x, y: p.y, cx: cam.x, cy: cam.y}; }
  if (pts.size === 0) { board.classList.remove('dragging'); start = null; setTimeout(() => { moved = false; }, 0); }
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
board.addEventListener('wheel', ev => {
  if (ev.target.closest('.panel,.legend,.nl')) return;
  ev.preventDefault();
  cancelAnimationFrame(anim);
  const m = ev.deltaMode === 1 ? 16 : 1, rc = board.getBoundingClientRect();
  // 마우스 휠 한 칸(약 100)은 크게 튀므로 한 번에 움직이는 양을 묶는다. 트랙패드는 값이 작아 그대로다.
  if (ev.ctrlKey || ev.metaKey) zoomAt(ev.clientX - rc.left, ev.clientY - rc.top, Math.exp(-clamp(ev.deltaY * m, -30, 30) * 0.008));
  else { cam.x -= ev.deltaX * m; cam.y -= ev.deltaY * m; apply(); }
}, {passive: false});
board.addEventListener('click', ev => {
  if (moved) return;
  if (ev.target === board || ev.target.closest('#frames') && (seqOn || !ev.target.closest('.fh'))) { if (seqOn) presStep(1); else if (!$('#presBar').hidden) presBack(); else { clearFocus(); closePanel(); } }
});
$('#zIn').addEventListener('click', () => zoomAt(board.clientWidth / 2, board.clientHeight / 2, 1.35));
$('#zOut').addEventListener('click', () => zoomAt(board.clientWidth / 2, board.clientHeight / 2, 1 / 1.35));
$('#bFit').addEventListener('click', () => { stopTour(); clearFocus(); closePanel(); fitAll(); });
// 창으로 가기 — 창 고르기 판의 줄 · 지도, Shift + ← →(또는 PageUp · PageDown)가 모두 여기로 온다
function goFrame(f) { $('#legend').hidden = true; stopPres(); picked = true; moveOk++; try { openFrame(f.id); } finally { picked = false; moveOk--; } markNow(f); }
function stepFrame(d) { const l = shown(), c = openF || nowF, i = l.indexOf(c); if (l.length) goFrame(l[i < 0 ? (d > 0 ? 0 : l.length - 1) : (i + d + l.length) % l.length]); }
addEventListener('keydown', ev => {
  if (ev.target.closest && ev.target.closest('input,textarea')) return;
  const c = {x: board.clientWidth / 2, y: board.clientHeight / 2};
  if (ev.key === '+' || ev.key === '=') zoomAt(c.x, c.y, 1.25);
  else if (ev.key === '-') zoomAt(c.x, c.y, 0.8);
  else if (ev.key === '0') fitAll();
  else if (ev.key === 'Escape') { if (!lb.hidden) lb.hidden = true; else if (!$('#legend').hidden) $('#legend').hidden = true; else if (navAs('replace', inUp)) { /* 객체 안에서 한 단계 나온다 — 지나온 길에는 새 칸을 만들지 않는다 */ } else if (!$('#tour').hidden) { stopTour(); navSettle(); } else if (!$('#presBar').hidden) { if ($('#panel').hidden) stopPres(); else presBack(); } else { clearFocus(); endStory(); closePanel(); } }
  else if (!$('#presBar').hidden && ['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', ' '].includes(ev.key)) { // 발표 리모컨은 PageUp · PageDown을 보낸다
    ev.preventDefault(); if (!ev.repeat) presStep(['ArrowLeft', 'PageUp'].includes(ev.key) ? -1 : 1);
  }
  else if (!$('#presBar').hidden && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && $('#pB .rpn') && !$('#panel').hidden) { // 위 · 아래: 그림 바꾸기
    ev.preventDefault(); const l = [...$('#pB .rpn').children], i = l.findIndex(b => b.getAttribute('aria-pressed') === 'true'); showPic((i + (ev.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length);
  }
  else if (inPres() && ev.code === 'KeyF' && !ev.metaKey && !ev.ctrlKey && !ev.altKey) { // F: 지금 그림을 화면 가득, 다시 누르면 돌아온다
    const b = $('#pB .rpv:not([hidden]) .pthumb'); if (!lb.hidden) lb.hidden = true; else if (b && !$('#panel').hidden) b.click();
  }
  else if (seqOn && ev.code === 'KeyN' && !ev.metaKey && !ev.ctrlKey) { sayOn = !sayOn; noteSync(); seqGo(presIdx); }
  else if (ust && !$('#panel').hidden && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
    ev.preventDefault(); openUStory(ust.u.id, ust.i + (ev.key === 'ArrowRight' ? 1 : -1));
  }
  else if ($('#presBar').hidden && !ev.metaKey && !ev.ctrlKey && !ev.altKey && (ev.shiftKey && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') || ev.key === 'PageUp' || ev.key === 'PageDown')) { // 앞 · 다음 창
    ev.preventDefault(); if (!ev.repeat) stepFrame(ev.key === 'ArrowLeft' || ev.key === 'PageUp' ? -1 : 1);
  }
  else if (ev.key.startsWith('Arrow') && ev.target === document.body) {
    const s = 90; cam.x += ev.key === 'ArrowLeft' ? s : ev.key === 'ArrowRight' ? -s : 0; cam.y += ev.key === 'ArrowUp' ? s : ev.key === 'ArrowDown' ? -s : 0; apply();
  }
});
addEventListener('resize', () => { apply(); if (seqOn) { clearTimeout(rsz); rsz = setTimeout(() => seqOn && seqGo(presIdx), 200); } });
let rsz = 0;

/* ───────── 켜기 · 옆 칸 ───────── */
function setHi(p, on) {
  const s = p.dataset.s, e = p.dataset.e, suf = on ? '-h' : '';
  if (s) p.setAttribute('marker-start', `url(#m-${s}${suf})`);
  if (e) p.setAttribute('marker-end', `url(#m-${e}${suf})`);
}
function focusOn(ids, edgeIdx, run) {
  board.classList.add('focus');
  E.forEach(it => { it.dom.classList.toggle('on', ids.has(it.id)); it.dom.classList.remove('sel'); });
  EDGE.forEach((p, i) => { const on = edgeIdx.has(i); p.classList.toggle('on', on); p.classList.toggle('run', on && run); setHi(p, on); });
  FRAMES.forEach(f => f.dom.classList.toggle('on', f.items.some(x => ids.has(x.id))));
}
function clearFocus() {
  board.classList.remove('focus');
  SCR.forEach(x => x.dom && x.dom.classList.remove('on'));
  CARDS.forEach(x => x.dom.classList.remove('on'));
  E.forEach(it => it.dom.classList.remove('on', 'sel'));
  EDGE.forEach(p => { if (p.classList.contains('on')) { p.classList.remove('on', 'run'); setHi(p, false); } });
  FRAMES.forEach(f => f.dom.classList.remove('on'));
  board.classList.remove('ofocus');
  OIDS.forEach(id => OBJ[id].dom.classList.remove('on', 'sel', 'from', 'to'));
  OE.forEach(e => { e.dom.classList.remove('on', 'cur'); e.lab.classList.remove('on'); });
  DM.forEach(x => x.dom && x.dom.classList.remove('on'));
  DFLOW.forEach(x => x.dom && x.dom.classList.remove('on'));
}
const panel = $('#panel');
const PANEL_BUDGET = +(B.panelBudget || 600) * (EN ? 1.8 : 1); /* 영어는 같은 말이 1.8배쯤 길다 */ // 패널 한 장에서 먼저 보이는 글자 수 — 넘으면 뒤쪽을 접는다
function budgetFold(root) {
  if (root.querySelector('.rp')) return; // 보고서 칸은 차례가 정해져 있다 — 나머지는 '이어진 것'에 이미 접혀 있다
  const kids = [...root.children];
  if (kids.length < 4 || root.textContent.length <= PANEL_BUDGET * 1.25) return; // 조금 넘는 건 접지 않는다
  let used = 0, cut = -1;
  kids.forEach((c, i) => { if (cut >= 0) return; const n = c.textContent.length; if (i >= 2 && used + n > PANEL_BUDGET) cut = i; else used += n; }); // 예산을 넘기는 덩어리부터 접는다(앞의 두 덩어리는 늘 보인다)
  if (cut < 0 || cut >= kids.length) return;
  const KEEP = '.btn, .row, .ustp, .shot, .pthumb, svg, table, .insw, .skw, .insbar, .imp'; // 단추 · 그림 · 표는 접지 않는다
  const foldable = kids.slice(cut).filter(c => !(c.matches(KEEP) || c.querySelector(KEEP)));
  if (foldable.length < 2) return;
  const d = document.createElement('details'); d.className = 'fold budget';
  d.innerHTML = `<summary>${tr`더 보기 · ${foldable.length}개 항목`}</summary>`;
  root.insertBefore(d, foldable[0]);
  foldable.forEach(c => d.appendChild(c));
}
// 발표 중에 그리개 그림이 보이는 걸음이면 옆 칸을 넓힌다 — 그림 속 글자가 읽히게. 표가 중요한 걸음(그림 없음)은 그대로
const dgwSync = () => panel.classList.toggle('dgw', panel.classList.contains('rep') && inPres() && !!$('#pB .rpv:not([hidden]) .dg[data-dia]'));
function openPanel(k, t, html, wide) {
  inAt = null;
  panel.classList.toggle('wide', !!wide); panel.classList.toggle('rep', wide === 'rep');
  $('#pK').textContent = k; $('#pT').textContent = t; $('#pB').innerHTML = html; panel.hidden = false; $('#pB').scrollTop = 0; dgwSync();
  $('#pB').querySelectorAll('[data-img]').forEach(b => b.addEventListener('click', () => openImg(b.dataset.img ? imgNow(b.dataset.img) : '', b.dataset.cap, b.dataset.big, b.dataset.hl)));
  $('#pB').querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => select(b.dataset.go, true)));
  $('#pB').querySelectorAll('[data-fr]').forEach(b => b.addEventListener('click', () => openFrame(b.dataset.fr)));
  $('#pB').querySelectorAll('[data-pic]').forEach(b => b.addEventListener('click', () => showPic(+b.dataset.pic)));
  $('#pB').querySelectorAll('.rptm').forEach(b => b.addEventListener('click', () => { const t = b.previousElementSibling.tBodies[1]; t.hidden = !t.hidden; b.setAttribute('aria-expanded', String(!t.hidden)); b.textContent = t.hidden ? tr`모두 보기 · ${b.dataset.rows}줄` : tr('접기'); }));
  $('#pB').querySelectorAll('[data-uc]').forEach(b => b.addEventListener('click', () => playUC(b.dataset.uc, +b.dataset.k)));
  $('#pB').querySelectorAll('[data-app]').forEach(b => b.addEventListener('click', () => openApp(b.dataset.app)));
  $('#pB').querySelectorAll('[data-scr]').forEach(b => b.addEventListener('click', () => showScreen(+b.dataset.scr)));
  $('#pB').querySelectorAll('[data-cd]').forEach(b => b.addEventListener('click', () => showCard(b.dataset.cd)));
  $('#pB').querySelectorAll('[data-obj]').forEach(b => b.addEventListener('click', () => openObj(b.dataset.obj)));
  $('#pB').querySelectorAll('[data-objuc]').forEach(b => b.addEventListener('click', () => { const [u, k] = b.dataset.objuc.split(':'); playObj(u, +k); }));
  $('#pB').querySelectorAll('[data-ucx]').forEach(b => b.addEventListener('click', () => openUCInfo(b.dataset.ucx)));
  $('#pB').querySelectorAll('[data-journey]').forEach(b => b.addEventListener('click', playJourney));
  $('#pB').querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', () => openData(b.dataset.dm)));
  $('#pB').querySelectorAll('[data-dmobj]').forEach(b => b.addEventListener('click', () => showDataObjs(b.dataset.dmobj)));
  $('#pB').querySelectorAll('[data-dflow]').forEach(b => b.addEventListener('click', () => openFlow(+b.dataset.dflow)));
  $('#pB').querySelectorAll('[data-ustory]').forEach(b => b.addEventListener('click', () => { const [u, i] = b.dataset.ustory.split(':'); openUStory(u, i === undefined ? -1 : +i); }));
  $('#pB').querySelectorAll('[data-ins]').forEach(b => b.addEventListener('click', () => openInsight(b.dataset.ins)));
  $('#pB').querySelectorAll('[data-imp]').forEach(b => b.addEventListener('click', () => openImpact(b.dataset.imp)));
  $('#pB').querySelectorAll('[data-chg]').forEach(b => b.addEventListener('click', () => openChanged(b.dataset.chg)));
  $('#pB').querySelectorAll('[data-in]').forEach(b => b.addEventListener('click', () => goIn(b.dataset.in)));
  budgetFold($('#pB'));
}
function closePanel() { const had = panel.contains(document.activeElement); panel.hidden = true; panel.classList.remove('dgw'); if (had) (bare ? board : $('#bPick')).focus({preventScroll: true}); } // 초점이 옆 칸 안에 있었으면 창 고르기 단추로 돌려준다
$('#pX').addEventListener('click', () => { if (!$('#presBar').hidden) return presBack(); clearFocus(); endStory(); closePanel(); });

const goBtn = (id, f) => { const x = byId[id]; return `<button class="go" type="button" data-go="${x.id}">${esc(x.n)}${x.f === f ? '' : `<small>${esc(FR[x.f].title)}</small>`}</button>`; }; // f: 지금 창 — 같은 창이면 창 이름을 되풀이하지 않는다

/* ───────── 요구 · 바뀌면 다시 볼 곳 · 바뀐 상자 (엔진 1.6) ───────── */
// 요구 상자의 칸: 번호(no) · 종류(kind) · 인수 기준(accept) · 확인 방법(verify) · 시험(tests), 그리고 이 요구를 채우는 상자(realization 선)
function reqSec(it) {
  const rows = [it.no && [tr('번호'), esc(it.no)], RKIND[it.kind] && [tr('종류'), tr`${RKIND[it.kind]} 요구`], it.accept && [tr('인수 기준'), esc(it.accept)], RVER[it.verify] && [tr('확인 방법'), RVER[it.verify]]].filter(Boolean);
  let h = rows.length ? `<div class="req"><h3>${tr`요구`}</h3><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>` : '';
  const t = arr(it.tests);
  if (t.length) h += `<div><h3>${tr`이 요구를 확인하는 시험 · ${t.length}`}</h3><ul>${t.map(x => `<li><code>${esc(x)}</code></li>`).join('')}</ul></div>`;
  const by = R.filter(([, b, k]) => b === it.id && k === 'realization').map(([a]) => a);
  h += by.length ? `<div><h3>${tr`이 요구를 채우는 상자 · ${by.length}`}</h3><ul>${by.map(a => `<li>${goBtn(a)}</li>`).join('')}</ul></div>`
    : `<p class="note">${tr`아직 이 요구를 채우는 상자가 없다 — 채우는 상자에서 이 요구로 realization 선을 잇는다.`}</p>`;
  return h;
}
const impBtn = it => `<div class="imp"><button class="go wide" type="button" data-imp="${it.id}">${it.t === 'requirement' ? tr('이 요구가 바뀌면') : tr('이것이 바뀌면')} ${tr`— 다시 볼 곳 비추기`}<small>${tr`상자 · 객체 · 데이터 · 순서도 · 시험`}</small></button></div>`;
// 상자 하나가 바뀌면 흔들리는 곳: 바로 이어진 상자 → 그 상자에서 한 번 더(동기 층으로는 올라가지 않는다) → 같은 id의 객체 →
// 그 객체가 쓰고 읽는 데이터 → 그 상자 · 객체가 나오는 순서도 → 시험 · 코드 파일. ab impact가 같은 규칙으로 센다.
function impactOf(id) {
  const nb = x => { const s = new Set(); R.forEach(([a, b]) => { if (a === x && byId[b]) s.add(b); if (b === x && byId[a]) s.add(a); }); s.delete(x); return s; };
  const mot = x => TYPES[byId[x].t][2] === 'mot';
  const l1 = nb(id), l2 = new Set();
  l1.forEach(x => { if (!mot(x)) nb(x).forEach(y => { if (y !== id && !l1.has(y) && !mot(y)) l2.add(y); }); });
  const all = new Set([id, ...l1, ...l2]);
  const objs = [...all].filter(x => OBJ[x]), os = new Set(objs);
  const data = DM.filter(d => [...arr(d.w), ...arr(d.r), ...arr(d.v)].some(p => Array.isArray(p) && os.has(p[0])));
  const ucs = UC.filter(u => u.lanes.some(k => (LN[k] && all.has(LN[k][1])) || os.has(L2O(k))) || arr(u.rel).some(x => all.has(x)));
  const tests = [...new Set([...arr(byId[id].tests), ...data.flatMap(d => arr(d.tests))])];
  const code = [...new Set([...[...all].map(x => byId[x].c).filter(Boolean), ...objs.flatMap(o => arr(OBJ[o].files))])];
  const edges = new Set();
  R.forEach(([a, b], i) => { if (all.has(a) && all.has(b) && (a === id || b === id || l1.has(a) || l1.has(b))) edges.add(i); });
  return {l1: [...l1], l2: [...l2], all, objs, data, ucs, tests, code, edges};
}
/* ───────── 보고서 (엔진 1.7) — 상자의 rep: {k, p, img, cap, of, table, std, cols, rows, src} ───────── */
// 표는 보드의 다른 칸에서 만든다. of: 이 상자와 같은 것을 적어 둔 곳(순서도 · 객체 · 데이터 · 상자 id). rows에는 저절로 안 나오는 줄만 쓴다 — 저절로 나오는 줄과 이름이 같으면 저절로 나온 쪽을 쓴다.
const REPT = { // 표 종류: [이름, 따른 표준]
  req: [tr('요구사항 명세'), tr('ISO/IEC/IEEE 29148의 요구 항목(번호 · 까닭 · 확인 방법)을 따른다')],
  usecase: [tr('유스케이스 설명'), tr('UML 유스케이스(ISO/IEC 19505)를 글로 푼 표')],
  actor: [tr('액터'), tr('UML 액터(ISO/IEC 19505): 시스템 밖에서 시스템을 쓰는 역할')],
  seq: [tr('순서 표'), tr('UML 시퀀스 다이어그램(ISO/IEC 19505)의 메시지를 차례대로 적은 표')],
  state: [tr('상태 표'), tr('UML 상태 다이어그램(ISO/IEC 19505)의 전이를 적은 표')],
  class: [tr('클래스 표'), tr('UML 클래스 다이어그램(ISO/IEC 19505)의 클래스와 다중도를 적은 표')],
  crc: [tr('CRC 카드'), tr('클래스 하나의 책임(Responsibility)과 협력(Collaborator)을 적는 카드')],
  layer: [tr('층과 맡은 일'), tr('ArchiMate(The Open Group)의 층으로 나눈다')],
  data: [tr('테이블 정의'), tr('데이터 사전: 필드 · 뜻 · 쓰는 곳')],
  screen: [tr('화면 설명'), tr('보이는 것(가시성)과 누르면 되는 것(피드백)')],
  check: [tr('확인 기록'), tr('요구마다 정한 확인 방법으로 본 것')],
  // 손으로 쓰는 표(rows) — 저절로 나오는 줄이 없다
  work: [tr('하는 일'), tr('받는 것에서 넘기는 것까지 한 칸')],
  branch: [tr('갈림길'), tr('답에 따라 가는 곳')],
  ban: [tr('하지 말 것'), tr('까닭과 어겼을 때')],
  why: [tr('정한 까닭'), tr('불편했던 것에서 정한 것까지')],
  place: [tr('놓인 자리'), tr('무엇이 있고 누가 손대나')],
  ask: [tr('묻는 것과 답'), tr('밖에서 정한 항목과 답하는 칸')],
  step: [tr('만든 단계'), tr('그때 들어간 것과 까닭')],
  more: [tr('알아 둘 것'), '']
};
// 줄마다 여러 칸인 표의 머리. 상태 표는 전이 하나가 한 줄, 클래스 표는 클래스 하나가 한 줄이다 — 그림과 줄 수 · 낱말 · 다중도가 같아야 한다
const RCOL = {seq: [tr('차례'), tr('보내는 쪽 → 받는 쪽'), tr('하는 일'), tr('종류'), tr('조건')], state: [tr('지금 상태'), tr('일어난 일'), tr('하는 일'), tr('다음 상태')], class: [tr('클래스'), tr('가진 것'), tr('하는 일'), tr('이어진 것')]};
const RFOLD = 7; // 먼저 보이는 줄 수. 한 줄만 더 있으면 접지 않는다
// 다이어그램(diagrams)이 있으면 클래스 표 · 상태 표를 그 내용에서 만든다 — 그림과 표가 어긋날 수 없다
const diaSpec = id => { const g = DGM && DGM[id]; if (!g || !window.ArchiDiagram || !window.ArchiDiagram.resolve) return g; try { return window.ArchiDiagram.resolve(g, B, {lang: LANG}) || g; } catch (e) { return g; } }; // 다른 것에서 골라 쓴 그림(from · of)은 펼친다
const josa = (w, a, b) => { const c = [...String(w)].pop().charCodeAt(0) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
function diaRows(g) {
  const nd = arr(g.nodes), es = arr(g.edges), nm = id => (nd.find(x => x.id === id) || arr(g.groups).find(x => x.id === id) || {}).n || id, mul = o => o && (o.a || o.b) ? ` (${o.a ? o.a + tr(' 대 ') : ''}${o.b || ''})` : '';
  if (g.type === 'class') return nd.map(x => {
    const out = es.filter(e => e[0] === x.id).map(([, b, k, t, o]) => (k === 'gen' ? tr`${nm(b)}의 한 종류` : EN ? `${t || tr('잇는다')} ${nm(b)}` : josa(nm(b), '을', '를') + ' ' + (t || tr('잇는다'))) + mul(o));
    const inn = es.filter(e => e[1] === x.id && e[2] !== 'gen').map(([a, , , t, o]) => EN ? `${nm(a)}: ${t || tr('잇는다')}` : josa(nm(a), '이', '가') + ' ' + (t || tr('잇는다')) + mul(o));
    return [x.n, arr(x.attrs), arr(x.ops).length ? x.ops : '—', out.length ? out : inn];
  });
  const st = id => { const x = nd.find(y => y.id === id) || {}; return x.k === 'start' ? tr('시작') : x.k === 'history' ? tr('보던 쪽(H)') : x.k === 'end' ? tr('끝') : nm(id); };
  return es.map(([a, b, , t]) => { const ac = arr((nd.find(x => x.id === b) || {}).acts).filter(v => /^entry/.test(v)).map(v => v.replace(/^entry \/ /, '')); return [st(a), t || '', ac.length ? ac : '—', st(b)]; });
}
const repOf = it => it.rep && typeof it.rep === 'object' ? it.rep : null;
const tgo = id => `<button class="rlk" type="button" data-go="${esc(id)}">${esc(byId[id].n)}</button>`;
const tuc = u => `<button class="rlk" type="button" data-uc="${esc(u.id)}" data-k="0">${esc(u.t.replace(/^\d+\.\s*/, ''))}</button>`;
const tls = (l, f) => l.length ? `<ul>${l.map(x => `<li>${f(x)}</li>`).join('')}</ul>` : '';
function repRows(it, rep, kind, of) { // [이름, HTML] — 빈 줄은 뺀다
  const u = of.map(x => UCI[x]).find(Boolean), o = of.map(x => OBJ[x]).find(Boolean) || OBJ[it.id], d = of.map(x => DMI[x]).find(Boolean);
  const me = new Set([it.id, ...of.filter(x => byId[x])]), near = (f, t) => [...new Set(R.flatMap(([a, b]) => me.has(b) ? [a] : me.has(a) ? [b] : []).filter(x => byId[x] && !me.has(x) && f(byId[x])))];
  if (kind === 'req') {
    const by = R.filter(([, b, k]) => b === it.id && k === 'realization').map(([a]) => a), fn = by.filter(a => ['bservice', 'bfunction', 'bprocess', 'aservice'].includes(byId[a].t));
    return [[tr('번호'), esc(it.no || '')], [tr('종류'), RKIND[it.kind] ? tr`${RKIND[it.kind]}적 요구` : ''], [tr('불편했던 것'), ''], [tr('인수 기준'), esc(it.accept || '')],
      [tr('확인 방법'), [RVER[it.verify], ...arr(it.tests).map(t => `<code>${esc(t)}</code>`)].filter(Boolean).join(' ')], [tr('나온 기능'), tls(fn, tgo)], [tr('채우는 상자'), tls(by.filter(a => !fn.includes(a)), tgo)], [tr('상태'), esc(stName(it) || '')]];
  }
  if (kind === 'usecase' && u) {
    const n = UCX[u.id] || {}, s = u.story || {}, sc = arr(s.scenes).filter(x => x.title).map(x => x.title), who = byId[s.who] ? byId[s.who].n : LN[u.lanes[0]] ? LN[u.lanes[0]][0] : '';
    const alt = arr(s.branches).length ? s.branches.map(b => `${b.when} → ${b.then}`) : u.steps.filter(x => x.alt).map(x => `${x.alt} → ${x.t}`);
    return [[tr('이름'), esc(it.n)], [tr('주 액터'), esc(who)], [tr('시작'), esc(n.when || '')], [tr('포함 관계'), tls(arr(n.must), esc)], [tr('기본 흐름'), `<ol>${(sc.length ? sc : u.steps.filter(x => !x.alt).map(x => x.t)).map(t => `<li>${esc(t)}</li>`).join('')}</ol>`],
      [tr('갈래'), tls(alt, esc)], [tr('끝나면'), esc(n.end || '')], [tr('안 될 때'), esc(n.fail || '')]];
  }
  if (kind === 'actor') {
    const sv = near(x => ['bservice', 'bfunction'].includes(x.t)), fn = sv.filter(a => R.some(([x, b, k]) => x === a && k === 'realization' && byId[b] && byId[b].t === 'requirement'));
    const us = UC.filter(x => x.lanes.some(k => LN[k] && me.has(LN[k][1])));
    return [[tr('역할'), esc(it.sub || (o && o.one) || '')], [tr('하고 싶은 일'), tls(sv.filter(a => !fn.includes(a)), tgo)], [tr('쓰는 기능'), tls(fn, tgo)], [tr('만나는 화면'), tls(near(x => x.t === 'aiface'), tgo)], [tr('나오는 순서'), tls(us, tuc)]];
  }
  if (kind === 'crc' && o) { // 칸 차례: 이름 · 설명 · 나오는 유스케이스 · 책임 · 협력 · 속성 · 관계
    const us = OUC[o.id] || [], co = [...new Set(us.flatMap(({u: x}) => x.steps.flatMap(t => { const a = L2O(t.a), b = L2O(t.b); return a === o.id ? [b] : b === o.id ? [a] : []; })))].filter(x => x !== o.id && OBJ[x]);
    const rl = R.filter(([a, b]) => (a === o.id || b === o.id) && byId[a] && byId[b]).map(([a, b, k]) => a === o.id ? `${tgo(b)} <small>${RELS[k][0]} →</small>` : `${tgo(a)} <small>→ ${RELS[k][0]}</small>`);
    return [[tr('이름'), esc(ON[o.id])], [tr('설명'), esc(o.one)], [tr('나오는 유스케이스'), tls(us.map(x => x.u), tuc)], [tr('책임'), tls(o.how.length ? o.how : o.api, x => esc(Array.isArray(x) ? x.filter(Boolean).join(' — ') : x))],
      [tr('협력'), tls(co, x => `<button class="rlk" type="button" data-obj="${esc(x)}">${esc(ON[x])}</button>`)], [tr('속성'), tls(o.holds, x => esc(Array.isArray(x) ? x.filter(Boolean).join(' — ') : x))], [tr('관계'), tls(rl, x => x)]];
  }
  if (kind === 'data' && d) return [[tr('무엇'), esc(d.one)], [tr('필드'), tls(arr(d.shape), x => esc(Array.isArray(x) ? x.filter(Boolean).join(' — ') : x))], [tr('쓰는 곳'), tls(d.w, ([x, t]) => esc([x ? ON[x] || x : tr('사람'), t].filter(Boolean).join(' — ')))], [tr('읽는 곳'), tls(d.r, ([x, t]) => esc([x ? ON[x] || x : tr('사람'), t].filter(Boolean).join(' — ')))], [tr('한도'), esc(d.lim === '—' ? '' : d.lim)], [tr('사라지는 때'), esc(d.life)]];
  return [];
}
function repTable(it, rep, no) {
  const of = [].concat(rep.of || []), kind = rep.table || (it.t === 'requirement' ? 'req' : ['bactor', 'brole', 'stakeholder'].includes(it.t) ? 'actor' : of.some(x => UCI[x]) ? 'usecase' : of.some(x => DMI[x]) ? 'data' : of.some(x => OBJ[x]) || OBJ[it.id] ? 'crc' : '');
  const g = diaSpec(rep.dia), mine = g && g.type === kind && arr(g.nodes).length ? diaRows(g) : arr(rep.rows), [name, std] = REPT[kind] || [tr('표'), ''], u = of.map(x => UCI[x]).find(Boolean);
  const cols = arr(rep.cols).length ? rep.cols : RCOL[kind], e1 = t => esc(t).replace(/\(\)/g, '\u2060()'), cell = c => Array.isArray(c) ? tls(c, e1) : e1(c); // 하는 일()의 괄호가 다음 줄로 떨어지지 않게
  let rows = [];
  if (kind === 'seq' && u) {
    const ln = k => `<span class="nb">${esc(LN[k] ? LN[k][0] : k)}</span>`;
    rows = u.steps.map((x, i) => {
      const lp = x.loop ? (i && u.steps[i - 1].loop === x.loop ? tr('되풀이') : tr`되풀이: ${x.loop}`) : '';
      return `<tr data-s="${esc(u.id)}:${i}"><td class="n">${i + 1}</td><td>${ln(x.a)}${x.a === x.b ? '' : ` <span class="nb">→ ${esc(LN[x.b] ? LN[x.b][0] : x.b)}</span>`}</td><td><button class="rlk" type="button" data-uc="${esc(u.id)}" data-k="${i}" title="${tr`순서도에서 이 칸 켜기`}">${esc(x.t)}</button></td><td>${x.a === x.b ? tr('스스로') : x.r ? tr('응답') : tr('요청')}</td><td>${esc([lp, x.alt].filter(Boolean).join(' · '))}</td></tr>`;
    });
  } else if (cols) rows = mine.map(r => `<tr>${arr(r).map((c, i) => i ? `<td>${cell(c)}</td>` : `<th scope="row">${cell(c)}</th>`).join('')}</tr>`);
  else {
    const auto = repRows(it, rep, kind, of), own = Object.fromEntries(mine.map(([k, v]) => [k, cell(v)])), seen = new Set(auto.map(r => r[0]));
    rows = auto.map(([k, v]) => [k, v || own[k] || '']).concat(mine.filter(([k]) => !seen.has(k)).map(([k]) => [k, own[k]])).filter(r => r[1]).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`);
  }
  if (!rows.length) return '';
  const cut = rows.length > RFOLD + 1 ? RFOLD : rows.length;
  return `<div class="rptw"><table class="rpt${cols ? ' grid' : ''} k-${esc(kind)}"><caption><b>${esc(name)}</b><span>${esc(rep.std || std)}</span></caption>${cols ? `<thead><tr>${cols.map(c => `<th scope="col">${esc(cap1(c))}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.slice(0, cut).join('')}</tbody>` +
    (cut < rows.length ? `<tbody id="rptMore${no || 0}" hidden>${rows.slice(cut).join('')}</tbody></table><button class="btn rptm" type="button" data-rows="${rows.length}" aria-expanded="false" aria-controls="rptMore${no || 0}">${tr`모두 보기 · ${rows.length}줄`}</button></div>` : '</table></div>');
}
// 그림은 여럿일 수 있다 — dia: '<id>' 또는 목록 ['<id>', {dia, img, n, cap, table, rows …}]. 이름 줄을 누르면 그림이(자기 표가 있으면 표도) 바뀐다
const DNAME = {usecase: tr('유스케이스'), activity: tr('액티비티'), class: tr('클래스'), sequence: tr('시퀀스'), communication: tr('커뮤니케이션'), state: tr('상태'), er: 'ER', dfd: tr('자료 흐름도'), requirement: tr('요구'), component: tr('컴포넌트'), composite: tr('안쪽 구조'), deployment: tr('배치'), package: tr('패키지'), object: tr('객체')};
let repPic = ''; // 처음 펼칠 그림(발표 걸음의 pic)
function repPics(rep) {
  const l = [].concat(rep.dia || []).filter(x => !(x && x.noPres && inPres())).map(x => typeof x === 'string' ? {dia: x} : x.dia ? x : Object.assign({}, x, {dia: x.id})), has = x => DGM && DGM[x.dia]; // {dia(또는 id), hl: [밝게 둘 마디], noPres: 발표할 때는 감춘다, n, table, …}
  const ps = l.filter(x => has(x) || x.img || x.table).map(x => Object.assign({n: has(x) ? DNAME[DGM[x.dia].type] || DGM[x.dia].t : tr('그림'), cap: has(x) ? DGM[x.dia].t : ''}, x));
  if (rep.img && !(l[0] && ps[0] && ps[0].dia === l[0].dia && (has(ps[0]) || ps[0].img))) ps.unshift({img: rep.img, n: rep.n || tr('그림'), cap: rep.cap || ''});
  if (ps.length === 1 && l.length < 2 && rep.cap && !(rep.img && ps[0].dia && ps[0].cap)) ps[0].cap = rep.cap; // img의 설명을 다른 그림에 붙이지 않는다
  return ps;
}
function repHTML(it, rep, from) { // from: 이 상자를 see로 가리킨 상자 — 그 상자의 말이 먼저다
  const ps = [from && from.d !== it.d && from.d].concat(rep.p || it.d || []).filter(Boolean), src = [].concat(rep.src || []).filter(Boolean), pics = repPics(rep), own = pics.some(x => x.table);
  const para = p => `<p class="rpp">${esc(p)}</p>`;
  const on = Math.max(0, pics.findIndex(x => repPic && x.dia === repPic)), fig = x => hasPic(x) ? `<figure>${thumb(x.img, x.cap || it.n, x.dia, x.hl)}${x.cap ? `<figcaption>${esc(x.cap)}</figcaption>` : ''}</figure>` : '';
  const pane = (x, i) => `<div class="rpv"${i === on ? '' : ' hidden'}>${fig(x)}${own ? repTable(it, x.table ? Object.assign({}, rep, {rows: undefined, cols: undefined, std: undefined}, x) : Object.assign({}, rep, {dia: x.dia}), i) : ''}</div>`;
  return `<div class="rp">` + (it.ch ? `<p class="chgn"><b class="chip chg">${tr`바뀜`}</b> ${esc(it.ch)}</p>` : '') + ps.slice(0, 1).map(para).join('') + (ps.length > 1 ? ($('#presBar').hidden ? ps.slice(1).map(para).join('') : `<details class="fold rpe"><summary>${tr`왜 · 어떻게`}</summary><div>${ps.slice(1).map(para).join('')}</div></details>`) : '') + // 발표 중에는 첫 문단만 크게 보이고 나머지는 접는다
    // 그림이 없는 칸 — 선으로 이어진 상자가 있으면 "이어진 것" 그림이 저절로 들어간다(누를 때 그린다). 발표 중에는 쓰지 않는다
    (!pics.length && !inPres() && byId[it.id] && R.some(([a, b]) => (a === it.id && byId[b] && b !== it.vin) || (b === it.id && byId[a] && a !== it.vin)) ? `<figure class="inf" data-fig="context" data-of="${esc(it.id)}" hidden></figure>` : '') +
    (pics.length ? `<div class="rpg">${pics.length > 1 ? `<div class="rpn" role="group" aria-label="${tr`그림 고르기`}">${pics.map((x, i) => `<button type="button" data-pic="${i}" aria-pressed="${i === on}">${esc(cap1(x.n))}</button>`).join('')}</div>` : ''}${pics.map(pane).join('')}</div>` : '') + (own ? '' : repTable(it, Object.assign({}, rep, {dia: [].concat(rep.dia || [])[0]}), 0)) +
    (src.length ? `<section class="rps"><h3>${tr`원본`}</h3>${src.map(s => `<blockquote>${s.t ? `<p>${esc(s.t)}</p>` : ''}<footer><span>${esc(s.at || '')}</span>${/^(https?:|\.{0,2}\/|#|[\w.-]+\/)/.test(s.href || '') ? `<a class="btn" href="${esc(s.href)}" target="_blank" rel="noopener">${tr`원본 열기`}</a>` : ''}</footer></blockquote>`).join('')}</section>` : '') + '</div>';
}
// 보고서 칸 하나를 연다: 글 → 그림(이름 줄) → 표 → 원본 → 이어진 것(rest). 상자가 아니어도 된다 — it은 {id, n, d}면 충분하다(객체 카드는 {id, n: ON[id], d: o.one})
const openRep = (it, rep, kick, rest) => openPanel(rep.k || kick || '', it.n, repHTML(it, rep) + repMore(it, rest), 'rep');
function showPic(i) { const g = $('#pB .rpg'); if (!g) return; g.querySelectorAll('[data-pic]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.pic === i))); g.querySelectorAll('.rpv').forEach((x, k) => { x.hidden = k !== i; }); dgwSync(); }
const repMore = (it, rest) => rest ? `<details class="fold rpm"><summary>${tr`이어진 것`} <small>${tr`다시 볼 곳 비추기 · 들어 있는 창 · 연결`}</small></summary><div>${rest}</div></details>` : '';
const inMode = x => !HASV || AUD(FR[x.f]) === AUDM; // 지금 보기(처음 보는 사람 / 만드는 사람)에 보이는 상자
function openImpact(id) {
  const it = byId[id]; if (!it) return;
  stopTour(); clearFocus(); endStory();
  const m = impactOf(id);
  focusOn(m.all, m.edges, false);
  it.dom.classList.add('sel');
  m.objs.forEach(o => OBJ[o].dom && OBJ[o].dom.classList.add('on'));
  m.data.forEach(d => d.dom && d.dom.classList.add('on'));
  if (m.objs.length) board.classList.add('ofocus');
  const sec = (t, items) => items.length ? `<div><h3>${t} · ${items.length}</h3>${fold(items, 6)}</div>` : '';
  let h = `<p>${it.t === 'requirement' ? tr('이 요구가 바뀌면') : tr('이것이 바뀌면')} ${tr`아래를 다시 본다. 보드에서 밝게 남은 곳이 그 자리다.`}</p>`;
  h += sec(tr('바로 이어진 상자'), m.l1.map(x => `<li>${goBtn(x)}</li>`));
  h += sec(tr('한 번 더 건너 이어진 상자'), m.l2.map(x => `<li>${goBtn(x)}</li>`));
  h += sec(tr('객체'), m.objs.map(o => `<li><button class="go" type="button" data-obj="${esc(o)}">${esc(ON[o] || o)}</button></li>`));
  h += sec(tr('데이터'), m.data.map(d => `<li><button class="go" type="button" data-dm="${esc(d.id)}">${esc(d.n)}</button></li>`));
  h += sec(tr('순서도'), m.ucs.map(u => `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="0">▶ ${esc(u.t)}</button></li>`));
  h += sec(tr('시험 파일'), m.tests.map(t => `<li><code>${esc(t)}</code></li>`));
  h += sec(tr('코드 · 파일'), m.code.map(t => `<li><code>${esc(t)}</code></li>`));
  if (!m.l1.length) h += `<p class="note">${tr`이어진 상자가 없다 — 선(relations)을 이으면 바뀔 때 흔들리는 곳이 보인다.`}</p>`;
  openPanel(tr('바뀌면 다시 볼 곳'), it.n, h);
  const vis = [...m.all].map(x => byId[x]).filter(inMode);
  if (vis.length) fly(camFor(union(vis.map(x => ({x: x.x, y: x.y, w: x.w, h: x.h}))), 60));
}
// 바뀐 상자(ch): 창 하나 또는 보드 전체에서 모아 비춘다
function openChanged(fid) {
  const its = E.filter(x => x.ch && (!fid || x.f === fid));
  if (!its.length) return;
  stopTour(); clearFocus(); endStory();
  focusOn(new Set(its.map(x => x.id)), new Set(), false);
  openPanel(tr('바뀐 상자'), fid && FR[fid] ? FR[fid].title : tr('보드 전체'),
    `<p>${tr`바뀐 상자에는 '바뀜' 표시가 붙는다. 누르면 언제 무엇이 바뀌었는지와 그때 다시 볼 곳이 나온다.`}</p><div>${fold(its.map(x => `<li>${goBtn(x.id)}<small class="eln">${esc(x.ch)}</small></li>`), 8)}</div>`);
  const vis = its.filter(inMode);
  if (vis.length) fly(camFor(union(vis.map(x => ({x: x.x, y: x.y, w: x.w, h: x.h}))), 60));
}
let seqSee = null, seqWhole = false; // 발표 차례에서 지금까지 나온 상자 · 이번 걸음이 줄기 하나를 통째로 보이나
function select(id, flyTo) {
  stopTour();
  const it = byId[id], ids = new Set([id]), ei = new Set(), out = [], inn = [];
  R.forEach(([a, b, t], i) => {
    if (a === id) { ids.add(b); ei.add(i); out.push([b, t]); }
    if (b === id) { ids.add(a); ei.add(i); inn.push([a, t]); }
  });
  if (FR[it.f].map) { // 설계 지도: 그 기능의 줄기만 밝게
    ids.clear(); ei.clear();
    const near = mapWide(it) ? FR[it.f].items.filter(x => x === it || R.some(([a, b]) => (a === it.id && b === x.id) || (b === it.id && a === x.id))) : mapCol(it);
    near.filter(x => (x === it || it.t !== 'requirement' || x.t !== 'requirement') && (!seqSee || seqSee.has(x.id))).forEach(x => ids.add(x.id));
    R.forEach(([a, b], i) => { if (ids.has(a) && ids.has(b)) ei.add(i); });
  }
  focusOn(ids, ei, true);
  it.dom.classList.add('sel');
  const [ko, en, lk] = TYPES[it.t], rep0 = repOf(it), via = rep0 ? inVia(it) : viaOf(it), auto = rep0 || (via && !via.f) ? '' : autoHTML(it, via), rep = rep0 || via || auto ? rep0 || {} : null; // 보여 줄 그림 · 표가 있으면 넓은 칸을 쓴다
  let h = '';
  if (rep) { /* 설명글 · 바뀜 · 요구는 보고서가 보여 준다 */ } else {
  if (stName(it)) h += `<div><b class="chip ${it.s}${isTime(it) ? ' tl' : ''}">${stName(it)}</b></div>`;
  if (it.d) h += `<p>${esc(it.d)}</p>`;
  if (it.ch) h += `<p class="chgn"><b class="chip chg">${tr`바뀜`}</b> ${esc(it.ch)}</p>`;
  if (it.t === 'requirement') h += reqSec(it);
  }
  if (out.length || inn.length) h += impBtn(it);
  if (it.t === 'wp') h += `<p><b>${tr`언제`}</b> ${esc(it.when)} · <b>${tr`누가`}</b> ${esc(it.who)}</p>`;
  if (it.c && !(HASV && AUDM === 'view')) h += `<div><h3>${tr`코드 · 파일 위치`}</h3><code>${esc(it.c)}</code></div>`;
  if (it.vin && byId[it.vin]) h += `<div><h3>${tr`이 단계가 들어 있는 일`}</h3>${goBtn(it.vin)}</div>`;
  if (it.see) h += `<div><button class="go" type="button" ${OBJ[it.see] ? `data-obj="${esc(it.see)}"` : FR[it.see] ? `data-fr="${esc(it.see)}"` : `data-go="${esc(it.see)}"`}>${tr`만드는 사람 쪽에서 자세히 보기`}<small>${esc(OBJ[it.see] ? ON[it.see] : FR[it.see] ? FR[it.see].title : byId[it.see] ? byId[it.see].n : it.see)}</small></button></div>`;
  h += insSec(INS.filter(x => x.refs.has(id)));
  if (OBJ[id]) h += `<div><button class="go" type="button" data-obj="${id}">${tr`객체 지도에서 자세히 보기`}<small>${esc(OBJ[id].one)}</small></button></div>`;
  h += `<div><h3>${tr`들어 있는 창`}</h3><button class="go" type="button" data-fr="${it.f}">${esc(FR[it.f].title)}</button></div>`;
  if (out.length) h += `<div><h3>${tr`이것에서 나가는 연결`}</h3><ul>${out.map(([b, t]) => `<li class="rl"><span class="verb">${RELS[t][0]} →</span>${goBtn(b, it.f)}</li>`).join('')}</ul></div>`;
  const inv = UC.map(u => [u, involve(u, id)]).filter(([, c]) => c.first >= 0);
  if (inv.length) h += `<div><h3>${tr`이 상자가 나오는 순서`}</h3><ul>${inv.map(([u, c]) => `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="${c.first}">▶ ${esc(u.t)}<small>${dirText(c)}</small></button></li>`).join('')}</ul></div>` +
    `<div><button class="go" type="button" data-app="${id}">${tr`이 상자가 오가는 방향 모두 보기`}</button></div>`;
  const shots = SCR.map((x, i) => [x, i]).filter(([x]) => x.els.includes(id) || (UCI[x.uc] || {rel: []}).rel.includes(id));
  if (shots.length) h += `<div><h3>${tr`이 상자가 보이는 화면`}</h3><ul>${shots.map(([x, i]) => `<li><button class="go wide" type="button" data-scr="${i}">${i + 1}. ${esc(x.t)}</button></li>`).join('')}</ul></div>`;
  const rel = UC.filter(u => u.rel.includes(id));
  if (rel.length) h += `<div><h3>${tr`이 일을 실제로 돌리는 순서`}</h3><ul>${rel.map(u => `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="0">▶ ${esc(u.t)}<small>${esc(FR[u.f].title)}</small></button></li>`).join('')}</ul></div>`;
  if (inn.length) h += `<div><h3>${tr`이것으로 들어오는 연결`}</h3><ul>${inn.map(([a, t]) => `<li class="rl">${goBtn(a, it.f)}<span class="verb">→ ${RELS[t][0]}</span></li>`).join('')}</ul></div>`;
  const kick = isView(it) && AUDM === 'view' ? (FR[it.f].vrows.find(r => r.ids.includes(id)) || {}).label || ko : EN ? tr`${en} · ${LK[lk]} 층` : tr`${ko} · ${en} · ${LK[lk]} 층`;
  if (via && via.id) openIn(via.id, [], {from: it, more: h, r: via.r});
  else if (via && via.b) openPanel(`${(repOf(via.b) || {}).k || kick} · ${via.b.n}`, it.n, (repOf(via.b) ? repHTML(via.b, repOf(via.b), it) : autoHTML(via.b, null, it)) + repMore(it, h), 'rep');
  else if (rep0) openRep(it, rep0, kick, h);
  else openPanel(kick + (auto && stName(it) ? ` · ${stName(it)}` : ''), it.n, auto ? auto + repMore(it, h) : h, auto ? 'rep' : false);
  if (rep) inDraw();
  const nb = [...ids].map(x => byId[x]), sameFrame = nb.filter(x => x.f === it.f);
  // 보고서 칸은 넓다 — 누른 상자나 같은 창의 이어진 상자가 그 아래로 들어가면 남은 자리로 옮긴다
  if (FR[it.f].map && (flyTo || cam.k < FAR || !$('#presBar').hidden || sameFrame.some(x => (x.x + x.w) * cam.k + cam.x > viewBox().w))) {
    const t = mapCam(it, $('#presBar').hidden || seqWhole);
    if (!$('#presBar').hidden) presFit(FR[it.f], t.k);
    fly(t);
  } else if (flyTo || cam.k < FAR || (rep && sameFrame.some(x => (x.x + x.w) * cam.k + cam.x > viewBox().w))) {
    const f = FR[it.f], bx = union((!rep && nb.length <= 8 ? nb : sameFrame).concat([it]).map(x => ({x: x.x, y: x.y, w: x.w, h: x.h})));
    const km = 30 / (isView(it) ? 20 : 13.5); // 다가가는 것은 상자 이름이 화면에서 30px이 되는 데까지만 (CSS의 .vn 20px · .en 13.5px)
    let t = rep && sameFrame.length < 2 ? camFor(fbox(f), 20, km) : camFor(bx, 70, km);
    if (rep && isView(it)) { const l = camFor(union([bx, {x: f.x, y: bx.y, w: 1, h: 1}]), 30, km); if (l.k > t.k * .7) t = l; } // 왼쪽 띠 이름까지 보이게
    if (!$('#presBar').hidden) presFit(f, t.k);
    fly(t);
  }
}
// 설계 지도의 카메라: 줄기 전체, 또는(발표) 누른 칸과 위아래 한 칸. 첫 열이면 왼쪽 줄 이름까지
function mapCam(it, whole) {
  const f = FR[it.f], col = mapWide(it) ? f.items.filter(x => x === it || (!mapWide(x) && !+x.col)) : mapCol(it), ys = [...new Set(col.map(x => x.y))].sort((a, b) => a - b), i = ys.indexOf(it.y);
  const rs = whole ? col : col.filter(x => Math.abs(ys.indexOf(x.y) - i) <= 1), bx = union((rs.length > 1 ? rs.filter(x => !mapWide(x)).concat(mapWide(it) ? {x: it.x, y: it.y, w: 1, h: it.h} : []) : rs).map(x => ({x: x.x, y: x.y, w: x.w, h: x.h})));
  if (!(+it.col)) { bx.w += bx.x - f.x - 8; bx.x = f.x + 8; }
  const v = viewBox(), k = Math.min(camFor(bx, 30).k, 1.5);
  return {k, x: (v.w - bx.w * k) / 2 - bx.x * k, y: (v.h - bx.h * k) / 2 - bx.y * k};
}
function openFrame(id) {
  if (FO && id === FO.id) return openObjects();
  if (FD && id === FD.id) return openDataMap();
  stopTour();
  const f = FR[id];
  clearFocus(); f.dom.classList.add('on');
  let h = `<p>${esc(f.desc)}</p><p class="why"><b>${tr`이 크기인 까닭`}</b> ${esc(f.why)}</p>`;
  h += `<div class="cnt">${meter(f.c, f.layout === 'time')}<span>${countText(f.c, f.stl) || (f.items.length && f.items.every(x => TYPES[x.t][2] === 'mot') ? tr('상태가 없는 원칙 · 목표만 있다') : tr('상태를 적은 상자가 없다'))}</span></div>`;
  if (f.recent.length) h += `<div><h3>${tr`최근 한 일`}</h3><ul class="recent">${f.recent.map(([d, t]) => `<li><time>${esc(d)}</time><span>${esc(t)}</span></li>`).join('')}</ul></div>`;
  const chg = f.items.filter(x => x.ch);
  if (chg.length) h += `<div class="imp"><h3>${tr`바뀐 상자 · ${chg.length}`}</h3>${fold(chg.map(x => `<li>${goBtn(x.id).replace(/<small>.*?<\/small>/, '')}<small class="eln">${esc(x.ch)}</small></li>`), 5)}<button class="go" type="button" data-chg="${id}">${tr`바뀐 곳 모두 비추기`}</button></div>`;
  h += insSec(f.layout === 'insight' ? (arr(f.insights).length ? arr(f.insights).map(i => INSI[i]).filter(Boolean) : INS) : INS.filter(x => x.f === id));
  const fu = UC.filter(u => u.f === id);
  if (fu.length) h += `<div><h3>${tr`이 창 안의 순서`}</h3><ul>${fu.map(u => `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="0">▶ ${esc(u.t)}<small>${tr`${u.steps.length}칸`}</small></button></li>`).join('')}</ul></div>`;
  if (FM && id === FM.id) h += `<div><button class="go" type="button" id="toList">${tr`유즈케이스 · 앱 목록 열기`}</button></div>`;
  const outF = new Set(), inF = new Set();
  R.forEach(([a, b]) => { const fa = byId[a].f, fb = byId[b].f; if (fa === id && fb !== id) outF.add(fb); if (fb === id && fa !== id) inF.add(fa); });
  const linked = [...new Set([...outF, ...inF])];
  if (linked.length) h += `<div><h3>${tr`이어진 창`}</h3><ul>${linked.map(x => `<li><button class="go" type="button" data-fr="${x}">${esc(FR[x].title)}</button></li>`).join('')}</ul></div>`;
  if (f.layout === 'time') f.items.filter(x => x.t === 'plateau').sort((a, b) => a.col - b.col).forEach(p => {
    const its = f.items.filter(x => x.t === 'wp' && x.col === p.col);
    h += `<div><h3>${esc(p.n)}${stName(p) ? ` <b class="chip ${p.s} tl">${stName(p)}</b>` : ''} · ${its.length}</h3>${its.length ? fold(its.map(x => `<li>${goBtn(x.id).replace(/<small>.*?<\/small>/, '')}${stName(x) ? `<b class="chip ${x.s} tl">${stName(x)}</b>` : ''}</li>`), 8) : `<p class="note">${tr`이 때에 든 일이 없다`}</p>`}</div>`;
  });
  else if (f.layout === 'view') arr(f.vrows).forEach(r => { h += `<div><h3>${esc(r.label)}</h3>${fold(r.ids.map(id => `<li>${goBtn(id).replace(/<small>.*?<\/small>/, '')}${VST[byId[id].s] ? `<b class="chip ${byId[id].s}">${VST[byId[id].s]}</b>` : ''}</li>`), 8)}</div>`; });
  else for (const [lk, ko] of LAYERS) {
    const its = f.items.filter(x => TYPES[x.t][2] === lk);
    if (its.length) h += `<div><h3>${tr`${ko} 층 · ${its.length}`}</h3>${fold(its.map(x => `<li>${goBtn(x.id).replace(/<small>.*?<\/small>/, '')}${ST[x.s] ? `<b class="chip ${x.s}">${ST[x.s]}</b>` : ''}</li>`), 8)}</div>`;
  }
  if (f.layout === 'cards') h += cardPanel(f);
  openPanel(f.kicker, f.title, h);
  const tl = $('#toList'); if (tl) tl.addEventListener('click', openList);
  flyOpen(f, 28);
}

/* ───────── 흐름 따라가기 ───────── */
let ti = -1, timer = 0, mode = 'tour', cur = null;
const tour = $('#tour');
const rowCur = k => panel.querySelectorAll('tr[data-s]').forEach(t => { const on = t.dataset.s === k; t.classList.toggle('cur', on); if (on && t.parentNode.hidden) t.closest('.rptw').querySelector('.rptm').click(); }); // 옆 칸의 순서 표에서 지금 칸
function endUC() {
  if (!cur) return;
  const u = cur.u;
  u.dom.classList.remove('play', 'stepping');
  u.arrows.forEach(p => { p.classList.remove('cur', 'past'); p.setAttribute('marker-end', `url(#m-${p.dataset.m})`); });
  u.labels.forEach(l => l.classList.remove('cur', 'past'));
  u.heads.forEach(x => x.classList.remove('cur'));
  rowCur('');
  cur = null;
}
function playUC(id, k) {
  endObj(); endStory();
  const u = UCI[id];
  clearInterval(timer); timer = 0; $('#tPlay').textContent = tr('자동으로 넘기기');
  if (cur && cur.u !== u) endUC();
  if (!cur) clearFocus();
  mode = 'uc'; cur = {u, k: 0};
  ucStep(k || 0);
}
function ucStep(k) {
  const u = cur.u, n = u.steps.length;
  k = (k + n) % n; cur.k = k;
  const x = u.steps[k];
  if (innerWidth <= 720) closePanel();
  tour.hidden = false;
  u.dom.classList.add('play', 'stepping');
  u.arrows.forEach((p, i) => { p.classList.toggle('cur', i === k); p.classList.toggle('past', i < k); p.setAttribute('marker-end', `url(#m-${p.dataset.m}${i === k ? '-h' : ''})`); });
  u.labels.forEach((l, i) => { l.classList.toggle('cur', i === k); l.classList.toggle('past', i < k); });
  u.heads.forEach((hd, i) => hd.classList.toggle('cur', u.lanes[i] === x.a || u.lanes[i] === x.b));
  focusOn(new Set([LN[x.a][1], LN[x.b][1]]), new Set(), false);
  rowCur(`${u.id}:${k}`);
  $('#tN').textContent = `${u.t} · ${k + 1} / ${n}`;
  $('#tD').innerHTML = u.steps.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('');
  $('#tT').textContent = x.a === x.b ? tr`${LN[x.a][0]} 안에서` : `${LN[x.a][0]} → ${LN[x.b][0]}${x.r ? tr(' (답)') : ''}`;
  $('#tP').textContent = (x.alt ? `[${x.alt}] ` : '') + x.t + (x.c ? ` · ${x.c}` : '');
  $('#tNext').textContent = k === n - 1 ? tr('처음부터') : tr('다음');
  $('#tSeq').hidden = !!u.prop; $('#tSeq').textContent = tr('객체 지도에서 보기');
  const y = u.y + SQ.head + SQ.lane + k * SQ.row;
  fly(camFor({x: u.x - 20, y: Math.max(u.y - 20, y - 230), w: u.w + 40, h: 470}, 18));
}
function openApp(el) {
  stopTour();
  const parts = UC.map(u => [u, involve(u, el)]).filter(([, c]) => c.first >= 0);
  let h = `<p>${tr`이 상자가 유즈케이스마다 누구에게 보내고(→), 누구에게서 받고(←), 안에서 무엇을 하는지(⟳) 순서대로 모았다. 줄을 누르면 그 칸부터 따라간다.`}</p>`;
  h += `<div><button class="go" type="button" data-go="${el}">${tr`보드에서 이 상자 보기`}<small>${esc(FR[byId[el].f].title)}</small></button></div>`;
  if (OBJ[el]) h += `<div><button class="go" type="button" data-obj="${el}">${tr`객체 지도에서 자세히 보기`}</button></div>`;
  parts.forEach(([u, c]) => {
    h += `<div><h3>${esc(u.t)} · ${esc(FR[u.f].title)} · ${dirText(c)}</h3><ul>${u.steps.map((x, k) => {
      const A = c.keys.has(x.a), B = c.keys.has(x.b);
      if (!A && !B) return '';
      const v = A && B ? tr('⟳ 안에서') : A ? `→ ${LN[x.b][0]}` : `← ${LN[x.a][0]}`;
      return `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="${k}"><span class="verb">${k + 1} · ${esc(v)}</span>${x.alt ? `<span class="alt">${esc(x.alt)}</span>` : ''}${esc(x.t)}</button></li>`;
    }).join('')}</ul></div>`;
  });
  if (!parts.length) h += `<p>${tr`이 상자가 나오는 순서는 아직 없다.`}</p>`;
  focusOn(new Set([el]), new Set(), false);
  openPanel(tr('앱으로 보기 · 오가는 방향'), rowName(el), h);
}
function openList() {
  stopTour(); clearFocus();
  let h = `<p>${tr`창마다 아래쪽 "순서" 칸에 그 창의 일이 사람과 앱 사이를 어떤 차례로 오가는지 그렸다. ▶를 누르면 한 칸씩 따라간다. 앱을 고르면 그 앱이 보내고 받는 방향만 모아 본다.`}</p>`;
  h += `<div><h3>${tr`유즈케이스 ${UC.length}`}</h3><ul>${UC.map(u => `<li><button class="go wide" type="button" data-uc="${u.id}" data-k="0">▶ ${esc(u.t)}<small>${tr`${esc(FR[u.f].title)} · ${u.steps.length}칸`}</small></button></li>`).join('')}</ul></div>`;
  h += `<div><h3>${tr`앱으로 보기`}</h3><ul>${MXR.map(el => {
    const cs = UC.map(u => involve(u, el)), n = cs.filter(c => c.first >= 0).length, o = cs.reduce((a, c) => a + c.o, 0), i = cs.reduce((a, c) => a + c.i, 0);
    return `<li><button class="go wide" type="button" data-app="${el}">${esc(rowName(el))}<small>${tr`유즈케이스 ${n} · 보냄 ${o} · 받음 ${i}`}</small></button></li>`;
  }).join('')}</ul></div>`;
  h += `<div><h3>${tr`앱 화면 ${SCR.length}`}</h3><ul>${SCR.map((x, i) => `<li><button class="go wide" type="button" data-scr="${i}">${i + 1}. ${esc(x.t)}<small>${esc(UCI[x.uc].s)}</small></button></li>`).join('')}</ul></div>`;
  h += `<div><button class="go" type="button" data-fr="matrix">${tr`앱 × 유즈케이스 표로 가기`}</button> <button class="go" type="button" data-fr="screens">${tr`앱 화면 창으로 가기`}</button></div>`;
  openPanel(tr('창 안의 순서'), tr('유즈케이스 · 앱'), h);
}

/* ───────── 객체 지도: 자세히 보기 · 따라가기 ───────── */
const objBtn = id => `<button class="go" type="button" data-obj="${id}">${esc(ON[id])}<small>${esc(OST[id])}</small></button>`;
const liT = t => `<li>${esc(t)}</li>`;
// 긴 목록은 처음 n개만 보이고 나머지는 "더 보기"로 접는다 — 한 번에 읽을 글을 줄인다
function fold(items, n = 5, cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  return `<ul${c}>${items.slice(0, n).join('')}</ul>` + (items.length > n ? `<details class="fold"><summary>${tr`나머지 ${items.length - n}개 보기`}</summary><ul${c}>${items.slice(n).join('')}</ul></details>` : '');
}
const apiLi = t => { const [a, ...b] = String(t).split(' — '); return `<li><code>${esc(a)}</code>${b.length ? ` ${esc(b.join(' — '))}` : ''}</li>`; };
function objLinks(id) {
  const out = OE.filter(e => e.a === id), inn = OE.filter(e => e.b === id);
  const row = (e, other, dir) => `<li>${dir === 'o' ? `<span class="verb">→ ${tr`보낸다`}</span>` : `<span class="verb">← ${tr`받는다`}</span>`}${objBtn(other)}<small class="eln">${e.n ? tr`${e.n}번 · ${esc([...new Set(e.list.map(x => x.u.s))].join(' · '))}` : esc(e.t)}</small></li>`;
  return (out.length ? `<div><h3>${tr`이 객체가 보내는 곳 · ${out.length}`}</h3><ul>${out.map(e => row(e, e.b, 'o')).join('')}</ul></div>` : '') +
    (inn.length ? `<div><h3>${tr`이 객체로 들어오는 곳 · ${inn.length}`}</h3><ul>${inn.map(e => row(e, e.a, 'i')).join('')}</ul></div>` : '');
}
function openObj(id) {
  stopTour(); clearFocus();
  const o = OBJ[id], nb = new Set([id]);
  OE.forEach(e => { if (e.a === id) nb.add(e.b); if (e.b === id) nb.add(e.a); });
  board.classList.add('focus', 'ofocus');
  OIDS.forEach(x => OBJ[x].dom.classList.toggle('on', nb.has(x)));
  o.dom.classList.add('sel');
  OE.forEach(e => { const on = e.a === id || e.b === id; e.dom.classList.toggle('on', on); e.lab.classList.toggle('on', on); });
  const h = inHas(id) ? '' : objBody(id);
  if (inHas(id)) openIn(id, []); else openPanel(tr`객체 · ${o.pk.n}`, ON[id], h, true);
  const list = [...nb].map(x => rectOf(OBJ[x]));
  fly(camFor(union(nb.size <= 7 ? list : [rectOf(o)]), 60));
}
function objBody(id, inside) { // inside: 객체 안 칸에서는 글 · 표 · 원본이 이미 보여 준 것을 뺀다
  const o = OBJ[id], st = byId[id] ? byId[id].s : 'done';
  let h = inside ? '' : `<div class="tags"><span class="verb">«${esc(OST[id])}»</span><span class="verb">${esc(o.pk.n)}</span>${ST[st] ? `<b class="chip ${st}">${ST[st]}</b>` : ''}</div>` + thumb(o.img, ON[id]);
  if (!inside) h += `<p class="lead">${esc(o.one)}</p><p>${esc(o.what)}</p>`;
  if (!inside || o.why) h += `<p class="why"><b>${tr`왜 따로 있나`}</b> ${esc(o.why)}</p>`;
  if (o.how.length) h += `<div><h3>${tr`안에서 도는 순서`}</h3><ol>${o.how.map(liT).join('')}</ol></div>`;
  if (o.parts && (!inside || !inKids(o).length)) h += `<div><h3>${tr`이 화면 안의 부분 · ${o.parts.length}`}</h3><ul class="parts">${o.parts.map(p => `<li><b>${esc(p.n)}</b> ${esc(p.d)} <code>${esc(p.fn)}</code></li>`).join('')}</ul></div>`;
  if (o.holds.length && !inside) h += `<div><h3>${tr`가진 것 · 기억하는 것`}</h3>${fold(o.holds.map(liT), 5, 'dot')}</div>`;
  if (o.api.length && !inside) h += `<div><h3>${tr`받는 입구 · ${o.api.length}`}</h3>${fold(o.api.map(apiLi), 5, 'dot api')}</div>`;
  if (o.calls.length) h += `<div><h3>${tr`부르는 것`}</h3>${fold(o.calls.map(liT), 5, 'dot')}</div>`;
  h += dataOfObj(id);
  h += objLinks(id);
  const ucs = OUC[id];
  if (ucs.length) {
    h += `<div><h3>${tr`유즈케이스에서 맡는 일 · ${ucs.length}`}</h3><p class="note">${tr`파란 세로 줄이 이 객체, 파란 화살표가 이 객체가 보내거나 받는 칸이다.`}</p></div>`;
    ucs.forEach(({u, c}, ui) => {
      const head = `<b>${esc(u.t)}</b><small>${dirText(c)}</small>`; // 첫 번째만 펼치고 나머지는 접어서 한 번에 읽을 글을 줄인다
      const body = `${miniSeq(u, id, 480, Math.max(64, u.steps.length * 9 + 14), 'mseq big')}` +
        `<ul>${u.steps.map((x, k) => {
          const A = c.keys.has(x.a), B = c.keys.has(x.b);
          if (!A && !B) return '';
          const v = A && B ? tr('⟳ 안에서') : A ? `→ ${inName(L2O(x.b))}` : `← ${inName(L2O(x.a))}`;
          return `<li><button class="go wide" type="button" data-objuc="${u.id}:${k}"><span class="verb">${k + 1} · ${esc(v)}</span>${x.alt ? `<span class="alt">${esc(x.alt)}</span>` : ''}${esc(x.t)}</button></li>`;
        }).join('')}</ul>` +
        `<div class="row"><button class="btn pri" type="button" data-ustory="${u.id}:-1">▶ ${tr`이야기로`}</button><button class="btn" type="button" data-objuc="${u.id}:${c.first}">${tr`객체 지도에서 따라가기`}</button><button class="btn" type="button" data-uc="${u.id}" data-k="${c.first}">${tr`순서도에서`}</button><button class="btn" type="button" data-ucx="${u.id}">${tr`유즈케이스 설명`}</button></div>`;
      h += ui === 0 ? `<div class="ucb"><div class="ucbh">${head}</div>${body}</div>` : `<details class="fold ucb"><summary>${head}</summary>${body}</details>`;
    });
  }
  if (o.fails.length) h += `<div><h3>${tr`실패하거나 막을 때`}</h3>${fold(o.fails.map(liT), 5, 'dot warn')}</div>`;
  if (o.rules.length) h += `<div><h3>${tr`꼭 지키는 약속`}</h3>${fold(o.rules.map(liT), 5, 'dot')}</div>`;
  if (o.change.length) h += `<div><h3>${tr`고칠 때 볼 것`}</h3>${fold(o.change.map(liT), 5, 'dot')}</div>`;
  if (o.files.length && !inside) h += `<div><h3>${tr`파일`}</h3><ul class="files">${o.files.map(t => `<li><code>${esc(t)}</code></li>`).join('')}</ul></div>`;
  const shots = SCR.map((x, i) => [x, i]).filter(([x]) => x.els.includes(id) || OUC[id].some(({u}) => u.id === x.uc));
  if (shots.length) h += `<div><h3>${tr`이 객체가 움직이는 화면 · ${shots.length}`}</h3><div class="shots">${shots.map(([x, i]) => `<button type="button" data-scr="${i}" title="${esc(x.t)}"><img src="${urlOf(IMG[x.img] || x.img)}" alt="${esc(x.t)}" loading="lazy"><span>${i + 1}. ${esc(x.t)}</span></button>`).join('')}</div></div>`;
  h += insSec(INS.filter(i => i.refs.has(id)));
  if (byId[id]) h += `<div><h3>${tr`보드의 상자`}</h3><button class="go" type="button" data-go="${id}">${esc(byId[id].n)}<small>${esc(FR[byId[id].f].title)}</small></button></div>`;
  return h;
}
function openUCInfo(id) {
  stopTour(); clearFocus();
  const u = UCI[id], x = UCX[id] || {}, objs = [...new Set(u.lanes.map(L2O))];
  let h = `<p class="lead">${esc(u.d)}</p>`;
  h += `<div class="ucx"><div><h3>${tr`언제 시작하나`}</h3><p>${esc(x.when || '')}</p></div><div><h3>${tr`끝나면 남는 것`}</h3><p>${esc(x.end || '')}</p></div><div><h3>${tr`안 될 때`}</h3><p>${esc(x.fail || '')}</p></div></div>`;
  h += `<div class="row"><button class="btn pri" type="button" data-ustory="${id}:-1">▶ ${tr`이야기로 따라가기`}</button><button class="btn" type="button" data-objuc="${id}:0">${tr`객체 지도에서 따라가기`}</button><button class="btn" type="button" data-uc="${id}" data-k="0">${tr`순서도에서 따라가기`}</button></div>`;
  h += `<div><h3>${tr`나오는 객체 · ${objs.length}`}</h3><ul>${objs.map(o => `<li>${objBtn(o)}<small class="eln">${dirText(involveO(u, o))}</small></li>`).join('')}</ul></div>`;
  h += `<div><h3>${tr`칸 · ${u.steps.length}`}</h3><ol class="steps">${u.steps.map((s, k) => `<li><button class="go wide" type="button" data-objuc="${id}:${k}"><span class="verb">${esc(s.a === s.b ? tr`${inName(L2O(s.a))} 안에서` : inName(L2O(s.a)) + ' → ' + inName(L2O(s.b)))}${s.r ? tr(' (답)') : ''}</span>${s.alt ? `<span class="alt">${esc(s.alt)}</span>` : ''}${esc(s.t)}${s.c ? ` <code>${esc(s.c)}</code>` : ''}</button></li>`).join('')}</ol></div>`;
  const shots = SCR.map((s, i) => [s, i]).filter(([s]) => s.uc === id);
  if (shots.length) h += `<div><h3>${tr`이 순서가 보이는 화면`}</h3><div class="shots">${shots.map(([s, i]) => `<button type="button" data-scr="${i}" title="${esc(s.t)}"><img src="${urlOf(IMG[s.img] || s.img)}" alt="${esc(s.t)}" loading="lazy"><span>${i + 1}. ${esc(s.t)}</span></button>`).join('')}</div></div>`;
  h += `<div><h3>${tr`들어 있는 창`}</h3><button class="go" type="button" data-fr="${u.f}">${esc(FR[u.f].title)}</button></div>`;
  openPanel(tr`유즈케이스 · ${u.steps.length}칸`, u.t, h, true);
  board.classList.add('focus', 'ofocus');
  OIDS.forEach(o => OBJ[o].dom.classList.toggle('on', objs.includes(o)));
  const used = new Set(u.steps.filter(s => !s.r).map(s => L2O(s.a) + '>' + L2O(s.b)));
  OE.forEach(e => { const on = used.has(e.a + '>' + e.b); e.dom.classList.toggle('on', on); e.lab.classList.toggle('on', on); });
  const have = objs.filter(o => OBJ[o] && OBJ[o].dom); if (have.length) fly(camFor(union(have.map(o => rectOf(OBJ[o]))), 50)); // 객체 지도에 없는 줄은 글로만 보인다
}

/* ───────── 객체 안 (엔진 1.7) — 객체를 누르면 글 → 안쪽 그림 → 표 셋(가진 것 · 하는 일 · 이어진 것) → 원본. 부품을 누르면 한 단계 더 ───────── */
// 켜지는 때: 객체 카드는 id가 있는 parts나 table이 있을 때, 데이터 카드는 어느 상자가 see로 가리킬 때. 없는 보드의 카드는 예전 칸 그대로다
const OREF = {}; E.forEach(x => { if (OBJ[x.see] || DMI[x.see]) (OREF[x.see] = OREF[x.see] || []).push(x.id); });
const inKids = x => arr(x && x.parts).filter(p => p && p.id);
const inHas = id => OBJ[id] ? !!(OBJ[id].table || inKids(OBJ[id]).length) : !!(DMI[id] && OREF[id]);
// 상자를 누르면 무엇을 보일까: 자기와 같은 id의 객체 → see가 가리키는 객체 · 데이터 → see가 가리키는 상자 → see가 가리키는 창
function viaOf(it) {
  if (OBJ[it.id]) return {id: it.id};
  let s = it.see;
  for (let i = 0; s && i < 4; i++) {
    if (OBJ[s] || DMI[s]) return {id: s};
    if (FR[s]) return {f: FR[s]};
    const b = byId[s]; if (!b || b === it) return null;
    if (repOf(b) && (OBJ[b.id] || OBJ[b.see] || DMI[b.see])) return {id: OBJ[b.id] ? b.id : b.see, r: b}; // 설명을 쓴 상자를 거쳐 객체 · 데이터에 닿았다
    if (repOf(b) || !b.see) return repOf(b) || autoHTML(b) ? {b} : null;
    s = b.see;
  }
  return null;
}
const inVia = it => { const v = viaOf(it); return v && v.id ? v : null; }; // 자기 설명(rep)이 있어도, 객체 · 데이터와 이어져 있으면 안쪽을 아래에 붙인다
const inOf = it => { const v = repOf(it) ? null : viaOf(it); return v && v.id || ''; };
const inNode = (id, path) => path.reduce((p, k) => inKids(p).find(x => x.id === k), OBJ[id]);
const inName = id => OBJ[id] ? ON[id] : DMI[id] ? DMI[id].n : byId[id] ? byId[id].n : id;
const inBtn = (ref, n) => `<button class="rlk" type="button" data-in="${esc(ref)}">${esc(n)}</button>`;
let inAt = null; // 지금 보는 곳 {id, path, from, more}
function inTable(name, std, heads, rows) { // 어느 줄에도 없는 칸은 세우지 않는다
  if (!rows.length) return '';
  const on = heads.map((_, i) => rows.some(r => r[i]));
  return `<div class="rptw"><table class="rpt grid k-in"><caption><b>${name}</b><span>${std}</span></caption>${on.filter(Boolean).length > 1 ? `<thead><tr>${heads.filter((_, i) => on[i]).map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead>` : ''}<tbody>` +
    rows.map(r => `<tr>${r.filter((_, i) => on[i]).map((c, i) => i ? `<td>${c || ''}</td>` : `<th scope="row">${c || ''}</th>`).join('')}</tr>`).join('') + '</tbody></table></div>';
}
const inHasRow = t => { const m = String(t).match(/^(.*?)(?: — |: )(.*)$/); return m ? [esc(m[1]), esc(m[2])] : [esc(t), '']; };
const inDoesRow = t => { const m = String(t).match(/^([^(]+)\((.*)\)(?::\s*(.*))?$/); if (m) return [esc(m[1].trim()), esc(m[2]), esc(m[3] || ''), '']; const [a, ...b] = String(t).split(' — '); return [esc(a), '', '', esc(b.join(' — '))]; };
function inLinks(id, path) { // [상대, 방향, 주고받는 것]
  const up = path.length ? inNode(id, path.slice(0, -1)) : OBJ[id], me = path[path.length - 1], ports = Object.fromEntries(arr(OBJ[id].ports).map(p => ['@' + p.id, p])), rows = [];
  const end = k => { const p = ports[k], q = inKids(up).find(x => x.id === k); return p ? (p.to && (OBJ[p.to] || DMI[p.to] || byId[p.to]) ? inBtn(p.to, inName(p.to)) : esc(p.n)) : q ? inBtn([id, ...path.slice(0, -1), k].join('/'), q.n) : esc(k); };
  arr(up.links).forEach(([a, b, t]) => {
    if (path.length) { if (a === me) rows.push([end(b), tr('준다'), t]); else if (b === me) rows.push([end(a), tr('받는다'), t]); }
    else { if (ports[a]) rows.push([end(a), tr('받는다'), t || ports[a].n]); if (ports[b]) rows.push([end(b), tr('준다'), t || ports[b].n]); }
  });
  const by = new Map(); rows.forEach(([w, d, t]) => { const k = w + d; if (!by.has(k)) by.set(k, [w, d, []]); if (t) by.get(k)[2].push(esc(t)); });
  return [...by.values()].map(([w, d, t]) => [w, d, [...new Set(t)].join(' · ')]);
}
// 설명(rep)을 쓴 상자: 누른 상자 → 같은 id의 상자 → 이것을 of로 적은 상자
const inRep = (id, from, r) => [from, r, byId[id], ...(OREF[id] || []).map(k => byId[k]).filter(x => repOf(x) && [].concat(repOf(x).of || []).includes(id))].find(x => x && repOf(x)) || null;
function srcBox(list, name) {
  const base = String(OM.repo || '').replace(/\/?$/, '/'), ok = /^https:\/\//.test(base);
  return `<section class="rps"><h3>${name || tr('원본')}</h3><blockquote>${list.map(([f, fn]) => `<footer><span>${f ? `<code>${esc(f)}</code>` : ''}${fn ? ` <code>${esc(fn)}</code>` : ''}</span>${ok && /^[\w.][\w./-]*$/.test(f) ? `<a class="rlk" href="${esc(base + f)}" target="_blank" rel="noopener" aria-label="${tr`${esc(f)} 원본 열기`}">${tr`원본 열기`}</a>` : ''}</footer>`).join('')}</blockquote></section>`;
}
function inSrc(id, path, name) {
  const n = inNode(id, path), list = path.length ? (n.file || n.fn ? [[n.file || '', n.fn || '']] : []) : arr(OBJ[id].files).map(f => [f, '']);
  return list.length ? srcBox(list, name) : '';
}
let dgAsk = !!DGM;
function inSvg(spec) {
  if (!window.ArchiDiagram || !ArchiDiagram.svg) { // 처음 그릴 때 한 번 불러온다. 없거나 못 그리면 표와 부품 목록이 그대로 있다
    if (DGM) askDia(); else if (!dgAsk && DSRC) { dgAsk = true; const t = document.createElement('script'); t.src = DSRC; t.onload = inDraw; document.head.append(t); }
    return '';
  }
  try { const v = ArchiDiagram.svg(spec, {board: B, lang: LANG}), h = typeof v === 'string' ? v : v && v.outerHTML || ''; return h.includes('data-n=') ? h : ''; } catch (e) { return ''; } // 아직 못 그리는 종류면 마디 없는 안내 그림이 온다 — 쓰지 않는다
}
function inFig(id, path) { // 안쪽 구조 — 그림이 없으면 부품 목록
  const kids = inKids(inNode(id, path)); if (!kids.length) return '';
  const ref = [id, ...path].join('/');
  return `<figure class="inf" data-fig="composite" data-of="${esc(ref)}"><ol class="inl">${kids.map(p => `<li><button type="button" data-in="${esc(ref + '/' + p.id)}"><b>${esc(p.n)}</b><span>${esc(p.d || '')}</span></button></li>`).join('')}</ol><figcaption>${tr`안에 든 부품 ${kids.length}개 · 누르면 그 안으로 들어간다`}</figcaption></figure>`;
}
function inDraw() { // 그릴 수 있으면 목록 자리를 그림으로 바꾼다. 그리개가 늦게 와도 여기로 온다
  $('#pB').querySelectorAll('[data-fig]:not([data-done])').forEach(g => {
    if (g.dataset.fig === 'context' && $('#pB').querySelector('[data-fig="composite"], .rp .pthumb')) return g.remove();   // 다른 그림이 이미 있는 칸에는 넣지 않는다
    const v = inSvg({type: g.dataset.fig, of: g.dataset.of}); if (!v || (g.dataset.fig === 'context' && v.split('data-n=').length < 3)) return;   // 이어진 상자가 하나도 없으면 그리지 않는다
    g.dataset.done = '1'; g.hidden = false;
    g.innerHTML = `<div class="dg">${v}</div><figcaption>${g.dataset.fig === 'composite' ? tr('안쪽 구조(복합 구조 다이어그램) · 부품을 누르면 그 안으로 들어간다') : tr('이어진 것: 왼쪽에서 들어오고 오른쪽으로 나간다 · 누르면 그 상자로 간다')}</figcaption>`;
  });
  inWire($('#pB'));
}
function inWire(root) { // 그림 속 이름(data-n)을 누를 수 있게 — 보드에 같은 것이 있을 때만
  root.querySelectorAll('.dg svg [data-n]:not(.gin)').forEach(g => {
    const fig = g.closest('[data-fig]'), k = g.dataset.n, ref = fig ? fig.dataset.of : '', [id, ...path] = ref.split('/');
    let to = '', go = null;
    if (fig && fig.dataset.fig === 'composite') { const port = arr(OBJ[id].ports).find(p => p.id === k.replace(/^@/, '')); to = inKids(inNode(id, path)).some(p => p.id === k) ? ref + '/' + k : port && port.to || ''; }
    if (!to && k !== id && (OBJ[k] || DMI[k] || byId[k])) to = k;
    if (!to) return;
    if (fig && fig.dataset.fig === 'context' && byId[k]) go = () => select(k, true);
    const n = to.includes('/') ? inNode(to.split('/')[0], to.split('/').slice(1)).n : byId[k] && go ? byId[k].n : inName(to);
    g.classList.add('gin'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', tr`${n} 안으로 들어가기`);
    if (!g.closest('button')) g.setAttribute('tabindex', '0');
    const run = ev => { ev.preventDefault(); ev.stopPropagation(); lb.hidden = true; (go || (() => goIn(to)))(); };
    g.addEventListener('click', run); g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') run(ev); });
  });
}
/* 설명(rep)이 없는 상자 — 글과, 그 상자에서 저절로 나오는 그림 · 표 */
function autoLinks(it) { // [상대, 방향, 뜻]
  const rows = R.flatMap(([a, b, t]) => a === it.id && byId[b] && b !== it.vin ? [[tgo(b), tr('나간다 →'), RELS[t] ? RELS[t][0] : '']] : b === it.id && byId[a] && a !== it.vin ? [[tgo(a), tr('→ 들어온다'), RELS[t] ? RELS[t][0] : '']] : []);
  if (it.vin && byId[it.vin]) rows.push([tgo(it.vin), tr('들어 있는 곳'), '']);
  return rows.concat(arr(it.kids).filter(k => byId[k]).map(k => [tgo(k), tr('안에 든 것'), '']));
}
function autoSeq(it) { // 순서도에 나오는 일: 그 칸이 밝은 순서 표
  const u = UC.find(x => involve(x, it.id).first >= 0) || UC.find(x => arr(x.rel).includes(it.id)); if (!u) return '';
  let h = repTable(it, {of: [u.id], table: 'seq', std: tr`「${u.t.replace(/^\d+\.\s*/, '')}」의 차례. 밝은 줄이 이 상자가 나오는 칸이다`}), far = false;
  const k = involve(u, it.id).keys;
  u.steps.forEach((x, i) => { if (k.has(x.a) || k.has(x.b)) { if (i >= RFOLD) far = true; h = h.replace(`<tr data-s="${esc(u.id)}:${i}">`, m => m.replace('<tr', '<tr class="cur"')); } });
  return far ? h.replace('id="rptMore" hidden', 'id="rptMore"').replace(/aria-expanded="false"([^>]*)>[^<]*</, 'aria-expanded="true"$1>' + tr('접기') + '<') : h;
}
function autoHTML(it, via, from) { // 이어진 것도 표도 없으면 '' — 예전 칸 그대로
  const links = autoLinks(it), rows = inTable(tr('이어진 것'), tr('선으로 이어진 상자와 그 뜻'), [tr('상대'), tr('방향'), tr('뜻')], links);
  const t = it.t === 'requirement' ? repTable(it, {table: 'req'}) : ['bactor', 'brole', 'stakeholder'].includes(it.t) && links.length ? repTable(it, {table: 'actor'}) : '';
  const tb = t || autoSeq(it) || rows; if (!tb) return '';
  const ps = [from && from.d !== it.d && from.d, it.d, via && via.f && via.f.desc, it.t === 'wp' && [it.when && tr`언제 ${it.when}`, it.who && tr`누가 ${it.who}`].filter(Boolean).join(' · ')].filter(Boolean);
  return '<div class="rp">' + (it.ch ? `<p class="chgn"><b class="chip chg">${tr`바뀜`}</b> ${esc(it.ch)}</p>` : '') + ps.map(p => `<p class="rpp">${esc(p)}</p>`).join('') +
    (via && via.f ? `<div><button class="btn" type="button" data-fr="${esc(via.f.id)}">${tr`${esc(via.f.title)} 창 열기`}</button></div>` : '') +
    (links.length ? `<figure class="inf" data-fig="context" data-of="${esc(it.id)}" hidden></figure>` : '') + tb +
    (it.c && !(HASV && AUDM === 'view') ? srcBox([[it.c, '']]) : '') + '</div>';
}
function openIn(id, path, o) {
  o = o || {}; path = path.slice(0, 2);
  while (path.length && !inNode(id, path)) path.pop();
  const ob = OBJ[id], d = DMI[id], it = byId[id] || {id, t: ob ? 'acomp' : 'dobject'}, kept = panel.contains(document.activeElement), refs = (OREF[id] || []).filter(x => ['bactor', 'brole', 'stakeholder'].includes(byId[x].t));
  const ri = path.length ? null : inRep(id, o.from, o.r), rr = ri && repOf(ri); // 설명을 쓴 쪽이 먼저, 객체에만 있는 안쪽은 그 아래
  const crc = rr && ob && !rr.table && !['bactor', 'brole', 'stakeholder', 'requirement'].includes(ri.t) && ![].concat(rr.of || []).some(x => UCI[x] || DMI[x]); // 저절로 고르는 CRC 표는 아래 표 셋과 겹친다
  let h = (rr ? repHTML(ri, crc ? {...rr, table: 'more'} : rr, o.from && o.from !== ri ? o.from : null) : '') + '<div class="rp">' + (rr && ob && !ob.table ? `<h3 class="inh">${tr`안쪽 · ${esc(inName(id))}`}</h3>` : ''), n = ob ? inNode(id, path) : d;
  const fd = o.from && o.from.id !== id ? o.from.d : '';
  const ps = path.length ? [n.d] : ob ? [fd || ob.one, ob.what || (fd && ob.one)] : [fd, d.one];
  if (!rr) h += ps.filter(Boolean).map(p => `<p class="rpp">${esc(p)}</p>`).join('');
  if (d && !ob) h += rr && [].concat(rr.of || []).includes(id) ? '' : repTable(it, {of: [id], table: 'data'});
  else {
    h += inFig(id, path);
    if (!path.length && ob.table === 'actor') h += rr && ['bactor', 'brole', 'stakeholder'].includes(ri.t) ? '' : repTable({...it, sub: ob.one}, {of: [id, ...refs], table: 'actor'});
    else h += inTable(tr('가진 것'), tr('속성 — 안에 들고 있는 값'), [tr('이름'), tr('무엇')], arr(path.length ? n.has : ob.holds).map(inHasRow)) +
      inTable(tr('하는 일'), tr('오퍼레이션 — 부르면 해 주는 일'), [tr('하는 일'), tr('받는 것'), tr('주는 것'), tr('설명')], arr(path.length ? n.does : ob.api).map(inDoesRow)) +
      inTable(tr('이어진 것'), tr('누구와 무엇을 주고받나'), [tr('상대'), tr('방향'), tr('주고받는 것')], inLinks(id, path));
    h += inSrc(id, path, rr && rr.src ? tr('코드 위치') : '');
  }
  h += '</div>'; h = h.replace('<div class="rp"></div>', '');
  const fold1 = (t, s, body) => body ? `<details class="fold rpm"><summary>${t} <small>${s}</small></summary><div>${body}</div></details>` : '';
  if (!path.length) {
    if (ob) h += fold1(tr('더 알아보기'), tr('왜 따로 있나 · 안에서 도는 순서 · 실패할 때 · 나오는 순서도'), objBody(id, true) + (FO ? `<div><button class="go" type="button" data-obj="${esc(id)}">${tr`객체 지도에서 보기`}<small>${esc(ob.pk ? ob.pk.n : '')}</small></button></div>` : ''));
    if (o.more) h += ob ? fold1(tr('이 상자가 이어진 곳'), tr('다시 볼 곳 비추기 · 들어 있는 창 · 연결'), o.more) : fold1(tr('더 알아보기'), tr('한도 · 사라지는 때 · 바꿀 때'), o.more);
  }
  const nm0 = inName(id), from = o.from && o.from.n !== nm0 ? ob ? tr`객체 · ${nm0}` : tr`데이터 · ${nm0}` : ob ? tr`객체 · ${(ob.pk ? ob.pk.n : OST[id])}` : tr`데이터 · ${(DSI[d.st] ? DSI[d.st].n : '')}`; // 다른 이름의 상자에서 왔으면 제목은 그 상자, 작은 글은 가리키는 것
  openPanel(rr && rr.k && !path.length ? rr.k + (o.from && o.from.n !== nm0 && !rr.k.includes(nm0) ? ` · ${nm0}` : '') : from, path.length ? n.n : o.from ? o.from.n : nm0, h, 'rep');
  inAt = {id, path, from: o.from, more: o.more, r: o.r};
  if (path.length) $('#pK').innerHTML = `<nav class="crumb" aria-label="${tr`지금 들어온 길`}">` + [id, ...path].map((x, i, a) => { const nm = i ? inNode(id, path.slice(0, i)).n : ON[id]; return i < a.length - 1 ? inBtn(a.slice(0, i + 1).join('/'), nm) : `<span aria-current="location">${esc(nm)}</span>`; }).join(' › ') + '</nav>';
  $('#pK').querySelectorAll('[data-in]').forEach(b => b.addEventListener('click', () => goIn(b.dataset.in)));
  inDraw();
  if (kept) { const b = $('#pK').querySelector('button:last-of-type') || $('#pX'); b.focus({preventScroll: true}); } // 자판으로 들어왔으면 길의 앞 이름에 초점을 둔다
}
function goIn(ref) { // 'ac_engine' · 'ac_engine/place'
  const [id, ...path] = ref.split('/');
  if (inAt && inAt.id === id) return openIn(id, path, inAt);
  if (path.length) return openIn(id, path);
  if (!inHas(id)) { if (OBJ[id]) openObj(id); else if (DMI[id]) openData(id); else if (byId[id]) select(id, true); return; }
  const f = inAt && inAt.from && inAt.from.f, same = f && E.find(x => x.f === f && inOf(x) === id); // 같은 창에 그 객체의 상자가 있으면 보드에서도 그리로 옮긴다
  if (same && (!seqSee || seqSee.has(same.id))) return select(same.id, true); // 발표 차례에서 아직 안 나온 상자는 켜지 않는다
  if (inAt && !inAt.from && board.classList.contains('ofocus') && OBJ[id] && OBJ[id].dom) return openObj(id);
  openIn(id, []);
}
function inUp() { // Esc: 한 단계 나온다. 나올 곳이 없으면 false
  if (panel.hidden || !inAt || !inAt.path.length) return false;
  openIn(inAt.id, inAt.path.slice(0, -1), inAt); return true;
}

/* ───────── 유저 스토리 — 유즈케이스를 이야기로 따라간다 ───────── */
// usecase.story = {who, goal, why, want, summary, scenes: [{steps: [칸 번호], title, sees, basis}], branches: [{at, when, then, end}]} — 모두 선택.
// 없으면 칸 하나가 장면 하나가 된다(제목 = 하는 일, 안에서 = 줄 이름 · 코드).
let ust = null; // {u, i}: 열려 있는 이야기와 장면(-1 = 처음, 장면 수 = 끝)
function storyOf(u) {
  if (u._st) return u._st;
  const s = u.story || {}, one = v => v === undefined ? [] : [].concat(v);
  let scenes = arr(s.scenes).map(x => Object.assign({title: '', sees: ''}, x, {steps: one(x.steps).filter(i => u.steps[i]), basis: one(x.basis)})).filter(x => x.steps.length);
  if (!scenes.length) scenes = u.steps.map((st, i) => ({steps: [i], title: st.t, sees: '', basis: []}));
  scenes.forEach(sc => { if (!sc.title) sc.title = sc.steps.map(i => u.steps[i].t).join(' · '); });
  return (u._st = {who: s.who ? byId[s.who] : null, goal: s.goal ? byId[s.goal] : null, why: s.why || '', want: s.want || '', summary: s.summary || '',
    branches: arr(s.branches).map(b => Object.assign({at: 0, when: '', then: '', end: ''}, b)), scenes});
}
const laneN = k => LN[k] ? LN[k][0] : k;
function sceneChain(u, sc) {
  const names = [];
  sc.steps.forEach(i => { const x = u.steps[i]; [x.a, x.b].forEach(k => { const n = laneN(k); if (names[names.length - 1] !== n) names.push(n); }); });
  return names.length === 1 ? tr`${names[0]} 안에서` : names.join(' → ');
}
function endStory() {
  if (!ust) return;
  const u = ust.u; ust = null;
  u.dom.classList.remove('play', 'stepping');
  u.arrows.forEach(p => { p.classList.remove('cur', 'past'); p.setAttribute('marker-end', `url(#m-${p.dataset.m})`); });
  u.labels.forEach(l => l.classList.remove('cur', 'past'));
  u.heads.forEach(x => x.classList.remove('cur'));
}
// 순서도에 지금 칸(cs)은 굵게, 그 앞은 실선, 뒤는 흐리게
function ustHL(u, cs, past, focus) {
  u.dom.classList.add('play', 'stepping');
  u.arrows.forEach((p, i) => { const c = cs.includes(i); p.classList.toggle('cur', c); p.classList.toggle('past', i < past && !c); p.setAttribute('marker-end', `url(#m-${p.dataset.m}${c ? '-h' : ''})`); });
  u.labels.forEach((l, i) => { const c = cs.includes(i); l.classList.toggle('cur', c); l.classList.toggle('past', i < past && !c); });
  const lanes = new Set(cs.flatMap(i => [u.steps[i].a, u.steps[i].b]));
  u.heads.forEach((hd, k) => hd.classList.toggle('cur', lanes.has(u.lanes[k])));
  if (focus) focusOn(new Set([...lanes].filter(k => LN[k]).map(k => LN[k][1])), new Set(), false);
}
const ustBtn = (id, i, t, cls) => `<button class="${cls || 'btn'}" type="button" data-ustory="${esc(id)}:${i}">${t}</button>`;
// 패널 안 사진: 비율이 정해진 작은 칸 하나. 늦게 떠도 칸이 안 움직이고, 누르면 큰 그림 창(lightbox)으로 연다
const thumb = (key, cap, dia, hl) => key || (DGM && DGM[dia]) ? `<button class="pthumb" type="button" data-img="${esc(key || '')}"${dia ? ` data-big="${esc(dia)}"` : ''}${dia && hlOf(hl).length ? ` data-hl="${esc(hlOf(hl).join(','))}"` : ''} data-cap="${esc(cap || '')}" aria-label="${tr`${esc(cap || tr('사진'))} 크게 보기`}">${picTag(dia, key, cap, hl)}</button>` : '';
let lbWait = null; // 그리개를 받는 동안 크게 연 그림 — 오면 그 자리에 그린다
function openImg(src, cap, dia, hl) { const v = diaSvg(dia, true, inPres(), hl); lbWait = !v && DGM && DGM[dia] && !window.ArchiDiagram ? [src, cap, dia, hl] : null; // 발표 중: 화면 가득 눕힌 그림 · 평소: 세운 그림
  $('#lbDia').innerHTML = v; $('#lbDia').hidden = !v; $('#lbImg').hidden = !!v || !src; { const p = lb.querySelector('.lostp'); if (p) { p.remove(); $('#lbImg').classList.remove('lost'); } } if (!v && src) $('#lbImg').src = urlOf(src); $('#lbImg').alt = cap || ''; $('#lbCap').textContent = tr`${cap || ''} · 누르면 닫힌다`; lb.hidden = false; }
const ustBlock = (h, body) => `<div class="ustb"><h3>${h}</h3>${body}</div>`;
function openUStory(id, i) {
  stopTour(); clearFocus();
  if (HASV && AUDM !== 'build') setMode('build', true); // 순서도는 만드는 사람 쪽에 있다
  const u = UCI[id], s = storyOf(u), n = s.scenes.length, x = UCX[id] || {};
  i = i === undefined ? -1 : Math.max(-1, Math.min(n, i));
  ust = {u, i};
  const objs = [...new Set(u.lanes.map(L2O))], first = Math.min(...u.steps.map((_, k) => k));
  const goObj = u.prop ? '' : `<button class="btn" type="button" data-objuc="${esc(id)}:${first}">${tr`객체 지도에서 보기`}</button>`;
  const tools = `<div class="row"><button class="btn" type="button" data-uc="${esc(id)}" data-k="0">${tr`순서도만 보기`}</button>${goObj}</div>`;
  let kicker, title, h = '', cam, camPad = 30;
  if (i < 0) {
    kicker = tr`유저 스토리 · ${n}장면`; title = u.t;
    if (u.d) h += `<p class="lead">${esc(u.d)}</p>`;
    const who = s.who, goal = s.goal, want = s.want || (goal ? goal.n + (goal.d ? ' · ' + goal.d : '') : ''), why = s.why || (who ? who.d : '');
    if (who) h += `<div class="ust-who"><span class="ust-av">${esc(who.n.slice(0, 1))}</span><div><b>${esc(who.n)}</b><small>${esc(TYPES[who.t] ? TYPES[who.t][0] : '')}</small></div></div>`;
    if (who || want || why) h += `<div class="ust-tri">${who ? `<div><small>${tr`누가`}</small><span>${esc(who.n)}</span></div>` : ''}${want ? `<div><small>${tr`무엇을`}</small><span><b>${esc(want)}</b></span></div>` : ''}${why ? `<div><small>${tr`왜`}</small><span>${esc(why)}</span></div>` : ''}</div>`;
    h += `<div><h3>${tr`장면 · ${n}`}</h3><ol class="ustr">${s.scenes.map((sc, k) => `<li><button type="button" data-ustory="${esc(id)}:${k}"><em>${k + 1}</em><span>${esc(sc.title)}</span></button></li>`).join('')}</ol></div>`;
    h += `<div class="row">${ustBtn(id, 0, tr('▶ 이야기로 따라가기'), 'btn pri')}</div>` + tools;
    if (x.when || x.end || x.fail) h += `<div class="ucx">${x.when ? `<div><h3>${tr`언제 시작하나`}</h3><p>${esc(x.when)}</p></div>` : ''}${x.end ? `<div><h3>${tr`끝나면 남는 것`}</h3><p>${esc(x.end)}</p></div>` : ''}${x.fail ? `<div><h3>${tr`안 될 때`}</h3><p>${esc(x.fail)}</p></div>` : ''}</div>`;
    ustHL(u, [], 0, false); u.dom.classList.remove('play', 'stepping');
    cam = {x: u.x - 20, y: u.y - 20, w: u.w + 40, h: Math.min(u.h + 40, 720)};
  } else if (i < n) {
    const sc = s.scenes[i], lo = Math.min(...sc.steps), lanes = [...new Set(sc.steps.flatMap(k => [u.steps[k].a, u.steps[k].b]))];
    kicker = tr`장면 ${i + 1} / ${n} · ${sceneChain(u, sc)}`; title = sc.title;
    if (sc.sees) h += ustBlock(tr('사용자가 보는 것'), thumb(sc.img, sc.title) + `<p>${esc(sc.sees)}</p>` + (sc.basis.length ? `<ul class="dot ustbs">${sc.basis.map(liT).join('')}</ul>` : ''));
    h += ustBlock(tr('안에서 일어나는 일'), `<ul class="ustin">${sc.steps.map(k => { const st = u.steps[k]; return `<li><span class="verb">${esc(st.a === st.b ? tr`${laneN(st.a)} 안에서` : laneN(st.a) + ' → ' + laneN(st.b))}${st.r ? tr(' (답)') : ''}</span>${st.alt ? `<span class="alt">${esc(st.alt)}</span>` : ''}${esc(st.t)}${st.c ? ` <code>${esc(st.c)}</code>` : ''}</li>`; }).join('')}</ul>` +
      `<div class="ustch">${[...new Set(lanes.map(L2O))].map(o => OBJ[o] ? `<button class="go" type="button" data-obj="${esc(o)}">${esc(ON[o])}</button>` : `<span class="dob p">${esc(inName(o))}</span>`).join('')}</div>`);
    const br = s.branches.filter(b => b.at === i);
    if (br.length) h += ustBlock(tr('이 장면에서 안 되면'), `<ul class="ustbr">${br.map(b => `<li><b>${esc(b.when)}</b>${b.then ? ` → ${esc(b.then)}` : ''}${b.end ? ` <span class="note">${esc(b.end)}</span>` : ''}</li>`).join('')}</ul>`);
    h += `<div class="ustp" aria-hidden="true">${s.scenes.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
    h += `<div class="row">${ustBtn(id, i - 1, i ? tr('← 이전') : tr('← 처음'))}${ustBtn(id, i + 1, i < n - 1 ? `${tr`다음 · ${esc(s.scenes[i + 1].title)}`} →` : tr('끝 →'), 'btn pri')}</div>`;
    if (i < n - 1) h += `<div class="row">${ustBtn(id, n, tr('끝까지 건너뛰기 →'))}</div>`;
    h += `<details class="fold"><summary>${tr`장면 목록 · ${n}`}</summary><ol class="ustl">${s.scenes.map((c, k) => `<li class="${k < i ? 'done' : k === i ? 'cur' : ''}"><button type="button" data-ustory="${esc(id)}:${k}"><em>${k < i ? '✓' : k + 1}</em><span>${esc(c.title)}</span></button></li>`).join('')}</ol></details>`;
    h += tools;
    ustHL(u, sc.steps, lo, true);
    const y = u.y + SQ.head + SQ.lane + lo * SQ.row;
    cam = {x: u.x - 20, y: Math.max(u.y - 20, y - 230), w: u.w + 40, h: 470}; camPad = 18;
  } else {
    kicker = tr`장면 ${n} / ${n} · 끝`; title = tr('이야기가 끝났다');
    if (s.summary) h += `<p class="lead">${esc(s.summary)}</p>`;
    if (x.end) h += ustBlock(tr('끝나면 남는 것'), `<p>${esc(x.end)}</p>`);
    if (x.fail) h += ustBlock(tr('안 될 때'), `<p>${esc(x.fail)}</p>`);
    if (s.branches.length) h += ustBlock(tr('갈래'), `<ul class="ustbr">${s.branches.map(b => `<li><span class="verb">${tr`${b.at + 1}번 장면`}</span><b>${esc(b.when)}</b>${b.then ? ` → ${esc(b.then)}` : ''}${b.end ? ` <span class="note">${esc(b.end)}</span>` : ''}</li>`).join('')}</ul>`);
    const dms = DM.filter(d => ['w', 'r', 'v'].some(k => arr(d[k]).some(([o]) => o && objs.includes(o))));
    h += ustBlock(tr('이 이야기가 닿은 곳'), `<div class="ustch">${objs.map(o => OBJ[o] ? `<button class="go" type="button" data-obj="${esc(o)}">${esc(ON[o])}</button>` : `<span class="dob p">${esc(inName(o))}</span>`).join('')}</div>` +
      (dms.length ? `<h3>${tr`쓰고 읽은 데이터`}</h3><div class="ustch">${dms.map(d => `<button class="go" type="button" data-dm="${esc(d.id)}">${esc(d.n)}<small>${esc(DSI[d.st] ? DSI[d.st].n : '')}</small></button>`).join('')}</div>` : ''));
    const nx = UC[UC.indexOf(u) + 1];
    h += `<div class="ustp" aria-hidden="true">${s.scenes.map(() => '<i class="done"></i>').join('')}</div>`;
    h += `<div class="row">${ustBtn(id, -1, tr('처음부터 다시'))}${ustBtn(id, n - 1, tr('← 이전'))}</div>` + tools;
    if (nx) h += `<div class="row">${ustBtn(nx.id, -1, `${tr`다음 이야기 · ${esc(nx.s)}`} →`, 'btn pri')}</div>`;
    ustHL(u, [], u.steps.length + 1, false);
    cam = {x: u.x - 20, y: u.y - 20, w: u.w + 40, h: Math.min(u.h + 40, 720)};
  }
  openPanel(kicker, title, h, true);
  fly(camFor(cam, camPad)); // 패널을 연 뒤에 재야 패널 폭만큼 비켜서 보인다
}

/* ───────── 데이터 지도 ───────── */
const dRect = x => ({x: x.x, y: x.y, w: x.w2, h: x.h2});
function dmRows(list) {
  return `<ul class="dot">${list.map(([o, how]) => `<li>${objChip(o)}${how ? ` <span class="eln">${esc(how)}</span>` : ''}</li>`).join('')}</ul>`;
}
function openData(id) {
  stopTour(); clearFocus();
  const x = DMI[id], s = DSI[x.st];
  board.classList.add('focus'); x.dom.classList.add('on');
  let h = `<div class="tags"><span class="verb">${esc(s.n)}</span><span class="verb">${esc(s.life)}</span></div>`;
  h += `<p class="lead">${esc(x.one)}</p><p><code>${esc(x.k)}</code></p>`;
  h += `<div><h3>${tr`모양 · 무엇이 들어 있나`}</h3><ul class="dot">${x.shape.map(liT).join('')}</ul></div>`;
  h += `<div><h3>${tr`쓰는 곳`} →</h3>${dmRows(x.w)}</div>`;
  if (x.v) h += `<div><h3>${tr`거쳐 가는 곳`}</h3>${dmRows(x.v)}</div>`;
  h += `<div><h3>← ${tr`읽는 곳`}</h3>${dmRows(x.r)}</div>`;
  h += `<div class="row"><button class="btn pri" type="button" data-dmobj="${id}">${tr`객체 지도에서 쓰는 곳 · 읽는 곳 보기`}</button></div>`;
  if (x.lim !== '—') h += `<div><h3>${tr`한도`}</h3><p>${esc(x.lim)}</p></div>`;
  h += `<div><h3>${tr`언제 사라지나`}</h3><p>${esc(x.life)}</p></div>`;
  if (x.never !== '—') h += `<div><h3>${tr`남기지 않는 것`}</h3><ul class="dot warn"><li>${esc(x.never)}</li></ul></div>`;
  if (x.change !== '—') h += `<div><h3>${tr`바꿀 때 같이 고칠 것`}</h3><p>${esc(x.change)}</p></div>`;
  if (x.tests.length) h += `<div><h3>${tr`지켜보는 시험`}</h3><ul class="files">${x.tests.map(t => `<li><code>${esc(t)}</code></li>`).join('')}</ul></div>`;
  const same = s.ids.filter(k => k !== id);
  if (same.length) h += `<div><h3>${tr`같은 곳의 다른 데이터`}</h3><ul>${same.map(k => `<li><button class="go" type="button" data-dm="${k}">${esc(DMI[k].n)}</button></li>`).join('')}</ul></div>`;
  h += insSec(INS.filter(i => i.refs.has(id)));
  if (inHas(id)) openIn(id, [], {more: h}); else openPanel(tr`데이터 · ${s.n}`, x.n, h, true);
  fly(camFor(dRect(x), 120));
}
function showDataObjs(id) {
  const x = DMI[id], ws = new Set(x.w.map(([o]) => o).filter(Boolean)), rs = new Set(x.r.map(([o]) => o).filter(Boolean)), vs = (x.v || []).map(([o]) => o);
  clearFocus();
  board.classList.add('focus', 'ofocus');
  x.dom.classList.add('on');
  const all = new Set([...ws, ...rs, ...vs].filter(o => OBJ[o]));
  all.forEach(o => { OBJ[o].dom.classList.add('on'); if (ws.has(o) && !rs.has(o)) OBJ[o].dom.classList.add('from'); else if (rs.has(o) && !ws.has(o)) OBJ[o].dom.classList.add('to'); else OBJ[o].dom.classList.add('sel'); });
  if (all.size) fly(camFor(union([...all].map(o => rectOf(OBJ[o]))), 80));
}
function openFlow(i) {
  stopTour(); clearFocus();
  const s = DFLOW[i];
  board.classList.add('focus'); s.dom.classList.add('on');
  s.dm.forEach(k => DMI[k].dom.classList.add('on'));
  let h = `<p class="lead">${esc(s.t)}</p><p>${esc(s.d)}</p>`;
  h += `<div><h3>${tr`이 칸의 부품`}</h3><ul><li>${objChip(s.o)}</li></ul></div>`;
  h += `<div><h3>${tr`이 칸이 쓰고 읽는 데이터`}</h3><ul>${s.dm.map(k => `<li><button class="go" type="button" data-dm="${k}">${esc(DMI[k].n)}<small>${esc(DSI[DMI[k].st].n)}</small></button></li>`).join('')}</ul></div>`;
  h += `<div class="row">${i ? `<button class="btn" type="button" data-dflow="${i - 1}">← ${i}. ${esc(DFLOW[i - 1].t)}</button>` : ''}${i < DFLOW.length - 1 ? `<button class="btn pri" type="button" data-dflow="${i + 1}">${i + 2}. ${esc(DFLOW[i + 1].t)} →</button>` : ''}</div>`;
  openPanel(tr`한 줄 흐름 · ${i + 1} / ${DFLOW.length}`, s.t, h);
  fly(camFor(union([s, ...s.dm.map(k => dRect(DMI[k]))]), 80));
}
function openDataMap() {
  stopTour(); clearFocus();
  const f = FD;
  f.dom.classList.add('on');
  let h = `<p>${esc(f.desc)}</p><p class="why"><b>${tr`이 자리인 까닭`}</b> ${esc(f.why)}</p>`;
  h += `<div><h3>${tr`한 줄 흐름`}</h3><ol>${DFLOW.map((s, i) => `<li><button class="go" type="button" data-dflow="${i}">${esc(s.t)}<small>${esc(ON[s.o])}</small></button></li>`).join('')}</ol></div>`;
  DS.forEach(s => {
    h += `<div><h3>${esc(s.n)} · ${s.ids.length}</h3><p class="note">${esc(s.life)}</p><ul>${s.ids.map(k => `<li><button class="go" type="button" data-dm="${k}">${esc(DMI[k].n)}<small>${esc(DMI[k].k)}</small></button></li>`).join('')}</ul></div>`;
  });
  openPanel(f.kicker, f.title, h, true);
  flyOpen(f, 24);
}
/* ───────── 판단 · 차트 — 사람이나 AI가 코드를 보고 매긴 값을 그린다 (insights) ───────── */
const insSec = list => list.length ? `<div><h3>${tr`판단 · 차트 ${list.length}`}</h3><ul>${list.map(x => `<li><button class="go wide" type="button" data-ins="${esc(x.id)}">${esc(x.t)}<small>${INSIGHTS[x.type]}</small></button></li>`).join('')}</ul></div>` : '';
function insHeat(x, bare) {
  const sc = Object.assign({min: 1, max: 3, high: 'bad', labels: []}, x.scale), span = (sc.max - sc.min) || 1;
  const bad = v => { const t = clamp((v - sc.min) / span, 0, 1); return sc.high === 'good' ? 1 - t : t; };
  const note = {}; arr(x.notes).forEach(([r, c, t]) => { note[r + '\u0000' + c] = t; });
  const vals = arr(x.values);
  const ends = sc.labels.length === 2 && span > 1, cnt = sc.high === 'count';   // 이름표가 둘이면 양 끝에만. count(센 값)는 좋고 나쁨이 아니라 많고 적음이라 붉게 칠하지 않는다
  let h = `<div><div class="insw"><table class="hm${cnt ? ' hmc' : ''}"><thead><tr><th></th>${arr(x.cols).map(c => `<th scope="col">${esc(insName(c))}</th>`).join('')}</tr></thead><tbody>`;
  arr(x.rows).forEach((r, i) => {
    h += `<tr><th scope="row">${insBtn(r)}</th>` + arr(x.cols).map((c, j) => {
      const v = (vals[i] || [])[j];
      if (v === null || v === undefined || !Number.isFinite(+v)) return '<td class="na">—</td>';
      const lb = (ends ? (+v === sc.min ? sc.labels[0] : +v === sc.max ? sc.labels[1] : '') : sc.labels[Math.round(v - sc.min)]) || '', nt = note[r + '\u0000' + c];
      return `<td style="--t:${(bad(+v) * 100).toFixed(0)}%" title="${esc([insName(r), insName(c), v + (lb ? ' ' + lb : ''), nt].filter(Boolean).join(' · '))}"><b>${esc(v)}</b>${lb ? `<small>${esc(lb)}</small>` : ''}</td>`;
    }).join('') + '</tr>';
  });
  h += '</tbody></table></div></div>'; // 바깥 div: 그리드 칸이 표 높이만큼 잡히게(안쪽만 두면 칸이 눌려 표가 잘린다)
  if (!bare && arr(x.notes).length) h += `<div><h3>${tr`칸마다 붙은 근거`}</h3>${fold(x.notes.map(([r, c, t]) => `<li><b>${esc(insName(r))} · ${esc(insName(c))}</b> ${esc(t)}</li>`), 3, 'dot')}</div>`;
  return h;
}
function insBar(x) {
  const items = arr(x.items).map(([k, v]) => [k, +v || 0]), mx = +x.max || Math.max(1, ...items.map(i => i[1])), u = esc(x.unit || '');
  return `<div class="insbar">${items.map(([k, v]) => `<div class="ib"><span class="il">${ST[k] ? `<b class="chip ${k}">${ST[k]}</b>` : insBtn(k)}</span><span class="it"><i class="${ST[k] ? k : ''}" style="width:${clamp(v / mx * 100, 0, 100).toFixed(1)}%"></i></span><b class="iv">${v}${u}</b></div>`).join('')}</div>`;
}
function insSankey(x) {
  const links = arr(x.links).map(([a, b, v]) => [String(a), String(b), +v]).filter(l => l[2] > 0 && l[0] !== l[1]);
  const names = []; links.forEach(([a, b]) => [a, b].forEach(k => { if (!names.includes(k)) names.push(k); }));
  if (!names.length) return `<p class="note">${tr`그릴 흐름이 없다.`}</p>`;
  const u = x.unit || '', lay = Object.fromEntries(names.map(k => [k, 0]));
  for (let n = 0; n < names.length; n++) { // 줄 나누기: 보내는 쪽보다 한 칸 오른쪽에. 돌고 도는 길이 있어도 멈춘다
    let moved = false;
    links.forEach(([a, b]) => { if (lay[b] < lay[a] + 1 && lay[a] + 1 < names.length) { lay[b] = lay[a] + 1; moved = true; } });
    if (!moved) break;
  }
  const C = Math.max(...Object.values(lay)) + 1, cols = Array.from({length: C}, (_, c) => names.filter(k => lay[k] === c));
  const tot = Object.fromEntries(names.map(k => [k, {i: 0, o: 0}]));
  links.forEach(([a, b, v]) => { tot[a].o += v; tot[b].i += v; });
  const val = k => Math.max(tot[k].i, tot[k].o);
  const W = 560, NW = 12, LM = 120, RM = 120, GAP = 14, VH = Math.max(220, Math.max(...cols.map(c => c.length)) * 54);
  const kk = .6 * Math.min(...cols.map(c => (VH - (c.length - 1) * GAP) / c.reduce((s, k) => s + val(k), 0)));
  const hs = c => c.reduce((s, k) => s + Math.max(3, val(k) * kk), 0) + (c.length - 1) * GAP, top = Math.max(...cols.map(hs));
  const nd = {};
  cols.forEach((c, ci) => { let y = 8 + (top - hs(c)) / 2; c.forEach(k => { const h = Math.max(3, val(k) * kk); nd[k] = {x: LM + ci * (W - LM - RM - NW) / Math.max(1, C - 1), y, h}; y += h + GAP; }); });
  const L = links.map(([a, b, v]) => ({a, b, v, w: v * kk}));
  names.forEach(k => {
    let o = 0; L.filter(l => l.a === k).sort((p, q) => nd[p.b].y - nd[q.b].y).forEach(l => { l.y0 = nd[k].y + o + l.w / 2; o += l.w; });
    let n = 0; L.filter(l => l.b === k).sort((p, q) => nd[p.a].y - nd[q.a].y).forEach(l => { l.y1 = nd[k].y + n + l.w / 2; n += l.w; });
  });
  // 글자 자리: 같은 열의 이름은 겹치지 않게 위아래로 벌리고, 길면 두 줄로 나눈다(전체 이름은 아래 흐름 목록과 마우스를 올린 설명에도 있다)
  const sp = (W - LM - RM - NW) / Math.max(1, C - 1), ly = {}, ew = t => [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2E80 ? 11.5 : 6.4), 0);
  const roomOf = k => lay[k] === 0 ? LM - 12 : lay[k] === C - 1 ? RM - 12 : sp - 24, cut = (t, room) => { if (ew(t) <= room) return t; while (t.length > 2 && ew(t + '…') > room) t = t.slice(0, -1); return t + '…'; };
  const wrap = (t, room) => { // 낱말에서 두 줄까지 나눈다. 한 낱말이 너무 길 때만 자른다
    if (ew(t) <= room) return [t];
    const ws = t.split(' '), two = ws.slice(1).map((_, i) => [ws.slice(0, i + 1).join(' '), ws.slice(i + 1).join(' ')]);
    const ok = two.filter(p => p.every(x => ew(x) <= room)).sort((p, q) => Math.max(...p.map(ew)) - Math.max(...q.map(ew)))[0]; // 두 줄의 길이가 비슷하게
    if (ok) return ok;
    let a = ws.shift(); while (ws.length && ew(a + ' ' + ws[0]) <= room) a += ' ' + ws.shift();
    return [cut(a, room), ...(ws.length ? [cut(ws.join(' '), room)] : [])];
  };
  const txt = Object.fromEntries(names.map(k => { const n = insLab(k).n; return [k, wrap(n.replace(/^\[[^\]]*\]\s*/, '') || n, roomOf(k))]; })); // 앞의 [3계층 기능] 같은 꼬리표는 같은 열에 모두 있어 알아볼 수 없으니 빼고 본문부터 보인다
  cols.forEach(c => { const ys = c.map(k => nd[k].y + nd[k].h / 2); for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + (txt[c[i - 1]].length + txt[c[i]].length) * 7 + 2); c.forEach((k, i) => { ly[k] = ys[i]; }); });
  const H = Math.max(...Object.values(nd).map(n => n.y + n.h), ...names.map(k => ly[k] + txt[k].length * 8)) + 8;
  const paths = L.map(l => { const x0 = nd[l.a].x + NW, x1 = nd[l.b].x, m = (x0 + x1) / 2; return `<path class="ins-l" d="M${x0.toFixed(1)} ${l.y0.toFixed(1)}C${m.toFixed(1)} ${l.y0.toFixed(1)} ${m.toFixed(1)} ${l.y1.toFixed(1)} ${x1.toFixed(1)} ${l.y1.toFixed(1)}" stroke-width="${l.w.toFixed(1)}"><title>${esc(insName(l.a))} → ${esc(insName(l.b))} · ${l.v}${esc(u)}</title></path>`; }).join('');
  const nodes = names.map(k => {
    const n = nd[k], lb = insLab(k), first = lay[k] === 0, tx = (first ? n.x - 6 : n.x + NW + 6).toFixed(1), y0 = ly[k] - (txt[k].length - 1) * 7;
    return `<g class="ins-n"${lb.a ? ' ' + lb.a : ''}><rect x="${n.x.toFixed(1)}" y="${n.y.toFixed(1)}" width="${NW}" height="${n.h.toFixed(1)}" rx="2"><title>${esc(lb.n)} · ${val(k)}${esc(u)}</title></rect>` +
      `<text text-anchor="${first ? 'end' : 'start'}">${txt[k].map((t, i) => `<tspan x="${tx}" y="${(y0 + i * 14).toFixed(1)}" dy=".35em">${esc(t)}</tspan>`).join('')}</text></g>`;
  }).join('');
  return `<div class="skw"><svg class="sankey" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${esc(x.t)}">${paths}${nodes}</svg></div>` + // div로 감싸야 그리드 칸이 SVG 높이만큼 잡힌다
    `<div><h3>${tr`흐름 목록 · ${links.length}`}</h3>${fold(links.map(([a, b, v]) => `<li>${insBtn(a)} → ${insBtn(b)} <b>${v}${esc(u)}</b></li>`), 6)}</div>`;
}
function openInsight(id) {
  stopTour(); clearFocus();
  const x = INSI[id], f = FR[x.f];
  let h = `<div class="tags"><span class="verb">${INSIGHTS[x.type]}</span>${f ? `<button class="go" type="button" data-fr="${esc(f.id)}">${esc(f.title)}</button>` : ''}</div>`;
  if (x.d) h += `<p class="lead">${esc(x.d)}</p>`;
  h += thumb(x.img, x.t);
  h += x.type === 'heatmap' ? insHeat(x) : x.type === 'bar' ? insBar(x) : insSankey(x);
  h += `<div><h3>${tr`이 값을 만든 순서`}</h3>${insMake(x)}</div>`;
  if (arr(x.rubric).length) h += `<div><h3>${tr`값의 기준`}</h3>${fold(x.rubric.map(liT), 4, 'dot')}</div>`;
  h += x.basis.length ? `<div><h3>${tr`근거 · ${x.basis.length}`}</h3>${fold(x.basis.map(liT), 4, 'dot')}</div>`
    : `<div><h3>${tr`근거`}</h3><ul class="dot warn"><li>${tr`근거가 적혀 있지 않다 — 이 값은 코드로 확인하기 전에는 믿지 않는다.`}</li></ul></div>`;
  if (x.of.length) h += `<div><h3>${tr`관련`}</h3><ul>${x.of.map(k => `<li>${insBtn(k)}</li>`).join('')}</ul></div>`;
  openPanel(tr`판단 · ${INSIGHTS[x.type]}`, x.t, h, true);
  if (f && !(HASV && AUDM === 'view' && AUD(f) === 'build')) fly(camFor(fbox(f), 28)); // 보는 사람 쪽에서 숨은 창으로 날아가 빈 화면에 머물지 않게
}
function openInsights() {
  stopTour(); clearFocus();
  const h = `<p class="note">${tr`코드를 보고 매긴 값이다. 값마다 근거가 붙고, 근거가 없으면 그렇게 표시한다.`}</p>` +
    `<ul>${INS.map(x => `<li><button class="go wide" type="button" data-ins="${esc(x.id)}">${esc(x.t)}<small>${INSIGHTS[x.type]}</small></button></li>`).join('')}</ul>`;
  openPanel(tr('판단 · 차트'), tr`값 ${INS.length}개`, h);
}
function dataOfObj(id) {
  const list = ODM[id];
  if (!list || !list.length) return '';
  const by = new Map();
  list.forEach(({x, verb}) => { const v = by.get(x.id) || []; if (!v.includes(verb)) v.push(verb); by.set(x.id, v); });
  return `<div><h3>${tr`쓰고 읽는 데이터 · ${by.size}`}</h3><ul>${[...by].map(([k, v]) => `<li><span class="verb">${v.join(' · ')}</span><button class="go" type="button" data-dm="${k}">${esc(DMI[k].n)}<small>${esc(DSI[DMI[k].st].n)}</small></button></li>`).join('')}</ul></div>`;
}

function openObjects() {
  stopTour(); clearFocus();
  const f = FO, n = JOURNEY.reduce((a, id) => a + UCI[id].steps.length, 0);
  f.dom.classList.add('on');
  let h = `<p>${esc(f.desc)}</p><details class="fold"><summary>${tr`읽는 법`}</summary><p class="why">${tr`카드 하나가 객체 하나다. 카드 안의 작은 그림은 그 객체가 나오는 순서도이고, 파란 줄이 그 객체다. 카드 사이 선은 순서도에서 한쪽이 다른 쪽에게 보내는 화살표를 모아 센 것이라, 굵을수록 자주 오간다. 점선은 순서도에는 없지만 코드에서 이어지는 길이다.`}</p></details>`;
  h += `<div class="row"><button class="btn pri" type="button" data-journey>▶ ${tr`전체 여정 따라가기 · ${n}칸`}</button></div>`;
  h += `<div><h3>${tr`여정 순서 · 유즈케이스 ${UC.length}`}</h3>${fold([...JOURNEY.map(id => UCI[id]), ...UC.filter(u => !u.prop && !JOURNEY.includes(u.id))].map(u => `<li><button class="go wide" type="button" data-ucx="${u.id}">${JOURNEY.includes(u.id) ? `<span class="verb">${JOURNEY.indexOf(u.id) + 1}</span>` : `<span class="verb">${tr`따로`}</span>`}${esc(u.t)}<small>${tr`${u.steps.length}칸 · 객체 ${new Set(u.lanes.map(L2O)).size}`}</small></button></li>`), 6)}</div>`;
  PKG.forEach(p => { h += `<div><h3>${esc(p.n)} · ${p.ids.length}</h3><p class="note">${esc(p.d)}</p>${fold(p.ids.map(id => `<li>${objBtn(id)}<small class="eln">${esc(OBJ[id].one)}</small></li>`), 6)}</div>`; });
  openPanel(f.kicker, f.title, h, true);
  flyOpen(f, 24);
}
let oc = null;
function endObj() {
  if (!oc) return;
  if (oc.dot) oc.dot.remove();
  OIDS.forEach(id => OBJ[id].dom.classList.remove('on', 'from', 'to', 'sel'));
  OE.forEach(e => { e.dom.classList.remove('on', 'cur'); e.lab.classList.remove('on'); });
  board.classList.remove('ofocus');
  oc = null;
}
function startObj(list, i, label) {
  clearInterval(timer); timer = 0; $('#tPlay').textContent = tr('자동으로 넘기기');
  endUC(); endObj(); endStory(); clearFocus();
  closePanel();
  mode = 'obj'; oc = {list, i: 0, label, dot: null};
  objStep(i || 0);
}
function playObj(id, k) { const u = UCI[id]; startObj(u.steps.map((_, i) => ({u, k: i})), k || 0, ''); }
function playJourney() {
  const list = [];
  JOURNEY.forEach(id => UCI[id].steps.forEach((_, k) => list.push({u: UCI[id], k})));
  startObj(list, 0, tr('전체 여정'));
}
function camAround(r, k) { const v = viewBox(); return {k, x: v.w / 2 - (r.x + r.w / 2) * k, y: v.h / 2 - (r.y + r.h / 2) * k}; }
function objStep(i) {
  const L = oc.list, n = L.length;
  i = (i + n) % n; oc.i = i;
  const {u, k} = L[i], x = u.steps[k], A = L2O(x.a), B = L2O(x.b);
  if (innerWidth <= 720) closePanel();
  tour.hidden = false;
  board.classList.add('focus', 'ofocus');
  OIDS.forEach(id => { const d = OBJ[id].dom; d.classList.toggle('on', id === A || id === B); d.classList.toggle('from', id === A); d.classList.toggle('to', id === B && A !== B); });
  OE.forEach(e => { e.dom.classList.remove('on', 'cur'); e.lab.classList.remove('on'); });
  if (oc.dot) { oc.dot.remove(); oc.dot = null; }
  const on = [A, B].filter(id => OBJ[id] && OBJ[id].dom), whole = on.length === 2; // 객체 지도에 없는 줄(사람 · 바깥 서비스)은 글로만 보이고, 있는 쪽만 비춘다
  const r = on.length ? union(on.map(id => rectOf(OBJ[id]))) : null;
  let cm = r ? camFor(r, 60) : cam;
  if (r && cm.k > .75) cm = camAround(r, .75);
  if (whole && A !== B) {
    let e = OEM.get(A + '>' + B), rev = false, d;
    if (!e) { e = OEM.get(B + '>' + A); rev = !!e; }
    if (e) { e.dom.classList.add('on', 'cur'); e.lab.classList.add('on'); d = e.d; }
    else { const a = OBJ[A], b = OBJ[B]; d = `M${a.x + a.w / 2} ${a.y + a.h / 2}L${b.x + b.w / 2} ${b.y + b.h / 2}`; }
    if (!reduce) {
      const c = document.createElementNS(NS, 'circle'), am = document.createElementNS(NS, 'animateMotion');
      c.setAttribute('class', 'odot'); c.setAttribute('r', String(Math.max(11, 9 / cm.k)));
      am.setAttribute('dur', '1.1s'); am.setAttribute('fill', 'freeze'); am.setAttribute('begin', 'indefinite'); am.setAttribute('path', d);
      if (rev) { am.setAttribute('keyPoints', '1;0'); am.setAttribute('keyTimes', '0;1'); am.setAttribute('calcMode', 'linear'); }
      c.append(am); OSVG.append(c); oc.dot = c;
      try { am.beginElement(); } catch (_) {}
    }
  }
  $('#tN').textContent = `${oc.label ? oc.label + ' · ' : ''}${u.s} · ${k + 1} / ${u.steps.length}`;
  $('#tD').innerHTML = u.steps.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('');
  $('#tT').textContent = A === B ? tr`${inName(A)} 안에서` : `${inName(A)} → ${inName(B)}${x.r ? tr(' (답)') : ''}`;
  $('#tP').textContent = (whole ? '' : `${A === B ? inName(A) : `${inName(A)} → ${inName(B)}`}: `) + (x.alt ? `[${x.alt}] ` : '') + x.t + (x.c ? ` · ${x.c}` : '');
  $('#tNext').textContent = i === n - 1 ? tr('처음부터') : tr('다음');
  $('#tSeq').hidden = false; $('#tSeq').textContent = tr('순서도에서 보기');
  fly(cm);
}

$('#bUC').addEventListener('click', () => { $('#legend').hidden = true; openList(); });
const TL = () => HASV && AUDM === 'view' ? TOUR.filter(s => s.f.every(id => AUD(FR[id]) === 'view')) : TOUR;
// 처음 온 사람에게 흐름 따라가기가 있다는 것을 한 번만 알린다 — 오른쪽 아래 단추 곁의 작은 말풍선. 닫거나 무엇이든 누르면 이 브라우저에서는 다시 뜨지 않는다
const TIPKEY = 'archi-board:tip:tour';
let ctaOff = (() => { try { return localStorage.getItem(TIPKEY) === '1'; } catch (e) { return false; } })(), presIdx = 0;
const tipDone = () => { if (ctaOff) return; ctaOff = true; try { localStorage.setItem(TIPKEY, '1'); } catch (e) {} syncCta(); };
const syncCta = () => { const off = ctaOff || !TL().length || !tour.hidden || !$('#presBar').hidden; $('#tourTip').hidden = off; if (off) $('#bTour').removeAttribute('aria-describedby'); else $('#bTour').setAttribute('aria-describedby', 'tourTipText'); };
function showStep(i) {
  const TOUR = TL(); if (!TOUR.length) return;
  tipDone(); stopPres();
  endUC(); endObj(); endStory(); mode = 'tour'; $('#tSeq').hidden = true;
  ti = (i + TOUR.length) % TOUR.length;
  const s = TOUR[ti], ids = new Set(s.ids), ei = new Set();
  R.forEach(([a, b], k) => { if (ids.has(a) && ids.has(b)) ei.add(k); });
  closePanel(); tour.hidden = false; syncCta();
  $('#tN').textContent = `${ti + 1} / ${TOUR.length}`;
  $('#tD').innerHTML = TOUR.map((_, k) => `<i class="${k === ti ? 'on' : ''}"></i>`).join('');
  $('#tT').textContent = s.t; $('#tP').textContent = s.p;
  $('#tNext').textContent = ti === TOUR.length - 1 ? tr('처음부터') : tr('다음');
  focusOn(ids, ei, true);
  const cm = camFor(union(s.f.map(id => fbox(FR[id]))), 30);
  setOpen(s.f.length === 1 ? FR[s.f[0]] : null, cm.k); fly(cm);
}
function stopTour() { clearInterval(timer); timer = 0; $('#tPlay').textContent = tr('자동으로 넘기기'); if (!tour.hidden) { const had = tour.contains(document.activeElement); tour.hidden = true; clearFocus(); if (had) $('#bTour').focus({preventScroll: true}); } endUC(); endObj(); endStory(); $('#tSeq').hidden = true; mode = 'tour'; syncCta(); }
// 발표 중에 지금 창에 속한 것만 남기고, 글 크기의 바닥을 그 창의 확대에 맞춘다. 자리가 모자라면 설명을 먼저 감춘다(누르면 옆 칸에 나온다)
function presMark(f) {
  if (seqOn) { $('#pNum').textContent = presIdx ? `${presIdx} / ${PRES.length - 1}` : tr('시작'); $('#pTitle').textContent = PRES[presIdx].line || PRES[presIdx].t; }
  else { const i = shown().indexOf(f); if (i >= 0) presIdx = i; $('#pNum').textContent = tr`발표 모드 · ${presIdx + 1} / ${shown().length}`; $('#pTitle').textContent = f.title; }
  document.querySelectorAll('[data-fid]').forEach(x => x.classList.toggle('pf', x.dataset.fid === f.id));
  const p = $('#panel').hidden; $('#panel').hidden = true; presFit(f, camFor(fbox(f), seqOn ? 20 : 28).k); $('#panel').hidden = p;
}
function presFit(f, k) {
  if (f.layout !== 'view') return;
  $('#app').style.setProperty('--pn', 24 / k + 'px'); $('#app').style.setProperty('--ps', 18 / k + 'px');
  f.items.forEach(({dom: d}) => {
    const n = d.querySelector('.vn'), v = d.querySelector('.vs'), cut = e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight - e.clientHeight > parseFloat(getComputedStyle(e).fontSize) * .5;
    if (d.classList.contains('vbox')) return; // 틀의 이름은 안의 단계 위에 있어 크기를 CSS가 정한다
    const chips = [...d.querySelectorAll('.chip')], up = () => d.classList.contains('cup') ? (EN ? chips.reduce((a, c) => a + c.offsetHeight + 2, 0) : Math.max(...chips.map(c => c.offsetHeight)) + 2) : 0;
    const bad = () => (EN && n.offsetWidth > d.clientWidth - 2) || up() + n.offsetHeight + (v && v.offsetHeight ? v.offsetHeight + 2 : 0) > d.clientHeight - (f.map ? 2 : 6) || cut(n) || !!(v && v.offsetHeight && cut(v));
    const fit = () => {
      d.classList.remove('nos'); d.style.removeProperty('--fit');
      if (bad()) d.classList.add('nos');
      for (let z = .94; z > (EN ? 20 * k / 24 : .6) && bad(); z -= EN ? z * .08 : .06) d.style.setProperty('--fit', z.toFixed(EN ? 3 : 2)); // 영어는 낱말이 길어 평소 크기(20px)까지 줄여 본다
    };
    const lines = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
    const over = () => chips.some(c => { const a = c.getBoundingClientRect(); return [n, v].filter(e => e && e.offsetHeight).flatMap(lines).some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom); });
    d.classList.remove('cup'); fit();
    if (chips.length && over()) { d.classList.add('cup'); fit(); } // 귀퉁이 표(일부 · 아직 · 바뀜)가 글자를 덮으면 글 위 줄로 올린다
  });
}
/* 발표 차례(pres, 1.7): [{f, t, show, open, say, line}] — 보드에 있으면 발표 모드가 이 차례로 돈다. show: 이 걸음에 새로 나오는 상자, open: 크게 열 상자, say: 할 말(N을 누르면 보임), pic: 먼저 펼칠 그림(dia id), obj: 객체 지도에서 펼칠 객체 id, line: 제목 자리에 크게 보일 한 줄(마지막 걸음) */
let seqOn = false, sayOn = false;
const PRES = [];
arr(B.pres).forEach(x => { // 첫 걸음에 아무것도 없으면 설계 지도가 빈 채로 시작한다
  const show = [].concat(x.show || []).filter(k => byId[k]), open = byId[x.open] ? x.open : '', obj = OBJ[x.obj] && FO ? x.obj : '', at = show[0] || open, pv = PRES[PRES.length - 1];
  const f = obj ? FO.id : FR[x.f] ? x.f : at ? byId[at].f : pv ? pv.f : (FRAMES.find(y => y.map) || {}).id;
  if (x.pic && !(DGM && DGM[x.pic])) return; // 아직 없는 그림을 펼치는 걸음은 건너뛴다
  if (FR[f]) PRES.push({f, show, open, obj, t: x.t || (obj ? ON[obj] : open ? byId[open].n : FR[f].title), say: x.say || '', line: x.line || '', pic: x.pic || ''});
});
function seqMark(i) { // 지금까지 나온 상자만 채우고, 나머지는 빈 자리로 둔다
  const f = PRES[i].f, part = PRES.some(x => x.f === f && x.show.length);
  seqSee = part ? new Set(PRES.slice(0, i + 1).filter(x => x.f === f).flatMap(x => x.open ? [...x.show, x.open] : x.show)) : null;
  const fresh = PRES[i].show;
  arr(FR[f].items).filter(x => x.dom).forEach(({id, dom: d}) => { const on = !seqSee || seqSee.has(id); d.classList.toggle('nv', !on); d.disabled = !on; d.style.setProperty('--pd', (Math.max(0, fresh.indexOf(id)) * 70) + 'ms'); });
  EDGE.forEach(p => { const ab = p.dataset.ab; if (ab && p.dataset.fid === f) p.classList.toggle('nv', !!seqSee && !ab.split(' ').every(k => seqSee.has(k))); });
}
// 다음 걸음의 그림을 미리 받아 넘길 때 비지 않게 한다 — 지금 화면 색의 것만, 지금 걸음의 그림보다 낮은 차례로
const ahead = new Set();
function picAhead(s) {
  if (!s) return; const keys = new Set(), walk = (v, d) => { if (v && typeof v === 'object' && d < 6) Object.entries(v).forEach(([k, x]) => k === 'img' && typeof x === 'string' ? keys.add(x) : walk(x, d + 1)); };
  const it = byId[s.open] || byId[s.obj]; [it, it && byId[it.see], OBJ[s.obj], it && OBJ[it.see]].forEach(x => x && walk(x.rep || (OBJ[s.obj] === x ? x : null), 0));
  keys.forEach(k => { const u = imgNow(k); if (!u || ahead.has(u)) return; ahead.add(u); const i = new Image(); i.fetchPriority = 'low'; i.decoding = 'async'; i.src = urlOf(u); });
}
function seqGo(i) {
  presIdx = clamp(i, 0, PRES.length - 1);
  const s = PRES[presIdx], f = FR[s.f];
  lb.hidden = true; stopTour(); endStory(); clearFocus();
  seqMark(presIdx); seqWhole = s.show.length > 1;
  $('#pTitle').classList.toggle('line', !!s.line); $('#pSay').textContent = s.say; noteSync();
  repPic = s.pic;
  if (s.obj) openObj(s.obj); else if (s.open) select(s.open, true); else { closePanel(); presMark(f); f.dom.classList.add('on'); fly(camFor(fbox(f), 20)); }
  seqWhole = false; repPic = '';
  if (LIGHT) picAhead(PRES[presIdx + 1]);
}
function noteSync() { $('#presNote').hidden = !sayOn || !$('#pSay').textContent; }
// 발표 중에 옆 칸을 닫으면 지금 창 전체로 돌아온다
function presBack() { closePanel(); clearFocus(); const f = document.querySelector('.fr.pf'), x = f && FR[f.dataset.fid]; if (x) { presMark(x); x.dom.classList.add('on'); fly(camFor(fbox(x), seqOn ? 20 : 28)); } }
function presShow(i) {
  const list = shown(); if (!list.length) return;
  presIdx = (i + list.length) % list.length;
  const f = list[presIdx];
  clearFocus(); endStory(); closePanel(); presMark(f); f.dom.classList.add('on');
  $('#pNum').textContent = tr`발표 모드 · ${presIdx + 1} / ${list.length}`;
  $('#pTitle').textContent = f.title;
  fly(camFor(fbox(f), 28));
}
function startPres() {
  stopTour(); closePanel(); $('#legend').hidden = true;
  $('#app').dataset.pres = '1'; $('#presBar').hidden = false; syncCta();
  seqOn = PRES.length > 1;
  [['#pPrev', seqOn ? tr('이전') : tr('이전 창'), '←', 0], ['#pNext', seqOn ? tr('다음') : tr('다음 창'), '→', 1]].forEach(([q, t, a, r]) => { const w = `<span class="pw">${t}</span>`, i = `<span aria-hidden="true">${a}</span>`; $(q).setAttribute('aria-label', t); $(q).innerHTML = r ? w + ' ' + i : i + ' ' + w; }); // 좁은 화면에서는 화살표만
  if (seqOn) { $('#app').dataset.seq = '1'; seqGo(0); } else presShow(0);
}
function stopPres() {
  if ($('#presBar').hidden) return;
  delete $('#app').dataset.pres; delete $('#app').dataset.seq; $('#presBar').hidden = true; $('#presNote').hidden = true; $('#pTitle').classList.remove('line'); seqOn = false; seqSee = null;
  document.querySelectorAll('.nv').forEach(x => { x.classList.remove('nv'); x.disabled = false; });
  clearFocus(); syncCta(); dgwSync();
  if (document.activeElement === document.body) $('#bMore').focus({preventScroll: true}); // 발표를 연 단추(더 보기)로 초점을 돌려준다
}
const presStep = d => seqOn ? seqGo(presIdx + d) : presShow(presIdx + d);
const stepNext = () => mode === 'obj' && oc ? objStep(oc.i + 1) : mode === 'uc' && cur ? ucStep(cur.k + 1) : showStep(ti + 1);
const stepPrev = () => mode === 'obj' && oc ? objStep(oc.i - 1) : mode === 'uc' && cur ? ucStep(cur.k - 1) : showStep(ti - 1);
$('#tSeq').addEventListener('click', () => {
  if (mode === 'obj' && oc) { const {u, k} = oc.list[oc.i]; playUC(u.id, k); }
  else if (mode === 'uc' && cur) playObj(cur.u.id, cur.k);
});
$('#bIns').addEventListener('click', () => { $('#legend').hidden = true; stopPres(); openInsights(); });
$('#bTour').addEventListener('click', () => { $('#legend').hidden = true; showStep(0); if (!tour.hidden) $('#tNext').focus({preventScroll: true}); }); // 따라가는 동안 이 단추는 숨는다 — 초점을 판의 "다음"으로 옮긴다
$('#bTipX').addEventListener('click', tipDone);
$('#app').addEventListener('click', ev => { if (!ev.target.closest('.coach')) tipDone(); }); // 무엇이든 한 번 누르면 안내는 할 일을 다 했다
$('#bPres').addEventListener('click', () => { if ($('#presBar').hidden) startPres(); else stopPres(); });
$('#pPrev').addEventListener('click', () => presStep(-1));
$('#pNext').addEventListener('click', () => presStep(1));
$('#pExit').addEventListener('click', stopPres);
setTimeout(() => { const h = $('#hint'); if (h) h.classList.add('dim'); }, 3500);
$('#tNext').addEventListener('click', stepNext);
$('#tPrev').addEventListener('click', stepPrev);
$('#tClose').addEventListener('click', () => { stopTour(); navSettle(); });
$('#tPlay').addEventListener('click', () => {
  if (timer) { clearInterval(timer); timer = 0; $('#tPlay').textContent = tr('자동으로 넘기기'); return; }
  $('#tPlay').textContent = tr('멈추기'); timer = setInterval(stepNext, mode === 'tour' ? 7000 : 3000);
});

/* ───────── 읽는 법 ───────── */
$('#lgV').innerHTML = [
  [tr('상자 색'), `<span class="lgc">${LAYERS.filter(([k]) => E.some(x => TYPES[x.t][2] === k && AUD(FR[x.f]) === 'view')).map(([k]) => `<span><i class="sw" style="background:var(--l-${k})"></i>${({mot: tr('까닭 · 요구'), str: tr('할 수 있는 것'), bus: tr('사람 · 하는 일'), app: tr('프로그램'), tec: tr('바탕 기술'), imp: tr('만드는 순서')})[k]}</span>`).join('')}</span>`],
  [tr('실선 화살표'), tr('다음으로 이어지거나, 돕는다')],
  [tr('점선 화살표'), tr('이루거나, 넘겨주거나, 읽고 쓴다')],
  [tr('귀퉁이의 말'), STN ? [VST.part, VST.todo, VST.cand, VST.gone].join(' · ') + '. ' + tr('없으면 다 된 것') : tr('일부 · 아직 · 후보 · 뺌. 없으면 다 된 것')],
  [tr('상자를 누르면'), tr('이어진 것만 밝게 남고 설명이 나온다')],
  [tr('움직이기'), tr('끌면 옮기고, Ctrl(⌘) + 휠로 키운다. Shift + ← →는 앞 · 다음 창')]
].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('#lgL').innerHTML = LAYERS.map(([k, ko, en]) => `<div><span class="sw" style="background:var(--l-${k})"></span><span>${ko}${ko === en ? '' : ` <small style="color:var(--mute)">${en}</small>`}</span></div>`).join('') +
  `<div><span class="sw" style="background:var(--l-pla)"></span><span>${tr`이행의 단계`} <small style="color:var(--mute)">Plateau</small></span></div>`;
$('#lgS').innerHTML = [['cut','0 12px 0 12px',tr('동기 (목표 · 원칙 · 제약)')],['round','10px',tr('능력 · 프로세스 · 작업 묶음')],['pill','20px',tr('서비스')],['square','3px',tr('행위자 · 구성요소 · 객체 · 노드')]]
  .map(([, br, t]) => `<div><span class="sw" style="border-radius:${br};background:var(--soft)"></span><span>${t}</span></div>`).join('');
$('#lgT').innerHTML = Object.entries(ST).map(([k, v]) => `<div><b class="chip ${k}">${v}</b><span>${{done:tr('만들어서 돈다'),part:tr('일부만 있다'),todo:tr('아직 없다 (점선)'),cand:tr('후보, 정하지 않음 (점선)'),gone:tr('뺐다')}[k]}</span></div>`).join('');
$('#lgR').innerHTML = Object.entries(RELS).map(([k, [ko, en]]) => {
  const st = ES[k];
  return `<div><svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="e" style="opacity:1" d="M6 8L58 8"${st.d ? ` stroke-dasharray="${st.d}"` : ''}${st.s ? ` marker-start="url(#m-${st.s})"` : ''}${st.e ? ` marker-end="url(#m-${st.e})"` : ''}/></svg><span>${ko}${ko === en ? '' : ` <small style="color:var(--mute)">${en}</small>`}</span></div>`;
}).join('') + `<div><svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="flow" style="stroke-width:3" d="M4 8L60 8"/></svg><span>${tr`창 사이로 일이 넘어감`}</span></div>`;
$('#lgQ').innerHTML = [
  ['<span class="sw" style="background:var(--l-app)"></span>', tr('세로 줄: 사람이나 앱 하나')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="sa" d="M6 8H56" marker-end="url(#m-triF)"/></svg>', tr('보낸다 (부탁 · 요청)')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="sa ret" d="M6 8H56" marker-end="url(#m-open)"/></svg>', tr('돌려준다 (답)')],
  ['<svg width="64" height="20" viewBox="0 0 64 20" aria-hidden="true"><path class="sa" d="M14 3H44V17H20" marker-end="url(#m-triF)"/></svg>', tr('그 앱 안에서 한다')],
  [`<span class="alt">${tr`아니요`}</span>`, tr('갈래: 그 경우에만 지나는 칸')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><circle class="sdot" cx="32" cy="8" r="5.5"/></svg>', tr('움직이는 점: 순서가 흐르는 방향')]
].map(([g, t]) => `<div>${g}<span>${t}</span></div>`).join('');
$('#lgO').innerHTML = [
  ['<span class="sw" style="background:var(--l-app);border-radius:6px"></span>', tr('카드: 부품(객체) 하나')],
  ['<span class="sw" style="background:none;border:2px dashed var(--line2);border-radius:6px"></span>', tr('점선 칸: 같은 곳에서 도는 묶음')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="oe" style="opacity:1" stroke-width="3" d="M6 8H56" marker-end="url(#m-triF)"/></svg>', tr('선: 순서도에서 보내는 횟수, 굵을수록 자주')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><path class="oe x" style="opacity:1" stroke-width="1.4" d="M6 8H56" marker-end="url(#m-triF)"/></svg>', tr('점선: 순서도엔 없고 코드에서 이어짐')],
  ['<svg width="64" height="30" viewBox="0 0 64 30" aria-hidden="true" class="mseq"><line class="ml" x1="14" y1="2" x2="14" y2="28"/><line class="ml me" x1="32" y1="2" x2="32" y2="28"/><line class="ml" x1="50" y1="2" x2="50" y2="28"/><path class="ms me" d="M14 10H30"/><path class="ms" d="M32 20H48"/></svg>', tr('카드 안 작은 순서도: 파란 줄이 이 객체')],
  ['<svg width="64" height="16" viewBox="0 0 64 16" aria-hidden="true"><circle class="odot" cx="32" cy="8" r="6"/></svg>', tr('따라가기 점: 보내는 쪽 → 받는 쪽')]
].map(([g, t]) => `<div>${g}<span>${t}</span></div>`).join('');
$('#lgD').innerHTML = [
  ['<span class="sw" style="background:none;border:2px dashed var(--line2);border-radius:6px"></span>', tr('점선 칸: 데이터가 놓이는 곳')],
  ['<span class="sw" style="background:var(--l-app);border-radius:6px"></span>', tr('카드: 데이터 하나 (파랑은 화면 · 서버, 초록은 파일)')],
  [`<span class="dv">${tr`쓴다`} →</span>`, tr('이 데이터를 만들거나 바꾸는 부품')],
  [`<span class="dv r">← ${tr`읽는다`}</span>`, tr('이 데이터를 꺼내 쓰는 부품')],
  [`<span class="dv v">${tr`거친다`}</span>`, tr('저장 전에 가리는 등, 지나가며 손대는 부품')],
  [`<span class="dob p">${tr`사람`}</span>`, tr('프로그램이 아니라 사람이 직접 한다')]
].map(([g, t]) => `<div>${g}<span>${t}</span></div>`).join('');
$('#bLegend').addEventListener('click', () => { $('#legend').hidden = !$('#legend').hidden; });
$('#lX').addEventListener('click', () => { $('#legend').hidden = true; });

/* ───────── 시작 ───────── */
// 쓰지 않는 기능의 단추와 읽는 법 칸은 숨긴다
[['#bIns', INS.length], ['#bTour', TOUR.length], ['#bUC', UC.length]].forEach(([s, on]) => { if (!on) $(s).hidden = true; });
['lgO', 'lgD', 'lgQ'].forEach(id => document.querySelectorAll(`[data-sec="${id}"]`).forEach(x => { x.dataset.aud = 'build'; }));
[['lgO', FO], ['lgD', FD], ['lgQ', UC.length]].forEach(([id, on]) => { if (!on) document.querySelectorAll(`[data-sec="${id}"]`).forEach(x => { x.hidden = true; }); });
function startFrame() {
  if (HASV && AUDM === 'view') return FR[B.start] && AUD(FR[B.start]) === 'view' ? FR[B.start] : FRAMES.find(f => AUD(f) === 'view');
  return (FR[B.start] && AUD(FR[B.start]) === 'build' ? FR[B.start] : null) || FO || FRAMES.find(f => f.main) || FR[B.start] || null;
}
function setMode(m, quiet) {
  if (!HASV || (m !== 'view' && m !== 'build')) return;
  AUDM = m; $('#app').dataset.mode = m;
  document.querySelectorAll('[data-audm]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.audm === m)));
  try { localStorage.setItem(AKEY, m); } catch (e) {}
  $('#bTour').hidden = !TL().length;
  miniFit(); syncCta(); pickSync();
  if (quiet) return;
  stopPres(); stopTour(); clearFocus(); closePanel(); $('#legend').hidden = true;
  const f = startFrame(); if (f) fly(camFor(fbox(f), 20)); else fitAll();
}
// 보는 사람 쪽에서 만드는 사람용 창 · 상자를 열려고 하면 그쪽으로 넘어간다
const need = f => { if (HASV && AUDM === 'view' && f && AUD(f) === 'build') setMode('build', true); if (f && !$('#presBar').hidden) presMark(f); }; // 발표 중에 다른 창의 것을 열면 그 창이 지금 창이 된다
{ const o = openFrame; openFrame = id => { if (!FR[id]) return; need(FR[id]); return o(id); }; } // 없는 창을 가리키는 단추(유즈케이스 행렬 · 앱 화면이 없는 보드)는 아무 일도 하지 않는다. 아래 상자 · 객체도 같다
{ const o = openObj; openObj = id => { if (!OBJ[id] || !OBJ[id].dom) return; need(FO); return o(id); }; }
{ const o = openData; openData = id => { need(FD); return o(id); }; }
{ const o = openObjects; openObjects = () => { need(FO); return o(); }; }
{ const o = openDataMap; openDataMap = () => { need(FD); return o(); }; }
{ const o = select; select = (id, fl) => { if (!byId[id]) return; need(FR[byId[id].f]); return o(id, fl); }; }
{ const o = openObj; openObj = id => { need(FO); return o(id); }; }
{ const o = openObjects; openObjects = () => { need(FO); return o(); }; }
{ const o = openData; openData = id => { need(FD); return o(id); }; }
{ const o = openDataMap; openDataMap = () => { need(FD); return o(); }; }
{ const o = playUC; playUC = (id, k) => { need(UCI[id] && FR[UCI[id].f]); return o(id, k); }; }
{ const o = showCard; showCard = id => { need(CI[id] && FR[CI[id].f]); return o(id); }; }
/* ───────── 지나온 길 — 뒤로 · 앞으로 · 보기마다 주소 ─────────
   상자 · 창 · 객체 · 데이터 · 영향 보기처럼 보는 것을 바꾸는 누름은 브라우저 기록에 한 칸씩 남긴다. 브라우저의 뒤로 · 앞으로(마우스 옆 단추 · Alt + ← →), ⌫,
   옆 칸 머리의 ← 와 지나온 길, 더 보기의 처음 자리로가 그 칸을 따라간다. 한 칸에는 다시 여는 데 드는 것(무엇을 · 보는 쪽 · 확대와 자리 · 이름)만 적는다.
   주소의 #에도 같은 것을 적어(#go=상자 · #fr=창 · #obj=객체 · #in=객체,부품,상자 …) 새로 고치거나 보낸 주소로 열어도 그 자리가 열린다.
   사람이 누르거나 친 것만 남긴다 — 따라가기 · 발표 판 안의 걸음, 사이트가 스스로 부르는 ArchiBoard.*는 남기지 않는다.
   기록을 못 쓰는 곳(틀 안의 쪽)에서는 엔진 안의 목록으로 같은 일을 한다. 보드 내용 파일은 고칠 것이 없다. */
const NAVF = {}, NAVQ = '#tour,#presBar,#presNote,#pTr,#bHome', AUDM0 = 'view'; // AUDM0: 처음 보는 사람이 여는 쪽 — 주소를 받은 사람의 브라우저에는 기억이 없다
let navCur = null, navBusy = 0, navDepth = 0, navArmed = false, navMode = 'push', navHist = true, navCalls = [], navList = [], navFocus = false, navAll = false;
let navHost = null; // 기록을 맡은 바깥 틀(ArchiBoard.path) — 있으면 브라우저 기록에 직접 적지 않고 칸을 넘긴다
const navT = () => !panel.hidden ? $('#pT').textContent : !tour.hidden ? $('#tT').textContent || $('#tN').textContent : nowF ? nowF.button || nowF.title : tr('보드 전체');
const navOurs = h => { const m = /^#([a-z]+)=/.exec(h || ''); return !!m && (m[1] === 'in' || !!NAVF[m[1]]); };
const navHash = s => s.k ? '#' + s.k + '=' + s.a.slice(0, s.a.length - [...s.a].reverse().findIndex(v => !(v === '' || v == null || Array.isArray(v) && !v.length)) || 0).map(v => encodeURIComponent(Array.isArray(v) ? v.join('/') : v == null ? '' : String(v))).join(',') + (s.k !== 'mode' && HASV && s.m && s.m !== AUDM0 ? '&m=' + s.m : '') : navOurs(location.hash) ? '' : location.hash; // 사이트가 쓰는 #는 건드리지 않는다 · 뒷면이면 &m=build
function navWrite(s, how) { // how: 'push' | 'replace'
  if (navHost) try { navHost.write(s, how === 'push' ? 'push' : 'replace', navHash(s)); } catch (e) { /* 틀이 못 받아도 보드는 그대로 돈다 */ }
  else if (navHist) try { history[how === 'push' ? 'pushState' : 'replaceState'](Object.assign({}, history.state, {abNav: s}), '', location.pathname + location.search + navHash(s)); } catch (e) { if (how === 'push') navHist = false; } // 고쳐 적기가 잦아 막힌 것은 넘긴다
  if (how !== 'replace') navList = navList.slice(0, s.i).concat(s); else navList[s.i] = s;
  navCur = s; navUI();
}
function navKeep() { // 손으로 옮긴 자리 · 사이트가 바꾼 보는 쪽은 새 칸이 아니라 지금 칸에 고쳐 적는다
  if (!navCur || navBusy || pts.size || inPres() || !tour.hidden) return;
  const c = {x: cam.x, y: cam.y, k: cam.k}, o = openF ? openF.id : '', m = HASV ? AUDM : '';
  if (navCur.c && navCur.c.x === c.x && navCur.c.y === c.y && navCur.c.k === c.k && navCur.o === o && navCur.m === m) return;
  navWrite(Object.assign({}, navCur, {c, o, m}), 'replace');
}
function navSettle() { // 따라가기를 닫으면 지금 칸도 닫힌 보드로
  if (navCur && navCur.k && panel.hidden && tour.hidden) navWrite(Object.assign({}, navCur, {k: null, a: [], t: navT()}), 'replace');
}
function navRec(k, a, before, in0) {
  if (!navCur) return;
  if (inAt && inAt !== in0) { k = 'in'; a = [inAt.id, inAt.path.slice(), inAt.from && inAt.from.id || '']; } // 객체 안은 누른 상자 · 들어간 부품까지 적어야 다시 열린다
  const s = {i: navCur.i + 1, k: k === 'close' ? null : k, a: k === 'close' ? [] : a, m: HASV ? AUDM : '', c: camTo ? {x: camTo.x, y: camTo.y, k: camTo.k} : {x: cam.x, y: cam.y, k: cam.k}, o: openF ? openF.id : '', t: k === 'mode' ? (AUDM === 'build' ? tr('만드는 사람') : tr('처음 보는 사람')) : navT(),
    p: navCur.p.concat({t: navCur.t}).slice(-12)};
  if (!s.k && !navCur.k) return navWrite(Object.assign(s, {i: navCur.i, p: navCur.p}), 'replace');
  const same = navCur.k === s.k && (JSON.stringify(navCur.a) === JSON.stringify(s.a) || s.k === 'ust' && navCur.a[0] === s.a[0]); // 같은 것을 다시 열거나 이야기의 장면만 바뀌면 칸을 늘리지 않는다
  if (navMode === 'here') { navMode = 'replace'; return navWrite(s, 'here'); } // 브라우저가 이미 새 칸을 만들었다(주소의 #만 바뀜) — 그 칸에 적는다
  if (same || navMode === 'replace') return navWrite(Object.assign(s, {i: navCur.i, p: navCur.p}), 'replace');
  if (before) navWrite(Object.assign({}, navCur, {c: before}), 'replace'); // 떠나기 전 자리 — 손으로 옮긴 데까지
  navWrite(s, 'push');
}
// 보는 것을 바꾸는 함수를 감싼다 — 가장 바깥의 부름만 남긴다(안에서 부르는 것은 그 일의 일부다). k가 ''이면 안에서 처음 부른 것으로 적는다
const navWrap = (k, fn) => { const g = (...a) => {
  if (navBusy || navDepth || !navArmed || inPres()) { if (navDepth && !navBusy) navCalls.push([k, a]); return fn(...a); }
  const before = {x: cam.x, y: cam.y, k: cam.k}, in0 = inAt; navDepth++; navCalls = []; camTo = null; let r;
  try { r = fn(...a); } finally { navDepth--; }
  const [k1, a1] = k ? [k, a] : navCalls.find(([x]) => x && x !== 'close') || ['', []];
  if (k1 || inAt !== in0) navRec(k1, a1.map(v => typeof v === 'boolean' || v && typeof v === 'object' && !Array.isArray(v) ? '' : v), before, in0); // 날기 여부(true · false) · 객체는 적지 않는다 — 다시 열 때는 적어 둔 자리로 난다
  return r;
}; if (k && k !== 'close') NAVF[k] = g; return g; };
function navAs(how, fn) { const m = navMode, a = navArmed; navMode = how; navArmed = true; try { return fn(); } finally { navMode = m; navArmed = a; } }
function navOpen(k, a) { // 칸 하나의 옆 칸을 연다(되살릴 때 · 주소로 열 때)
  if (k === 'in') { const [id, path, from] = a, p = Array.isArray(path) ? path : String(path || '').split('/').filter(Boolean);
    if (from && byId[from]) select(from, false);
    if (!(inAt && inAt.id === id && !p.length)) openIn(id, p, inAt && inAt.id === id ? inAt : {}); }
  else if (k === 'dmo') { openData(a[0]); showDataObjs(a[0]); } // 옆 칸은 그대로 두고 객체 지도만 비추던 칸 — 옆 칸도 함께
  else if (NAVF[k]) NAVF[k](...a.map(v => v === '' ? undefined : v));
}
// 칸 하나를 다시 보인다: 보는 쪽 → 옆 칸 → 자리. jump: 날지 않고 바로(처음 열 때)
function navShow(s, jump) {
  if (panel.contains(document.activeElement)) navFocus = true; // 옆 칸 안에 초점이 있었으면 다시 그린 뒤에도 옆 칸 안에
  navBusy++;
  try {
    if (inPres()) stopPres();
    stopTour(); lb.hidden = true; $('#legend').hidden = true; [$('#wp'), $('#mm')].forEach(p => p.shut && p.shut());
    if (HASV && s.m && s.m !== AUDM) setMode(s.m, true);
    if (!s.k || s.k === 'mode') { clearFocus(); endStory(); closePanel(); } else navOpen(s.k, s.a);
    if (s.c && s.c.k > 0 && STILL && !jump) setOpen(s.o && FR[s.o] || null, cam.k); // 판을 안 옮기는 보드: 뒤로 · 앞으로도 옆 칸만 되돌린다
    else if (s.c && s.c.k > 0) { setOpen(s.o && FR[s.o] || null, s.c.k); if (jump || reduce) { cancelAnimationFrame(anim); cam = {x: s.c.x, y: s.c.y, k: s.c.k}; apply(); } else fly(s.c); }
  } finally { navBusy--; }
  navCur = s; navAll = false; navUI();
  if (navFocus) { navFocus = false; const b = !panel.hidden && (pTr.hidden ? $('#pX') : $('#pTr .ptr-b')); (b || (bare ? board : $('#bPick'))).focus({preventScroll: true}); }
}
function navGo(d) { // d: -1 뒤로 · 1 앞으로 · -n 그 칸으로
  const to = navCur ? navCur.i + d : -1;
  if (!navCur || !d || to < 0 || !navHost && !navHist && !navList[to]) return;
  if (navHost) navHost.go(d); else if (navHist) history.go(d); else navShow(navList[to]);
}
addEventListener('popstate', ev => { const s = ev.state && ev.state.abNav; if (s) navShow(s); });
// 사람이 누르거나 친 것만 남긴다 — 따라가기 · 발표 판 안의 걸음은 빼고
['click', 'keydown'].forEach(t => addEventListener(t, ev => { navArmed = !(ev.target.closest && ev.target.closest(NAVQ)); setTimeout(() => { navArmed = false; }); }, true));
addEventListener('keydown', ev => { // ⌫ 뒤로(글 칸 밖에서) · 기록을 못 쓰는 곳에서는 Alt + ← → 도
  if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable]')) return;
  const back = ev.key === 'Backspace' && !ev.altKey, alt = !navHist && ev.altKey && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight');
  if (!back && !alt || back && !(navCur && navCur.i > 0)) return;
  ev.preventDefault(); if (ev.repeat) return; // 누르고 있으면 한 번만 — 칸마다 옆 칸을 다시 그리고 날지 않게
  navFocus = panel.contains(document.activeElement); navGo(back || ev.key === 'ArrowLeft' ? -1 : 1);
});
// 옆 칸 머리의 ← 와 지나온 길: 처음 자리 · … · 바로 앞 둘. 누르면 그 칸으로 바로 간다(브라우저 기록을 그만큼 거슬러)
const pTr = $('#pTr');
function navUI() {
  const s = navCur; if (!s) return;
  $('#bHome').hidden = !s.i;
  if (!s.i) { pTr.hidden = true; pTr.innerHTML = ''; return; }
  const P = s.p, n = P.length, lab = x => esc(x && x.t || tr('보드 전체'));
  const all = P.map((x, j) => [j - n, x]).filter(([d]) => s.i + d > 0), keep = navAll ? all : all.slice(-2); // [몇 칸 앞, 칸] — 처음 자리는 따로
  const li = ([d, x], q) => `<li${q === keep.length - 2 && !navAll && all.length > keep.length ? ' class="ptr-far"' : ''}><button class="ptr-c" type="button" data-nav="${d}">${lab(x)}</button></li>`;
  pTr.innerHTML = `<button class="ptr-b" type="button" data-nav="-1" aria-label="${tr`뒤로 · ${lab(P[n - 1])}`}" title="${tr`뒤로 · ${lab(P[n - 1])}`} (Alt + ←)" aria-keyshortcuts="Alt+ArrowLeft Backspace" aria-describedby="pT"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M8.6 2.4 4 7l4.6 4.6"/></svg></button>` +
    `<ol><li><button class="ptr-c" type="button" data-nav="${-s.i}">${tr`처음 자리`}</button></li>` +
    (all.length > keep.length ? `<li><button class="ptr-c ptr-gap" type="button" data-all aria-label="${tr`지나온 길 모두 보기 · ${all.length - keep.length}칸 더`}">…</button></li>` : '') + keep.map(li).join('') + '</ol>';
  pTr.hidden = false;
}
pTr.addEventListener('click', ev => {
  const b = ev.target.closest('[data-nav],[data-all]'); if (!b) return;
  if (b.hasAttribute('data-all')) { navAll = true; navUI(); const c = pTr.querySelectorAll('.ptr-c')[1]; if (c) c.focus(); return; }
  navFocus = ev.detail === 0; navGo(+b.dataset.nav);
});
$('#bHome').addEventListener('click', ev => { navFocus = false; if (navCur && navCur.i) navGo(-navCur.i); });
// 감싸기 — need(보는 쪽 바꾸기)를 두른 것 위에 한 겹 더
if (STILL) { ucStep = byHand(ucStep); objStep = byHand(objStep); showStep = byHand(showStep); seqGo = byHand(seqGo); presShow = byHand(presShow); presBack = byHand(presBack); openUStory = byHand(openUStory); openObjects = byHand(openObjects); openDataMap = byHand(openDataMap); setMode = byHand(setMode); }
select = navWrap('go', select); openFrame = navWrap('fr', openFrame); openObj = navWrap('obj', openObj); openData = navWrap('dm', openData);
openImpact = navWrap('imp', openImpact); openChanged = navWrap('chg', openChanged); openInsight = navWrap('ins', openInsight); openInsights = navWrap('insl', openInsights);
openUCInfo = navWrap('ucx', openUCInfo); openUStory = navWrap('ust', openUStory); playUC = navWrap('uc', playUC); playObj = navWrap('ouc', playObj); playJourney = navWrap('jy', playJourney);
openApp = navWrap('app', openApp); openList = navWrap('list', openList); showScreen = navWrap('scr', showScreen); showCard = navWrap('cd', showCard);
showDataObjs = navWrap('dmo', showDataObjs); openFlow = navWrap('df', openFlow); openObjects = navWrap('objs', openObjects); openDataMap = navWrap('dmap', openDataMap); showStep = navWrap('tour', showStep);
goIn = navWrap('', goIn); openIn = navWrap('', openIn);
{ const o = closePanel, w = navWrap('close', o); closePanel = () => panel.hidden ? o() : w(); }
{ const o = setMode, w = navWrap('mode', o); NAVF.mode = o; setMode = (m, quiet) => quiet ? o(m, quiet) : w(m); }
function navInit() { // 처음 열 때: 새로 고침이면 그 칸을, 아니면 처음 자리를 적고 주소의 #가 가리키는 것을 연다
  let hs = null; try { hs = history.state && history.state.abNav; } catch (e) { navHist = false; }
  if (hs && hs.p && hs.c) { navList[hs.i] = hs; navShow(hs, true); return; }
  const h0 = location.hash; // 처음 자리를 적으면 주소의 #가 지워지므로 먼저 읽어 둔다
  navWrite({i: 0, k: null, a: [], m: HASV ? AUDM : '', c: {x: cam.x, y: cam.y, k: cam.k}, o: openF ? openF.id : '', t: tr('처음 자리'), p: []}, 'replace');
  if (byHand(navHashOpen)('push', h0)) { cancelAnimationFrame(anim); if (camTo) { cam = {x: camTo.x, y: camTo.y, k: camTo.k}; apply(); } }
}
function navHashOpen(how, hash) { // #k=값,값[&m=build] → 그것을 연다. 우리 것이 아니면 false
  const h = /^#([a-z]+)=([^&]*)(?:&m=(view|build))?$/.exec(hash == null ? location.hash : hash); if (!h || !(h[1] === 'in' || NAVF[h[1]])) return false;
  const a = h[2].split(',').map(v => { try { v = decodeURIComponent(v); } catch (e) {} return /^-?\d+$/.test(v) ? +v : v; });
  if (h[1] === 'in' && a[1] !== undefined) a[1] = String(a[1]);
  camTo = null; navAs(how, () => { stopTour(); if (HASV && h[3] && h[3] !== AUDM) setMode(h[3], true); return h[1] === 'mode' ? setMode(String(a[0])) : navOpen(h[1], a); });
  return true;
}
addEventListener('hashchange', () => { if (!(history.state && history.state.abNav) && navCur) navHashOpen('here'); }); // 같은 쪽에서 주소의 #만 바꿨을 때(붙여 넣기 · 링크)
// 바깥 틀이 기록을 맡을 때(ArchiBoard.path): 틀이 모델을 바꾸면 지나온 길을 처음 자리부터 다시 센다 — 칸은 틀이 제 기록에 적는다
function navHome() {
  navBusy++;
  try { if (inPres()) stopPres(); stopTour(); lb.hidden = true; $('#legend').hidden = true; clearFocus(); endStory(); closePanel(); } finally { navBusy--; }
  navCur = {i: 0, k: null, a: [], m: HASV ? AUDM : '', c: {x: cam.x, y: cam.y, k: cam.k}, o: openF ? openF.id : '', t: tr('처음 자리'), p: []}; navList = [navCur]; navAll = false; navUI();
}
// 말 바꾸기 — 이름에서 셈하는 자리가 많아 쪽을 다시 연다. 고른 말은 기억하고 주소에도 적는다(그 주소를 보내면 같은 말로 열린다). 보던 창 · 확대 · 보는 쪽은 이어 간다
function setLang(k, key) { // key: 자판으로 눌렀나 — 다시 열린 뒤 초점을 더 보기에 돌려준다
  if (k === LANG || !LANGS.includes(k)) return;
  try { localStorage.setItem(LKEY, k); } catch (e) {}
  const v = viewBox(), cx = (v.w / 2 - cam.x) / cam.k, cy = (v.h / 2 + v.t - cam.y) / cam.k, f = openF || nowF, r = f ? fbox(f) : union(shown().map(fbox));
  navKeep(); // 지나온 길의 지금 칸도 지금 보는 쪽 · 자리로
  const at = {a: HASV ? AUDM : '', f: f ? f.id : '', o: !!openF, u: (cx - r.x) / r.w, v: (cy - r.y) / r.h, k: cam.k, key: !!key};
  try { const u = new URL(location.href); u.searchParams.set('lang', k); history.replaceState(Object.assign({}, history.state, {abView: at}), '', u); } catch (e) { /* 주소를 못 바꾸는 곳(틀 안의 쪽)에서는 기억한 말로 다시 연다 */ }
  location.reload();
}
function keepView() { // 창 안의 같은 자리를 가운데에 — 말이 바뀌면 창의 높이가 조금 달라지므로 비율로 이어 간다
  if (!KEPT || !(KEPT.k > 0)) return;
  const f = FR[KEPT.f], r = f ? fbox(f) : union(shown().map(fbox)), v = viewBox(), k = clamp(KEPT.k, KMIN, KMAX);
  if (f && KEPT.o) setOpen(f, k);
  cam = {k, x: v.w / 2 - (r.x + KEPT.u * r.w) * k, y: v.h / 2 + v.t - (r.y + KEPT.v * r.h) * k}; apply();
  if (KEPT.key) $('#bMore').focus({preventScroll: true});
}
/* ───────── 네 귀퉁이 — 창 고르기 판 · 더 보기 (엔진 1.8) ─────────
   왼쪽 아래 작은 지도를 누르면 보드의 실제 자리를 그린 지도와 번호가 같은 목록이 뜬다. 늘 보일 까닭이 없는 단추는 오른쪽 위 더 보기에 있다.
   펼침은 popover(가볍게 닫힘 · Esc · 초점 돌려주기는 브라우저가 한다). 없는 브라우저에서는 hidden으로 같은 일을 한다. */
{
  const app = $('#app'), wp = $('#wp'), mm = $('#mm'), pick = $('#bPick'), more = $('#bMore'), map = $('#wpMap'), tt = document.createElement('span'), native = 'popover' in HTMLElement.prototype;
  // 묶음은 창의 kicker 앞말에서 읽는다(' · ' 앞, 끝의 번호는 뗀다). 혼자인 것은 '그 밖의 창'으로 모은다
  const gk = f => String(f.kicker || '').split(' · ')[0].replace(/\s*\d+$/, '').trim();
  const gs = []; FRAMES.forEach(f => { const k = gk(f); let g = gs.find(x => x.k === k); if (!g) gs.push(g = {k, fs: []}); g.fs.push(f); });
  const many = gs.filter(g => g.k && g.fs.length > 1), solo = gs.filter(g => !g.k || g.fs.length < 2).flatMap(g => g.fs);
  const GR = many.length ? [...many, ...(solo.length ? [{k: tr('그 밖의 창'), fs: solo}] : [])] : [{k: '', fs: FRAMES}];
  const rest = f => { const p = String(f.kicker || '').split(' · '); return many.some(g => g.fs.includes(f)) ? p.slice(1).join(' · ') : f.kicker || ''; };
  const row = f => `<button class="wp-c${f.main ? ' main' : ''}" type="button" data-aud="${AUD(f)}" data-wf="${esc(f.id)}"><i class="wp-n"></i><span class="wp-x">${rest(f) ? `<small>${esc(rest(f))}</small>` : ''}<b>${esc(f.title)}</b>${f.layout !== 'view' ? meter(f.c, f.layout === 'time') : ''}</span></button>`;
  $('#wpList').innerHTML = GR.map(g => `<section class="wp-g">${g.k ? `<h2>${esc(g.k)}</h2>` : ''}<div class="wp-cs">${g.fs.map(row).join('')}</div></section>`).join('');
  map.innerHTML = FRAMES.map(f => `<button class="wp-m${f.main ? ' main' : ''}" type="button" data-aud="${AUD(f)}" data-wf="${esc(f.id)}"><i></i><span>${esc(f.button || f.title)}</span></button>`).join('');
  tt.className = 'wp-tt'; tt.hidden = true; tt.setAttribute('aria-hidden', 'true'); map.append(tt);
  const each = fn => wp.querySelectorAll('[data-wf]').forEach(b => fn(b, FR[b.dataset.wf]));

  // 지도는 보이는 창만으로 채운다(보는 사람 쪽에서 빈 자리가 남지 않게). 번호는 보이는 창의 차례 — 목록 · 지도 · 왼쪽 아래 단추가 같은 번호를 쓴다
  let U = union(FRAMES.map(fbox)), mapFor = null;
  const pc = (v, of) => (v / of * 100).toFixed(2) + '%';
  const layMap = () => {
    const l = shown(); U = union(l.map(fbox)); map.style.setProperty('--ar', (U.w / U.h).toFixed(4));
    each((b, f) => { const n = l.indexOf(f) + 1; b.querySelector('i').textContent = n || '';
      if (b.classList.contains('wp-m')) { b.style.cssText = `left:${pc(f.x - U.x, U.w)};top:${pc(f.y - U.y, U.h)};width:${pc(f.w, U.w)};height:${pc(f.h, U.h)}`; b.setAttribute('aria-label', `${n}. ${f.button || f.title}`); } });
  };
  pickSync = () => {
    const l = shown(), i = l.indexOf(nowF);
    $('#pickNow').textContent = i >= 0 ? nowF.button || nowF.title : tr('보드 전체');
    $('#pickCnt').textContent = i >= 0 ? `${i + 1} / ${l.length}` : tr`${l.length}개`;
    if (mapFor !== AUDM) { mapFor = AUDM; layMap(); }
    each((b, f) => { if (f === nowF) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  };

  // 위 두 귀퉁이가 차지한 자리 — 더 보기 판이 뜰 높이, 폰에서 옆 칸이 떴을 때 창 고르기 단추가 올라갈 자리
  // 읽기 셋을 먼저 하고, 값이 바뀐 것만 쓴다 — #app에 적는 값은 아래로 물려 내려가므로 창 크기를 끄는 동안 되풀이해 쓰지 않는다
  const was = {};
  const edge = () => { const a = $('#abBrand').getBoundingClientRect(), m = more.getBoundingClientRect(), r = app.getBoundingClientRect(); if (!r.width || !m.width) return;
    topPad = Math.round(m.bottom - r.top) + 6;
    [['--tb-b', m.bottom], ['--tb-l', a.right - r.left], ['--tb-r', r.right - m.left]].forEach(([k, v]) => { v = Math.round(v) + 'px'; if (was[k] !== v) app.style.setProperty(k, was[k] = v); }); };
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(edge); [app, more, $('#abBrand')].forEach(x => ro.observe(x)); } else addEventListener('resize', edge);
  edge();

  const pops = [];
  const pop = (el, btn, opened) => {
    btn.setAttribute('aria-controls', el.id); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-haspopup', 'dialog');
    const say = on => { btn.setAttribute('aria-expanded', String(on)); if (on && opened) opened(); };
    if (native) {
      el.setAttribute('popover', 'auto'); btn.setAttribute('popovertarget', el.id);
      el.addEventListener('beforetoggle', ev => { if (ev.newState === 'open') edge(); });
      el.addEventListener('toggle', ev => say(ev.newState === 'open'));
      el.isOpen = () => el.matches(':popover-open'); el.shut = () => { if (el.isOpen()) el.hidePopover(); };
    } else {
      el.hidden = true; el.classList.add('nopop');
      el.isOpen = () => !el.hidden; el.shut = () => { if (!el.hidden) { el.hidden = true; say(false); } };
      btn.addEventListener('click', () => { const on = el.hidden; pops.forEach(p => p.shut()); if (on) { edge(); el.hidden = false; say(true); } });
    }
    pops.push(el);
  };
  // 펼치면 초점을 판 안으로: 창 고르기는 지금 보는 창(없으면 첫 창), 더 보기는 첫 줄. 닫히면 브라우저가 연 단추로 돌려준다
  const seen = (el, q) => [...el.querySelectorAll(q)].filter(x => x.offsetParent);
  const into = (el, q) => () => { const l = seen(el, q), t = l.find(x => x.hasAttribute('aria-current')) || l[0]; if (t) { t.focus({preventScroll: true}); t.scrollIntoView({block: 'nearest'}); } };
  // 영어 이름은 길다 — 지도의 작은 창에 다 안 들어가면 번호만 둔다(이름은 목록과 이름표에 있다)
  const fitNames = () => { if (EN) map.querySelectorAll('.wp-m span').forEach(x => { x.hidden = false; x.hidden = x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1; }); };
  pop(wp, pick, () => { fitNames(); into(wp, '.wp-c')(); });
  pop(mm, more, into(mm, '.mm-i'));
  if (!native) document.addEventListener('pointerdown', ev => pops.forEach(p => { if (p.isOpen() && !p.contains(ev.target) && !ev.target.closest(`[aria-controls="${p.id}"]`)) p.shut(); }), true);
  // Esc는 펼친 판만 닫는다 — 보드의 Esc(옆 칸 닫기 · 따라가기 끝내기)까지 가지 않게 먼저 받는다. 판 안에서 ↑ ↓는 줄(지도에서는 창) 사이를 옮긴다
  addEventListener('keydown', ev => {
    const p = pops.find(x => x.isOpen()); if (!p) return;
    if (ev.key === 'Escape') { ev.stopPropagation(); if (!native) { p.shut(); $(`[aria-controls="${p.id}"]`).focus(); } return; }
    const d = ev.shiftKey ? 0 : ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowUp' ? -1 : 0, at = d && ev.target.closest && ev.target.closest('.wp-c,.wp-m,.mm-i'); if (!at) return;
    const l = seen(p, '.' + at.classList[0]), t = l[(l.indexOf(at) + d + l.length) % l.length];
    ev.preventDefault(); ev.stopPropagation(); if (t) t.focus();
  }, true);

  mm.addEventListener('click', ev => {
    const d = ev.target.closest('[data-do]'), b = ev.target.closest('.mm-i,[data-audm]');
    if (d) $('#' + d.dataset.do).click();
    if (b && !b.hasAttribute('data-keep')) mm.shut();
  });
  wp.addEventListener('click', ev => {
    if (ev.target.closest('[data-px]')) return wp.shut();
    const b = ev.target.closest('[data-wf]');
    if (b) { wp.shut(); pick.focus({preventScroll: true}); goFrame(FR[b.dataset.wf]); }
    else if (ev.target.closest('.wp-map')) { const r = map.getBoundingClientRect(), wx = U.x + (ev.clientX - r.left) / r.width * U.w, wy = U.y + (ev.clientY - r.top) / r.height * U.h, v = viewBox(); wp.shut(); setOpen(null); byHand(fly)({k: cam.k, x: v.w / 2 - wx * cam.k, y: v.h / 2 + v.t - wy * cam.k}); }
  });
  // 지도와 목록이 서로를 비춘다 — 한쪽에 올리거나 초점이 가면 다른 쪽의 같은 창이 밝아지고, 지도 위에 그 창의 이름이 뜬다(작은 창에는 번호만 들어가므로)
  let litB = null;
  const lit = b => {
    if (b === litB) return; litB = b; // 같은 창 안에서 움직이는 동안에는 다시 재지 않는다
    wp.querySelectorAll('.hl').forEach(x => x.classList.remove('hl')); tt.hidden = true; if (!b) return;
    const f = FR[b.dataset.wf], m = map.querySelector(`[data-wf="${CSS.escape(f.id)}"]`), r = wp.querySelector(`.wp-c[data-wf="${CSS.escape(f.id)}"]`);
    [m, r].forEach(x => x.classList.add('hl'));
    if (b === m && r.offsetParent) r.scrollIntoView({block: 'nearest'});
    const sp = m.querySelector('span'), whole = sp.getClientRects().length && sp.scrollHeight <= sp.clientHeight + 1 && sp.scrollWidth <= sp.clientWidth + 1 && (f.button || f.title) === f.title;
    if (!m.offsetParent || whole) return; // 창 안에 긴 이름이 다 보이면 띄우지 않는다
    tt.textContent = `${m.querySelector('i').textContent} · ${f.title}`; tt.hidden = false;
    const w = tt.offsetWidth, x = clamp(m.offsetLeft + m.offsetWidth / 2, w / 2, Math.max(w / 2, map.clientWidth - w / 2)), up = m.offsetTop > tt.offsetHeight + 4;
    tt.style.left = x + 'px'; tt.style.top = (up ? m.offsetTop - 6 : m.offsetTop + m.offsetHeight + 6) + 'px'; tt.classList.toggle('dn', !up);
  };
  wp.addEventListener('pointerover', ev => lit(ev.target.closest('[data-wf]')));
  wp.addEventListener('pointerleave', () => lit(wp.contains(document.activeElement) ? document.activeElement.closest('[data-wf]') : null));
  wp.addEventListener('focusin', ev => lit(ev.target.closest('[data-wf]')));
  wp.addEventListener('focusout', () => lit(null));

  mm.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', ev => setLang(b.dataset.lang, ev.detail === 0)));
  const g = mm.querySelector('.mm-g'); g.hidden = [...g.querySelectorAll('.mm-i')].every(b => b.hidden); // 판단 · 순서가 둘 다 없는 보드에는 묶음 제목도 없다
  pickSync();
}
document.querySelectorAll('[data-audm]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.audm)));
if (HASV) setMode(AUDM, true);
syncCta();
const first = startFrame();
if (first) { cam = toTop(camFor(fbox(first), 20), first); apply(); } else { apply(); fitAll(); }
const mainF = FRAMES.find(f => f.main);
if (innerWidth <= 720 && mainF && !(HASV && AUDM === 'view')) { cam = toTop(camFor(fbox(mainF), 12), mainF); apply(); }
// 처음 자리 — BOARD.at = {x, y, k}: 그 자리 · 그 배율에서 연다(쪽을 다시 열며 판을 그대로 두려는 받개가 쓴다). 새로 고침으로 되살아난 자리가 있으면 그쪽이 이긴다
if (B.at && isFinite(B.at.x) && isFinite(B.at.y) && B.at.k > 0 && isFinite(B.at.k)) { cancelAnimationFrame(anim); cam = {x: +B.at.x, y: +B.at.y, k: clamp(+B.at.k, KMIN, KMAX)}; setOpen(openF, cam.k); apply(); }
navInit();
keepView();
if (LIGHT) chipNow(); // 왼쪽 아래 이름을 먼저 정해 두고 글꼴을 고른다
if (LIGHT) $('#app').dataset.light = '1'; // 화면 밖의 창 · 상자는 가까워질 때 셈한다(board.css)
window.ArchiBoard = {version: VERSION, format: FORMAT, setMode, present: i => { if ($('#presBar').hidden) startPres(); presStep((i || 0) - presIdx); }, mode: () => AUDM, openFrame: byHand(openFrame), openObj: id => OBJ[id] && openObj(id), openInside: (id, part) => (OBJ[id] || DMI[id]) && openIn(id, part ? String(part).split('/') : []), openData: id => DMI[id] && openData(id), openInsight: id => INSI[id] && openInsight(id), openStory: (id, i) => UCI[id] && openUStory(id, i), startPres, stopPres};
Object.assign(window.ArchiBoard, {slot: n => $('#app').querySelector(`[data-slot="${n}"]`), closeMenu: () => $('#mm').shut(), step: stepFrame}); // 엔진 1.8 — 사이트가 제 것을 싣는 칸(brand · menu-top · menu-end) · 더 보기 닫기 · 앞(-1) · 다음(1) 창
Object.assign(window.ArchiBoard, {impact: id => byId[id] && openImpact(id), impactOf: id => byId[id] ? impactOf(id) : null, changed: fid => openChanged(fid)}); // 엔진 1.6
/* 다른 화면 틀(engine/v2) 안에서 열렸을 때 그 틀이 쓰는 문 — 부르지 않으면 아무것도 달라지지 않는다.
   chrome(false): 네 귀퉁이(이름 · 더 보기 · 창 고르기 · 전체 보기 · 확대 · 흐름 따라가기)와 안내 말풍선을 감춘다. 하는 일은 틀의 단계 줄과 도구가 대신한다. chrome(true)로 되돌린다.
   zoom(배율): 화면 가운데를 잡고 확대(1보다 크게) · 축소(작게)하고 지금 배율(%)을 돌려준다. 배율 없이 부르면 읽기만 한다.
   path({write(칸, 'push' | 'replace', '#go=…'), go(±n)}): 지나온 길을 브라우저 기록에 적지 않고 틀에 넘긴다. 뒤로 · 앞으로(옆 칸 머리의 ← · ⌫)도 틀의 go를 부른다.
     돌려주는 것 — home(): 처음 자리부터 다시 센다(틀이 모델을 바꿀 때) · show(칸): 넘겨받았던 칸을 다시 보인다(틀의 뒤로 · 앞으로) · open('#go=…'): 주소가 가리키는 것을 새 칸으로 연다. */
Object.assign(window.ArchiBoard, {
  chrome: on => { bare = on === false; const a = $('#app'); if (bare) { a.dataset.chrome = 'off'; board.tabIndex = -1; } else { delete a.dataset.chrome; board.removeAttribute('tabindex'); } },
  zoom: f => { if (f > 0 && f !== 1) zoomAt(board.clientWidth / 2, board.clientHeight / 2, f); return Math.round(cam.k * 100); },
  path: host => { navHost = host && typeof host.write === 'function' && typeof host.go === 'function' ? host : null;
    return {home: navHome, show: s => { if (s && s.c && Array.isArray(s.p)) navShow(s); }, open: h => navHashOpen('push', h)}; }
});
if (LIGHT) lightLater(B, LANG, () => pts.size > 0 || board.classList.contains('moving'), () => { ready = true; askDia(); });
Object.assign(window.ArchiBoard, {lang: LANG, langs: [...LANGS], setLang, words, model: {TYPES, LAYERS, RELS}}); // 지금 말 · 고를 수 있는 말 · 바꾸기, 사이트가 제 글을 옮길 때 쓰는 것(글 표로 tr 만들기 · 지금 말로 된 종류 이름)
};

/* ───────── 켜기 ───────── */
const want = wantLang();
const files = [].concat(FILES[want] || []);
if (!files.length || tableOf(want)) boot(want);
else { // 글 표는 그 말로 볼 때만 받는다. 못 받으면 보드의 말로 연다
  const go = () => { delete window.__archiBoardGo; if (tableOf(want) || want === BASE) return boot(want); LANGS = [BASE]; boot(BASE); };
  if (document.readyState === 'loading' && HERE && !HERE.async && !HERE.defer) { // 쪽을 읽는 중이면 바로 뒤에 끼워 넣어 차례를 지킨다 — 엔진 다음 줄에서 ArchiBoard를 부르는 쪽도 그대로 돈다
    window.__archiBoardGo = go;
    document.write(files.map(f => `<script src="${String(f).replace(/"/g, '%22')}"><\/script>`).join('') + '<script>window.__archiBoardGo()<\/script>');
  } else { const next = () => { const f = files.shift(); if (!f) return go(); const t = document.createElement('script'); t.src = f; t.onload = t.onerror = next; document.head.append(t); }; next(); }
}
})();
