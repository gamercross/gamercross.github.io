// 소개 한 쪽 — 동작
// 모든 기능이 같은 차례로 돈다: 사용자가 무엇을 한다(이벤트) → state의 값이 바뀐다 → 그 값으로 화면을 다시 그린다.
// 바깥 라이브러리는 쓰지 않는다.

// 기준값 (README에도 같은 값을 적는다)
const NAV_SCROLL = 60;      // 이만큼 내려가면 위 메뉴에 바탕색이 생긴다 (px)
const TOP_SCROLL = 300;     // 이만큼 내려가면 "맨 위로" 단추가 나타난다 (px)
const REVEAL_RATIO = 0.2;   // 부분이 화면에 이만큼 들어오면 올라오며 나타난다 (0 ~ 1)
const FIRST_COUNT = 6;      // 저장소 카드를 처음에 몇 장 보여 줄지
const TYPE_MS = 45;         // 첫 화면 글자가 하나씩 나타나는 간격 (1/1000초)

const THEME_KEY = 'theme';
const GITHUB_USER = 'gamercross';
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`;
const HIDDEN_REPOS = ['ces-2027'];   // 아직 만드는 중이라 링크를 내지 않는 저장소
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

// ── 상태: 화면이 기대는 값은 모두 여기에 있다 ─────────────────
const state = {
  theme: 'light',                               // 'light' | 'dark'
  menuOpen: false,
  scrolled: false,                              // NAV_SCROLL을 넘었나
  showTop: false,                               // TOP_SCROLL을 넘었나
  repos: { status: 'idle', items: [], message: '' },   // status: idle | loading | success | empty | error
  filter: '전체',
  showAll: false,
  form: { errors: { name: '', email: '', message: '' }, done: false },
};

// 값을 바꾸고, 바뀐 값에 기대는 화면만 다시 그린다
const setState = (patch) => {
  Object.assign(state, patch);
  const changed = Object.keys(patch);
  renderers
    .filter(({ needs }) => needs.some((key) => changed.includes(key)))
    .forEach(({ draw }) => draw());
};

// ── 요소 고르기 ─────────────────────────────────────────────
const bar = document.querySelector('#bar');
const menu = document.querySelector('#menu');
const menuBtn = document.querySelector('#menu-btn');
const themeBtn = document.querySelector('#theme-btn');
const toTop = document.querySelector('#to-top');
const lead = document.querySelector('#hero-lead');
const filters = document.querySelector('#filters');
const repoState = document.querySelector('#repo-state');
const repoGrid = document.querySelector('#repo-grid');
const repoMore = document.querySelector('#repo-more');
const form = document.querySelector('#contact-form');
const formDone = document.querySelector('#form-done');
const fields = document.querySelectorAll('#contact-form input, #contact-form textarea');
const pageLinks = document.querySelectorAll('a[href^="#"]');
const reveals = document.querySelectorAll('[data-reveal]');

// ── 그리기 1: 어두운 화면 ───────────────────────────────────
const drawTheme = () => {
  const dark = state.theme === 'dark';
  root.dataset.theme = state.theme;
  themeBtn.textContent = dark ? '밝게' : '어둡게';   // 단추 글은 누르면 일어날 일을 말한다
};

// ── 그리기 2: 위 메뉴 · 맨 위로 단추 ────────────────────────
const drawMenu = () => {
  if (state.menuOpen) {
    menu.classList.add('active');
  } else {
    menu.classList.remove('active');
  }
  menuBtn.setAttribute('aria-expanded', String(state.menuOpen));
};

const drawScroll = () => {
  bar.classList.toggle('scrolled', state.scrolled);
  toTop.classList.toggle('show', state.showTop);
};

// ── 그리기 3: 저장소 목록 ───────────────────────────────────
// 글자를 그대로 HTML에 넣으면 위험하니, 꺾쇠 같은 글자를 바꿔 둔다
const escapeHtml = (text) => String(text)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const formatMonth = (iso) => new Date(iso).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });

// 고른 언어에 맞는 저장소만 남긴다
const visibleRepos = () => {
  const { items } = state.repos;
  return state.filter === '전체' ? items : items.filter(({ language }) => language === state.filter);
};

const repoCard = ({ name, description, language, stars, url, pushedAt }) => `
  <article class="repo">
    <h4><a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(name)}<span class="vh"> (GitHub, 새 창)</span></a></h4>
    <p>${escapeHtml(description)}</p>
    <p class="repo-meta">
      ${language ? `<span>${escapeHtml(language)}</span>` : ''}
      ${stars > 0 ? `<span>별 ${stars}</span>` : ''}
      <span>${formatMonth(pushedAt)}</span>
    </p>
  </article>`;

const drawFilters = () => {
  const { status, items } = state.repos;
  if (status !== 'success') {
    filters.innerHTML = '';
    return;
  }
  const languages = [...new Set(items.map(({ language }) => language).filter(Boolean))];
  const count = (name) => (name === '전체' ? items.length : items.filter(({ language }) => language === name).length);
  filters.innerHTML = ['전체', ...languages]
    .map((name) => `<button type="button" data-filter="${escapeHtml(name)}" aria-pressed="${name === state.filter}">${escapeHtml(name)}<span class="n">${count(name)}</span></button>`)
    .join('');
};

const drawRepos = () => {
  const { status, message } = state.repos;
  repoState.classList.remove('loading', 'error');
  repoGrid.setAttribute('aria-busy', String(status === 'loading'));
  repoMore.innerHTML = '';

  if (status === 'loading') {
    repoState.classList.add('loading');
    repoState.textContent = '저장소를 불러오는 중입니다';
    repoGrid.innerHTML = '';
    return;
  }
  if (status === 'error') {
    repoState.classList.add('error');
    repoState.textContent = message;
    repoGrid.innerHTML = '';
    repoMore.innerHTML = '<button class="btn quiet" type="button" data-retry>다시 시도</button>';
    return;
  }
  if (status === 'empty') {
    repoState.textContent = '보여 줄 저장소가 없습니다';
    repoGrid.innerHTML = '';
    return;
  }
  if (status !== 'success') return;

  const list = visibleRepos();
  const shown = state.showAll ? list : list.slice(0, FIRST_COUNT);
  repoState.textContent = `${list.length}개 가운데 ${shown.length}개를 보고 있습니다`;
  repoGrid.innerHTML = shown.map(repoCard).join('');
  if (list.length > FIRST_COUNT) {
    repoMore.innerHTML = `<button class="btn quiet" type="button" data-more aria-expanded="${state.showAll}" aria-controls="repo-grid">${state.showAll ? '줄여 보기' : `${list.length - FIRST_COUNT}개 더 보기`}</button>`;
  }
};

// ── 그리기 4: 폼 ────────────────────────────────────────────
const drawForm = () => {
  const { errors, done } = state.form;
  fields.forEach((field) => {
    const text = errors[field.name];
    document.querySelector(`#e-${field.name}`).textContent = text;
    field.setAttribute('aria-invalid', String(Boolean(text)));
  });
  formDone.textContent = done
    ? '입력이 모두 맞습니다. 이 폼은 보내는 곳이 없으니, 연락은 위 계정으로 부탁드립니다.'
    : '';
};

// 어떤 값이 바뀌면 무엇을 다시 그리나
const renderers = [
  { needs: ['theme'], draw: drawTheme },
  { needs: ['menuOpen'], draw: drawMenu },
  { needs: ['scrolled', 'showTop'], draw: drawScroll },
  { needs: ['repos', 'filter'], draw: drawFilters },
  { needs: ['repos', 'filter', 'showAll'], draw: drawRepos },
  { needs: ['form'], draw: drawForm },
];

// ── 이벤트 1: 어두운 화면 ───────────────────────────────────
// 저장해 둔 값이 있으면 그것을, 없으면 기기 설정(어두운 화면을 쓰는지)을 따른다
const savedTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (error) {
    return null;
  }
};

const startTheme = () => {
  const saved = savedTheme();
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  setState({ theme: saved === 'dark' || saved === 'light' ? saved : system });
};

themeBtn.addEventListener('click', () => {
  const theme = state.theme === 'dark' ? 'light' : 'dark';
  setState({ theme });
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    // 저장이 막힌 브라우저에서는 이번 방문 동안만 바뀐다
  }
});

// ── 이벤트 2: 메뉴 · 스크롤 ─────────────────────────────────
menuBtn.addEventListener('click', () => setState({ menuOpen: !state.menuOpen }));

document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && state.menuOpen) {
    setState({ menuOpen: false });
    menuBtn.focus();
  }
});

// 이 쪽 안의 링크: 부드럽게 내려가고, 펼친 메뉴는 닫는다
pageLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    setState({ menuOpen: false });
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    history.pushState(null, '', link.getAttribute('href'));
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

const onScroll = () => {
  const scrolled = window.scrollY > NAV_SCROLL;
  const showTop = window.scrollY > TOP_SCROLL;
  if (scrolled !== state.scrolled || showTop !== state.showTop) {
    setState({ scrolled, showTop });
  }
};
window.addEventListener('scroll', onScroll, { passive: true });

toTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
});

// ── 이벤트 3: 저장소 받아 오기 ──────────────────────────────
const loadRepos = async () => {
  setState({ repos: { status: 'loading', items: [], message: '' } });
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      const tooMany = response.status === 403 || response.status === 429;
      throw new Error(tooMany
        ? '저장소 목록을 불러오지 못했습니다. GitHub가 한 시간에 받는 횟수를 넘었으니 잠시 뒤에 다시 눌러 주세요.'
        : `저장소 목록을 불러오지 못했습니다. (응답 ${response.status})`);
    }
    const data = await response.json();
    const items = data
      .filter(({ fork, description, name }) => !fork && description && !HIDDEN_REPOS.includes(name))
      .map(({ name, description, language, stargazers_count: stars, html_url: url, pushed_at: pushedAt }) => ({
        name,
        description: description.replace(/\p{Extended_Pictographic}️?\s*/gu, ''),   // 설명 앞의 그림 글자는 뺀다
        language,
        stars,
        url,
        pushedAt,
      }));
    setState({ repos: { status: items.length ? 'success' : 'empty', items, message: '' }, filter: '전체', showAll: false });
  } catch (error) {
    const message = error instanceof TypeError
      ? '저장소 목록을 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 눌러 주세요.'
      : error.message;
    setState({ repos: { status: 'error', items: [], message } });
  }
};

// 거르기 단추는 나중에 만들어지므로, 감싼 칸 하나가 눌림을 대신 받는다
filters.addEventListener('click', ({ target }) => {
  const button = target.closest('[data-filter]');
  if (button) setState({ filter: button.dataset.filter, showAll: false });
});

repoMore.addEventListener('click', ({ target }) => {
  if (target.closest('[data-retry]')) loadRepos();
  if (target.closest('[data-more]')) setState({ showAll: !state.showAll });
});

// ── 이벤트 4: 폼 검사 ───────────────────────────────────────
const checkField = ({ name, value }) => {
  const text = value.trim();
  if (!text) return { name: '이름을 적어 주세요', email: '이메일을 적어 주세요', message: '메시지를 적어 주세요' }[name];
  if (name === 'email' && !EMAIL_SHAPE.test(text)) return '이메일 꼴이 아닙니다. 예: name@example.com';
  return '';
};

// 적는 동안: 그 칸만 다시 본다
form.addEventListener('input', ({ target }) => {
  const errors = { ...state.form.errors, [target.name]: checkField(target) };
  setState({ form: { errors, done: false } });
});

// 낼 때: 세 칸을 모두 보고, 틀린 첫 칸으로 간다
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = {};
  fields.forEach((field) => {
    errors[field.name] = checkField(field);
  });
  const firstWrong = [...fields].find((field) => errors[field.name]);
  setState({ form: { errors, done: !firstWrong } });
  if (firstWrong) {
    firstWrong.focus();
  } else {
    form.reset();
  }
});

// ── 첫 화면 글자: 한 글자씩 나타난다 ────────────────────────
const typeLead = () => {
  if (reducedMotion) return;
  const text = lead.textContent;
  lead.innerHTML = `<span class="vh">${escapeHtml(text)}</span><span aria-hidden="true">${[...text].map((ch) => `<span class="ch">${escapeHtml(ch)}</span>`).join('')}</span>`;
  const letters = lead.querySelectorAll('.ch');
  let index = 0;
  const timer = setInterval(() => {
    letters[index].classList.add('on');
    index += 1;
    if (index === letters.length) clearInterval(timer);
  }, TYPE_MS);
};

// ── 화면에 들어오면 나타나기 ────────────────────────────────
const watchReveals = () => {
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      observer.unobserve(target);
    });
  }, { threshold: REVEAL_RATIO });
  reveals.forEach((el) => observer.observe(el));
};

// ── 시작 ────────────────────────────────────────────────────
startTheme();
onScroll();
typeLead();
watchReveals();
loadRepos();
